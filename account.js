'use strict';
// Accounts are optional. When server/server.js serves the page, a player can sign in and the server keeps their heroes too.
// Opened as a file, or from a host with no such server, the game saves in this browser only.
// The server's copy wins when a player signs in, unless this browser holds a save it could not send.

async function api(method, path, body) {
  const r = await fetch('/api' + path, { method, credentials: 'same-origin', keepalive: method === 'PUT',
    ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(data.error || 'The server did not answer.');
  return data;
}
const KEPT = HEROES + 1; // the heroes and the vault they share
const unsent = i => slotKey(i) + ':unsent';
// Send a slot soon. A hero saves every few seconds, so several saves become one call.
function accountPush(i) {
  localStorage.setItem(unsent(i), '1');
  ACCOUNT.timer ||= setTimeout(accountFlush, 3000);
}
async function accountFlush() {
  clearTimeout(ACCOUNT.timer); ACCOUNT.timer = null;
  if (!ACCOUNT.user) return;
  for (let i = 0; i < KEPT; i++) if (localStorage.getItem(unsent(i))) {
    const sent = localStorage.getItem(slotKey(i));
    try {
      await api('PUT', '/saves/' + i, JSON.parse(sent));
      if (localStorage.getItem(slotKey(i)) === sent) localStorage.removeItem(unsent(i)); // unless the hero saved again meanwhile
    } catch { /* offline or signed out elsewhere: the mark stays and the next save tries again */ }
  }
}
// adopt: a new account takes the heroes this browser already has.
async function accountEnter(user, adopt = false) {
  const guest = adopt ? Array.from({ length: KEPT }, (_, i) => localStorage.getItem(slotKey(i))) : [];
  ACCOUNT.user = user;
  const { saves } = await api('GET', '/saves');
  for (let i = 0; i < KEPT; i++) {
    if (localStorage.getItem(unsent(i))) continue; // played here with no connection: this copy is the newer one
    if (saves[i]) localStorage.setItem(slotKey(i), JSON.stringify(saves[i]));
    else if (guest[i]) { localStorage.setItem(slotKey(i), guest[i]); localStorage.setItem(unsent(i), '1'); }
    else localStorage.removeItem(slotKey(i));
  }
  await accountFlush();
}
async function accountInit() {
  try {
    const { user } = await Promise.race([api('GET', '/session'), new Promise((_, no) => setTimeout(no, 4000))]); // a slow host must not hold the title
    ACCOUNT.online = true;
    if (user) await accountEnter(user);
  } catch { /* a host with no account server: local saves only */ }
}
function accountLine() {
  if (!ACCOUNT.online) return '';
  const user = ACCOUNT.user;
  const actions = user ? btn('Sign out', 'accountLeave()') :
    btn('Sign in', "accountForm('login')") + btn('Create account', "accountForm('register')");
  return `<div class="account strip"><div><b>${user?'Signed in as '+user:'Playing as a guest'}</b>
    <small>${user?'Heroes save to this account.':'Heroes stay in this browser.'}</small></div>
    <div class="btns">${actions}</div></div>`;
}
function accountForm(mode, note = '') {
  const fresh = mode === 'register', action = fresh ? 'Create account' : 'Sign in';
  show(`<h2>${action}</h2>
    <p class="sub">${fresh?'Bring your guest heroes to a new account.':'Load your saved heroes on this device.'}</p>
    <form class="account" onsubmit="accountSubmit('${mode}'); return false">
      <label>Name<input id="accName" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required>
        ${fresh?'<small>3–20 letters, digits or underscores</small>':''}</label>
      <label>Password<input id="accPass" type="password" minlength="8" maxlength="200" autocomplete="${fresh ? 'new-password' : 'current-password'}" required>
        ${fresh?'<small>At least 8 characters</small>':''}</label>
      <small class="down" role="alert" hidden></small>
      <div class="btns mid">${btn(action, '', true, 'go')}<button type="button" onclick="title()">Back</button></div>
    </form>
    <small>Keep your password safe. Password reset is unavailable.</small>`, 'account', '');
  if (note) {
    const error = document.querySelector('form.account [role=alert]');
    error.hidden = false; error.textContent = note;
  }
  document.getElementById('accName').focus();
}
async function accountSubmit(mode) {
  const name = document.getElementById('accName').value, password = document.getElementById('accPass').value;
  try {
    const { user } = await api('POST', '/' + mode, { name, password });
    await accountEnter(user, mode === 'register');
    title();
  } catch (e) { accountForm(mode, e.message); document.getElementById('accName').value = name; }
}
async function accountLeave() {
  await accountFlush();
  // The server has them now. A hero it never received stays here, with its mark, for the next sign-in.
  for (let i = 0; i < KEPT; i++) if (!localStorage.getItem(unsent(i))) localStorage.removeItem(slotKey(i));
  try { await api('POST', '/logout'); } catch { /* the session ends on its own */ }
  ACCOUNT.user = null;
  title();
}
// A tab that closes sends what it still holds.
if (typeof document !== 'undefined') addEventListener('pagehide', () => { if (ACCOUNT.timer) accountFlush(); });
