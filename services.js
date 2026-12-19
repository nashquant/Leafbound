'use strict';
// Town services: the vault that all heroes of one player share, paid room for gear, and the Lucky Bell wheel.
// Like game.js, nothing here touches the DOM or the canvas. ui.js shows the menus.

// Each payment adds `step` places. The last price is the end of the line.
const BAG_UP = { step: 6, cost: [1500, 6000, 18000, 45000] };
const VAULT = { size: 24, step: 12, cost: [2500, 10000, 30000] };
const bagMax = p => BAG_MAX + BAG_UP.step * p.bagUp;
const vaultMax = v => VAULT.size + VAULT.step * v.up;

// ---------- vault ----------
// The vault has its own save, next to the heroes. Every action reads it again, so two open tabs cannot copy a piece.
const vaultKey = () => slotKey(HEROES);
function loadVault() { // saved data is untrusted
  let s = null;
  try { s = JSON.parse(localStorage.getItem(vaultKey())); } catch { /* unreadable: an empty vault */ }
  const v = { up: int(s?.up, 0, VAULT.cost.length), coins: int(s?.coins, 0, 1e9) };
  v.gear = (Array.isArray(s?.gear) ? s.gear : []).map(o => sanitizeGear(o, int)).filter(Boolean).slice(0, vaultMax(v));
  return v;
}
// The hero and the vault are two saves. When the browser refuses either, put both back and change nothing.
function vaultDeal(change) {
  const p = G.p;
  if (!G.map.hub) return false;
  const v = loadVault(), before = localStorage.getItem(vaultKey()), hero = { coins: p.coins, bag: p.bag.slice() };
  if (!change(p, v)) return false;
  try { localStorage.setItem(vaultKey(), JSON.stringify(v)); } catch { Object.assign(p, hero); say('Could not reach the vault in this browser.', '#ff9a9a'); return false; }
  if (!save()) {
    Object.assign(p, hero);
    if (before === null) localStorage.removeItem(vaultKey()); else localStorage.setItem(vaultKey(), before);
    return false;
  }
  if (ACCOUNT.user) accountPush(HEROES);
  sfx('pick');
  return true;
}
const storeGear = i => vaultDeal((p, v) => p.bag[i] && v.gear.length < vaultMax(v) && v.gear.push(p.bag.splice(i, 1)[0]));
const takeGear = i => vaultDeal((p, v) => {
  if (!v.gear[i] || p.bag.length >= bagMax(p)) return false;
  const it = v.gear.splice(i, 1)[0];
  p.bag.push(it); recordCodex(p, it); growKeepsakes(p);
  return true;
});
// n > 0 puts coins in, n < 0 takes them out. Coins in the vault are safe from a knockout.
const moveCoins = n => vaultDeal((p, v) => {
  if (!Number.isInteger(n) || !n || !(p.coins >= n) || !(v.coins >= -n) || v.coins + n > 1e9 || p.coins - n > 1e9) return false;
  p.coins -= n; v.coins += n;
  return true;
});
const growVault = () => vaultDeal((p, v) => {
  const cost = VAULT.cost[v.up];
  if (!cost || !(p.coins >= cost)) return false;
  p.coins -= cost; v.up++;
  return true;
});
function growBag() {
  const p = G.p, cost = BAG_UP.cost[p.bagUp];
  if (!G.map.hub || !cost || !(p.coins >= cost)) return false;
  p.coins -= cost; p.bagUp++; sfx('buy'); save();
  return true;
}

// ---------- the Lucky Bell wheel ----------
// Twenty wedges of one size, so the wheel shows its own odds: each wedge is 1 in 20. null pays nothing.
// The coins that come back are worth 54% of the stake on average. The rest of the price buys a chance at forge materials.
const WHEEL = [
  { name: 'Copper', stake: 100, prizes: [['runespark', 1], null, ['coins', 50], ['ore', 2], null, ['coins', 200], ['coins', 10], null, ['scrap', 6], ['coins', 50],
    ['coins', 500], null, ['coins', 10], ['hp', 3], null, ['coins', 200], ['coins', 50], null, ['emberdust', 2], ['coins', 10]] },
  { name: 'Silver', stake: 500, prizes: [['voidcore', 1], null, ['coins', 250], ['emberdust', 6], null, ['coins', 1000], ['coins', 50], null, ['scrap', 25], ['coins', 250],
    ['coins', 2500], null, ['coins', 50], ['chimebit', 2], null, ['coins', 1000], ['coins', 250], null, ['runespark', 3], ['coins', 50]] },
  { name: 'Gold', stake: 2500, prizes: [['mythicshard', 1], null, ['coins', 1250], ['runespark', 8], null, ['coins', 5000], ['coins', 250], null, ['horns', 1], ['coins', 1250],
    ['coins', 12500], null, ['coins', 250], ['voidcore', 2], null, ['coins', 5000], ['coins', 1250], null, ['crystals', 1], ['coins', 250]] },
];
// Pays, draws, grants and saves at once. The menu only plays the result, so leaving in the middle of a spin loses nothing.
function spinWheel(tier) { // the wedge that won, or -1
  const p = G.p, w = WHEEL[tier];
  if (!w || !G.map.hub || !(p.coins >= w.stake)) return -1;
  const at = Math.floor(Math.random() * w.prizes.length), [k, n] = w.prizes[at] || [];
  p.coins -= w.stake;
  if (k) (Object.hasOwn(ITEMS, k) ? p.inv : p)[k] += n;
  save();
  return at;
}
