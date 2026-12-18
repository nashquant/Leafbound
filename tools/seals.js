'use strict';
// The original encounter is available only in the practice arena and balance checks.
// Both tools use the campaign's encounter by default.
function useOriginalRam(m) {
  delete m.seal;
  m.behavior = originalBoss;
}
function originalBoss(m, dt) {
  const d = m.d, p = G.p, dx = p.x - m.x, w = G.map.w;
  m.bt -= dt; m.moving = false;
  if (m.bs === 'tele') {
    if (m.bt > 0) return;
    if (d.ai === 'slam') {
      for (const s of [-1, 1]) G.haz.push({ k: 'wave', x: m.x, y: m.y, vx: s * 330, life: 1.5, atk: d.atk });
      G.shake = 0.3; sfx('slam'); m.bs = 'walk'; m.bt = rnd(2.5, 4);
    } else { m.bs = 'charge'; m.bt = 0.8; }
  } else if (m.bs === 'charge') {
    m.x += m.face * 460 * dt; m.moving = true;
    if (m.bt <= 0 || m.x <= arenaLeft() + 70 || m.x >= w - 70) {
      m.bs = 'walk'; m.bt = rnd(2.5, 4);
      if (m.hp < d.hp / 2) for (let i = 0; i < 3; i++) G.haz.push({ k: 'bolt', x: clamp(p.x + (i - 1) * 130, arenaLeft() + 40, w - 40), t: 0.8 + i * 0.3, life: 2, atk: d.atk * 0.8 });
    }
  } else if (Math.abs(dx) < 700) {
    if (Math.abs(dx) > 30) { m.face = Math.sign(dx); m.x += m.face * d.spd * dt; m.moving = true; }
    if (m.bt <= 0) { m.bs = 'tele'; m.bt = 0.7; }
  }
  m.x = clamp(m.x, arenaLeft() + 70, w - 70);
}
