# 自走卡牌對戰（網頁版）

PVE 回合戰術 ＋ 自動對戰 ＋ 類 Rogue 卡牌遊戲。用電腦的 Chrome 或 Edge 遊玩。

- 遊戲規則：[`docs/設計文件.md`](docs/設計文件.md)
- 素材清單：[`design/素材清單.xlsx`](design/素材清單.xlsx)

## 怎麼玩

- **線上**：開啟 GitHub Pages 的網址（設定完成後會是 `https://你的帳號.github.io/專案名稱/`）
- **在自己電腦上**：下載整個專案，直接用 Chrome 打開 `index.html`

## 資料夾說明

```
index.html            遊戲頁面
css/style.css         畫面樣式
js/game.js            遊戲程式（流程、戰鬥、商店…）
js/assets.js          圖片與音效管理
js/data/              文字資料：設定、角色、流派卡、寶物、素材清單（manifest）
assets/img/           圖片（照素材清單的檔名放）
assets/audio/         背景音樂與音效
design/               設計用 Excel：角色、流派、寶物、素材清單
docs/                 設計文件
tools/                工具程式（Claude 使用）
```

## 怎麼更新內容

### 1. 文字資訊（角色、流派卡、寶物的數值與說明）
1. 修改 `design/` 裡對應的 Excel（`角色.xlsx`、`流派.xlsx`、`寶物.xlsx`）
2. 在 GitHub 上傳覆蓋舊檔（進入 `design` 資料夾 → **Add file → Upload files**）
3. 告訴 Claude「我更新了某某 Excel，改了哪些地方」，Claude 會更新遊戲資料與程式
   - 只改數字或說明文字：直接改 Excel 就好
   - 新增角色、新卡片、新寶物：效果需要寫程式，請在 Excel 寫清楚效果並告訴 Claude

小調整（例如某個數字）也可以直接在對話裡告訴 Claude，不一定要改 Excel。

### 2. 圖片
1. 照 `design/素材清單.xlsx` 的「檔名」欄命名，例如 `char/blade/idle.png`
2. 在 GitHub 進入 `assets/img/` 對應的資料夾（例如 `assets/img/char/`），**Add file → Upload files**，把檔案或整個資料夾拖進去
   - 角色的資料夾：`assets/img/char/blade/` 裡放 `portrait.png`、`idle.png`、`attack.png`…
3. 告訴 Claude「上傳了哪些圖」，Claude 會更新素材清單（manifest），遊戲就會顯示
   - 也可以自己執行 `python3 tools/build_manifest.py`

### 3. 音樂與音效
1. 檔名照素材清單，例如 `bgm_battle.mp3`、`sfx_hit.mp3`
2. 上傳到 `assets/audio/`
3. 告訴 Claude，或自己執行 `python3 tools/build_manifest.py`

### 上傳限制
- 透過 GitHub 網頁上傳，每個檔案最大 25MB，一次最多 100 個檔案
- 圖片建議壓縮（WebP 或壓縮過的 PNG），背景音樂建議 MP3 128kbps 左右

## 存檔

- 每回合結算後自動存在瀏覽器裡
- 換電腦、換瀏覽器或清除瀏覽資料前，請在大廳按「匯出存檔」，之後用「匯入存檔」還原
