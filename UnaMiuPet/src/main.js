/* 桌面寵物 — 透明寵物窗
 * 拖曳移動角色 / 呼吸漂浮 / 點摸害羞・喜歡 / 右鍵選單 / 邊緣探頭 /
 * 搖旗打氣 / 全息光環星光（只在切表情・出場・打氣時）/ 番茄鐘・喝水・勿擾。
 * Tauri API 全部防呆：瀏覽器預覽開啟不報錯。設定經 localStorage 與面板同步。
 */
(function () {
  'use strict';
  var S = window.PetSettings;
  var params = new URLSearchParams(location.search);
  if (params.has('preview') || params.has('demo')) document.body.classList.add('preview');

  /* 素材未到位 / 預覽時用的示範名冊（正式 roster.js 載入後自動取代） */
  var DEMO = [
    { id: 'ocean-whale', name: '藍鯨', category: 'ocean' },
    { id: 'ocean-jellyfish', name: '水母', category: 'ocean' },
    { id: 'bird-longtailed-tit', name: '長尾山雀', category: 'bird' },
    { id: 'cat-ragdoll', name: '布偶貓', category: 'cat' },
    { id: 'forest-panda', name: '熊貓', category: 'forest' },
    { id: 'festival-ghost', name: '幽靈', category: 'festival' }
  ];
  var ORB = {
    ocean: ['#8fe3ff', '#2b5fd9'], bird: ['#ffffff', '#a8c8ec'], cat: ['#ffe3ef', '#c98bb8'],
    dog: ['#ffe9c9', '#d99a5b'], forest: ['#d8ffd9', '#4d9a6a'], other: ['#fff3c4', '#e0a83e'],
    spirit: ['#e6dcff', '#7a5fd0'], festival: ['#ffd9c9', '#d95f43'], zodiac: ['#d9e6ff', '#4a5fc0']
  };

  function roster() {
    var r = S.rosterList(window.ROSTER);
    return r.length ? r : DEMO;
  }

  var settings = S.loadSettings();
  if (params.has('group')) {           // 預覽截圖用：不寫入設定
    settings.mode = 'group';
    settings.mainId = roster()[0].id;
    settings.groupIds = roster().slice(0, 5).map(function (p) { return p.id; });
    settings.size = Math.max(settings.size, 190);
  }
  var stage = document.getElementById('stage');
  var petsEl = document.getElementById('pets');
  var fxEl = document.getElementById('fx');
  var menuEl = document.getElementById('menu');
  var chipEl = document.getElementById('timer-chip');

  var members = [];          // 目前登場的 pet 物件
  var nodes = new Map();     // id -> {el, pet, expr, pos:{x,y}, bubbleTimer, touchCount}
  var peeking = false, peekRetracted = false, peekPetId = '', peekSide = 'left';
  var mouse = { x: -999, y: -999 };

  /* ---------- Tauri 防呆 ---------- */
  function tauriWindow() {
    try {
      var t = window.__TAURI__;
      if (t && t.window && t.window.getCurrentWindow) return t.window.getCurrentWindow();
      if (t && t.webviewWindow && t.webviewWindow.getCurrentWebviewWindow)
        return t.webviewWindow.getCurrentWebviewWindow();
    } catch (e) { /* 瀏覽器預覽：忽略 */ }
    return null;
  }
  function tauriCall(method, arg) {
    var w = tauriWindow();
    if (!w || typeof w[method] !== 'function') return;
    try { var r = w[method](arg); if (r && r.catch) r.catch(function (err) { warn('[tauri] ' + method + ': ' + err); }); }
    catch (e) { /* 忽略 */ }
  }
  function openPanel() {
    try {
      var t = window.__TAURI__;
      if (t && t.webviewWindow && t.webviewWindow.WebviewWindow) {
        var panel = t.webviewWindow.WebviewWindow.getByLabel
          ? t.webviewWindow.WebviewWindow.getByLabel('panel') : null;
        if (panel && panel.then) { panel.then(function (p) { if (p) { p.show(); p.setFocus(); } }); return; }
        if (panel) { panel.show(); panel.setFocus(); return; }
      }
      if (t && t.core && t.core.invoke) { t.core.invoke('open_panel').catch(function () { }); return; }
    } catch (e) { /* 落到瀏覽器行為 */ }
    window.open('panel.html', 'desktop-pet-panel', 'width=920,height=760');
  }

  /* ---------- 主題 / 尺寸 / 穿透 ---------- */
  function applyChrome() {
    var root = document.documentElement.style;
    root.setProperty('--accent', settings.theme.accent);
    root.setProperty('--accent2', settings.theme.accent2);
    root.setProperty('--accessory', settings.petColor.accessory);
    root.setProperty('--pet-size', settings.size + 'px');
    root.setProperty('--pet-opacity', settings.opacity);
    applyIgnore();
    document.body.classList.toggle('dnd', !!settings.focusDnd);
  }


  /* ---------- 全螢幕自由活動（自動抓螢幕大小；右鍵選單可開關） ---------- */
  var ROAM_KEY = 'pet-roam-v2';   // 換新鍵：舊版自動降級時留下的「關閉」紀錄不再影響預設（預設＝全螢幕）
  var roam = true;
  try { roam = localStorage.getItem(ROAM_KEY) !== '0'; } catch (e) { /* 預設開 */ }
  var hitTimer = null, lastIgnore = null, lastMove = '';
  var DEBUG = true;            // 確認全螢幕正常後，改成 false 即可隱藏成功訊息
  var dbgEl = null, dbgLines = [], dbgBad = false;
  function dbg(msg, bad) {
    if (!bad && !DEBUG) return;
    try {
      if (!dbgEl) {
        dbgEl = document.createElement('pre');
        dbgEl.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;margin:0;padding:8px 10px;' +
          'max-width:480px;white-space:pre-wrap;font:12px/1.5 Consolas,monospace;color:#fff;' +
          'background:rgba(0,0,0,.8);border-radius:8px;pointer-events:none';
        document.body.appendChild(dbgEl);
      }
      if (bad) dbgBad = true;
      dbgLines.push((bad ? '✗ ' : '✓ ') + msg);
      dbgLines = dbgLines.slice(-8);
      dbgEl.textContent = dbgLines.join('\n');
      dbgEl.style.display = '';
      clearTimeout(dbgEl._t);
      if (!dbgBad) dbgEl._t = setTimeout(function () { dbgEl.style.display = 'none'; }, 25000);
    } catch (x) { /* 忽略 */ }
  }
  function warn(e) {
    console.warn('[pet]', e);
    dbg(String((e && e.message) || e).slice(0, 200), true);
  }
  /* 先找 Window 實例的方法，再找 window 模組的同名函式（v2 的螢幕/游標 API 屬於後者） */
  function winFn(name) {
    var w = tauriWindow(), t = window.__TAURI__ || {};
    if (w && typeof w[name] === 'function') return function () { return w[name].apply(w, arguments); };
    if (t.window && typeof t.window[name] === 'function') return t.window[name].bind(t.window);
    return null;
  }
  var placeSeq = 0;
  function dpiNS() { var t = window.__TAURI__ || {}; return t.dpi || t.window || {}; }
  function setIgnore(v) {
    if (v === lastIgnore) return;
    lastIgnore = v;
    tauriCall('setIgnoreCursorEvents', v);
  }
  function applyIgnore() {
    if (settings.clickThrough) { setIgnore(true); return; }
    if (roam && tauriWindow()) return;     // 漫遊模式：由 startHitTest 輪詢決定
    setIgnore(false);
  }
  function inRect(el, x, y) {
    var b = el.getBoundingClientRect();
    return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  }
  /* 視窗鋪滿目前螢幕的工作區（不蓋工作列）；關閉時縮回右下角小視窗 */
  async function placeWindow(full) {
    var w = tauriWindow(), t = window.__TAURI__;
    if (!w) { dbg('找不到 Tauri 視窗（瀏覽器預覽？）', true); return; }
    var seq = ++placeSeq;
    var D = dpiNS(), mon = null, area = null;
    var getCur = winFn('currentMonitor'), getPri = winFn('primaryMonitor');
    if (getCur) { try { mon = await getCur(); } catch (e) { dbg('currentMonitor 失敗：' + e, true); } }
    if (!mon && getPri) { try { mon = await getPri(); } catch (e) { dbg('primaryMonitor 失敗：' + e, true); } }
    if (seq !== placeSeq) return;        // 期間有人切換了模式，放棄這次調整
    if (mon) area = mon.workArea || { position: mon.position, size: mon.size };
    dbg('螢幕資訊：' + (area ? area.size.width + '×' + area.size.height + ' 縮放 ' + (mon.scaleFactor || 1)
      : '取不到，改用 screen.avail ' + screen.availWidth + '×' + screen.availHeight));
    try {
      if (full) {
        if (area) {
          await w.setSize(new D.PhysicalSize(area.size.width, area.size.height));
          await w.setPosition(new D.PhysicalPosition(area.position.x, area.position.y));
        } else {
          await w.setSize(new D.LogicalSize(screen.availWidth, screen.availHeight));
          await w.setPosition(new D.LogicalPosition(screen.availLeft || 0, screen.availTop || 0));
        }
      } else {
        var sf = (mon && mon.scaleFactor) || 1;
        var sw = Math.round(760 * sf), sh = Math.round(540 * sf);
        await w.setSize(new D.PhysicalSize(sw, sh));
        if (area) await w.setPosition(new D.PhysicalPosition(
          area.position.x + area.size.width - sw, area.position.y + area.size.height - sh));
      }
    } catch (e) { dbg('視窗調整失敗（多半是 capabilities 缺權限）：' + e, true); return; }
    await new Promise(function (r) { setTimeout(r, 300); });   // 等 innerWidth/innerHeight 更新
    dbg((full ? '視窗已調整，目前網頁大小 ' : '已縮成小視窗 ') + innerWidth + '×' + innerHeight);
    nodes.forEach(function (n) { haltWalk(n); n.placed = false; });
    render(false);
  }
  /* 視窗是透明全螢幕：滑鼠不在寵物/選單上時讓點擊穿透到桌面 */
  function startHitTest() {
    var w = tauriWindow();
    if (!w) return;
    var getCursor = winFn('cursorPosition');
    if (!getCursor) {
      dbg('找不到 cursorPosition API，無法做滑鼠穿透，已改回小視窗', true);
      setRoam(false, true);
      return;
    }
    var busy = false, fails = 0, okOnce = false;
    hitTimer = setInterval(async function () {
      if (busy) return; busy = true;
      try {
        var r = await Promise.all([getCursor(), w.outerPosition(), w.scaleFactor()]);
        var x = (r[0].x - r[1].x) / r[2], y = (r[0].y - r[1].y) / r[2];
        var over = !!document.querySelector('.pet.dragging') ||
          (!menuEl.hidden && inRect(menuEl, x, y)) || (!chipEl.hidden && inRect(chipEl, x, y));
        if (!over) nodes.forEach(function (n) { if (inRect(n.el, x, y)) over = true; });
        setIgnore(settings.clickThrough ? true : !over);
        if (!okOnce) { okOnce = true; dbg('游標穿透輪詢正常'); }
        fails = 0;
        if (lastIgnore) {   // 穿透時收不到真實 mousemove，補一個讓名牌/探頭縮回照常運作
          var key = Math.round(x) + ',' + Math.round(y);
          if (key !== lastMove) {
            lastMove = key;
            document.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y }));
          }
        }
      } catch (e) {
        fails++;
        if (fails === 1) dbg('游標查詢失敗：' + e, true);
        if (fails === 5) { dbg('連續失敗，已改回小視窗（檢查 capabilities 的 cursor-position / outer-position / scale-factor）', true); setRoam(false, true); }
      } finally { busy = false; }
    }, 60);
  }
  function setRoam(on, auto) {
    roam = on;
    if (!auto) { try { localStorage.setItem(ROAM_KEY, on ? '1' : '0'); } catch (e) { /* 忽略 */ } }
    clearInterval(hitTimer); hitTimer = null; lastIgnore = null;
    placeWindow(on).catch(warn);
    if (on) startHitTest(); else applyIgnore();
  }
  var roamItem = null;
  try {
    var tpl = menuEl.querySelector('[data-act="cheer"]');
    if (tpl) {
      roamItem = tpl.cloneNode(false);
      roamItem.dataset.act = 'roam';
      menuEl.insertBefore(roamItem, menuEl.querySelector('[data-act="hide"]'));
    }
  } catch (e) { warn(e); }
  document.addEventListener('contextmenu', function () {
    if (roamItem) roamItem.textContent = roam ? '縮成小視窗' : '全螢幕自由活動';
  });


  /* ---------- 補丁樣式（寫在這裡，不必另外改 styles.css） ---------- */
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '.pet .orb[hidden]{display:none}' +                               // 圖片正常時不要被玻璃球擋住
      '.pet.peek .bubble{left:50%;transform:translateX(-50%)}' +
      '.pet.peek:not(.peek-right) .bubble{left:calc(100% + 8px);transform:none;white-space:nowrap}' +
      '.pet.peek.peek-right .bubble{left:auto;right:calc(100% + 8px);transform:none;white-space:nowrap}' +
      '.pet.peek .tag{display:none}' +
      '.pet .hands{display:none}' +                                     // 程式畫的小手全部拿掉，只用圖本身
      '.pet .flag{display:none}' +                                      // 程式旗位置對不準每隻的手，全部拿掉
      '.pet.walking .bob{animation:walk-hop .56s ease-in-out infinite}' +
      '@keyframes walk-hop{0%,100%{transform:translateY(0) rotate(calc(var(--tilt,2deg) * -1))}' +
      '50%{transform:translateY(-11px) rotate(var(--tilt,2deg))}}' +
      /* 各種走法：小跑 / 蹦跳 / 搖擺 / 橫走 / 游泳 / 水母脈動 / 拍翅飛 / 飄浮 */
      '.pet.walking[data-walk="trot"] .bob{animation:w-trot .42s ease-in-out infinite}' +
      '.pet.walking[data-walk="hop"] .bob{animation:w-hop .64s ease-in-out infinite}' +
      '.pet.walking[data-walk="waddle"] .bob{animation:w-waddle .7s ease-in-out infinite}' +
      '.pet.walking[data-walk="sidestep"] .bob{animation:w-side .34s ease-in-out infinite}' +
      '.pet.walking[data-walk="swim"] .bob{animation:w-swim 1.8s ease-in-out infinite}' +
      '.pet.walking[data-walk="pulse"] .bob{animation:w-pulse 1.3s ease-in-out infinite}' +
      '.pet.walking[data-walk="flutter"] .bob{animation:w-flutter .34s ease-in-out infinite}' +
      '.pet.walking[data-walk="float"] .bob{animation:w-float 2.1s ease-in-out infinite}' +
      '@keyframes w-trot{0%,100%{transform:translateY(0) rotate(calc(var(--tilt,2deg)*-.6)) scale(1,1)}' +
      '50%{transform:translateY(-7px) rotate(calc(var(--tilt,2deg)*.6)) scale(1.02,.98)}}' +
      '@keyframes w-hop{0%,100%{transform:translateY(0) scale(1.07,.9)}' +
      '45%{transform:translateY(-26px) rotate(var(--tilt,2deg)) scale(.95,1.07)}}' +
      '@keyframes w-waddle{0%,100%{transform:rotate(-7deg) translateY(0)}50%{transform:rotate(7deg) translateY(-3px)}}' +
      '@keyframes w-side{0%,100%{transform:translateX(-5px) rotate(-3deg)}50%{transform:translateX(5px) translateY(-3px) rotate(3deg)}}' +
      '@keyframes w-swim{0%,100%{transform:translateY(0) rotate(calc(var(--tilt,2deg)*-1.2))}' +
      '25%{transform:translateY(-7px) rotate(0)}50%{transform:translateY(0) rotate(calc(var(--tilt,2deg)*1.2))}' +
      '75%{transform:translateY(7px) rotate(0)}}' +
      '@keyframes w-pulse{0%,100%{transform:translateY(0) scale(1.05,.93)}45%{transform:translateY(-17px) scale(.93,1.09)}}' +
      '@keyframes w-flutter{0%,100%{transform:translateY(0) scale(1.03,.97) rotate(calc(var(--tilt,2deg)*-1.5))}' +
      '50%{transform:translateY(-14px) scale(.98,1.03) rotate(calc(var(--tilt,2deg)*1.5))}}' +
      '@keyframes w-float{0%,100%{transform:translateY(0) rotate(calc(var(--tilt,2deg)*-.8))}' +
      '50%{transform:translateY(-10px) rotate(calc(var(--tilt,2deg)*.8))}}';
    document.head.appendChild(st);
  })();

  /* ---------- 自己走來走去（右鍵選單可開關） ---------- */
  var wander = true;
  try { wander = localStorage.getItem('pet-wander') !== '0'; } catch (e) { /* 預設開 */ }
  function walkBounds() { return petBounds(); }
  var WALK_FACES_LEFT = { 'fest08-dragonboat': true, 'ocean08-otter': true };   // walk.webp 原圖朝左的角色
  function startWalkImg(node, dx) {
    var img = node.el.querySelector('img');
    if (!img || node.imgBroken || !node.walkSrc) return;
    img.src = node.walkSrc;
    var faceLeft = !!WALK_FACES_LEFT[node.pet.id];
    img.style.transform = (faceLeft ? dx > 0 : dx < 0) ? 'scaleX(-1)' : '';   // 一般圖朝右；朝左的圖相反
  }
  function endWalkImg(node) {
    var img = node.el.querySelector('img');
    if (!img || node.imgBroken || !node.walkSrc) return;
    img.style.transform = '';
    img.src = S.petImage(node.pet, node.expr || 'normal');
  }
  function haltWalk(node) {            // 停在目前看到的位置（拖曳、探頭、關閉走動時用）
    if (!node || !node.walking) return;
    clearTimeout(node.walkTimer);
    var r = node.el.getBoundingClientRect();
    node.pos.x = r.left; node.pos.y = r.top;
    node.el.style.transition = 'none';
    node.el.style.left = node.pos.x + 'px';
    node.el.style.top = node.pos.y + 'px';
    void node.el.offsetWidth;
    node.el.style.transition = '';
    node.el.classList.remove('walking');
    node.walking = false;
    endWalkImg(node);

  }
  var WALK_BY_CAT = {
    ocean: 'swim', bird: 'flutter', cat: 'trot', dog: 'trot', forest: 'trot',
    spirit: 'float', festival: 'float', zodiac: 'float', other: 'float'
  };
  var WALK_BY_ID = {
    'ocean02-jellyfish': 'pulse', 'ocean14-sea-bunny': 'pulse',
    'ocean17-penguin': 'waddle', 'ocean11-turtle': 'waddle', 'ocean09-seal': 'waddle', 'ocean15-sea-lion': 'waddle',
    'ocean12-crab': 'sidestep', 'ocean13-hermit-crab': 'sidestep',
    'ocean08-otter': 'trot', 'ocean16-seahorse': 'float',
    'forest-rabbit': 'hop', 'forest-lop-rabbit': 'hop', 'spirit-ribbon-rabbit': 'hop', 'fest05-moonrabbit': 'hop', 'fest14-chick': 'hop',
    'forest-panda': 'waddle', 'forest-koala': 'waddle', 'forest-sloth': 'waddle', 'forest-hedgehog': 'waddle', 'forest-capybara': 'waddle',
    'spirit-fire-fox': 'trot', 'spirit-leaf-deer': 'trot', 'spirit-axolotl': 'swim',
    'forest-leopard-cat': 'trot', 'forest-ferret': 'trot', 'forest-alpaca': 'trot',
    'forest-pangolin': 'waddle', 'forest-platypus': 'waddle', 'forest-mole': 'waddle',
    'forest-hamster': 'hop', 'other-slime': 'hop',
    'forest-bat': 'flutter', 'forest-sugar-glider': 'float'
  };
  var WALK_SPEED = {
    trot: [75, 115], hop: [60, 90], waddle: [38, 58], sidestep: [50, 80],
    swim: [35, 60], pulse: [28, 48], flutter: [95, 145], float: [35, 55]
  };
  function walkKind(pet) { return WALK_BY_ID[pet.id] || WALK_BY_CAT[pet.category] || 'trot'; }
  function walkOnce(node) {
    var b = walkBounds();
    var tx = node.pos.x + (Math.random() < .5 ? -1 : 1) * (90 + Math.random() * 300);
    var ty = node.pos.y + (Math.random() - .5) * 260;
    if (Math.random() < .25) {         // 偶爾直接去畫面上的任意一點，用整個螢幕
      tx = b.x0 + Math.random() * (b.x1 - b.x0);
      ty = b.y0 + Math.random() * (b.y1 - b.y0);
    }
    tx = Math.min(Math.max(b.x0, tx), b.x1);
    ty = Math.min(Math.max(b.y0, ty), b.y1);
    var dx = tx - node.pos.x, dy = ty - node.pos.y, dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 50) return;
    var kind = walkKind(node.pet), sp = WALK_SPEED[kind] || [55, 90];
    var dur = Math.min(10, Math.max(1.4, dist / (sp[0] + Math.random() * (sp[1] - sp[0]))));
    node.pos.x = tx; node.pos.y = ty;
    node.el.classList.remove('enter');  // 出場動畫的 CSS 權重較高，會蓋掉走路動作
    node.el.style.setProperty('--tilt', (dx < 0 ? -3 : 3) + 'deg');
    // 鳥：橫向等速、縱向緩進緩出，走出一條弧線像在飛；其他走法兩軸都緩進緩出
    node.el.dataset.walk = kind;
    node.el.style.transition = 'left ' + dur + 's ' + (kind === 'flutter' ? 'linear' : 'ease-in-out') +
      ', top ' + dur + 's ease-in-out';
    node.el.classList.add('walking');
    node.walking = true;
    startWalkImg(node, dx);
    node.el.style.left = tx + 'px';
    node.el.style.top = ty + 'px';
    clearTimeout(node.walkTimer);
    node.walkTimer = setTimeout(function () {
      node.el.style.transition = '';
      node.el.classList.remove('walking');
      node.walking = false;
      endWalkImg(node);
    }, dur * 1000 + 60);
  }
  function wanderTick() {
    if (!wander || settings.focusDnd || peeking || document.hidden || !menuEl.hidden) return;
    var now = Date.now();
    nodes.forEach(function (node) {
      if (node.walking) return;
      var c = node.el.classList;
      if (c.contains('dragging') || c.contains('cheering') || c.contains('peek')) return;
      if (!node.nextWalk) node.nextWalk = now + 4000 + Math.random() * 6000;
      if (now >= node.nextWalk) {
        walkOnce(node);
        node.nextWalk = now + 7000 + Math.random() * 13000;
      }
    });
  }
  setInterval(wanderTick, 1500);
  function setWander(on) {
    wander = on;
    try { localStorage.setItem('pet-wander', on ? '1' : '0'); } catch (e) { /* 忽略 */ }
    if (!on) nodes.forEach(haltWalk);
  }
  /* 主控面板的開關：兩個視窗同源，面板寫入 localStorage，這裡收到 storage 事件就套用 */
  addEventListener('storage', function (e) {
    if (e.key === ROAM_KEY) { var on = e.newValue !== '0'; if (on !== roam) setRoam(on, true); }
    else if (e.key === 'pet-wander') { var w = e.newValue !== '0'; if (w !== wander) setWander(w); }
  });
  var wanderItem = null;
  try {
    var tpl2 = menuEl.querySelector('[data-act="cheer"]');
    if (tpl2) {
      wanderItem = tpl2.cloneNode(false);
      wanderItem.dataset.act = 'wander';
      menuEl.insertBefore(wanderItem, roamItem ? roamItem.nextSibling : menuEl.querySelector('[data-act="hide"]'));
    }
  } catch (e) { warn(e); }
  document.addEventListener('contextmenu', function () {
    if (wanderItem) wanderItem.textContent = wander ? '不要自己走動' : '自己走動';
  });


  /* ---------- 調整大小：滑鼠滾輪（停在寵物上）或右鍵選單「放大／縮小」 ---------- */
  var lastWheel = 0;
  function setPetSize(n) {
    var old = settings.size;
    n = Math.max(90, Math.min(420, Math.round(n)));
    if (n === old) return;
    settings = S.updateSettings({ size: n });     // 會寫入設定，主控面板的大小滑桿也會同步
    var d = settings.size - old;
    if (!d) return;
    applyChrome();
    nodes.forEach(function (node) {
      haltWalk(node);
      if (peeking && node.pet.id === peekPetId) {   // 探頭中：依新大小重算貼邊位置
        node.pos.y -= d / 2;
        peekSlide(node, peekRetracted);
        return;
      }
      node.pos.x -= d / 2; node.pos.y -= d / 2;   // 以寵物中心為基準放大縮小
      clampPos(node);
    });
  }
  document.addEventListener('wheel', function (e) {
    if (!e.target.closest || !e.target.closest('.pet')) return;
    e.preventDefault();
    var now = Date.now();
    if (now - lastWheel < 40) return;
    lastWheel = now;
    setPetSize(settings.size + (e.deltaY < 0 ? 12 : -12));
  }, { passive: false });
  try {
    var tpl3 = menuEl.querySelector('[data-act="cheer"]'), hideBtn = menuEl.querySelector('[data-act="hide"]');
    if (tpl3) {
      [['bigger', '放大'], ['smaller', '縮小']].forEach(function (it) {
        var b = tpl3.cloneNode(false);
        b.dataset.act = it[0]; b.textContent = it[1];
        menuEl.insertBefore(b, hideBtn);
      });
    }
  } catch (e) { warn(e); }

  /* ---------- 魔法特效：全息光環 + 星光粒子（僅切表情/出場/打氣） ---------- */
  function magic(node) {
    if (!node) return;
    node.el.classList.remove('magic'); void node.el.offsetWidth;
    node.el.classList.add('magic');
    setTimeout(function () { node.el.classList.remove('magic'); }, 1200);
    var rect = node.el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    for (var i = 0; i < 16; i++) {
      var sp = document.createElement('span');
      sp.className = 'spark';
      var ang = (i / 16) * Math.PI * 2 + Math.random() * .5;
      var dist = rect.width * (.42 + Math.random() * .4);
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      sp.style.setProperty('--dy', (Math.sin(ang) * dist - rect.height * .18) + 'px');
      sp.style.animationDelay = (Math.random() * .14) + 's';
      fxEl.appendChild(sp);
      (function (el) { setTimeout(function () { el.remove(); }, 1500); })(sp);
    }
  }

  /* ---------- 說話（顏文字台詞；群體預設只有主角說） ---------- */
  function speak(node, text, ms) {
    if (!node || !S.canSpeak(settings, node.pet, members[0] && members[0].id)) return;
    var bubble = node.el.querySelector('.bubble');
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(node.bubbleTimer);
    node.bubbleTimer = setTimeout(function () { bubble.classList.remove('show'); }, ms || 3400);
  }

  function setExpression(node, expr, opts) {
    opts = opts || {};
    if (!node || S.EXPRESSIONS.indexOf(expr) < 0) return;
    var changed = node.expr !== expr;
    node.expr = expr;
    var img = node.el.querySelector('img');
    var peekLock = peeking && node.pet.id === peekPetId && node.peekSrc;   // 探頭中不要被表情圖蓋掉
    if (img && !node.imgBroken && !(node.walking && node.walkSrc) && !peekLock) img.src = S.petImage(node.pet, expr);
    if (changed && opts.magic !== false) magic(node);   // 切表情才放魔法
    if (opts.say !== false && changed) speak(node, S.lineFor(expr));
    clearTimeout(node.exprTimer);
    if (!settings.focusDnd && expr !== 'normal') {
      node.exprTimer = setTimeout(function () { setExpression(node, 'normal', { say: false }); }, 5200);
    }
  }

  /* ---------- 吊牌 ---------- */
  function renderTag(node) {
    var tag = node.el.querySelector('.tag');
    var near = node.nearMouse;
    var info = S.resolveTag(settings, node.pet, near);
    tag.className = 'tag' + (info.mode === 'blank' ? ' blank' : '') +
      (info.mode === 'hologram' ? ' hologram' + (info.visible ? ' show' : '') : '');
    tag.textContent = info.text;
    tag.style.display = info.mode === 'none' ? 'none' : '';
  }

  /* ---------- 建立 / 排版寵物 ---------- */
  function defaultPos(i, total) {
    var w = innerWidth, h = innerHeight, size = settings.size;
    if (total === 1) return { x: Math.max(10, w - size - 46), y: Math.max(10, h - size - 54) };
    var cols = Math.ceil(Math.sqrt(total));
    var col = i % cols, row = Math.floor(i / cols);
    var gapX = Math.min(size * .92, (w - size - 30) / Math.max(1, cols - 1 || 1));
    return { x: 34 + col * gapX, y: Math.max(16, h - size - 44 - row * size * .9) };
  }
  /* 活動範圍：寵物完整留在畫面內，並替上方泡泡、下方名牌留空間；只有「探頭」例外 */
  function petBounds() {
    var s = settings.size;
    var mx = Math.max(16, Math.round((236 - s) / 2));          // 泡泡比小寵物寬，左右多留一點
    var top = Math.min(70, Math.round(innerHeight * .2));       // 上方放對話泡泡
    var bottom = Math.round(s * .09) + 16;                      // 下方放名牌與影子
    return {
      x0: mx, y0: top,
      x1: Math.max(mx, innerWidth - s - mx), y1: Math.max(top, innerHeight - s - bottom)
    };
  }
  function clampPos(node) {
    if (peeking && node.pet && node.pet.id === peekPetId) return;   // 探頭中的角色可以躲在畫面外
    var b = petBounds();
    node.pos.x = Math.min(Math.max(b.x0, node.pos.x), b.x1);
    node.pos.y = Math.min(Math.max(b.y0, node.pos.y), b.y1);
    node.el.style.left = node.pos.x + 'px';
    node.el.style.top = node.pos.y + 'px';
  }
  function createNode(pet, i) {
    var el = document.createElement('div');
    el.className = 'pet enter';
    el.dataset.cat = pet.category || '';
    el.dataset.id = pet.id;
    el.title = pet.name;
    var orb = ORB[pet.category] || ORB.ocean;
    el.innerHTML =
      '<div class="aura"></div><div class="shadow"></div>' +
      '<div class="bob"><img alt="' + pet.name + '" draggable="false">' +
      '<div class="orb" hidden style="--orb-a:' + orb[0] + ';--orb-b:' + orb[1] + '">' +
      String(pet.name || '?').slice(0, 1) + '</div>' +
      '<div class="flag"><span class="pole"></span><span class="cloth"></span></div>' +
      '<div class="hands"><i></i><i></i></div></div>' +
      '<div class="bubble" role="status"></div><div class="tag"></div>';
    var node = {
      el: el, pet: pet, expr: 'normal', pos: defaultPos(i, members.length),
      touchCount: 0, nearMouse: false, imgBroken: false
    };
    var img = el.querySelector('img');
    img.style.filter = S.petFilter(settings.petColor) +
      ' drop-shadow(0 14px 22px rgba(4,10,40,.45))';
    img.onerror = function () {           // 素材未到位 → 玻璃球佔位，不破圖
      node.imgBroken = true; img.hidden = true;
      el.querySelector('.orb').hidden = false;
    };
    img.src = S.petImage(pet, 'normal');
    var ws = S.petImage(pet, 'normal').replace(/normal(\.\w+)/, 'walk$1');
    var probe = new Image();
    probe.onload = function () { node.walkSrc = ws; };   // 檔案存在才啟用
    probe.src = ws;
    var ps = S.petImage(pet, 'normal').replace(/normal(\.\w+)/, 'peek$1');
    var probe2 = new Image();
    probe2.onload = function () {
      node.peekSrc = ps;                                   // 檔案存在才啟用
      try {                                                // 量不透明區域的左右邊界
        var w = probe2.naturalWidth, h = probe2.naturalHeight;
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var g = cv.getContext('2d', { willReadFrequently: true });
        g.drawImage(probe2, 0, 0);
        var d = g.getImageData(0, 0, w, h).data, l = w, r = -1;
        for (var yy = 0; yy < h; yy += 2) for (var xx = 0; xx < w; xx++) {
          if (d[(yy * w + xx) * 4 + 3] > 24) { if (xx < l) l = xx; if (xx > r) r = xx; }
        }
        if (r >= 0) {
          var colFill = function (cx) {        // 那一欄有多高的不透明像素（真正切平的邊會很高）
            var n = 0;
            for (var y2 = 0; y2 < h; y2 += 2) if (d[(y2 * w + cx) * 4 + 3] > 24) n++;
            return n / (h / 2);
          };
          node.peekBox = { l: l / w, r: (r + 1) / w,
            cutL: colFill(Math.min(w - 1, l + 1)), cutR: colFill(Math.max(0, r - 1)) };
        }
      } catch (err) { /* 量不到就用舊算法 */ }
    };
    if (!PEEK_USE_NORMAL[pet.id]) probe2.src = ps;
    bindPet(node);
    return node;
  }

  function render(entrance) {
    members = S.resolveMembers(settings, roster());
    var keep = new Map();
    members.forEach(function (pet, i) {
      var node = nodes.get(pet.id);
      if (!node) { node = createNode(pet, i); petsEl.appendChild(node.el); }
      node.pet = pet;
      keep.set(pet.id, node);
      if (!node.placed) { node.pos = defaultPos(i, members.length); node.placed = true; }
      clampPos(node); renderTag(node);
      if (entrance) {
        node.el.classList.remove('enter'); void node.el.offsetWidth;
        node.el.classList.add('enter');
        setTimeout(function () { magic(node); }, 120 + i * 140);  // 出場魔法
      }
    });
    nodes.forEach(function (node, id) {
      if (!keep.has(id)) { node.el.remove(); nodes.delete(id); }
    });
    nodes = keep;
    if (peeking && !nodes.has(peekPetId)) stopPeek();
  }

  /* ---------- 拖曳移動角色 + 點摸 ---------- */
  function bindPet(node) {
    var drag = null;
    node.el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      haltWalk(node);
      drag = { sx: e.clientX, sy: e.clientY, ox: node.pos.x, oy: node.pos.y, moved: false };
      node.el.setPointerCapture(e.pointerId);
      node.el.classList.add('dragging');
      if (peeking && node.pet.id === peekPetId) stopPeek();
    });
    node.el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { node.pos.x = drag.ox + dx; node.pos.y = drag.oy + dy; clampPos(node); }
    });
    node.el.addEventListener('pointerup', function () {
      node.el.classList.remove('dragging');
      if (drag && !drag.moved) touchPet(node);   // 沒拖動 = 點摸
      drag = null;
    });
    node.el.addEventListener('dblclick', openPanel);
  }
  function touchPet(node) {
    node.touchCount++;
    node.el.classList.remove('squish'); void node.el.offsetWidth;
    node.el.classList.add('squish');
    // 點摸：害羞與喜歡交替，摸多了會滿足
    var expr = node.touchCount % 5 === 0 ? 'satisfied'
      : (node.touchCount % 2 ? 'shy' : 'love');
    setExpression(node, expr);
  }

  /* ---------- 搖旗打氣：主角搖旗、全員跳 ---------- */
  function cheer() {
    var main = members[0] && nodes.get(members[0].id);
    if (!main) return;
    nodes.forEach(function (node) {
      node.el.classList.remove('jumping'); void node.el.offsetWidth;
      node.el.classList.add('jumping');
      setTimeout(function () { node.el.classList.remove('jumping'); }, 2000);
    });
    main.el.classList.add('cheering');
    setTimeout(function () { main.el.classList.remove('cheering'); }, 2900);
    setExpression(main, 'cheer');               // 含魔法特效
    if (settings.groupPersonality === 'all') {
      nodes.forEach(function (node) {
        if (node !== main) setTimeout(function () { setExpression(node, 'happy'); }, 260);
      });
    }
  }

  /* ---------- 邊緣探頭：躲左邊只探頭、小手扒邊、滑鼠靠近縮回 ---------- */
  function startPeek() {
    var main = members[0] && nodes.get(members[0].id);
    if (!main || !settings.peekEnabled) return;
    haltWalk(main);
    peeking = true; peekRetracted = false; peekPetId = main.pet.id;
    peekSide = Math.random() < .5 ? 'left' : 'right';
    document.body.classList.add('peeking');
    main.el.classList.add('peek');
    main.savedPos = { x: main.pos.x, y: main.pos.y };
    main.pos.y = Math.round(innerHeight * .42);
    peekSlide(main, false);
    setExpression(main, 'attention', { say: false });
    if (main.peekSrc) main.el.querySelector('img').src = main.peekSrc;
    speak(main, '(・ω・) 我在這裡偷看你');
  }
  var PEEK_FACES_LEFT = { 'ocean05-ray': true };
  var PEEK_USE_NORMAL ={};   // { 'fest15-lantern': true, 'spirit-lantern': true };   // 探頭不用 peek.webp，直接用完整圖貼邊
  function peekSlide(main, retracted) {
    var size = settings.size;
    var PEEK_HIDE = { ocean: [.3, .8] };                     // 獨立型圖：[探出時藏多少, 縮回時藏多少]
    var ph = PEEK_HIDE[main.pet.category] || [.25, .7];
    var hide = retracted ? ph[1] : ph[0];
    var faceLeft = !!PEEK_FACES_LEFT[main.pet.id];
    var box = main.peekBox, flip;
    if (box) {
      var cutSide = faceLeft ? ''                                   // 例外名單優先：不當成貼邊圖
        : (box.l < .02 && (box.cutL === undefined || box.cutL > .3)) ? 'left'
        : (box.r > .98 && (box.cutR === undefined || box.cutR > .3)) ? 'right' : '';          // 哪一邊是切平的貼邊
      flip = cutSide ? cutSide !== peekSide
        : (faceLeft ? peekSide === 'left' : peekSide === 'right');
      var bl = flip ? 1 - box.r : box.l, br = flip ? 1 - box.l : box.r, span = br - bl;
      var frac = cutSide ? (retracted ? .55 : 0) : hide;                   // 貼邊型探出時不多藏
      var edge = peekSide === 'left' ? bl + frac * span : br - frac * span;
      main.pos.x = peekSide === 'left' ? -size * edge : innerWidth - size * edge;
    } else {                                                               // 還沒量到：用舊算法
      flip = faceLeft ? peekSide === 'left' : peekSide === 'right';
      main.pos.x = peekSide === 'left' ? -size * hide : innerWidth - size * (1 - hide);
    }
    main.el.style.setProperty('--peek-x', Math.round(hide * 100) + '%');
    main.el.classList.toggle('retracted', retracted);
    main.el.classList.toggle('peek-right', peekSide === 'right');
    var img = main.el.querySelector('img');
    if (img) img.style.transform = flip ? 'scaleX(-1)' : '';
    main.el.style.left = main.pos.x + 'px';
    main.el.style.top = main.pos.y + 'px';
  }
  function stopPeek() {
    var main = nodes.get(peekPetId);
    peeking = false; peekRetracted = false;
    document.body.classList.remove('peeking');
    if (main) {
      main.el.classList.remove('peek', 'retracted', 'peek-right');
      var pimg = main.el.querySelector('img');
      if (pimg) pimg.style.transform = '';
      if (main.savedPos) { main.pos = main.savedPos; clampPos(main); }
      setExpression(main, 'happy');
    }
    peekPetId = '';
  }
  document.addEventListener('mousemove', function (e) {
    mouse = { x: e.clientX, y: e.clientY };
    // 全息名牌：靠近才浮現
    nodes.forEach(function (node) {
      var r = node.el.getBoundingClientRect();
      var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      var near = d < settings.size * 1.05;
      if (near !== node.nearMouse) { node.nearMouse = near; renderTag(node); }
    });
    // 探頭：滑鼠靠近左邊 → 縮回；離開 → 再探出來
    if (peeking) {
      var main = nodes.get(peekPetId);
      if (main) {
        var nearX = peekSide === 'left' ? e.clientX < settings.size * .62
          : e.clientX > innerWidth - settings.size * .62;
        var nearEdge = nearX &&
          Math.abs(e.clientY - (main.pos.y + settings.size / 2)) < settings.size * .85;
        if (nearEdge && !peekRetracted) { peekRetracted = true; peekSlide(main, true); }
        else if (!nearEdge && peekRetracted) { peekRetracted = false; peekSlide(main, false); }
      }
    }
  });

  /* ---------- 番茄鐘 / 喝水 / 勿擾 ---------- */
  var pomo = { running: false, phase: 'focus', endsAt: 0, tick: null };
  function chip(text, isBreak) {
    chipEl.hidden = !text;
    chipEl.textContent = text || '';
    chipEl.classList.toggle('break', !!isBreak);
  }
  function startPomodoro() {
    if (pomo.running) { stopPomodoro(); return; }
    pomo.phase = 'focus'; pomo.running = true;
    pomo.endsAt = Date.now() + settings.pomodoro.minutes * 60000;
    var main = members[0] && nodes.get(members[0].id);
    if (main) { setExpression(main, 'thinking', { say: false }); speak(main, '٩(ˊᗜˋ*)و 開始專注，我陪你'); }
    pomo.tick = setInterval(function () {
      var left = Math.max(0, pomo.endsAt - Date.now());
      var mm = String(Math.floor(left / 60000)).padStart(2, '0');
      var ss = String(Math.floor(left % 60000 / 1000)).padStart(2, '0');
      chip((pomo.phase === 'focus' ? '專注 ' : '休息 ') + mm + ':' + ss, pomo.phase === 'break');
      if (left <= 0) {
        var next = S.nextPomodoroPhase(pomo.phase, settings);
        pomo.phase = next.phase;
        pomo.endsAt = Date.now() + next.minutes * 60000;
        var m = members[0] && nodes.get(members[0].id);
        if (m && !settings.focusDnd) {
          setExpression(m, next.phase === 'break' ? 'satisfied' : 'cheer', { say: false });
          speak(m, next.message, 5200);
          if (next.phase === 'break') cheer();
        }
      }
    }, 500);
  }
  function stopPomodoro() {
    pomo.running = false; clearInterval(pomo.tick); chip('');
  }
  var waterTimer = null;
  function armWater() {
    clearInterval(waterTimer);
    if (!settings.water.enabled) return;
    waterTimer = setInterval(function () {
      if (settings.focusDnd) return;
      var main = members[0] && nodes.get(members[0].id);
      if (main) { setExpression(main, 'attention', { say: false }); speak(main, '(・ω・) 喝口水吧，我陪你', 5200); }
    }, settings.water.intervalMin * 60000);
  }

  /* ---------- 右鍵選單 ---------- */
  var CONTEXT_MENU = false;   // false＝不顯示右鍵選單（功能都在面板與系統匣）；想恢復改成 true
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();         // 一律擋掉瀏覽器預設的右鍵選單
    if (!CONTEXT_MENU) return;
    menuEl.hidden = false;
    menuEl.style.left = Math.min(e.clientX, innerWidth - 190) + 'px';
    menuEl.style.top = Math.min(e.clientY, innerHeight - 400) + 'px';
    menuEl.querySelector('[data-act="dnd"]').classList.toggle('on', !!settings.focusDnd);
    menuEl.querySelector('[data-act="pomodoro"]').classList.toggle('on', pomo.running);
    menuEl.querySelector('[data-act="peek"]').textContent = peeking ? '不要躲了' : '邊緣探頭';
  });
  document.addEventListener('pointerdown', function (e) {
    if (!menuEl.hidden && !menuEl.contains(e.target)) menuEl.hidden = true;
  });
  menuEl.addEventListener('click', function (e) {
    var act = e.target.dataset && e.target.dataset.act;
    menuEl.hidden = true;
    if (act === 'panel') openPanel();
    else if (act === 'cheer') cheer();
    else if (act === 'peek') peeking ? stopPeek() : startPeek();
    else if (act === 'random') {
      var p = S.pickRandom(roster(), Math.random, [settings.mainId]);
      if (p) { settings = S.saveSettings(S.setMain(settings, p.id)); render(true); greet(); }
    } else if (act === 'pomodoro') startPomodoro();
    else if (act === 'dnd') {
      settings = S.updateSettings({ focusDnd: !settings.focusDnd });
      applyChrome(); applyDnd();
    } else if (act === 'roam') setRoam(!roam);
    else if (act === 'wander') setWander(!wander);
    else if (act === 'bigger') setPetSize(settings.size + 24);
    else if (act === 'smaller') setPetSize(settings.size - 24);
    else if (act === 'hide') tauriCall('hide');
  });
  function applyDnd() {
    var main = members[0] && nodes.get(members[0].id);
    if (!main) return;
    if (settings.focusDnd) setExpression(main, 'sleepy', { say: false });
    else { setExpression(main, 'happy', { say: false }); speak(main, '(・∀・) 我回來陪你了'); }
  }
  function greet() {
    var main = members[0] && nodes.get(members[0].id);
    if (main) setTimeout(function () { speak(main, S.lineFor('happy')); }, 650);
  }

  /* ---------- 閒置小動作（勿擾時安靜睡） ---------- */
  setInterval(function () {
    if (settings.focusDnd || peeking || document.hidden) return;
    var list = Array.from(nodes.values());
    if (!list.length || Math.random() > .55) return;
    var node = list[Math.floor(Math.random() * list.length)];
    var hour = new Date().getHours();
    var pool = hour >= 23 || hour < 6 ? ['sleepy', 'normal']
      : ['happy', 'thinking', 'satisfied', 'attention', 'normal', 'surprised'];
    setExpression(node, pool[Math.floor(Math.random() * pool.length)],
      { say: Math.random() < .45 });
  }, 26000);

  /* ---------- 節日 / 生日自動登場 ---------- */
  function autoAppearance() {
    var hit = S.decideAutoAppearance(settings, roster(), new Date());
    if (!hit) return;
    settings.lastAutoKey = hit.key;
    settings.mainId = hit.main.id;
    if (hit.type === 'festival' && hit.pets.length > 1) {
      settings.mode = 'group';
      settings.groupIds = hit.pets.map(function (p) { return p.id; });
    } else settings.mode = 'solo';
    settings = S.saveSettings(settings);
    render(true);
    setTimeout(function () {
      var main = members[0] && nodes.get(members[0].id);
      if (main) { setExpression(main, 'cheer', { say: false }); speak(main, hit.message, 6500); cheer(); }
    }, 700);
  }

  /* ---------- 面板一次性指令（打氣/探頭/番茄鐘/重新隨機） ---------- */
  var lastCommandAt = 0;
  addEventListener('storage', function (e) {
    if (e.key !== S.KEY || !e.newValue) return;
    var cmd = null;
    try { cmd = JSON.parse(e.newValue).command; } catch (err) { return; }
    if (!cmd || !cmd.at || cmd.at === lastCommandAt) return;
    lastCommandAt = cmd.at;
    if (cmd.type === 'cheer') cheer();
    else if (cmd.type === 'peek') peeking ? stopPeek() : startPeek();
    else if (cmd.type === 'pomodoro') startPomodoro();
    else if (cmd.type === 'reshuffle') { nodes.forEach(function (n) { n.placed = false; }); render(true); }
  });

  /* ---------- 設定同步（面板改 → 寵物窗即時跟上） ---------- */
  S.onSettingsChanged(function (next) {
    var rosterChanged = next.mainId !== settings.mainId || next.mode !== settings.mode ||
      JSON.stringify(next.groupIds) !== JSON.stringify(settings.groupIds);
    settings = next;
    applyChrome(); armWater();
    nodes.forEach(function (node) {
      var img = node.el.querySelector('img');
      if (img) img.style.filter = S.petFilter(settings.petColor) +
        ' drop-shadow(0 14px 22px rgba(4,10,40,.45))';
      renderTag(node); clampPos(node);
    });
    if (peeking) { var pm = nodes.get(peekPetId); if (pm) peekSlide(pm, peekRetracted); }
    if (rosterChanged) { render(true); greet(); }
    if (settings.focusDnd) applyDnd();
  });
  addEventListener('resize', function () { nodes.forEach(clampPos); });
  /* ---------- 系統匣動作（lib.rs 發出 tray-action 事件） ---------- */
  try {
    var ev = window.__TAURI__ && window.__TAURI__.event;
    if (ev && ev.listen) ev.listen('tray-action', function (e) {
      var a = e.payload;
      var main = members[0] && nodes.get(members[0].id);
      if (a === 'cheer') cheer();
      else if (a === 'focus') {
        settings = S.updateSettings({ focusDnd: !settings.focusDnd });
        applyChrome(); applyDnd();
      } else if (a === 'through') {
        settings = S.updateSettings({ clickThrough: !settings.clickThrough });
        applyChrome();
        if (main) speak(main, settings.clickThrough
          ? '滑鼠穿透已開啟，從系統匣可以關閉' : '滑鼠穿透已關閉', 5000);
      } else if (a === 'shown') render(true);
    });
  } catch (e) { warn(e); }

  /* ---------- 啟動 ---------- */
  if (!S.findPet(roster(), settings.mainId)) settings.mainId = S.defaultMain(roster()).id;
  applyChrome(); armWater(); render(true);
  dbg('啟動：tauri=' + !!tauriWindow() + ' roam=' + roam + ' 網頁大小 ' + innerWidth + '×' + innerHeight);
  if (roam && tauriWindow()) { placeWindow(true).catch(warn); startHitTest(); }
  autoAppearance();
  greet();
  if (params.has('peek')) setTimeout(startPeek, 900);       // 預覽截圖用
  if (params.has('cheer')) setTimeout(cheer, 900);
  if (params.get('expr')) setTimeout(function () {
    var main = members[0] && nodes.get(members[0].id);
    if (main) setExpression(main, params.get('expr'));
  }, 700);
  window.__pet = {
    cheer: cheer, startPeek: startPeek, stopPeek: stopPeek,
    nodes: nodes, settings: function () { return settings; }
  };
})();
