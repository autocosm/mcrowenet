// Responsive images: the build half of the image pipeline.
//
// tools/images.mjs (a local tool, run by hand) writes WebP variants of the
// images in src/assets/img/ to src/assets/img/variants/ and records them in
// src/assets/img/images.json:
//
//   { "/assets/img/projects/daysheet-app/hero-1.png": {
//       "width": 2400, "height": 1350,
//       "variants": [{ "src": "/assets/img/variants/projects/daysheet-app/hero-1-480.webp", "width": 480 }, …] } }
//
// The build needs no image binary: it reads that file and points every
// <img src="/assets/img/…"> it lists at its full-size WebP copy (the original
// stays as `src`, the fallback). See responsiveImages. An <img> that already
// has a srcset is left alone, and so is everything when images.json is missing.
//
// Also: imageSize() reads a PNG, JPEG, GIF or WebP file's pixel size from its
// header, so tools don't need an image binary for that either.

import fs from "node:fs";

export const MANIFEST = "images.json";
export const VARIANTS_DIR = "variants";

/** Load src/assets/img/images.json, or an empty map. */
export function loadManifest(file) {
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new Error(`${file}: ${err.message}`);
  }
}

const attrOf = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, "i"));
  return m ? m[1] : null;
};

/**
 * Point <img> tags whose src is in the manifest at their WebP copy.
 *
 * The default is one full-size WebP with the same pixel size as the
 * original: srcset="<copy>.webp" (an implicit 1x), no `sizes`. The image's
 * intrinsic size, and so its layout, is exactly what it was, and the image
 * viewer's zoom (which loads currentSrc) gets full resolution. Only the
 * bytes shrink.
 *
 * Narrower variants (made with `npm run images -- --widths …`) are used only
 * on tags that say how wide they're shown, with `sizes` or `data-sizes`:
 * without that the browser can't pick well, and `sizes="auto"` or `100vw`
 * changes the intrinsic size of images that CSS doesn't size, so they shrink
 * or stretch.
 */
export function responsiveImages(html, manifest) {
  if (!manifest || !Object.keys(manifest).length) return html;
  return html.replace(/<img\b[^>]*>/gi, (raw) => {
    const src = attrOf(raw, "src");
    const entry = src && manifest[src.split(/[?#]/)[0]];
    const tag = withSize(raw, entry);
    if (/\ssrcset\s*=/i.test(tag)) return tag;
    if (!entry?.variants?.length) return tag;
    const sizes = attrOf(tag, "sizes") || attrOf(tag, "data-sizes");
    const full = entry.variants.find((v) => v.width === entry.width);
    let srcset;
    let addSizes = "";
    if (sizes && entry.variants.length > 1) {
      const list = [...entry.variants];
      if (!full) list.push({ src, width: entry.width });
      srcset = list.map((v) => `${v.src} ${v.width}w`).join(", ");
      if (!attrOf(tag, "sizes")) addSizes = ` sizes="${sizes}"`;
    } else if (full) {
      srcset = full.src;
    } else {
      return tag;
    }
    return tag
      .replace(/\sdata-sizes\s*=\s*"[^"]*"/i, "")
      .replace(/(\ssrc\s*=\s*"[^"]*")/i, `$1 srcset="${srcset}"${addSizes}`);
  });
}

/**
 * A lazy <img> with no width/height gets its pixel size from the manifest, so
 * the browser reserves its box (the reset's `height: auto` keeps the aspect
 * ratio) before the file loads. Without it, images that load during a jump
 * to a case study chapter push the chapter down and the jump falls short.
 * CSS that sizes the image still wins; the attributes only set the ratio.
 */
function withSize(tag, entry) {
  if (!entry?.width || !entry?.height) return tag;
  if (!/\sloading\s*=\s*"lazy"/i.test(tag)) return tag;
  if (/\s(width|height)\s*=/i.test(tag)) return tag;
  return tag.replace(/^<img\b/i, `<img width="${entry.width}" height="${entry.height}"`);
}

/** Pixel size of a PNG, JPEG, GIF or WebP file, from its header. Null if unknown. */
export function imageSize(file) {
  const fd = fs.openSync(file, "r");
  try {
    const head = Buffer.alloc(64 * 1024);
    const n = fs.readSync(fd, head, 0, head.length, 0);
    const b = head.subarray(0, n);
    // PNG: IHDR right after the 8-byte signature.
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    // GIF: logical screen size.
    if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
    // WebP: RIFF....WEBP, then VP8 / VP8L / VP8X.
    if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const chunk = b.toString("ascii", 12, 16);
      if (chunk === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") {
        const bits = b.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
      if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    }
    // JPEG: walk the segments to a start-of-frame marker.
    if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      let buf = b;
      let offset = 0;
      for (;;) {
        if (i + 9 >= buf.length) {
          // Segment runs past what we read (big EXIF): read more from the file.
          offset += i;
          buf = Buffer.alloc(64 * 1024);
          const got = fs.readSync(fd, buf, 0, buf.length, offset);
          if (got < 10) return null;
          buf = buf.subarray(0, got);
          i = 0;
        }
        if (buf[i] !== 0xff) return null;
        const marker = buf[i + 1];
        if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        }
        i += 2 + len;
      }
    }
    return null;
  } finally {
    fs.closeSync(fd);
  }
}
