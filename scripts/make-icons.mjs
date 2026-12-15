/**
 * 앱의 마크를 한 곳에서 그린다. 말풍선 하나, 흑백뿐.
 * 그림판 없이 PNG를 직접 쓰는 이유는 아이콘이 코드로 재현되어야 하기 때문이다 —
 * 모서리 하나 바꾸려고 디자인 파일을 찾아다니지 않는다.
 *
 * 안드로이드 알림 아이콘은 알파만 쓰고 색은 버린다. 그래서 안쪽 무늬 없이 한 덩어리로 그리고,
 * 24dp로 줄어들어도 읽히는지가 유일한 기준이다.
 */
import { deflateSync } from "node:zlib";
import { writeFile } from "node:fs/promises";

/**
 * 0~1 좌표계의 마크. 모든 크기가 여기서 나온다.
 *
 * dialog: 말풍선 둘 — 묻는 쪽과 답하는 쪽. 면접은 혼잣말이 아니다.
 * single: 말풍선 하나. 알림 아이콘처럼 24dp까지 줄어드는 자리에 쓴다.
 */
const DIALOG = [
  {
    box: { x0: 0.05, y0: 0.07, x1: 0.62, y1: 0.45, r: 0.11 },
    tail: [
      [0.18, 0.45],
      [0.18, 0.6],
      [0.33, 0.45],
    ],
  },
  {
    box: { x0: 0.44, y0: 0.66, x1: 0.95, y1: 0.95, r: 0.1 },
    tail: [
      [0.66, 0.66],
      [0.8, 0.66],
      [0.8, 0.51],
    ],
  },
];

const SINGLE = [
  {
    box: { x0: 0.1042, y0: 0.1458, x1: 0.8958, y1: 0.6875, r: 0.1458 },
    tail: [
      [0.2708, 0.6875],
      [0.2708, 0.8958],
      [0.5, 0.6875],
    ],
  },
];

const INK = [17, 17, 17];
const PAPER = [255, 255, 255];

const inRoundRect = (x, y, box) => {
  const { x0, y0, x1, y1, r } = box;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};

const inTriangle = (x, y, tri) => {
  const sign = (p, q, s) => (p[0] - s[0]) * (q[1] - s[1]) - (q[0] - s[0]) * (p[1] - s[1]);
  const d1 = sign([x, y], tri[0], tri[1]);
  const d2 = sign([x, y], tri[1], tri[2]);
  const d3 = sign([x, y], tri[2], tri[0]);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

const inMark = (x, y, parts) =>
  parts.some((p) => inRoundRect(x, y, p.box) || inTriangle(x, y, p.tail));

const SS = 4; // 한 변당 표본 수. 가장자리를 부드럽게 하려고 겹쳐 뜬다.

/**
 * @param size 한 변의 픽셀
 * @param glyph 말풍선 색
 * @param bg 배경색, null이면 투명
 * @param scale 캔버스 대비 마크 크기. 안드로이드 적응형 아이콘은 가운데 2/3 안에 들어와야 한다.
 * @param parts 그릴 말풍선들
 */
function render(size, glyph, bg, scale, parts) {
  const off = (1 - scale) / 2;
  const rows = [];
  for (let y = 0; y < size; y += 1) {
    const row = Buffer.alloc(1 + size * 4); // 줄 앞의 0은 PNG 필터 종류(None)
    for (let x = 0; x < size; x += 1) {
      let hits = 0;
      for (let sy = 0; sy < SS; sy += 1) {
        for (let sx = 0; sx < SS; sx += 1) {
          const ux = ((x + (sx + 0.5) / SS) / size - off) / scale;
          const uy = ((y + (sy + 0.5) / SS) / size - off) / scale;
          if (inMark(ux, uy, parts)) hits += 1;
        }
      }
      const cover = hits / (SS * SS);
      const at = 1 + x * 4;
      if (bg) {
        // 배경이 있으면 마크를 그 위에 섞는다. iOS 아이콘은 투명을 허용하지 않는다.
        for (let i = 0; i < 3; i += 1) {
          row[at + i] = Math.round(bg[i] + (glyph[i] - bg[i]) * cover);
        }
        row[at + 3] = 255;
      } else {
        row[at] = glyph[0];
        row[at + 1] = glyph[1];
        row[at + 2] = glyph[2];
        row[at + 3] = Math.round(cover * 255);
      }
    }
    rows.push(row);
  }
  return encode(size, rows);
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
function encode(size, rows) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const JOBS = [
  // iOS와 기본 앱 아이콘. 투명이 없어야 하므로 검정 바탕에 흰 마크.
  { file: "icon.png", size: 1024, glyph: PAPER, bg: INK, scale: 0.62, parts: DIALOG },
  // 안드로이드 적응형 아이콘의 앞면. 바탕색은 app.json이 칠한다.
  // 0.55는 원형으로 깎였을 때 대각선 모서리가 안전 영역 안에 남는 가장 큰 값이다.
  { file: "android-icon-foreground.png", size: 512, glyph: PAPER, bg: null, scale: 0.55, parts: DIALOG },
  // 테마 아이콘. 시스템이 알아서 물들이므로 흰 실루엣으로만 둔다.
  { file: "android-icon-monochrome.png", size: 512, glyph: PAPER, bg: null, scale: 0.55, parts: DIALOG },
  // 알림. 알파만 쓰이고 24dp까지 줄어든다.
  { file: "notification-icon.png", size: 96, glyph: PAPER, bg: null, scale: 1, parts: SINGLE },
  // 스플래시는 바탕이 밝고 어두운 두 벌이라 마크도 두 벌이 필요하다.
  { file: "splash-icon.png", size: 256, glyph: INK, bg: null, scale: 0.92, parts: DIALOG },
  { file: "splash-icon-dark.png", size: 256, glyph: PAPER, bg: null, scale: 0.92, parts: DIALOG },
  { file: "favicon.png", size: 64, glyph: INK, bg: null, scale: 1, parts: SINGLE },
];

for (const job of JOBS) {
  const png = render(job.size, job.glyph, job.bg, job.scale, job.parts);
  await writeFile(`assets/images/${job.file}`, png);
  console.log(`assets/images/${job.file} ${job.size}x${job.size} ${(png.length / 1024).toFixed(1)}kB`);
}
