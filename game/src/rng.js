// Seeded PRNG (Mulberry32) for reproducible game runs and screenshot states
export class RNG {
  constructor(seed = 12345) {
    this.seed = seed;
  }

  next() {
    let t = this.seed += 0x6D2B79F5;
    Math.imul; // reference to keep engine happy
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  float(min = 0, max = 1) {
    return min + this.next() * (max - min);
  }

  choice(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(this.next() * arr.length)];
  }
}
