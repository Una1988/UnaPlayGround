// 產生所有角色某一種圖的總覽圖，用來一次檢查方向與構圖。
// 用法（在專案根目錄 UnaMiuPet 執行，sharp 之前已安裝）：
//   node tools/make-peek-sheet.mjs          → 探頭圖 peek.webp
//   node tools/make-peek-sheet.mjs walk     → 走路圖 walk.webp
// 輸出：tools/sheets/<名稱>-all.png、tools/sheets/<名稱>-all.csv
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const NAME = process.argv[2] || 'peek';
const root = 'src/assets/pets';
const CELL = 180, COLS = 10;
const ids = fs.readdirSync(root)
  .filter((d) => fs.existsSync(path.join(root, d, NAME + '.webp')))
  .sort();

const rows = Math.ceil(ids.length / COLS);
const layers = [];
const csv = ['index,row,col,id'];
for (let i = 0; i < ids.length; i++) {
  const row = Math.floor(i / COLS), col = i % COLS;
  const buf = await sharp(path.join(root, ids[i], NAME + '.webp'))
    .resize(CELL - 8, CELL - 8, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer();
  layers.push({ input: buf, left: col * CELL + 4, top: row * CELL + 4 });
  csv.push([i + 1, row + 1, col + 1, ids[i]].join(','));
}

fs.mkdirSync('tools/sheets', { recursive: true });
await sharp({
  create: { width: COLS * CELL, height: rows * CELL, channels: 4,
    background: { r: 214, g: 218, b: 228, alpha: 1 } }
}).composite(layers).png().toFile('tools/sheets/' + NAME + '-all.png');
fs.writeFileSync('tools/sheets/' + NAME + '-all.csv', csv.join('\n'), 'utf8');
console.log('完成：' + ids.length + ' 張 → tools/sheets/' + NAME + '-all.png');
