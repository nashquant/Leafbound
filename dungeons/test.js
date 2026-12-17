// Run with node dungeons/test.js. No game, browser, or saved hero is required.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = ['../px.js','art.js'].map(name => fs.readFileSync(__dirname + '/' + name, 'utf8')).join('\n');
const art = new Function(source + '\nreturn makeBellroot(kit)')();
const variants = [['wick', 'raise'], ['wick', 'daze'], ['wick', 'sit:out'], ['wick', ':amber'], ['flame', 'amber']];
for (const [id, pose] of [...art.ids.map(id => [id, '']), ...variants]) {
  const hashes = new Set();
  for (let f=0; f<8; f++) {
    const s = art.frame(id, f, pose);
    const stride = s.w * s.k;
    assert.equal(s, art.frame(id, f+8, pose));
    assert(s.d.some(v => v >>> 24), 'Empty pose in ' + id);
    const clipped = s.d.some((v,i) => v >>> 24 &&
      (i < stride || i >= s.d.length - stride || i % stride === 0 || i % stride === stride-1));
    assert(!clipped, 'Cropped pose in ' + id + ' at frame ' + f);
    hashes.add(s.d.reduce((h,v) => Math.imul(h ^ v, 16777619), 2166136261));
  }
  assert.equal(hashes.size, 8, 'Repeated pose in ' + id + ' ' + pose);
  console.log(id + (pose ? ' ' + pose : '') + ' · ' + hashes.size + ' unique frames');
}
