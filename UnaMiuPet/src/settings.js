/* 桌面寵物 — 共用設定與純邏輯（寵物窗 / 主控面板 / node 測試共用）
 * 全離線、無外部資源。設定存 localStorage，key 固定 desktop-pet-settings-v1，
 * 兩窗以 storage 事件同步。生日只存本機，永不外送。
 * 素材約定：window.ROSTER = [{id,name,category}]（105 隻），
 * 圖片 assets/pets/<id>/<expr>.webp。
 */
(function (global) {
  'use strict';

  var KEY = 'desktop-pet-settings-v1';

  var EXPRESSIONS = ['normal','happy','cheer','shy','angry','hungry','attention',
    'love','satisfied','sleepy','surprised','thinking'];

  var CATEGORIES = [
    { key: 'ocean',    label: '海洋',   hint: '玻璃水光' },
    { key: 'bird',     label: '鳥類',   hint: '蓬鬆雪團子' },
    { key: 'cat',      label: '貓',     hint: '絨毛優雅' },
    { key: 'dog',      label: '狗',     hint: '絨毛活潑' },
    { key: 'forest',   label: '森林',   hint: '絨毛療癒' },
    { key: 'other',    label: '其他',   hint: '雲・星・珍奶・蘿蔔・史萊姆' },
    { key: 'spirit',   label: '原創精靈', hint: '致敬原創' },
    { key: 'festival', label: '節日',   hint: '每節兩隻' },
    { key: 'zodiac',   label: '星座',   hint: '擬人希臘神話' }
  ];

  /* 心情 → 表情 + 偏好分類（今日心情選寵） */
  var MOODS = [
    { key: 'healing',  label: '想被療癒', expr: 'satisfied', categories: ['ocean','forest','cat'] },
    { key: 'happy',    label: '開開心心', expr: 'happy',     categories: ['dog','bird','other'] },
    { key: 'tired',    label: '有點累',   expr: 'sleepy',    categories: ['forest','cat','ocean'] },
    { key: 'lonely',   label: '想被陪',   expr: 'attention', categories: ['dog','cat','spirit'] },
    { key: 'focus',    label: '要專注',   expr: 'thinking',  categories: ['zodiac','bird','spirit'] },
    { key: 'celebrate',label: '想慶祝',   expr: 'cheer',     categories: ['festival','other','dog'] },
    { key: 'shy',      label: '害羞的一天', expr: 'shy',     categories: ['bird','forest','ocean'] },
    { key: 'hungry',   label: '肚子餓了', expr: 'hungry',    categories: ['other','festival','cat'] }
  ];

  /* 顏文字台詞（依表情） */
  var LINES = {
    normal:    ['(・ω・) 今天也陪你', '(˘ᵕ˘) 慢慢來就好', '(・∀・) 在這裡喔'],
    happy:     ['(≧▽≦) 開心！', '(＾▽＾) 嘿嘿', 'ヽ(・∀・)ﾉ 好耶'],
    cheer:     ['٩(ˊᗜˋ*)و 你可以的！', '(๑•̀ㅂ•́)و✧ 加油加油', 'ヾ(≧▽≦*)o 衝呀'],
    shy:       ['(⁄ ⁄•⁄ω⁄•⁄ ⁄) 欸…被摸到了', '(〃ω〃) 討厭啦', '(*/ω＼*) 好害羞'],
    angry:     ['(｀へ´) 哼！', '(╬◣д◢) 不理你了…三秒', '(¬_¬) ……'],
    hungry:    ['(´；ω；`) 肚子咕咕叫', '(っ˘ڡ˘ς) 想吃東西…', '(・﹃・) 珍奶…'],
    attention: ['(´•ω•̥`) 看我看我', '(つω`｡) 陪我一下嘛', '(・ω・`) 不要不理我'],
    love:      ['(♡˙︶˙♡) 最喜歡你了', '(´∀｀)♡ 心動', '(*˘︶˘*).｡.:*♡'],
    satisfied: ['(˘︶˘) 滿足～', '(´▽`ʃ♡ƪ) 幸福', '(◡‿◡) 這樣就很好'],
    sleepy:    ['(－ω－) zzZ', '(˘ω˘) 想睡一下', '(｡-ω-) 呼…'],
    surprised: ['(⊙_⊙) 欸？！', 'Σ(°Д°;) 哇', '(ﾟДﾟ) 發生什麼事'],
    thinking:  ['(・_・?) 嗯…', '(￣～￣;) 想一想', '(๑•́ ₃ •̀๑) 唔…']
  };

  var DEFAULTS = {
    version: 1,
    mode: 'solo',                 // solo | group | random
    mainId: '',                   // 主角（單獨模式就是牠；群體模式是說話的那隻）
    groupIds: [],                 // 群體成員（含主角）
    randomCount: 5,
    groupPersonality: 'main-only',// main-only（預設）| all
    tagMode: 'hologram',          // none | blank | custom | hologram
    customName: '',
    theme: { accent: '#7fd4ff', accent2: '#b79cff', bg: '#0a1230' },
    petColor: { hue: 0, saturation: 100, accessory: '#ffd98a', schemes: [] },
    size: 180,                    // 寵物顯示尺寸 px
    opacity: 1,
    clickThrough: false,          // 滑鼠穿透
    focusDnd: false,              // 專注勿擾
    speech: true,
    peekEnabled: true,
    pomodoro: { minutes: 25, breakMinutes: 5 },
    water: { enabled: false, intervalMin: 45 },
    mood: '',
    birthday: '',                 // 'MM-DD'，只存本機
    zodiac: '',                   // 由生日推得，也可手選
    autoFestival: true,
    autoBirthday: true,
    lastAutoKey: ''               // 已自動登場過的節日/生日 key，避免重複觸發
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }

  function normalizeSettings(raw) {
    var s = clone(DEFAULTS);
    if (!isObj(raw)) return s;
    Object.keys(DEFAULTS).forEach(function (k) {
      if (raw[k] === undefined) return;
      if (isObj(DEFAULTS[k])) { if (isObj(raw[k])) Object.assign(s[k], raw[k]); }
      else s[k] = raw[k];
    });
    if (['solo','group','random'].indexOf(s.mode) < 0) s.mode = 'solo';
    if (['main-only','all'].indexOf(s.groupPersonality) < 0) s.groupPersonality = 'main-only';
    if (['none','blank','custom','hologram'].indexOf(s.tagMode) < 0) s.tagMode = 'hologram';
    if (!Array.isArray(s.groupIds)) s.groupIds = [];
    s.groupIds = s.groupIds.filter(function (v, i, a) { return typeof v === 'string' && a.indexOf(v) === i; });
    if (!Array.isArray(s.petColor.schemes)) s.petColor.schemes = [];
    s.size = clampNum(s.size, 80, 420, DEFAULTS.size);
    s.opacity = clampNum(s.opacity, 0.25, 1, 1);
    s.randomCount = Math.round(clampNum(s.randomCount, 2, 12, 5));
    s.petColor.hue = Math.round(clampNum(s.petColor.hue, -180, 180, 0));
    s.petColor.saturation = Math.round(clampNum(s.petColor.saturation, 0, 200, 100));
    s.pomodoro.minutes = Math.round(clampNum(s.pomodoro.minutes, 1, 180, 25));
    s.pomodoro.breakMinutes = Math.round(clampNum(s.pomodoro.breakMinutes, 1, 60, 5));
    s.water.intervalMin = Math.round(clampNum(s.water.intervalMin, 5, 240, 45));
    if (s.birthday && !/^\d{2}-\d{2}$/.test(s.birthday)) s.birthday = '';
    return s;
  }
  function clampNum(v, lo, hi, fallback) {
    v = Number(v); if (!isFinite(v)) return fallback;
    return Math.min(hi, Math.max(lo, v));
  }

  /* ---------- localStorage（瀏覽器預覽 / node 下防呆） ---------- */
  function storage() {
    try { return (typeof localStorage !== 'undefined') ? localStorage : null; }
    catch (e) { return null; }
  }
  function loadSettings() {
    var st = storage(); if (!st) return normalizeSettings(null);
    try { return normalizeSettings(JSON.parse(st.getItem(KEY) || 'null')); }
    catch (e) { return normalizeSettings(null); }
  }
  function saveSettings(s) {
    var st = storage(); var norm = normalizeSettings(s);
    if (st) { try { st.setItem(KEY, JSON.stringify(norm)); } catch (e) { /* 忽略 */ } }
    return norm;
  }
  function updateSettings(patch) {
    var s = loadSettings();
    Object.keys(patch || {}).forEach(function (k) {
      if (isObj(patch[k]) && isObj(s[k])) Object.assign(s[k], patch[k]); else s[k] = patch[k];
    });
    return saveSettings(s);
  }
  /* 另一窗改設定 → storage 事件同步；回傳取消函式 */
  function onSettingsChanged(cb) {
    if (typeof window === 'undefined' || !window.addEventListener) return function () {};
    var handler = function (e) {
      if (e.key !== KEY) return;
      try { cb(normalizeSettings(JSON.parse(e.newValue || 'null'))); } catch (err) { cb(loadSettings()); }
    };
    window.addEventListener('storage', handler);
    return function () { window.removeEventListener('storage', handler); };
  }

  /* ---------- Roster 查詢 ---------- */
  /* roster.js 的 category 可能是中文標籤（海洋/鳥類…）或英文 key，統一正規化成 key */
  var CATEGORY_ALIASES = { '海洋':'ocean','鳥類':'bird','貓':'cat','狗':'dog','森林':'forest',
    '其他':'other','原創精靈':'spirit','精靈':'spirit','節日':'festival','星座':'zodiac' };
  function normalizeCategory(c) { return CATEGORY_ALIASES[c] || c || 'other'; }
  function rosterList(roster) {
    if (!Array.isArray(roster)) return [];
    return roster.filter(function (p) { return p && p.id; }).map(function (p) {
      return { id: p.id, name: p.name || p.id, category: normalizeCategory(p.category) };
    });
  }
  function defaultMain(roster) {
    var list = rosterList(roster);
    return findByKeywords(list, ['藍鯨'], 'ocean') || byCategory(list, 'ocean')[0] || list[0] || null;
  }
  function findPet(roster, id) {
    var list = rosterList(roster);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function byCategory(roster, category) {
    return rosterList(roster).filter(function (p) { return p.category === category; });
  }
  function findByKeywords(roster, keywords, category) {
    var list = rosterList(roster);
    for (var k = 0; k < keywords.length; k++) {
      for (var i = 0; i < list.length; i++) {
        if (category && list[i].category !== category) continue;
        if (String(list[i].name || '').indexOf(keywords[k]) >= 0 ||
            String(list[i].id).toLowerCase().indexOf(String(keywords[k]).toLowerCase()) >= 0) return list[i];
      }
    }
    return null;
  }
  function petImage(pet, expr) {
    if (!pet) return '';
    var e = EXPRESSIONS.indexOf(expr) >= 0 ? expr : 'normal';
    return 'assets/pets/' + pet.id + '/' + e + '.webp';
  }

  /* ---------- 選角 / 主角 / 群體 / 隨機 ---------- */
  function pickRandom(roster, rng, excludeIds) {
    var ex = excludeIds || [];
    var pool = rosterList(roster).filter(function (p) { return ex.indexOf(p.id) < 0; });
    if (!pool.length) return null;
    var r = (typeof rng === 'function' ? rng : Math.random)();
    return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))];
  }
  function pickRandomGroup(roster, count, rng, includeId) {
    var list = rosterList(roster); var out = []; var seen = {};
    var main = includeId ? findPet(list, includeId) : null;
    if (main) { out.push(main); seen[main.id] = true; }
    var guard = 0;
    while (out.length < Math.min(count, list.length) && guard++ < 500) {
      var p = pickRandom(list, rng, Object.keys(seen));
      if (!p) break;
      out.push(p); seen[p.id] = true;
    }
    return out;
  }
  /* 依設定算出現在要登場的成員（主角排第一） */
  function resolveMembers(settings, roster, rng) {
    var s = normalizeSettings(settings); var list = rosterList(roster);
    if (!list.length) return [];
    var main = findPet(list, s.mainId) || list[0];
    if (s.mode === 'solo') return [main];
    if (s.mode === 'random') return pickRandomGroup(list, s.randomCount, rng, main.id);
    // group：主角 + 已選成員（去重、過濾不存在的 id）
    var members = [main]; var seen = {}; seen[main.id] = true;
    s.groupIds.forEach(function (id) {
      var p = findPet(list, id);
      if (p && !seen[p.id]) { members.push(p); seen[p.id] = true; }
    });
    return members;
  }
  function setMain(settings, id) {
    var s = normalizeSettings(settings); s.mainId = id;
    if (s.mode === 'group' && s.groupIds.indexOf(id) < 0) s.groupIds.push(id);
    return s;
  }
  function toggleGroupMember(settings, id) {
    var s = normalizeSettings(settings);
    var i = s.groupIds.indexOf(id);
    if (i >= 0) { if (id !== s.mainId) s.groupIds.splice(i, 1); } // 主角不可被移出群體
    else s.groupIds.push(id);
    return s;
  }
  /* 群體個性：預設只有主角說話/有個性，其餘陪襯；可切全員 */
  function canSpeak(settings, pet, mainId) {
    var s = normalizeSettings(settings);
    if (!s.speech || s.focusDnd) return false;
    if (s.mode !== 'group' && s.mode !== 'random') return true;
    if (s.groupPersonality === 'all') return true;
    return !!pet && pet.id === (mainId || s.mainId);
  }

  /* ---------- 今日心情選寵 ---------- */
  function moodByKey(key) {
    for (var i = 0; i < MOODS.length; i++) if (MOODS[i].key === key) return MOODS[i];
    return null;
  }
  function pickForMood(roster, moodKey, rng) {
    var mood = moodByKey(moodKey); var list = rosterList(roster);
    if (!mood || !list.length) return null;
    var pool = list.filter(function (p) { return mood.categories.indexOf(p.category) >= 0; });
    return pickRandom(pool.length ? pool : list, rng) || list[0];
  }

  /* ---------- 節日自動登場 ---------- */
  /* 固定日期 + 農曆節日近似表（2026–2028，離線內建；之後年份只剩固定節日） */
  var FESTIVALS = [
    { key: 'newyear',    label: '新年',   fixed: '01-01', keywords: ['舞獅','紅包'] },
    { key: 'valentine',  label: '情人節', fixed: '02-14', keywords: ['愛心','巧克力'] },
    { key: 'halloween',  label: '萬聖節', fixed: '10-31', keywords: ['南瓜','幽靈'] },
    { key: 'christmas',  label: '聖誕節', fixed: '12-25', keywords: ['雪人','馴鹿'] },
    { key: 'lantern',    label: '元宵節', lunar: { '2026':'03-03','2027':'02-20','2028':'02-09' }, keywords: ['湯圓','燈籠'] },
    { key: 'dragonboat', label: '端午節', lunar: { '2026':'06-19','2027':'06-09','2028':'05-28' }, keywords: ['粽子','龍舟'] },
    { key: 'midautumn',  label: '中秋節', lunar: { '2026':'09-25','2027':'09-15','2028':'10-03' }, keywords: ['月兔','月餅'] },
    { key: 'easter',     label: '復活節', lunar: { '2026':'04-05','2027':'03-28','2028':'04-16' }, keywords: ['彩蛋','小雞'] }
  ];
  function mmdd(date) {
    return String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }
  function festivalForDate(date) {
    var d = date instanceof Date ? date : new Date(date);
    var today = mmdd(d); var year = String(d.getFullYear());
    for (var i = 0; i < FESTIVALS.length; i++) {
      var f = FESTIVALS[i];
      if (f.fixed === today || (f.lunar && f.lunar[year] === today)) return f;
    }
    return null;
  }
  function festivalPets(roster, festival) {
    if (!festival) return [];
    var out = [];
    festival.keywords.forEach(function (kw) {
      var p = findByKeywords(roster, [kw], 'festival') || findByKeywords(roster, [kw]);
      if (p && out.indexOf(p) < 0) out.push(p);
    });
    return out;
  }

  /* ---------- 星座 / 生日（只存本機） ---------- */
  var ZODIAC = [
    { key: 'aries',       label: '牡羊座', from: [3,21],  to: [4,19],  deity: '阿瑞斯' },
    { key: 'taurus',      label: '金牛座', from: [4,20],  to: [5,20],  deity: '維納斯' },
    { key: 'gemini',      label: '雙子座', from: [5,21],  to: [6,21],  deity: '赫密斯' },
    { key: 'cancer',      label: '巨蟹座', from: [6,22],  to: [7,22],  deity: '阿緹蜜絲' },
    { key: 'leo',         label: '獅子座', from: [7,23],  to: [8,22],  deity: '阿波羅' },
    { key: 'virgo',       label: '處女座', from: [8,23],  to: [9,22],  deity: '狄蜜特' },
    { key: 'libra',       label: '天秤座', from: [9,23],  to: [10,23], deity: '維納斯' },
    { key: 'scorpio',     label: '天蠍座', from: [10,24], to: [11,22], deity: '黑帝斯' },
    { key: 'sagittarius', label: '射手座', from: [11,23], to: [12,21], deity: '宙斯' },
    { key: 'capricorn',   label: '摩羯座', from: [12,22], to: [1,19],  deity: '克羅諾斯' },
    { key: 'aquarius',    label: '寶瓶座', from: [1,20],  to: [2,18],  deity: '烏拉諾斯' },
    { key: 'pisces',      label: '雙魚座', from: [2,19],  to: [3,20],  deity: '波賽頓' }
  ];
  function zodiacForDate(month, day) {
    var v = month * 100 + day;
    for (var i = 0; i < ZODIAC.length; i++) {
      var z = ZODIAC[i]; var a = z.from[0] * 100 + z.from[1]; var b = z.to[0] * 100 + z.to[1];
      if (a <= b ? (v >= a && v <= b) : (v >= a || v <= b)) return z;
    }
    return null;
  }
  function zodiacFromBirthday(birthday) {
    var m = /^(\d{2})-(\d{2})$/.exec(birthday || '');
    return m ? zodiacForDate(Number(m[1]), Number(m[2])) : null;
  }
  function zodiacPet(roster, zodiac) {
    if (!zodiac) return null;
    var short = zodiac.label.replace('座', '');
    return findByKeywords(roster, [zodiac.label, short, zodiac.deity, zodiac.key], 'zodiac')
        || findByKeywords(roster, [zodiac.label, short, zodiac.key]);
  }
  function isBirthday(settings, date) {
    var s = normalizeSettings(settings);
    return !!s.birthday && s.birthday === mmdd(date instanceof Date ? date : new Date(date));
  }
  /* 自動登場決策：生日 > 節日；同一個 key 只觸發一次（lastAutoKey 防重複） */
  function decideAutoAppearance(settings, roster, date) {
    var s = normalizeSettings(settings);
    var d = date instanceof Date ? date : new Date(date || Date.now());
    if (s.autoBirthday && isBirthday(s, d)) {
      var z = zodiacFromBirthday(s.birthday) ||
              ZODIAC.filter(function (x) { return x.key === s.zodiac; })[0] || null;
      var pet = zodiacPet(roster, z);
      var key = 'birthday-' + d.getFullYear() + '-' + s.birthday;
      if (pet && s.lastAutoKey !== key) {
        return { type: 'birthday', key: key, pets: [pet], main: pet, zodiac: z,
                 message: '(≧▽≦) 生日快樂！今天由' + (z ? z.label : '星座') + '陪你慶生' };
      }
      return null;
    }
    if (s.autoFestival) {
      var f = festivalForDate(d);
      if (f) {
        var pets = festivalPets(roster, f);
        var fkey = 'festival-' + d.getFullYear() + '-' + f.key;
        if (pets.length && s.lastAutoKey !== fkey) {
          return { type: 'festival', key: fkey, pets: pets, main: pets[0], festival: f,
                   message: 'ヽ(・∀・)ﾉ ' + f.label + '快樂！' };
        }
      }
    }
    return null;
  }

  /* ---------- 吊牌 ---------- */
  /* none 無 / blank 空白牌 / custom 自訂名字 / hologram 靠近才浮現全息名牌 */
  function resolveTag(settings, pet, proximity) {
    var s = normalizeSettings(settings);
    var name = pet ? String(pet.name || pet.id) : '';
    switch (s.tagMode) {
      case 'none':  return { mode: 'none', visible: false, text: '' };
      case 'blank': return { mode: 'blank', visible: true, text: '' };
      case 'custom': return { mode: 'custom', visible: true, text: (s.customName || '').trim() || name };
      case 'hologram':
      default:
        return { mode: 'hologram', visible: !!proximity, text: (s.customName || '').trim() || name };
    }
  }

  /* ---------- 配色 / 台詞 / 番茄鐘 ---------- */
  function petFilter(petColor) {
    var c = petColor || DEFAULTS.petColor;
    return 'hue-rotate(' + (c.hue || 0) + 'deg) saturate(' + ((c.saturation == null ? 100 : c.saturation) / 100) + ')';
  }
  function saveColorScheme(settings, name) {
    var s = normalizeSettings(settings);
    var scheme = { name: (name || '').trim() || ('方案 ' + (s.petColor.schemes.length + 1)),
                   hue: s.petColor.hue, saturation: s.petColor.saturation,
                   accessory: s.petColor.accessory };
    s.petColor.schemes = s.petColor.schemes.filter(function (x) { return x.name !== scheme.name; });
    s.petColor.schemes.push(scheme);
    return s;
  }
  function applyColorScheme(settings, name) {
    var s = normalizeSettings(settings);
    var found = s.petColor.schemes.filter(function (x) { return x.name === name; })[0];
    if (found) { s.petColor.hue = found.hue; s.petColor.saturation = found.saturation; s.petColor.accessory = found.accessory; }
    return s;
  }
  function lineFor(expr, rng) {
    var pool = LINES[expr] || LINES.normal;
    var r = (typeof rng === 'function' ? rng : Math.random)();
    return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))];
  }
  /* 番茄鐘純邏輯：phase focus→break→focus…，回傳下一階段與分鐘 */
  function nextPomodoroPhase(phase, settings) {
    var s = normalizeSettings(settings);
    return phase === 'focus'
      ? { phase: 'break', minutes: s.pomodoro.breakMinutes, message: '(˘︶˘) 休息一下，伸個懶腰' }
      : { phase: 'focus', minutes: s.pomodoro.minutes, message: '٩(ˊᗜˋ*)و 開始專注，我陪你' };
  }

  var api = {
    KEY: KEY, EXPRESSIONS: EXPRESSIONS, CATEGORIES: CATEGORIES, MOODS: MOODS,
    LINES: LINES, DEFAULTS: DEFAULTS, FESTIVALS: FESTIVALS, ZODIAC: ZODIAC,
    normalizeSettings: normalizeSettings, loadSettings: loadSettings,
    saveSettings: saveSettings, updateSettings: updateSettings,
    onSettingsChanged: onSettingsChanged,
    rosterList: rosterList, normalizeCategory: normalizeCategory, defaultMain: defaultMain,
    findPet: findPet, byCategory: byCategory,
    findByKeywords: findByKeywords, petImage: petImage,
    pickRandom: pickRandom, pickRandomGroup: pickRandomGroup,
    resolveMembers: resolveMembers, setMain: setMain, toggleGroupMember: toggleGroupMember,
    canSpeak: canSpeak, moodByKey: moodByKey, pickForMood: pickForMood,
    festivalForDate: festivalForDate, festivalPets: festivalPets,
    zodiacForDate: zodiacForDate, zodiacFromBirthday: zodiacFromBirthday,
    zodiacPet: zodiacPet, isBirthday: isBirthday, decideAutoAppearance: decideAutoAppearance,
    resolveTag: resolveTag, petFilter: petFilter,
    saveColorScheme: saveColorScheme, applyColorScheme: applyColorScheme,
    lineFor: lineFor, nextPomodoroPhase: nextPomodoroPhase, mmdd: mmdd
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PetSettings = api;
})(typeof window !== 'undefined' ? window : globalThis);
