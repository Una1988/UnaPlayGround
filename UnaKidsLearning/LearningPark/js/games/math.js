/* 大班：數字小商店（加減法、乘法）
   每一關由 data.js 的 op（add 加 / sub 減 / mul 乘 / fill 填空 / mix 混合）和 view（obj 物品 / num 算式）決定。
   出題是隨機產生的，不用寫題庫。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.math;
  var ICONS = ['🍎', '🍓', '🍌', '🍊', '⭐', '🐟', '🎈', '🍪'];

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* ── 出數字 ── 回傳 {a, b, op} */
  function numbers(lv) {
    var op = lv.op, a, b, i;
    if (op === 'mix') op = U.pick(lv.ops);
    if (op === 'mul') return { op: op, a: U.pick(lv.tables), b: rnd(lv.view === 'obj' ? 2 : 1, lv.view === 'obj' ? 5 : 9) };
    for (i = 0; i < 500; i++) {
      if (lv.kind === 'tens') { a = rnd(1, 9) * 10; b = rnd(1, 9) * 10; }
      else if (lv.kind === 'two1') { a = rnd(11, 98); b = rnd(1, 8); }
      else if (lv.kind === 'two2') { a = rnd(11, 89); b = rnd(11, 89); }
      else if (lv.kind === 'teen') { if (op === 'add') { a = rnd(2, 9); b = rnd(2, 9); } else { a = rnd(11, 18); b = rnd(2, 9); } }
      else { a = rnd(1, lv.max - 1); b = rnd(1, lv.max - 1); }
      if (op === 'add') {
        if (a + b > (lv.kind ? 99 : lv.max)) continue;
        if (lv.kind === 'teen' && a + b < 11) continue;                       // 要進位
        if (lv.carry === false && (a % 10) + (b % 10) > 9) continue;
        if (lv.carry === true && (a % 10) + (b % 10) < 10) continue;
      } else {
        if (a <= b) continue;
        if (lv.kind === 'teen' && a - b > 9) continue;                        // 要退位
        if (lv.carry === false && (a % 10) < (b % 10)) continue;
        if (lv.carry === true && (a % 10) >= (b % 10)) continue;
      }
      return { op: op, a: a, b: b };
    }
    return { op: 'add', a: 1, b: 1 };
  }
  function result(n) { return n.op === 'add' ? n.a + n.b : (n.op === 'sub' ? n.a - n.b : n.a * n.b); }
  var SIGN = { add: '＋', sub: '－', mul: '×' }, WORD = { add: '加', sub: '減', mul: '乘' };

  /* ── 物品圖 ── */
  function group(icon, count, size, gone) {
    var h = '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-content:center;max-width:' + (size * 5 + 30) +
      'px;margin:0 8px;padding:6px 10px;background:#fff;border:4px solid #3a2a21;border-radius:18px">', i, out;
    for (i = 0; i < count; i++) {
      out = gone && i >= count - gone;
      h += '<span style="position:relative;display:inline-block;width:' + size + 'px;font-size:' + Math.round(size * 0.75) + 'px;line-height:' + size + 'px;text-align:center">' +
        '<span style="opacity:' + (out ? '0.3' : '1') + '">' + icon + '</span>' +
        (out ? '<span style="position:absolute;left:0;top:0;width:100%;color:#c62828;font-weight:bold">✕</span>' : '') + '</span>';
    }
    return h + '</div>';
  }
  function row(parts) { return '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center">' + parts.join('') + '</div>'; }
  function sign(s) { return '<span style="font-size:80px;margin:0 14px;color:#3a2a21">' + s + '</span>'; }
  function picture(n) {
    var icon = U.pick(ICONS), i, parts = [];
    if (n.op === 'add') return row([group(icon, n.a, 60), sign('＋'), group(icon, n.b, 60)]);
    if (n.op === 'sub') return row([group(icon, n.a, 60, n.b)]);
    for (i = 0; i < n.b; i++) parts.push(group(icon, n.a, n.a * n.b > 30 ? 34 : 44));
    return row(parts);
  }
  function equation(text) { return '<div style="font-size:130px;line-height:1.3;font-weight:bold;color:#3a2a21;white-space:nowrap">' + text + '</div>'; }

  /* ── 選項：正解 + 容易算錯的答案 ── */
  function options(ans, n, k, max) {
    var near = [ans + 1, ans - 1, ans + 2, ans - 2], seen = {}, list = [ans], i, c;
    if (ans >= 20) near.push(ans + 10, ans - 10);
    if (n.op === 'mul') near = [n.a * (n.b + 1), n.a * (n.b - 1), ans + 1, ans - 1, n.a + n.b];
    seen[ans] = true; near = U.shuffle(near);
    for (i = 0; i < near.length && list.length < k; i++) {
      c = near[i];
      if (c >= 0 && c <= max && !seen[c]) { seen[c] = true; list.push(c); }
    }
    for (c = 0; list.length < k; c++) { if (!seen[c]) { seen[c] = true; list.push(c); } }
    return U.shuffle(list).map(function (x) { return { html: '<span class="sym">' + x + '</span>', correct: x === ans }; });
  }

  function skill(n, lv) {
    if (n.op === 'mul') return 'ma:x' + n.a;
    return 'ma:' + n.op + (lv.kind && lv.kind !== 'teen' ? '2' : '1');
  }

  /* ── 小一：數與圖形 ── */
  var SHAPES = [
    { n: '三角形', sides: 3, svg: '<polygon points="50,10 93,87 7,87"/>' },
    { n: '正方形', sides: 4, svg: '<rect x="14" y="14" width="72" height="72"/>' },
    { n: '長方形', sides: 4, svg: '<rect x="4" y="26" width="92" height="48"/>' },
    { n: '五邊形', sides: 5, svg: '<polygon points="50,6 94,39 77,91 23,91 6,39"/>' },
    { n: '六角形', sides: 6, svg: '<polygon points="27,9 73,9 96,50 73,91 27,91 4,50"/>' },
    { n: '圓形', sides: 0, svg: '<circle cx="50" cy="50" r="42"/>' }
  ];
  function shapeSvg(x) { return '<svg viewBox="0 0 100 100" width="300" height="300" fill="#27b3a6" stroke="#3a2a21" stroke-width="3">' + x.svg + '</svg>'; }
  function distinct(k, lo, hi) { var a = [], x; while (a.length < k) { x = rnd(lo, hi); if (a.indexOf(x) < 0) a.push(x); } return a; }
  function asc(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function sym(t) { return '<span class="sym">' + t + '</span>'; }
  function pickOpts(list, ans, html) { return list.map(function (x) { return { html: html(x), correct: x === ans }; }); }
  function numbersAround(ans, k, lo, hi, steps) {
    var list = [ans];
    U.shuffle(steps).forEach(function (d) { var c = ans + d; if (list.length < k && c >= lo && c <= hi && list.indexOf(c) < 0) list.push(c); });
    while (list.length < k) { var r = rnd(lo, hi); if (list.indexOf(r) < 0) list.push(r); }
    return pickOpts(U.shuffle(list), ans, sym);
  }
  // 十條和單個方塊
  function blocks(v, unit) {
    var h = '<div style="display:flex;align-items:flex-end;justify-content:center;flex-wrap:wrap">', i, j;
    var cell = 'width:' + unit + 'px;height:' + unit + 'px;background:#ffb74d;border:2px solid #3a2a21;box-sizing:border-box';
    for (i = 0; i < Math.floor(v / 10); i++) {
      h += '<div style="margin:0 5px">';
      for (j = 0; j < 10; j++) h += '<div style="' + cell + '"></div>';
      h += '</div>';
    }
    h += '<div style="display:flex;flex-wrap:wrap;max-width:' + (unit * 3 + 12) + 'px;margin-left:16px">';
    for (i = 0; i < v % 10; i++) h += '<div style="margin:2px;' + cell + '"></div>';
    return h + '</div></div>';
  }
  function bar(len, color) {
    return '<span style="display:inline-block;width:' + len * 34 + 'px;height:44px;background:' + color + ';border:4px solid #3a2a21;border-radius:10px;box-sizing:border-box"></span>';
  }
  var GRADE1 = { count: 1, more: 1, cmp: 1, place: 1, blocks: 1, seq: 1, sort: 1, longest: 1, measure: 1, shape: 1 };
  function grade1(lv) {
    var t = lv.op === 'mix' ? U.pick(lv.ops) : lv.op, icon = U.pick(ICONS), max = lv.max || 20;
    var a, ans, big, text, top = '', opts, praise, sig, step, start, x, good, list, seen;
    function done(skill) {
      return { top: top, text: text, say: [text], options: opts, praise: [praise], sig: t + ':' + sig, skills: [{ k: 'ma:' + skill }] };
    }
    if (t === 'count') {
      a = rnd(5, max); top = group(icon, a, a > 10 ? 48 : 60); text = '數一數，有幾個？';
      opts = numbersAround(a, 3, 1, max + 2, [-2, -1, 1, 2]); praise = a + '個！'; sig = a; return done('count');
    }
    if (t === 'more') {
      a = distinct(3, 2, 10); big = Math.random() < 0.5; ans = big ? Math.max.apply(null, a) : Math.min.apply(null, a);
      text = big ? '哪一盒最多？' : '哪一盒最少？';
      opts = pickOpts(a, ans, function (v) { return group(icon, v, 36); }); praise = ans + '個！'; sig = a.join() + big; return done('compare');
    }
    if (t === 'cmp') {
      a = distinct(3, 1, max); big = Math.random() < 0.5; ans = big ? Math.max.apply(null, a) : Math.min.apply(null, a);
      text = big ? '哪一個數最大？' : '哪一個數最小？'; opts = pickOpts(a, ans, sym); praise = ans + '！答對了！'; sig = a.join() + big; return done('compare');
    }
    if (t === 'place') {
      a = rnd(11, max); top = blocks(a, 22); text = '這些一共是多少？';
      opts = numbersAround(a, 3, 1, 99, [-10, 10, -1, 1, (a % 10) * 10 + Math.floor(a / 10) - a]);
      praise = Math.floor(a / 10) + '個十和' + (a % 10) + '個一，是' + a + '！'; sig = a; return done('place');
    }
    if (t === 'blocks') {
      a = rnd(11, max); top = equation(a); text = '哪一堆是' + a + '？';
      list = [a]; [a + 10, a - 10, a + 1, a - 1, (a % 10) * 10 + Math.floor(a / 10)].forEach(function (c) { if (list.length < 3 && c > 0 && c < 100 && list.indexOf(c) < 0) list.push(c); });
      opts = pickOpts(U.shuffle(list), a, function (v) { return blocks(v, 14); }); praise = a + '！答對了！'; sig = a; return done('place');
    }
    if (t === 'seq') {
      step = U.pick(lv.steps); start = rnd(1, max - step * 4); ans = start + step * 3;
      top = equation([start, start + step, start + step * 2, '□'].join('，')); text = '接下來是多少？';
      opts = numbersAround(ans, 3, 0, 100, [-1, 1, step, -step]); praise = ans + '！找到規律了！'; sig = start + ':' + step; return done('order');
    }
    if (t === 'sort') {
      a = distinct(3, 1, max); good = asc(a).join('、'); seen = {}; seen[good] = 1; list = [good];
      while (list.length < 3) { x = U.shuffle(a).join('、'); if (!seen[x]) { seen[x] = 1; list.push(x); } }
      text = '哪一排是從小排到大？';
      opts = pickOpts(U.shuffle(list), good, function (v) { return '<span class="wd lone">' + v + '</span>'; });
      praise = '對了！從小到大！'; sig = good; return done('order');
    }
    if (t === 'longest') {
      a = distinct(3, 2, 10); big = Math.random() < 0.5; ans = big ? Math.max.apply(null, a) : Math.min.apply(null, a);
      text = big ? '哪一條最長？' : '哪一條最短？'; x = U.pick(['#e57373', '#64b5f6', '#81c784']);
      opts = pickOpts(a, ans, function (v) { return bar(v, x); }); praise = '答對了！'; sig = a.join() + big; return done('length');
    }
    if (t === 'measure') {
      a = rnd(2, 10); top = '<div>' + bar(a, '#64b5f6') + '<div style="display:flex;justify-content:center">';
      start = '';
      for (x = 0; x < a; x++) start += '<span style="width:34px;height:34px;border:2px solid #3a2a21;box-sizing:border-box"></span>';
      top = '<div style="display:inline-block;text-align:left">' + bar(a, '#64b5f6') + '<div style="display:flex">' + start + '</div></div>';
      text = '藍色的長條是幾格長？'; opts = numbersAround(a, 3, 1, 12, [-2, -1, 1, 2]); praise = a + '格！'; sig = a; return done('length');
    }
    x = U.pick(SHAPES); top = shapeSvg(x); text = x.sides ? '這個圖形有幾個邊？' : '圓形有幾個角？';
    opts = numbersAround(x.sides, 3, 0, 8, [-1, 1, 2, -2]);
    praise = x.sides ? x.n + '有' + x.sides + '個邊！' : '圓形沒有角！'; sig = x.n; return done('shape');
  }

  function question(lv) {
    var n = numbers(lv), r = result(n), said = n.a + WORD[n.op] + n.b, full = said + '等於' + r, text, say, top, ans = r;
    if (lv.fill) {
      ans = n.b;
      text = '□ 裡面是多少？';
      say = [n.a + WORD[n.op] + '多少，等於' + r + '？'];
      top = equation(n.a + ' ' + SIGN[n.op] + ' □ ＝ ' + r);
    } else if (lv.view === 'obj') {
      text = n.op === 'add' ? '合起來一共有幾個？' : (n.op === 'sub' ? '拿走 ' + n.b + ' 個，還剩幾個？' : '每一盒 ' + n.a + ' 個，有 ' + n.b + ' 盒，一共幾個？');
      say = [text];
      top = picture(n);
    } else {
      text = n.a + ' ' + SIGN[n.op] + ' ' + n.b + ' 是多少？';
      say = [said + '，等於多少？'];
      top = equation(n.a + ' ' + SIGN[n.op] + ' ' + n.b + ' ＝ □');
    }
    return {
      top: top, text: text, say: say, options: options(ans, n, lv.options, 100),
      praise: [full + '！'], sig: n.op + ':' + n.a + ':' + n.b, skills: [{ k: skill(n, lv) }]
    };
  }

  K.registerGame({
    id: 'math', title: '數字小商店', icon: '🏪', desc: '加減法和乘法',
    stages: D.stages, levels: D.levels,
    questions: function (li, n) {
      var lv = D.levels[li];
      return U.fresh('ma:' + li, n, function () {
        var g1 = GRADE1[lv.op] || (lv.ops && GRADE1[lv.ops[0]]);
        return g1 ? grade1(lv) : question(lv);
      });
    },
    skillGroups: function () {
      var t = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      return [
        { title: '加減法', items: [{ k: 'ma:add1', label: '一位數加' }, { k: 'ma:sub1', label: '一位數減' }, { k: 'ma:add2', label: '兩位數加' }, { k: 'ma:sub2', label: '兩位數減' }] },
        { title: '數與圖形', items: [{ k: 'ma:count', label: '數數' }, { k: 'ma:compare', label: '比大小' }, { k: 'ma:place', label: '十和一' }, { k: 'ma:order', label: '排順序' }, { k: 'ma:length', label: '長度' }, { k: 'ma:shape', label: '圖形' }] },
        { title: '乘法', items: t.map(function (a) { return { k: 'ma:x' + a, label: a + '的乘法' }; }) }
      ];
    }
  });
})();
