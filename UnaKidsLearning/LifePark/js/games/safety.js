/* 安全小達人：情境選擇題。游標移到選項上會唸出內容，不認字也能玩。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.safety;

  // 一題情境 → 題目物件（money.js、clock.js 也用這個）
  K.scene = function (s, skill, title) {
    var opts = U.shuffle([2, 3, 4].map(function (i) {
      var a = s[i].split('|');
      return { html: '<span class="pic">' + a[0] + '</span><span class="wd">' + U.esc(a[1]) + '</span>', correct: i === 2, say: a[1] };
    }));
    return {
      top: '<span class="pic-big">' + s[0] + '</span>' + (title ? '<div style="font-size:36px;font-weight:bold">📖 ' + U.esc(title) + '</div>' : ''),
      text: s[1], say: [s[1]].concat(opts.map(function (o) { return o.say; })),
      options: opts, praise: ['答對了！' + s[5]], wait: 14000, sig: s[1], skills: skill ? [{ k: skill }] : []
    };
  };

  var LEVELS = [];
  Object.keys(D.topics).forEach(function (k) { LEVELS.push({ title: D.topics[k].name, topics: [k] }); });
  LEVELS.push({ title: '求救電話', phone: true });
  var second = LEVELS.length;
  LEVELS.push({ title: '走散和放學', story: 'mall' }, { title: '在家裡', story: 'home' }, { title: '上學路上', story: 'road' },
    { title: '安全大考驗', topics: Object.keys(D.topics), phone: true });

  function key(s) { return s[1]; }
  function questions(li, n) {
    var lv = LEVELS[li], list = [], out = [], i, story;
    if (lv.story) {
      story = U.deal('story:' + lv.story, D.stories[lv.story], function (x) { return x.title; });
      return story.steps.map(function (s) { return K.scene(s, 'safe:story', story.title); });
    }
    (lv.topics || []).forEach(function (t) { D.topics[t].list.forEach(function (s) { list.push({ s: s, k: 'safe:' + t }); }); });
    if (lv.phone) D.phone.forEach(function (s) { list.push({ s: s, k: 'safe:phone' }); });
    for (i = 0; i < n && i < list.length; i++) {
      var x = U.deal('safe:' + li, list, function (o) { return key(o.s); });
      out.push(K.scene(x.s, x.k));
    }
    return out;
  }

  K.registerGame({
    id: 'safety', title: '安全小達人', icon: '🚦', desc: '生活情境想一想',
    stages: [{ name: '階段一　安全知識', from: 0 }, { name: '階段二　情境闖關', from: second }],
    levels: LEVELS, questions: questions,
    skillGroups: function () {
      var items = Object.keys(D.topics).map(function (k) { return { k: 'safe:' + k, label: D.topics[k].name }; });
      items.push({ k: 'safe:phone', label: '求救電話' }, { k: 'safe:story', label: '情境闖關' });
      return [{ title: '', items: items }];
    }
  });
})();
