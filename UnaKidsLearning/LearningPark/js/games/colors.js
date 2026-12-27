/* 小班：顏色形狀樂園
   找一樣的 → 聽名稱找 → 顏色加形狀 → 數一數、大小、找不一樣、規律、混色、東西的顏色 → 大挑戰
   每一關的題型由 data.js 的 mode 決定。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.colors;
  var C = {}, S = {}, NEUTRAL = '#27b3a6', INK = '#3a2a21';
  D.palette.forEach(function (c) { C[c.id] = c; });
  D.shapes.forEach(function (s) { S[s.id] = s; });

  var PATHS = {
    circle: '<circle cx="50" cy="50" r="42"/>',
    square: '<rect x="11" y="11" width="78" height="78" rx="7"/>',
    triangle: '<polygon points="50,10 93,87 7,87"/>',
    rectangle: '<rect x="3" y="24" width="94" height="52" rx="7"/>',
    star: '<polygon points="50,7 61.2,37.6 93.7,38.8 68.1,58.9 77,90.2 50,72 23,90.2 31.9,58.9 6.3,38.8 38.8,37.6"/>',
    heart: '<path d="M50 88 C22 64 8 48 8 31 C8 17 19 9 31 9 C40 9 47 14 50 21 C53 14 60 9 69 9 C81 9 92 17 92 31 C92 48 78 64 50 88 Z"/>',
    oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>',
    diamond: '<polygon points="50,5 93,50 50,95 7,50"/>',
    hexagon: '<polygon points="27,9 73,9 96,50 73,91 27,91 4,50"/>',
    semicircle: '<path d="M5 68 A45 45 0 0 1 95 68 Z"/>'
  };
  // style 可以指定大小，例如 'width:100px;height:100px'
  function svg(shape, fill, style) {
    return '<svg viewBox="0 0 100 100"' + (style ? ' style="' + style + '"' : '') + ' fill="' + fill + '" stroke="' + INK +
      '" stroke-width="4" stroke-linejoin="round">' + PATHS[shape] + '</svg>';
  }
  function box(shape, fill) { return '<div class="shape">' + svg(shape, fill) + '</div>'; }
  // 依比例縮小的選項（用在「最大最小」）
  function boxSized(shape, fill, pct) {
    return '<div class="shape" style="display:flex;align-items:center;justify-content:center">' +
      svg(shape, fill, 'width:' + pct + '%;height:' + pct + '%') + '</div>';
  }

  function others(pool, target, k) {
    return U.shuffle(pool.filter(function (x) { return x !== target; })).slice(0, k);
  }
  // 正確答案 + 干擾項，洗牌後轉成選項
  function opts(correct, distract, mk) {
    var arr = [{ v: correct, c: true }];
    distract.forEach(function (d) { arr.push({ v: d, c: false }); });
    return U.shuffle(arr).map(function (o) { return { html: mk(o.v), correct: o.c }; });
  }
  function range(a, b) { var r = [], i; for (i = a; i <= b; i++) r.push(i); return r; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function numOpts(n, lo, hi, k) {
    return opts(n, others(range(lo, hi), n, k), function (x) { return '<span class="sym">' + x + '</span>'; });
  }
  // 一排小圖形（數一數、規律用）
  function row(items, px, maxW) {
    var h = '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;margin:0 auto;max-width:' + maxW + 'px">';
    items.forEach(function (it) {
      h += '<div style="width:' + px + 'px;height:' + px + 'px;margin:6px">' + svg(it.s, it.c, 'width:100%;height:100%') + '</div>';
    });
    return h + '</div>';
  }

  /* ───── 東西的顏色（用 emoji） ───── */
  var OBJ = [
    { e: '🍎', n: '蘋果', c: 'red' }, { e: '🍓', n: '草莓', c: 'red' }, { e: '🌹', n: '玫瑰花', c: 'red' },
    { e: '🍌', n: '香蕉', c: 'yellow' }, { e: '🌻', n: '向日葵', c: 'yellow' }, { e: '🐥', n: '小雞', c: 'yellow' },
    { e: '🐳', n: '鯨魚', c: 'blue' }, { e: '🌊', n: '海浪', c: 'blue' },
    { e: '🐸', n: '青蛙', c: 'green' }, { e: '🌲', n: '大樹', c: 'green' }, { e: '🍀', n: '四葉草', c: 'green' },
    { e: '🍊', n: '橘子', c: 'orange' }, { e: '🎃', n: '南瓜', c: 'orange' }, { e: '🏀', n: '籃球', c: 'orange' },
    { e: '🍇', n: '葡萄', c: 'purple' }, { e: '🍆', n: '茄子', c: 'purple' },
    { e: '🐷', n: '小豬', c: 'pink' }, { e: '🌸', n: '櫻花', c: 'pink' }, { e: '🎀', n: '蝴蝶結', c: 'pink' },
    { e: '🐻', n: '小熊', c: 'brown' }, { e: '🌰', n: '栗子', c: 'brown' }, { e: '🍫', n: '巧克力', c: 'brown' },
    { e: '🕷️', n: '蜘蛛', c: 'black' }, { e: '🐜', n: '螞蟻', c: 'black' }, { e: '🕶️', n: '墨鏡', c: 'black' },
    { e: '☁️', n: '雲', c: 'white' }, { e: '⛄', n: '雪人', c: 'white' }, { e: '🐑', n: '綿羊', c: 'white' },
    { e: '🐘', n: '大象', c: 'gray' }, { e: '🐭', n: '老鼠', c: 'gray' }
  ];
  function objsOf(colorId) { return OBJ.filter(function (o) { return o.c === colorId; }); }

  var RECIPES = [
    { a: 'red', b: 'yellow', r: 'orange' }, { a: 'blue', b: 'yellow', r: 'green' },
    { a: 'red', b: 'blue', r: 'purple' }, { a: 'red', b: 'white', r: 'pink' }, { a: 'black', b: 'white', r: 'gray' }
  ];

  /* ───── 各種題目 ───── */
  function qMatchColor(id, lv) {
    return {
      top: '<div class="big-shape">' + svg('circle', C[id].hex) + '</div>',
      text: '哪一個顏色一樣？', say: ['找找看，哪一個顏色一樣？'],
      options: opts(id, others(lv.colors, id, lv.options - 1), function (x) { return box('circle', C[x].hex); }),
      praise: [C[id].name + '，一樣的顏色！'], skills: [{ k: 'color:' + id }]
    };
  }
  function qMatchShape(id, lv) {
    return {
      top: '<div class="big-shape">' + svg(id, NEUTRAL) + '</div>',
      text: '哪一個形狀一樣？', say: ['找找看，哪一個形狀一樣？'],
      options: opts(id, others(lv.shapes, id, lv.options - 1), function (x) { return box(x, NEUTRAL); }),
      praise: [S[id].name + '，一樣的形狀！'], skills: [{ k: 'shape:' + id }]
    };
  }
  function qNameColor(id, lv) {
    var t = '哪一個是' + C[id].name + '？';
    return {
      text: t, say: [t],
      options: opts(id, others(lv.colors, id, lv.options - 1), function (x) { return box('circle', C[x].hex); }),
      praise: [C[id].name + '！答對了！'], skills: [{ k: 'color:' + id }]
    };
  }
  function qNameShape(id, lv) {
    var t = '哪一個是' + S[id].name + '？';
    return {
      text: t, say: [t],
      options: opts(id, others(lv.shapes, id, lv.options - 1), function (x) { return box(x, NEUTRAL); }),
      praise: [S[id].name + '！答對了！'], skills: [{ k: 'shape:' + id }]
    };
  }
  function qMix(lv) {
    var c = U.pick(lv.colors), s = U.pick(lv.shapes);
    var c2 = U.pick(others(lv.colors, c, 99)), s2 = U.pick(others(lv.shapes, s, 99));
    var list = [{ c: c, s: s, ok: true }, { c: c, s: s2 }, { c: c2, s: s }];
    if (lv.options >= 4) list.push({ c: c2, s: s2 });
    var t = '哪一個是' + C[c].name + '的' + S[s].name + '？';
    return {
      text: t, say: [t],
      options: U.shuffle(list).map(function (o) { return { html: box(o.s, C[o.c].hex), correct: !!o.ok }; }),
      praise: [C[c].name + '的' + S[s].name + '！太棒了！'],
      skills: [{ k: 'color:' + c }, { k: 'shape:' + s }]
    };
  }

  // 數一數：全部都是同一種圖形
  function qCount(lv, n) {
    var s = U.pick(lv.shapes), c = U.pick(lv.colors), items = [], i;
    for (i = 0; i < n; i++) items.push({ s: s, c: C[c].hex });
    var t = '數一數，有幾個' + S[s].name + '？';
    return {
      top: row(items, 100, 620), text: t, say: [t],
      options: numOpts(n, 1, lv.max + 2, lv.options - 1),
      praise: [n + '個！答對了！'], skills: [{ k: 'shape:' + s }]
    };
  }
  // 數指定的：圖形混在一起，只數某個形狀或某個顏色
  function qCountKind(lv) {
    var byShape = Math.random() < 0.5, t = rnd(1, lv.max), items = [], i;
    var tv = byShape ? U.pick(lv.shapes) : U.pick(lv.colors), extra = rnd(2, 4);
    for (i = 0; i < t; i++) {
      items.push(byShape ? { s: tv, c: C[U.pick(lv.colors)].hex } : { s: U.pick(lv.shapes), c: C[tv].hex });
    }
    for (i = 0; i < extra; i++) {
      items.push(byShape ? { s: U.pick(others(lv.shapes, tv, 99)), c: C[U.pick(lv.colors)].hex }
                         : { s: U.pick(lv.shapes), c: C[U.pick(others(lv.colors, tv, 99))].hex });
    }
    var text = byShape ? '有幾個' + S[tv].name + '？' : '有幾個' + C[tv].name + '的？';
    return {
      top: row(U.shuffle(items), 100, 620), text: text, say: ['數數看，' + text],
      options: numOpts(t, 1, lv.max + 3, lv.options - 1),
      praise: [t + '個！答對了！'], skills: [{ k: (byShape ? 'shape:' : 'color:') + tv }]
    };
  }
  // 大小：同一種圖形，三、四個不同的大小
  function qSize(lv) {
    var big = Math.random() < 0.5, c = U.pick(lv.colors), s = U.pick(lv.shapes);
    var sizes = U.shuffle([30, 50, 70, 90]).slice(0, lv.options).sort(function (a, b) { return a - b; });
    var target = big ? sizes[sizes.length - 1] : sizes[0];
    var t = big ? '哪一個最大？' : '哪一個最小？';
    return {
      text: t, say: [t],
      options: U.shuffle(sizes).map(function (z) { return { html: boxSized(s, C[c].hex, z), correct: z === target }; }),
      praise: [big ? '最大的！答對了！' : '最小的！答對了！'], skills: []
    };
  }
  // 找不一樣的：n 個圖形，只有一個顏色或形狀不同
  function qOdd(lv) {
    var c = U.pick(lv.colors), s = U.pick(lv.shapes), mode = lv.oddBy || 'either', oc = c, os = s, i;
    var by = mode === 'either' ? U.pick(['color', 'shape']) : mode;
    if (by === 'color') oc = U.pick(others(lv.colors, c, 99)); else os = U.pick(others(lv.shapes, s, 99));
    var list = [{ c: oc, s: os, ok: true }];
    for (i = 1; i < lv.options; i++) list.push({ c: c, s: s });
    return {
      text: '哪一個不一樣？', say: ['看一看，哪一個不一樣？'],
      options: U.shuffle(list).map(function (o) { return { html: box(o.s, C[o.c].hex), correct: !!o.ok }; }),
      praise: ['找到了！不一樣的在這裡！'], skills: []
    };
  }
  // 規律：ＡＢＡＢ？、ＡＡＢＡＡ？、ＡＢＣＡＢ？
  function qPattern(lv) {
    var by = U.pick(['color', 'shape']), p = U.pick(['AB', 'AAB', 'ABC']), pool = by === 'color' ? lv.colors : lv.shapes;
    var vals = U.shuffle(pool).slice(0, p.indexOf('C') >= 0 ? 3 : 2), map = { A: vals[0], B: vals[1], C: vals[2] };
    var fixedS = U.pick(lv.shapes), fixedFill = C[U.pick(lv.colors)].hex, i, items = [];
    function cell(v) { return by === 'color' ? { s: fixedS, c: C[v].hex } : { s: v, c: fixedFill }; }
    for (i = 0; i < 5; i++) items.push(cell(map[p.charAt(i % p.length)]));
    var answer = map[p.charAt(5 % p.length)];
    var qbox = '<div style="width:100px;height:100px;margin:6px;box-sizing:border-box;border:6px dashed ' + INK +
      ';border-radius:18px;text-align:center;font-size:64px;line-height:88px;color:' + INK + '">？</div>';
    var top = row(items, 100, 800).replace(/<\/div>$/, qbox + '</div>');
    return {
      top: top, text: '接下來是哪一個？', say: ['看一看，接下來是哪一個？'],
      options: opts(answer, others(pool, answer, lv.options - 1), function (v) { var x = cell(v); return box(x.s, x.c); }),
      praise: ['對了！你找到規律了！'], skills: []
    };
  }
  // 混色
  function qBlend(lv) {
    var rs = RECIPES.filter(function (x) { return lv.colors.indexOf(x.r) >= 0; }), r = U.pick(rs);
    var t = C[r.a].name + '加' + C[r.b].name + '，會變成什麼顏色？';
    var big = 'width:130px;height:130px';
    return {
      top: '<div style="display:flex;align-items:center;justify-content:center"><div style="width:130px;height:130px">' + svg('circle', C[r.a].hex, big) +
        '</div><span style="font-size:90px;margin:0 28px;color:' + INK + '">＋</span><div style="width:130px;height:130px">' + svg('circle', C[r.b].hex, big) + '</div></div>',
      text: t, say: [t],
      options: opts(r.r, others(lv.colors, r.r, lv.options - 1), function (x) { return box('circle', C[x].hex); }),
      praise: [C[r.r].name + '！太厲害了！'], skills: [{ k: 'color:' + r.r }]
    };
  }
  // 這個東西是什麼顏色
  function qObjColor(lv) {
    var list = OBJ.filter(function (o) { return lv.colors.indexOf(o.c) >= 0; }), o = U.deal('obj', list, function (x) { return x.n; });
    var t = o.n + '是什麼顏色？';
    return {
      top: '<span class="pic-big">' + o.e + '</span>', text: t, say: [t],
      options: opts(o.c, others(lv.colors, o.c, lv.options - 1), function (x) { return box('circle', C[x].hex); }),
      praise: [o.n + '是' + C[o.c].name + '！'], skills: [{ k: 'color:' + o.c }]
    };
  }
  // 哪一個東西是這個顏色
  function qObjFind(lv) {
    var tc = U.pick(lv.colors), target = U.pick(objsOf(tc)), arr = [{ o: target, ok: true }];
    others(lv.colors, tc, lv.options - 1).forEach(function (c) { arr.push({ o: U.pick(objsOf(c)) }); });
    var t = '哪一個東西是' + C[tc].name + '的？';
    return {
      text: t, say: [t],
      options: U.shuffle(arr).map(function (x) { return { html: '<span class="pic">' + x.o.e + '</span>', correct: !!x.ok }; }),
      praise: [target.n + '是' + C[tc].name + '！'], skills: [{ k: 'color:' + tc }]
    };
  }

  // 每一種模式「出一題」
  var GEN = {
    matchColor: function (lv) { return qMatchColor(U.pick(lv.colors), lv); },
    matchShape: function (lv) { return qMatchShape(U.pick(lv.shapes), lv); },
    nameColor: function (lv) { return qNameColor(U.pick(lv.colors), lv); },
    nameShape: function (lv) { return qNameShape(U.pick(lv.shapes), lv); },
    nameBoth: function (lv) { return Math.random() < 0.5 ? qNameColor(U.pick(lv.colors), lv) : qNameShape(U.pick(lv.shapes), lv); },
    mix: qMix,
    count: function (lv) { return qCount(lv, rnd(1, lv.max)); },
    countKind: qCountKind, size: qSize, odd: qOdd, pattern: qPattern, blend: qBlend,
    objColor: qObjColor, objFind: qObjFind
  };

  function questions(li, n) {
    var lv = D.levels[li], ids, keys, make;
    if (lv.mode === 'matchColor') { ids = U.sequence(lv.colors, n); make = function (i) { return qMatchColor(ids[i], lv); }; }
    else if (lv.mode === 'matchShape') { ids = U.sequence(lv.shapes, n); make = function (i) { return qMatchShape(ids[i], lv); }; }
    else if (lv.mode === 'nameColor') { ids = U.sequence(lv.colors, n); make = function (i) { return qNameColor(ids[i], lv); }; }
    else if (lv.mode === 'nameShape') { ids = U.sequence(lv.shapes, n); make = function (i) { return qNameShape(ids[i], lv); }; }
    else if (lv.mode === 'nameBoth') {
      keys = lv.colors.map(function (c) { return 'c:' + c; }).concat(lv.shapes.map(function (s) { return 's:' + s; }));
      ids = U.sequence(keys, n);
      make = function (i) {
        var id = ids[i].slice(2);
        return ids[i].charAt(0) === 'c' ? qNameColor(id, lv) : qNameShape(id, lv);
      };
    }
    else if (lv.mode === 'count') { ids = U.sequence(range(1, lv.max), n); make = function (i) { return qCount(lv, ids[i]); }; }
    else if (lv.mode === 'challenge') { ids = U.sequence(lv.modes, n); make = function (i) { return GEN[ids[i]](lv); }; }
    else { make = function () { return (GEN[lv.mode] || qMix)(lv); }; }
    // 同一輪不重複、也盡量不跟上一輪一樣（見 app.js 的 U.fresh）
    return U.fresh('co:' + li, n, make);
  }

  function intro(li) {
    return D.levels[li].intro.map(function (key) {
      var kind = key.split(':')[0], id = key.split(':')[1];
      var name = kind === 'color' ? C[id].name : S[id].name;
      var vis = kind === 'color' ? box('circle', C[id].hex) : box(id, NEUTRAL);
      return { html: vis + '<div class="card-name">' + name + '</div>', say: [name] };
    });
  }

  K.registerGame({
    id: 'colors', title: '顏色形狀樂園', icon: '🎨', desc: '認顏色、認形狀、數一數',
    stages: D.stages, levels: D.levels, questions: questions, intro: intro,
    skillGroups: function () {
      return [
        { title: '顏色', items: D.palette.map(function (c) { return { k: 'color:' + c.id, label: c.name }; }) },
        { title: '形狀', items: D.shapes.map(function (s) { return { k: 'shape:' + s.id, label: s.name }; }) }
      ];
    }
  });
})();
