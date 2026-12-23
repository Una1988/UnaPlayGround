/* 內建小插圖（SVG）：不依賴 emoji 字型，電視上也一定看得到。
   在 data.js 的詞裡，圖示欄寫 'art:代號' 就會用這裡的圖，例如 ['國旗', 'art:flag', ...]。
   新增圖：在 A 裡加一個函式，回傳 100×100 座標系裡的 SVG 內容（線條顏色、粗細已經統一設定）。 */
(function () {
  'use strict';
  var K = window.KLP, DARK = '#3a2a21', A = {};

  function wrap(inner) {
    return '<svg class="art" viewBox="0 0 100 100" stroke="' + DARK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + inner + '</svg>';
  }
  function rays(cx, cy, r1, r2, n, a0, a1, extra) {
    var h = '', i, a, t;
    for (i = 0; i < n; i++) {
      t = n === 1 ? 0 : i / (n - 1);
      a = (a0 + (a1 - a0) * t) * Math.PI / 180;
      h += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) +
        '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) + '" ' + extra + '/>';
    }
    return h;
  }

  A.flag = function () {   // 國旗
    return '<rect x="12" y="8" width="4" height="86" rx="2" fill="#b9a58a"/>' +
      '<rect x="16" y="14" width="76" height="52" fill="#e53935"/>' +
      '<rect x="16" y="14" width="38" height="26" fill="#1e5bb8" stroke="none"/>' +
      rays(35, 27, 8, 11.5, 12, 0, 330, 'stroke="#fff" stroke-width="2"') +
      '<circle cx="35" cy="27" r="6.2" fill="#fff" stroke="none"/>' +
      '<rect x="16" y="14" width="76" height="52" fill="none"/>';
  };
  A.orchard = function () {  // 果園
    return '<path d="M4 90 Q50 82 96 90 V97 H4Z" fill="#8fd18a" stroke="none"/>' +
      '<rect x="43" y="50" width="14" height="42" rx="3" fill="#8d5a2b"/>' +
      '<circle cx="28" cy="46" r="16" fill="#4cbf7a"/><circle cx="72" cy="46" r="16" fill="#4cbf7a"/><circle cx="50" cy="32" r="25" fill="#4cbf7a"/>' +
      '<circle cx="40" cy="28" r="5.5" fill="#e53935"/><circle cx="60" cy="24" r="5.5" fill="#e53935"/>' +
      '<circle cx="53" cy="44" r="5.5" fill="#e53935"/><circle cx="29" cy="48" r="5.5" fill="#e53935"/><circle cx="73" cy="48" r="5.5" fill="#e53935"/>';
  };
  A.swan = function () {   // 天鵝
    return '<path d="M6 86 Q20 80 34 86 T62 86 T94 86" fill="none" stroke="#4aa8ff" stroke-width="4"/>' +
      '<path d="M66 64 C92 58 88 26 66 26" fill="none" stroke-width="16"/>' +
      '<ellipse cx="48" cy="70" rx="33" ry="15" fill="#fff"/>' +
      '<path d="M66 64 C92 58 88 26 66 26" fill="none" stroke="#fff" stroke-width="10"/>' +
      '<path d="M34 70 Q50 58 70 68" fill="none" stroke-width="2.5"/>' +
      '<circle cx="62" cy="26" r="9" fill="#fff"/>' +
      '<polygon points="54,23 41,27.5 54,31" fill="#ff9800"/>' +
      '<circle cx="62" cy="24" r="2" fill="' + DARK + '" stroke="none"/>';
  };
  A.croc = function () {   // 鱷魚
    return '<path d="M4 68 Q20 50 36 60 V76 Q20 80 4 68Z" fill="#4cbf7a"/>' +
      '<rect x="31" y="77" width="10" height="13" rx="4" fill="#3a9d62"/><rect x="55" y="77" width="10" height="13" rx="4" fill="#3a9d62"/>' +
      '<rect x="24" y="52" width="48" height="28" rx="14" fill="#4cbf7a"/>' +
      '<polygon points="30,52 35,44 40,52" fill="#3a9d62"/><polygon points="42,52 47,44 52,52" fill="#3a9d62"/><polygon points="54,52 59,44 64,52" fill="#3a9d62"/>' +
      '<path d="M62 52 L93 55 Q99 61 93 68 L62 76Z" fill="#4cbf7a"/>' +
      '<polygon points="70,66 74,59 78,66" fill="#fff"/><polygon points="80,65 84,58 88,65" fill="#fff"/>' +
      '<circle cx="70" cy="52" r="6" fill="#fff"/><circle cx="71.5" cy="52" r="2.6" fill="' + DARK + '" stroke="none"/>';
  };
  A.picnic = function () { // 野餐
    return '<path d="M26 48 C26 12 74 12 74 48" fill="none" stroke-width="6"/>' +
      '<path d="M12 46 H88 L80 86 Q79 91 74 91 H26 Q21 91 20 86Z" fill="#d9a05b"/>' +
      '<path d="M17 62 H83 M19 76 H81" fill="none" stroke-width="2"/>' +
      '<path d="M10 40 H90 L88 54 H12Z" fill="#fff"/>' +
      '<rect x="16" y="40" width="10" height="14" fill="#e53935" stroke="none"/><rect x="36" y="40" width="10" height="14" fill="#e53935" stroke="none"/>' +
      '<rect x="56" y="40" width="10" height="14" fill="#e53935" stroke="none"/><rect x="76" y="40" width="10" height="14" fill="#e53935" stroke="none"/>' +
      '<path d="M10 40 H90 L88 54 H12Z" fill="none"/>';
  };
  A.shoe = function () {   // 鞋子
    return '<path d="M10 74 V48 Q10 38 21 38 H38 Q42 54 56 57 L82 62 Q93 64 93 74Z" fill="#1e88e5"/>' +
      '<path d="M8 74 H94 V82 Q94 87 89 87 H13 Q8 87 8 82Z" fill="#fff"/>' +
      '<path d="M44 43 L54 49 M51 39 L60 46 M37 47 L46 53" fill="none" stroke="#fff" stroke-width="3"/>' +
      '<path d="M70 62 Q86 62 92 70" fill="none" stroke="#fff" stroke-width="2.5"/>';
  };
  A.lid = function () {    // 蓋子
    return '<rect x="40" y="16" width="20" height="16" rx="6" fill="#ff7a59"/>' +
      '<path d="M8 70 Q8 32 50 32 Q92 32 92 70Z" fill="#cfd8dc"/>' +
      '<path d="M4 70 H96 Q96 80 90 80 H10 Q4 80 4 70Z" fill="#b0bec5"/>' +
      '<path d="M22 58 Q26 44 40 40" fill="none" stroke="#fff" stroke-width="4"/>';
  };
  A.turtle = function () { // 烏龜
    return '<path d="M12 70 L2 74 L12 78Z" fill="#a5d66b"/>' +
      '<rect x="22" y="72" width="14" height="16" rx="6" fill="#a5d66b"/><rect x="58" y="72" width="14" height="16" rx="6" fill="#a5d66b"/>' +
      '<circle cx="84" cy="58" r="11" fill="#a5d66b"/><circle cx="87" cy="55" r="2.4" fill="' + DARK + '" stroke="none"/>' +
      '<path d="M12 74 Q12 28 48 28 Q84 28 84 74Z" fill="#4cbf7a"/>' +
      '<path d="M48 28 V74 M30 40 L34 74 M66 40 L62 74 M16 58 H80" fill="none" stroke-width="2.5"/>';
  };
  A.shell = function () {  // 貝殼
    return '<path d="M40 84 H60 L56 94 H44Z" fill="#f0d9b5"/>' +
      '<path d="M50 88 L10 52 Q6 30 28 22 Q50 12 72 22 Q94 30 90 52Z" fill="#f8b4c4"/>' +
      '<path d="M50 88 L22 28 M50 88 L36 18 M50 88 L50 14 M50 88 L64 18 M50 88 L78 28" fill="none" stroke-width="2.4"/>';
  };
  A.dog = function () {    // 小狗
    return '<path d="M16 24 Q4 60 28 66 Q36 44 30 24Z" fill="#8d5a2b"/><path d="M84 24 Q96 60 72 66 Q64 44 70 24Z" fill="#8d5a2b"/>' +
      '<ellipse cx="50" cy="56" rx="31" ry="31" fill="#f6e3c5"/>' +
      '<circle cx="38" cy="48" r="4.2" fill="' + DARK + '" stroke="none"/><circle cx="62" cy="48" r="4.2" fill="' + DARK + '" stroke="none"/>' +
      '<ellipse cx="50" cy="68" rx="15" ry="11" fill="#fff"/>' +
      '<path d="M46 74 Q50 90 55 74Z" fill="#ff7a8a" stroke-width="2"/>' +
      '<ellipse cx="50" cy="62" rx="6.5" ry="4.8" fill="' + DARK + '"/>' +
      '<path d="M50 66 V73 M41 73 Q50 80 59 73" fill="none" stroke-width="2.5"/>';
  };
  A.sunrise = function () { // 早晨
    return rays(50, 68, 31, 44, 7, 190, 350, 'stroke="#ffb400" stroke-width="5"') +
      '<path d="M22 68 A28 28 0 0 1 78 68Z" fill="#ffc83d"/>' +
      '<path d="M6 68 H94" fill="none"/>' +
      '<path d="M14 80 H86 M26 91 H74" fill="none" stroke="#4aa8ff" stroke-width="4.5"/>';
  };
  A.door = function () {   // 門
    return '<rect x="20" y="8" width="60" height="86" rx="5" fill="#a8703a"/>' +
      '<rect x="29" y="17" width="42" height="30" rx="3" fill="#c58a4e"/><rect x="29" y="55" width="42" height="31" rx="3" fill="#c58a4e"/>' +
      '<circle cx="66" cy="51" r="4" fill="#ffc83d"/>';
  };
  A.steel = function () {  // 鋼鐵
    return '<path d="M10 20 H90 V34 H57 V66 H90 V80 H10 V66 H43 V34 H10Z" fill="#9aa7b0"/>' +
      '<path d="M17 27 H38 M17 73 H38" fill="none" stroke="#fff" stroke-width="3.5"/>' +
      '<circle cx="78" cy="27" r="2.6" fill="#607d8b" stroke-width="2"/><circle cx="78" cy="73" r="2.6" fill="#607d8b" stroke-width="2"/>';
  };
  A.mango = function () {  // 芒果
    return '<path d="M20 58 C14 32 42 14 68 22 C92 30 90 64 64 82 C44 96 24 82 20 58Z" fill="#ffb300"/>' +
      '<path d="M64 30 C82 36 82 58 68 74" fill="none" stroke="#ff7043" stroke-width="5" opacity=".75"/>' +
      '<path d="M50 20 C52 8 66 4 78 8 C74 18 62 22 50 20Z" fill="#43a047"/>';
  };
  A.bow = function () {    // 弓
    return '<path d="M30 8 Q80 50 30 92" fill="none" stroke="#8d5a2b" stroke-width="7"/>' +
      '<path d="M30 8 V92" fill="none" stroke-width="2"/>' +
      '<path d="M30 50 H88" fill="none" stroke-width="4"/>' +
      '<polygon points="94,50 80,42 80,58" fill="#b0bec5"/>' +
      '<polygon points="30,50 22,41 36,41 44,50 36,59 22,59" fill="#e53935"/>';
  };
  A.matsutake = function () { // 松茸
    return '<path d="M38 50 Q36 74 34 92 H66 Q64 74 62 50Z" fill="#f4e4c9"/>' +
      '<path d="M10 56 Q10 16 50 14 Q90 16 90 56 Q50 66 10 56Z" fill="#b5835a"/>' +
      '<ellipse cx="34" cy="36" rx="7" ry="4.5" fill="#d9b48a" stroke="none"/><ellipse cx="60" cy="30" rx="8" ry="4.5" fill="#d9b48a" stroke="none"/>' +
      '<ellipse cx="72" cy="46" rx="6" ry="4" fill="#d9b48a" stroke="none"/>' +
      '<path d="M14 57 Q50 68 86 57" fill="none" stroke-width="2.5"/>';
  };

  K.art = function (name) { return A[name] ? wrap(A[name]()) : ''; };
  K.artNames = Object.keys(A);
})();
