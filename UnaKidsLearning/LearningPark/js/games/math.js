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
    id: 'math', title: '數字小商店', icon: '🔢', desc: '加減法和乘法',
    stages: D.stages, levels: D.levels,
    questions: function (li, n) {
      var lv = D.levels[li];
      return U.fresh('ma:' + li, n, function () { return question(lv); });
    },
    skillGroups: function () {
      var t = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      return [
        { title: '加減法', items: [{ k: 'ma:add1', label: '一位數加' }, { k: 'ma:sub1', label: '一位數減' }, { k: 'ma:add2', label: '兩位數加' }, { k: 'ma:sub2', label: '兩位數減' }] },
        { title: '乘法', items: t.map(function (a) { return { k: 'ma:x' + a, label: a + '的乘法' }; }) }
      ];
    }
  });
})();
