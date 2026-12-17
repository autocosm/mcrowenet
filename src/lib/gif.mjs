// Animated GIF helpers for the build. No dependencies.
//
//   gifDuration("/assets/img/projects/x/clip.gif")  -> total play time in ms
//
// Reads the file under src/ and adds up the frame delays in its Graphic
// Control Extensions. Returns 0 when the file is missing or not a GIF.

import fs from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("..", import.meta.url));
const cache = new Map();

export function gifDuration(src) {
  if (!/\.gif$/i.test(src || "")) return 0;
  if (cache.has(src)) return cache.get(src);
  let ms = 0;
  try {
    const b = fs.readFileSync(SRC + src.replace(/^\//, ""));
    if (b.toString("latin1", 0, 3) === "GIF") {
      // Walk the blocks: a byte scan would also match inside image data.
      const table = (flags) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
      const skipSub = (i) => {
        while (i < b.length && b[i]) i += b[i] + 1;
        return i + 1;
      };
      let i = 13 + table(b[10]);
      while (i < b.length) {
        const t = b[i];
        if (t === 0x21) {
          // Graphic Control Extension: delay in 1/100 s at bytes 4-5.
          if (b[i + 1] === 0xf9) ms += b.readUInt16LE(i + 4) * 10;
          i = skipSub(i + 2);
        } else if (t === 0x2c) {
          i = skipSub(i + 10 + table(b[i + 9]) + 1);
        } else break;
      }
    }
  } catch {
    ms = 0;
  }
  cache.set(src, ms);
  return ms;
}
