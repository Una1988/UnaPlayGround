# 星空桌面寵物 StarryDesktopPet

上班陪伴的電子寵物：**95 隻夥伴、每隻 12 種真表情**。
依今天的心情選一隻（或一群）陪你工作——牠們會說話、打氣、提醒喝水、陪你專注，
躲在螢幕邊邊探頭偷看，被摸會害羞，肚子餓會流口水想像食物。

**免安裝、不是網頁、完全離線。** 不連外部網站、不用帳號、不自動啟動，
設定與陪伴紀錄只存在你的電腦。

- 夥伴陣容（95 隻）：海洋 18、鳥類 9、貓 9、狗 8、森林 13、其他系列 4、
  原創精靈 6、節日 16（每節兩隻）、星座 12（擬人化，可設定生日／星座，
  生日當天你的星座夥伴會登場慶生）。
- 每隻 12 種表情：平常、開心、打氣、生氣、害羞、肚子餓、求關注、喜歡、
  滿足、想睡、驚訝、思考——眼睛和嘴巴真的會變，再配漫畫輔助符號
  （驚訝的放射線、想睡的 Zzz、思考的打結亂線變燈泡……）與顏文字。
- 主控面板可挑角色、設主角、單獨／群體／隨機出場、換主題色、幫寵物自由配色、
  自訂名字吊牌；群體時預設只有主角有個性（說話／提醒／主持），
  其餘是陪襯豐富畫面，也可以改成每隻都保持個性。

## 怎麼開始（下載成品後）

### Windows
1. 下載 `StarryDesktopPet-windows.zip`，解壓縮到任意資料夾。
2. 雙擊 `StarryDesktopPet.exe` 就會出現，不用安裝。
3. 需要 Microsoft Edge WebView2 Runtime（Windows 10/11 多半已內建；
   公司電腦若被移除，程式會提示，屆時請洽 IT 或改用其他電腦）。
4. 夥伴**不會出現在工作列**，只在右下角系統匣（工具箱）留一個小圖示。
   左鍵點圖示顯示／躲藏，右鍵開選單：顯示／躲藏夥伴、開啟主控面板、
   🚩 打氣一下、專注／勿擾、開關滑鼠穿透、結束。

### Mac
1. 下載 `StarryDesktopPet-macos.zip`，解壓縮。
2. 雙擊 `StarryDesktopPet.app`。
3. **Gatekeeper 提示（未簽章）**：個人作品尚未購買 Apple 開發者簽章，
   首次開啟可能跳出「無法驗證開發者」或「已損毀，無法打開」。
   解法：在 Finder 對 `StarryDesktopPet.app` 按右鍵 →「打開」→ 再按「打開」；
   或到「系統設定 → 隱私權與安全性」點「仍要打開」。之後就能正常雙擊。
   這是未簽章程式的正常提示，不是病毒；若公司 Mac 有管理政策禁止未簽章程式，
   請不要繞過政策，把下方 SHA256 交給 IT 審核。
4. 夥伴**不會佔 Dock**，只在選單列留圖示；開啟主控面板時才會出現在 Dock
   方便切換，關閉面板後回到選單列模式。結束：選單列圖示 → 結束。

> 關閉或最小化主控面板，夥伴會繼續陪你；關閉視窗只是躲進系統匣／選單列，
> 真正結束請用系統匣／選單列選單的「結束」。
> 開了滑鼠穿透後點不到夥伴，想關閉時用系統匣／選單列選單的「開關滑鼠穿透」。

## 離線與隱私
- **完全離線**：前端打包在程式內，CSP 設定 `connect-src 'none'`，
  程式沒有任何連網行為，不用帳號、不上傳資料。
- **不自動啟動**：不會寫入開機啟動項目；要陪伴時自己雙擊開啟。
- 設定、親密度、陪伴日記、生日／星座只存在本機（WebView 本機儲存），
  刪掉程式資料即清除；沒有雲端同步。

## 會不會被防毒軟體誤判？
老實說：**未簽章的可攜式 exe，確實比較容易被 SmartScreen 攔下，
也可能被防毒軟體誤判**，這是所有個人未簽章程式的共同處境，不是因為它做了壞事。

這個程式刻意避開容易觸發誤判的行為：
- 不連網（CSP 禁止連線）、不自動啟動、不寫登錄檔
- 不注入／不掛勾其他程序、不執行 shell 指令
- 不使用 packer／混淆，原始碼公開可查
- Tauri 權限最小化：只有拖曳、顯示／隱藏、滑鼠穿透、接收系統匣事件
- 有正式圖示、產品名稱、版本（1.0.0）與發行者資訊

第一次在 Windows 開啟若跳出 SmartScreen「Windows 已保護您的電腦」，
點「其他資訊」→「仍要執行」即可。若公司防毒直接封鎖未簽章程式，
請不要繞過公司政策；可以把 SHA256 雜湊（成品附 `SHA256SUMS.txt`，
內含 exe 與 zip 的雜湊）交給 IT 審核放行，IT 可用雜湊確認檔案
與 CI 產出一致、未被竄改，再加入允許清單。

**降低誤判的正式路徑是程式碼簽章**（已在 CI 預留，設定 secrets 即啟用，
未設定時照常產出未簽章版）：
- Windows：傳統 OV/EV 憑證（secrets `WINDOWS_CERT_PFX_BASE64` +
  `WINDOWS_CERT_PASSWORD`，可選 repo variable `WINDOWS_TIMESTAMP_URL`
  設定時間戳伺服器），或 Azure Trusted Signing（需另接其 GitHub Action
  與 Azure 身分）。簽章後 SmartScreen 信譽會隨下載量累積，
  EV／Trusted Signing 通常更快建立信譽。
- macOS：Apple Developer 簽章 + 公證（secrets `APPLE_CERTIFICATE`、
  `APPLE_CERTIFICATE_PASSWORD`、`APPLE_SIGNING_IDENTITY`、`APPLE_ID`、
  `APPLE_PASSWORD`、`APPLE_TEAM_ID`），之後 Gatekeeper 不再警告。
- 若被某家防毒誤判，可向該廠商提交 false positive 回報，
  通常會在病毒碼更新後解除。

## 自己建置（開發者）
需求：Node.js 20+、Rust stable；Windows 另需 MSVC 建置工具與 WebView2，
Mac 需 Xcode Command Line Tools。前端在 `src/`（`index.html` 寵物視窗、
`panel.html` 主控面板），Tauri 設定在 `src-tauri/`。

```bash
npm install
npm run dev     # 開發模式
npm run build   # 建置（macOS 產 .app；Windows 可攜式 exe 見下方指令）
npx tauri build --no-bundle   # Windows：只產可攜式 exe，不做安裝程式
```

### 用 GitHub Actions 產出 Windows + Mac 成品（推薦）
1. 把這個 `app/` 資料夾的內容推到你的 GitHub repo，**讓 `app/` 成為 repo 根目錄**
   （`package.json`、`src/`、`src-tauri/`、`.github/`、`README.md` 都在根目錄）。
   GitHub 只執行 repo 根目錄 `.github/workflows/` 下的 workflow；
   若要放在較大 repo 的子資料夾，請把 `.github` 移到 repo 根目錄，
   並在 workflow 各步驟加上 `working-directory` 指向子資料夾、修正產物路徑。
2. 到 repo 的 **Actions** 分頁 →「Build StarryDesktopPet (Windows + Mac)」→
   **Run workflow**（或推送 `v*` 標籤自動觸發）。
3. 跑完後在該次執行頁面下方 **Artifacts** 下載：
   - `StarryDesktopPet-windows`（可攜式 exe zip + `SHA256SUMS.txt`）
   - `StarryDesktopPet-macos`（.app zip + `SHA256SUMS.txt`）
4. 之後在公司或家裡下載 zip、解壓、雙擊即可，離線可用。
   下載後可核對 SHA256，確認檔案與 CI 產出一致。
5. 簽章（可選）：在 repo Settings → Secrets and variables → Actions
   設定上方列出的 secrets 後重新執行 workflow，即產出簽章版；
   未設定任何 secrets 時照常產出未簽章版，不會失敗。

## 技術
Tauri 2（透明置頂、skipTaskbar 的寵物視窗 + 獨立主控面板視窗 + 系統匣／選單列）
+ 本機前端（打包在程式內，不是網頁）。macOS 預設 Accessory 模式不佔 Dock，
開主控面板時切 Regular、關閉後切回；關閉任一視窗只是躲進系統匣。
權限最小化、無 shell 外掛、無自動啟動、CSP 禁止連線，完全離線。
