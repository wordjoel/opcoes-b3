import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

// Minimal pure-Node PNG encoder with CRC32
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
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

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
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
    raw[y * stride] = 0; // filter None
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function renderBrandIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.68 : 0.86; // 16% safe-zone padding on maskable!

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalize to [-1, 1]
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;

      // Deep navy-graphite gradient background
      const radial = clamp(1 - Math.hypot(nx * 0.8, ny * 0.8) * 0.65);
      let r = mix(7, 17, radial);
      let g = mix(11, 25, radial);
      let b = mix(18, 42, radial);
      let a = 255;

      if (!maskable) {
        // Subtle rounded squircle mask for standard icon
        const dBg = sdRoundedBox(nx, ny, 0.96, 0.96, 0.32);
        const alphaBg = 1 - smoothstep(-0.015, 0.015, dBg);
        a = Math.round(alphaBg * 255);
      }

      // Inner symbol coordinate space
      const sx = nx / scale;
      const sy = ny / scale;

      // Subtle hairline geometric diamond ring
      const dRing = Math.abs(sdRoundedBox(sx, sy, 0.72, 0.72, 0.22)) - 0.018;
      const ringAlpha = 1 - smoothstep(-0.02, 0.02, dRing);
      if (ringAlpha > 0) {
        r = mix(r, 56, ringAlpha * 0.45);
        g = mix(g, 189, ringAlpha * 0.45);
        b = mix(b, 248, ringAlpha * 0.45);
      }

      // Left candle bar (Emerald)
      const dC1 = sdRoundedBox(sx + 0.32, sy - 0.14, 0.085, 0.22, 0.03);
      const dC1Wick = sdSegment(sx, sy, -0.32, -0.22, -0.32, 0.46) - 0.022;
      const c1Alpha = 1 - smoothstep(-0.02, 0.02, Math.min(dC1, dC1Wick));
      if (c1Alpha > 0) {
        r = mix(r, 16, c1Alpha);
        g = mix(g, 185, c1Alpha);
        b = mix(b, 129, c1Alpha);
      }

      // Center ascending candle bar (Cyan)
      const dC2 = sdRoundedBox(sx, sy + 0.02, 0.085, 0.28, 0.03);
      const dC2Wick = sdSegment(sx, sy, 0, -0.44, 0, 0.36) - 0.022;
      const c2Alpha = 1 - smoothstep(-0.02, 0.02, Math.min(dC2, dC2Wick));
      if (c2Alpha > 0) {
        r = mix(r, 6, c2Alpha);
        g = mix(g, 182, c2Alpha);
        b = mix(b, 212, c2Alpha);
      }

      // Right peak candle bar (Violet-Cyan AI accent)
      const dC3 = sdRoundedBox(sx - 0.32, sy + 0.18, 0.085, 0.24, 0.03);
      const dC3Wick = sdSegment(sx, sy, 0.32, -0.52, 0.32, 0.2) - 0.022;
      const c3Alpha = 1 - smoothstep(-0.02, 0.02, Math.min(dC3, dC3Wick));
      if (c3Alpha > 0) {
        r = mix(r, 139, c3Alpha);
        g = mix(g, 92, c3Alpha);
        b = mix(b, 246, c3Alpha);
      }

      // Payoff / Hermes wing trajectory curve across bars
      const dLine1 = sdSegment(sx, sy, -0.42, 0.32, -0.04, 0.04) - 0.032;
      const dLine2 = sdSegment(sx, sy, -0.04, 0.04, 0.36, -0.34) - 0.032;
      const lineAlpha = 1 - smoothstep(-0.02, 0.02, Math.min(dLine1, dLine2));
      if (lineAlpha > 0) {
        r = mix(r, 248, lineAlpha);
        g = mix(g, 250, lineAlpha);
        b = mix(b, 252, lineAlpha);
      }

      const idx = (y * size + x) * 4;
      buf[idx] = Math.round(clamp(r, 0, 255));
      buf[idx + 1] = Math.round(clamp(g, 0, 255));
      buf[idx + 2] = Math.round(clamp(b, 0, 255));
      buf[idx + 3] = a;
    }
  }

  return encodePNG(size, size, buf);
}

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), renderBrandIcon(192, false));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), renderBrandIcon(512, false));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), renderBrandIcon(512, true));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), renderBrandIcon(180, true));

const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#11192A"/>
      <stop offset="100%" stop-color="#070B12"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <rect x="76" y="76" width="360" height="360" rx="68" stroke="#38BDF8" stroke-opacity="0.32" stroke-width="6"/>
  <line x1="168" y1="184" x2="168" y2="366" stroke="#10B981" stroke-width="10" stroke-linecap="round"/>
  <rect x="148" y="232" width="40" height="96" rx="10" fill="#10B981"/>
  <line x1="256" y1="140" x2="256" y2="346" stroke="#06B6D4" stroke-width="10" stroke-linecap="round"/>
  <rect x="236" y="186" width="40" height="120" rx="10" fill="#06B6D4"/>
  <line x1="344" y1="118" x2="344" y2="300" stroke="#8B5CF6" stroke-width="10" stroke-linecap="round"/>
  <rect x="324" y="152" width="40" height="104" rx="10" fill="#8B5CF6"/>
  <path d="M136 336L244 260L364 162" stroke="#F8FAFC" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgIcon);
console.log('Generated PWA icons in /public successfully.');
