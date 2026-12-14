/**
 * Hearty Caterers – website enquiries to Google Sheet
 *
 * Setup (one time, about 5 minutes):
 * 1. Create a new Google Sheet (e.g. "Hearty Website Enquiries").
 * 2. Extensions > Apps Script. Delete what is there and paste this whole file. Save.
 * 3. Deploy > New deployment > type "Web app".
 *      Execute as: Me      Who has access: Anyone
 *    Click Deploy and allow access when Google asks.
 * 4. Copy the Web app URL (ends in /exec).
 * 5. Put it in js/main.js:  var HEARTY_SHEET_URL='https://script.google.com/macros/s/.../exec';
 *
 * Optional: put an address in NOTIFY_EMAIL to get an email for every new enquiry.
 */
var NOTIFY_EMAIL = '';   // e.g. 'heartycaterers@gmail.com'

var HEADERS = ['Received', 'Form', 'Name', 'Phone', 'Event', 'Date', 'Guests', 'Menu', 'Venue', 'Notes', 'Contact by', 'Page'];
var KEYS    = ['form', 'name', 'phone', 'event', 'date', 'guests', 'menu', 'venue', 'notes', 'contact_by', 'page'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    var p = (e && e.parameter) || {};
    var row = [new Date()].concat(KEYS.map(function (k) { return String(p[k] || '').slice(0, 1000); }));
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      var body = HEADERS.slice(1).map(function (h, i) { return h + ': ' + row[i + 1]; }).join('\n');
      MailApp.sendEmail(NOTIFY_EMAIL, 'New website enquiry – ' + (p.name || ''), body);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
