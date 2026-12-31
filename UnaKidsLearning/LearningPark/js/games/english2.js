/* 中年級英文：主題單字、自然發音、相反詞、句型、會話、排句子、短文閱讀。
   要加題，照格式往清單裡加一行就好。英文句子會自動用英文語音唸。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util;
  function rows(t) { return t.trim().split('\n').map(function (l) { return l.trim().split('|'); }); }

  // 主題單字：主題 → 英文:中文
  var THEMES = {};
  [['animal', '動物', 'dog:狗 cat:貓 bird:鳥 fish:魚 pig:豬 cow:牛 lion:獅子 monkey:猴子 rabbit:兔子 elephant:大象 tiger:老虎 horse:馬'],
   ['food', '食物', 'rice:飯 bread:麵包 egg:蛋 milk:牛奶 noodles:麵 cake:蛋糕 soup:湯 meat:肉 juice:果汁 salad:沙拉'],
   ['color', '顏色', 'red:紅色 blue:藍色 yellow:黃色 green:綠色 black:黑色 white:白色 pink:粉紅色 purple:紫色 brown:咖啡色 orange:橘色'],
   ['number', '數字', 'one:一 two:二 three:三 four:四 five:五 six:六 seven:七 eight:八 nine:九 ten:十 eleven:十一 twelve:十二 twenty:二十'],
   ['family', '家人', 'father:爸爸 mother:媽媽 brother:兄弟 sister:姊妹 grandpa:爺爺 grandma:奶奶 uncle:叔叔 aunt:阿姨'],
   ['school', '學校用品', 'pencil:鉛筆 ruler:尺 eraser:橡皮擦 desk:書桌 chair:椅子 bag:書包 notebook:筆記本 crayon:蠟筆'],
   ['body', '身體', 'head:頭 eye:眼睛 ear:耳朵 nose:鼻子 mouth:嘴巴 hand:手 foot:腳 leg:腿 arm:手臂'],
   ['day', '星期', 'Monday:星期一 Tuesday:星期二 Wednesday:星期三 Thursday:星期四 Friday:星期五 Saturday:星期六 Sunday:星期日'],
   ['weather', '天氣', 'sunny:晴天 rainy:下雨 cloudy:多雲 windy:有風 hot:熱 cold:冷 warm:溫暖 cool:涼爽'],
   ['action', '動作', 'run:跑 jump:跳 swim:游泳 sing:唱歌 dance:跳舞 read:閱讀 write:寫 eat:吃 drink:喝 sleep:睡覺']
  ].forEach(function (t) { THEMES[t[0]] = { name: t[1], words: t[2].split(' ').map(function (w) { return w.split(':'); }) }; });

  var FAMILIES = ['cat hat bat mat rat', 'can fan man pan van', 'pig big dig wig fig', 'dog log fog hog', 'sun fun run bun', 'pen hen ten men', 'bed red fed', 'hot pot dot not', 'cake lake make take', 'ball tall wall call', 'night light right', 'see bee tree three']
    .map(function (f) { return f.split(' '); });
  var OPP = rows('big|small\nhot|cold\nup|down\nhappy|sad\nlong|short\nfast|slow\nnew|old\nopen|close\nday|night\nyes|no\nin|out\ntall|short\nfat|thin\ngood|bad\nclean|dirty\neasy|hard\nfull|empty\nwet|dry\nstrong|weak\nfront|back\nleft|right\nstart|stop\nearly|late\nnear|far\nheavy|light\nrich|poor\nloud|quiet\nfirst|last\npush|pull\nbuy|sell');
  var FILL = rows('I ___ a student.|am|is|are\nShe ___ my sister.|is|am|are\nThey ___ my friends.|are|is|am\nThis ___ a pencil.|is|are|am\nThese ___ books.|are|is|am\nI ___ a dog.|have|has|is\nHe ___ a red bag.|has|have|are\nDo you ___ apples?|like|likes|liking\nShe ___ milk every day.|drinks|drink|drinking\nI can ___ fast.|run|runs|running\nThe cat is ___ the box.|in|am|do\nThere ___ two birds.|are|is|am\nThere ___ a ball.|is|are|am\nWhat ___ your name?|is|am|are\nHow old ___ you?|are|is|am\n___ is that boy?|Who|What time|How many\n___ apples are there?|How many|How old|Who\n___ is my bag? It is on the desk.|Where|Who|How old\nIt is ___ apple.|an|a|two\nIt is ___ banana.|a|an|some\nI get up ___ seven o\'clock.|at|on|in\nWe have English ___ Monday.|on|at|in\nMy birthday is ___ May.|in|at|on\nHe is ___ a book now.|reading|read|reads\nLook! The dog is ___.|running|run|runs\nI ___ to school by bus.|go|goes|going\nMy father ___ TV at night.|watches|watch|watching\nCan she swim? Yes, she ___.|can|is|does\nAre you hungry? No, I am ___.|not|no|don\'t\nI ___ like carrots.|don\'t|not|isn\'t');
  var TALK = rows('How are you?|I\'m fine, thank you.|I\'m ten.|It\'s Monday.\nWhat\'s your name?|My name is Amy.|I\'m fine.|It\'s a pen.\nHow old are you?|I\'m nine years old.|I\'m fine.|I\'m at home.\nThank you.|You\'re welcome.|Good night.|I\'m sorry.\nI\'m sorry.|That\'s OK.|You\'re welcome.|Good morning.\nWhat time is it?|It\'s three o\'clock.|It\'s Friday.|It\'s sunny.\nHow\'s the weather?|It\'s rainy.|It\'s a book.|I\'m happy.\nWhat day is today?|It\'s Tuesday.|It\'s ten o\'clock.|It\'s hot.\nWhere is my book?|It\'s on the chair.|It\'s blue.|It\'s Sunday.\nWhat color is it?|It\'s green.|It\'s big.|It\'s a cat.\nDo you like pizza?|Yes, I do.|Yes, it is.|Yes, I am.\nIs this your bag?|Yes, it is.|Yes, I do.|Yes, I can.\nCan you jump?|Yes, I can.|Yes, I am.|Yes, it is.\nNice to meet you.|Nice to meet you, too.|See you.|Good night.\nGoodbye.|See you tomorrow.|Good morning.|How are you?\nWho is she?|She is my mother.|She is ten o\'clock.|It is a desk.\nWhat do you want?|I want some water.|I am water.|It is Monday.\nHappy birthday!|Thank you very much.|I\'m sorry.|Good night.');
  var ORDER = rows('I like apples.|Apples like I.|Like I apples.\nShe is my teacher.|My is she teacher.|Teacher she my is.\nThis is a big dog.|A this big is dog.|Dog big is a this.\nI can ride a bike.|I ride can a bike.|A bike can ride I.\nWhere is your book?|Your where is book?|Is book where your?\nWhat time is it?|What is time it?|It time what is?\nThe ball is under the table.|The table is ball the under.|Under ball the table is the.\nWe go to school.|We to go school.|School go we to.\nMy mother can cook.|Cook can my mother.|My can mother cook.\nDo you have a pen?|You do a have pen?|Have pen you do a?\nHe is reading a book.|He reading is a book.|A book is he reading.\nI get up at six.|I get six at up.|At up I six get.\nThere are three cats.|Three are there cats.|Cats there three are.\nHow many pencils do you have?|How pencils many do you have?|Do you how many pencils have?\nLet\'s play basketball.|Play let\'s basketball.|Basketball let\'s play.\nDon\'t run in the classroom.|Run don\'t in classroom the.|In the don\'t run classroom.\nIt is sunny today.|Today sunny it is.|Is sunny it today.\nMay I drink some water?|I may some drink water?|Water may drink I some?\nMy birthday is in June.|My is birthday June in.|In is my June birthday.\nThey are playing in the park.|They playing are the in park.|The park are playing in they.');
  var STORY = rows('Tom has a dog. The dog is black. It likes to run in the park.|What does Tom have?;A dog;A cat;A bird|What color is it?;Black;White;Red|Where does it like to run?;In the park;In the school;In the house\nAmy gets up at seven. She eats bread and drinks milk. Then she goes to school.|When does Amy get up?;At seven;At nine;At six|What does she drink?;Milk;Juice;Tea|Where does she go?;To school;To the zoo;To the park\nToday is Sunday. It is sunny. Ben and his father go fishing by the river.|What day is it?;Sunday;Monday;Friday|How is the weather?;Sunny;Rainy;Cold|What do they do?;Go fishing;Go swimming;Go shopping\nMy name is Lily. I have two brothers. We like to play basketball together.|How many brothers does Lily have?;Two;One;Three|What do they like to play?;Basketball;Baseball;Tennis|Who is talking?;Lily;Amy;Ben\nThe cat is sleeping under the chair. A little bird is singing by the window.|Where is the cat?;Under the chair;On the bed;In the box|What is the cat doing?;Sleeping;Eating;Running|What is the bird doing?;Singing;Sleeping;Swimming\nIt is rainy today. Jack takes his yellow umbrella. He walks to the library.|How is the weather?;Rainy;Sunny;Hot|What color is the umbrella?;Yellow;Blue;Green|Where does Jack go?;To the library;To the market;To the farm\nThere are five apples on the table. Mom eats one. I eat two.|How many apples are on the table at first?;Five;Three;Ten|How many does Mom eat?;One;Two;Five|How many are left?;Two;One;Three\nGrandma has a small garden. She grows flowers and tomatoes. I help her water them on Saturday.|What does Grandma have?;A small garden;A big farm;A shop|What does she grow?;Flowers and tomatoes;Rice and corn;Trees and grass|When do I help her?;On Saturday;On Monday;Every night\nSam likes animals. His favorite animal is the elephant because it is big and smart.|What does Sam like?;Animals;Cars;Toys|What is his favorite animal?;The elephant;The monkey;The rabbit|Why?;It is big and smart;It can fly;It is very small\nMia is sick today. She stays at home and drinks warm water. She will see a doctor.|What is wrong with Mia?;She is sick;She is hungry;She is late|Where is she?;At home;At school;At the park|Who will she see?;A doctor;A cook;A farmer\nOn my birthday, my friends come to my house. We eat cake and play games.|Who comes to the house?;Friends;Teachers;Doctors|What do they eat?;Cake;Noodles;Soup|What else do they do?;Play games;Do homework;Clean the room\nPeter is in the classroom. He can not find his ruler. His friend May lends him one.|Where is Peter?;In the classroom;In the kitchen;On the bus|What can he not find?;His ruler;His bag;His shoes|Who helps him?;May;His mother;The doctor');

  function deal(k, list, id) { return U.deal('e2:' + k, list, id || function (x) { return x.join ? x.join() : x; }); }
  function options(right, wrong, cls) {
    return U.shuffle([right].concat(wrong)).map(function (x) { return { html: '<span class="' + cls + '">' + U.esc(x) + '</span>', correct: x === right, say: x }; });
  }
  function two(list, not) { return U.shuffle(list.filter(function (x) { return x !== not; })).slice(0, 2); }
  function q(o, skill) { o.skills = [{ k: 'e2:' + skill }]; o.say = o.say || [o.text]; return o; }
  function passage(t) { return '<div class="passage">' + U.esc(t) + '</div>'; }

  var G = {
    meaning: function () {   // 主題單字：中英互換
      var key = U.pick(Object.keys(THEMES)), T = THEMES[key], w = deal('w' + key, T.words), toZh = Math.random() < 0.5, i = toZh ? 1 : 0;
      var opts = options(w[i], two(T.words.map(function (x) { return x[i]; }), w[i]), 'wd lone');
      return q({ top: '<span class="word-big">' + U.esc(w[1 - i]) + '</span>', text: toZh ? '是什麼意思？' : '的英文是哪一個？', say: [w[1 - i], toZh ? '是什麼意思？' : '的英文是哪一個？'], options: opts, praise: [w[0], w[1]], sig: w[0] + toZh }, 'word');
    },
    theme: function () {     // 分類：哪一個是動物
      var keys = U.shuffle(Object.keys(THEMES)), T = THEMES[keys[0]], w = deal('t' + keys[0], T.words)[0];
      var wrong = keys.slice(1).filter(function (k) { return !(keys[0] === 'color' && k === 'food') && !(keys[0] === 'food' && k === 'color'); }).slice(0, 2).map(function (k) { return U.pick(THEMES[k].words)[0]; });
      return q({ text: '哪一個是「' + T.name + '」？', options: options(w, wrong, 'wd lone'), praise: [w], sig: 'th' + w }, 'word');
    },
    rhyme: function () {
      var f = U.pick(FAMILIES), a = U.shuffle(f), others = U.shuffle(FAMILIES.filter(function (x) { return x !== f; })).slice(0, 2).map(function (x) { return U.pick(x); });
      return q({ top: '<span class="word-big">' + a[0] + '</span>', text: '哪一個字的尾音一樣？', say: [a[0], '哪一個字的尾音一樣？'], options: options(a[1], others, 'wd lone'), praise: [a[0] + ', ' + a[1]], sig: 'rh' + a[0] + a[1] }, 'sound');
    },
    hear: function () {      // 聽音辨字：同一組只差開頭
      var f = U.pick(FAMILIES), a = U.shuffle(f).slice(0, 3);
      return q({ top: '<span class="pic-big">👂</span>', text: '聽到的是哪一個字？', say: [a[0], '聽到的是哪一個字？'], options: options(a[0], [a[1], a[2]], 'wd lone'), praise: [a[0]], sig: 'he' + a.join() }, 'sound');
    },
    opposite: function () {
      var p = deal('opp', OPP), r = Math.random() < 0.5 ? 1 : 0, ans = p[1 - r];
      var wrong = []; U.shuffle(OPP).forEach(function (o) { var w = o[Math.floor(Math.random() * 2)]; if (wrong.length < 2 && o.indexOf(ans) < 0 && o.indexOf(p[r]) < 0 && wrong.indexOf(w) < 0) wrong.push(w); });
      return q({ top: '<span class="word-big">' + p[r] + '</span>', text: '相反詞是哪一個？', say: [p[r], '相反詞是哪一個？'], options: options(ans, wrong, 'wd lone'), praise: [p[r] + ', ' + ans], sig: 'op' + p[r] }, 'opp');
    },
    fill: function () {
      var f = deal('fill', FILL);
      return q({ top: passage(f[0]), text: '空格要填哪一個？', say: [f[0].replace('___', 'blank'), '空格要填哪一個？'], options: options(f[1], [f[2], f[3]], 'wd lone'), praise: [f[0].replace('___', f[1])], sig: 'fi' + f[0] }, 'grammar');
    },
    talk: function () {
      var t = deal('talk', TALK);
      return q({ top: passage(t[0]), text: '應該怎麼回答？', say: [t[0], '應該怎麼回答？'], options: options(t[1], [t[2], t[3]], 'wd'), praise: [t[1]], sig: 'ta' + t[0], layout: 'list', wait: 10000 }, 'talk');
    },
    order: function () {
      var o = deal('order', ORDER);
      return q({ text: '哪一句是對的？', options: options(o[0], [o[1], o[2]], 'wd'), praise: [o[0]], sig: 'or' + o[0], layout: 'list', wait: 10000 }, 'grammar');
    }
  };
  function storyQ(text, line) {
    var c = line.split(';');
    return q({ top: passage(text), text: c[0], say: [text, c[0]], options: options(c[1], [c[2], c[3]], 'wd'), praise: [c[1]], sig: c[0] + text.slice(0, 12), layout: 'list', wait: 9000 }, 'read');
  }

  var LEVELS = [
    { title: '單字中英配', types: ['meaning'] }, { title: '單字分類', types: ['theme'] }, { title: '主題單字考驗', types: ['meaning', 'theme'] },
    { title: '找一樣的尾音', types: ['rhyme'] }, { title: '聽音辨字', types: ['hear'] }, { title: '相反詞', types: ['opposite'] },
    { title: '填空句型', types: ['fill'] }, { title: '日常會話', types: ['talk'] }, { title: '排句子', types: ['order'] }, { title: '句型考驗', types: ['fill', 'talk', 'order'] },
    { title: '短文閱讀', story: true }, { title: '再讀兩篇', story: true }
  ];
  K.registerGame({
    id: 'english2', title: '英文小書房', icon: '📖', desc: '單字、發音、句子和閱讀',
    stages: [{ name: '主題單字', from: 0 }, { name: '發音和相反詞', from: 3, open: true }, { name: '句子和會話', from: 6, open: true }, { name: '閱讀', from: 10, open: true }],
    levels: LEVELS,
    questions: function (li, n) {
      var lv = LEVELS[li], out = [], i, types;
      if (lv.story) {   // 一次兩篇短文，各問三題
        for (i = 0; i < 2; i++) { var s = deal('story', STORY, function (x) { return x[0]; }); s.slice(1).forEach(function (line) { out.push(storyQ(s[0], line)); }); }
        return out;
      }
      types = U.sequence(lv.types, n);
      return U.fresh('e2:' + li, n, function (i) { return G[types[i]](); });
    },
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'e2:word', label: '單字' }, { k: 'e2:sound', label: '發音' }, { k: 'e2:opp', label: '相反詞' }, { k: 'e2:grammar', label: '句型' }, { k: 'e2:talk', label: '會話' }, { k: 'e2:read', label: '閱讀' }] }];
    }
  });
})();
