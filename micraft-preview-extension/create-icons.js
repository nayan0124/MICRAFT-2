// Pure Node.js PNG icon generator — no external dependencies
// Uses raw PNG byte encoding (no zlib compression, for simplicity)

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  const table = (() => {
    const t = [];
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t.push(c);
    }
    return t;
  })();
  let c = 0xFFFFFFFF;
  for (const byte of buf) c = table[(c ^ byte) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function uint32BE(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n, 0);
  return b;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const len = uint32BE(data.length);
  const crc = uint32BE(crc32(Buffer.concat([typeBytes, data])));
  return Buffer.concat([len, typeBytes, data, crc]);
}

function makePNG(size, drawFn) {
  // RGBA pixel array
  const pixels = new Uint8Array(size * size * 4);
  drawFn(pixels, size);

  // Build PNG scanlines: each row prefixed with filter byte 0
  const rawRows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4);
    row[0] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      row[1 + x * 4]     = pixels[i];
      row[1 + x * 4 + 1] = pixels[i + 1];
      row[1 + x * 4 + 2] = pixels[i + 2];
      row[1 + x * 4 + 3] = pixels[i + 3];
    }
    rawRows.push(row);
  }

  const rawData = Buffer.concat(rawRows);
  const compressed = zlib.deflateSync(rawData, { level: 9 });

  const IHDR = Buffer.alloc(13);
  IHDR.writeUInt32BE(size, 0);
  IHDR.writeUInt32BE(size, 4);
  IHDR[8] = 8;   // bit depth
  IHDR[9] = 2;   // color type = RGB (we'll use RGBA → color type 6)

  // Re-do with color type 6 (RGBA)
  IHDR[9] = 6;   // RGBA
  IHDR[10] = 0;  IHDR[11] = 0;  IHDR[12] = 0;

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]); // PNG signature

  return Buffer.concat([
    header,
    pngChunk('IHDR', IHDR),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Hex color → [r, g, b]
const hex2rgb = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];

// Bilinear-interpolated color between rust (#C85A32) and rose (#D98282) based on position
const RUST = hex2rgb('#C85A32');
const ROSE = hex2rgb('#D98282');

function lerp(a, b, t) { return Math.round(a + (b - a) * t); }

function drawIcon(pixels, size) {
  const cx = size / 2, cy = size / 2;
  const r  = size * 0.44; // circle radius for visual icon
  const cornerR = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = x - cx, dy = y - cy;

      // Rounded-rect mask via signed-distance approximation
      const qx = Math.abs(dx) - (cx - cornerR);
      const qy = Math.abs(dy) - (cy - cornerR);
      const dist = Math.sqrt(Math.max(qx, 0)**2 + Math.max(qy, 0)**2) - cornerR;
      const inside = dist < 0.5;

      if (inside) {
        // Gradient along diagonal
        const t = (x + y) / (size * 2);
        const [rr, rg, rb] = [lerp(RUST[0], ROSE[0], t), lerp(RUST[1], ROSE[1], t), lerp(RUST[2], ROSE[2], t)];
        pixels[i]   = rr;
        pixels[i+1] = rg;
        pixels[i+2] = rb;
        pixels[i+3] = 255;
      } else {
        pixels[i+3] = 0; // transparent
      }
    }
  }

  // Draw white "M" using simple pixel-font bitmask
  drawLetter(pixels, size, 'M');
}

// Minimal 5×7 M glyph
const M_BITS = [
  '10001',
  '11011',
  '10101',
  '10001',
  '10001',
  '10001',
  '10001',
];

function drawLetter(pixels, size, _letter) {
  const gridCols = M_BITS[0].length;
  const gridRows = M_BITS.length;
  const scale    = size / 10;
  const gW       = gridCols * scale;
  const gH       = gridRows * scale;
  const offX     = Math.round((size - gW) / 2);
  const offY     = Math.round((size - gH) / 2 - size * 0.01);

  for (let gy = 0; gy < gridRows; gy++) {
    for (let gx = 0; gx < gridCols; gx++) {
      if (M_BITS[gy][gx] !== '1') continue;
      for (let py = 0; py < scale; py++) {
        for (let px = 0; px < scale; px++) {
          const sx = Math.floor(offX + gx * scale + px);
          const sy = Math.floor(offY + gy * scale + py);
          if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
          const i = (sy * size + sx) * 4;
          if (pixels[i+3] === 0) continue; // outside bg
          pixels[i]   = 255;
          pixels[i+1] = 255;
          pixels[i+2] = 255;
          pixels[i+3] = 255;
        }
      }
    }
  }
}

const dir = path.join(__dirname, 'icons');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

[16, 48, 128].forEach(s => {
  const buf = makePNG(s, drawIcon);
  const outPath = path.join(dir, `icon-${s}.png`);
  fs.writeFileSync(outPath, buf);
  console.log(`Created icons/icon-${s}.png (${buf.length} bytes)`);
});
