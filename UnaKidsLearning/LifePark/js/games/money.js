/* 小小理財家：認錢 → 買東西 → 金錢觀念。硬幣和鈔票是簡化的示意圖。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util;
  var COLOR = { 1: '#d99a6c', 5: '#cfd3d8', 10: '#bfc5cc', 50: '#f2c94c', 100: '#f4a6a6', 500: '#e0bfa0', 1000: '#9fc5e8' };
  var GOODS = [['🍭', '棒棒糖'], ['✏️', '鉛筆'], ['🍎', '蘋果'], ['🥛', '牛奶'], ['🍞', '麵包'], ['📕', '故事書'], ['⚽', '球'], ['🥤', '果汁'], ['🖍️', '蠟筆'], ['🍦', '冰淇淋']];

  function money(v, size) {
    if (v >= 100) {
      return '<span style="display:inline-block;width:' + size * 1.9 + 'px;height:' + size + 'px;line-height:' + (size - 8) + 'px;margin:4px;border:4px solid #3a2a21;border-radius:10px;background:' +
        COLOR[v] + ';font-size:' + size * 0.45 + 'px;font-weight:bold;text-align:center;color:#3a2a21;box-sizing:border-box">' + v + '</span>';
    }
    return '<span style="display:inline-block;width:' + size + 'px;height:' + size + 'px;line-height:' + (size - 8) + 'px;margin:4px;border:4px solid #3a2a21;border-radius:50%;background:' +
      COLOR[v] + ';font-size:' + size * 0.42 + 'px;font-weight:bold;text-align:center;color:#3a2a21;box-sizing:border-box">' + v + '</span>';
  }
  function pile(list, size) { return '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;max-width:' + size * 5 + 'px;margin:0 auto">' + list.map(function (v) { return money(v, size); }).join('') + '</div>'; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function coins(values, count) { var a = [], i; for (i = 0; i < count; i++) a.push(U.pick(values)); return a.sort(function (x, y) { return y - x; }); }
  function near(ans, step) {
    var list = [ans], c = [ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans + 10, ans - 10];
    U.shuffle(c).forEach(function (x) { if (list.length < 3 && x >= 0 && list.indexOf(x) < 0) list.push(x); });
    while (list.length < 3) list.push(list[list.length - 1] + step + 3);
    return U.shuffle(list);
  }
  function numOpts(ans, step) {
    return near(ans, step).map(function (x) { return { html: '<span class="wd lone">' + x + ' 元</span>', correct: x === ans, say: x + '元' }; });
  }
  function q(top, text, options, praise, skill, sig) {
    return { top: top, text: text, say: [text], options: options, praise: [praise], sig: sig, skills: [{ k: skill }] };
  }

  var IDEA = [
    ['💧', '口渴了，錢只夠買一樣，先買哪個？', '💧|開水', '🧸|玩具', '🎀|貼紙', '需要的東西先買。'],
    ['🤔', '哪一個是「需要」的東西？', '🍚|三餐的食物', '🎮|第五台遊戲機', '🍬|一大包糖果', '吃飯是需要，遊戲機是想要。'],
    ['🤔', '哪一個是「想要」但不一定需要的？', '🤖|新的機器人玩具', '💊|生病要吃的藥', '👟|壞掉要換的鞋子', '玩具是想要的東西。'],
    ['🐷', '想買比較貴的玩具，可以怎麼做？', '🐷|把零用錢存起來', '😭|在店裡大哭', '✋|自己拿走', '慢慢存錢就能達成目標。'],
    ['🧸', '家裡已經有很像的玩具了，怎麼辦？', '👍|先玩家裡的', '💸|再買十個', '😡|生氣一定要買', '買之前想一想有沒有需要。'],
    ['🏪', '店裡的東西很想要，但還沒付錢。', '🙅|不可以拿走', '🎒|放進書包', '🤫|偷偷打開吃', '付了錢才是你的。'],
    ['👛', '撿到別人的錢包，怎麼辦？', '👮|交給老師或警察', '💰|自己花掉', '🙈|丟到草叢', '別人的東西要還給人家。'],
    ['💵', '帶在身上的錢要怎麼放？', '👛|收好在錢包裡', '🖐️|拿在手上揮', '🌳|放在公園椅子上', '收好才不會不見。'],
    ['🧧', '收到紅包，可以怎麼做？', '🐷|和爸媽討論，存一部分', '✂️|剪開玩', '🏪|一次全部買糖果', '有計畫地使用。'],
    ['🔨', '爸爸媽媽的錢是怎麼來的？', '💼|工作賺來的', '🌳|樹上長的', '🛌|睡覺就會有', '錢是辛苦工作賺的。'],
    ['📱', '遊戲裡出現「按這裡花錢買寶物」，怎麼辦？', '🙋|不按，先問爸媽', '👆|一直按', '🔢|亂輸入密碼', '遊戲裡花的也是真的錢。'],
    ['🎁', '想分享給需要幫助的人，可以怎麼做？', '💝|捐一些零用錢或玩具', '🙅|嘲笑他', '🗑️|把東西丟掉', '分享讓大家都開心。']
  ];

  var LEVELS = [
    { title: '認識硬幣', t: 'know', v: [1, 5, 10, 50] }, { title: '認識鈔票', t: 'know', v: [100, 500, 1000] },
    { title: '數零錢 1和5', t: 'count', v: [1, 5], n: 4 }, { title: '數零錢 到50', t: 'count', v: [1, 5, 10], n: 5 },
    { title: '誰的錢最多', t: 'most', v: [1, 5, 10, 50], n: 3 },
    { title: '付剛好的錢', t: 'pay', v: [1, 5, 10], n: 3 }, { title: '買兩樣東西', t: 'two' }, { title: '要找多少錢', t: 'change' },
    { title: '需要和想要', t: 'idea' }, { title: '理財小高手', t: 'mix' }
  ];

  function question(lv) {
    var type = lv.t === 'mix' ? U.pick(['count', 'pay', 'two', 'change', 'idea']) : lv.t;
    var v = lv.v || [1, 5, 10], n = lv.n || 4, a, g, p, p2, paid, seen, list;
    if (type === 'idea') return K.scene(U.deal('idea', IDEA, function (s) { return s[1]; }), 'money:idea');
    if (type === 'know') {
      a = U.pick(v);
      return q('', '哪一個是' + a + '元？', U.shuffle([a].concat(U.shuffle(v.filter(function (x) { return x !== a; })).slice(0, 2))).map(function (x) {
        return { html: money(x, 150), correct: x === a };
      }), a + '元！答對了！', 'money:know', 'know' + a);
    }
    if (type === 'count') {
      a = coins(v, 2 + Math.floor(Math.random() * (n - 1)));
      return q(pile(a, 120), '這些一共是多少元？', numOpts(sum(a), v.length > 2 ? 5 : 1), '一共' + sum(a) + '元！', 'money:count', 'c' + a.join());
    }
    if (type === 'most') {
      list = []; seen = {};
      while (list.length < 3) { a = coins(v, 1 + Math.floor(Math.random() * 3)); if (!seen[sum(a)]) { seen[sum(a)] = 1; list.push(a); } }
      p = Math.max.apply(null, list.map(sum));
      return q('', '哪一堆錢最多？', list.map(function (x) { return { html: pile(x, 90), correct: sum(x) === p }; }), p + '元最多！', 'money:count', 'm' + list.map(sum).join());
    }
    g = U.pick(GOODS);
    if (type === 'pay') {
      a = coins(v, 2 + Math.floor(Math.random() * 2)); p = sum(a); list = [a]; seen = {}; seen[p] = 1;
      while (list.length < 3) { a = coins(v, 1 + Math.floor(Math.random() * 3)); if (!seen[sum(a)]) { seen[sum(a)] = 1; list.push(a); } }
      return q('<span class="pic-big">' + g[0] + '</span><span class="word-big">' + p + ' 元</span>', g[1] + p + '元，要付哪一堆？',
        U.shuffle(list).map(function (x) { return { html: pile(x, 90), correct: sum(x) === p }; }), '付' + p + '元，剛剛好！', 'money:pay', 'p' + g[1] + p);
    }
    if (type === 'two') {
      var g2 = U.pick(GOODS.filter(function (x) { return x !== g; }));
      p = 5 + Math.floor(Math.random() * 40); p2 = 5 + Math.floor(Math.random() * 40);
      return q('<span class="pic-big">' + g[0] + g2[0] + '</span>', g[1] + p + '元，' + g2[1] + p2 + '元，一共多少元？', numOpts(p + p2, 5), '一共' + (p + p2) + '元！', 'money:pay', 't' + p + ':' + p2);
    }
    paid = U.pick([10, 50, 100]); p = 1 + Math.floor(Math.random() * (paid - 1));
    return q('<span class="pic-big">' + g[0] + '</span><div>' + money(paid, 120) + '</div>', g[1] + p + '元，付了' + paid + '元，要找多少元？',
      numOpts(paid - p, 1), '找' + (paid - p) + '元！', 'money:change', 'h' + paid + ':' + p);
  }

  K.registerGame({
    id: 'money', title: '小小理財家', icon: '💰', desc: '認錢、買東西、金錢觀念',
    stages: [{ name: '階段一　認識錢', from: 0 }, { name: '階段二　買東西', from: 5 }, { name: '階段三　金錢觀念', from: 8 }],
    levels: LEVELS,
    questions: function (li, n) { return U.fresh('money:' + li, n, function () { return question(LEVELS[li]); }); },
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'money:know', label: '認錢' }, { k: 'money:count', label: '數錢' }, { k: 'money:pay', label: '付錢' }, { k: 'money:change', label: '找錢' }, { k: 'money:idea', label: '金錢觀念' }] }];
    }
  });
})();
