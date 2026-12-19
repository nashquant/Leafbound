'use strict';
// Run with node tools/accounts.js. A disposable Chrome profile plays through the account screens against a throwaway account server.
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const { spawn } = require('node:child_process');
const { start } = require('../server/server.js');

// Runs inside the page, before ui.js. A reload keeps its place in sessionStorage.
async function play() {
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const until = async (ok, msg) => { for (let i = 0; i < 600; i++) { if (ok()) return; await new Promise(requestAnimationFrame); } throw Error('Timed out: ' + msg); };
  const click = text => { const b = [...document.querySelectorAll('#ui button')].find(b => b.textContent.trim() === text); check(b && !b.disabled, 'Missing button ' + text); b.click(); };
  const fill = (name, password) => { document.getElementById('accName').value = name; document.getElementById('accPass').value = password; document.querySelector('#ui form').requestSubmit(); };
  const fits = () => { const b = document.querySelector('#ui .body'); check(b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1, 'The ' + G.ui + ' screen scrolls'); };
  const text = () => document.getElementById('ui').textContent;
  await until(() => G.ui === 'title', 'the title');
  openRoster();
  if (sessionStorage.getItem('reloaded')) {
    check(ACCOUNT.user === 'tester' && loadSave(0).lvl === 9 && text().includes('Signed in as tester'), 'A reload must keep the player signed in, with their heroes');
    return { accounts: 'ok' };
  }
  check(ACCOUNT.online && !ACCOUNT.user && text().includes('Playing as a guest'), 'A guest sees the account line');
  fits();
  startGame(0, 'knight'); G.p.lvl = 7; save(); G.p = null; title();
  // A new account takes the guest's hero.
  click('Create account'); check(G.ui === 'account', 'The form opens'); fits();
  const sound = G.muted;
  document.getElementById('accName').dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', bubbles: true }));
  check(G.muted === sound && G.ui === 'account', 'Typing a name must not press game keys');
  fill('x', 'short'); await new Promise(r => setTimeout(r, 300)); check(G.ui === 'account', 'A bad name stays on the form');
  fill('Tester', 'a long password');
  await until(() => G.ui === 'title' && ACCOUNT.user === 'tester', 'the new account');
  check(loadSave(0).lvl === 7 && text().includes('Signed in as tester'), 'The account has the hero'); fits();
  check((await api('GET', '/saves')).saves[0].lvl === 7, 'The server has the hero');
  startGame(0); G.p.lvl = 9; save(); await accountFlush();
  check((await api('GET', '/saves')).saves[0].lvl === 9, 'Progress reaches the server');
  G.p = null; G.paused = true; title();
  click('Sign out'); await until(() => !ACCOUNT.user && G.ui === 'title', 'signing out');
  check(loadSave(0).lvl === 7 && !localStorage.getItem('leafbound-save-v2@tester'), 'The guest hero is back and the account hero is gone from this browser');
  click('Sign in'); fill('tester', 'the wrong password');
  await until(() => text().includes('Wrong name or password.'), 'the error line'); fits();
  fill('tester', 'a long password');
  await until(() => G.ui === 'title' && ACCOUNT.user === 'tester', 'signing in');
  check(loadSave(0).lvl === 9, 'The hero comes back from the server');
  sessionStorage.setItem('reloaded', '1'); location.reload();
  return new Promise(() => {}); // the reloaded page reports
}

(async () => {
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const dir = fs.mkdtempSync(path.join(out, 'accounts-'));
  const game = await start({ port: 0, data: path.join(dir, 'data') });
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace('<script src="ui.js"></script>',
    '<script>(' + play + ')().then(r=>console.log("LEAFBENCH " + JSON.stringify(r)),err=>console.log("LEAFBENCH " + JSON.stringify({error:err.message})))</script><script src="ui.js"></script>');
  // The same server, with the driver added to the page.
  const front = http.createServer((req, res) => req.url === '/' ? res.end(html) : game.emit('request', req, res));
  await new Promise(done => front.listen(0, done));
  const child = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--enable-logging=stderr', '--window-size=1280,754',
      '--user-data-dir=' + path.join(dir, 'profile'), 'http://127.0.0.1:' + front.address().port + '/']);
  const timeout = setTimeout(() => child.kill(), 60000);
  let result;
  require('node:readline').createInterface({ input: child.stderr }).on('line', line => {
    const match = line.match(/LEAFBENCH (\{.*\})/);
    if (match) { result = JSON.parse(match[1]); child.kill(); }
    else if (line.includes('CONSOLE')) console.error(line);
  });
  child.on('exit', () => {
    clearTimeout(timeout); front.close(); game.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
    if (!result) throw Error('Chrome did not report');
    if (result.error) throw Error(result.error);
    console.log(result);
  });
})();
