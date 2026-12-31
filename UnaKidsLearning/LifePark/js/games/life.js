/* 生活觀察家：大自然、社會、情緒。題目都在上面的清單，照格式加一行就能增加題目。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util;
  function rows(t) { return t.trim().split('\n').map(function (l) { return l.trim().split('|'); }); }

  // 動物住哪裡：圖|名稱|住的地方
  var HOMES = { sea: '🌊|海裡', tree: '🌳|樹上', farm: '🏡|農場', grass: '🦁|大草原', ice: '❄️|冰天雪地', pond: '🪷|池塘邊' };
  var ANIMALS = rows('🐳|鯨魚|sea\n🐙|章魚|sea\n🦈|鯊魚|sea\n🐠|熱帶魚|sea\n🦀|螃蟹|sea\n🐒|猴子|tree\n🐿️|松鼠|tree\n🦉|貓頭鷹|tree\n🐨|無尾熊|tree\n🐄|乳牛|farm\n🐖|豬|farm\n🐓|公雞|farm\n🐑|綿羊|farm\n🦁|獅子|grass\n🦒|長頸鹿|grass\n🦓|斑馬|grass\n🐘|大象|grass\n🐧|企鵝|ice\n🐸|青蛙|pond\n🦆|鴨子|pond');

  // 情境題：圖|問題|圖 正解|圖 錯|圖 錯|說明
  function sc(t) { return rows(t).map(function (a) { return [a[0], a[1], a[2].replace(' ', '|'), a[3].replace(' ', '|'), a[4].replace(' ', '|'), a[5]]; }); }
  var NATURE = sc('🌱|植物要長大，需要什麼？|💧 陽光和水|🍬 糖果|📺 電視|植物需要陽光、水和空氣。\n🌸|花開了，常常會吸引誰來？|🐝 蜜蜂和蝴蝶|🐳 鯨魚|🐧 企鵝|蜜蜂和蝴蝶會來採蜜。\n🥚|雞蛋孵出來是什麼？|🐥 小雞|🐶 小狗|🐟 小魚|母雞下蛋，孵出小雞。\n🐛|毛毛蟲長大會變成什麼？|🦋 蝴蝶|🐸 青蛙|🐦 小鳥|毛毛蟲結蛹後變成蝴蝶。\n🐸|小蝌蚪長大會變成什麼？|🐸 青蛙|🐠 金魚|🐢 烏龜|蝌蚪會長出腳，變成青蛙。\n🍎|蘋果長在哪裡？|🌳 樹上|🌊 海裡|☁️ 雲上|蘋果是果樹的果實。\n🥕|我們吃的紅蘿蔔是植物的哪一部分？|🟤 根|🌸 花|🍃 葉子|紅蘿蔔是長在土裡的根。\n🥛|牛奶是從哪裡來的？|🐄 乳牛|🐓 公雞|🐟 魚|牛奶來自乳牛。\n🍯|蜂蜜是誰釀的？|🐝 蜜蜂|🐜 螞蟻|🕷️ 蜘蛛|蜜蜂把花蜜釀成蜂蜜。\n🕸️|誰會結網抓小蟲？|🕷️ 蜘蛛|🐌 蝸牛|🐢 烏龜|蜘蛛吐絲結網。');
  var WEATHER = sc('☔|下雨天出門要帶什麼？|☂️ 雨傘|🕶️ 墨鏡|🪁 風箏|下雨要撐傘或穿雨衣。\n☀️|大太陽的天氣，出門要做什麼？|🧢 戴帽子多喝水|🧣 圍圍巾|🧤 戴手套|防曬和補充水分。\n❄️|天氣很冷，要穿什麼？|🧥 厚外套|🩳 短褲|🩱 泳衣|穿暖和才不會著涼。\n🌀|颱風來的時候，要怎麼做？|🏠 待在家裡|🏖️ 去海邊看浪|⛰️ 去爬山|颱風天不要外出。\n🌈|彩虹常常在什麼時候出現？|🌦️ 下雨後出太陽|🌙 半夜|🌪️ 起大風時|陽光照到小水滴會出現彩虹。\n⚡|打雷的時候，不要做什麼？|🌳 躲在大樹下|🏠 待在屋裡|📖 在家看書|大樹容易被雷打到。\n🌷|哪個季節很多花開、天氣變暖？|🌷 春天|⛄ 冬天|🍂 秋天|春天花開。\n🍉|哪個季節最熱，常吃西瓜？|🏖️ 夏天|⛄ 冬天|🌷 春天|夏天最熱。\n🍂|哪個季節常看到落葉？|🍂 秋天|🏖️ 夏天|🌷 春天|秋天葉子變黃掉落。\n🌫️|起霧看不清楚時，過馬路要怎樣？|👀 更小心慢慢走|🏃 快跑過去|🙈 閉著眼走|看不清楚要更小心。');
  // 職業：圖|職業|工作
  var JOBS = rows('👨‍⚕️|醫生|幫病人看病\n👩‍🏫|老師|教學生知識\n👮|警察|維持治安和抓壞人\n👨‍🚒|消防員|滅火和救人\n👨‍🍳|廚師|煮菜給大家吃\n👨‍🌾|農夫|種稻子和蔬菜\n✉️|郵差|送信和包裹\n🚌|司機|開車載乘客\n💇|理髮師|幫人剪頭髮\n🦷|牙醫|檢查和治療牙齒\n🧹|清潔隊員|收垃圾和清掃街道\n👷|建築工人|蓋房子\n🐶|獸醫|幫動物看病\n🥖|麵包師傅|做麵包\n✈️|飛行員|駕駛飛機\n🎣|漁夫|出海捕魚');
  var HELP = sc('🤒|發燒不舒服，要找誰？|👨‍⚕️ 醫生|👷 工人|🎣 漁夫|生病要看醫生。\n🔥|房子失火了，誰來滅火？|👨‍🚒 消防員|✉️ 郵差|💇 理髮師|消防員負責滅火救人。\n🦷|牙齒痛，要找誰？|🦷 牙醫|👨‍🌾 農夫|🚌 司機|牙醫治療牙齒。\n🐱|家裡的貓咪生病了，要找誰？|🐶 獸醫|👨‍🍳 廚師|👩‍🏫 老師|獸醫幫動物看病。\n🧒|在街上迷路了，可以找誰？|👮 警察|🧔 不認識的路人|🛵 任何騎車的人|警察可以幫忙聯絡家人。\n📦|要寄包裹給阿嬤，可以去哪裡？|🏤 郵局|🏥 醫院|🏫 學校|郵局幫忙寄信和包裹。\n📚|想借故事書，可以去哪裡？|📚 圖書館|🏦 銀行|⛽ 加油站|圖書館可以借書。\n💊|拿著醫生開的處方，去哪裡領藥？|💊 藥局|🏪 玩具店|🎬 電影院|藥局依處方給藥。');
  // 垃圾分類：圖|東西|類別
  var BINS = { r: '♻️|資源回收', f: '🍃|廚餘', g: '🗑️|一般垃圾' };
  var TRASH = rows('🧴|喝完洗乾淨的寶特瓶|r\n🥫|洗乾淨的鐵罐|r\n📰|舊報紙|r\n📦|壓扁的紙箱|r\n🍾|洗乾淨的玻璃瓶|r\n🥤|洗乾淨的鋁罐|r\n📓|寫完的作業本|r\n🔋|沒電的電池|r\n🍌|香蕉皮|f\n🍚|吃剩的飯|f\n🥬|挑掉的菜葉|f\n🍎|蘋果核|f\n🍉|西瓜皮|f\n🍞|過期的麵包|f\n🧻|用過的衛生紙|g\n🍬|嚼過的口香糖|g\n🧷|用過的尿布|g\n🩹|用過的OK繃|g');
  var FEEL = sc('🎁|收到喜歡的生日禮物，心情是？|😄 開心|😢 難過|😠 生氣|收到禮物會開心。\n🍦|冰淇淋掉到地上了，心情可能是？|😢 難過|😄 開心|😴 想睡|失去喜歡的東西會難過。\n🧩|積木被弟弟推倒了，可能覺得？|😠 生氣|😄 開心|😴 想睡|生氣是正常的，可以好好說。\n🌩️|晚上打很大的雷，可能覺得？|😨 害怕|😄 開心|😋 肚子餓|害怕時可以找大人陪。\n🎤|第一次上台表演，可能覺得？|😳 緊張|😴 想睡|😋 肚子餓|緊張時可以深呼吸。\n🏅|努力練習後得到獎狀，可能覺得？|😊 很有成就感|😢 很難過|😠 很生氣|努力有收穫會很高興。\n🛏️|玩了一整天，一直打哈欠，代表？|🥱 累了想休息|😠 生氣了|😨 害怕了|身體累了要休息。\n🎢|明天要去遊樂園，今晚可能覺得？|🤩 很期待|😢 很傷心|😠 很不滿|期待讓人睡前很興奮。\n🐶|心愛的寵物不見了，可能覺得？|😟 擔心|😄 開心|😌 放鬆|擔心時可以請大人一起找。\n🤝|朋友幫你撿起掉落的東西，你覺得？|🥰 很感謝|😠 很生氣|😨 很害怕|可以跟他說謝謝。');
  var ACT = sc('😠|很生氣的時候，可以怎麼做？|🌬️ 深呼吸，再說出來|👊 打人|🧸 摔東西|先冷靜，再用說的。\n🧸|想玩別人正在玩的玩具，怎麼辦？|🗣️ 問可不可以借我|✋ 直接搶走|😭 大哭大鬧|先問，再等待。\n🛝|大家都想玩溜滑梯，怎麼辦？|⏳ 排隊輪流|🏃 插到最前面|🤜 把人推開|輪流大家都能玩。\n💥|不小心撞到同學，要說什麼？|🙇 對不起，你有沒有怎樣|😆 哈哈活該|🏃 什麼都不說就跑|道歉並關心對方。\n😢|看到同學在哭，可以怎麼做？|🤗 關心他，告訴老師|😂 笑他|🙈 假裝沒看到|關心朋友。\n🙅|不喜歡別人一直鬧你，怎麼辦？|✋ 清楚說我不喜歡|🤐 一直忍著|👊 打回去|說清楚，不行就找大人。\n🧍|有同學一個人站在旁邊，可以？|🙋 邀請他一起玩|🙄 不理他|😜 對他做鬼臉|邀請讓他不孤單。\n🎲|玩遊戲輸了，可以怎麼做？|👏 說恭喜，下次再試|😡 把棋盤打翻|🚫 再也不玩|輸贏都是練習。\n🗣️|別人正在說話，你也想說，怎麼辦？|✋ 等他說完再說|📢 大聲蓋過他|🤏 一直拉他衣服|輪流說話是禮貌。\n🏺|打破了家裡的杯子，怎麼辦？|🙋 誠實告訴大人|🤫 藏起來不說|👉 說是弟弟弄的|誠實比較好，也避免有人受傷。');

  function animalQ() {
    var a = U.deal('animal', ANIMALS, function (x) { return x[1]; });
    var others = U.shuffle(Object.keys(HOMES).filter(function (k) { return k !== a[2]; })).slice(0, 2);
    // 青蛙和鴨子也可能出現在農場，不拿農場當干擾項
    if (a[2] === 'pond') others = ['ice', 'tree'].filter(function (k) { return a[1] !== '青蛙' || k !== 'tree'; }).concat(['grass']).slice(0, 2);
    var s = [a[0], a[1] + '常常住在哪裡？', HOMES[a[2]], HOMES[others[0]], HOMES[others[1]], a[1] + '常住在' + HOMES[a[2]].split('|')[1] + '。'];
    return K.scene(s, 'life:nature');
  }
  function jobQ() {
    var j = U.deal('job', JOBS, function (x) { return x[1]; }), o = U.shuffle(JOBS.filter(function (x) { return x !== j; })).slice(0, 2);
    var byName = Math.random() < 0.5, f = function (x) { return byName ? x[0] + '|' + x[1] : '🛠️|' + x[2]; };
    var s = [byName ? '🛠️' : j[0], byName ? '誰的工作是「' + j[2] + '」？' : j[1] + '的工作是什麼？', f(j), f(o[0]), f(o[1]), j[1] + j[2] + '。'];
    var q = K.scene(s, 'life:job'); q.sig = 'job' + j[1] + byName; return q;
  }
  function trashQ() {
    var t = U.deal('trash', TRASH, function (x) { return x[1]; });
    return K.scene([t[0], t[1] + '，要丟到哪裡？', BINS[t[2]]].concat(Object.keys(BINS).filter(function (k) { return k !== t[2]; }).map(function (k) { return BINS[k]; }), [t[1] + '是' + BINS[t[2]].split('|')[1] + '。']), 'life:trash');
  }
  function fromList(key, list, skill) { return function () { return K.scene(U.deal(key, list, function (x) { return x[1]; }), skill); }; }

  var LEVELS = [
    { title: '動物住哪裡', make: animalQ }, { title: '動植物小知識', make: fromList('nature', NATURE, 'life:nature') }, { title: '天氣和季節', make: fromList('weather', WEATHER, 'life:weather') },
    { title: '認識職業', make: jobQ }, { title: '誰能幫忙', make: fromList('help', HELP, 'life:job') }, { title: '垃圾分類', make: trashQ },
    { title: '認識心情', make: fromList('feel', FEEL, 'life:feel') }, { title: '怎麼做比較好', make: fromList('act', ACT, 'life:act') }
  ];
  K.registerGame({
    id: 'life', title: '生活觀察家', icon: '🔍', desc: '自然、職業、情緒',
    stages: [{ name: '大自然', from: 0 }, { name: '社會生活', from: 3, open: true }, { name: '心情和朋友', from: 6, open: true }],
    levels: LEVELS,
    questions: function (li, n) { return U.fresh('life:' + li, n, function () { return LEVELS[li].make(); }); },
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'life:nature', label: '動植物' }, { k: 'life:weather', label: '天氣季節' }, { k: 'life:job', label: '職業' }, { k: 'life:trash', label: '分類' }, { k: 'life:feel', label: '心情' }, { k: 'life:act', label: '相處' }] }];
    }
  });
})();
