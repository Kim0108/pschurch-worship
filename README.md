# PS Church 敬拜團資源中心（GitHub 移植原型）

由 Google Sites（sites.google.com/view/pschurchgo）移植的靜態網站原型，單一 `index.html` 即可開啟。

## 現況（2026-12-27 盤點）
- 原站共 11 頁、5 大分類，需登入 Google 帳號才可讀（非公開站）。
- 首頁與歌譜頁嵌入歌譜快搜（1,672 筆）；歌譜 18 個 Drive 資料夾、鼓譜 3 個資料夾。
- 培訓、器材、流程、紀錄多為 Drive/Docs 連結與嵌入；留言板為嵌入可編輯 Google 文件。
- 原型已填入盤點到的真實連結；歌譜 18 個資料夾連結待補齊（盤點報告未逐字列出 id）。

## 正式版規劃
- GitHub Pages 部署；歌譜索引由 Drive 自動產生，前端搜尋。
- 留言板改 Apps Script 寫入試算表＋審核顯示，訪客免註冊。
- 公開／私人待決定：原站為登入限定，免費 GitHub Pages 需 public repo。
