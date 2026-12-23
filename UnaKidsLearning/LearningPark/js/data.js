/* 小小學習樂園：所有「內容」都在這個檔案。
   要新增關卡、換題目、換字詞，只改這裡就好，不需要動程式。
   注意：新關卡一律加在 levels 的最後面，才不會弄亂已經存下來的星星。 */
window.KLP_DATA = {
  roundSize: 8, // 每一關幾題

  // 兩個年齡軌道（對應兩個孩子）。games 填遊戲 id。
  tracks: [
    { id: 'small', title: '小班 → 中班', icon: '🌱', games: ['colors'] },
    { id: 'big',   title: '大班 → 小一', icon: '🎒', games: ['zhuyin'] }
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
    //   challenge 大挑戰（從 modes 裡面輪流出題）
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
      { title: '誰最大？誰最小？', mode: 'size',
        colors: ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
        shapes: ['circle', 'square', 'triangle', 'star', 'heart'], options: 3 },
      { title: '水果和東西是什麼顏色', mode: 'objColor',
        colors: ['red', 'yellow', 'green', 'orange', 'purple'], options: 3 },
      { title: '找出這個顏色的東西', mode: 'objFind',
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
      'ㄨ': [['烏龜', '🐢'], ['屋子', '🏡'], ['蝸牛', '🐌'], ['玩具', '🎲'], ['微笑', '😊'], ['網路', '🌐']],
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
  }
};
