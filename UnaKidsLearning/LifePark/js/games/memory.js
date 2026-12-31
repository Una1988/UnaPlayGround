/* 翻翻記憶牌。kind：same 一樣的圖、word 圖配字、count 數量配數字、case 大小寫、sum 算式配答案 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util;
  var ICONS = '🐶 🐱 🐰 🐻 🐼 🐯 🦁 🐷 🐸 🐵 🐔 🐧 🐢 🐘 🍎 🍌 🍇 🍓 🍉 🚗 🚌 🚀 ⚽ 🎈'.split(' ');
  var WORDS = [['🐶', '小狗'], ['🐱', '貓咪'], ['🐰', '兔子'], ['🐘', '大象'], ['🍎', '蘋果'], ['🍌', '香蕉'], ['🍉', '西瓜'], ['🚗', '汽車'],
    ['🚀', '火箭'], ['⭐', '星星'], ['🌙', '月亮'], ['🌸', '花朵'], ['📖', '書本'], ['🎂', '蛋糕'], ['🐧', '企鵝'], ['🌈', '彩虹']];

  var LEVELS = [
    { title: '3 對（入門）', pairs: 3, kind: 'same', preview: 5000 },
    { title: '4 對', pairs: 4, kind: 'same', preview: 5000 },
    { title: '6 對', pairs: 6, kind: 'same', preview: 6000 },
    { title: '8 對', pairs: 8, kind: 'same', preview: 6000 },
    { title: '10 對', pairs: 10, kind: 'same', preview: 6000 },
    { title: '12 對', pairs: 12, kind: 'same', preview: 7000 },
    { title: '圖配字 4 對', pairs: 4, kind: 'word', preview: 6000 },
    { title: '數量配數字', pairs: 6, kind: 'count', preview: 6000 },
    { title: '大寫配小寫', pairs: 6, kind: 'case', preview: 5000 },
    { title: '圖配字 8 對', pairs: 8, kind: 'word', preview: 6000 },
    { title: '算式配答案', pairs: 6, kind: 'sum', preview: 6000 },
    { title: '記憶王', pairs: 12, kind: 'same', preview: 3000 }
  ];

  function txt(t, size) { return '<span style="font-size:' + size + 'px">' + t + '</span>'; }
  // 產生一副牌：[{key, html, say}]
  function deck(lv) {
    var out = [], n = lv.pairs, i, pool;
    function pair(key, a, b, say) { out.push({ key: key, html: a, say: say }, { key: key, html: b, say: say }); }
    if (lv.kind === 'same') U.shuffle(ICONS).slice(0, n).forEach(function (c) { pair(c, txt(c, 100), txt(c, 100), ''); });
    else if (lv.kind === 'word') U.shuffle(WORDS).slice(0, n).forEach(function (w) { pair(w[1], txt(w[0], 100), txt(w[1], 56), w[1]); });
    else if (lv.kind === 'count') U.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n).forEach(function (k) {
      var dots = ''; for (i = 0; i < k; i++) dots += '🔵' + (i % 3 === 2 ? '<br>' : '');
      pair(k, txt(dots, 30), txt(k, 110), String(k));
    });
    else if (lv.kind === 'case') U.shuffle('ABDEGHMNPQRT'.split('')).slice(0, n).forEach(function (c) { pair(c, txt(c, 110), txt(c.toLowerCase(), 110), c); });
    else {
      pool = U.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, n);
      pool.forEach(function (s) { var a = 1 + Math.floor(Math.random() * (s - 1)); pair(s, txt(a + '＋' + (s - a), 56), txt(s, 100), a + '加' + (s - a)); });
    }
    return U.shuffle(out);
  }

  function play(li, api) {
    var lv = LEVELS[li], cards = deck(lv), n = cards.length;
    var cols = { 6: 3, 8: 4, 12: 6, 16: 8, 20: 5, 24: 8 }[n] || 6, h = n / cols > 3 ? 180 : 220;
    var open = null, lock = false, found = 0, miss = 0;
    function html(faceUp) {
      var s = '<div class="mhead"><button class="chip focusable" data-act="exit">↩ 回去</button><span>' +
        (faceUp ? '記住它們的位置！' : '翻出一樣的兩張') + '</span><span>' + lv.pairs + ' 對</span></div>' +
        '<div class="mgrid" style="width:' + (cols * 212) + 'px">';
      cards.forEach(function (c, i) {
        s += '<button class="mcard focusable' + (faceUp ? ' up' : '') + '" data-act="flip" data-i="' + i + '" style="height:' + h + 'px">' +
          '<span class="face">' + c.html + '</span><span class="back">？</span></button>';
      });
      return s + '</div>';
    }
    function flip(el) {
      var i = +el.getAttribute('data-i'), c = cards[i];
      if (lock || el.className.indexOf('up') >= 0) return;
      el.classList.add('up'); api.sfx('tick');
      if (c.say) api.say([c.say]);
      if (!open) { open = { el: el, c: c }; return; }
      var first = open; open = null;
      if (first.c.key === c.key) {
        first.el.classList.add('done'); el.classList.add('done'); api.sfx('ok'); found++;
        if (found === lv.pairs) {
          lock = true;
          api.later(function () { api.finish(miss <= lv.pairs ? 3 : (miss <= lv.pairs * 2 ? 2 : 1)); }, 1200);
        }
      } else {
        miss++; lock = true;
        api.later(function () { first.el.classList.remove('up'); el.classList.remove('up'); lock = false; }, 1100);
      }
    }
    api.show(html(true), { back: api.exit, on: { exit: api.exit, flip: function () {} } });
    api.say(['記住它們的位置！']);
    api.later(function () {
      api.show(html(false), { focus: '.mcard', back: api.exit, on: { exit: api.exit, flip: flip } });
      api.say(['翻出一樣的兩張']);
    }, lv.preview);
  }

  K.registerGame({
    id: 'memory', title: '翻翻記憶牌', icon: '🃏', desc: '記住位置找一對',
    stages: [{ name: '階段一　簡單', from: 0 }, { name: '階段二　中等', from: 2 }, { name: '階段三　困難', from: 6 }],
    levels: LEVELS, play: play, deck: deck,
    skillGroups: function () { return [{ title: '看各關星星即可', items: [] }]; }
  });
})();
