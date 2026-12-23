// 掃描 src/assets/pets 裡所有 .webp，找出「圖案碰到畫布邊緣」（可能被切到）與「有不透明底色」的圖。
// 用法（在專案根目錄）：
//   npm i --no-save sharp
//   node tools/check-image-edges.mjs
// 會印出可疑清單，並產生 tools/edge-report.csv。
import sharp from 'sharp';
import { readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.argv[2] || 'src/assets/pets';
const BAND = 2;          // 檢查最外圍幾個像素
const ALPHA = 40;        // alpha 超過這個值才算「有東西」
const MIN_HIT = 4;       // 某一邊至少幾個像素有東西才算碰邊

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.toLowerCase().endsWith('.webp')) yield p;
  }
}

const rows = [];
let total = 0;
for await (const file of walk(ROOT)) {
  total++;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const a = (x, y) => data[(y * w + x) * 4 + 3];
  const side = { top: 0, bottom: 0, left: 0, right: 0 };
  for (let k = 0; k < BAND; k++) {
    for (let x = 0; x < w; x++) {
      if (a(x, k) > ALPHA) side.top++;
      if (a(x, h - 1 - k) > ALPHA) side.bottom++;
    }
    for (let y = 0; y < h; y++) {
      if (a(k, y) > ALPHA) side.left++;
      if (a(w - 1 - k, y) > ALPHA) side.right++;
    }
  }
  let minA = 255;
  for (let i = 3; i < data.length; i += 4) if (data[i] < minA) minA = data[i];
  const cut = Object.entries(side).filter(([, n]) => n >= MIN_HIT).map(([s, n]) => `${s}:${n}`);
  const opaque = minA > 250;                       // 完全沒有透明像素 = 帶底色
  if (cut.length || opaque || w !== h) {
    rows.push({ file: relative(ROOT, file).replaceAll('\\', '/'), size: `${w}x${h}`,
      cut: cut.join(' '), opaque: opaque ? 'yes' : '', score: Math.max(0, ...Object.values(side)) });
  }
}
rows.sort((x, y) => y.score - x.score);
const csv = ['file,size,touches_edge,opaque_background'].concat(
  rows.map(r => `${r.file},${r.size},${r.cut},${r.opaque}`)).join('\n');
await writeFile('tools/edge-report.csv', '\ufeff' + csv, 'utf8');
console.log(`掃描 ${total} 張，可疑 ${rows.length} 張（詳見 tools/edge-report.csv）`);
for (const r of rows.slice(0, 40)) console.log(`${r.file}  ${r.size}  ${r.cut}${r.opaque ? '  [不透明底]' : ''}`);
