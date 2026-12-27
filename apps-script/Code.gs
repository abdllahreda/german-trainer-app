/**
 * مدرب اللغة الألمانية التفاعلي — Google Apps Script Cloud Backend
 *
 * يحفظ تلقائياً داخل نفس الـ Google Sheet:
 * 1) تبويب "بنك الأخطاء" (يُنشأ تلقائياً)
 * 2) تبويب "سجل الامتحانات" (يُنشأ تلقائياً)
 * 3) قراءة وكتابة مباشرة لتبويب "المنهج الشامل (مفردات وجمل)"
 */

// يُقرأ الرمز السري بأمان من Script Properties (Project Settings ⚙️ -> Script Properties -> WRITE_PIN)
// لا يُكتب أي رمز سري داخل الكود ولا يُنسخ مع الشيت أبداً
function getWritePin() {
  return String(PropertiesService.getScriptProperties().getProperty('WRITE_PIN') || '').trim();
}

const SHEET_NAMES = {
  PHONETICS: 'الحروف والتراكيب الصوتية',
  VOCAB: 'المنهج الشامل (مفردات وجمل)',
  NOTES: 'فوائد وتصويبات لغوية',
  MISTAKES: 'بنك الأخطاء',
  EXAMS: 'سجل الامتحانات',
};

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getOrCreateMistakesSheet(ss) {
  let sh = ss.getSheetByName(SHEET_NAMES.MISTAKES);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAMES.MISTAKES);
    sh.setRightToLeft(true);
    const headers = [
      'المفتاح (Key)',
      'الكلمة بالألمانية',
      'الأداة',
      'الأداة الكاملة',
      'المعنى بالعربية',
      'النطق (IPA)',
      'الدرس',
      'التصنيف',
      'ملاحظات',
      'عدد الأخطاء',
      'سلسلة الإجابات الصحيحة',
      'تم الإتقان',
      'آخر نوع خطأ',
      'أنواع الأخطاء',
      'آخر خطأ',
      'آخر إجابة صحيحة',
    ];
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground('#3D8C80')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function getOrCreateExamsSheet(ss) {
  let sh = ss.getSheetByName(SHEET_NAMES.EXAMS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAMES.EXAMS);
    sh.setRightToLeft(true);
    const headers = ['المعرف (ID)', 'الوقت / التاريخ', 'الدرس', 'الإجابات الصحيحة', 'الإجمالي', 'النسبة %'];
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground('#3D8C80')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readSheetAsWrappedRows(ss, sheetName, index_) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return { index_, name: sheetName, data: [] };
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  if (lastRow === 0 || lastCol === 0) return { index_, name: sheetName, data: [] };
  const values = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  return {
    index_,
    name: sheetName,
    data: values.map((row, idx) => ({ index_: idx, row })),
  };
}

function readMistakesMap(ss) {
  const sh = getOrCreateMistakesSheet(ss);
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return {};
  const values = sh.getRange(2, 1, lastRow - 1, 16).getValues();
  const map = {};
  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    const key = String(r[0] || '').trim();
    if (!key) continue;
    let wrongTypes = [];
    try {
      const parsed = JSON.parse(String(r[13] || '[]'));
      if (Array.isArray(parsed)) wrongTypes = parsed;
    } catch (e) {
      wrongTypes = String(r[13] || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    }
    map[key] = {
      key,
      german: String(r[1] || ''),
      articleKey: String(r[2] || '').trim() || null,
      articleRaw: String(r[3] || ''),
      arabic: String(r[4] || ''),
      ipa: String(r[5] || ''),
      lesson: String(r[6] || 'عام'),
      category: String(r[7] || 'عام'),
      notes: String(r[8] || ''),
      wrongCount: Number(r[9] || 0),
      correctStreak: Number(r[10] || 0),
      mastered: r[11] === true || String(r[11]).toLowerCase() === 'true' || String(r[11]) === 'نعم',
      lastWrongType: String(r[12] || 'meaning'),
      wrongTypes,
      lastWrongAt: r[14] ? String(r[14]) : null,
      lastCorrectAt: r[15] ? String(r[15]) : null,
    };
  }
  return map;
}

function writeMistakesMap(ss, mistakesMap) {
  const sh = getOrCreateMistakesSheet(ss);
  const entries = Object.values(mistakesMap || {}).filter((m) => m && m.key);
  const lastRow = sh.getLastRow();
  if (lastRow > 1) {
    sh.getRange(2, 1, lastRow - 1, 16).clearContent();
  }
  if (entries.length === 0) return;

  const rows = entries.map((m) => [
    String(m.key || ''),
    String(m.german || ''),
    String(m.articleKey || ''),
    String(m.articleRaw || ''),
    String(m.arabic || ''),
    String(m.ipa || ''),
    String(m.lesson || 'عام'),
    String(m.category || 'عام'),
    String(m.notes || ''),
    Number(m.wrongCount || 0),
    Number(m.correctStreak || 0),
    Boolean(m.mastered),
    String(m.lastWrongType || 'meaning'),
    JSON.stringify(Array.isArray(m.wrongTypes) ? m.wrongTypes : []),
    String(m.lastWrongAt || ''),
    String(m.lastCorrectAt || ''),
  ]);
  sh.getRange(2, 1, rows.length, 16).setValues(rows);
}

function readExamHistory(ss) {
  const sh = getOrCreateExamsSheet(ss);
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];
  const values = sh.getRange(2, 1, lastRow - 1, 6).getValues();
  const list = [];
  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    if (!r[0] && !r[1]) continue;
    list.push({
      id: Number(r[0]) || Date.now() + i,
      time: String(r[1] || ''),
      lesson: String(r[2] || 'الكل'),
      correct: Number(r[3] || 0),
      total: Number(r[4] || 0),
      percentage: Number(r[5] || 0),
    });
  }
  return list;
}

function writeExamHistory(ss, history) {
  const sh = getOrCreateExamsSheet(ss);
  const items = Array.isArray(history) ? history : [];
  const lastRow = sh.getLastRow();
  if (lastRow > 1) {
    sh.getRange(2, 1, lastRow - 1, 6).clearContent();
  }
  if (items.length === 0) return;

  const rows = items.map((h) => [
    Number(h.id) || Date.now(),
    String(h.time || ''),
    String(h.lesson || 'الكل'),
    Number(h.correct || 0),
    Number(h.total || 0),
    Number(h.percentage || 0),
  ]);
  sh.getRange(2, 1, rows.length, 6).setValues(rows);
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (String(params.action || '') === 'translate') {
      const text = String(params.q || '').trim().slice(0, 600);
      const from = String(params.from || '').trim();
      const to = String(params.to || 'ar').trim();
      const to2 = String(params.to2 || '').trim();
      if (!text) return jsonResponse({ ok: false, error: 'EMPTY_TEXT' });

      const translated = LanguageApp.translate(text, from, to);
      const translated2 =
        to2 && to2 !== to && to2 !== from ? LanguageApp.translate(text, from, to2) : '';

      return jsonResponse({
        ok: true,
        provider: 'google',
        from: from || 'auto',
        to,
        to2,
        translated,
        translated2,
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = [
      readSheetAsWrappedRows(ss, SHEET_NAMES.PHONETICS, 0),
      readSheetAsWrappedRows(ss, SHEET_NAMES.VOCAB, 1),
      readSheetAsWrappedRows(ss, SHEET_NAMES.NOTES, 2),
    ];
    const mistakes = readMistakesMap(ss);
    const examHistory = readExamHistory(ss);

    return jsonResponse({
      ok: true,
      serverTime: new Date().toISOString(),
      requiresPin: Boolean(getWritePin()),
      sheets,
      mistakes,
      examHistory,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    const writePin = getWritePin();
    if (writePin && String(body.pin || '').trim() !== writePin) {
      return jsonResponse({ ok: false, error: 'INVALID_PIN' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const action = String(body.action || '');

    if (action === 'save_mistakes') {
      writeMistakesMap(ss, body.mistakes || {});
      return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
    }

    if (action === 'save_exams') {
      writeExamHistory(ss, body.examHistory || []);
      return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
    }

    if (action === 'save_all_progress') {
      if (body.mistakes) writeMistakesMap(ss, body.mistakes);
      if (body.examHistory) writeExamHistory(ss, body.examHistory);
      return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
    }

    if (action === 'add_vocab') {
      const sh = ss.getSheetByName(SHEET_NAMES.VOCAB);
      if (!sh) return jsonResponse({ ok: false, error: 'VOCAB_SHEET_NOT_FOUND' });
      const rowArr = Array.isArray(body.row) ? body.row : [];
      const colCount = Math.max(sh.getLastColumn(), rowArr.length, 8);
      const padded = Array.from({ length: colCount }, (_, i) =>
        rowArr[i] !== undefined && rowArr[i] !== null ? String(rowArr[i]) : ''
      );
      sh.appendRow(padded);
      return jsonResponse({
        ok: true,
        action,
        newIndex: sh.getLastRow() - 1,
        serverTime: new Date().toISOString(),
      });
    }

    if (action === 'update_vocab') {
      const sh = ss.getSheetByName(SHEET_NAMES.VOCAB);
      if (!sh) return jsonResponse({ ok: false, error: 'VOCAB_SHEET_NOT_FOUND' });
      const rowNumber = Number(body.rowIndex) + 1; // 0-based -> 1-based
      const rowArr = Array.isArray(body.row) ? body.row : [];
      if (rowNumber >= 2 && rowNumber <= sh.getLastRow() && rowArr.length > 0) {
        const padded = rowArr.map((v) => (v !== undefined && v !== null ? String(v) : ''));
        sh.getRange(rowNumber, 1, 1, padded.length).setValues([padded]);
        return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
      }
      return jsonResponse({ ok: false, error: 'INVALID_ROW_INDEX' });
    }

    if (action === 'delete_vocab') {
      const sh = ss.getSheetByName(SHEET_NAMES.VOCAB);
      if (!sh) return jsonResponse({ ok: false, error: 'VOCAB_SHEET_NOT_FOUND' });
      const rowNumber = Number(body.rowIndex) + 1;
      if (rowNumber >= 2 && rowNumber <= sh.getLastRow()) {
        sh.deleteRow(rowNumber);
        return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
      }
      return jsonResponse({ ok: false, error: 'INVALID_ROW_INDEX' });
    }

    if (action === 'ping') {
      return jsonResponse({ ok: true, action: 'ping', serverTime: new Date().toISOString() });
    }

    return jsonResponse({ ok: false, error: 'UNKNOWN_ACTION' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {}
  }
}
