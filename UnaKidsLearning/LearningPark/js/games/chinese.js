/* 低年級國語：量詞、相反詞、部首、造詞、排句子、短文理解。題目在 js/data_chinese.js。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.chinese;
  var RAD = {}, PIC = { '水': '水（氵）', '手': '手（扌）', '人': '人（亻）', '艸': '艸（艹）', '足': '足（⻊）', '心': '心（忄）', '犬': '犬（犭）' };
  D.radical.forEach(function (r) { RAD[r[0]] = r[1].split(' '); });

  var LEVELS = [
    { title: '量詞', t: 'measure1' }, { title: '量詞進階', t: 'measure2' }, { title: '相反詞', t: 'opposite1' }, { title: '相反詞進階', t: 'opposite2' },
    { title: '找部首', t: 'radical' }, { title: '部首找字', t: 'radical2' }, { title: '造詞', t: 'word1' }, { title: '句子填詞', t: 'word2' },
    { title: '排句子', t: 'order1' }, { title: '排句子進階', t: 'order2' }, { title: '短文理解', t: 'story' }, { title: '國語大挑戰', t: 'mix' },
    { title: '相似詞', t: 'synonym' }, { title: '標點符號', t: 'punct' }, { title: '成語', t: 'idiom' }
  ];
  var SKILL = { measure1: 'zh:measure', measure2: 'zh:measure', opposite1: 'zh:opposite', opposite2: 'zh:opposite', radical: 'zh:radical', radical2: 'zh:radical', word1: 'zh:word', word2: 'zh:word', order1: 'zh:order', order2: 'zh:order', story: 'zh:story', synonym: 'zh:opposite', punct: 'zh:order', idiom: 'zh:word' };

  function options(right, wrong, cls) {
    return U.shuffle([right].concat(wrong)).map(function (x) {
      return { html: '<span class="' + cls + '">' + U.esc(x) + '</span>', correct: x === right, say: x };
    });
  }
  function deal(key, list) { return U.deal('zh:' + key, list, function (x) { return x.join(); }); }
  function q(o, type) { o.skills = [{ k: SKILL[type] }]; o.say = o.say || [o.text]; return o; }

  function make(type) {
    var x, others, r, c, w;
    if (type === 'measure1' || type === 'measure2') {
      x = deal(type, D[type]);
      return q({ text: '一（　）' + x[0], say: ['哪一個量詞是對的？一什麼' + x[0]], options: options(x[1], x[2].split(' '), 'sym'), praise: ['一' + x[1] + x[0] + '！'], sig: x[0] }, type);
    }
    if (type === 'opposite1' || type === 'opposite2') {
      x = deal(type, D[type]); r = Math.random() < 0.5 ? 1 : 0; c = x[r]; w = x[1 - r];
      others = [];
      U.shuffle(D[type]).forEach(function (p) { if (p[0] !== x[0] && others.length < 2) others.push(p[Math.floor(Math.random() * 2)]); });
      return q({ text: '「' + c + '」的相反詞是哪一個？', options: options(w, others, type === 'opposite1' ? 'sym' : 'wd lone'), praise: [c + '的相反詞是' + w + '！'], sig: c }, type);
    }
    if (type === 'radical' || type === 'radical2') {
      x = deal(type, D.radical); c = U.pick(RAD[x[0]]);
      others = U.shuffle(D.radical.filter(function (p) { return p[0] !== x[0]; })).slice(0, 2);
      if (type === 'radical') {
        return q({ text: '「' + c + '」的部首是哪一個？', options: options(PIC[x[0]] || x[0], others.map(function (p) { return PIC[p[0]] || p[0]; }), 'wd lone'),
          praise: [c + '，是' + x[0] + '部！'], sig: c }, type);
      }
      return q({ text: '哪一個字是「' + x[0] + '」部？', options: options(c, others.map(function (p) { return U.pick(RAD[p[0]]); }), 'sym'), praise: [c + '，答對了！'], sig: x[0] + c }, type);
    }
    if (type === 'word1') {
      x = deal(type, D.word1);
      return q({ text: '「' + x[0] + '」後面接哪個字，可以變成詞語？', options: options(x[1], x[2].split(' '), 'sym'), praise: [x[0] + x[1] + '！'], sig: x[0] }, type);
    }
    if (type === 'word2') {
      x = deal(type, D.word2);
      return q({ text: x[0], say: [x[0].replace('＿＿', '什麼')], options: options(x[1], [x[2], x[3]], 'wd lone'), praise: [x[0].replace('＿＿', x[1])], sig: x[0] }, type);
    }
    if (type === 'order1' || type === 'order2') {
      x = deal(type, D[type]);
      return q({ text: '哪一句排得對？', options: options(x[0], [x[1], x[2]], 'wd'), praise: ['答對了！' + x[0]], sig: x[0], layout: 'list', wait: 12000 }, type);
    }
    if (type === 'synonym') {
      x = deal(type, D.synonym); r = Math.random() < 0.5 ? 1 : 0; others = [];
      U.shuffle(D.synonym).forEach(function (p) { if (p[0] !== x[0] && others.length < 2) others.push(p[Math.floor(Math.random() * 2)]); });
      return q({ text: '哪一個和「' + x[r] + '」意思差不多？', options: options(x[1 - r], others, 'wd lone'), praise: [x[0] + '和' + x[1] + '意思差不多！'], sig: x[r] }, type);
    }
    if (type === 'punct') {
      x = deal(type, D.punct);
      return q({ text: x[0], say: ['空格裡要放哪一個標點符號？', x[0].replace('（　）', '')], options: options(x[1], [x[2], x[3]], 'sym'), praise: ['答對了！'], sig: x[0] }, type);
    }
    if (type === 'idiom') {
      x = deal(type, D.idiom);
      return q({ top: '<div class="passage">' + U.esc(x[0]) + '</div>', text: '是哪一個成語？', say: [x[0] + '，是哪一個成語？'], options: options(x[1], [x[2], x[3]], 'wd lone'), praise: [x[1] + '！'], sig: x[1] + x[0] }, type);
    }
    x = deal('story', D.story); r = 1 + Math.floor(Math.random() * 3); c = x[r].split(';');
    return storyQ(x[0], c);
  }
  function storyQ(text, c) {
    return q({ top: '<div class="passage">' + U.esc(text) + '</div>', text: c[0], say: [text, c[0]], options: options(c[1], [c[2], c[3]], 'wd'),
      praise: ['答對了！'], sig: c[0] + text.slice(0, 6), layout: 'list' }, 'story');
  }

  function questions(li, n) {
    var type = LEVELS[li].t, types, stories, out = [];
    if (type === 'story') {   // 一次讀短文、連問三題
      stories = [deal('story', D.story), deal('story', D.story)];
      stories.forEach(function (s) { s.slice(1).forEach(function (line) { out.push(storyQ(s[0], line.split(';'))); }); });
      return out;
    }
    types = U.sequence(['measure1', 'measure2', 'opposite1', 'opposite2', 'radical', 'radical2', 'word1', 'word2', 'order1', 'order2'], n);
    return U.fresh('zh:' + li, n, function (i) { return make(type === 'mix' ? types[i] : type); });
  }

  K.registerGame({
    id: 'chinese', title: '國語小書房', icon: '📚', desc: '詞語和閱讀',
    stages: [{ name: '量詞和相反詞', from: 0 }, { name: '部首和造詞', from: 4, open: true }, { name: '句子和短文', from: 8, open: true }, { name: '詞語進階', from: 12, open: true }],
    levels: LEVELS, questions: questions,
    skillGroups: function () {
      return [{ title: '', items: [{ k: 'zh:measure', label: '量詞' }, { k: 'zh:opposite', label: '相反詞' }, { k: 'zh:radical', label: '部首' }, { k: 'zh:word', label: '造詞' }, { k: 'zh:order', label: '排句子' }, { k: 'zh:story', label: '短文理解' }] }];
    }
  });
})();
