# 小小學習樂園

給大班→小一、小班→中班孩子的學習遊戲。**純 HTML / CSS / JavaScript，沒有任何套件、不用 build**，直接放 GitHub Pages，用電視（LG 魔術遙控器或方向鍵）就能玩。

- 小班 → 中班：**顏色形狀樂園**（找一樣的 → 聽名稱找 → 顏色加形狀，共 6 關）
- 大班 → 小一：**注音小郵差**（ㄅㄆㄇ… 全部 37 個符號，分 10 關＋大複習，共 11 關（韻母例字可在 js/data.js 自訂，有些詞的聲音在字的裡面））
- 沒有倒數計時、答錯不扣分（錯兩次會提示正解）、玩過新符號前會先「認識一下」
- 家長報告：看每個符號／顏色／形狀熟不熟

## 上 GitHub（約 3 分鐘）

```bash
cd kids-learning-park
git init && git add . && git commit -m "first version"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<repo名稱>.git
git push -u origin main
```

GitHub 網頁 → **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**。
一兩分鐘後網址會是 `https://<你的帳號>.github.io/<repo名稱>/`。之後每次 push 都會自動更新，**不用改任何版本號**（service worker 是「網路優先」，有網路就拿最新版）。

## 在 LG 電視上玩

1. 開「網頁瀏覽器」，輸入上面的網址，加入書籤。
2. 第一次先開 `網址/?debug=1`：會顯示「字型測試」一行 emoji 和注音，確認電視看得到（見下方注意事項）。
3. 操作：方向鍵＋確認鍵，或魔術遙控器指標點選；返回鍵＝上一頁。

| 按鍵 | 作用 |
|---|---|
| 方向鍵／魔術遙控器指標 | 移動焦點（藍色粗框） |
| 確認 / Enter | 選擇 |
| 返回 / Esc / Backspace | 上一頁 |
| 黃色鍵 / R | 再聽一次題目 |
| 藍色鍵 / P（只在首頁） | 家長學習報告 |

## 網址參數

- `?debug=1`：解鎖所有關卡、顯示字型測試

## 新增或修改內容

所有關卡與題目內容都在 **`js/data.js`**，不用動程式：

- 換字詞／圖示：改 `zhuyin.words`
- 調整關卡順序、每關符號、選項數：改 `zhuyin.levels`、`colors.levels`
- 每關題數：`roundSize`

新增一個遊戲：在 `js/games/` 新增一個檔案，呼叫 `KLP.registerGame({...})`（參考 `colors.js`），在 `index.html` 加一行 `<script>`，再把遊戲 id 加到 `data.js` 的 `tracks[].games`。每題只要回傳 `{top, text, say, options:[{html, correct}], praise, skills}`，選關、進度、星星、家長報告都會自動套用。

## 錄音（強烈建議）

電視的語音朗讀品質不一定好，**單獨念注音符號特別容易念錯**。程式的做法：

- 詞語（「爸爸的爸」）用瀏覽器語音朗讀。
- 符號本身的發音，**如果有放錄音檔就播，沒有就略過**（不會念錯）。

錄音檔放 `audio/`，檔名 `zy_<代號>.mp3`，例如 `zy_b.mp3`（ㄅ）、`zy_zh.mp3`（ㄓ）。完整代號對照在 `js/data.js` 的 `zhuyin.ids`。用手機錄音、轉成 mp3 即可。

## 還沒在真電視上驗證的地方（請第一次測試時留意）

1. **emoji 字型**：大部分圖示用 emoji（有 16 個詞改用內建的 SVG 插圖，不受影響）。部分電視瀏覽器沒有彩色 emoji 字型，會顯示方框。若如此，題目仍可用文字＋語音玩，但建議之後把 `data.js` 裡的 emoji 換成自己的圖片（PNG／SVG）。
2. **語音朗讀**：部分 webOS 版本沒有中文語音或不支援 `speechSynthesis`，此時會沒有聲音（音效仍有）。解法就是上面的錄音檔。
3. 注音符號用系統字型顯示，字形可能與電腦上略有不同。

## 檔案結構

```
index.html          入口
css/style.css       樣式（以 1920×1080 設計，等比例縮放）
js/data.js          所有內容（關卡、題目、字詞）
js/app.js           核心：畫面、遙控器導覽、語音、進度、題目引擎、家長報告
js/art.js            內建 SVG 小插圖（圖示欄寫 art:代號 就會用）
js/games/colors.js  小班遊戲
js/games/zhuyin.js  大班遊戲
js/main.js          啟動、離線快取註冊
sw.js               離線快取（網路優先）
manifest.json       加到主畫面（手機／平板）
icons/              圖示
audio/              （選用）注音錄音檔；清單見 audio/RECORDING.md
tools/convert-audio.sh  錄音轉 mp3 的小工具（選用，需 ffmpeg）
```

進度存在瀏覽器的 `localStorage`，同一台電視、同一個瀏覽器才看得到；換裝置或清除瀏覽資料就會歸零。
