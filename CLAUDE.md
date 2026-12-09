# 給 Claude 的專案說明

- 這是使用者的網頁遊戲「自走卡牌對戰」（PVE 回合戰術＋自動對戰＋類 Rogue 卡牌）。和使用者溝通一律用繁體中文。
- 開始任何工作前，先讀 `docs/設計文件.md`：所有已確定的遊戲規則都在裡面。規則有變動時，同步更新這份文件。
- 文字資料：`js/data/`（config、characters、cards、treasures）；設計來源 Excel 在 `design/`。
- 新增或更換 `assets/` 裡的圖片、聲音後，執行 `python3 tools/build_manifest.py` 更新 `js/data/manifest.js`，否則遊戲讀不到。
- 存檔格式有不相容的改動時，遞增 `js/game.js` 的 `SAVE_VERSION`。
- 每次修改後要實際在瀏覽器跑過（可用 headless Chrome + Playwright），並告訴使用者 GitHub Pages 網址讓他測試。
- 使用者習慣：每輪做幾項、回報後再繼續；每輪結束要提供可以實際遊玩的版本。
