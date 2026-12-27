/* 大班：注音小郵差
   題型 A：看詞（有圖就看圖）→ 選出注音符號
           「開頭」詞：問「○開頭的聲音是哪一個」；「裡面」詞（data.js 有第 3、4 欄）：問「○裡面有哪一個聲音」
   題型 B：看注音符號 → 選出開頭是這個聲音的詞（只用「開頭」詞，避免同一題出現兩個正解）
   題型 P：只看圖片（不顯示字，聽題目）→ 選出注音符號
   題型 O：找開頭聲音不一樣的（3 個開頭相同，1 個不同）
   每一關用 data.js 的 types 指定題型，沒寫就是 A、B。
   符號錄音（可選）：audio/zy_<代號>.mp3，代號見 data.js 的 ids。沒有錄音檔就只朗讀詞語。 */
(function () {
  'use strict';
  var K = window.KLP, U = K.util, D = window.KLP_DATA.zhuyin;

  var CONS = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ'.split('');
  var VOW = 'ㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ'.split('');
  var ALL = [];
  D.levels.forEach(function (lv) { if (Array.isArray(lv.symbols)) ALL = ALL.concat(lv.symbols); });

  function symbolsOf(lv) {
    if (lv.symbols === 'ALL') return ALL;
    if (lv.symbols === 'CONS') return CONS;
    if (lv.symbols === 'VOW') return VOW;
    return lv.symbols;
  }
  function clip(sym) { return { clip: 'zy_' + D.ids[sym] }; }

  /* ── 詞的欄位：[詞, 圖示, 第幾個字, 該字注音] ── */
  function isInside(w) { return !!w[3]; }                    // 聲音在字「裡面」
  function charIdx(w) { return w[2] || 0; }
  function hanChar(w) { return w[0].charAt(charIdx(w)); }
  // 「爸爸」→ 說「爸爸的爸」；單字詞直接說字
  function phrase(w) { return w[0].length > 1 ? w[0] + '的' + hanChar(w) : w[0]; }
  function wordHtml(w) {
    var i = charIdx(w);
    return U.esc(w[0].slice(0, i)) + '<span class="hl">' + U.esc(w[0].charAt(i)) + '</span>' + U.esc(w[0].slice(i + 1));
  }
  // 圖示欄：emoji，或 'art:代號'（js/art.js 內建的 SVG 插圖）
  // 開頭是 '~' 的圖只當陪襯（親戚、行星這類光看圖猜不出來），不會單獨拿來出題
  function clear(w) { return !!w[1] && w[1].charAt(0) !== '~'; }
  function picHtml(e) {
    if (e.charAt(0) === '~') e = e.slice(1);
    return e.indexOf('art:') === 0 ? K.art(e.slice(4)) : e;
  }
  function pic(cls, w) { return w[1] ? '<span class="' + cls + '">' + picHtml(w[1]) + '</span>' : ''; }

  function startWords(sym) { return D.words[sym].filter(function (w) { return !isInside(w); }); }
  function startPics(sym) { return startWords(sym).filter(clear); }
  function pickWord(sym, o) {
    o = o || {};
    var list = o.startOnly ? startWords(sym) : D.words[sym];
    if (o.needPic) {
      var withPic = list.filter(clear);
      if (withPic.length) list = withPic;
    }
    if (o.used) {
      var fresh = list.filter(function (x) { return !x[1] || o.used.indexOf(x[1]) < 0; });
      if (fresh.length) list = fresh;
    }
    return list.length ? U.deal('zy:' + sym, list) : null;
  }

  // 兩個符號共用同一個詞時，不能同時當選項，否則會有兩個正解
  function shareWord(a, b) {
    return D.words[a].some(function (x) { return D.words[b].some(function (y) { return x[0] === y[0]; }); });
  }
  function candidates(sym, pool, w, needStartWord) {
    return U.shuffle(pool.filter(function (x) {
      if (x === sym || shareWord(sym, x)) return false;
      if (w && isInside(w) && w[3].indexOf(x) >= 0) return false;      // 該字的注音裡也有這個符號 → 也算對，不能當干擾項
      if (needStartWord && !startWords(x).length) return false;
      return true;
    }));
  }

  /* ── 題型 A：看詞 → 選符號；P：只看圖 → 選符號 ── */
  function qA(sym, pool, lv, picOnly) {
    var w = pickWord(sym, { needPic: picOnly }), inside = isInside(w);
    var all = U.shuffle([sym].concat(candidates(sym, pool, w).slice(0, lv.options - 1)));
    var c = hanChar(w), ask = inside ? '裡面有哪一個聲音？' : '開頭的聲音，是哪一個？';
    var showPic = picOnly && clear(w);
    return {
      top: showPic ? pic('pic-big', w) : pic('pic-big', w) + '<span class="word-big">' + wordHtml(w) + '</span>',
      text: showPic ? '看圖片，' + ask : '「' + c + '」' + ask,
      say: [phrase(w) + '，' + ask],
      options: all.map(function (s) { return { html: '<span class="sym">' + s + '</span>', correct: s === sym }; }),
      praise: [clip(sym), phrase(w)],
      sig: (picOnly ? 'P:' : 'A:') + w[0],
      skills: [{ k: 'zy:' + sym }]
    };
  }

  /* ── 題型 B：看符號 → 選詞 ── */
  function canB(sym, pool, lv) {
    return startWords(sym).length > 0 && candidates(sym, pool, null, true).length >= lv.options - 1;
  }
  function wordOption(w, ok) {
    return {
      html: pic('pic', w[1] ? w : ['', '']) + '<span class="wd' + (w[1] ? '' : ' lone') + '">' + U.esc(w[0]) + '</span>',
      correct: !!ok
    };
  }
  function qB(sym, pool, lv) {
    var w = pickWord(sym, { startOnly: true }), used = [w[1]], items = [{ w: w, ok: true }];
    candidates(sym, pool, null, true).slice(0, lv.options - 1).forEach(function (s) {
      var dw = pickWord(s, { startOnly: true, used: used });
      if (dw[1]) used.push(dw[1]);
      items.push({ w: dw });
    });
    return {
      top: '<span class="sym-big">' + sym + '</span>',
      text: '哪一個，是這個聲音開頭的？',
      say: [clip(sym), '哪一個，是這個聲音開頭的？'],
      options: U.shuffle(items).map(function (it) { return wordOption(it.w, it.ok); }),
      praise: [clip(sym), phrase(w)],
      sig: 'B:' + w[0],
      skills: [{ k: 'zy:' + sym }]
    };
  }

  /* ── 題型 O：找開頭聲音不一樣的 ── */
  function oddCands(sym, pool) {
    return U.shuffle(pool.filter(function (x) {
      return x !== sym && !shareWord(sym, x) && startPics(x).length > 0;
    }));
  }
  function canO(sym, pool) { return startPics(sym).length >= 3 && oddCands(sym, pool).length > 0; }
  function qO(sym, pool, lv) {
    var oc = oddCands(sym, pool)[0], ow = U.deal('zy:' + oc, startPics(oc));
    var used = [ow[1]], items = [{ w: ow, ok: true }], base = U.shuffle(startPics(sym)), i;
    for (i = 0; i < base.length && items.length < lv.options; i++) {
      if (used.indexOf(base[i][1]) >= 0) continue;
      used.push(base[i][1]);
      items.push({ w: base[i] });
    }
    items = U.shuffle(items);
    var ask = '哪一個，開頭的聲音不一樣？';
    return {
      top: '',
      text: ask,
      say: [items.map(function (it) { return it.w[0]; }).join('，'), ask],
      options: items.map(function (it) { return wordOption(it.w, it.ok); }),
      praise: [clip(oc), phrase(ow)],
      sig: 'O:' + ow[0],
      skills: [{ k: 'zy:' + oc }]
    };
  }

  /* ── 拼讀題型（用 data.js 的 spell） ── */
  var SPELLING = { FC: 1, FV: 1, T: 1, S: 1, R: 1 };
  var TONES = 'ˊˇˋ˙';
  function bare(y) { return TONES.indexOf(y.charAt(y.length - 1)) >= 0 ? y.slice(0, -1) : y; }
  function toneOf(y) { var i = 'ˊˇˋ'.indexOf(y.charAt(y.length - 1)); return i < 0 ? 1 : i + 2; }
  function picOf(word) {
    var k, i, list;
    for (k in D.words) {
      list = D.words[k];
      for (i = 0; i < list.length; i++) { if (list[i][0] === word && clear(list[i])) return list[i][1]; }
    }
    return '';
  }
  function eligible(t, cat) {
    return D.spell.filter(function (x) {
      var y = bare(x.zy[0]);
      if (cat && x.cat !== cat) return false;
      if (t === 'FC') return y.length > 1 && CONS.indexOf(y.charAt(0)) >= 0;
      if (t === 'FV') return VOW.indexOf(y.charAt(y.length - 1)) >= 0;
      if (t === 'T') return !(toneOf(x.zy[0]) === 3 && toneOf(x.zy[1]) === 3);   // 三聲連讀會變調，不拿來問
      return true;
    });
  }
  function bigPic(x) { return '<span class="pic-big">' + picHtml(picOf(x.word)) + '</span>'; }
  function otherWords(x, list, k) {
    var used = [picOf(x.word)], out = [];
    U.shuffle(list).forEach(function (o) {
      var p = picOf(o.word);
      if (out.length < k && o.word !== x.word && used.indexOf(p) < 0) { used.push(p); out.push(o); }
    });
    return out;
  }
  function qF(t, x, lv) {
    var y = bare(x.zy[0]), pos = t === 'FC' ? 0 : y.length - 1, ans = y.charAt(pos), set = t === 'FC' ? CONS : VOW;
    var shown = x.zy.slice();
    shown[0] = shown[0].slice(0, pos) + '□' + shown[0].slice(pos + 1);
    var pool = set.filter(function (c) { return y.indexOf(c) < 0; });
    var all = U.shuffle([ans].concat(U.shuffle(pool).slice(0, lv.options - 1)));
    return {
      top: bigPic(x) + '<span class="word-big">' + shown.join('　') + '</span>',
      text: '「' + x.word + '」缺了哪一個？', say: [x.word + '，缺了哪一個注音？'],
      options: all.map(function (c) { return { html: '<span class="sym">' + c + '</span>', correct: c === ans }; }),
      praise: [x.word], sig: t + ':' + x.word, skills: [{ k: 'zy:' + ans }]
    };
  }
  function qT(x) {
    var tone = toneOf(x.zy[0]), c = x.word.charAt(0);
    return {
      top: bigPic(x) + '<span class="word-big"><span class="hl">' + c + '</span>' + U.esc(x.word.slice(1)) + '</span>',
      text: '「' + c + '」是第幾聲？', say: [x.word + '的' + c + '，是第幾聲？'],
      options: ['一聲', '二聲 ˊ', '三聲 ˇ', '四聲 ˋ'].map(function (n, i) {
        return { html: '<span class="wd lone">' + n + '</span>', correct: i + 1 === tone };
      }),
      praise: [x.word], sig: 'T:' + x.word, skills: []
    };
  }
  // 看注音找圖：不能先唸出答案
  function qS(x, list, lv) {
    var items = U.shuffle([x].concat(otherWords(x, list, lv.options - 1)));
    return {
      top: '<span class="word-big">' + x.zy.join('　') + '</span>',
      text: '拼拼看，是哪一個？', say: ['拼拼看，是哪一個？'],
      options: items.map(function (o) { return { html: '<span class="pic">' + picHtml(picOf(o.word)) + '</span>', correct: o === x }; }),
      praise: [x.word], sig: 'S:' + x.word, skills: []
    };
  }
  function qR(x, list, lv) {
    var items = U.shuffle([x].concat(otherWords(x, list, lv.options - 1)));
    return {
      top: bigPic(x), text: '哪一個是它的注音？', say: [x.word + '，哪一個是它的注音？'],
      options: items.map(function (o) { return { html: '<span class="wd lone">' + o.zy.join(' ') + '</span>', correct: o === x }; }),
      praise: [x.word], sig: 'R:' + x.word, skills: []
    };
  }
  function spellQuestion(t, lv) {
    var list = eligible(t, lv.cat), x = U.deal('sp:' + t + (lv.cat || ''), list, function (o) { return o.word; });
    if (t === 'T') return qT(x);
    if (t === 'S') return qS(x, list, lv);
    if (t === 'R') return qR(x, list, lv);
    return qF(t, x, lv);
  }

  function questions(li, n) {
    var lv = D.levels[li], pool = symbolsOf(lv), seq = U.sequence(pool, n), types = [], i, po;
    var kinds = lv.types && lv.types.length ? lv.types : ['A', 'B'];
    for (i = 0; i < n; i++) types.push(kinds[i % kinds.length]);
    types = U.shuffle(types);
    po = pool.filter(function (x) { return canO(x, pool); });
    // 同一輪不重複、也盡量不跟上一輪同一個詞（見 app.js 的 U.fresh）
    return U.fresh('zy:' + li, n, function (i) {
      var t = types[i], s = seq[i];
      if (SPELLING[t]) return spellQuestion(t, lv);
      if (t === 'O' && po.length) return qO(U.pick(po), pool, lv);
      if (t === 'B' && canB(s, pool, lv)) return qB(s, pool, lv);
      if (t === 'P') return qA(s, pool, lv, true);
      return qA(s, pool, lv);
    });
  }

  function intro(li) {
    return symbolsOf(D.levels[li]).map(function (sym) {
      var w = U.pick(startWords(sym).length ? startWords(sym) : D.words[sym]);
      return {
        html: '<div class="sym">' + sym + '</div>' + (w[1] ? '<div class="pic">' + picHtml(w[1]) + '</div>' : '') +
          '<div class="wd' + (w[1] ? '' : ' lone') + '">' + wordHtml(w) + '</div>',
        say: [clip(sym), phrase(w)]
      };
    });
  }

  K.registerGame({
    id: 'zhuyin', title: '注音小郵差', icon: '💌', desc: '認識注音符號，準備上小一',
    stages: D.stages, levels: D.levels, questions: questions, intro: intro,
    skillGroups: function () {
      return D.levels.filter(function (lv) { return Array.isArray(lv.symbols); }).map(function (lv) {
        return { title: '', items: lv.symbols.map(function (s) { return { k: 'zy:' + s, label: s }; }) };
      });
    }
  });
})();
