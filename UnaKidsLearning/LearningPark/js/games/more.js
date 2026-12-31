/* 加量包：替原本的遊戲各加一個新階段。要在其他遊戲檔案之後載入。
   新階段可以直接開始玩，題目由現有詞庫和規則隨機組合。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA, INK = '#3a2a21';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function extend(id, name, levels, make) {
    var g = K.games[id];
    if (!g) return;
    var base = g.levels.length, orig = g.questions;
    g.stages.push({ name: name, from: base, open: true });
    levels.forEach(function (l) { l.intro = false; g.levels.push(l); });
    g.questions = function (li, n) {
      if (li < base) return orig(li, n);
      var types = U.sequence(g.levels[li].types, n);
      return U.fresh(id + '+' + li, n, function (i) { return make(types[i]); });
    };
  }
  function shuffled(right, wrongs, html) {
    return U.shuffle([right].concat(wrongs)).map(function (x) { return { html: html(x), correct: x === right }; });
  }

  /* ═════ 顏色形狀：位置、不是、最多、大小順序 ═════ */
  var C = {}, SHAPE = {
    circle: ['圓形', '<circle cx="50" cy="50" r="42"/>'], square: ['正方形', '<rect x="11" y="11" width="78" height="78" rx="7"/>'],
    triangle: ['三角形', '<polygon points="50,10 93,87 7,87"/>'], star: ['星星', '<polygon points="50,7 61.2,37.6 93.7,38.8 68.1,58.9 77,90.2 50,72 23,90.2 31.9,58.9 6.3,38.8 38.8,37.6"/>'],
    diamond: ['菱形', '<polygon points="50,5 93,50 50,95 7,50"/>'], heart: ['愛心', '<path d="M50 88 C22 64 8 48 8 31 C8 17 19 9 31 9 C40 9 47 14 50 21 C53 14 60 9 69 9 C81 9 92 17 92 31 C92 48 78 64 50 88 Z"/>']
  };
  D.colors.palette.slice(0, 6).forEach(function (c) { C[c.id] = c; });
  var CK = Object.keys(C), SK = Object.keys(SHAPE);
  function svg(s, c, px) { return '<svg viewBox="0 0 100 100" width="' + px + '" height="' + px + '" fill="' + C[c].hex + '" stroke="' + INK + '" stroke-width="4">' + SHAPE[s][1] + '</svg>'; }
  function cell(o) { return '<span style="display:inline-block;margin:0 22px">' + svg(o.s, o.c, 150) + '</span>'; }
  function colorOpt(c) { return svg('circle', c, 230); }
  function shapes(k) { var cs = U.shuffle(CK), ss = U.shuffle(SK), a = [], i; for (i = 0; i < k; i++) a.push({ s: ss[i], c: cs[i] }); return a; }
  function color(t) {
    var a, i, ans, dirs, items, n, win;
    if (t === 'position') {
      a = shapes(3); i = rnd(0, 2);
      dirs = [['最左邊', 0], ['中間', 1], ['最右邊', 2]][i];
      return { top: a.map(cell).join(''), text: dirs[0] + '是什麼形狀？', options: shuffled(a[dirs[1]].s, a.filter(function (x, k) { return k !== dirs[1]; }).map(function (x) { return x.s; }), function (s) { return svg(s, 'blue', 230); }), sig: 'po' + a.map(function (x) { return x.s + x.c; }).join() + i };
    }
    if (t === 'beside') {
      a = shapes(4); i = rnd(1, 2); n = Math.random() < 0.5 ? -1 : 1;
      return { top: a.map(cell).join(''), text: C[a[i].c].name + SHAPE[a[i].s][0] + '的' + (n < 0 ? '左邊' : '右邊') + '是什麼顏色？',
        options: shuffled(a[i + n].c, U.shuffle(a.filter(function (x, k) { return k !== i + n; })).slice(0, 2).map(function (x) { return x.c; }), colorOpt), sig: 'be' + a[i].s + a[i].c + n + a[i + n].c };
    }
    if (t === 'not') {
      a = U.shuffle(CK); ans = a[1];
      items = [ans, a[0], a[0]];
      return { text: '哪一個「不是」' + C[a[0]].name + '？', options: U.shuffle(items.map(function (c, k) { return { c: c, ok: k === 0, s: U.pick(SK) }; })).map(function (o) { return { html: svg(o.s, o.c, 230), correct: o.ok }; }), sig: 'no' + a[0] + a[1] + rnd(1, 9999) };
    }
    if (t === 'most') {
      a = U.shuffle(CK).slice(0, 3); win = rnd(4, 6); n = [win, rnd(1, win - 1), rnd(1, win - 1)]; items = [];
      for (i = 0; i < 3; i++) for (var j = 0; j < n[i]; j++) items.push(a[i]);
      return { top: '<div style="max-width:800px;margin:0 auto">' + U.shuffle(items).map(function (c) { return svg('circle', c, 80); }).join(' ') + '</div>', text: '哪一種顏色最多？', options: shuffled(a[0], [a[1], a[2]], colorOpt), sig: 'mo' + a.join() + n.join() };
    }
    a = U.shuffle([45, 90, 150]); ans = '45,90,150'; items = [ans, '150,90,45', U.pick(['90,45,150', '45,150,90', '150,45,90'])];
    i = U.pick(SK); n = U.pick(CK);
    return { text: '哪一排是從小排到大？', layout: 'list', options: shuffled(ans, items.slice(1), function (v) { return v.split(',').map(function (p) { return svg(i, n, Math.round(p * 0.6)); }).join(' '); }), sig: 'or' + i + n };
  }
  extend('colors', '動腦高手', [{ title: '左中右', types: ['position'] }, { title: '旁邊是誰', types: ['beside'] }, { title: '哪個不是', types: ['not'] },
    { title: '誰最多', types: ['most'] }, { title: '從小到大', types: ['order'] }, { title: '高手總考驗', types: ['position', 'beside', 'not', 'most', 'order'] }],
    function (t) { var q = color(t); q.say = [q.text]; q.praise = ['答對了！']; q.skills = []; return q; });

  /* ═════ 注音：找開頭一樣的聲音、拼讀詞庫加量 ═════ */
  var Z = D.zhuyin;
  ('爸爸 ㄅㄚˋ ㄅㄚ˙|媽媽 ㄇㄚ ㄇㄚ˙|泡麵 ㄆㄠˋ ㄇㄧㄢˋ|蜘蛛 ㄓ ㄓㄨ|章魚 ㄓㄤ ㄩˊ|竹子 ㄓㄨˊ ㄗ˙|尺子 ㄔˇ ㄗ˙|車子 ㄔㄜ ㄗ˙|樹木 ㄕㄨˋ ㄇㄨˋ|手機 ㄕㄡˇ ㄐㄧ|鯊魚 ㄕㄚ ㄩˊ|沙發 ㄕㄚ ㄈㄚ|' +
   '熱狗 ㄖㄜˋ ㄍㄡˇ|早餐 ㄗㄠˇ ㄘㄢ|足球 ㄗㄨˊ ㄑㄧㄡˊ|森林 ㄙㄣ ㄌㄧㄣˊ|眼睛 ㄧㄢˇ ㄐㄧㄥ|銀行 ㄧㄣˊ ㄏㄤˊ|葉子 ㄧㄝˋ ㄗ˙|烏龜 ㄨ ㄍㄨㄟ|雲朵 ㄩㄣˊ ㄉㄨㄛˇ|玉米 ㄩˋ ㄇㄧˇ|氣球 ㄑㄧˋ ㄑㄧㄡˊ|皮鞋 ㄆㄧˊ ㄒㄧㄝˊ|' +
   '電腦 ㄉㄧㄢˋ ㄋㄠˇ|地圖 ㄉㄧˋ ㄊㄨˊ|公車 ㄍㄨㄥ ㄔㄜ|警察 ㄐㄧㄥˇ ㄔㄚˊ|禮物 ㄌㄧˇ ㄨˋ|照相機 ㄓㄠˋ ㄒㄧㄤˋ ㄐㄧ|救護車 ㄐㄧㄡˋ ㄏㄨˋ ㄔㄜ|消防車 ㄒㄧㄠ ㄈㄤˊ ㄔㄜ|長頸鹿 ㄔㄤˊ ㄐㄧㄥˇ ㄌㄨˋ|圖書館 ㄊㄨˊ ㄕㄨ ㄍㄨㄢˇ')
    .split('|').forEach(function (line, k) {
      var a = line.split(' ');
      Z.spell.push({ word: a[0], zy: a.slice(1), cat: k < 2 ? 'life' : ['animal', 'food', 'life'][k % 3] });
    });
  // 分類要正確：動物、食物以外的都歸生活
  var ANIMAL = '蜘蛛 章魚 鯊魚 烏龜 長頸鹿', FOOD = '泡麵 熱狗 早餐 玉米';
  Z.spell.forEach(function (x) { if (ANIMAL.indexOf(x.word) >= 0) x.cat = 'animal'; else if (FOOD.indexOf(x.word) >= 0) x.cat = 'food'; else if ('爸爸 媽媽 竹子 尺子 車子 樹木 手機 沙發 足球 森林 眼睛 銀行 葉子 雲朵 氣球'.indexOf(x.word) >= 0) x.cat = 'life'; });

  var CONS = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ'.split('');
  function clear(w) { return !w[3] && w[1] && w[1].charAt(0) !== '~'; }
  function pic(w) { var e = w[1]; return e.indexOf('art:') === 0 ? K.art(e.slice(4)) : e; }
  function zhuyin(t) {
    var pool = CONS.filter(function (s) { return Z.words[s].filter(clear).length >= 3; });
    var s = U.pick(pool), list = U.shuffle(Z.words[s].filter(clear)), a = list[0], b = list[1];
    var others = U.shuffle(pool.filter(function (x) { return x !== s; })).slice(0, 2).map(function (x) { return U.pick(Z.words[x].filter(clear)); });
    var items = shuffled(b, others, function (w) { return '<span class="pic">' + pic(w) + '</span><span class="wd">' + U.esc(w[0]) + '</span>'; });
    var text = '哪一個和「' + a[0] + '」開頭的聲音一樣？';
    if (t === 'pic') return { top: '<span class="pic-big">' + pic(a) + '</span>', text: '哪一個開頭的聲音，跟它一樣？', say: [a[0] + '。哪一個開頭的聲音跟它一樣？'].concat([]), options: items, praise: [a[0] + '，' + b[0] + '！'], sig: 'mp' + a[0] + b[0], skills: [{ k: 'zy:' + s }] };
    return { top: '<span class="pic-big">' + pic(a) + '</span><span class="word-big">' + a[0] + '</span>', text: text, say: [text], options: items, praise: [a[0] + '，' + b[0] + '！'], sig: 'mw' + a[0] + b[0], skills: [{ k: 'zy:' + s }] };
  }
  extend('zhuyin', '聲音偵探', [{ title: '誰的開頭一樣', types: ['word'] }, { title: '看圖找同音', types: ['pic'] }, { title: '偵探總考驗', types: ['word', 'pic'] }], zhuyin);

  /* ═════ 英文：聽單字、中英對照、分類 ═════ */
  var E = D.english.words, ALL = [];
  Object.keys(E).forEach(function (L) { E[L].forEach(function (w) { ALL.push(w); }); });
  var CATS = {
    '動物': 'Ant Alligator Bear Bird Bee Cat Cow Dog Duck Dolphin Elephant Fish Frog Goat Horse Koala Kangaroo Lion Monkey Mouse Octopus Owl Ox Pig Panda Penguin Rabbit Snake Tiger Turtle Whale Zebra',
    '食物': 'Apple Banana Cake Egg Grape Juice Lemon Milk Nut Orange Pizza Pear Strawberry Tomato Watermelon Yam',
    '交通工具': 'Airplane Bus Car Jeep Jet Ship Train Van Yacht'
  };
  function ePic(w) { return w[1].indexOf('art:') === 0 ? K.art(w[1].slice(4)) : w[1]; }
  function byName(n) { return ALL.filter(function (w) { return w[0] === n; })[0]; }
  function english(t) {
    var w = U.deal('e+' + t, ALL), o = U.shuffle(ALL.filter(function (x) { return x !== w; })).slice(0, 2);
    var picHtml = function (x) { return '<span class="pic">' + ePic(x) + '</span>'; }, wd = function (x) { return '<span class="wd lone">' + U.esc(x[0]) + '</span>'; };
    var q = { praise: [w[0], w[2]], sig: t + w[0], skills: [{ k: 'en:' + w[0].charAt(0) }] };
    if (t === 'listen') { q.top = '<span class="pic-big">👂</span>'; q.text = '聽聽看，是哪一個？'; q.say = [w[0], w[0]]; q.options = shuffled(w, o, picHtml); }
    else if (t === 'toEn') { q.top = '<span class="pic-big">' + ePic(w) + '</span><span class="word-big">' + w[2] + '</span>'; q.text = '英文是哪一個？'; q.say = [w[2] + '的英文是哪一個？']; q.options = shuffled(w, o, wd); }
    else if (t === 'toZh') { q.top = '<span class="word-big">' + w[0] + '</span>'; q.text = '是什麼意思？'; q.say = [w[0], '是什麼意思？']; q.options = shuffled(w, o, function (x) { return '<span class="wd lone">' + x[2] + '</span>'; }); }
    else {
      var cat = U.pick(Object.keys(CATS)), names = CATS[cat].split(' '), right = byName(U.pick(names));
      var wrong = U.shuffle(ALL.filter(function (x) { return names.indexOf(x[0]) < 0 && ['Insect', 'Unicorn'].indexOf(x[0]) < 0; })).slice(0, 2);
      q = { text: '哪一個是' + cat + '？', say: ['哪一個是' + cat + '？'], options: shuffled(right, wrong, function (x) { return picHtml(x) + '<span class="wd">' + x[0] + '</span>'; }), praise: [right[0], right[2]], sig: 'ct' + right[0], skills: [] };
    }
    return q;
  }
  extend('english', '單字王', [{ title: '聽單字找圖', types: ['listen'] }, { title: '中文找英文', types: ['toEn'] }, { title: '英文找中文', types: ['toZh'] },
    { title: '單字分類', types: ['cat'] }, { title: '單字王考驗', types: ['listen', 'toEn', 'toZh', 'cat'] }], english);

  /* ═════ 數字：湊十、三個數、比大小 ═════ */
  function numOpts(ans) {
    var w = U.shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10].filter(function (x) { return x >= 0; })).slice(0, 2);
    return shuffled(ans, w, function (x) { return '<span class="sym">' + x + '</span>'; });
  }
  function big(t) { return '<div style="font-size:120px;line-height:1.3;font-weight:bold;white-space:nowrap">' + t + '</div>'; }
  function math(t) {
    var a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9), list, seen, v, best, more, x;
    if (t === 'ten') return { top: big(a + ' ＋ □ ＝ 10'), text: a + '要加多少才是10？', options: numOpts(10 - a), praise: [a + '和' + (10 - a) + '湊成10！'], sig: 'tn' + a };
    if (t === 'three') return { top: big(a + ' ＋ ' + b + ' ＋ ' + c), text: '三個數加起來是多少？', options: numOpts(a + b + c), praise: ['是' + (a + b + c) + '！'], sig: 'th' + a + b + c };
    if (t === 'chain') { x = rnd(0, Math.min(9, a + b)); return { top: big(a + ' ＋ ' + b + ' － ' + x), text: '算算看，是多少？', options: numOpts(a + b - x), praise: ['是' + (a + b - x) + '！'], sig: 'ch' + a + b + x }; }
    list = []; seen = {};
    while (list.length < 3) {
      a = rnd(2, 15); b = rnd(1, 9); more = Math.random() < 0.5 || a <= b; v = more ? a + b : a - b;
      if (!seen[v]) { seen[v] = 1; list.push({ v: v, s: a + (more ? ' ＋ ' : ' － ') + b }); }
    }
    more = Math.random() < 0.5; best = (more ? Math.max : Math.min).apply(null, list.map(function (o) { return o.v; }));
    return { text: more ? '哪一個算出來最大？' : '哪一個算出來最小？', options: list.map(function (o) { return { html: '<span class="wd lone">' + o.s + '</span>', correct: o.v === best }; }), praise: ['答對了！'], sig: 'cp' + list.map(function (o) { return o.s; }).join() };
  }
  extend('math', '心算高手', [{ title: '湊十', types: ['ten'] }, { title: '三個數相加', types: ['three'] }, { title: '又加又減', types: ['chain'] },
    { title: '誰比較大', types: ['cmp'] }, { title: '心算考驗', types: ['ten', 'three', 'chain', 'cmp'] }],
    function (t) { var q = math(t); q.say = [q.text]; q.skills = [{ k: 'ma:add1' }]; return q; });

  /* ═════ 國語：排句子和短文加量 ═════ */
  if (D.chinese) {
    var lines = function (s) { return s.split('\n').map(function (l) { return l.split('|'); }); };
    D.chinese.order1 = D.chinese.order1.concat(lines('風把樹葉吹落了。|樹葉把風吹落了。|吹落把樹葉風了。\n姊姊在房間寫功課。|功課在姊姊寫房間。|寫房間在功課姊姊。\n太陽從東邊升起。|東邊從太陽升起。|升起太陽東邊從。\n我把垃圾丟進垃圾桶。|垃圾桶把我丟進垃圾。|我丟垃圾把進垃圾桶。\n妹妹抱著小熊睡覺。|小熊抱著妹妹睡覺。|睡覺抱妹妹著小熊。\n爺爺在院子裡澆花。|花在爺爺裡澆院子。|澆院子在花爺爺裡。\n小鳥飛到樹上。|樹上飛到小鳥。|飛小鳥樹到上。\n媽媽買了一束花。|一束花買了媽媽。|媽媽花了買一束。\n我們在操場上跑步。|操場在我們上跑步。|跑步上在我們操場。\n哥哥幫我綁鞋帶。|鞋帶幫我綁哥哥。|哥哥綁我幫鞋帶。\n天空出現一道彩虹。|彩虹出現一道天空。|一道出現彩虹天空。\n弟弟每天自己刷牙。|牙刷每天自己弟弟。|弟弟牙每自己天刷。'));
    D.chinese.order2 = D.chinese.order2.concat(lines('因為下雨，所以我們改在教室玩。|所以下雨，因為我們改在教室玩。|因為我們改在教室玩，所以下雨。\n雖然很累，他還是把房間整理好。|他還是很累，雖然把房間整理好。|把房間還是整理好，他雖然很累。\n如果你不舒服，要趕快告訴大人。|要趕快告訴大人，如果你不舒服要。|如果告訴大人，你要趕快不舒服。\n只要多練習，就會越來越進步。|就會多練習，只要越來越進步。|只要越來越進步，多就會練習。\n吃完飯以後，我幫忙收碗筷。|收完碗筷以後，幫忙我飯吃。|我幫忙飯以後，吃完收碗筷。\n不但天氣很好，風景也很漂亮。|也天氣很好，風景不但很漂亮。|不但很漂亮，天氣也風景很好。\n他先洗手，然後才吃點心。|他然後洗手，先才吃點心。|他才先吃點心，然後手洗。\n每當聽到鐘聲，大家就回到座位。|大家就聽到鐘聲，每當回到座位。|每當回到鐘聲，大家座位就聽到。'));
    D.chinese.story = D.chinese.story.concat(lines('放學後，小文和同學留下來打掃。他負責擦窗戶，同學負責掃地，很快就做完了。|小文負責做什麼？;擦窗戶;掃地;倒垃圾|他們什麼時候打掃？;放學後;上學前;半夜|為什麼很快做完？;大家分工合作;沒有打掃;老師全做了\n奶奶的生日快到了。小玲畫了一張卡片，上面有奶奶最喜歡的百合花。|小玲準備了什麼？;卡片;蛋糕;圍巾|卡片上畫了什麼？;百合花;小汽車;大恐龍|小玲為什麼做卡片？;奶奶生日快到了;學校要考試;天氣很熱\n小松鼠在秋天收集很多果子，藏在樹洞裡。冬天下雪時，牠就不怕餓肚子了。|小松鼠什麼時候收集果子？;秋天;春天;夏天|果子藏在哪裡？;樹洞裡;水裡;屋頂上|牠為什麼要藏果子？;冬天才有東西吃;想丟掉果子;怕果子生病\n阿志第一次學騎腳踏車，跌倒了好幾次。爸爸鼓勵他，最後他終於會騎了。|阿志在學什麼？;騎腳踏車;游泳;彈鋼琴|誰鼓勵他？;爸爸;警察;同學|結果怎麼樣？;學會了;放棄了;車子不見了'));
  }
})();
