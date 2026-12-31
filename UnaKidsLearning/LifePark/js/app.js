/* 小小學習樂園：核心（畫面、遙控器導覽、語音、進度、題目引擎）
   不依賴任何套件。語法刻意保守（不用 async、可選串接），以相容 LG webOS 較舊的瀏覽器。 */
(function () {
  'use strict';

  var D = window.KLP_DATA;
  var K = window.KLP = {
    games: {}, debug: /[?&]debug=1/.test(location.search),
    handlers: {}, back: null, replay: null, onFocus: null, screen: ''
  };
  var screenEl, R = null, nav = {}, timers = [];

  /* ═════ 小工具 ═════ */
  var U = K.util = {
    shuffle: function (a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
    esc: function (s) {
      return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    },
    pick: function (a) { return a[Math.floor(Math.random() * a.length)]; },
    // 把 pool 輪流洗牌、排成 n 個，盡量不連續出現同一個
    sequence: function (pool, n) {
      var out = [], bag = [];
      while (out.length < n) {
        if (!bag.length) {
          bag = U.shuffle(pool);
          if (out.length && bag.length > 1 && bag[0] === out[out.length - 1]) { var t = bag[0]; bag[0] = bag[1]; bag[1] = t; }
        }
        out.push(bag.shift());
      }
      return out;
    }
  };
  K.registerGame = function (g) { K.games[g.id] = g; };

  /* ═════ 出題去重：同一輪不重複，也盡量不和上一、二輪重複 ═════
     make(i) 每次呼叫都出一題新的；題目可以帶 sig（代表這題考的是什麼），沒有的話用題目文字 + 圖 + 正解。 */
  // 洗牌袋：同一類的詞全部出過一輪才會重複。紀錄存在 localStorage，重新整理或清除進度後仍接著抽。
  var DKEY = (D && D.deckKey) || 'klp.deck', decks = null;
  function loadDecks() {
    if (decks) return decks;
    try { decks = JSON.parse(localStorage.getItem(DKEY) || '{}'); } catch (e) { decks = {}; }
    if (!decks || typeof decks !== 'object') decks = {};
    return decks;
  }
  function saveDecks() { try { localStorage.setItem(DKEY, JSON.stringify(decks)); } catch (e) { /* 忽略 */ } }
  U.deal = function (key, list, idOf) {
    idOf = idOf || function (x) { return x[0]; };
    var d = loadDecks(), used = d[key] || [], ids = list.map(idOf), last, x;
    var rest = list.filter(function (o) { return used.indexOf(idOf(o)) < 0; });
    if (!rest.length) {
      last = used[used.length - 1];
      used = used.filter(function (id) { return ids.indexOf(id) < 0; });
      rest = list.filter(function (o) { return list.length < 2 || idOf(o) !== last; });
    }
    x = U.pick(rest); used.push(idOf(x)); d[key] = used; saveDecks();
    return x;
  };
  function sigOf(q) {
    if (q.sig) return q.sig;
    var ok = '';
    q.options.forEach(function (o) { if (o.correct) ok += o.html; });
    return q.text + '|' + (q.top || '') + '|' + ok;
  }
  U.fresh = function (key, n, make) {
    var d = loadDecks(), prev = d['sig:' + key] || [], cur = [], out = [], i, t, q, s;
    for (i = 0; i < n; i++) {
      for (t = 0; t < 14; t++) {
        q = make(i); s = sigOf(q);
        if (cur.indexOf(s) < 0 && (t >= 7 || prev.indexOf(s) < 0)) break;
      }
      cur.push(s); out.push(q);
    }
    d['sig:' + key] = cur.concat(prev).slice(0, n * 4); saveDecks();
    return out;
  };

  function lvKey(gid, i) { var lv = K.games[gid].levels[i]; return gid + ':' + (lv && lv.mix ? lv.id : i); }

  /* 每個選擇題遊戲自動加「挑戰」階段：從該遊戲的各關隨機抽題 */
  function addMixLevels(g) {
    if (g.play || g.mixed) return;
    g.mixed = true;
    var base = g.questions, sources = [];
    g.levels.forEach(function (lv, i) { if (!lv.story) sources.push(i); });
    g.stages = g.stages || [{ name: '練習', from: 0 }];
    g.stages.push({ name: '挑戰', from: g.levels.length, open: true });
    g.levels = g.levels.concat([
      { title: '隨機 10 題', mix: true, id: 'mix10', count: 10 },
      { title: '長跑 16 題', mix: true, id: 'mix16', count: 16 }
    ]);
    g.questions = function (li, n) {
      var lv = g.levels[li];
      if (!lv.mix) return base(li, n);
      return U.sequence(sources, lv.count).map(function (i) { return U.pick(base(i, n)); });
    };
  }

  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = timers.indexOf(id); if (i >= 0) timers.splice(i, 1);
      fn();
    }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

  /* ═════ 進度儲存（localStorage，失敗就只存在記憶體） ═════ */
  var KEY = (D && D.key) || 'klp.v1', mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { mem = null; }
    if (!mem || typeof mem !== 'object') mem = {};
    if (!mem.p) mem.p = {};
    if (mem.sound === undefined) mem.sound = true;
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 忽略 */ } }
  function prof(id) {
    var m = load();
    if (!m.p[id]) m.p[id] = { lv: {}, stats: {} };
    return m.p[id];
  }
  function resetAll() { var m = load(); mem = { p: {}, sound: m.sound, voice: m.voice, zy: m.zy }; save(); }

  /* ═════ 聲音：合成音效 + 錄音檔 + 語音朗讀 ═════ */
  var ac = null;
  function audioCtx() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { ac = new C(); } catch (e) { ac = null; } }
    }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) { /* 忽略 */ } }
    return ac;
  }
  function tone(freq, t0, dur, type, vol) {
    var c = audioCtx(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* 忽略 */ }
  }
  function sfx(name) {
    if (!load().sound) return;
    if (name === 'ok') { tone(659, 0, 0.15, 'triangle'); tone(988, 0.12, 0.3, 'triangle'); }
    else if (name === 'no') { tone(262, 0, 0.2, 'sine', 0.1); tone(220, 0.15, 0.25, 'sine', 0.08); }
    else if (name === 'win') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.13, 0.35, 'triangle'); }); }
    else if (name === 'tick') { tone(880, 0, 0.05, 'sine', 0.06); }
  }

  /* 語音：每個瀏覽器有的聲音不同，所以用「評分」挑最適合的一個（台灣國語、自然語音優先，排除粵語） */
  var seq = 0, curAudio = null, noClip = {}, voice = null, voiceEn = null, voiceList = [], badVoice = {}, enList = [], unlockedTTS = false;
  var hasTTS = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  function isCantonese(v) { return /zh[-_](Hant[-_])?HK|yue|Cantonese|粵|廣東/i.test(v.lang + ' ' + v.name); }
  function score(v, en) {
    var n = v.name, l = v.lang.replace('_', '-').toLowerCase(), s;
    if (en) s = /^en-us/.test(l) ? 100 : 60; else s = /tw|hant/.test(l) ? 100 : 40;
    if (/natural|neural/i.test(n)) s += 50;                        // Edge
    if (/premium|enhanced|高音質/i.test(n)) s += 40;                // iPhone / Mac 下載的高音質語音
    if (en ? /Aria|Jenny|Ava|Samantha|Allison/i.test(n) : /曉臻|HsiaoChen|曉雨|HsiaoYu|Mei-?Jia|美佳/i.test(n)) s += 30;
    if (/Google/i.test(n)) s += 20;                                // Chrome / Android
    // Apple 的搞怪音效語音，不要選到
    if (en && /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)/.test(n)) s -= 200;
    return s;
  }
  function ranked(vs, re, en) {
    return vs.filter(function (v) { return re.test(v.lang) && !badVoice[v.name] && (en || !isCantonese(v)); })
      .sort(function (a, b) { return score(b, en) - score(a, en); });
  }
  function pickVoice() {
    if (!hasTTS) return;
    try {
      var vs = speechSynthesis.getVoices(), saved = load().voice, i;
      voiceList = ranked(vs, /^(zh|cmn)/i, false);
      enList = ranked(vs, /^en/i, true);
      voice = voiceList[0] || null;
      for (i = 0; i < voiceList.length; i++) { if (voiceList[i].name === saved) voice = voiceList[i]; }
      voiceEn = enList[0] || null;
    } catch (e) { /* 忽略 */ }
  }
  // 沒有網路時，不能用線上語音
  function usable(v, list) {
    var i;
    if (!v || navigator.onLine !== false || v.localService !== false) return v;
    for (i = 0; i < list.length; i++) { if (list[i].localService !== false) return list[i]; }
    return null;
  }
  function voiceLabel() {
    if (!hasTTS) return '🗣 語音：此裝置不支援';
    if (!voice) return '🗣 語音：自動';
    return '🗣 語音：' + voice.name.replace(/^Microsoft\s+/, '').replace(/\s*Online \(Natural\).*$/, '').replace(/\s+-\s+.*$/, '');
  }
  function nextVoice() {
    if (!voiceList.length) return;
    voice = voiceList[(voiceList.indexOf(voice) + 1) % voiceList.length];
    var m = load(); m.voice = voice.name; save();
    stopSpeech(); tts('小朋友你好，我們一起來玩吧', null);
  }
  // iPhone / iPad 的 Safari：要在使用者第一次按下去時先「開啟」語音
  function unlockTTS() {
    if (unlockedTTS || !hasTTS) return;
    unlockedTTS = true;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* 忽略 */ }
  }
  if (hasTTS) {
    pickVoice();
    try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { /* 忽略 */ }
    [250, 1000, 3000].forEach(function (ms) { setTimeout(pickVoice, ms); });   // 有些瀏覽器很晚才載入語音，又不通知
  }

  // 沒有中文字、有英文字母的句子，自動用英文語音
  function isEnglish(t) { return /[A-Za-z]/.test(t) && !/[\u3400-\u9fff]/.test(t); }
  function tts(text, cb, lang, retried) {
    var done = false, tm, my = seq;
    var fin = function () { if (!done) { done = true; clearTimeout(tm); if (cb) cb(); } };
    if (!hasTTS) { fin(); return; }
    tm = setTimeout(fin, 900 + text.length * 550); // 有些電視不會觸發 onend
    try {
      var en = lang ? /^en/i.test(lang) : isEnglish(text);
      var u = new SpeechSynthesisUtterance(text), v = usable(en ? voiceEn : voice, en ? enList : voiceList);
      u.lang = en ? 'en-US' : 'zh-TW'; if (v) u.voice = v;
      u.rate = en ? 0.8 : 0.7; u.pitch = en ? 1.05 : 1.1;
      u.onend = fin;
      u.onerror = function (ev) {
        var why = ev && ev.error;
        // 線上語音失敗：換下一個聲音再唸一次
        if (!retried && !done && v && v.localService === false && my === seq && why !== 'canceled' && why !== 'interrupted' && why !== 'not-allowed') {
          badVoice[v.name] = true; pickVoice(); done = true; clearTimeout(tm); tts(text, cb, lang, true);
        } else fin();
      };
      if (speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
    } catch (e) { fin(); }
  }
  function stopSpeech() {
    seq++;
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* 忽略 */ }
    if (curAudio) { try { curAudio.pause(); } catch (e) { /* 忽略 */ } curAudio = null; }
  }
  // items：字串，或 {clip:'zy_b', text:'備用朗讀'}、{text:'Ball', lang:'en-US'}。
  // 有 audio/<clip>.mp3 就播錄音，沒有就用語音朗讀 text。
  function say(items, done) {
    stopSpeech();
    var my = seq, i = 0;
    if (!load().sound) { if (done) setTimeout(done, 0); return; }
    var next = function () {
      if (my !== seq) return;
      if (i >= (items || []).length) { if (done) done(); return; }
      var it = items[i++];
      if (typeof it === 'string') it = { text: it };
      if (it.clip && !noClip[it.clip]) playClip(it, next);
      else if (it.text) tts(it.text, next, it.lang);
      else next();
    };
    next();
  }
  function playClip(it, next) {
    var fired = false, a;
    var once = function () { if (!fired) { fired = true; next(); } };
    try { a = new Audio('audio/' + it.clip + '.mp3'); } catch (e) { noClip[it.clip] = true; once(); return; }
    curAudio = a;
    a.onended = once;
    a.onerror = function () {
      noClip[it.clip] = true; curAudio = null;
      if (fired) return;
      fired = true;
      if (it.text) tts(it.text, next, it.lang); else next();
    };
    setTimeout(once, 7000); // 保險：被瀏覽器擋住時不要卡住
    var p = a.play(); if (p && p.catch) p.catch(function () { /* 忽略 */ });
  }
  K.say = say; K.sfx = sfx; K.stopSpeech = stopSpeech;

  /* ═════ 注音標示 ═════
     用自帶注音的字型 Bpmf Huninn（Google Fonts，需要網路；載不到就顯示一般字型）。
     注音小郵差的作答畫面不標注音，否則答案就寫在題目上了。 */
  function zyOn() { return load().zy !== false; }
  function zyLabel() { return zyOn() ? 'ㄅ 注音：開' : 'ㄅ 注音：關'; }
  // 破音字：字型內建其他讀音，在字後面加「讀音選擇碼」就能切換（不用換字型，大小位置才一致）。
  // [詞, 詞裡第幾個字, 第幾個讀音]。讀音編號用 zy-test.html 查；發現標錯的字，加在這裡就好。
  var ZY_FIX = [
    ['睡覺', 1, 1], ['數一數', 0, 1], ['數一數', 2, 1], ['數數', 0, 1], ['數數', 1, 1], ['數零錢', 0, 1], ['數到', 0, 1], ['數出', 0, 1],
    ['接著數', 2, 1], ['跳著數', 2, 1], ['一起數', 2, 1], ['音樂', 1, 1], ['長大', 0, 1], ['長高', 0, 1], ['銀行', 1, 1],
    ['排得', 1, 1], ['收得', 1, 1], ['飛得', 1, 1], ['跑得', 1, 1], ['看得', 1, 1], ['找得', 1, 1], ['記得', 1, 1], ['覺得', 1, 1], ['認得', 1, 1],
    ['著火', 0, 3], ['空格', 0, 1], ['有空', 1, 1], ['要還', 1, 1], ['還回', 0, 1], ['還給', 0, 1],
    ['跌倒', 1, 1], ['摔倒', 1, 1], ['翻倒', 1, 1], ['倒下', 0, 1], ['到處', 1, 1], ['中暑', 0, 1], ['量一量', 0, 1], ['量一量', 2, 1],
    ['當作', 0, 1], ['為什麼', 0, 1], ['種番茄', 0, 1], ['種了', 0, 1], ['種什麼', 0, 1]
  ];
  // U+E01E1 起是第 2、3、4… 個讀音（JavaScript 裡要寫成兩個代碼）
  function selector(k) { return '\uDB40' + String.fromCharCode(0xDDE0 + k); }
  function annotate(root) {
    if (!document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, 4, null, false), nodes = [], n;   // 4 = 只看文字
    while ((n = walker.nextNode())) { if (!n.parentNode.ownerSVGElement) nodes.push(n); }
    nodes.forEach(function (node) {
      var t = node.nodeValue, marks = {}, found = false, out = '', i;
      ZY_FIX.forEach(function (f) {
        var at = t.indexOf(f[0]);
        while (at >= 0) { marks[at + f[1]] = f[2]; found = true; at = t.indexOf(f[0], at + 1); }
      });
      if (!found) return;
      for (i = 0; i < t.length; i++) out += t.charAt(i) + (marks[i] ? selector(marks[i]) : '');
      node.nodeValue = out;
    });
  }
  function setupZhuyinStyle() {
    if (!window.document || !document.head || !document.createElement) return;
    var link = document.createElement('link'), style = document.createElement('style');
    link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=Bpmf+Huninn&display=swap';
    style.textContent =
      '.screen.zy,.screen.zy *{font-family:"Bpmf Huninn","Noto Sans TC","Microsoft JhengHei",sans-serif !important}' +
      '.screen.zy .logo{-webkit-text-stroke:0 !important}' +
      '';
    document.head.appendChild(link); document.head.appendChild(style);
  }
  setupZhuyinStyle();

  /* ═════ 放不下就自動縮小 ═════
     題目圖、選項、關卡名稱、卡片、家長報告的內容長短不一（注音也會讓字變寬），超出框時整塊等比例縮小。 */
  var FIT = '.qtop, .opt, .lvl-title, .track, .icard, .pcol';
  function fitAll() {
    if (!screenEl) return;
    Array.prototype.forEach.call(screenEl.querySelectorAll(FIT), function (box) {
      var inner = box.firstChild, cs, w, h, iw, ih, k;
      if (!box.firstChild || box.querySelector('.shape') && box.className.indexOf('opt') >= 0) return;
      if (!(inner && inner.className === 'fit' && box.childNodes.length === 1)) {
        inner = document.createElement('div'); inner.className = 'fit';
        while (box.firstChild) inner.appendChild(box.firstChild);
        box.appendChild(inner);
      }
      inner.style.transform = inner.style.webkitTransform = inner.style.width = inner.style.maxWidth = '';
      cs = window.getComputedStyle(box);
      w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      h = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (inner.scrollWidth > inner.offsetWidth + 1) {   // 內容比框寬：讓內層跟內容一樣寬，縮小後才會置中
        inner.style.maxWidth = 'none'; inner.style.width = inner.scrollWidth + 'px';
      }
      iw = Math.max(inner.offsetWidth, inner.scrollWidth); ih = Math.max(inner.offsetHeight, inner.scrollHeight);
      if (!iw || !ih || w <= 0 || h <= 0) return;
      k = Math.min(1, w / iw, h / ih);
      if (k < 1) {
        inner.style.transformOrigin = inner.style.webkitTransformOrigin = box.className.indexOf('pcol') >= 0 ? '50% 0' : '50% 50%';
        inner.style.transform = inner.style.webkitTransform = 'scale(' + k + ')';
      }
    });
  }
  // 注音字型比較晚載入完，載完再量一次
  if (window.document && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitAll);

  /* ═════ 畫面切換 ═════ */
  function show(html, opts) {
    opts = opts || {};
    clearTimers();
    K.handlers = opts.on || {};
    K.back = opts.back || null;
    K.replay = opts.replay || null;
    K.onFocus = opts.onFocus || null;
    var zy = zyOn() && !(nav.gid === 'zhuyin' && (K.screen === 'play' || K.screen === 'intro'));
    screenEl.className = 'screen ' + (opts.cls || '') + (zy ? ' zy' : '');
    screenEl.innerHTML = html;
    if (zy) annotate(screenEl);
    fitAll();
    var f = (opts.focus && screenEl.querySelector(opts.focus)) || screenEl.querySelector('[data-focus]') || screenEl.querySelector('.focusable');
    if (f) f.focus();
  }
  function starHtml(n, total) {
    var h = '';
    for (var i = 0; i < (total || 3); i++) h += '<span class="st' + (i < n ? ' on' : '') + '">★</span>';
    return h;
  }
  function soundLabel() { return load().sound ? '🔊 聲音：開' : '🔇 聲音：關'; }
  function findTrack(id) { for (var i = 0; i < D.tracks.length; i++) if (D.tracks[i].id === id) return D.tracks[i]; return null; }
  function trackStars(t) {
    var got = 0, max = 0, P = prof(t.id);
    t.games.forEach(function (gid) {
      K.games[gid].levels.forEach(function (lv, i) { max += 3; got += P.lv[lvKey(gid, i)] || 0; });
    });
    return { got: got, max: max };
  }
  function unlocked(tid, gid, li) {
    // stages 裡有 open: true 的階段，第一關直接開放
    var opened = (K.games[gid].stages || []).some(function (st) { return st.open && st.from === li; });
    return K.debug || !!load().parent || li === 0 || opened || !!K.games[gid].levels[li].mix || (prof(tid).lv[lvKey(gid, li - 1)] || 0) > 0;
  }

  /* ── 首頁 ── */
  function home() {
    K.screen = 'home'; nav = {}; stopSpeech();
    var cards = D.tracks.map(function (t) {
      var s = trackStars(t);
      return '<button class="card track focusable" data-act="track" data-id="' + t.id + '"' +
        (D.tracks.length > 2 ? ' style="width:' + (Math.floor(1700 / D.tracks.length) - 44) + 'px;margin:0 20px"' : '') + '>' +
        '<div class="big-icon">' + t.icon + '</div><div class="card-title">' + U.esc(t.title) + '</div>' +
        '<div class="card-sub">★ ' + s.got + ' / ' + s.max + '</div></button>';
    }).join('');
    var dbg = K.debug ? '<div class="dbg">除錯模式｜字型測試：🍎🐱🍞✈️🐘🐻　ㄅㄆㄇㄈㄉㄊㄋㄌ｜所有關卡已解鎖</div>' : '';
    show('<div class="home"><h1 class="logo">' + U.esc(D.title || '小小學習樂園') + '</h1><p class="tagline">選一個，開始玩吧！</p>' +
      '<div class="row' + (D.tracks.length > 2 ? ' many' : '') + '">' + cards + '</div>' + dbg +
      '<div class="footer"><button class="chip focusable" data-act="sound">' + soundLabel() + '</button>' +
      '<button class="chip focusable" data-act="voice">' + voiceLabel() + '</button>' +
      '<button class="chip focusable" data-act="zy">' + zyLabel() + '</button>' +
      '<span class="hint">家長：藍色鍵或 P 看報告　v' + D.version + (load().parent ? '　｜家長模式：全部解鎖' : '') + '</span></div></div>', {
      focus: '.track',
      on: {
        track: function (el) { openTrack(el.getAttribute('data-id')); },
        sound: function (el) {
          var m = load(); m.sound = !m.sound; save();
          el.textContent = soundLabel();
          if (m.sound) sfx('ok'); else stopSpeech();
        },
        voice: function (el) { nextVoice(); el.textContent = voiceLabel(); },
        zy: function () {
          var m = load(); m.zy = !zyOn(); save(); home();
          var b = screenEl.querySelector('[data-act="zy"]'); if (b) b.focus();
        }
      }
    });
  }

  function openTrack(tid) {
    var t = findTrack(tid);
    if (t.games.length === 1) levelsScreen(tid, t.games[0], home);
    else gamesScreen(tid);
  }

  function gamesScreen(tid) {
    K.screen = 'games';
    var t = findTrack(tid), cards = '';
    t.games.forEach(function (gid) {
      var g = K.games[gid];
      cards += '<button class="card track focusable" data-act="game" data-id="' + gid + '"' +
        (t.games.length > 2 ? ' style="width:520px;margin:0 24px"' : '') + '><div class="big-icon">' + g.icon +
        '</div><div class="card-title">' + U.esc(g.title) + '</div><div class="card-sub">' + U.esc(g.desc || '') + '</div></button>';
    });
    show('<div class="head"><button class="chip back focusable" data-act="back">↩ 回首頁</button><h2>' + U.esc(t.title) + '</h2></div>' +
      '<div class="home"><div class="row' + (t.games.length > 2 ? ' many' : '') + '" style="margin-top:40px">' + cards + '</div></div>', {
      focus: '.track', back: home,
      on: { back: home, game: function (el) { levelsScreen(tid, el.getAttribute('data-id'), function () { gamesScreen(tid); }); } }
    });
  }

  /* ── 選關（有 stages 的遊戲，上方有階段按鈕，一次只顯示一個階段） ── */
  function stageOf(g, i) {
    var s = 0, k;
    for (k = 0; g.stages && k < g.stages.length; k++) { if (i >= g.stages[k].from) s = k; }
    return s;
  }
  function levelsScreen(tid, gid, backFn, stage) {
    K.screen = 'levels'; stopSpeech();
    var g = K.games[gid], P = prof(tid), cards = '', tabs = '', focusIdx = -1, next = -1, shown = 0;
    if (stage === undefined && nav.gid === gid && nav.tid === tid) stage = nav.stage;
    g.levels.forEach(function (lv, i) { if (next < 0 && unlocked(tid, gid, i) && !P.lv[lvKey(gid, i)]) next = i; });
    if (stage === undefined) stage = stageOf(g, next < 0 ? 0 : next);
    nav = { tid: tid, gid: gid, backFn: backFn, stage: stage };
    g.levels.forEach(function (lv, i) {
      if (stageOf(g, i) !== stage) return;
      var s = P.lv[lvKey(gid, i)] || 0, open = unlocked(tid, gid, i);
      shown++;
      if (focusIdx < 0 && open && s === 0) focusIdx = i;
      cards += '<button class="card lvl focusable' + (open ? '' : ' locked') + '" data-act="level" data-i="' + i + '"' +
        (i === focusIdx ? ' data-focus="1"' : '') + '><div class="lvl-no">' + shown + '</div>' +
        '<div class="lvl-title">' + U.esc(lv.title) + '</div><div class="stars">' + starHtml(s) + '</div>' +
        (open ? '' : '<div class="lock">🔒</div>') + '</button>';
    });
    (g.stages || []).forEach(function (st, k) {
      tabs += '<button class="chip focusable stage-tab' + (k === stage ? ' on' : '') + '" data-act="stage" data-s="' + k + '">' + (k + 1) + '. ' + U.esc(st.name.replace(/^階段.\u3000/, '')) + '</button>';
    });
    show('<div class="head"><button class="chip back focusable" data-act="back">↩ 回上一頁</button><h2>' + g.icon + ' ' + U.esc(g.title) + '</h2></div>' +
      '<div class="stages">' + tabs + '</div><div class="levels dense">' + cards + '</div>', {
      back: backFn,
      focus: focusIdx < 0 ? '.stage-tab.on' : null,
      on: {
        back: backFn,
        stage: function (el) {
          var k = +el.getAttribute('data-s');
          levelsScreen(tid, gid, backFn, k);
          var t = screenEl.querySelector('.stage-tab.on'); if (t) t.focus();
        },
        level: function (el) {
          var i = +el.getAttribute('data-i');
          if (!unlocked(tid, gid, i)) {
            el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
            sfx('no'); say(['先玩前面的關卡喔']);
            return;
          }
          var lv = g.levels[i], done = prof(tid).lv[lvKey(gid, i)] || 0;
          if (lv.intro && g.intro && !done) introScreen(i); else startRound(i);
        }
      }
    });
  }

  /* ── 先認識一下 ── */
  function introScreen(li) {
    K.screen = 'intro';
    var g = K.games[nav.gid], items = g.intro(li), cards = '';
    // 卡片超過 4 張時縮窄，確保一列放得下（不然「開始玩」會被擠出畫面）
    var cw = Math.min(340, Math.floor(1700 / items.length) - 20);
    items.forEach(function (it, i) {
      cards += '<button class="card icard focusable" data-act="card" data-i="' + i + '" style="width:' + cw + 'px;margin:0 10px 24px">' + it.html + '</button>';
    });
    var back = function () { levelsScreen(nav.tid, nav.gid, nav.backFn); };
    show('<div class="intro"><h2>先認識一下！</h2><div class="sub">用方向鍵選一選，聽聽看</div>' +
      '<div class="icards">' + cards + '</div><button class="chip go focusable" data-act="start">開始玩！</button></div>', {
      focus: '.icard', back: back,
      onFocus: function (el) {
        if (el.getAttribute('data-act') === 'card') say(items[+el.getAttribute('data-i')].say);
      },
      on: {
        card: function (el) { say(items[+el.getAttribute('data-i')].say); },
        start: function () { startRound(li); }
      }
    });
  }

  /* ── 遊戲中 ── */
  function startRound(li) {
    var g = K.games[nav.gid];
    nav.stage = stageOf(g, li);
    if (g.play) {   // 不是選擇題的遊戲（例如翻牌）自己畫畫面
      R = { tid: nav.tid, gid: nav.gid, li: li };
      g.play(li, { show: show, say: say, sfx: sfx, later: later, finish: finishRound, exit: exitRound });
      return;
    }
    R = { tid: nav.tid, gid: nav.gid, li: li, qs: g.questions(li, D.roundSize), idx: 0, first: 0, wrong: 0, lock: false };
    showQuestion();
  }
  function dots() {
    var h = '';
    for (var i = 0; i < R.qs.length; i++) h += '<i class="dot' + (i < R.idx ? ' done' : (i === R.idx ? ' now' : '')) + '"></i>';
    return h;
  }
  function exitRound() { stopSpeech(); R = null; levelsScreen(nav.tid, nav.gid, nav.backFn); }

  function showQuestion() {
    K.screen = 'play';
    var q = R.qs[R.idx], n = q.options.length, opts = '', i;
    R.wrong = 0; R.lock = false;
    for (i = 0; i < n; i++) opts += '<button class="opt focusable" data-act="pick" data-i="' + i + '">' + q.options[i].html + '</button>';
    var replay = function () { say(q.say); }, ready = false;
    show('<div class="play"><div class="topbar"><button class="chip l focusable" data-act="exit">↩ 回去</button>' +
      '<div class="dots">' + dots() + '</div><button class="chip r focusable" data-act="replay">🔊 再聽一次</button></div>' +
      '<div class="stagearea' + (q.top ? '' : ' notop') + '"><div class="qtop">' + (q.top || '') + '</div><div class="qtext' + (q.text.length > 18 ? ' long' : '') + '">' + U.esc(q.text) + '</div></div>' +
      '<div class="opts n' + n + (q.layout ? ' ' + q.layout : '') + '">' + opts + '</div></div>', {
      focus: '.opt[data-i="' + Math.floor((n - 1) / 2) + '"]',
      back: exitRound, replay: replay,
      onFocus: function (el) {
        if (!ready || el.getAttribute('data-act') !== 'pick') return;
        var o = q.options[+el.getAttribute('data-i')];
        if (o.say) say([o.say]);
      },
      on: { exit: exitRound, replay: replay, pick: pick }
    });
    ready = true;
    later(replay, 350);
  }

  function record(q, clean) {
    var P = prof(R.tid);
    [].concat(q.skills || []).forEach(function (s) {
      var st = P.stats[s.k] || (P.stats[s.k] = { ok: 0, miss: 0 });
      if (clean) st.ok++; else st.miss++;
    });
    save();
  }

  function pick(btn) {
    if (!R || R.lock || btn.className.indexOf('wrong') >= 0) return;
    var q = R.qs[R.idx], o = q.options[+btn.getAttribute('data-i')];
    if (o.correct) {
      R.lock = true;
      btn.classList.add('right');
      var clean = R.wrong === 0;
      if (clean) R.first++;
      record(q, clean);
      sfx('ok');
      var t0 = Date.now(), fired = false;
      var go = function () {
        if (fired) return; fired = true;
        later(nextQuestion, Math.max(400, 1500 - (Date.now() - t0)));
      };
      say(q.praise || [], go);
      later(go, q.wait || 6000);
    } else {
      R.wrong++;
      btn.classList.add('wrong');
      sfx('no');
      if (R.wrong >= 2) {
        var all = screenEl.querySelectorAll('.opt'), k;
        for (k = 0; k < all.length; k++) { if (q.options[k].correct) all[k].classList.add('hint'); }
        say(['看看這一個喔']);
      } else {
        say(['再試試看']);
      }
    }
  }

  function nextQuestion() {
    R.idx++;
    if (R.idx >= R.qs.length) finishRound(); else showQuestion();
  }

  function finishRound(given) {
    K.screen = 'result';
    var ratio = R.qs ? R.first / R.qs.length : 0, stars = given || (ratio >= 0.85 ? 3 : (ratio >= 0.6 ? 2 : 1));
    var P = prof(R.tid), key = lvKey(R.gid, R.li);
    if ((P.lv[key] || 0) < stars) P.lv[key] = stars;
    save();
    var g = K.games[R.gid], li = R.li, hasNext = li + 1 < g.levels.length;
    var msgs = ['再練習一下，你一定可以！', '做得很好喔！', '太厲害了！全部都會！'];
    var again = function () { startRound(li); };
    var toLevels = function () { R = null; levelsScreen(nav.tid, nav.gid, nav.backFn); };
    var nextLv = function () {
      var lv = g.levels[li + 1];
      if (lv.intro && g.intro && !(prof(nav.tid).lv[lvKey(nav.gid, li + 1)] || 0)) introScreen(li + 1); else startRound(li + 1);
    };
    show('<div class="result"><h2>' + (stars === 3 ? '好棒喔！' : '完成了！') + '</h2>' +
      '<div class="bigstars">' + starHtml(stars) + '</div><div class="sub">' + msgs[stars - 1] + '</div>' +
      '<button class="chip focusable" data-act="again">再玩一次</button>' +
      (hasNext ? '<button class="chip go focusable" data-act="next" data-focus="1">下一關 ▶</button>' : '') +
      '<button class="chip focusable" data-act="levels">選關</button></div>', {
      focus: hasNext ? '[data-act="next"]' : '[data-act="again"]',
      back: toLevels, on: { again: again, next: nextLv, levels: toLevels }
    });
    sfx('win');
    say(['你得到了' + stars + '顆星星！' + msgs[stars - 1]]);
  }

  /* ── 家長報告 ── */
  // 家長模式：所有關卡都開放（星星照常記錄），會記住，直到再按一次關掉
  function parentLabel() { return load().parent ? '🔓 家長模式：開' : '🔒 家長模式：關'; }
  function parentScreen() {
    K.screen = 'parent'; stopSpeech();
    var cols = '';
    D.tracks.forEach(function (t) {
      t.games.forEach(function (gid) {
        var g = K.games[gid], inner = '';
        g.skillGroups().forEach(function (grp) {
          inner += '<div class="grp">' + (grp.title ? '<div class="grp-t">' + U.esc(grp.title) + '</div>' : '');
          grp.items.forEach(function (it) {
            var st = prof(t.id).stats[it.k] || { ok: 0, miss: 0 }, n = st.ok + st.miss;
            var cls = n === 0 ? 'new' : (n >= 3 && st.ok / n >= 0.8 ? 'good' : 'learn');
            inner += '<span class="sk ' + cls + (it.label.length === 1 ? ' one' : '') + '">' + U.esc(it.label) + '</span>';
          });
          inner += '</div>';
        });
        cols += '<section class="pcol"><h3>' + g.icon + ' ' + U.esc(g.title) + '</h3><div class="grp-t">' + t.icon + ' ' + U.esc(t.title) + '</div>' + inner + '</section>';
      });
    });
    show('<div class="parent"><h2>家長學習報告</h2><div class="pcols">' + cols + '</div>' +
      '<div class="legend"><span class="sk good">熟</span>熟練（答過 3 次以上、第一次就答對 80% 以上）' +
      '<span class="sk learn">練</span>練習中<span class="sk new">新</span>還沒玩</div>' +
      '<div class="pfoot"><button class="chip focusable" data-act="back" data-focus="1">↩ 回首頁</button>' +
      '<button class="chip focusable' + (load().parent ? ' on' : '') + '" data-act="pmode">' + parentLabel() + '</button>' +
      '<button class="chip warn focusable" data-act="reset">清除所有進度</button></div></div>', {
      back: home,
      on: {
        back: home,
        pmode: function (el) {
          var m = load(); m.parent = !m.parent; save();
          el.textContent = parentLabel();
          el.classList.toggle('on', !!m.parent);
        },
        reset: function (el) {
          if (el.getAttribute('data-sure')) { resetAll(); home(); }
          else { el.setAttribute('data-sure', '1'); el.textContent = '再按一次確定清除'; }
        }
      }
    });
  }

  /* ═════ 遙控器與滑鼠 ═════ */
  function focusables() {
    var all = screenEl.querySelectorAll('.focusable'), out = [], i;
    for (i = 0; i < all.length; i++) { if (!all[i].disabled && all[i].offsetParent !== null) out.push(all[i]); }
    return out;
  }
  function move(k) {
    var els = focusables(), cur = document.activeElement;
    if (els.indexOf(cur) < 0) { if (els.length) els[0].focus(); return; }
    var r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bs = 1e12;
    els.forEach(function (e) {
      if (e === cur) return;
      var b = e.getBoundingClientRect(), x = b.left + b.width / 2 - cx, y = b.top + b.height / 2 - cy, p, q;
      if (k === 39) { p = x; q = y; } else if (k === 37) { p = -x; q = y; } else if (k === 40) { p = y; q = x; } else { p = -y; q = x; }
      if (p <= 2) return;
      var s = p + Math.abs(q) * 2.2;
      if (s < bs) { bs = s; best = e; }
    });
    if (best) { best.focus(); sfx('tick'); }
  }
  function closestAct(el) {
    while (el && el !== screenEl) {
      if (el.getAttribute && el.getAttribute('data-act')) return el;
      el = el.parentNode;
    }
    return null;
  }

  function bind() {
    document.addEventListener('keydown', function (e) {
      var k = e.keyCode;
      audioCtx(); unlockTTS();
      if (k >= 37 && k <= 40) { e.preventDefault(); move(k); return; }
      if (k === 13) {
        e.preventDefault();
        if (e.repeat) return;
        var el = document.activeElement;
        if (el && el.getAttribute && el.getAttribute('data-act')) el.click();
        return;
      }
      if (k === 8 || k === 27 || k === 461 || k === 10009) {
        if (K.back) { e.preventDefault(); K.back(); }
        return;
      }
      if ((k === 405 || k === 82) && K.replay) { e.preventDefault(); K.replay(); return; }   // 黃色鍵 / R：再聽一次
      if ((k === 406 || k === 80) && K.screen === 'home') { e.preventDefault(); parentScreen(); return; } // 藍色鍵 / P：家長報告
    });
    screenEl.addEventListener('click', function (e) {
      audioCtx(); unlockTTS();
      var el = closestAct(e.target);
      if (!el) return;
      var fn = K.handlers[el.getAttribute('data-act')];
      if (fn) fn(el, e);
    });
    // 魔術遙控器的指標：滑到哪就聚焦到哪
    // 只在指標「真的移動」時才換焦點：畫面重畫後，停在原地的指標不會搶走焦點
    var lx = -1, ly = -1;
    screenEl.addEventListener('mousemove', function (e) {
      if (e.clientX === lx && e.clientY === ly) return;
      lx = e.clientX; ly = e.clientY;
      var el = e.target;
      while (el && el !== screenEl && !(el.classList && el.classList.contains('focusable'))) el = el.parentNode;
      if (el && el !== screenEl && el !== document.activeElement) el.focus();
    });
    screenEl.addEventListener('focusin', function (e) { if (K.onFocus) K.onFocus(e.target); });
    window.addEventListener('resize', fit);
  }

  function fit() {
    var w = window.innerWidth, h = window.innerHeight, s = Math.min(w / 1920, h / 1080);
    var st = document.getElementById('stage');
    st.style.transform = 'scale(' + s + ')';
    st.style.webkitTransform = 'scale(' + s + ')';
    st.style.left = ((w - 1920 * s) / 2) + 'px';
    st.style.top = ((h - 1080 * s) / 2) + 'px';
  }

  K.start = function () {
    Object.keys(K.games).forEach(function (id) { addMixLevels(K.games[id]); });
    screenEl = document.getElementById('screen');
    bind(); fit(); home();
  };
  // 給自動化測試用
  K.test = { state: function () { return R; }, prof: prof, home: home };
})();
