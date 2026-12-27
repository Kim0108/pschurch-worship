/**
 * PS Church 敬拜團資源中心 - 留言板後端
 * 部署方式：Apps Script 新專案貼上此檔，部署為網頁應用程式，
 * 執行身分選「我」，存取權選「所有人」。把 /exec 網址填回網站前端 BOARD_API_URL。
 * 留言寫入本專案綁定的試算表（或下方 SHEET_ID 指定的試算表）「留言」工作表，
 * 狀態預設「待審核」，管理員在試算表改為「已核准」後才會顯示在網站。
 */
const SHEET_ID = ''; // 留空 = 使用綁定的試算表；獨立專案請填試算表 ID
const SHEET_NAME = '留言';
const MAX_NICK = 30;
const MAX_TEXT = 1000;

function sheet_() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['時間', '暱稱', '留言', '狀態']);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** GET：回傳已核准留言（新到舊，最多 100 筆） */
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const list = rows
    .filter(r => r[3] === '已核准')
    .map(r => ({ time: Utilities.formatDate(new Date(r[0]), 'Asia/Taipei', 'yyyy/MM/dd HH:mm'), nick: r[1], text: r[2] }))
    .reverse()
    .slice(0, 100);
  return json_({ ok: true, list });
}

/** POST：新增留言（狀態待審核）。body 為 JSON {nick, text, hp}，hp 為蜜罐欄位。 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.hp) return json_({ ok: true }); // 蜜罐被填 = 機器人，假裝成功
    const nick = String(data.nick || '匿名').trim().slice(0, MAX_NICK) || '匿名';
    const text = String(data.text || '').trim().slice(0, MAX_TEXT);
    if (!text) return json_({ ok: false, error: '留言不可空白' });
    sheet_().appendRow([new Date(), nick, text, '待審核']);
    return json_({ ok: true, pending: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
