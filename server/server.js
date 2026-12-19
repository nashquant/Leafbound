'use strict';
// Leafbound account server: node server/server.js
// Serves the game and keeps each account's heroes. No dependencies. The game still runs with no server, by opening index.html.
// PORT (8080), DATA (server/data), SECURE=1 behind HTTPS (marks the cookie Secure), TRUST_PROXY=1 behind one reverse proxy (reads X-Forwarded-For).
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

const ROOT = path.join(__dirname, '..');
const SLOTS = 4, // three heroes and their vault
  MAX_BODY = 128 * 1024, SESSION_DAYS = 30;
const NAME = /^[a-z0-9_]{3,20}$/;
// Only what index.html loads. Everything else in the repo, the account data above all, stays out of reach.
const PUBLIC = /^\/(index\.html|[a-z]+\.js|assets\/[a-z]+\.(css|svg)|dungeons\/(art|scenes)\.js)$/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

function start({ port = 8080, data = path.join(__dirname, 'data'), secure = false, trustProxy = false, maxAccounts = 5000 } = {}) {
  const users = path.join(data, 'users'), sessionFile = path.join(data, 'sessions.json');
  fs.mkdirSync(users, { recursive: true });
  // shortcut: one JSON file per account and one for sessions, fine for hundreds of players; move to a database when accounts must be listed or queried.
  const write = (file, value) => { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(value), { mode: 0o600 }); fs.renameSync(tmp, file); };
  const read = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
  const userFile = name => path.join(users, name + '.json'); // name has passed NAME: no dots and no slashes
  const sessions = read(sessionFile) || {};
  const digest = token => crypto.createHash('sha256').update(token).digest('hex'); // a stolen data folder holds no usable session
  const dummy = { salt: crypto.randomBytes(16).toString('hex'), hash: crypto.randomBytes(64).toString('hex') };

  // Sign-in and sign-up attempts per address, so a password cannot be guessed at speed and the disk cannot be filled.
  const tries = new Map();
  const allow = (ip, kind, max, minutes) => {
    const key = kind + ip, now = Date.now(), list = (tries.get(key) || []).filter(t => now - t < minutes * 60000);
    if (tries.size > 20000) tries.clear(); // never grows without bound
    if (list.length >= max) { tries.set(key, list); return false; }
    list.push(now); tries.set(key, list); return true;
  };

  const send = (res, code, body, headers = {}) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
    res.end(JSON.stringify(body));
  };
  const fail = (res, code, error) => send(res, code, { error });
  const body = req => new Promise((resolve, reject) => {
    let size = 0; const parts = [];
    // Read a body that is too large to its end, so the sender gets the answer. Hang up on one that is far too large.
    req.on('data', c => { size += c.length; if (size > MAX_BODY * 8) req.destroy(); else if (size <= MAX_BODY) parts.push(c); });
    req.on('end', () => { if (size > MAX_BODY) return reject(413); try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8') || 'null')); } catch { reject(400); } });
    req.on('error', () => reject(400));
  });
  const cookie = (token, age) => `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${secure ? '; Secure' : ''}`;
  const sessionOf = req => {
    const token = /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1];
    const s = token && sessions[digest(token)];
    if (!s) return null;
    if (s.exp < Date.now()) { delete sessions[digest(token)]; return null; }
    return { name: s.name, key: digest(token) };
  };
  const open = (res, name, code) => {
    const token = crypto.randomBytes(32).toString('hex');
    for (const k in sessions) if (sessions[k].exp < Date.now()) delete sessions[k];
    sessions[digest(token)] = { name, exp: Date.now() + SESSION_DAYS * 864e5 };
    write(sessionFile, sessions);
    send(res, code, { user: name }, { 'Set-Cookie': cookie(token, SESSION_DAYS * 86400) });
  };
  const hashOf = async (password, salt) => (await scrypt(password, Buffer.from(salt, 'hex'), 64)).toString('hex');

  async function api(req, res, url) {
    // Behind a proxy the last entry of X-Forwarded-For is the one the proxy wrote. The earlier ones come from the client.
    const ip = trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress : req.socket.remoteAddress;
    const route = req.method + ' ' + url.pathname;
    // A page on another site cannot act for a signed-in player: the cookie is SameSite, and a change must come from this origin.
    if (req.method !== 'GET' && req.headers.origin && req.headers.origin.replace(/^https?:\/\//, '') !== req.headers.host) return fail(res, 403, 'Wrong origin.');
    if (route === 'GET /api/session') return send(res, 200, { user: sessionOf(req)?.name || null });
    if (route === 'POST /api/register' || route === 'POST /api/login') {
      const b = await body(req), name = typeof b?.name === 'string' ? b.name.trim().toLowerCase() : '', password = b?.password;
      if (!NAME.test(name)) return fail(res, 400, 'A name has 3 to 20 letters, digits or underscores.');
      if (typeof password !== 'string' || password.length < 8 || password.length > 200) return fail(res, 400, 'A password has at least 8 characters.');
      if (!allow(ip, 'auth', 10, 10)) return fail(res, 429, 'Too many tries. Wait a few minutes.');
      const user = read(userFile(name));
      if (route === 'POST /api/login') {
        const { salt, hash } = user || dummy, given = Buffer.from(await hashOf(password, salt), 'hex'); // an unknown name costs the same time as a known one
        if (!user || !crypto.timingSafeEqual(given, Buffer.from(hash, 'hex'))) return fail(res, 401, 'Wrong name or password.');
        return open(res, name, 200);
      }
      if (user) return fail(res, 409, 'That name is taken.');
      if (!allow(ip, 'new', 5, 60) || fs.readdirSync(users).length >= maxAccounts) return fail(res, 429, 'No new accounts right now. Try again later.');
      const salt = crypto.randomBytes(16).toString('hex');
      const fresh = { name, salt, hash: await hashOf(password, salt), created: Date.now(), saves: Array(SLOTS).fill(null) };
      // wx: two sign-ups for one name at the same moment cannot both win
      try { fs.writeFileSync(userFile(name), JSON.stringify(fresh), { flag: 'wx', mode: 0o600 }); } catch { return fail(res, 409, 'That name is taken.'); }
      return open(res, name, 201);
    }
    const session = sessionOf(req);
    if (route === 'POST /api/logout') {
      if (session) { delete sessions[session.key]; write(sessionFile, sessions); }
      return send(res, 200, {}, { 'Set-Cookie': cookie('', 0) });
    }
    if (!session) return fail(res, 401, 'Sign in first.');
    const user = read(userFile(session.name));
    if (!user) return fail(res, 401, 'Sign in first.');
    if (route === 'GET /api/saves') return send(res, 200, { saves: user.saves });
    const slot = /^\/api\/saves\/(\d)$/.exec(url.pathname)?.[1];
    if (req.method === 'PUT' && slot < SLOTS) {
      const save = await body(req);
      // The server stores a hero and never reads one. The game rebuilds every field of a save with clamps when it loads it.
      if (save !== null && (typeof save !== 'object' || Array.isArray(save))) return fail(res, 400, 'A save is an object or null.');
      user.saves[slot] = save; write(userFile(user.name), user);
      return send(res, 200, { ok: true });
    }
    fail(res, 404, 'No such call.');
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/'))
      return api(req, res, url).catch(e => fail(res, e === 413 ? 413 : e === 400 ? 400 : 500, e === 413 ? 'Too large.' : e === 400 ? 'Not JSON.' : 'Server error.'));
    const file = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!['GET', 'HEAD'].includes(req.method) || !PUBLIC.test(file) || /^\/(test|server)\.js$/.test(file)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    fs.readFile(path.join(ROOT, file), (err, data) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
  return new Promise(resolve => server.listen(port, () => resolve(server)));
}

module.exports = { start };
if (require.main === module) {
  const port = +process.env.PORT || 8080;
  start({ port, data: process.env.DATA, secure: process.env.SECURE === '1', trustProxy: process.env.TRUST_PROXY === '1' })
    .then(() => console.log(`Leafbound is at http://localhost:${port}`));
}
