/* 大班：ABC 探險隊（字母和基礎單字）
   基礎：看圖和單字 → 找開頭的字母（L），或只聽單字、看圖找字母（P）
   進階：看字母 → 找開頭是這個字母的物品（W 有單字、V 只看圖），或找開頭字母不一樣的（O）
   英文會自動用英文語音朗讀（app.js 判斷：沒有中文字、有英文字母）。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.english;

  var ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  function lettersOf(lv) { return lv.letters === 'ALL' ? ALL : lv.letters; }
  function both(L) { return L + L.toLowerCase(); }
  function others(pool, target, k) {
    return U.shuffle(pool.filter(function (x) { return x !== target; })).slice(0, k);
  }

  function picHtml(e) { return e.indexOf('art:') === 0 ? K.art(e.slice(4)) : e; }
  function pic(cls, w) { return '<span class="' + cls + '">' + picHtml(w[1]) + '</span>'; }
  // 第一個字母標出來：Ball → [B]all
  function wordHtml(w) { return '<span class="hl">' + U.esc(w[0].charAt(0)) + '</span>' + U.esc(w[0].slice(1)); }
  function wordOption(w, showWord, ok) {
    return {
      html: pic('pic', w) + (showWord ? '<span class="wd">' + U.esc(w[0]) + '</span>' : ''),
      correct: !!ok
    };
  }

  function pickWord(L, usedPics) {
    var list = D.words[L], fresh = list.filter(function (w) { return !usedPics || usedPics.indexOf(w[1]) < 0; });
    return U.deal('en:' + L, fresh.length ? fresh : list);
  }

  /* ── L / P：看圖（和單字）→ 選字母 ── */
  function qL(L, pool, lv, picOnly) {
    var w = pickWord(L), all = U.shuffle([L].concat(others(pool, L, lv.options - 1)));
    var ask = '開頭是哪一個字母？';
    return {
      top: pic('pic-big', w) + (picOnly ? '' : '<span class="word-big">' + wordHtml(w) + '</span>'),
      text: picOnly ? '聽聽看，' + ask : w[0] + ' ' + ask,
      say: [w[0], ask],
      options: all.map(function (x) { return { html: '<span class="sym">' + both(x) + '</span>', correct: x === L }; }),
      praise: [L + ' for ' + w[0], w[2]],
      sig: (picOnly ? 'P:' : 'L:') + w[0],
      skills: [{ k: 'en:' + L }]
    };
  }

  /* ── W / V：看字母 → 選物品 ── */
  function qW(L, pool, lv, picOnly) {
    var target = pickWord(L), used = [target[1]], items = [{ w: target, ok: true }];
    others(pool, L, lv.options - 1).forEach(function (x) {
      var w = pickWord(x, used); used.push(w[1]); items.push({ w: w });
    });
    items = U.shuffle(items);
    var ask = '哪一個，是這個字母開頭的？';
    return {
      top: '<span class="sym-big">' + both(L) + '</span>',
      text: ask,
      say: [L, ask].concat(items.map(function (it) { return it.w[0]; })),
      options: items.map(function (it) { return wordOption(it.w, !picOnly, it.ok); }),
      praise: [L + ' for ' + target[0], target[2]],
      sig: (picOnly ? 'V:' : 'W:') + target[0],
      skills: [{ k: 'en:' + L }]
    };
  }

  /* ── O：找開頭字母不一樣的 ── */
  function oddCands(L, pool) { return U.shuffle(pool.filter(function (x) { return x !== L; })); }
  function canO(L, pool) { return D.words[L].length >= 3 && oddCands(L, pool).length > 0; }
  function qO(L, pool, lv) {
    var oc = oddCands(L, pool)[0], ow = pickWord(oc), used = [ow[1]], items = [{ w: ow, ok: true }];
    U.shuffle(D.words[L]).forEach(function (w) {
      if (items.length < lv.options && used.indexOf(w[1]) < 0) { used.push(w[1]); items.push({ w: w }); }
    });
    items = U.shuffle(items);
    var ask = '哪一個，開頭的字母不一樣？';
    return {
      top: '', text: ask,
      say: items.map(function (it) { return it.w[0]; }).concat([ask]),
      options: items.map(function (it) { return wordOption(it.w, true, it.ok); }),
      praise: [oc + ' for ' + ow[0], ow[2]],
      sig: 'O:' + ow[0],
      skills: [{ k: 'en:' + oc }]
    };
  }

  /* ── 進階題型 ── */
  var VOWELS = 'aeiou'.split(''), CONSONANTS = 'bcdfghjklmnpqrstvwxyz'.split('');
  var ADV = { C: 1, E: 1, M: 1, N: 1, S: 1, R: 1, A: 1, Z: 1, Y: 1 };
  function entry(word) {
    var list = D.words[word.charAt(0)], i;
    for (i = 0; i < list.length; i++) { if (list[i][0] === word) return list[i]; }
    return null;
  }
  function spellList() { return D.spell.map(entry).filter(function (w) { return !!w; }); }
  function letterOpts(ans, pool, k) {
    return U.shuffle([ans].concat(others(pool, ans, k - 1))).map(function (c) {
      return { html: '<span class="sym">' + c + '</span>', correct: c === ans };
    });
  }
  // 大寫配小寫：干擾項優先放長得像的
  function qCase(lv) {
    var L = U.pick(ALL), l = L.toLowerCase(), alike = ['bdpq', 'mnwu', 'ijlt', 'ceoa', 'vwxy', 'fthk'], near = [], rest, k = lv.options - 1;
    alike.forEach(function (g) { if (g.indexOf(l) >= 0) near = near.concat(others(g.split(''), l, 3)); });
    near = U.shuffle(near.filter(function (c, i) { return near.indexOf(c) === i; })).slice(0, k);
    rest = others(VOWELS.concat(CONSONANTS), l, 26).filter(function (c) { return near.indexOf(c) < 0; });
    var all = U.shuffle([l].concat(near, rest.slice(0, k - near.length)));
    return {
      top: '<span class="sym-big">' + L + '</span>', text: '大寫 ' + L + ' 的小寫是哪一個？',
      say: [L, '它的小寫是哪一個？'],
      options: all.map(function (c) { return { html: '<span class="sym">' + c + '</span>', correct: c === l }; }),
      praise: [L], sig: 'C:' + L, skills: [{ k: 'en:' + L }]
    };
  }
  function qEnd(w, lv) {
    var ans = w[0].charAt(w[0].length - 1);
    return {
      top: pic('pic-big', w) + '<span class="word-big">' + U.esc(w[0]) + '</span>',
      text: w[0] + ' 最後一個字母是哪一個？', say: [w[0], '最後一個字母是哪一個？'],
      options: letterOpts(ans, VOWELS.concat(CONSONANTS), lv.options),
      praise: [w[0], w[2]], sig: 'E:' + w[0], skills: []
    };
  }
  // 缺母音（M）或缺子音（N）
  function qMissing(t, lv) {
    var set = t === 'M' ? VOWELS : CONSONANTS, list = spellList(), w, spots, i;
    do {
      w = U.deal('en' + t, list); spots = [];
      for (i = 1 - (t === 'N' ? 1 : 0); i < w[0].length; i++) { if (set.indexOf(w[0].charAt(i).toLowerCase()) >= 0) spots.push(i); }
    } while (!spots.length);
    var at = U.pick(spots), ans = w[0].charAt(at).toLowerCase();
    return {
      top: pic('pic-big', w) + '<span class="word-big">' + w[0].slice(0, at) + '□' + w[0].slice(at + 1) + '</span>',
      text: '缺了哪一個字母？', say: [w[0], '缺了哪一個字母？'],
      options: letterOpts(ans, set, lv.options),
      praise: [w[0], w[2]], sig: t + ':' + w[0], skills: []
    };
  }
  // 看圖選單字（S）：干擾項優先用同一個開頭字母；看單字找圖（R）：不先唸出單字
  function qRead(t, lv) {
    var list = spellList(), w = U.deal('en' + t, list), k = lv.options - 1;
    var rest = U.shuffle(list.filter(function (x) { return x !== w; }));
    rest.sort(function (a, b) { return (b[0].charAt(0) === w[0].charAt(0)) - (a[0].charAt(0) === w[0].charAt(0)); });
    var items = U.shuffle([w].concat(rest.slice(0, k))), isS = t === 'S';
    return {
      top: isS ? pic('pic-big', w) : '<span class="word-big">' + U.esc(w[0]) + '</span>',
      text: isS ? '哪一個是它的單字？' : '這個單字是哪一個？',
      say: isS ? [w[0], '哪一個是它的單字？'] : ['看看這個單字，是哪一個？'],
      options: items.map(function (x) {
        return { html: isS ? '<span class="wd lone">' + U.esc(x[0]) + '</span>' : pic('pic', x), correct: x === w };
      }),
      praise: [w[0], w[2]], sig: t + ':' + w[0], skills: []
    };
  }
  // 單字量：A 聽單字選圖　Z 看中文選英文　Y 看英文選中文
  function allWords() { var a = []; ALL.forEach(function (x) { a = a.concat(D.words[x]); }); return a; }
  function qVocab(t, lv) {
    var list = allWords(), w = U.deal('envoc' + t, list);
    var items = U.shuffle([w].concat(U.shuffle(list.filter(function (x) { return x !== w && x[2] !== w[2]; })).slice(0, lv.options - 1)));
    var top = t === 'A' ? '<span class="pic-big">👂</span>' : '<span class="word-big">' + U.esc(t === 'Z' ? w[2] : w[0]) + '</span>';
    var text = t === 'A' ? '聽聽看，是哪一個？' : (t === 'Z' ? '它的英文是哪一個？' : '它是什麼意思？');
    return {
      top: top, text: text, say: t === 'A' ? [w[0], text] : (t === 'Z' ? [w[2], text] : [w[0], text]),
      options: items.map(function (x) {
        return { html: t === 'A' ? pic('pic', x) : '<span class="wd lone">' + U.esc(t === 'Z' ? x[0] : x[2]) + '</span>', correct: x === w };
      }),
      praise: [w[0], w[2]], sig: t + 'v:' + w[0], skills: [{ k: 'en:' + w[0].charAt(0) }]
    };
  }
  function advanced(t, lv) {
    if (t === 'A' || t === 'Z' || t === 'Y') return qVocab(t, lv);
    if (t === 'C') return qCase(lv);
    if (t === 'E') return qEnd(U.deal('enE', spellList()), lv);
    if (t === 'M' || t === 'N') return qMissing(t, lv);
    return qRead(t, lv);
  }

  function questions(li, n) {
    var lv = D.levels[li], pool = lettersOf(lv), seq = U.sequence(pool, n), types = [], i;
    var kinds = lv.types && lv.types.length ? lv.types : ['L'];
    for (i = 0; i < n; i++) types.push(kinds[i % kinds.length]);
    types = U.shuffle(types);
    var po = pool.filter(function (x) { return canO(x, pool); });
    return U.fresh('en:' + li, n, function (i) {
      var t = types[i], L = seq[i];
      if (ADV[t]) return advanced(t, lv);
      if (t === 'O' && po.length) return qO(U.pick(po), pool, lv);
      if (t === 'W') return qW(L, pool, lv, false);
      if (t === 'V') return qW(L, pool, lv, true);
      if (t === 'P') return qL(L, pool, lv, true);
      return qL(L, pool, lv, false);
    });
  }

  function intro(li) {
    return lettersOf(D.levels[li]).map(function (L) {
      var w = U.pick(D.words[L]);
      return {
        html: '<div class="sym">' + both(L) + '</div><div class="pic">' + picHtml(w[1]) + '</div>' +
          '<div class="wd">' + wordHtml(w) + '</div>',
        say: [L, w[0], w[2]]
      };
    });
  }

  K.registerGame({
    id: 'english', title: 'ABC 探險隊', icon: '🚀', desc: '認識字母和單字',
    stages: D.stages, levels: D.levels, questions: questions, intro: intro,
    skillGroups: function () {
      return [{ title: '字母', items: ALL.map(function (L) { return { k: 'en:' + L, label: L }; }) }];
    }
  });
})();
