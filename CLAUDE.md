# 給 Claude 的專案說明

- 這是使用者的網頁遊戲「自走卡牌對戰」（PVE 回合戰術＋自動對戰＋類 Rogue 卡牌）。和使用者溝通一律用繁體中文。
- 開始任何工作前，先讀 `docs/設計文件.md`：所有已確定的遊戲規則都在裡面。規則有變動時，同步更新這份文件。
- 美術與音樂：照 `docs/美術風格指南.md`（日式像素風）。使用者用 Gemini 產生原圖、上傳到 `art_raw/角色ID/`；Claude 負責去背（洋紅背景 #FF00FF）、轉成真正的像素格、統一畫布與腳底、輸出到 `assets/img/`、更新 manifest。
- 文字資料：`js/data/`（config、characters、cards、treasures）；設計來源 Excel 在 `design/`。
- 新增或更換 `assets/` 裡的圖片、聲音後，執行 `python3 tools/build_manifest.py` 更新 `js/data/manifest.js`，否則遊戲讀不到。
- 每次推上 GitHub 前執行 `python3 tools/stamp_version.py`（build_manifest 也會自動跑）：index.html 的 css／js 加上版本號，玩家才不會拿到舊的快取。
- 存檔格式有不相容的改動時，遞增 `js/game.js` 的 `SAVE_VERSION`。
- 每次修改後要實際在瀏覽器跑過（可用 headless Chrome + Playwright），並告訴使用者 GitHub Pages 網址讓他測試。
- 使用者習慣：每輪做幾項、回報後再繼續；每輪結束要提供可以實際遊玩的版本。
- 手機橫向版：排版只寫在 `css/mobile.css`（全部用 `.mobile #stage …` 開頭），觸控與加入主畫面在 `js/mobile.js`。改任何畫面時，電腦版和手機版（設定 → 介面 → 手機版，或 iPhone／Android 橫向尺寸）都要看過；新增需要「滑鼠移過去」才看得到的資訊時，用 `data-tip`，手機會自動變成長按顯示。
