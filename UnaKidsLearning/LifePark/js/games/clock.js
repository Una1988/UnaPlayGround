/* 看懂時鐘：整點 → 半點 → 一刻 → 五分，再到時間推算和作息 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util;

  function hand(deg, len, width, color) {
    var r = deg * Math.PI / 180;
    return '<line x1="100" y1="100" x2="' + (100 + len * Math.sin(r)).toFixed(1) + '" y2="' + (100 - len * Math.cos(r)).toFixed(1) +
      '" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
  }
  function clock(h, m, px) {
    var s = '<svg viewBox="0 0 200 200" width="' + px + '" height="' + px + '"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#3a2a21" stroke-width="8"/>', i, r;
    for (i = 1; i <= 12; i++) {
      r = i * Math.PI / 6;
      s += '<text x="' + (100 + 72 * Math.sin(r)).toFixed(1) + '" y="' + (107 - 72 * Math.cos(r)).toFixed(1) + '" font-size="20" font-weight="bold" text-anchor="middle" fill="#3a2a21">' + i + '</text>';
    }
    return s + hand((h % 12) * 30 + m / 2, 42, 10, '#e53935') + hand(m * 6, 66, 6, '#1e88e5') + '<circle cx="100" cy="100" r="7" fill="#3a2a21"/></svg>';
  }
  function name(t) { return t.h + '點' + (t.m === 0 ? '' : (t.m === 30 ? '半' : t.m + '分')); }
  function time(mins) { return { h: 1 + Math.floor(Math.random() * 12), m: U.pick(mins) }; }
  function fiveMins() { var a = [], i; for (i = 0; i < 60; i += 5) a.push(i); return a; }
  function choices(ans, mins, k) {
    var list = [ans], seen = {}, t; seen[name(ans)] = 1;
    // 一定放一個「時針分針看反」類型的干擾項
    t = { h: ans.h % 12 + 1, m: ans.m }; seen[name(t)] = 1; list.push(t);
    while (list.length < k) { t = time(mins); if (!seen[name(t)]) { seen[name(t)] = 1; list.push(t); } }
    return U.shuffle(list);
  }

  var DAY = [
    ['🌅', '早上7點，太陽出來了，通常做什麼？', '🪥|起床刷牙', '🛌|上床睡覺', '🌙|看星星', '早上起床刷牙洗臉。'],
    ['🍱', '中午12點，通常做什麼？', '🍱|吃午餐', '🌅|吃早餐', '🛁|洗澡睡覺', '中午吃午餐。'],
    ['🌙', '晚上9點，小朋友應該做什麼？', '🛌|睡覺', '🏫|去上學', '🍳|吃早餐', '早睡身體好。'],
    ['🌇', '傍晚6點，通常做什麼？', '🍚|吃晚餐', '🍳|吃早餐', '🌅|看日出', '傍晚吃晚餐。'],
    ['🏫', '8點要到學校，幾點出門比較好？', '🕢|7點半', '🕘|9點', '🕛|12點', '要提早出門。'],
    ['📅', '今天星期一，明天是星期幾？', '2️⃣|星期二', '7️⃣|星期日', '5️⃣|星期五', '星期一的隔天是星期二。'],
    ['📅', '一個星期有幾天？', '7️⃣|7天', '5️⃣|5天', '🔟|10天', '一週有7天。'],
    ['🍂', '樹葉變黃掉下來，常常是哪個季節？', '🍂|秋天', '🌷|春天', '🏖️|夏天', '秋天葉子會變黃。'],
    ['⛄', '一年裡天氣最冷的是哪個季節？', '⛄|冬天', '🏖️|夏天', '🌷|春天', '冬天最冷。']
  ];

  var LEVELS = [
    { title: '整點幾點', mins: [0], mode: 'read' }, { title: '整點找時鐘', mins: [0], mode: 'find' },
    { title: '半點幾點', mins: [30], mode: 'read' }, { title: '整點和半點', mins: [0, 30], mode: 'find' },
    { title: '15分和45分', mins: [15, 45], mode: 'read' }, { title: '五分一格', mins: fiveMins(), mode: 'read' },
    { title: '過一小時', mins: [0, 30], mode: 'later' }, { title: '過幾小時', mins: [0, 30], mode: 'later', add: [2, 3, 4] },
    { title: '一天的作息', mode: 'day' }, { title: '時鐘大挑戰', mins: fiveMins(), mode: 'mix' }
  ];

  function question(lv) {
    var mode = lv.mode === 'mix' ? U.pick(['read', 'find', 'later']) : lv.mode;
    if (mode === 'day') return K.scene(U.deal('day', DAY, function (s) { return s[1]; }), 'time:day');
    var t = time(lv.mins), k = 3, add = U.pick(lv.add || [1]), ans, text, top, opts, list;
    if (mode === 'find') {
      text = '哪一個時鐘是' + name(t) + '？'; top = '';
      opts = choices(t, lv.mins, k).map(function (x) { return { html: clock(x.h, x.m, 260), correct: x === t }; });
    } else {
      ans = mode === 'later' ? { h: (t.h + add - 1) % 12 + 1, m: t.m } : t;
      text = mode === 'later' ? '再過' + add + '個小時是幾點？' : '現在是幾點？';
      top = clock(t.h, t.m, 330);
      list = choices(ans, lv.mins, k);
      opts = list.map(function (x) { return { html: '<span class="wd lone">' + name(x) + '</span>', correct: x === ans, say: name(x) }; });
    }
    return { top: top, text: text, say: [text], options: opts, praise: ['答對了！' + name(ans || t) + '！'], sig: mode + name(t) + add, skills: [{ k: 'time:' + mode }] };
  }

  K.registerGame({
    id: 'clock', title: '看懂時鐘', icon: '⏰', desc: '幾點幾分和生活作息',
    stages: [{ name: '階段一　整點半點', from: 0 }, { name: '階段二　進階時間', from: 4 }],
    levels: LEVELS,
    questions: function (li, n) { return U.fresh('clock:' + li, n, function () { return question(LEVELS[li]); }); },
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'time:read', label: '讀時鐘' }, { k: 'time:find', label: '找時鐘' }, { k: 'time:later', label: '時間推算' }, { k: 'time:day', label: '作息日期' }] }];
    }
  });
})();
