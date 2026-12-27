/* 補充插圖（沒有合適 emoji 的生活用品）。要放在 art.js 之後載入。
   圖示欄寫 'art:bottle' 就會用這裡的圖；其他代號仍交給 art.js。 */
(function () {
  'use strict';
  var K = window.KLP, old = K.art, INK = '#3a2a21';
  function s(inner) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke="' + INK +
      '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + inner + '</svg>';
  }
  var X = {
    // 水壺
    bottle: s('<rect x="35" y="6" width="30" height="14" rx="4" fill="#E53935"/>' +
      '<rect x="26" y="18" width="48" height="76" rx="14" fill="#4FC3F7"/>' +
      '<rect x="26" y="44" width="48" height="24" fill="#FFFFFF" opacity="0.75" stroke="none"/>' +
      '<path d="M74 34 Q92 40 74 60" fill="none"/>'),
    // 筷子
    chopsticks: s('<line x1="30" y1="94" x2="62" y2="8" stroke-width="14"/><line x1="30" y1="94" x2="62" y2="8" stroke="#E0A458" stroke-width="7"/>' +
      '<line x1="48" y1="94" x2="80" y2="8" stroke-width="14"/><line x1="48" y1="94" x2="80" y2="8" stroke="#E0A458" stroke-width="7"/>'),
    // 牙刷
    toothbrush: s('<g transform="rotate(-35 50 50)"><rect x="6" y="42" width="66" height="16" rx="8" fill="#4FC3F7"/>' +
      '<rect x="64" y="28" width="30" height="16" rx="3" fill="#FFFFFF"/><line x1="70" y1="28" x2="70" y2="20"/><line x1="78" y1="28" x2="78" y2="20"/><line x1="86" y1="28" x2="86" y2="20"/></g>'),
    // 肥皂
    soap: s('<rect x="14" y="36" width="72" height="40" rx="18" fill="#F8BBD0"/>' +
      '<circle cx="34" cy="22" r="9" fill="#FFFFFF"/><circle cx="56" cy="14" r="6" fill="#FFFFFF"/><circle cx="72" cy="26" r="8" fill="#FFFFFF"/>'),
    // 毛巾
    towel: s('<rect x="12" y="26" width="76" height="48" rx="6" fill="#81D4FA"/>' +
      '<line x1="12" y1="42" x2="88" y2="42" stroke="#FFFFFF"/><line x1="12" y1="58" x2="88" y2="58" stroke="#FFFFFF"/>' +
      '<line x1="22" y1="74" x2="22" y2="88"/><line x1="40" y1="74" x2="40" y2="88"/><line x1="58" y1="74" x2="58" y2="88"/><line x1="76" y1="74" x2="76" y2="88"/>'),
    // 枕頭
    pillow: s('<path d="M12 30 Q50 16 88 30 Q98 50 88 70 Q50 84 12 70 Q2 50 12 30 Z" fill="#FFCC80"/>' +
      '<circle cx="36" cy="46" r="3" fill="' + INK + '" stroke="none"/><circle cx="50" cy="50" r="3" fill="' + INK + '" stroke="none"/><circle cx="64" cy="46" r="3" fill="' + INK + '" stroke="none"/>'),
    // 木琴
    xylophone: s('<line x1="8" y1="86" x2="92" y2="30"/><line x1="8" y1="72" x2="92" y2="16" stroke="none"/>' +
      '<rect x="12" y="24" width="12" height="52" rx="3" fill="#E53935"/><rect x="28" y="30" width="12" height="46" rx="3" fill="#FB8C00"/>' +
      '<rect x="44" y="36" width="12" height="40" rx="3" fill="#FDD835"/><rect x="60" y="42" width="12" height="34" rx="3" fill="#43A047"/>' +
      '<rect x="76" y="48" width="12" height="28" rx="3" fill="#1E88E5"/>'),
    // 0
    zero: s('<text x="50" y="80" font-size="86" font-weight="bold" text-anchor="middle" fill="#43A047" font-family="sans-serif">0</text>')
  };
  // 掃把
  X.broom = s('<line x1="78" y1="8" x2="46" y2="52" stroke-width="12"/><line x1="78" y1="8" x2="46" y2="52" stroke="#E0A458" stroke-width="5"/>' +
    '<path d="M36 44 L58 60 L42 94 L8 70 Z" fill="#FDD835"/><path d="M28 58 L20 76 M38 64 L30 84 M47 70 L40 90" fill="none"/>');

  // 行星
  function planet(color, extra) { return s('<circle cx="50" cy="50" r="34" fill="' + color + '"/>' + (extra || '')); }
  function dots(c) { return '<circle cx="38" cy="40" r="6" fill="' + c + '" stroke="none"/><circle cx="62" cy="58" r="9" fill="' + c + '" stroke="none"/><circle cx="56" cy="32" r="4" fill="' + c + '" stroke="none"/>'; }
  function bands(c) { return '<path d="M20 38 H80 M17 54 H83 M24 69 H76" fill="none" stroke="' + c + '" stroke-width="7"/>'; }
  X.mercury = planet('#B0A8A0', dots('#8D857D'));
  X.venus = planet('#F6C667', '<path d="M24 42 Q50 30 76 46 M22 62 Q48 52 74 68" fill="none" stroke="#E09F3E"/>');
  X.mars = planet('#E4572E', dots('#A93B1E'));
  X.jupiter = planet('#E8C9A0', bands('#B97A50') + '<circle cx="63" cy="62" r="7" fill="#C0392B" stroke="none"/>');
  X.saturn = planet('#F2D58A', '<ellipse cx="50" cy="52" rx="47" ry="13" fill="none" stroke="#B08D57" stroke-width="7" transform="rotate(-18 50 52)"/>');
  X.uranus = planet('#9BE3E3', '<ellipse cx="50" cy="50" rx="10" ry="46" fill="none" transform="rotate(20 50 50)"/>');
  X.neptune = planet('#3F6FD8', bands('#7FA6F0'));

  K.art = function (code) { return X[code] || (old ? old(code) : ''); };
})();
