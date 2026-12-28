# PS Church 敬拜團資源中心

由 Google Sites 移植的敬拜團資源網站，部署於 GitHub Pages：
https://kim0108.github.io/pschurch-worship/

原站：
https://sites.google.com/view/pschurchgo/%E9%A6%96%E9%A0%81

## 功能

- **歌譜快搜**（首頁＋歌譜頁）：原生搜尋介面，約 1,661 筆 PDF／圖片歌譜，輸入歌名、編號或關鍵字即時篩選，點選開啟 Drive 檔案。歌譜頁另有 18 個 Drive 分類資料夾與教會紙本譜索引。
- **鼓譜快搜**：約 451 筆鼓譜，搜尋方式同上；另有鼓譜資料夾與 Drum Cover YouTube 播放清單。
- **培訓中心**：鼓手、鋼琴、陪唱、招待、投影音控等講義與操作指引連結。
- **器材與流程**：敬拜流程表範例圖、樂器清單與借用登記表、敬拜流程表範本。
- **主日與服事紀錄**：歷年服事表、2023–2026 主日詩歌影片播放清單、會議與活動記錄。
- **建議與討論（留言板）**：免註冊留言，送出後直接顯示（不審核）；管理員可在試算表把狀態改為「已隱藏」下架。含防機器人蜜罐與長度限制。
- 深色模式、手機版面、快速入口分頁切換。

## 架構

```
GitHub Pages（index.html 靜態前端）
├─ 歌譜/鼓譜搜尋 API ─ Apps Script 網頁應用程式 ─ Google Sheet「Songs」（資料層）
│                                                    ↑ 每日凌晨 3 點增量同步
│                                                  Google Drive 歌譜/鼓譜資料夾（檔案倉庫）
├─ 留言板 API ──────── Apps Script 網頁應用程式 ─ Google Sheet「留言」
└─ 其他連結 ────────── Google Drive / Docs / YouTube
```

- `index.html`：單檔前端（HTML/CSS/JS），無建置步驟，推上 main 即部署。
- `assets/worship-flow-1129.webp`：敬拜流程表圖（base64 文字存放、前端解碼，因連接器無法推二進位檔）。
- `apps-script/song-db-backend.gs`：歌譜/鼓譜資料庫後端（Sheet 資料層＋增量同步＋搜尋 API）。
- `apps-script/message-board.gs`：留言板後端。

## 使用與維護

### 歌譜／鼓譜
- 新增：把 PDF／圖片放進 Drive 對應分類資料夾，隔天凌晨自動同步進 Sheet 並出現在網站；急用可手動執行 Apps Script 的 `syncDrive()`。
- 下架：從 Drive 刪除／移出，或在 Sheet 把該列 `status` 改 `hidden`。
- 改分類：把檔案移到另一個子資料夾，同步後自動更新（分類＝資料夾名稱）。
- 補調性：在 Sheet `key` 欄手填，同步不會覆蓋。
- 詳細欄位與交接說明見資料庫試算表內的說明分頁。

### 留言板
- 留言寫入試算表「留言」工作表，狀態預設直接顯示；下架改「已隱藏」。

### 版面調整
- 使用 Muse「網站版面編輯器」空間拖拉排版，排好後由 Muse 讀取版面 JSON 產生 HTML 推上 GitHub。注意：搜尋區塊已改原生版，同步版面時勿覆蓋回舊 iframe。

### Apps Script 注意事項
- 改程式後部署必須選「新版本」、存取權「任何人」，否則網站讀不到（手機 iframe 曾因此 401）。
- 更新清單等密碼不進 repo，留在 Google 端（Script Properties）。
- 舊版歌譜/鼓譜搜尋 Apps Script 與索引 JSON 已退役，僅作備援。

## 隱私說明
本 repo 為 public，網站與連結為「有連結就能開啟」（與原 Google Sites 相同）。連結清單集中公開、可能被搜尋引擎索引；若需私人化，評估 Cloudflare Pages + Access 或綁定自有網域（網域只改網址，不改變公開程度）。
