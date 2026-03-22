// ═══════════════════════════════════════════════════════════
// AoPS Curriculum — Google Sheets Score Logger
// Paste this entire file into Google Apps Script editor
// Deploy as Web App: Execute as Me, Who has access: Anyone
// ═══════════════════════════════════════════════════════════

const SHEET_TAB_NAME = 'Scores';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_TAB_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_TAB_NAME);
      sheet.appendRow([
        'Timestamp', 'Student', 'Activity Title', 'Correct', 'Total',
        'Score %', 'Grade', 'Time Taken', 'Page Time (s)', 'Topic Breakdown',
        'Week', 'Activity Type', 'Level', 'Date'
      ]);
      const hdr = sheet.getRange(1, 1, 1, 14);
      hdr.setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold');
      sheet.setFrozenRows(1);
      // Set column widths
      sheet.setColumnWidth(1, 160);  // Timestamp
      sheet.setColumnWidth(2, 120);  // Student
      sheet.setColumnWidth(3, 280);  // Activity Title
      sheet.setColumnWidth(10, 320); // Topic Breakdown
    }

    const now = new Date();
    sheet.appendRow([
      now.toLocaleString('en-US', { timeZone: 'America/New_York' }),
      data.student        || 'Unknown',
      data.quizTitle      || data.title || '',
      Number(data.correct) || 0,
      Number(data.total)   || 0,
      data.pct             || '0%',
      data.grade           || '',
      data.timeTaken       || 'N/A',
      Number(data.pageTimeSeconds) || 0,
      data.topicBreakdown  || '',
      data.week            || '',
      data.activityType    || '',
      data.level           || '',
      data.date            || now.toISOString()
    ]);

    // Color-code the score cell by performance
    const lastRow = sheet.getLastRow();
    const pct = parseInt(data.pct);
    const scoreCell = sheet.getRange(lastRow, 6);
    if (pct >= 85)      scoreCell.setFontColor('#16a34a').setFontWeight('bold');
    else if (pct >= 70) scoreCell.setFontColor('#d97706').setFontWeight('bold');
    else                scoreCell.setFontColor('#dc2626').setFontWeight('bold');

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'AoPS Score Logger running' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Run this manually once to verify connection
function testSetup() {
  const mock = {
    postData: {
      contents: JSON.stringify({
        student: 'Test Student',
        quizTitle: 'W1: Problem-Solving Strategies — Read carefully',
        correct: 5,
        total: 6,
        pct: '83%',
        grade: 'A',
        timeTaken: '08:42',
        pageTimeSeconds: 522,
        topicBreakdown: 'Week 1 | Problem-Solving Strategies | Lesson | Read carefully',
        week: 'Week 1',
        activityType: 'lesson',
        level: 'Lesson',
        date: new Date().toLocaleDateString()
      })
    }
  };
  doPost(mock);
  SpreadsheetApp.getUi().alert('✅ Test row added to the Scores sheet! Check the tab.');
}
