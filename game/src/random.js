// random.js: a tiny seeded RNG so staged shots and ambient motion are
// deterministic. The game never rolls for puzzle outcomes; the RNG only
// places gulls, stars and wave shimmer, so a screenshot can be retaken
// exactly. Seeded with mulberry32.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, low, high) {
  return low + rng() * (high - low);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function int(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}
