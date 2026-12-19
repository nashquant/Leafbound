'use strict';
// Self-check of the account server and of the game's side of it: node server/test.js
const assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { start } = require('./server.js');

// One browser: its own storage and cookie, and the real account.js talking to the server.
function browser(base) {
  const store = new Map(), jar = {};
  const localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } };
  const fetchVia = async (url, init = {}) => {
    const r = await fetch(base + url, { ...init, headers: { ...init.headers, ...(jar.sid && { Cookie: 'sid=' + jar.sid }) } });
    const set = r.headers.get('set-cookie'); if (set) jar.sid = /sid=([^;]*)/.exec(set)[1];
    return r;
  };
  const root = path.join(__dirname, '..'), game = fs.readFileSync(root + '/game.js', 'utf8');
  const keys = /\/\/ A signed-in player's heroes[\s\S]*?const slotKey = .*\n/.exec(game)[0]; // the real key rule, straight from game.js
  const make = new Function('localStorage', 'fetch', 'setTimeout', 'clearTimeout', 'HEROES', 'SAVE_KEY', 'title', 'G', 'btn', 'show',
    keys + fs.readFileSync(root + '/account.js', 'utf8') + '\nreturn { ACCOUNT, slotKey, api, accountPush, accountFlush, accountEnter, accountLeave, accountLine };');
  return { store, ...make(localStorage, fetchVia, () => 1, () => {}, 3, 'save', () => {}, {}, (label, act) => `[${label}]`, () => {}) };
}

(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'leafbound-test-'));
  const server = await start({ port: 0, data }), base = 'http://127.0.0.1:' + server.address().port;
  const call = async (method, url, body, headers = {}) => {
    const r = await fetch(base + url, { method, headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
    return { status: r.status, type: r.headers.get('content-type'), cookie: /sid=([^;]*)/.exec(r.headers.get('set-cookie') || '')?.[1], json: await r.json().catch(() => null) };
  };
  try {
    // The game is served. Nothing else in the repo is.
    for (const ok of ['/', '/index.html', '/game.js', '/account.js', '/assets/menus.css', '/dungeons/art.js']) assert.strictEqual((await call('GET', ok)).status, 200, ok);
    assert((await call('GET', '/game.js')).type.startsWith('text/javascript'));
    for (const no of ['/server/server.js', '/server/data/sessions.json', '/server/data/users/mira.json', '/test.js', '/WORKLOG.md', '/.git/config', '/tools/bench.js', '/assets/../server/server.js', '/%2e%2e/etc/passwd', '/dungeons/test.js'])
      assert.strictEqual((await call('GET', no)).status, 404, no + ' stays private');
    assert.strictEqual((await call('POST', '/game.js')).status, 404);

    // Accounts.
    assert.deepStrictEqual((await call('GET', '/api/session')).json, { user: null });
    assert.strictEqual((await call('POST', '/api/register', { name: '../x', password: 'longenough' })).status, 400, 'a name cannot be a path');
    assert.strictEqual((await call('POST', '/api/register', { name: 'Mira', password: 'short' })).status, 400);
    assert.strictEqual((await call('POST', '/api/register', 'not json')).status, 400);
    const made = await call('POST', '/api/register', { name: ' Mira ', password: 'a long password' });
    assert(made.status === 201 && made.json.user === 'mira' && /^[a-f0-9]{64}$/.test(made.cookie), 'a new account is signed in');
    assert.strictEqual((await call('POST', '/api/register', { name: 'mira', password: 'another password' })).status, 409);
    const file = path.join(data, 'users', 'mira.json'), raw = fs.readFileSync(file, 'utf8');
    assert(!raw.includes('a long password') && JSON.parse(raw).hash.length === 128 && (fs.statSync(file).mode & 0o077) === 0, 'the password is stored hashed, in a file only the server reads');
    assert(!fs.readFileSync(path.join(data, 'sessions.json'), 'utf8').includes(made.cookie), 'a session is stored hashed');
    const wrong = await call('POST', '/api/login', { name: 'mira', password: 'the wrong password' }), nobody = await call('POST', '/api/login', { name: 'nobody', password: 'the wrong password' });
    assert(wrong.status === 401 && nobody.status === 401 && wrong.json.error === nobody.json.error, 'a wrong password and an unknown name look the same');
    const login = await call('POST', '/api/login', { name: 'MIRA', password: 'a long password' });
    assert(login.status === 200 && login.cookie !== made.cookie);
    const as = { Cookie: 'sid=' + login.cookie };
    assert.deepStrictEqual((await call('GET', '/api/session', undefined, as)).json, { user: 'mira' });

    // Saves.
    assert.strictEqual((await call('GET', '/api/saves')).status, 401);
    assert.strictEqual((await call('PUT', '/api/saves/0', { cls: 'knight' })).status, 401);
    assert.deepStrictEqual((await call('GET', '/api/saves', undefined, as)).json, { saves: [null, null, null, null] });
    assert.strictEqual((await call('PUT', '/api/saves/1', { cls: 'mage', lvl: 12 }, as)).status, 200);
    assert.deepStrictEqual((await call('GET', '/api/saves', undefined, as)).json.saves, [null, { cls: 'mage', lvl: 12 }, null, null]);
    assert.strictEqual((await call('PUT', '/api/saves/4', { cls: 'mage' }, as)).status, 404, 'three heroes and a vault');
    assert.strictEqual((await call('PUT', '/api/saves/1', [1, 2], as)).status, 400);
    assert.strictEqual((await call('PUT', '/api/saves/1', { junk: 'x'.repeat(200000) }, as)).status, 413, 'a save has a size limit');
    assert.strictEqual((await call('PUT', '/api/saves/1', { cls: 'mage' }, { ...as, Origin: 'https://elsewhere.example' })).status, 403, 'another site cannot write');
    assert.strictEqual((await call('PUT', '/api/saves/1', { cls: 'mage', lvl: 13 }, { ...as, Origin: base })).status, 200, 'the game page can');
    assert.strictEqual((await call('PUT', '/api/saves/1', null, as)).status, 200);
    assert.deepStrictEqual((await call('GET', '/api/saves', undefined, as)).json.saves, [null, null, null, null], 'null deletes a hero');
    assert.strictEqual((await call('POST', '/api/logout', undefined, as)).status, 200);
    assert.deepStrictEqual((await call('GET', '/api/session', undefined, as)).json, { user: null }, 'signing out ends the session on the server');

    // Two browsers and the real account.js. A new account takes the guest's heroes, and they follow the player.
    const a = browser(base), b = browser(base), hero = lvl => JSON.stringify({ cls: 'ranger', lvl });
    a.store.set('save', hero(7)); a.store.set('save-2', hero(3)); a.store.set('save-3', '{"coins":40}');
    const { user } = await a.api('POST', '/register', { name: 'wick', password: 'lantern lantern' });
    await a.accountEnter(user, true);
    assert(a.ACCOUNT.user === 'wick' && a.store.get('save@wick') === hero(7) && a.store.get('save@wick-2') === hero(3) && a.store.get('save') === hero(7), 'the account gets a copy and the guest keeps theirs');
    assert.strictEqual(a.store.get('save@wick-3'), '{"coins":40}', 'the vault comes too');
    a.ACCOUNT.online = true; // accountInit sets this once the server answers
    assert(!a.store.has('save@wick:unsent') && a.accountLine().includes('wick'));
    await b.api('POST', '/login', { name: 'wick', password: 'lantern lantern' }); await b.accountEnter('wick');
    assert(b.store.get('save@wick') === hero(7) && !b.store.has('save@wick-1') && !b.store.has('save'), 'the heroes arrive in another browser');
    assert.strictEqual(b.store.get('save@wick-3'), '{"coins":40}', 'and so does the vault');
    b.store.set('save@wick', hero(8)); b.accountPush(0); assert(b.store.has('save@wick:unsent')); await b.accountFlush();
    assert(!b.store.has('save@wick:unsent'));
    await a.accountEnter('wick'); assert.strictEqual(a.store.get('save@wick'), hero(8), "the server's copy wins over an older one");
    // A save that never left this browser is the newer one.
    a.store.set('save@wick', hero(9)); a.store.set('save@wick:unsent', '1');
    await a.accountEnter('wick'); await b.accountEnter('wick');
    assert(a.store.get('save@wick') === hero(9) && b.store.get('save@wick') === hero(9) && !a.store.has('save@wick:unsent'), 'an unsent save is sent, not overwritten');
    b.store.delete('save@wick-2'); b.accountPush(2); await b.accountFlush(); await a.accountEnter('wick');
    assert(!a.store.has('save@wick-2'), 'a deleted hero is deleted everywhere');
    await a.accountLeave();
    assert(a.ACCOUNT.user === null && !a.store.has('save@wick') && a.store.get('save') === hero(7), 'signing out leaves only the guest in this browser');
    await assert.rejects(a.api('GET', '/saves'), /Sign in first/);

    // Guessing is slow.
    const slow = await start({ port: 0, data: fs.mkdtempSync(path.join(data, 'slow-')) }), at = 'http://127.0.0.1:' + slow.address().port;
    const guess = () => fetch(at + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'mira', password: 'guess guess' }) }).then(r => r.status);
    const got = []; for (let i = 0; i < 11; i++) got.push(await guess());
    assert.deepStrictEqual(got, [...Array(10).fill(401), 429], 'ten tries, then a wait');
    slow.close();
    console.log('ok');
  } finally { server.close(); fs.rmSync(data, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exit(1); });
