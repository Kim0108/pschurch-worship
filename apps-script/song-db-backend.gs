/**
 * PS Church 歌譜/鼓譜資料庫後端 v2
 * 資料層：Google Sheet「Songs」工作表（綁定試算表）
 * 同步：syncDrive() 增量比對 Drive，只新增/標記消失，不重寫整份
 * API：GET ?api=1&type=song|drum  回傳 JSON 陣列（欄位同舊版前端）
 *
 * 設定步驟：
 * 1. 新建 Google 試算表 → 擴充功能 → Apps Script，貼上本檔
 * 2. 填下方 ROOT_FOLDERS 的資料夾 ID（Drive 資料夾網址 /folders/ 後面那串）
 * 3. 執行一次 setup()（建表頭＋每日凌晨 3 點自動同步觸發器）
 * 4. 執行一次 syncDrive() 做首次匯入（約 2,100 筆，需數分鐘，勿中斷）
 * 5. 部署 → 網頁應用程式 → 存取權「任何人」→ 把網址給 Muse 切換前端
 */
const ROOT_FOLDERS = [
  { type: 'song', folderId: '填入詩歌歌譜庫根資料夾ID' },
  { type: 'drum', folderId: '填入鼓譜根資料夾ID' },
];
const SHEET_NAME = 'Songs';
const HEADERS = ['fileId','type','name','folderName','mimeType','webViewLink','key','status','updatedAt'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function setup() {
  sheet_();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'syncDrive')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncDrive').timeBased().everyDays(1).atHour(3).create();
}

/** 遞迴列出資料夾內所有檔案 */
function listFiles_(folder, type, out) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    out.push({
      fileId: f.getId(), type: type, name: f.getName(),
      folderName: folder.getName(), mimeType: f.getMimeType(),
      webViewLink: f.getUrl(), updatedAt: f.getLastUpdated().toISOString(),
    });
  }
  const subs = folder.getFolders();
  while (subs.hasNext()) listFiles_(subs.next(), type, out);
}

/** 增量同步：新增 append、消失標記 hidden、名稱/分類變更更新該列 */
function syncDrive() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const sh = sheet_();
    const values = sh.getDataRange().getValues();
    const rowById = {};
    for (let i = 1; i < values.length; i++) rowById[values[i][0]] = i + 1;

    const found = [];
    ROOT_FOLDERS.forEach(r => listFiles_(DriveApp.getFolderById(r.folderId), r.type, found));
    const foundIds = {};
    const newRows = [];
    found.forEach(f => {
      foundIds[f.fileId] = true;
      const row = rowById[f.fileId];
      if (!row) {
        newRows.push([f.fileId, f.type, f.name, f.folderName, f.mimeType, f.webViewLink, '', 'active', f.updatedAt]);
      } else {
        const cur = values[row - 1];
        if (cur[2] !== f.name || cur[3] !== f.folderName || cur[7] === 'hidden') {
          sh.getRange(row, 3, 1, 2).setValues([[f.name, f.folderName]]);
          if (cur[7] === 'hidden') sh.getRange(row, 8).setValue('active');
        }
      }
    });
    if (newRows.length) sh.getRange(sh.getLastRow() + 1, 1, newRows.length, HEADERS.length).setValues(newRows);

    // Drive 已消失 → hidden（保留列與手填欄位，不刪除）
    for (let i = 1; i < values.length; i++) {
      if (!foundIds[values[i][0]] && values[i][7] !== 'hidden') sh.getRange(i + 1, 8).setValue('hidden');
    }
    CacheService.getScriptCache().removeAll(['api_song', 'api_drum']);
    Logger.log('sync done: total=%s new=%s', found.length, newRows.length);
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const type = (e && e.parameter && e.parameter.type) || 'song';
  const cache = CacheService.getScriptCache();
  let json = cache.get('api_' + type);
  if (!json) {
    const values = sheet_().getDataRange().getValues();
    const list = [];
    for (let i = 1; i < values.length; i++) {
      const r = values[i];
      if (r[1] !== type || r[7] === 'hidden') continue;
      list.push({ name: r[2], folderName: r[3], mimeType: r[4], webViewLink: r[5], key: r[6] || '' });
    }
    json = JSON.stringify(list);
    try { cache.put('api_' + type, json, 600); } catch (err) { /* 超過 100KB 快取上限就略過 */ }
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
