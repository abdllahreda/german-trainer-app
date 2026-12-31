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

// شغّل هذه الدالة مرة واحدة فقط من زر (▶ Run / تشغيل) داخل Apps Script لمنح إذن جلب فصول يوتيوب تلقائياً
function activateYouTubeChaptersPermission() {
  const chapters = extractYouTubeChapters('zQCELvOP5_0');
  Logger.log('تم تفعيل إذن يوتيوب بنجاح! عدد الفصول المستخرجة: ' + chapters.length);
  return chapters.length;
}

const SHEET_NAMES = {
  PHONETICS: 'الحروف والتراكيب الصوتية',
  VOCAB: 'المنهج الشامل (مفردات وجمل)',
  NOTES: 'فوائد وتصويبات لغوية',
  MISTAKES: 'بنك الأخطاء',
  EXAMS: 'سجل الامتحانات',
  VIDEOS: 'مكتبة الفيديوهات',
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

function getOrCreateVideosSheet(ss) {
  let sh = ss.getSheetByName(SHEET_NAMES.VIDEOS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAMES.VIDEOS);
    sh.setRightToLeft(true);
    const headers = [
      'المعرّف',
      'النوع',
      'العنوان',
      'القناة',
      'الرابط',
      'videoId',
      'playlistId',
      'الصورة',
      'الدرس',
      'الملاحظات (JSON)',
      'تاريخ الإضافة',
      'آخر تحديث',
      'الفصول (JSON)',
      'الدروس المرتبطة (JSON)',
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

function readVideosList(ss) {
  const sh = ss.getSheetByName(SHEET_NAMES.VIDEOS);
  if (!sh) return [];
  const values = sh.getDataRange().getDisplayValues();
  const list = [];
  for (let i = 1; i < values.length; i++) {
    const r = values[i];
    const id = String(r[0] || '').trim();
    if (!id) continue;
    let notes = [];
    try {
      const parsedNotes = JSON.parse(String(r[9] || '[]'));
      if (Array.isArray(parsedNotes)) notes = parsedNotes;
    } catch (e) {}
    let chapters = [];
    try {
      const parsedCh = JSON.parse(String(r[12] || '[]'));
      if (Array.isArray(parsedCh)) chapters = parsedCh;
    } catch (e) {}
    let linkedLessons = [];
    try {
      const parsedLinked = JSON.parse(String(r[13] || '[]'));
      if (Array.isArray(parsedLinked)) linkedLessons = parsedLinked;
    } catch (e) {}
    const legacyLesson = String(r[8] || 'عام');
    if (linkedLessons.length === 0 && legacyLesson && legacyLesson !== 'عام') {
      linkedLessons = [legacyLesson];
    }
    list.push({
      id,
      kind: String(r[1] || 'video'),
      title: String(r[2] || ''),
      channel: String(r[3] || ''),
      url: String(r[4] || ''),
      videoId: String(r[5] || '') || null,
      playlistId: String(r[6] || '') || null,
      thumbnail: String(r[7] || ''),
      lesson: legacyLesson,
      linkedLessons,
      notes,
      chapters,
      addedAt: String(r[10] || ''),
      updatedAt: String(r[11] || ''),
    });
  }
  return list;
}

function writeVideosList(ss, videos) {
  const sh = getOrCreateVideosSheet(ss);
  // Ensure header columns 13 & 14 exist on already-created sheets
  if (sh.getLastColumn() < 13) {
    sh.getRange(1, 13).setValue('الفصول (JSON)').setBackground('#3D8C80').setFontColor('#FFFFFF').setFontWeight('bold');
  }
  if (sh.getLastColumn() < 14) {
    sh.getRange(1, 14).setValue('الدروس المرتبطة (JSON)').setBackground('#3D8C80').setFontColor('#FFFFFF').setFontWeight('bold');
  }
  const lastRow = sh.getLastRow();
  if (lastRow > 1) {
    sh.getRange(2, 1, lastRow - 1, 14).clearContent();
  }
  const list = Array.isArray(videos) ? videos : [];
  if (list.length === 0) return;

  const rows = list.map((v) => [
    String(v.id || ''),
    String(v.kind || 'video'),
    String(v.title || ''),
    String(v.channel || ''),
    String(v.url || ''),
    String(v.videoId || ''),
    String(v.playlistId || ''),
    String(v.thumbnail || ''),
    String(v.lesson || 'عام'),
    JSON.stringify(Array.isArray(v.notes) ? v.notes : []),
    String(v.addedAt || ''),
    String(v.updatedAt || ''),
    JSON.stringify(Array.isArray(v.chapters) ? v.chapters : []),
    JSON.stringify(Array.isArray(v.linkedLessons) ? v.linkedLessons : []),
  ]);
  sh.getRange(2, 1, rows.length, 14).setValues(rows);
}

function formatChapterSeconds(totalSec) {
  const n = Math.max(0, Math.floor(Number(totalSec) || 0));
  const s = n % 60;
  const m = Math.floor((n / 60) % 60);
  const h = Math.floor(n / 3600);
  const pad = (x) => (x < 10 ? '0' + x : String(x));
  return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : pad(m) + ':' + pad(s);
}

function parseChaptersFromDescription(descText) {
  const lines = String(descText || '').split(/\r?\n/);
  const bySec = {};
  const rx = /(?:^|[\s\u00A0(\[])(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?=$|[\s\u00A0\-–—|:•)\]])/;
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;
    const m = rawLine.match(rx);
    if (!m) continue;
    const h = m[1] ? parseInt(m[1], 10) : 0;
    const min = parseInt(m[2], 10);
    const sec = parseInt(m[3], 10);
    if (min >= 60 || sec >= 60) continue;
    const totalSec = h * 3600 + min * 60 + sec;
    const cleanedTitle = rawLine
      .replace(m[0], ' ')
      .replace(/^[\s\u00A0\-–—|:•·.)\]]+/, '')
      .replace(/[\s\u00A0\-–—|:•·(\[]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanedTitle && bySec[totalSec] === undefined) {
      bySec[totalSec] = {
        time: formatChapterSeconds(totalSec),
        seconds: totalSec,
        title: cleanedTitle,
      };
    }
  }
  return Object.keys(bySec)
    .map((k) => bySec[k])
    .sort((a, b) => a.seconds - b.seconds);
}

function collectChaptersFromJsonNode(node, bySec) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) collectChaptersFromJsonNode(node[i], bySec);
    return;
  }
  if (node.chapterRenderer && node.chapterRenderer.timeRangeStartMillis !== undefined) {
    const cr = node.chapterRenderer;
    const title =
      (cr.title && (cr.title.simpleText || (cr.title.runs && cr.title.runs[0] && cr.title.runs[0].text))) || '';
    const seconds = Math.floor(Number(cr.timeRangeStartMillis) / 1000);
    if (title && !isNaN(seconds) && bySec[seconds] === undefined) {
      bySec[seconds] = {
        time: formatChapterSeconds(seconds),
        seconds,
        title: String(title).trim(),
      };
    }
  }
  const keys = Object.keys(node);
  for (let i = 0; i < keys.length; i++) {
    collectChaptersFromJsonNode(node[keys[i]], bySec);
  }
}

function extractYouTubeChapters(videoId) {
  const cleanId = String(videoId || '').trim();
  if (!/^[A-Za-z0-9_-]{11}$/.test(cleanId)) return [];

  const clientPayload = JSON.stringify({
    videoId: cleanId,
    context: {
      client: {
        clientName: 'WEB',
        clientVersion: '2.20240501.00.00',
        hl: 'en',
        gl: 'US',
      },
    },
  });

  // Strategy 1 (Fastest & 100% Consent-Free): YouTube InnerTube player JSON -> shortDescription
  try {
    const pRes = UrlFetchApp.fetch('https://www.youtube.com/youtubei/v1/player', {
      method: 'post',
      contentType: 'application/json',
      payload: clientPayload,
      muteHttpExceptions: true,
    });
    if (pRes.getResponseCode() === 200) {
      const pJson = JSON.parse(pRes.getContentText());
      const desc = (pJson && pJson.videoDetails && pJson.videoDetails.shortDescription) || '';
      const fromDesc = parseChaptersFromDescription(desc);
      if (fromDesc.length >= 2) return fromDesc;
    }
  } catch (e) {}

  // Strategy 2 (Consent-Free): YouTube InnerTube next JSON -> chapterRenderer walk
  try {
    const nRes = UrlFetchApp.fetch('https://www.youtube.com/youtubei/v1/next', {
      method: 'post',
      contentType: 'application/json',
      payload: clientPayload,
      muteHttpExceptions: true,
    });
    if (nRes.getResponseCode() === 200) {
      const nJson = JSON.parse(nRes.getContentText());
      const bySec = {};
      collectChaptersFromJsonNode(nJson, bySec);
      const fromNext = Object.keys(bySec)
        .map((k) => bySec[k])
        .sort((a, b) => a.seconds - b.seconds);
      if (fromNext.length >= 2) return fromNext;
    }
  } catch (e) {}

  // Strategy 3 (Fallback): Watch page HTML with CONSENT bypass cookie
  try {
    const res = UrlFetchApp.fetch('https://www.youtube.com/watch?v=' + encodeURIComponent(cleanId) + '&hl=en', {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+999',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    });
    if (res.getResponseCode() === 200) {
      const html = res.getContentText();
      const descMatch = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
      if (descMatch && descMatch[1]) {
        const desc = JSON.parse('"' + descMatch[1] + '"');
        const fromHtmlDesc = parseChaptersFromDescription(desc);
        if (fromHtmlDesc.length >= 2) return fromHtmlDesc;
      }
    }
  } catch (e) {}

  return [];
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

    if (String(params.action || '') === 'yt_chapters') {
      const videoId = String(params.v || '').trim();
      if (!videoId) return jsonResponse({ ok: false, error: 'MISSING_VIDEO_ID' });
      const chapters = extractYouTubeChapters(videoId);
      return jsonResponse({
        ok: true,
        videoId,
        chapters,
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
    const videos = readVideosList(ss);

    return jsonResponse({
      ok: true,
      serverTime: new Date().toISOString(),
      requiresPin: Boolean(getWritePin()),
      sheets,
      mistakes,
      examHistory,
      videos,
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

    if (action === 'save_videos') {
      writeVideosList(ss, body.videos || []);
      return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
    }

    if (action === 'save_all_progress') {
      if (body.mistakes) writeMistakesMap(ss, body.mistakes);
      if (body.examHistory) writeExamHistory(ss, body.examHistory);
      if (body.videos) writeVideosList(ss, body.videos);
      return jsonResponse({ ok: true, action, serverTime: new Date().toISOString() });
    }

    if (action === 'add_vocab') {
      const sh = ss.getSheetByName(SHEET_NAMES.VOCAB);
      if (!sh) return jsonResponse({ ok: false, error: 'VOCAB_SHEET_NOT_FOUND' });
      const rowArr = Array.isArray(body.row) ? body.row : [];
      const colCount = Math.max(sh.getLastColumn(), rowArr.length, 9);
      const padded = Array.from({ length: colCount }, (_, i) =>
        rowArr[i] !== undefined && rowArr[i] !== null ? String(rowArr[i]) : ''
      );
      const targetLesson = String(body.targetLesson || '').trim();
      const createNewLesson = Boolean(body.createNewLesson);

      // If user chose a specific existing lesson, insert right at the end of that lesson block!
      if (targetLesson && !createNewLesson) {
        const values = sh.getDataRange().getDisplayValues();
        let lessonStartRow = -1;
        let insertAfterRow = -1;
        for (let i = 1; i < values.length; i++) {
          const r = values[i];
          const c0 = String(r[0] || '').trim();
          const c1 = String(r[1] || '').trim();
          const nonEmptyCount = r.filter((x) => String(x || '').trim() !== '').length;
          const isDivider = Boolean(c0 && !c1 && nonEmptyCount === 1);
          if (lessonStartRow === -1) {
            if (isDivider && c0 === targetLesson) {
              lessonStartRow = i + 1; // 1-based row number
              insertAfterRow = i + 1;
            }
          } else {
            if (isDivider) break;
            if (nonEmptyCount > 0) insertAfterRow = i + 1;
          }
        }
        if (insertAfterRow >= 2 && insertAfterRow < sh.getLastRow()) {
          // Physically inserts a brand-new row and shifts all rows below downward (ZERO overwrite!)
          sh.insertRowAfter(insertAfterRow);
          const targetRange = sh.getRange(insertAfterRow + 1, 1, 1, padded.length);
          targetRange.setValues([padded]);
          targetRange.setFontWeight('normal').setBackground(null);
          return jsonResponse({
            ok: true,
            action,
            newIndex: insertAfterRow,
            insertedRowNumber: insertAfterRow + 1,
            serverTime: new Date().toISOString(),
          });
        }
      }

      if (targetLesson && createNewLesson) {
        const dividerRow = Array.from({ length: colCount }, (_, i) => (i === 0 ? targetLesson : ''));
        sh.appendRow(dividerRow);
      }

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
