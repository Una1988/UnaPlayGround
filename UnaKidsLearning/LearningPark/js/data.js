/* 小小學習樂園：所有「內容」都在這個檔案。
   要新增關卡、換題目、換字詞，只改這裡就好，不需要動程式。
   注意：新關卡一律加在 levels 的最後面，才不會弄亂已經存下來的星星。 */
window.KLP_DATA = {
  roundSize: 8, // 每一關幾題

  // 兩個年齡軌道（對應兩個孩子）。games 填遊戲 id。
  tracks: [
    { id: 'small', title: '小班 → 中班', icon: '🌱', games: ['colors'] },
    { id: 'big',   title: '大班 → 小一', icon: '🎒', games: ['zhuyin', 'english', 'math'] }
  ],

  /* ───────── 小班：顏色形狀樂園 ───────── */
  colors: {
    palette: [
      { id: 'red',    name: '紅色',   hex: '#E53935' },
      { id: 'yellow', name: '黃色',   hex: '#FDD835' },
      { id: 'blue',   name: '藍色',   hex: '#1E88E5' },
      { id: 'green',  name: '綠色',   hex: '#43A047' },
      { id: 'orange', name: '橘色',   hex: '#FB8C00' },
      { id: 'purple', name: '紫色',   hex: '#8E24AA' },
      { id: 'pink',   name: '粉紅色', hex: '#F48FB1' },
      { id: 'brown',  name: '咖啡色', hex: '#795548' },
      { id: 'black',  name: '黑色',   hex: '#212121' },
      { id: 'white',  name: '白色',   hex: '#FFFFFF' },
      { id: 'gray',   name: '灰色',   hex: '#9E9E9E' }
    ],
    shapes: [
      { id: 'circle',     name: '圓形' },
      { id: 'square',     name: '正方形' },
      { id: 'triangle',   name: '三角形' },
      { id: 'rectangle',  name: '長方形' },
      { id: 'star',       name: '星星' },
      { id: 'heart',      name: '愛心' },
      { id: 'oval',       name: '橢圓形' },
      { id: 'diamond',    name: '菱形' },
      { id: 'hexagon',    name: '六角形' },
      { id: 'semicircle', name: '半圓形' }
    ],
    // mode：
    //   matchColor / matchShape 找一樣的　nameColor / nameShape 聽名稱找　nameBoth 顏色形狀混合　mix 顏色加形狀
    //   count 數一數　countKind 數指定的顏色或形狀　size 最大最小　odd 找不一樣的
    //   pattern 接下來是什麼　blend 顏色變變變（混色）　objColor 東西是什麼顏色　objFind 找出某顏色的東西
    //   challenge 大考驗（從 modes 裡面輪流出題）
    // intro：先認識一下的卡片（第一次玩這關時出現）
    levels: [
      { title: '找一樣的顏色', mode: 'matchColor', colors: ['red', 'yellow', 'blue'], options: 3 },
      { title: '找一樣的形狀', mode: 'matchShape', shapes: ['circle', 'square', 'triangle'], options: 3 },
      { title: '認識紅黃藍', mode: 'nameColor', colors: ['red', 'yellow', 'blue'], options: 3,
        intro: ['color:red', 'color:yellow', 'color:blue'] },
      { title: '認識三種形狀', mode: 'nameShape', shapes: ['circle', 'square', 'triangle'], options: 3,
        intro: ['shape:circle', 'shape:square', 'shape:triangle'] },
      { title: '更多顏色和形狀', mode: 'nameBoth',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
        shapes: ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart'], options: 4,
        intro: ['color:green', 'color:orange', 'color:purple', 'shape:rectangle', 'shape:star', 'shape:heart'] },
      { title: '顏色加形狀', mode: 'mix',
        colors: ['red', 'yellow', 'blue', 'green'], shapes: ['circle', 'square', 'triangle', 'star'], options: 3 },

      // ── 以下是新增的關卡 ──
      { title: '認識更多顏色', mode: 'nameColor',
        colors: ['pink', 'brown', 'black', 'white', 'gray'], options: 4,
        intro: ['color:pink', 'color:brown', 'color:black', 'color:white', 'color:gray'] },
      { title: '認識更多形狀', mode: 'nameShape',
        shapes: ['oval', 'diamond', 'hexagon', 'semicircle'], options: 4,
        intro: ['shape:oval', 'shape:diamond', 'shape:hexagon', 'shape:semicircle'] },
      { title: '數一數', mode: 'count', max: 5,
        colors: ['red', 'yellow', 'blue', 'green', 'orange'],
        shapes: ['circle', 'square', 'triangle', 'star', 'heart'], options: 3 },
      { title: '大和小', mode: 'size',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
        shapes: ['circle', 'square', 'triangle', 'star', 'heart'], options: 3 },
      { title: '東西的顏色', mode: 'objColor',
        colors: ['red', 'yellow', 'green', 'orange', 'purple'], options: 3 },
      { title: '找顏色的東西', mode: 'objFind',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'pink', 'brown'], options: 3 },
      { title: '找不一樣的', mode: 'odd', oddBy: 'either',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
        shapes: ['circle', 'square', 'triangle', 'star', 'heart'], options: 4 },
      { title: '接下來是什麼？', mode: 'pattern',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
        shapes: ['circle', 'square', 'triangle', 'star', 'heart'], options: 3 },
      { title: '顏色變變變', mode: 'blend',
        colors: ['orange', 'green', 'purple', 'pink', 'gray'], options: 3 },
      { title: '數出指定的', mode: 'countKind', max: 4,
        colors: ['red', 'yellow', 'blue', 'green'],
        shapes: ['circle', 'square', 'triangle'], options: 4 },
      { title: '超級大挑戰', mode: 'challenge', max: 5,
        modes: ['nameBoth', 'mix', 'count', 'countKind', 'size', 'odd', 'pattern', 'objColor', 'objFind', 'blend'],
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple', 'pink', 'brown', 'black', 'white', 'gray'],
        shapes: ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart', 'oval', 'diamond', 'hexagon', 'semicircle'],
        options: 4 }
    ]
  },

  /* ───────── 大班：注音小郵差 ───────── */
  zhuyin: {
    // 每個符號對應的錄音檔代號：audio/zy_<代號>.mp3（有放檔案就會播，沒有就略過）
    ids: {
      'ㄅ': 'b', 'ㄆ': 'p', 'ㄇ': 'm', 'ㄈ': 'f', 'ㄉ': 'd', 'ㄊ': 't', 'ㄋ': 'n', 'ㄌ': 'l',
      'ㄍ': 'g', 'ㄎ': 'k', 'ㄏ': 'h', 'ㄐ': 'j', 'ㄑ': 'q', 'ㄒ': 'x',
      'ㄓ': 'zh', 'ㄔ': 'ch', 'ㄕ': 'sh', 'ㄖ': 'r', 'ㄗ': 'z', 'ㄘ': 'c', 'ㄙ': 's',
      'ㄧ': 'yi', 'ㄨ': 'wu', 'ㄩ': 'yu',
      'ㄚ': 'a', 'ㄛ': 'o', 'ㄜ': 'e', 'ㄝ': 'eh', 'ㄞ': 'ai', 'ㄟ': 'ei', 'ㄠ': 'ao', 'ㄡ': 'ou',
      'ㄢ': 'an', 'ㄣ': 'en', 'ㄤ': 'ang', 'ㄥ': 'eng', 'ㄦ': 'er'
    },
    // 符號 → 詞。每個詞的格式：
    //   [詞, 圖示]                       該詞第一個字「開頭」就是這個聲音（例：['爸爸','👨'] 對 ㄅ）
    //   [詞, 圖示, 第幾個字, 該字注音]   聲音在字的「裡面」，不在開頭（例：['國旗','',0,'ㄍㄨㄛ'] 對 ㄛ）
    //                                    第幾個字從 0 算起；注音不用寫聲調，但要寫完整（含介音），
    //                                    程式用它避免同一題出現兩個正解
    // 圖示留空 '' 就不顯示圖片。圖示寫 'art:代號' 會用 js/art.js 內建的插圖。
    // 每個詞都是 2～3 個字。每個符號的第一個詞，會當成「先認識一下」畫面的代表。
    words: {
      'ㄅ': [['爸爸', '👨'], ['杯子', '🍵'], ['包包', '👜'], ['寶寶', '👶'], ['巴士', '🚌'], ['冰淇淋', '🍦'], ['筆記本', '📓']],
      'ㄆ': [['蘋果', '🍎'], ['葡萄', '🍇'], ['泡麵', '🍜'], ['披薩', '🍕'], ['乒乓球', '🏓'], ['螃蟹', '🦀']],
      'ㄇ': [['媽媽', '👩'], ['貓咪', '🐱'], ['麵包', '🍞'], ['蜜蜂', '🐝'], ['帽子', '🎩'], ['麥克風', '🎤'], ['螞蟻', '🐜']],
      'ㄈ': [['飛機', '✈️'], ['飯碗', '🍚'], ['房子', '🏠'], ['飯糰', '🍙'], ['鳳梨', '🍍'], ['帆船', '⛵']],
      'ㄉ': [['蛋糕', '🎂'], ['燈泡', '💡'], ['大象', '🐘'], ['地球', '🌏'], ['電話', '☎️'], ['刀叉', '🍴']],
      'ㄊ': [['太陽', '☀️'], ['兔子', '🐰'], ['糖果', '🍬'], ['桃子', '🍑'], ['湯匙', '🥄'], ['鐵鎚', '🔨']],
      'ㄋ': [['牛奶', '🥛'], ['女孩', '👧'], ['南瓜', '🎃'], ['鬧鐘', '⏰'], ['農場', '🚜'], ['奶瓶', '🍼']],
      'ㄌ': [['老虎', '🐯'], ['籃球', '🏀'], ['梨子', '🍐'], ['蘿蔔', '🥕'], ['喇叭', '📢'], ['蠟筆', '🖍️'], ['蠟燭', '🕯️']],
      'ㄍ': [['狗狗', '🐶'], ['鍋子', '🍲'], ['公雞', '🐓'], ['鋼琴', '🎹'], ['國王', '👑'], ['工人', '👷']],
      'ㄎ': [['咖啡', '☕'], ['褲子', '👖'], ['可樂', '🥤'], ['口罩', '😷'], ['卡車', '🚚'], ['考試', '📝']],
      'ㄏ': [['花朵', '🌸'], ['火車', '🚂'], ['海豚', '🐬'], ['火山', '🌋'], ['火箭', '🚀'], ['漢堡', '🍔'], ['蝴蝶', '🦋']],
      'ㄐ': [['雞蛋', '🥚'], ['橘子', '🍊'], ['剪刀', '✂️'], ['鯨魚', '🐳'], ['戒指', '💍'], ['雞腿', '🍗']],
      'ㄑ': [['汽車', '🚗'], ['氣球', '🎈'], ['鉛筆', '✏️'], ['企鵝', '🐧'], ['青蛙', '🐸'], ['巧克力', '🍫']],
      'ㄒ': [['西瓜', '🍉'], ['熊貓', '🐼'], ['香蕉', '🍌'], ['星星', '⭐'], ['小鳥', '🐦'], ['學校', '🏫']],
      'ㄓ': [['蜘蛛', '🕷️'], ['豬豬', '🐷'], ['紙張', '📄'], ['直升機', '🚁'], ['章魚', '🐙'], ['竹子', '🎋']],
      'ㄔ': [['吃飯', '🍽️'], ['車子', '🚙'], ['尺子', '📏'], ['蟲蟲', '🐛'], ['長頸鹿', '🦒'], ['唱歌', '🎵']],
      'ㄕ': [['獅子', '🦁'], ['書本', '📖'], ['樹木', '🌳'], ['手機', '📱'], ['鯊魚', '🦈'], ['沙發', '🛋️']],
      'ㄖ': [['日出', '🌞'], ['日記', '📔'], ['熱狗', '🌭'], ['日曆', '📅'], ['肉排', '🍖']],
      'ㄗ': [['早餐', '🍳'], ['走路', '🚶'], ['字卡', '🔤'], ['自行車', '🚲'], ['足球', '⚽'], ['坐船', '🚢']],
      'ㄘ': [['草莓', '🍓'], ['彩虹', '🌈'], ['刺蝟', '🦔'], ['草地', '🌱'], ['磁鐵', '🧲']],
      'ㄙ': [['松鼠', '🐿️'], ['鬆餅', '🥞'], ['森林', '🌲'], ['四葉草', '🍀'], ['三角形', '🔺']],
      'ㄧ': [['衣服', '👕'], ['鴨子', '🦆'], ['眼睛', '👀'], ['郵筒', '📮'], ['銀行', '🏦'], ['葉子', '🍃']],
      'ㄨ': [['烏龜', '🐢'], ['屋子', '🏡'], ['玩具', '🎲'], ['微笑', '😊'], ['網路', '🌐']],
      'ㄩ': [['魚缸', '🐟'], ['雨傘', '🌂'], ['月亮', '🌙'], ['雲朵', '☁️'], ['玉米', '🌽'], ['運動', '🏃']],
      'ㄚ': [['阿公', '👴'], ['阿嬤', '👵'], ['阿里山', '🏔️'], ['阿兵哥', '💂'],
             ['爸爸', '👨', 0, 'ㄅㄚ'], ['卡車', '🚚', 0, 'ㄎㄚ'], ['沙發', '🛋️', 0, 'ㄕㄚ'], ['螞蟻', '🐜', 0, 'ㄇㄚ']],
      // 以下韻母的詞，聲音不一定在第一個字的開頭，所以多了兩個欄位（見上方格式說明）
      'ㄛ': [['國旗', 'art:flag', 0, 'ㄍㄨㄛ'], ['果園', 'art:orchard', 0, 'ㄍㄨㄛ'], ['蘑菇', '🍄', 0, 'ㄇㄛ'],
             ['駱駝', '🐪', 0, 'ㄌㄨㄛ'], ['摩天輪', '🎡', 0, 'ㄇㄛ'], ['火車', '🚂', 0, 'ㄏㄨㄛ']],
      'ㄜ': [['天鵝', 'art:swan', 1, 'ㄜ'], ['鱷魚', 'art:croc'], ['荷花', '🌺', 0, 'ㄏㄜ'],
             ['鴿子', '🕊️', 0, 'ㄍㄜ'], ['顏色', '🎨', 1, 'ㄙㄜ'], ['熱狗', '🌭', 0, 'ㄖㄜ']],
      'ㄝ': [['野餐', 'art:picnic', 0, 'ㄧㄝ'], ['鞋子', 'art:shoe', 0, 'ㄒㄧㄝ'], ['葉子', '🍃', 0, 'ㄧㄝ'],
             ['月亮', '🌙', 0, 'ㄩㄝ'], ['蝴蝶', '🦋', 1, 'ㄉㄧㄝ'], ['鐵鎚', '🔨', 0, 'ㄊㄧㄝ'],
             ['螃蟹', '🦀', 1, 'ㄒㄧㄝ'], ['學校', '🏫', 0, 'ㄒㄩㄝ']],
      'ㄞ': [['愛心', '❤️'], ['蓋子', 'art:lid', 0, 'ㄍㄞ'], ['海豚', '🐬', 0, 'ㄏㄞ'],
             ['麥克風', '🎤', 0, 'ㄇㄞ'], ['彩虹', '🌈', 0, 'ㄘㄞ'], ['太陽', '☀️', 0, 'ㄊㄞ']],
      'ㄟ': [['烏龜', 'art:turtle', 1, 'ㄍㄨㄟ'], ['貝殼', 'art:shell', 0, 'ㄅㄟ'], ['飛機', '✈️', 0, 'ㄈㄟ'],
             ['杯子', '🍵', 0, 'ㄅㄟ'], ['雷電', '⚡', 0, 'ㄌㄟ'], ['微笑', '😊', 0, 'ㄨㄟ']],
      'ㄠ': [['奧運', '🏅'], ['凹洞', '🕳️'], ['包包', '👜', 0, 'ㄅㄠ'], ['老虎', '🐯', 0, 'ㄌㄠ'],
             ['草莓', '🍓', 0, 'ㄘㄠ'], ['小鳥', '🐦', 0, 'ㄒㄧㄠ'], ['桃子', '🍑', 0, 'ㄊㄠ']],
      'ㄡ': [['歐洲', '🌍'], ['小狗', 'art:dog', 1, 'ㄍㄡ'], ['郵筒', '📮', 0, 'ㄧㄡ'], ['牛奶', '🥛', 0, 'ㄋㄧㄡ'],
             ['口罩', '😷', 0, 'ㄎㄡ'], ['手機', '📱', 0, 'ㄕㄡ'], ['氣球', '🎈', 1, 'ㄑㄧㄡ'], ['狗狗', '🐶', 0, 'ㄍㄡ']],
      'ㄢ': [['岸邊', '🏝️'], ['黑暗', '🌑', 1, 'ㄢ'], ['安全帽', '⛑️'], ['蛋糕', '🎂', 0, 'ㄉㄢ'],
             ['南瓜', '🎃', 0, 'ㄋㄢ'], ['帆船', '⛵', 0, 'ㄈㄢ'], ['三角形', '🔺', 0, 'ㄙㄢ'],
             ['眼睛', '👀', 0, 'ㄧㄢ'], ['玩具', '🎲', 0, 'ㄨㄢ']],
      'ㄣ': [['早晨', 'art:sunrise', 1, 'ㄔㄣ'], ['大門', 'art:door', 1, 'ㄇㄣ'], ['森林', '🌲', 0, 'ㄙㄣ'],
             ['銀行', '🏦', 0, 'ㄧㄣ'], ['音樂', '🎶', 0, 'ㄧㄣ'], ['筆記本', '📓', 2, 'ㄅㄣ'], ['雲朵', '☁️', 0, 'ㄩㄣ']],
      'ㄤ': [['鋼鐵', 'art:steel', 0, 'ㄍㄤ'], ['芒果', 'art:mango', 0, 'ㄇㄤ'], ['鋼琴', '🎹', 0, 'ㄍㄤ'],
             ['螃蟹', '🦀', 0, 'ㄆㄤ'], ['放大鏡', '🔍', 0, 'ㄈㄤ'], ['農場', '🚜', 1, 'ㄔㄤ'], ['湯匙', '🥄', 0, 'ㄊㄤ']],
      'ㄥ': [['弓箭', 'art:bow', 0, 'ㄍㄨㄥ'], ['松茸', 'art:matsutake', 0, 'ㄙㄨㄥ'], ['燈泡', '💡', 0, 'ㄉㄥ'],
             ['星星', '⭐', 0, 'ㄒㄧㄥ'], ['鳳梨', '🍍', 0, 'ㄈㄥ'], ['冰淇淋', '🍦', 0, 'ㄅㄧㄥ'],
             ['青蛙', '🐸', 0, 'ㄑㄧㄥ'], ['蜜蜂', '🐝', 1, 'ㄈㄥ']],
      'ㄦ': [['耳朵', '👂'], ['兒子', '👦'], ['耳機', '🎧'], ['二月', '🗓️'], ['女兒', '👧', 1, 'ㄦ']]
    },
    // symbols：符號陣列；'ALL' 全部符號；'CONS' 只有聲母（ㄅ～ㄙ）；'VOW' 只有韻母（ㄧ～ㄦ）
    // types：這一關會出的題型（沒寫就是 A、B）
    //   A 看詞選注音　B 看注音選詞　P 只看圖片（不顯示字）選注音　O 找開頭聲音不一樣的
    levels: [
      { title: 'ㄅ ㄆ ㄇ ㄈ',   symbols: ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ'], options: 3, intro: true },
      { title: 'ㄉ ㄊ ㄋ ㄌ',   symbols: ['ㄉ', 'ㄊ', 'ㄋ', 'ㄌ'], options: 3, intro: true },
      { title: 'ㄍ ㄎ ㄏ',      symbols: ['ㄍ', 'ㄎ', 'ㄏ'],       options: 3, intro: true },
      { title: 'ㄐ ㄑ ㄒ',      symbols: ['ㄐ', 'ㄑ', 'ㄒ'],       options: 3, intro: true },
      { title: 'ㄓ ㄔ ㄕ ㄖ',   symbols: ['ㄓ', 'ㄔ', 'ㄕ', 'ㄖ'], options: 3, intro: true },
      { title: 'ㄗ ㄘ ㄙ',      symbols: ['ㄗ', 'ㄘ', 'ㄙ'],       options: 3, intro: true },
      { title: 'ㄧ ㄨ ㄩ',      symbols: ['ㄧ', 'ㄨ', 'ㄩ'],       options: 3, intro: true },
      { title: 'ㄚ ㄛ ㄜ ㄝ',   symbols: ['ㄚ', 'ㄛ', 'ㄜ', 'ㄝ'], options: 3, intro: true },
      { title: 'ㄞ ㄟ ㄠ ㄡ',   symbols: ['ㄞ', 'ㄟ', 'ㄠ', 'ㄡ'], options: 3, intro: true },
      { title: 'ㄢ ㄣ ㄤ ㄥ ㄦ', symbols: ['ㄢ', 'ㄣ', 'ㄤ', 'ㄥ', 'ㄦ'], options: 3, intro: true },
      { title: '注音大複習',     symbols: 'ALL',                    options: 4, intro: false },

      // ── 以下是新增的關卡 ──
      { title: '看圖聽聲音',     symbols: 'ALL',  options: 3, types: ['P'], intro: false },
      { title: '找不一樣的',     symbols: 'ALL',  options: 4, types: ['O'], intro: false },
      { title: '聲母大挑戰',     symbols: 'CONS', options: 4, types: ['A', 'B', 'P', 'O'], intro: false },
      { title: '韻母大挑戰',     symbols: 'VOW',  options: 4, types: ['A', 'P', 'O'], intro: false },
      { title: '注音總挑戰',     symbols: 'ALL',  options: 4, types: ['A', 'B', 'P', 'O'], intro: false }
    ]
  },

  /* ───────── 大班：英文小幫手 ─────────
     words：字母 → 單字。格式 [英文, 圖示, 中文]（圖示可寫 'art:代號'）
     letters：這一關出現的字母（'ALL' 代表全部）
     types：
       L 看圖和單字 → 選開頭字母　　P 只看圖（聽單字）→ 選開頭字母
       W 看字母 → 選開頭是這個字母的圖和單字　V 看字母 → 只看圖選（聽單字）
       O 找開頭字母不一樣的 */
  english: {
    words: {
      A: [['Apple', '🍎', '蘋果'], ['Ant', '🐜', '螞蟻'], ['Airplane', '✈️', '飛機'], ['Alligator', '🐊', '鱷魚']],
      B: [['Ball', '⚽', '球'], ['Banana', '🍌', '香蕉'], ['Bear', '🐻', '熊'], ['Bus', '🚌', '公車'], ['Book', '📖', '書'], ['Bird', '🐦', '小鳥'], ['Bee', '🐝', '蜜蜂']],
      C: [['Cat', '🐱', '貓'], ['Car', '🚗', '汽車'], ['Cake', '🎂', '蛋糕'], ['Cow', '🐄', '牛'], ['Clock', '⏰', '時鐘']],
      D: [['Dog', '🐶', '狗'], ['Duck', '🦆', '鴨子'], ['Door', '🚪', '門'], ['Drum', '🥁', '鼓'], ['Dolphin', '🐬', '海豚']],
      E: [['Egg', '🥚', '蛋'], ['Elephant', '🐘', '大象'], ['Eye', '👁️', '眼睛'], ['Ear', '👂', '耳朵']],
      F: [['Fish', '🐟', '魚'], ['Frog', '🐸', '青蛙'], ['Flower', '🌸', '花'], ['Fire', '🔥', '火']],
      G: [['Grape', '🍇', '葡萄'], ['Goat', '🐐', '山羊'], ['Gift', '🎁', '禮物'], ['Guitar', '🎸', '吉他']],
      H: [['Hat', '🎩', '帽子'], ['House', '🏠', '房子'], ['Horse', '🐴', '馬'], ['Hand', '✋', '手']],
      I: [['Ice cream', '🍦', '冰淇淋'], ['Island', '🏝️', '小島'], ['Insect', '🐛', '昆蟲']],
      J: [['Jeep', '🚙', '吉普車'], ['Juice', '🥤', '果汁'], ['Jet', '🛩️', '噴射機']],
      K: [['Key', '🔑', '鑰匙'], ['King', '👑', '國王'], ['Koala', '🐨', '無尾熊'], ['Kangaroo', '🦘', '袋鼠']],
      L: [['Lion', '🦁', '獅子'], ['Lemon', '🍋', '檸檬'], ['Leaf', '🍃', '葉子'], ['Lamp', '💡', '燈']],
      M: [['Monkey', '🐵', '猴子'], ['Moon', '🌙', '月亮'], ['Milk', '🥛', '牛奶'], ['Mouse', '🐭', '老鼠'], ['Map', '🗺️', '地圖']],
      N: [['Nose', '👃', '鼻子'], ['Nut', '🌰', '堅果'], ['Night', '🌃', '夜晚'], ['Necklace', '📿', '項鍊']],
      O: [['Orange', '🍊', '橘子'], ['Octopus', '🐙', '章魚'], ['Owl', '🦉', '貓頭鷹'], ['Ox', '🐂', '公牛']],
      P: [['Pig', '🐷', '豬'], ['Pizza', '🍕', '披薩'], ['Panda', '🐼', '熊貓'], ['Pen', '🖊️', '筆'], ['Penguin', '🐧', '企鵝'], ['Pear', '🍐', '梨子']],
      Q: [['Queen', '👸', '女王'], ['Question', '❓', '問題']],
      R: [['Rabbit', '🐰', '兔子'], ['Rainbow', '🌈', '彩虹'], ['Rose', '🌹', '玫瑰'], ['Robot', '🤖', '機器人'], ['Ring', '💍', '戒指']],
      S: [['Sun', '☀️', '太陽'], ['Star', '⭐', '星星'], ['Snake', '🐍', '蛇'], ['Strawberry', '🍓', '草莓'], ['Shoe', '👟', '鞋子'], ['Ship', '🚢', '船']],
      T: [['Tiger', '🐯', '老虎'], ['Tree', '🌳', '樹'], ['Train', '🚂', '火車'], ['Turtle', '🐢', '烏龜'], ['Tomato', '🍅', '番茄']],
      U: [['Umbrella', '☂️', '雨傘'], ['Unicorn', '🦄', '獨角獸']],
      V: [['Violin', '🎻', '小提琴'], ['Van', '🚐', '廂型車'], ['Volcano', '🌋', '火山']],
      W: [['Whale', '🐋', '鯨魚'], ['Watermelon', '🍉', '西瓜'], ['Watch', '⌚', '手錶']],
      X: [['Xylophone', 'art:xylophone', '木琴']],
      Y: [['Yam', '🍠', '地瓜'], ['Yacht', '⛵', '帆船'], ['Yellow', '💛', '黃色']],
      Z: [['Zebra', '🦓', '斑馬'], ['Zero', 'art:zero', '零']]
    },
    levels: [
      // ── 基礎：找字母 ──
      { title: 'A B C D',   letters: ['A', 'B', 'C', 'D'], options: 3, types: ['L'], intro: true },
      { title: 'E F G H',   letters: ['E', 'F', 'G', 'H'], options: 3, types: ['L'], intro: true },
      { title: 'I J K L',   letters: ['I', 'J', 'K', 'L'], options: 3, types: ['L'], intro: true },
      { title: 'M N O P',   letters: ['M', 'N', 'O', 'P'], options: 3, types: ['L'], intro: true },
      { title: 'Q R S',     letters: ['Q', 'R', 'S'],      options: 3, types: ['L'], intro: true },
      { title: 'T U V',     letters: ['T', 'U', 'V'],      options: 3, types: ['L'], intro: true },
      { title: 'W X Y Z',   letters: ['W', 'X', 'Y', 'Z'], options: 3, types: ['L'], intro: true },
      { title: '字母大複習', letters: 'ALL', options: 4, types: ['L'], intro: false },
      // ── 進階：找物品 ──
      { title: '找物品 A–H', letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], options: 3, types: ['W'], intro: false },
      { title: '找物品 I–P', letters: ['I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'], options: 3, types: ['W'], intro: false },
      { title: '找物品 Q–Z', letters: ['Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'], options: 3, types: ['W'], intro: false },
      { title: '物品大複習', letters: 'ALL', options: 4, types: ['W'], intro: false },
      // ── 考驗 ──
      { title: '只聽單字找字母', letters: 'ALL', options: 4, types: ['P'], intro: false },
      { title: '只看圖找物品',   letters: 'ALL', options: 4, types: ['V'], intro: false },
      { title: '英文大挑戰',     letters: 'ALL', options: 4, types: ['L', 'W', 'P', 'V', 'O'], intro: false }
    ]
  }
};

// ───────── 第二批：生活用品、節日、生活用詞（接在上面的詞後面）─────────
(function () {
  var W = window.KLP_DATA.zhuyin.words;
  var X = {
    'ㄅ': [['爆米花', '🍿'], ['棒球', '⚾'], ['便當', '🍱']],
    'ㄆ': [['皮鞋', '👞'], ['瓢蟲', '🐞'], ['噴水池', '⛲'], ['撲克牌', '🃏']],
    'ㄇ': [['毛巾', 'art:towel'], ['棉被', '🛏️'], ['馬桶', '🚽'], ['馬戲團', '🎪']],
    'ㄈ': [['肥皂', 'art:soap']],
    'ㄉ': [['電視', '📺'], ['電腦', '💻'], ['地圖', '🗺️'], ['打鼓', '🥁'], ['端午節', '🐉']],
    'ㄊ': [['湯圓', '🍡'], ['圖書館', '📚'], ['跳舞', '💃']],
    'ㄋ': [['女王', '👸'], ['牛排', '🥩']],
    'ㄌ': [['禮物', '🎁'], ['螺絲', '🔩'], ['流星', '🌠'], ['浪花', '🌊']],
    'ㄍ': [['故事書', '📕'], ['公車', '🚍'], ['過年', '🧨'], ['光碟', '💿'], ['鬼臉', '😜']],
    'ㄎ': [['筷子', 'art:chopsticks'], ['課本', '📘'], ['開心', '😄']],
    'ㄏ': [['猴子', '🐵'], ['海邊', '🏖️'], ['汗水', '💦']],
    'ㄐ': [['金魚', '🐠'], ['警察', '👮'], ['救護車', '🚑']],
    'ㄑ': [['錢包', '💰'], ['旗子', '🚩'], ['秋天', '🍂'], ['球鞋', '👟']],
    'ㄒ': [['小提琴', '🎻'], ['消防車', '🚒'], ['雪人', '⛄'], ['新年', '🎊']],
    'ㄓ': [['枕頭', 'art:pillow'], ['照相機', '📷'], ['中秋節', '🌕']],
    'ㄔ': [['春天', '🌷'], ['超市', '🏪'], ['出租車', '🚕'], ['吃藥', '💊']],
    'ㄕ': [['水壺', 'art:bottle'], ['書包', '🎒'], ['聖誕節', '🎄'], ['生日', '🎉'], ['睡覺', '😴'], ['手錶', '⌚']],
    'ㄖ': [['日本', '🗾'], ['熱水', '♨️'], ['染料', '~🎨'], ['入口', '~🚪'], ['乳牛', '🐄']],
    'ㄗ': [['嘴巴', '👄'], ['雜誌', '📰'], ['讚', '👍'], ['左邊', '⬅️'], ['座位', '💺']],
    'ㄘ': [['廁所', '🚻'], ['村莊', '🏘️'], ['草皮', '~🌿'], ['操場', '~🏃'], ['擦玻璃', '~✨'], ['採花蜜', '~🐝']],
    'ㄙ': [['速食', '🍟'], ['鎖頭', '🔒'], ['掃把', 'art:broom'], ['所長', '~👮'], ['賽車', '🏎️'], ['傘', '~☂️']],
    'ㄧ': [['牙刷', 'art:toothbrush'], ['洋裝', '👗'], ['煙火', '🎆'], ['醫院', '🏥'], ['椰子樹', '🌴']],
    'ㄨ': [['萬聖節', '👻'], ['溫度計', '🌡️']],
    'ㄩ': [['魚竿', '🎣'], ['雨衣', '☔'], ['玉山', '🗻']],
    'ㄚ': [['沙灘', '🏖️', 0, 'ㄕㄚ'], ['鴨子', '🦆', 0, 'ㄧㄚ'], ['襪子', '~🧦', 0, 'ㄨㄚ'], ['插花', '~💐', 0, 'ㄔㄚ'], ['花園', '~🌷', 0, 'ㄏㄨㄚ'], ['喇叭', '📢', 1, 'ㄅㄚ'], ['打鼓', '🥁', 0, 'ㄉㄚ'], ['蠟筆', '🖍️', 0, 'ㄌㄚ'], ['大象', '🐘', 0, 'ㄉㄚ'], ['西瓜', '🍉', 1, 'ㄍㄨㄚ']],
    'ㄜ': [['課本', '📘', 0, 'ㄎㄜ'], ['熱水', '♨️', 0, 'ㄖㄜ'], ['喝水', '~🚰', 0, 'ㄏㄜ'], ['可樂', '🥤', 0, 'ㄎㄜ'], ['蛤蠣', '~🐚', 0, 'ㄍㄜ'], ['德行', '~👍', 0, 'ㄉㄜ'], ['車子', '🚙', 0, 'ㄔㄜ'], ['唱歌', '🎵', 1, 'ㄍㄜ'], ['貝殼', 'art:shell', 1, 'ㄎㄜ']],
    'ㄝ': [['雪人', '⛄', 0, 'ㄒㄩㄝ'], ['聖誕節', '🎄', 2, 'ㄐㄧㄝ'], ['中秋節', '🌕', 2, 'ㄐㄧㄝ'],
           ['端午節', '🐉', 2, 'ㄐㄧㄝ'], ['萬聖節', '👻', 2, 'ㄐㄧㄝ']],
    'ㄠ': [['書包', '🎒', 1, 'ㄅㄠ'], ['照相機', '📷', 0, 'ㄓㄠ'], ['超市', '🏪', 0, 'ㄔㄠ']],
    'ㄡ': [['猴子', '🐵', 0, 'ㄏㄡ']],
    'ㄢ': [['電視', '📺', 0, 'ㄉㄧㄢ'], ['電腦', '💻', 0, 'ㄉㄧㄢ'], ['汗水', '💦', 0, 'ㄏㄢ'], ['湯圓', '🍡', 1, 'ㄩㄢ'],
           ['煙火', '🎆', 0, 'ㄧㄢ'], ['萬聖節', '👻', 0, 'ㄨㄢ']],
    'ㄣ': [['枕頭', 'art:pillow', 0, 'ㄓㄣ'], ['新年', '🎊', 0, 'ㄒㄧㄣ'], ['村莊', '🏘️', 0, 'ㄘㄨㄣ'],
           ['春天', '🌷', 0, 'ㄔㄨㄣ'], ['溫度計', '🌡️', 0, 'ㄨㄣ'], ['噴水池', '⛲', 0, 'ㄆㄣ']],
    'ㄤ': [['浪花', '🌊', 0, 'ㄌㄤ'], ['棒球', '⚾', 0, 'ㄅㄤ'], ['洋裝', '👗', 0, 'ㄧㄤ'], ['村莊', '🏘️', 1, 'ㄓㄨㄤ']],
    'ㄥ': [['聖誕節', '🎄', 0, 'ㄕㄥ'], ['生日', '🎉', 0, 'ㄕㄥ'], ['湧泉', '~⛲', 0, 'ㄩㄥ'], ['餅乾', '🍪', 0, 'ㄅㄧㄥ'], ['蘋果', '🍎', 0, 'ㄆㄧㄥ'], ['澎湖', '~🏝️', 0, 'ㄆㄥ'], ['鯨魚', '🐳', 0, 'ㄐㄧㄥ'], ['工人', '👷', 0, 'ㄍㄨㄥ'], ['熊貓', '🐼', 0, 'ㄒㄩㄥ'], ['公車', '🚍', 0, 'ㄍㄨㄥ']]
  };
  Object.keys(X).forEach(function (k) { W[k] = W[k].concat(X[k]); });
})();

// ───────── 階段與進階關卡 ─────────
// stages：from 是這個階段的第一關（從 0 算）。新關卡一律加在最後面，舊星星才不會亂。
(function () {
  var D = window.KLP_DATA;
  D.colors.stages = [{ name: '階段一　認識', from: 0 }, { name: '階段二　動動腦', from: 6 }];
  D.zhuyin.stages = [{ name: '階段一　認識注音', from: 0 }, { name: '階段二　聽音辨位', from: 11 }, { name: '階段三　拼讀高手', from: 21 }];
  D.english.stages = [{ name: '階段一　認識字母', from: 0 }, { name: '階段二　找找看', from: 8 }, { name: '階段三　拼字高手', from: 17 }];

  // 拼讀用的詞：[詞, 注音（每個字用空格分開）, 分類]。詞要在上面的 words 裡有圖示。
  var SP = {
    animal: ['貓咪 ㄇㄠ ㄇㄧ', '小鳥 ㄒㄧㄠˇ ㄋㄧㄠˇ', '大象 ㄉㄚˋ ㄒㄧㄤˋ', '兔子 ㄊㄨˋ ㄗ˙', '老虎 ㄌㄠˇ ㄏㄨˇ', '獅子 ㄕ ㄗ˙',
             '熊貓 ㄒㄩㄥˊ ㄇㄠ', '蜜蜂 ㄇㄧˋ ㄈㄥ', '蝴蝶 ㄏㄨˊ ㄉㄧㄝˊ', '青蛙 ㄑㄧㄥ ㄨㄚ', '企鵝 ㄑㄧˋ ㄜˊ', '松鼠 ㄙㄨㄥ ㄕㄨˇ',
             '鯨魚 ㄐㄧㄥ ㄩˊ', '螃蟹 ㄆㄤˊ ㄒㄧㄝˋ', '猴子 ㄏㄡˊ ㄗ˙', '鴨子 ㄧㄚ ㄗ˙', '公雞 ㄍㄨㄥ ㄐㄧ'],
    food: ['蘋果 ㄆㄧㄥˊ ㄍㄨㄛˇ', '葡萄 ㄆㄨˊ ㄊㄠˊ', '香蕉 ㄒㄧㄤ ㄐㄧㄠ', '西瓜 ㄒㄧ ㄍㄨㄚ', '草莓 ㄘㄠˇ ㄇㄟˊ', '麵包 ㄇㄧㄢˋ ㄅㄠ',
           '蛋糕 ㄉㄢˋ ㄍㄠ', '牛奶 ㄋㄧㄡˊ ㄋㄞˇ', '雞蛋 ㄐㄧ ㄉㄢˋ', '橘子 ㄐㄩˊ ㄗ˙', '糖果 ㄊㄤˊ ㄍㄨㄛˇ', '桃子 ㄊㄠˊ ㄗ˙',
           '南瓜 ㄋㄢˊ ㄍㄨㄚ', '鳳梨 ㄈㄥˋ ㄌㄧˊ', '漢堡 ㄏㄢˋ ㄅㄠˇ', '湯圓 ㄊㄤ ㄩㄢˊ', '冰淇淋 ㄅㄧㄥ ㄑㄧˊ ㄌㄧㄣˊ', '巧克力 ㄑㄧㄠˇ ㄎㄜˋ ㄌㄧˋ'],
    life: ['書包 ㄕㄨ ㄅㄠ', '水壺 ㄕㄨㄟˇ ㄏㄨˊ', '筷子 ㄎㄨㄞˋ ㄗ˙', '毛巾 ㄇㄠˊ ㄐㄧㄣ', '牙刷 ㄧㄚˊ ㄕㄨㄚ', '杯子 ㄅㄟ ㄗ˙',
           '鞋子 ㄒㄧㄝˊ ㄗ˙', '帽子 ㄇㄠˋ ㄗ˙', '衣服 ㄧ ㄈㄨˊ', '雨傘 ㄩˇ ㄙㄢˇ', '電話 ㄉㄧㄢˋ ㄏㄨㄚˋ', '電視 ㄉㄧㄢˋ ㄕˋ',
           '汽車 ㄑㄧˋ ㄔㄜ', '飛機 ㄈㄟ ㄐㄧ', '火車 ㄏㄨㄛˇ ㄔㄜ', '鉛筆 ㄑㄧㄢ ㄅㄧˇ', '剪刀 ㄐㄧㄢˇ ㄉㄠ', '枕頭 ㄓㄣˇ ㄊㄡˊ',
           '鬧鐘 ㄋㄠˋ ㄓㄨㄥ', '太陽 ㄊㄞˋ ㄧㄤˊ', '月亮 ㄩㄝˋ ㄌㄧㄤˋ', '星星 ㄒㄧㄥ ㄒㄧㄥ', '彩虹 ㄘㄞˇ ㄏㄨㄥˊ']
  };
  D.zhuyin.spell = [];
  Object.keys(SP).forEach(function (cat) {
    SP[cat].forEach(function (line) {
      var a = line.split(' ');
      D.zhuyin.spell.push({ word: a[0], zy: a.slice(1), cat: cat });
    });
  });

  // 注音 types 另外還有：FC 缺聲母　FV 缺韻母　T 聲調　S 看注音找圖　R 看圖找注音
  function z(title, types, options, cat) { return { title: title, symbols: 'ALL', options: options, types: types, cat: cat, intro: false }; }
  D.zhuyin.levels.push(
    z('缺了哪個聲母', ['FC'], 3), z('缺了哪個韻母', ['FV'], 3), z('聲調小偵探', ['T'], 4),
    z('補上注音', ['FC', 'FV'], 4), z('階段二挑戰', ['FC', 'FV', 'T', 'O'], 4),
    z('拼拼看：動物', ['S'], 3, 'animal'), z('拼拼看：食物', ['S'], 3, 'food'), z('拼拼看：生活', ['S'], 3, 'life'),
    z('找注音：動物', ['R'], 3, 'animal'), z('找注音：食物', ['R'], 3, 'food'), z('找注音：生活', ['R'], 3, 'life'),
    z('拼讀大考驗', ['S', 'R'], 4), z('注音王挑戰', ['S', 'R', 'FC', 'FV', 'T'], 4)
  );

  // 英文 types 另外還有：C 大小寫配對　E 結尾字母　M 缺母音　N 缺子音　S 看圖選單字　R 看單字找圖
  D.english.spell = ['Cat', 'Dog', 'Pig', 'Bus', 'Cow', 'Bee', 'Fish', 'Frog', 'Duck', 'Cake', 'Ball', 'Bear', 'Bird', 'Book', 'Car',
    'Sun', 'Star', 'Tree', 'Hat', 'Hand', 'Pen', 'Key', 'Map', 'Van', 'Nut', 'Lion', 'Moon', 'Milk', 'Goat', 'Ship', 'Drum', 'Leaf',
    'Lamp', 'King', 'Ring', 'Rose', 'Nose', 'Gift', 'Jeep'];
  function e(title, types, options) { return { title: title, letters: 'ALL', options: options, types: types, intro: false }; }
  D.english.levels.push(
    e('大寫配小寫', ['C'], 4), e('結尾是什麼', ['E'], 3),
    e('缺了哪個母音', ['M'], 3), e('缺了哪個子音', ['N'], 3), e('看圖選單字', ['S'], 3), e('看單字找圖', ['R'], 3),
    e('拼字挑戰', ['M', 'N', 'S'], 4), e('讀字高手', ['S', 'R'], 4), e('超級挑戰', ['M', 'N', 'S', 'R', 'E', 'C'], 4)
  );
})();

// ───────── 第三批：親戚稱呼、行星、動物、植物 ─────────
// 圖示前面有 '~' 的，只當陪襯，不會出「只看圖」的題目。
(function () {
  var W = window.KLP_DATA.zhuyin.words;
  window.KLP_DATA.version = '2.12.0 (2026-12-31)';
  var X = {
    'ㄅ': [['伯伯', '~👨'], ['表哥', '~👦'], ['斑馬', '🦓'], ['蝙蝠', '🦇']],
    'ㄇ': [['妹妹', '~👧'], ['木星', '~art:jupiter'], ['玫瑰', '🌹'], ['蘑菇', '🍄'], ['芒果', '🥭'], ['馬鈴薯', '🥔'], ['貓頭鷹', '🦉']],
    'ㄈ': [['番茄', '🍅'], ['楓葉', '🍁']],
    'ㄉ': [['弟弟', '~👦'], ['袋鼠', '🦘'], ['稻子', '🌾'], ['地瓜', '🍠']],
    'ㄊ': [['堂姊', '~👧'], ['土星', '~art:saturn'], ['天王星', '~art:uranus'], ['天鵝', '🦢']],
    'ㄋ': [['奶奶', '~👵'], ['檸檬', '🍋']],
    'ㄌ': [['辣椒', '🌶️'], ['駱駝', '🐪']],
    'ㄍ': [['哥哥', '~👦'], ['姑姑', '~👩'], ['姑丈', '~👨']],
    'ㄎ': [['孔雀', '🦚']],
    'ㄏ': [['火星', '~art:mars'], ['海王星', '~art:neptune'], ['河馬', '🦛'], ['花生', '🥜'], ['黃瓜', '🥒'], ['花椰菜', '🥦']],
    'ㄐ': [['舅舅', '~👨'], ['姊姊', '~👧'], ['金星', '~art:venus']],
    'ㄑ': [['茄子', '🍆'], ['奇異果', '🥝']],
    'ㄒ': [['向日葵', '🌻'], ['仙人掌', '🌵'], ['犀牛', '🦏'], ['蜥蜴', '🦎']],
    'ㄕ': [['叔叔', '~👨'], ['嬸嬸', '~👩'], ['水星', '~art:mercury']],
    'ㄧ': [['爺爺', '~👴'], ['櫻桃', '🍒'], ['鸚鵡', '🦜']],
    'ㄨ': [['外公', '~👴'], ['外婆', '~👵'], ['無尾熊', '🐨'], ['蚊子', '🦟']],
    'ㄚ': [['阿姨', '~👩'], ['阿伯', '~👨']],
    'ㄛ': [['火星', '~art:mars', 0, 'ㄏㄨㄛ'], ['伯伯', '~👨', 0, 'ㄅㄛ']],
    'ㄝ': [['爺爺', '~👴', 0, 'ㄧㄝ'], ['姊姊', '~👧', 0, 'ㄐㄧㄝ']],
    'ㄟ': [['水星', '~art:mercury', 0, 'ㄕㄨㄟ'], ['妹妹', '~👧', 0, 'ㄇㄟ'], ['玫瑰', '🌹', 0, 'ㄇㄟ']],
    'ㄠ': [['表哥', '~👦', 0, 'ㄅㄧㄠ'], ['貓頭鷹', '🦉', 0, 'ㄇㄠ']],
    'ㄡ': [['舅舅', '~👨', 0, 'ㄐㄧㄡ']]
  };
  Object.keys(X).forEach(function (k) {
    W[k] = W[k].concat(X[k].filter(function (w) { return w[0].length <= 3; }));
  });
  var SP = window.KLP_DATA.zhuyin.spell;
  [['斑馬', 'ㄅㄢ ㄇㄚˇ', 'animal'], ['袋鼠', 'ㄉㄞˋ ㄕㄨˇ', 'animal'], ['河馬', 'ㄏㄜˊ ㄇㄚˇ', 'animal'], ['孔雀', 'ㄎㄨㄥˇ ㄑㄩㄝˋ', 'animal'],
   ['番茄', 'ㄈㄢ ㄑㄧㄝˊ', 'food'], ['檸檬', 'ㄋㄧㄥˊ ㄇㄥˊ', 'food'], ['櫻桃', 'ㄧㄥ ㄊㄠˊ', 'food'], ['茄子', 'ㄑㄧㄝˊ ㄗ˙', 'food']
  ].forEach(function (a) { SP.push({ word: a[0], zy: a[1].split(' '), cat: a[2] }); });
})();

/* ───────── 數字小商店 ─────────
   op：add 加、sub 減、mul 乘、mix 混合（從 ops 抽）　view：obj 物品、num 算式　fill：填空格
   max：一位數關卡的最大和／被減數　kind：teen 進位退位、tens 整十、two1 兩位與一位、two2 兩位與兩位
   carry：false 不進退位、true 一定要進退位　tables：乘法用哪幾個數 */
(function () {
  function L(title, o) { o.title = title; o.options = o.options || 3; o.intro = false; return o; }
  window.KLP_DATA.math = {
    stages: [{ name: '一位數', from: 0 }, { name: '兩位數', from: 10 }, { name: '乘法', from: 18 }],
    levels: [
      L('合起來（5以內）', { op: 'add', view: 'obj', max: 5 }),
      L('拿走了（5以內）', { op: 'sub', view: 'obj', max: 5 }),
      L('10以內加法', { op: 'add', view: 'obj', max: 10 }),
      L('10以內減法', { op: 'sub', view: 'obj', max: 10 }),
      L('加法算式', { op: 'add', view: 'num', max: 10 }),
      L('減法算式', { op: 'sub', view: 'num', max: 10 }),
      L('進位加法', { op: 'add', view: 'num', kind: 'teen', options: 4 }),
      L('退位減法', { op: 'sub', view: 'num', kind: 'teen', options: 4 }),
      L('空格是多少', { op: 'mix', ops: ['add', 'sub'], view: 'num', max: 10, fill: true }),
      L('一位數挑戰', { op: 'mix', ops: ['add', 'sub'], view: 'num', kind: 'teen', options: 4 }),

      L('整十加減', { op: 'mix', ops: ['add', 'sub'], view: 'num', kind: 'tens' }),
      L('兩位加一位', { op: 'add', view: 'num', kind: 'two1', carry: false }),
      L('兩位減一位', { op: 'sub', view: 'num', kind: 'two1', carry: false }),
      L('兩位數加法', { op: 'add', view: 'num', kind: 'two2', carry: false }),
      L('兩位數減法', { op: 'sub', view: 'num', kind: 'two2', carry: false }),
      L('兩位進位加法', { op: 'add', view: 'num', kind: 'two2', carry: true, options: 4 }),
      L('兩位退位減法', { op: 'sub', view: 'num', kind: 'two2', carry: true, options: 4 }),
      L('兩位數挑戰', { op: 'mix', ops: ['add', 'sub'], view: 'num', kind: 'two2', options: 4 }),

      L('幾個幾', { op: 'mul', view: 'obj', tables: [2, 3] }),
      L('2 和 5（圖）', { op: 'mul', view: 'obj', tables: [2, 5] }),
      L('2 和 5 的乘法', { op: 'mul', view: 'num', tables: [2, 5] }),
      L('4 和 8 的乘法', { op: 'mul', view: 'num', tables: [4, 8] }),
      L('3、6、9', { op: 'mul', view: 'num', tables: [3, 6, 9], options: 4 }),
      L('1 和 7 的乘法', { op: 'mul', view: 'num', tables: [1, 7], options: 4 }),
      L('乘法填空', { op: 'mul', view: 'num', tables: [2, 3, 4, 5], fill: true }),
      L('九九大挑戰', { op: 'mul', view: 'num', tables: [2, 3, 4, 5, 6, 7, 8, 9], options: 4 })
    ]
  };
})();

/* ───────── 顏色形狀樂園：中班加強 ───────── */
(function () {
  var C = window.KLP_DATA.colors;
  var colors = ['red', 'yellow', 'blue', 'green', 'orange', 'purple', 'pink', 'brown', 'black', 'white', 'gray'];
  var shapes = ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart', 'oval', 'diamond', 'hexagon', 'semicircle'];
  var basic = colors.slice(0, 6);
  C.stages.push({ name: '階段三　中班挑戰', from: C.levels.length });
  C.levels.push(
    { title: '數到10', mode: 'count', max: 10, colors: basic, shapes: shapes.slice(0, 6), options: 4 },
    { title: '混在一起數', mode: 'countKind', max: 6, colors: basic.slice(0, 4), shapes: shapes.slice(0, 4), options: 4 },
    { title: '四種大小', mode: 'size', colors: basic, shapes: shapes, options: 4 },
    { title: '規律高手', mode: 'pattern', colors: colors, shapes: shapes, options: 4 },
    { title: '混色大師', mode: 'blend', colors: ['orange', 'green', 'purple', 'pink', 'gray', 'red', 'blue', 'yellow'], options: 4 },
    { title: '火眼金睛', mode: 'odd', oddBy: 'either', colors: colors, shapes: shapes, options: 4 },
    { title: '中班大挑戰', mode: 'challenge', max: 8, modes: ['mix', 'count', 'countKind', 'size', 'odd', 'pattern', 'blend'],
      colors: colors, shapes: shapes, options: 4 }
  );
})();

/* ───────── 數字小商店：小一　數與圖形（不用過完加減乘就能玩） ───────── */
(function () {
  var M = window.KLP_DATA.math;
  function L(title, o) { o.title = title; o.options = 3; o.intro = false; return o; }
  M.stages.push({ name: '數與圖形', from: M.levels.length, open: true });
  M.levels.push(
    L('數到20', { op: 'count', max: 20 }),
    L('多和少', { op: 'more' }),
    L('20以內比大小', { op: 'cmp', max: 20 }),
    L('100以內比大小', { op: 'cmp', max: 99 }),
    L('十個一數', { op: 'place', max: 49 }),
    L('找出積木', { op: 'blocks', max: 99 }),
    L('接著數', { op: 'seq', max: 30, steps: [1] }),
    L('跳著數', { op: 'seq', max: 100, steps: [2, 5, 10] }),
    L('由小排到大', { op: 'sort', max: 99 }),
    L('比長短', { op: 'longest' }),
    L('量一量', { op: 'measure' }),
    L('圖形的邊', { op: 'shape' })
  );
})();

/* ───────── 英文：第二批單字 ＋ 單字量階段 ───────── */
(function () {
  var E = window.KLP_DATA.english;
  var more = 'Arm 💪 手臂,Angel 👼 天使,Bed 🛏️ 床,Boat 🚣 小船,Baby 👶 寶寶,Bag 👜 包包,Bread 🍞 麵包,Cup 🍵 杯子,Candy 🍬 糖果,Cookie 🍪 餅乾,Camera 📷 相機,Crab 🦀 螃蟹,Cloud ☁️ 雲,' +
    'Deer 🦌 鹿,Donut 🍩 甜甜圈,Doll 🎎 娃娃,Envelope ✉️ 信封,Earth 🌏 地球,Eagle 🦅 老鷹,Fox 🦊 狐狸,Flag 🚩 旗子,Fork 🍴 叉子,Girl 👧 女孩,Glasses 👓 眼鏡,Ghost 👻 鬼,Glove 🧤 手套,' +
    'Heart ❤️ 愛心,Honey 🍯 蜂蜜,Hamburger 🍔 漢堡,Helicopter 🚁 直升機,Jacket 🧥 外套,Kitten 🐈 小貓,Kid 🧒 小孩,Lips 👄 嘴唇,Lock 🔒 鎖,Ladybug 🐞 瓢蟲,' +
    'Mango 🥭 芒果,Mask 😷 口罩,Mountain ⛰️ 山,Music 🎵 音樂,Mushroom 🍄 蘑菇,Noodles 🍜 麵,Nurse 👩‍⚕️ 護士,Oil 🛢️ 油,Pencil ✏️ 鉛筆,Peach 🍑 桃子,Popcorn 🍿 爆米花,Police 👮 警察,Pumpkin 🎃 南瓜,' +
    'Rain 🌧️ 雨,Rocket 🚀 火箭,Rice 🍚 飯,Rat 🐀 大老鼠,Snow ❄️ 雪,Shark 🦈 鯊魚,Spider 🕷️ 蜘蛛,Spoon 🥄 湯匙,School 🏫 學校,Sheep 🐑 綿羊,Tooth 🦷 牙齒,Taxi 🚕 計程車,Toilet 🚽 馬桶,Telephone ☎️ 電話,Tent ⛺ 帳篷,' +
    'Vase 🏺 花瓶,Vegetable 🥦 蔬菜,Water 💧 水,Wolf 🐺 狼,Wind 💨 風';
  more.split(',').forEach(function (line) {
    var a = line.split(' '), L = a[0].charAt(0);
    E.words[L].push([a[0], a[1], a[2]]);
  });
  E.stages.push({ name: '單字量', from: E.levels.length, open: true });
  function L(title, types, options) { return { title: title, letters: 'ALL', options: options, types: types, intro: false }; }
  E.levels.push(L('聽單字選圖', ['A'], 3), L('看中文選英文', ['Z'], 3), L('看英文選中文', ['Y'], 3), L('單字量考驗', ['A', 'Z', 'Y'], 4));
})();
