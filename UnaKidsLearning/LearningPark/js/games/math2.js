/* 二年級數學：除法、長度、時間、分數、應用題。
   題目全部隨機產生（數字、人名、物品、問法都會換），不用寫題庫。
   每一關的 types 是這一關會輪流出的題型。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, INK = '#3a2a21';
  var NAMES = ['小安', '小美', '阿明', '小華', '妹妹', '弟弟', '哥哥', '姊姊', '爸爸', '媽媽', '阿公', '老師'];
  var THINGS = [['🍎', '蘋果', '顆'], ['🍪', '餅乾', '片'], ['🍬', '糖果', '顆'], ['✏️', '鉛筆', '枝'], ['⭐', '貼紙', '張'], ['🍓', '草莓', '顆'], ['🎈', '氣球', '顆'], ['📕', '故事書', '本']];
  var BOXES = ['盤', '盒', '袋', '籃'];

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return U.pick(a); }

  /* ── 選項 ── */
  function opts(right, wrongs, k, html) {
    var list = [right], seen = {}; seen[String(right)] = 1;
    U.shuffle(wrongs).forEach(function (w) { if (list.length < k && !seen[String(w)]) { seen[String(w)] = 1; list.push(w); } });
    return U.shuffle(list).map(function (x) { return { html: html(x), correct: String(x) === String(right) }; });
  }
  function nums(ans, k, unit) {
    var w = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans * 2].filter(function (x) { return x >= 0 && x !== ans; });
    var i; for (i = 0; w.length < 5; i++) w.push(ans + 3 + i);
    return opts(ans, w, k, function (x) { return '<span class="' + (unit ? 'wd lone' : 'sym') + '">' + x + (unit || '') + '</span>'; });
  }
  function words(right, wrongs, k) { return opts(right, wrongs, k, function (x) { return '<span class="wd lone">' + x + '</span>'; }); }

  /* ── 圖 ── */
  function big(t) { return '<div style="font-size:120px;line-height:1.3;font-weight:bold;white-space:nowrap">' + t + '</div>'; }
  function items(icon, n) {
    var h = '<div style="max-width:900px;margin:0 auto;font-size:52px;line-height:1.3">', i;
    for (i = 0; i < n; i++) h += icon + (i % 10 === 9 ? '<br>' : ' ');
    return h + '</div>';
  }
  function frac(n, d, size) {
    return '<span style="display:inline-block;text-align:center;font-weight:bold;line-height:1.1;font-size:' + size + 'px;vertical-align:middle">' +
      '<span style="display:block;border-bottom:8px solid ' + INK + ';padding:0 20px">' + n + '</span><span style="display:block">' + d + '</span></span>';
  }
  function pie(n, d, px) {
    var s = '<svg viewBox="0 0 100 100" width="' + px + '" height="' + px + '" stroke="' + INK + '" stroke-width="2">', i, a, b;
    for (i = 0; i < d; i++) {
      a = 2 * Math.PI * i / d - Math.PI / 2; b = 2 * Math.PI * (i + 1) / d - Math.PI / 2;
      s += '<path d="M50 50 L' + (50 + 46 * Math.cos(a)).toFixed(2) + ' ' + (50 + 46 * Math.sin(a)).toFixed(2) + ' A46 46 0 0 1 ' +
        (50 + 46 * Math.cos(b)).toFixed(2) + ' ' + (50 + 46 * Math.sin(b)).toFixed(2) + ' Z" fill="' + (i < n ? '#ff8a65' : '#fff') + '"/>';
    }
    return s + '</svg>';
  }
  function strip(n, d, w) {
    var s = '<svg viewBox="0 0 ' + (d * 40 + 4) + ' 64" width="' + w + '" height="' + Math.round(w * 64 / (d * 40 + 4)) + '" stroke="' + INK + '" stroke-width="3">', i;
    for (i = 0; i < d; i++) s += '<rect x="' + (2 + i * 40) + '" y="2" width="40" height="60" fill="' + (i < n ? '#64b5f6' : '#fff') + '"/>';
    return s + '</svg>';
  }
  // 直尺：物品從 from 量到 to
  function ruler(from, to) {
    var u = 70, s = '<svg viewBox="0 0 ' + (15 * u + 40) + ' 150" width="1100" height="' + Math.round(1100 * 150 / (15 * u + 40)) + '">', i;
    s += '<rect x="' + (20 + from * u) + '" y="12" width="' + (to - from) * u + '" height="44" rx="12" fill="#ffb74d" stroke="' + INK + '" stroke-width="5"/>';
    s += '<rect x="4" y="70" width="' + (15 * u + 32) + '" height="76" fill="#fff59d" stroke="' + INK + '" stroke-width="5"/>';
    for (i = 0; i <= 15; i++) s += '<line x1="' + (20 + i * u) + '" y1="70" x2="' + (20 + i * u) + '" y2="100" stroke="' + INK + '" stroke-width="4"/><text x="' + (20 + i * u) + '" y="134" font-size="30" text-anchor="middle" fill="' + INK + '">' + i + '</text>';
    return s + '</svg>';
  }
  function calendar(first, days, mark) {
    var h = '<table style="margin:0 auto;border-collapse:collapse;font-size:34px;line-height:1.3;background:#fff"><tr>', i, d;
    ['日', '一', '二', '三', '四', '五', '六'].forEach(function (w) { h += '<th style="border:3px solid ' + INK + ';width:90px;background:#ffd54f">' + w + '</th>'; });
    h += '</tr><tr>';
    for (i = 0; i < first; i++) h += '<td style="border:3px solid ' + INK + '"></td>';
    for (d = 1; d <= days; d++) {
      h += '<td style="border:3px solid ' + INK + ';text-align:center' + (d === mark ? ';background:#ff8a65;font-weight:bold' : '') + '">' + d + '</td>';
      if ((first + d) % 7 === 0 && d < days) h += '</tr><tr>';
    }
    return h + '</tr></table>';
  }
  function hm(m) { var h = Math.floor(m / 60) % 12 || 12, x = m % 60; return h + '點' + (x ? x + '分' : ''); }

  function make(q) { q.say = q.say || [q.text]; return q; }
  var G = {};

  /* ───── 除法 ───── */
  G.share = function () {
    var each = rnd(2, 6), n = rnd(2, 5), t = pick(THINGS), box = pick(BOXES), who = n;
    return make({ top: items(t[0], each * n), text: each * n + t[2] + t[1] + '平分成 ' + who + ' ' + box + '，每' + box + '有幾' + t[2] + '？',
      options: nums(each, 3), praise: ['每' + box + each + t[2] + '！'], sig: 'sh' + t[1] + each + 'x' + n, check: [each, (each * n) / n] });
  };
  G.group = function () {
    var each = rnd(2, 6), n = rnd(2, 6), t = pick(THINGS), box = pick(BOXES);
    return make({ top: items(t[0], each * n), text: each * n + t[2] + t[1] + '，每' + box + '放 ' + each + t[2] + '，可以放幾' + box + '？',
      options: nums(n, 3), praise: ['可以放' + n + box + '！'], sig: 'gr' + t[1] + each + 'x' + n, check: [n, (each * n) / each] });
  };
  G.divEq = function () {
    var a = rnd(2, 9), b = rnd(1, 9);
    return make({ top: big((a * b) + ' ÷ ' + a + ' ＝ □'), text: '□ 是多少？', say: [(a * b) + '除以' + a + '是多少？'], options: nums(b, 4), praise: [(a * b) + '除以' + a + '等於' + b + '！'], sig: 'de' + a + ':' + b, check: [b, (a * b) / a] });
  };
  G.divFill = function () {
    var a = rnd(2, 9), b = rnd(2, 9), mulForm = Math.random() < 0.5;
    return make({ top: big(mulForm ? a + ' × □ ＝ ' + a * b : (a * b) + ' ÷ □ ＝ ' + b), text: '□ 要填多少？', options: nums(mulForm ? b : a, 4),
      praise: ['答對了！'], sig: 'df' + a + ':' + b + mulForm, check: [mulForm ? b : a, mulForm ? (a * b) / a : (a * b) / b] });
  };
  G.divWhich = function () {
    var a = rnd(2, 8), b = rnd(2, 8), t = pick(THINGS), name = pick(NAMES), r = (a * b) + ' ÷ ' + a;
    return make({ top: '<span class="pic-big">' + t[0] + '</span>', text: name + '把 ' + a * b + t[2] + t[1] + '分給 ' + a + ' 個人，一樣多。要用哪個算式？',
      options: words(r, [(a * b) + ' ＋ ' + a, (a * b) + ' － ' + a, (a * b) + ' × ' + a], 3), praise: ['平分要用除法！'], sig: 'dw' + a + b + t[1] });
  };

  /* ───── 長度 ───── */
  G.ruler = function () {
    var from = Math.random() < 0.5 ? 0 : rnd(1, 5), len = rnd(2, 9), thing = pick(['蠟筆', '橡皮擦', '迴紋針', '鑰匙', '葉子', '積木']);
    return make({ top: ruler(from, from + len), text: '這個' + thing + '長幾公分？', options: nums(len, 3, ' 公分'), praise: [len + '公分！'], sig: 'ru' + from + ':' + len, check: [len, (from + len) - from] });
  };
  G.convert = function () {
    var m = rnd(1, 9), c = pick([0, rnd(1, 99), rnd(1, 9) * 10]), total = m * 100 + c, toCm = Math.random() < 0.5;
    function mc(v) { return Math.floor(v / 100) + '公尺' + (v % 100 ? (v % 100) + '公分' : ''); }
    return make({ top: big(toCm ? mc(total) : total + ' 公分'), text: toCm ? '是幾公分？' : '是幾公尺幾公分？',
      options: toCm ? words(total + '公分', [m * 10 + c + '公分', (total + 100) + '公分', (m + c) + '公分', (total - 10) + '公分', (total + 10) + '公分'], 3)
                    : words(mc(total), [mc(total + 100), mc(m * 100 + (c % 10) * 10 + Math.floor(c / 10)), mc(total + 10), mc(total + 1)], 3),
      praise: ['答對了！1公尺是100公分。'], sig: 'cv' + total + toCm });
  };
  G.addLen = function () {
    var a = rnd(12, 80), b = rnd(8, 60), plus = Math.random() < 0.5, x = Math.max(a, b), y = Math.min(a, b);
    if (!plus && x === y) x += 7;
    var ans = plus ? a + b : x - y, name = pick(NAMES), thing = pick(['緞帶', '繩子', '紙條', '吸管']);
    return make({ top: '<span class="pic-big">📏</span>', text: plus ? name + '把 ' + a + ' 公分和 ' + b + ' 公分的' + thing + '接起來，一共幾公分？'
      : name + '有 ' + x + ' 公分的' + thing + '，剪掉 ' + y + ' 公分，剩幾公分？', options: nums(ans, 3, ' 公分'), praise: [ans + '公分！'], sig: 'al' + a + ':' + b + plus, check: [ans, plus ? a + b : x - y] });
  };
  G.unit = function () {
    var L = [['鉛筆', '✏️', '公分', 18], ['教室', '🏫', '公尺', 8], ['手指', '☝️', '公分', 6], ['大樹', '🌳', '公尺', 5], ['書本', '📕', '公分', 25], ['游泳池', '🏊', '公尺', 25],
      ['牙刷', '🦷', '公分', 17], ['公車', '🚌', '公尺', 12], ['手掌', '✋', '公分', 12], ['大門', '🚪', '公尺', 2], ['湯匙', '🥄', '公分', 15], ['操場跑道', '🏃', '公尺', 200]];
    var x = U.deal('m2unit', L, function (o) { return o[0]; }), r = x[3] + x[2];
    return make({ top: '<span class="pic-big">' + x[1] + '</span>', text: x[0] + '的長度，最可能是多少？',
      options: words(r, [x[3] + (x[2] === '公分' ? '公尺' : '公分'), (x[3] * 10) + x[2], (x[2] === '公分' ? '1公分' : '2公分')], 3), praise: [x[0] + '大約' + r + '！'], sig: 'un' + x[0] });
  };
  G.longer = function () {
    var list = [], seen = {}, v, longest = Math.random() < 0.5, t;
    while (list.length < 3) { v = rnd(80, 420); if (!seen[v]) { seen[v] = 1; list.push({ v: v, s: Math.random() < 0.5 ? v + '公分' : Math.floor(v / 100) + '公尺' + (v % 100) + '公分' }); } }
    t = (longest ? Math.max : Math.min).apply(null, list.map(function (x) { return x.v; }));
    return make({ text: longest ? '哪一個最長？' : '哪一個最短？', options: list.map(function (x) { return { html: '<span class="wd lone">' + x.s.replace('公尺0公分', '公尺') + '</span>', correct: x.v === t }; }),
      praise: ['答對了！'], sig: 'lg' + list.map(function (x) { return x.v; }).join() + longest });
  };

  /* ───── 時間 ───── */
  G.timeUnit = function () {
    var L = [['1小時是幾分鐘？', 60], ['1天是幾個小時？', 24], ['1個星期是幾天？', 7], ['1年有幾個月？', 12], ['1分鐘是幾秒？', 60], ['半小時是幾分鐘？', 30], ['2個星期是幾天？', 14],
      ['2小時是幾分鐘？', 120], ['半天是幾個小時？', 12], ['3個星期是幾天？', 21], ['2天是幾個小時？', 48], ['半年是幾個月？', 6], ['2年有幾個月？', 24], ['1小時30分是幾分鐘？', 90]];
    var k = rnd(2, 9), gen = pick([[k + '小時是幾分鐘？', k * 60], [k + '個星期是幾天？', k * 7], [k + '年有幾個月？', k * 12], [k + '天是幾個小時？', k * 24],
      ['1小時' + (k * 5) + '分是幾分鐘？', 60 + k * 5], [k + '分鐘是幾秒？', k * 60], [(k * 7) + '天是幾個星期？', k], [(k * 12) + '個月是幾年？', k], [(k * 60) + '分鐘是幾小時？', k]]);
    var x = Math.random() < 0.4 ? U.deal('m2tu', L) : gen;
    return make({ top: '<span class="pic-big">⏳</span>', text: x[0], options: nums(x[1], 4), praise: ['答對了！' + x[1] + '！'], sig: 'tu' + x[0] });
  };
  G.endTime = function () {
    var start = rnd(7, 19) * 60 + pick([0, 10, 15, 20, 30]), dur = pick([10, 15, 20, 25, 30, 40, 45, 60, 90]), end = start + dur, name = pick(NAMES),
      act = pick(['看書', '畫畫', '打球', '寫功課', '練琴', '散步']);
    return make({ top: '<span class="pic-big">⏰</span>', text: name + hm(start) + '開始' + act + '，過了 ' + dur + ' 分鐘，是幾點幾分？',
      options: words(hm(end), [hm(end + 10), hm(end - 10), hm(end + 60), hm(start - dur)], 3), praise: ['是' + hm(end) + '！'], sig: 'et' + start + ':' + dur });
  };
  G.duration = function () {
    var start = rnd(8, 17) * 60 + pick([0, 10, 20, 30]), dur = pick([10, 20, 30, 40, 50, 70, 80, 90]), act = pick(['看卡通', '搭公車', '上課', '睡午覺', '做勞作']);
    return make({ top: '<span class="pic-big">⌛</span>', text: '從' + hm(start) + '到' + hm(start + dur) + act + '，一共幾分鐘？', options: nums(dur, 3, ' 分鐘'),
      praise: [dur + '分鐘！'], sig: 'du' + start + ':' + dur, check: [dur, dur] });
  };
  G.calendar = function () {
    var first = rnd(0, 6), days = pick([30, 31]), d = rnd(1, 20), add = rnd(1, 9), kind = pick(['week', 'after', 'count']), W = ['日', '一', '二', '三', '四', '五', '六'];
    function wd(x) { return '星期' + W[(first + x - 1) % 7]; }
    if (kind === 'week') return make({ top: calendar(first, days, d), text: d + ' 日是星期幾？', options: words(wd(d), [wd(d + 1), wd(d + 2), wd(d + 6)], 3), praise: ['是' + wd(d) + '！'], sig: 'cw' + first + ':' + d });
    if (kind === 'after') return make({ top: calendar(first, days, d), text: d + ' 日再過 ' + add + ' 天，是幾日？', options: nums(d + add, 3, ' 日'), praise: [(d + add) + '日！'], sig: 'ca' + d + ':' + add, check: [d + add, d + add] });
    var col = rnd(0, 6), count = 0, i; for (i = 1; i <= days; i++) if ((first + i - 1) % 7 === col) count++;
    return make({ top: calendar(first, days, 0), text: '這個月有幾個星期' + W[col] + '？', options: nums(count, 3, ' 個'), praise: [count + '個！'], sig: 'cc' + first + ':' + days + ':' + col, check: [count, count] });
  };

  /* ───── 分數 ───── */
  var CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  function say(n, d) { return CN[d] + '分之' + CN[n]; }
  function someFrac() { var d = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), n = rnd(1, d - 1); return [n, d]; }
  G.readFrac = function () {
    var f = someFrac(), n = f[0], d = f[1], shape = Math.random() < 0.5;
    return make({ top: shape ? pie(n, d, 300) : strip(n, d, Math.min(1000, d * 130)), text: '塗色的部分是幾分之幾？',
      options: opts(n + '/' + d, [(d - n) + '/' + d, n + '/' + (d + 1), (n + 1) + '/' + d, d + '/' + n, n + '/' + (d + 2)], 3, function (x) { var p = x.split('/'); return frac(p[0], p[1], 100); }),
      praise: [say(n, d) + '！'], sig: 'rf' + n + '/' + d + shape });
  };
  G.findFrac = function () {
    var f = someFrac(), n = f[0], d = f[1], shape = Math.random() < 0.5 ? pie : strip;
    var wrong = [[n === d - 1 ? n - 1 : n + 1, d], [n, d + 1], [n, d + 2], [d - n, d], [n > 1 ? n - 1 : n + 2, d + 1]]
      .filter(function (w) { return w[0] > 0 && w[0] < w[1] && w[0] / w[1] !== n / d; }).map(function (w) { return w.join('/'); });
    return make({ top: frac(n, d, 110), text: '哪一個圖表示' + say(n, d) + '？', say: ['哪一個圖表示' + say(n, d) + '？'],
      options: opts(n + '/' + d, wrong, 3, function (x) { var p = x.split('/'); return shape === pie ? pie(+p[0], +p[1], 250) : strip(+p[0], +p[1], 350); }),
      praise: [say(n, d) + '！'], sig: 'ff' + n + '/' + d });
  };
  G.cmpFrac = function () {
    var d = pick([5, 6, 7, 8, 9, 10]), list = U.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x < d; })).slice(0, 3), most = Math.random() < 0.5;
    var t = (most ? Math.max : Math.min).apply(null, list);
    return make({ text: most ? '哪一個分數最大？' : '哪一個分數最小？', options: list.map(function (x) { return { html: frac(x, d, 120), correct: x === t }; }),
      praise: ['分母一樣，看分子！'], sig: 'cf' + d + ':' + list.join() + most });
  };
  G.whole = function () {
    var d = rnd(2, 10), k = rnd(1, d - 1), food = pick(['蛋糕', '披薩', '西瓜', '鬆餅']), name = pick(NAMES), ask = pick(['left', 'ones']);
    if (ask === 'ones') return make({ top: pie(0, d, 280), text: '幾個' + say(1, d) + '合起來是 1？', options: nums(d, 3, ' 個'), praise: [d + '個！'], sig: 'wo' + d, check: [d, d] });
    return make({ top: pie(k, d, 280), text: '一個' + food + '平分成 ' + d + ' 塊，' + name + '吃了 ' + k + ' 塊，還剩幾分之幾？',
      options: opts((d - k) + '/' + d, [k + '/' + d, (d - k) + '/' + (d + 1), d + '/' + d, (d - k + 1) + '/' + d, (d - k) + '/' + (d + 2)], 3, function (x) { var p = x.split('/'); return frac(p[0], p[1], 100); }),
      praise: ['還剩' + say(d - k, d) + '！'], sig: 'wl' + d + ':' + k + food });
  };

  /* ───── 應用題 ───── */
  function word(sig, t, text, ans, unit) {
    return make({ top: '<span class="pic-big">' + t[0] + '</span>', text: text, options: nums(ans, 3, ' ' + unit), praise: [ans + unit + '！'], sig: sig + text, check: [ans, ans], wait: 9000 });
  }
  G.addSub = function () {
    var t = pick(THINGS), n = pick(NAMES), a = rnd(25, 70), b = rnd(6, 24), k = pick([0, 1, 2]);
    if (k === 0) return word('w', t, n + '有 ' + a + t[2] + t[1] + '，又拿到 ' + b + t[2] + '，一共有幾' + t[2] + '？', a + b, t[2]);
    if (k === 1) return word('w', t, n + '有 ' + a + t[2] + t[1] + '，送人 ' + b + t[2] + '，還剩幾' + t[2] + '？', a - b, t[2]);
    return word('w', t, n + '有 ' + a + t[2] + t[1] + '，比朋友多 ' + b + t[2] + '，朋友有幾' + t[2] + '？', a - b, t[2]);
  };
  G.mulWord = function () {
    var t = pick(THINGS), box = pick(BOXES), a = rnd(2, 9), b = rnd(2, 9), n = pick(NAMES);
    return word('m', t, n + '買了 ' + b + ' ' + box + t[1] + '，每' + box + ' ' + a + t[2] + '，一共幾' + t[2] + '？', a * b, t[2]);
  };
  G.twoStep = function () {
    var t = pick(THINGS), n = pick(NAMES), a = rnd(3, 9), b = rnd(2, 6), c = rnd(2, Math.min(9, a * b - 1)), plus = Math.random() < 0.5, box = pick(BOXES);
    return word('2', t, n + '有 ' + b + ' ' + box + t[1] + '，每' + box + ' ' + a + t[2] + (plus ? '，另外還有 ' + c + t[2] + '，一共幾' : '，送給別人 ' + c + t[2] + '，剩幾') + t[2] + '？', plus ? a * b + c : a * b - c, t[2]);
  };
  G.money = function () {
    var a = rnd(8, 45), b = rnd(6, 40), paid = 100, n = pick(NAMES), L = [['🍞', '麵包'], ['🥛', '牛奶'], ['📓', '筆記本'], ['🍦', '冰淇淋'], ['🖍️', '蠟筆'], ['🥤', '果汁']];
    var x = pick(L), y = pick(L.filter(function (o) { return o !== x; }));
    return word('$', x, n + '買了 ' + a + ' 元的' + x[1] + '和 ' + b + ' 元的' + y[1] + '，付 ' + paid + ' 元，找回幾元？', paid - a - b, '元');
  };

  var LEVELS = [
    { title: '平分東西', types: ['share'] }, { title: '分裝幾盒', types: ['group'] }, { title: '除法算式', types: ['divEq', 'divFill'] }, { title: '除法考驗', types: ['share', 'group', 'divEq', 'divFill', 'divWhich'] },
    { title: '用尺量長度', types: ['ruler'] }, { title: '公尺和公分', types: ['convert', 'longer'] }, { title: '長度加減', types: ['addLen', 'unit'] }, { title: '長度考驗', types: ['ruler', 'convert', 'addLen', 'unit', 'longer'] },
    { title: '時間單位', types: ['timeUnit'] }, { title: '月曆', types: ['calendar'] }, { title: '經過時間', types: ['endTime', 'duration'] }, { title: '時間考驗', types: ['timeUnit', 'calendar', 'endTime', 'duration'] },
    { title: '認識分數', types: ['readFrac'] }, { title: '找分數的圖', types: ['findFrac'] }, { title: '比大小和剩下', types: ['cmpFrac', 'whole'] }, { title: '分數考驗', types: ['readFrac', 'findFrac', 'cmpFrac', 'whole'] },
    { title: '加減應用題', types: ['addSub'] }, { title: '乘法應用題', types: ['mulWord'] }, { title: '兩步驟', types: ['twoStep', 'money'] }, { title: '二年級總考驗', types: Object.keys(G) }
  ];
  var SKILL = { share: 'div', group: 'div', divEq: 'div', divFill: 'div', divWhich: 'div', ruler: 'len', convert: 'len', addLen: 'len', unit: 'len', longer: 'len',
    timeUnit: 'time', endTime: 'time', duration: 'time', calendar: 'time', readFrac: 'frac', findFrac: 'frac', cmpFrac: 'frac', whole: 'frac', addSub: 'word', mulWord: 'word', twoStep: 'word', money: 'word' };

  K.registerGame({
    id: 'math2', title: '數學探險家', icon: '🧮', desc: '二年級：除法、長度、時間、分數',
    stages: [{ name: '除法', from: 0 }, { name: '長度', from: 4, open: true }, { name: '時間', from: 8, open: true }, { name: '分數', from: 12, open: true }, { name: '應用題', from: 16, open: true }],
    levels: LEVELS,
    questions: function (li, n) {
      var types = U.sequence(LEVELS[li].types, n);
      return U.fresh('m2:' + li, n, function (i) {
        var q = G[types[i]]();
        q.skills = [{ k: 'm2:' + SKILL[types[i]] }];
        return q;
      });
    },
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'm2:div', label: '除法' }, { k: 'm2:len', label: '長度' }, { k: 'm2:time', label: '時間' }, { k: 'm2:frac', label: '分數' }, { k: 'm2:word', label: '應用題' }] }];
    }
  });
})();
