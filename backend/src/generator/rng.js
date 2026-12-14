export function createRng(seed) {
  let s = hashSeed(seed);
  return {
    next() {
      s ^= s << 13;
      s ^= s >> 17;
      s ^= s << 5;
      return (s >>> 0) / 0xffffffff;
    },
    nextInt(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    nextFloat(min, max, decimals = 2) {
      const val = min + this.next() * (max - min);
      return parseFloat(val.toFixed(decimals));
    },
    pick(arr) {
      return arr[this.nextInt(0, arr.length - 1)];
    },
    shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = this.nextInt(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

function hashSeed(seed) {
  const str = String(seed);
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h === 0 ? 1 : h;
}
