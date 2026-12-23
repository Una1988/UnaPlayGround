/* 桌面寵物 — 主控面板
 * 分類頁籤選角 / 設主角 / 單獨・群體・隨機 / 群體個性 / 吊牌 / 主題色與寵物配色
 * （即時預覽、存方案）/ 今日心情 / 節日・星座生日 / 番茄鐘・喝水・勿擾・大小・
 * 透明度・滑鼠穿透。所有變更寫 localStorage，寵物窗以 storage 事件即時同步。
 * 打氣・探頭・番茄鐘透過 settings 的 command 欄位通知寵物窗（同 key 同步）。
 */
(function () {
  'use strict';
  var S = window.PetSettings;
  var DEMO = [
    { id: 'ocean-whale', name: '藍鯨', category: 'ocean' },
    { id: 'ocean-jellyfish', name: '水母', category: 'ocean' },
    { id: 'ocean-whaleshark', name: '鯨鯊', category: 'ocean' },
    { id: 'ocean-dolphin', name: '海豚', category: 'ocean' },
    { id: 'bird-longtailed-tit', name: '長尾山雀', category: 'bird' },
    { id: 'bird-cockatiel', name: '玄鳳鸚鵡', category: 'bird' },
    { id: 'cat-ragdoll', name: '布偶貓', category: 'cat' },
    { id: 'cat-neva', name: '涅邏貓', category: 'cat' },
    { id: 'dog-husky', name: '哈士奇', category: 'dog' },
    { id: 'dog-corgi', name: '柯基', category: 'dog' },
    { id: 'forest-panda', name: '熊貓', category: 'forest' },
    { id: 'forest-sloth', name: '樹懶', category: 'forest' },
    { id: 'other-cloud', name: '雲', category: 'other' },
    { id: 'other-boba', name: '珍奶', category: 'other' },
    { id: 'spirit-fire-fox', name: '火焰小狐狸', category: 'spirit' },
    { id: 'festival-pumpkin', name: '萬聖南瓜', category: 'festival' },
    { id: 'festival-ghost', name: '幽靈', category: 'festival' },
    { id: 'festival-snowman', name: '聖誕雪人', category: 'festival' },
    { id: 'zodiac-taurus', name: '金牛座維納斯', category: 'zodiac' },
    { id: 'zodiac-leo', name: '獅子座阿波羅', category: 'zodiac' }
  ];
  var ORB = { ocean: ['#8fe3ff', '#2b5fd9'], bird: ['#ffffff', '#a8c8ec'], cat: ['#ffe3ef', '#c98bb8'],
    dog: ['#ffe9c9', '#d99a5b'], forest: ['#d8ffd9', '#4d9a6a'], other: ['#fff3c4', '#e0a83e'],
    spirit: ['#e6dcff', '#7a5fd0'], festival: ['#ffd9c9', '#d95f43'], zodiac: ['#d9e6ff', '#4a5fc0'] };
  function roster() { var r = S.rosterList(window.ROSTER); return r.length ? r : DEMO; }

  var settings = S.loadSettings();
  var activeTab = 'ocean';
  var $ = function (id) { return document.getElementById(id); };

  function commit(next) {
    settings = S.saveSettings(next || settings);
    paint();
  }
  function patch(p) { settings = S.updateSettings(p); paint(); }
  /* 通知寵物窗做一次性動作（打氣/探頭/番茄鐘）：寫入 command，寵物窗 storage 收到後執行 */
  function command(type) {
    var raw = {};
    try { raw = JSON.parse(localStorage.getItem(S.KEY) || '{}'); } catch (e) { raw = {}; }
    raw.command = { type: type, at: Date.now() };
    try { localStorage.setItem(S.KEY, JSON.stringify(raw)); } catch (e) { /* 預覽忽略 */ }
    settings = S.loadSettings();
  }

  function thumbHTML(pet) {
    var orb = ORB[pet.category] || ORB.ocean;
    return '<div class="thumb" style="--orb-a:' + orb[0] + ';--orb-b:' + orb[1] + '">' +
      '<img alt="" src="' + S.petImage(pet, 'normal') + '" ' +
      'style="filter:' + S.petFilter(settings.petColor) + '">' +
      '<span style="display:none">' + String(pet.name || '?').slice(0, 1) + '</span></div>';
  }

  /* 全螢幕／自己走動：不在 settings 裡，直接存 localStorage，寵物窗以 storage 事件即時套用 */
  function readFlag(key) { try { return localStorage.getItem(key) !== '0'; } catch (e) { return true; } }
  function writeFlag(key, on) { try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) { /* 預覽忽略 */ } }

  function paint() {
    var list = roster();
    var main = S.findPet(list, settings.mainId) || list[0];
    document.documentElement.style.setProperty('--accent', settings.theme.accent);
    document.documentElement.style.setProperty('--accent2', settings.theme.accent2);
    document.documentElement.style.setProperty('--bg', settings.theme.bg);
    document.documentElement.style.setProperty('--accessory', settings.petColor.accessory);

    /* Hero */
    var hero = $('hero-pet');
    var orb = ORB[main.category] || ORB.ocean;
    hero.style.setProperty('--orb-a', orb[0]); hero.style.setProperty('--orb-b', orb[1]);
    hero.innerHTML = '<img alt="" src="' + S.petImage(main, 'happy') + '" ' +
      'style="filter:' + S.petFilter(settings.petColor) + '"><span style="display:none">' +
      String(main.name || '?').slice(0, 1) + '</span>';
    $('hero-line').textContent = '主角是「' + main.name + '」・' +
      ({ solo: '單獨陪你', group: '帶著群體一起陪你', random: '隨機群體陪你' })[settings.mode] +
      (settings.focusDnd ? '・專注勿擾中' : '');

    /* 心情 */
    $('moods').innerHTML = S.MOODS.map(function (m) {
      return '<button data-mood="' + m.key + '"' +
        (settings.mood === m.key ? ' class="on"' : '') + '>' + m.label + '</button>';
    }).join('');

    /* 模式 */
    document.querySelectorAll('#mode-seg button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.mode === settings.mode);
    });
    $('mode-hint').textContent =
      settings.mode === 'solo' ? '點一隻設為主角，牠會單獨在桌面陪你。' :
      settings.mode === 'group' ? '主角 + 勾選的成員一起登場。預設只有主角說話、有個性，其他陪襯豐富畫面；也可切全員個性。' :
      '主角帶隊，隨機抽幾隻一起登場；按「重新隨機」換一批。';
    $('group-opts').style.display = settings.mode === 'solo' ? 'none' : '';
    $('group-personality').value = settings.groupPersonality;
    $('random-count').value = settings.randomCount;
    $('random-count-wrap').style.display = settings.mode === 'random' ? '' : 'none';
    $('btn-reshuffle').style.display = settings.mode === 'random' ? '' : 'none';

    /* 分類頁籤 + 選角格 */
    $('tabs').innerHTML = S.CATEGORIES.map(function (c) {
      var n = S.byCategory(list, c.key).length;
      return '<button data-tab="' + c.key + '"' + (activeTab === c.key ? ' class="on"' : '') +
        '>' + c.label + '<small>' + n + '</small></button>';
    }).join('');
    var pets = S.byCategory(list, activeTab);
    $('grid').innerHTML = pets.length ? pets.map(function (pet) {
      var isMain = pet.id === settings.mainId;
      var inGroup = settings.groupIds.indexOf(pet.id) >= 0;
      return '<div class="cell' + (isMain ? ' is-main' : '') +
        (inGroup && settings.mode === 'group' ? ' in-group-cell' : '') + '" data-id="' + pet.id + '">' +
        (isMain ? '<span class="badge">主角</span>' : '') +
        (settings.mode === 'group' && !isMain
          ? '<button class="gbtn' + (inGroup ? ' on' : '') + '" data-act="group" title="' +
            (inGroup ? '移出群體' : '加入群體') + '">' + (inGroup ? '✓' : '＋') + '</button>' : '') +
        thumbHTML(pet) +
        '<div class="name">' + pet.name + '</div></div>';
    }).join('') : '<div class="empty">這個分類還沒有角色</div>';

    /* 吊牌 */
    document.querySelectorAll('#tag-modes button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tag === settings.tagMode);
    });
    if (document.activeElement !== $('custom-name')) $('custom-name').value = settings.customName;

    /* 配色 */
    $('theme-accent').value = settings.theme.accent;
    $('theme-accent2').value = settings.theme.accent2;
    $('pet-accessory').value = settings.petColor.accessory;
    $('pet-hue').value = settings.petColor.hue;
    $('pet-sat').value = settings.petColor.saturation;
    $('hue-val').textContent = settings.petColor.hue + '°';
    $('sat-val').textContent = settings.petColor.saturation + '%';
    $('schemes').innerHTML = settings.petColor.schemes.map(function (sc) {
      return '<button data-scheme="' + sc.name + '">' + sc.name + '</button>';
    }).join('') || '<span class="hint">還沒有存過配色方案</span>';

    /* 陪伴設定 */
    $('size').value = settings.size; $('size-val').textContent = settings.size + 'px';
    $('opacity').value = Math.round(settings.opacity * 100);
    $('opacity-val').textContent = Math.round(settings.opacity * 100) + '%';
    $('click-through').checked = settings.clickThrough;
    $('focus-dnd').checked = settings.focusDnd;
    $('speech').checked = settings.speech;
    $('peek-enabled').checked = settings.peekEnabled;
    $('roam-on').checked = readFlag('pet-roam-v2');
    $('wander-on').checked = readFlag('pet-wander');
    $('pomo-min').value = settings.pomodoro.minutes;
    $('pomo-break').value = settings.pomodoro.breakMinutes;
    $('water-on').checked = settings.water.enabled;
    $('water-min').value = settings.water.intervalMin;

    /* 節日與星座 */
    $('auto-festival').checked = settings.autoFestival;
    $('auto-birthday').checked = settings.autoBirthday;
    if (document.activeElement !== $('birthday')) $('birthday').value = settings.birthday;
    var z = S.zodiacFromBirthday(settings.birthday);
    $('zodiac-label').textContent = z ? z.label + '・' + z.deity : '尚未設定生日';
    var f = S.festivalForDate(new Date());
    $('festival-hint').textContent = f
      ? '今天是' + f.label + '，節日角色會自動登場慶祝。'
      : '節日當天（萬聖・聖誕・中秋・端午・情人・新年・復活・元宵）對應角色會自動登場；生日當天切換你的星座角色慶生。';
  }

  /* 圖片載入失敗 → 顯示玻璃球佔位字（委派，符合 CSP） */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && img.nextElementSibling) {
      img.nextElementSibling.style.display = '';
      img.remove();
    }
  }, true);

  /* ---------- 事件 ---------- */
  $('moods').addEventListener('click', function (e) {
    var key = e.target.dataset && e.target.dataset.mood;
    if (!key) return;
    var pet = S.pickForMood(roster(), key);
    if (!pet) return;
    var next = S.setMain(settings, pet.id);
    next.mood = key; next.mode = 'solo';
    commit(next);
  });
  $('mode-seg').addEventListener('click', function (e) {
    if (e.target.dataset.mode) patch({ mode: e.target.dataset.mode });
  });
  $('group-personality').addEventListener('change', function (e) {
    patch({ groupPersonality: e.target.value });
  });
  $('random-count').addEventListener('change', function (e) {
    patch({ randomCount: Number(e.target.value) });
  });
  $('btn-reshuffle').addEventListener('click', function () { command('reshuffle'); });
  $('tabs').addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab]');
    if (tab) { activeTab = tab.dataset.tab; paint(); }
  });
  $('grid').addEventListener('click', function (e) {
    var cell = e.target.closest('.cell');
    if (!cell) return;
    var id = cell.dataset.id;
    var actEl = e.target.closest('[data-act]');
    var act = actEl && actEl.dataset.act;
    if (act === 'group') commit(S.toggleGroupMember(settings, id));
    else commit(S.setMain(settings, id));       // 點格子或「設主角」都設主角
  });
  $('tag-modes').addEventListener('click', function (e) {
    if (e.target.dataset.tag) patch({ tagMode: e.target.dataset.tag });
  });
  $('custom-name').addEventListener('input', function (e) {
    settings = S.updateSettings({ customName: e.target.value });
  });
  $('theme-accent').addEventListener('input', function (e) {
    settings = S.updateSettings({ theme: { accent: e.target.value } }); paint();
  });
  $('theme-accent2').addEventListener('input', function (e) {
    settings = S.updateSettings({ theme: { accent2: e.target.value } }); paint();
  });
  $('pet-accessory').addEventListener('input', function (e) {
    settings = S.updateSettings({ petColor: { accessory: e.target.value } }); paint();
  });
  $('pet-hue').addEventListener('input', function (e) {
    settings = S.updateSettings({ petColor: { hue: Number(e.target.value) } }); paint();
  });
  $('pet-sat').addEventListener('input', function (e) {
    settings = S.updateSettings({ petColor: { saturation: Number(e.target.value) } }); paint();
  });
  $('btn-save-scheme').addEventListener('click', function () {
    commit(S.saveColorScheme(settings, $('scheme-name').value));
    $('scheme-name').value = '';
  });
  $('schemes').addEventListener('click', function (e) {
    if (e.target.dataset.scheme) commit(S.applyColorScheme(settings, e.target.dataset.scheme));
  });
  $('size').addEventListener('input', function (e) {
    settings = S.updateSettings({ size: Number(e.target.value) }); paint();
  });
  $('opacity').addEventListener('input', function (e) {
    settings = S.updateSettings({ opacity: Number(e.target.value) / 100 }); paint();
  });
  $('click-through').addEventListener('change', function (e) { patch({ clickThrough: e.target.checked }); });
  $('focus-dnd').addEventListener('change', function (e) { patch({ focusDnd: e.target.checked }); });
  $('speech').addEventListener('change', function (e) { patch({ speech: e.target.checked }); });
  $('peek-enabled').addEventListener('change', function (e) { patch({ peekEnabled: e.target.checked }); });
  $('pomo-min').addEventListener('change', function (e) {
    settings = S.updateSettings({ pomodoro: { minutes: Number(e.target.value) } }); paint();
  });
  $('pomo-break').addEventListener('change', function (e) {
    settings = S.updateSettings({ pomodoro: { breakMinutes: Number(e.target.value) } }); paint();
  });
  $('water-on').addEventListener('change', function (e) {
    settings = S.updateSettings({ water: { enabled: e.target.checked } }); paint();
  });
  $('water-min').addEventListener('change', function (e) {
    settings = S.updateSettings({ water: { intervalMin: Number(e.target.value) } }); paint();
  });
  $('roam-on').addEventListener('change', function (e) { writeFlag('pet-roam-v2', e.target.checked); });
  $('wander-on').addEventListener('change', function (e) { writeFlag('pet-wander', e.target.checked); });
  $('auto-festival').addEventListener('change', function (e) { patch({ autoFestival: e.target.checked }); });
  $('auto-birthday').addEventListener('change', function (e) { patch({ autoBirthday: e.target.checked }); });
  $('birthday').addEventListener('change', function (e) {
    var v = e.target.value.trim();
    var m = /^(\d{1,2})[-/](\d{1,2})$/.exec(v);
    var norm = m ? String(m[1]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0') : '';
    var z = S.zodiacFromBirthday(norm);
    patch({ birthday: norm, zodiac: z ? z.key : '' });
  });
  $('btn-cheer').addEventListener('click', function () { command('cheer'); });
  $('btn-peek').addEventListener('click', function () { command('peek'); });
  $('btn-random').addEventListener('click', function () {
    var p = S.pickRandom(roster(), Math.random, [settings.mainId]);
    if (p) commit(S.setMain(settings, p.id));
  });
  $('btn-pomo').addEventListener('click', function () { command('pomodoro'); });

  /* 分頁：選角 / 今日 / 外觀 / 陪伴 */
  function showPage(name) {
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.page === name); });
    document.querySelectorAll('.page').forEach(function (pg) { pg.classList.toggle('on', pg.id === 'page-' + name); });
    try { localStorage.setItem('panel-page', name); } catch (e) { /* 預覽忽略 */ }
  }
  $('nav').addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]');
    if (b) showPage(b.dataset.page);
  });
  try {
    var lastPage = localStorage.getItem('panel-page');
    if (lastPage && $('page-' + lastPage)) showPage(lastPage);
  } catch (e) { /* 預覽忽略 */ }

  /* 寵物窗改設定（右鍵選單等）→ 面板同步 */
  S.onSettingsChanged(function (next) { settings = next; paint(); });

    if (!S.findPet(roster(), settings.mainId)) settings.mainId = S.defaultMain(roster()).id;
  paint();

  /* ---------- 版本與更新通知（只通知，不自動安裝） ---------- */
  var REPO = 'Una1988/UnaPlayGround';         // ← 換成你的 GitHub，例如 meiting/starry-desktop-pet
  var updateUrl = '';
  function newer(a, b) {
    var x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (var i = 0; i < 3; i++) {
      if ((x[i] || 0) > (y[i] || 0)) return true;
      if ((x[i] || 0) < (y[i] || 0)) return false;
    }
    return false;
  }
  async function checkUpdate() {
    var cur = '';
    try { cur = await window.__TAURI__.app.getVersion(); } catch (e) { /* 瀏覽器預覽 */ }
    $('ver-now').textContent = cur ? '目前版本 v' + cur : '目前版本：讀不到';
    if (!cur || REPO.indexOf('/') < 0 || REPO === '帳號/專案') return;
    try {
      var res = await fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=30');
      if (!res.ok) return;
      var list = await res.json();
      var PREFIX = 'miupet-v';
      var rel = list.filter(function (r) {
        return !r.draft && !r.prerelease && String(r.tag_name).indexOf(PREFIX) === 0;
      })[0];
      if (!rel) return;
      var latest = String(rel.tag_name).slice(PREFIX.length);
      if (latest && newer(latest, cur)) {
        updateUrl = rel.html_url || '';
        $('ver-new').hidden = false;
        $('ver-new').textContent = '有新版 v' + latest + '，請到下載頁安裝。';
        $('btn-copy-update').hidden = !updateUrl;
        $('hero-line').textContent = '有新版 v' + latest + ' 可更新（陪伴頁有下載連結）';
      } else {
        $('ver-new').hidden = false;
        $('ver-new').textContent = '已是最新版。';
      }
    } catch (e) { /* 沒網路就安靜略過 */ }
  }
  $('btn-copy-update').addEventListener('click', function () {
    try { navigator.clipboard.writeText(updateUrl); $('btn-copy-update').textContent = '已複製，貼到瀏覽器開啟'; }
    catch (e) { $('ver-new').textContent = updateUrl; }
  });
  checkUpdate();
})();
