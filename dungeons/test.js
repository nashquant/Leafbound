// Run with node dungeons/test.js. No game, browser, or saved hero is required.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = ['../px.js','art.js'].map(name => fs.readFileSync(__dirname + '/' + name, 'utf8')).join('\n');
const art = new Function(source + '\nreturn makeBellroot(kit)')();
for (const id of art.ids) {
  const hashes = new Set();
  for (let f=0; f<8; f++) {
    const s = art.frame(id, f);
    const stride = s.w * s.k;
    assert.equal(s, art.frame(id, f+8));
    assert(s.d.some(v => v >>> 24), 'Empty pose in ' + id);
    const clipped = s.d.some((v,i) => v >>> 24 &&
      (i < stride || i >= s.d.length - stride || i % stride === 0 || i % stride === stride-1));
    assert(!clipped, 'Cropped pose in ' + id + ' at frame ' + f);
    hashes.add(s.d.reduce((h,v) => Math.imul(h ^ v, 16777619), 2166136261));
  }
  assert(hashes.size > 1, 'Static poses in ' + id);
  console.log(id + ' · ' + hashes.size + ' unique frames');
}
