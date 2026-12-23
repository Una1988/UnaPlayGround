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
  function picHtml(e) { return e.indexOf('art:') === 0 ? K.art(e.slice(4)) : e; }
  function pic(cls, w) { return w[1] ? '<span class="' + cls + '">' + picHtml(w[1]) + '</span>' : ''; }

  function startWords(sym) { return D.words[sym].filter(function (w) { return !isInside(w); }); }
  function startPics(sym) { return startWords(sym).filter(function (w) { return !!w[1]; }); }
  function pickWord(sym, o) {
    o = o || {};
    var list = o.startOnly ? startWords(sym) : D.words[sym];
    if (o.needPic) {
      var withPic = list.filter(function (x) { return !!x[1]; });
      if (withPic.length) list = withPic;
    }
    if (o.used) {
      var fresh = list.filter(function (x) { return !x[1] || o.used.indexOf(x[1]) < 0; });
      if (fresh.length) list = fresh;
    }
    return list.length ? U.pick(list) : null;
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
    var showPic = picOnly && w[1];
    return {
      top: showPic ? pic('pic-big', w) : pic('pic-big', w) + '<span class="word-big">' + wordHtml(w) + '</span>',
      text: showPic ? '看圖片，' + ask : '「' + c + '」' + ask,
      say: [phrase(w) + '，' + ask],
      options: all.map(function (s) { return { html: '<span class="sym">' + s + '</span>', correct: s === sym }; }),
      praise: [clip(sym), phrase(w)],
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
    var oc = oddCands(sym, pool)[0], ow = U.pick(startPics(oc));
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
      skills: [{ k: 'zy:' + oc }]
    };
  }

  function questions(li, n) {
    var lv = D.levels[li], pool = symbolsOf(lv), seq = U.sequence(pool, n), types = [], i, out = [], t, s, po;
    var kinds = lv.types && lv.types.length ? lv.types : ['A', 'B'];
    for (i = 0; i < n; i++) types.push(kinds[i % kinds.length]);
    types = U.shuffle(types);
    po = pool.filter(function (x) { return canO(x, pool); });
    for (i = 0; i < n; i++) {
      t = types[i]; s = seq[i];
      if (t === 'O' && po.length) out.push(qO(U.pick(po), pool, lv));
      else if (t === 'B' && canB(s, pool, lv)) out.push(qB(s, pool, lv));
      else if (t === 'P') out.push(qA(s, pool, lv, true));
      else out.push(qA(s, pool, lv));
    }
    return out;
  }

  function intro(li) {
    return symbolsOf(D.levels[li]).map(function (sym) {
      var w = D.words[sym][0];
      return {
        html: '<div class="sym">' + sym + '</div>' + (w[1] ? '<div class="pic">' + picHtml(w[1]) + '</div>' : '') +
          '<div class="wd' + (w[1] ? '' : ' lone') + '">' + wordHtml(w) + '</div>',
        say: [clip(sym), phrase(w)]
      };
    });
  }

  K.registerGame({
    id: 'zhuyin', title: '注音小郵差', icon: '💌', desc: '認識注音符號，準備上小一',
    levels: D.levels, questions: questions, intro: intro,
    skillGroups: function () {
      return D.levels.filter(function (lv) { return Array.isArray(lv.symbols); }).map(function (lv) {
        return { title: '', items: lv.symbols.map(function (s) { return { k: 'zy:' + s, label: s }; }) };
      });
    }
  });
})();
