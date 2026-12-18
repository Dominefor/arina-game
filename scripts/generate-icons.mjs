import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

// CRC32 table for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, makeChunk('IHDR', ihdr), idat, iend]);
}

function clamp(v, min = 0, max = 255) {
  return v < min ? min : v > max ? max : v;
}

function blendPixel(buf, width, height, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= width || y >= height || a <= 0) return;
  const idx = (y * width + x) * 4;
  const alpha = Math.min(1, Math.max(0, a));
  const inv = 1 - alpha;
  buf[idx] = clamp(Math.round(buf[idx] * inv + r * alpha));
  buf[idx + 1] = clamp(Math.round(buf[idx + 1] * inv + g * alpha));
  buf[idx + 2] = clamp(Math.round(buf[idx + 2] * inv + b * alpha));
  buf[idx + 3] = 255;
}

function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1];
    const xj = pts[j][0], yj = pts[j][1];
    const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPolygonAA(buf, size, pts, r, g, b, alpha = 1) {
  let minX = size, maxX = 0, minY = size, maxY = 0;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const x0 = Math.max(0, Math.floor(minX) - 1);
  const x1 = Math.min(size - 1, Math.ceil(maxX) + 1);
  const y0 = Math.max(0, Math.floor(minY) - 1);
  const y1 = Math.min(size - 1, Math.ceil(maxY) + 1);

  const offsets = [0.25, 0.75];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      let hits = 0;
      for (const ox of offsets) {
        for (const oy of offsets) {
          if (pointInPolygon(x + ox, y + oy, pts)) hits++;
        }
      }
      if (hits > 0) {
        blendPixel(buf, size, size, x, y, r, g, b, (hits / 4) * alpha);
      }
    }
  }
}

function drawCircleGlow(buf, size, cx, cy, radius, r, g, b, intensity) {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const x1 = Math.min(size - 1, Math.ceil(cx + radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const y1 = Math.min(size - 1, Math.ceil(cy + radius));
  const rSq = radius * radius;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq < rSq) {
        const t = 1 - Math.sqrt(dSq) / radius;
        const a = t * t * intensity;
        blendPixel(buf, size, size, x, y, r, g, b, a);
      }
    }
  }
}

function drawStar(buf, size, cx, cy, outerR, r, g, b, alpha) {
  const pts = [];
  const innerR = outerR * 0.32;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? outerR : innerR;
    pts.push([cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad]);
  }
  fillPolygonAA(buf, size, pts, r, g, b, alpha);
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.72 : 0.92;
  const cx = size / 2;
  const cy = size / 2;

  // 1. Deep nocturnal twilight forest gradient background (100% opaque)
  for (let y = 0; y < size; y++) {
    const ty = y / size;
    for (let x = 0; x < size; x++) {
      const dx = (x - cx) / size;
      const dy = (y - cy * 0.9) / size;
      const radial = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 1.65);

      const baseR = 16 + ty * 14 + radial * 32;
      const baseG = 14 + ty * 12 + radial * 24;
      const baseB = 44 + ty * 34 + radial * 64;

      const idx = (y * size + x) * 4;
      buf[idx] = clamp(Math.round(baseR));
      buf[idx + 1] = clamp(Math.round(baseG));
      buf[idx + 2] = clamp(Math.round(baseB));
      buf[idx + 3] = 255;
    }
  }

  // Helper to transform normalized [-0.5..0.5] coords to canvas coords
  const pt = (nx, ny) => [cx + nx * size * scale, cy + ny * size * scale];

  // 2. Ambient magic & campfire glows
  drawCircleGlow(buf, size, cx, cy - 0.08 * size * scale, 0.44 * size * scale, 99, 102, 241, 0.35);
  drawCircleGlow(buf, size, cx, cy + 0.2 * size * scale, 0.38 * size * scale, 245, 158, 11, 0.36);

  // 3. Silhouette pine trees at lower corners (when not maskable edge clipped)
  const leftTree = [pt(-0.46, 0.48), pt(-0.34, 0.14), pt(-0.22, 0.48)];
  const rightTree = [pt(0.22, 0.48), pt(0.35, 0.12), pt(0.46, 0.48)];
  fillPolygonAA(buf, size, leftTree, 20, 24, 58, 0.85);
  fillPolygonAA(buf, size, rightTree, 20, 24, 58, 0.85);

  // 4. Twinkling stars in sky
  const stars = [
    [-0.31, -0.32, 0.032],
    [0.32, -0.28, 0.028],
    [-0.22, -0.14, 0.02],
    [0.24, -0.09, 0.022],
    [0.0, -0.4, 0.026],
  ];
  for (const [sx, sy, sr] of stars) {
    const [px, py] = pt(sx, sy);
    drawStar(buf, size, px, py, sr * size * scale, 254, 240, 138, 0.92);
  }

  // 5. Campfire logs at the bottom
  const log1 = [pt(-0.22, 0.34), pt(0.20, 0.26), pt(0.22, 0.32), pt(-0.20, 0.40)];
  const log2 = [pt(-0.20, 0.26), pt(0.22, 0.34), pt(0.20, 0.40), pt(-0.22, 0.32)];
  fillPolygonAA(buf, size, log1, 120, 63, 38, 1);
  fillPolygonAA(buf, size, log2, 146, 80, 48, 1);

  // 6. Cozy campfire flame behind crystal base
  const outerFlame = [
    pt(0, 0.03),
    pt(0.14, 0.17),
    pt(0.11, 0.30),
    pt(0, 0.33),
    pt(-0.11, 0.30),
    pt(-0.14, 0.17),
  ];
  fillPolygonAA(buf, size, outerFlame, 249, 115, 22, 0.95);

  const innerFlame = [
    pt(0, 0.10),
    pt(0.08, 0.20),
    pt(0.06, 0.29),
    pt(0, 0.31),
    pt(-0.06, 0.29),
    pt(-0.08, 0.20),
  ];
  fillPolygonAA(buf, size, innerFlame, 253, 224, 71, 0.96);

  // 7. Floating glowing emerald-cyan-violet Forest Crystal
  // Left facet
  fillPolygonAA(
    buf,
    size,
    [pt(0, -0.32), pt(-0.15, -0.06), pt(0, 0.15)],
    52,
    211,
    153,
    0.98
  );
  // Right facet
  fillPolygonAA(
    buf,
    size,
    [pt(0, -0.32), pt(0.15, -0.06), pt(0, 0.15)],
    16,
    185,
    129,
    0.98
  );
  // Upper highlight facet
  fillPolygonAA(
    buf,
    size,
    [pt(0, -0.32), pt(-0.08, -0.10), pt(0, -0.04), pt(0.08, -0.10)],
    167,
    243,
    208,
    0.92
  );
  // Lower crystal shadow facet
  fillPolygonAA(
    buf,
    size,
    [pt(-0.08, -0.10), pt(0, -0.04), pt(0.08, -0.10), pt(0, 0.15)],
    34,
    211,
    238,
    0.65
  );

  // 8. Bright crystal center sparkle
  const [sparkX, sparkY] = pt(0, -0.12);
  drawCircleGlow(buf, size, sparkX, sparkY, 0.12 * size * scale, 236, 253, 245, 0.55);

  return encodePNG(size, size, buf);
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const targets = [
  { file: 'apple-touch-icon.png', size: 180, maskable: false },
  { file: 'pwa-192x192.png', size: 192, maskable: false },
  { file: 'pwa-512x512.png', size: 512, maskable: false },
  { file: 'pwa-maskable-512x512.png', size: 512, maskable: true },
];

for (const t of targets) {
  const png = renderIcon(t.size, t.maskable);
  fs.writeFileSync(path.join(PUBLIC_DIR, t.file), png);
  console.log(`Generated ${t.file} (${t.size}x${t.size}, ${png.length} bytes)`);
}
