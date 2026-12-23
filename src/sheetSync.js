(function () {
  const DEFAULT_SHEET_CONFIG = {
    spreadsheetId: '1wF_dl4ktFs53qptmjWUJF-mL8Pw4vjnk0_rN-WTvziY',
    sheetUrl:
      'https://docs.google.com/spreadsheets/d/1wF_dl4ktFs53qptmjWUJF-mL8Pw4vjnk0_rN-WTvziY/edit',
    tabs: [
      { index_: 0, name: 'الحروف والتراكيب الصوتية', gid: '0' },
      { index_: 1, name: 'المنهج الشامل (مفردات وجمل)', gid: '77711122' },
      { index_: 2, name: 'فوائد وتصويبات لغوية', gid: '1145272262' },
    ],
  };

  /**
   * RFC-4180 compliant CSV parser (handles quoted fields, escaped quotes, and embedded newlines)
   */
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    const input = String(text || '').replace(/^\uFEFF/, '');

    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < input.length && input[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = '';
        } else if (ch === '\r') {
          if (i + 1 < input.length && input[i + 1] === '\n') i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else if (ch === '\n') {
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    // Drop trailing completely empty rows
    while (rows.length > 0 && rows[rows.length - 1].every((c) => String(c || '').trim() === '')) {
      rows.pop();
    }
    return rows;
  }

  async function fetchTab(spreadsheetId, tab) {
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
      spreadsheetId
    )}/gviz/tq?tqx=out:csv&headers=0&gid=${encodeURIComponent(tab.gid)}&_t=${Date.now()}`;

    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while fetching tab "${tab.name}"`);
    }

    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();
    if (contentType.includes('text/html') || text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      throw new Error('الشيت غير متاح للقراءة العامة — تأكد من مشاركته "أي شخص لديه الرابط: عارض"');
    }

    const parsedRows = parseCSV(text);
    return {
      index_: tab.index_,
      name: tab.name,
      data: parsedRows.map((r, idx) => ({ index_: idx, row: r })),
    };
  }

  async function fetchLiveSheetData(config = DEFAULT_SHEET_CONFIG) {
    const tabs = config.tabs || DEFAULT_SHEET_CONFIG.tabs;
    const spreadsheetId = config.spreadsheetId || DEFAULT_SHEET_CONFIG.spreadsheetId;
    const sheets = await Promise.all(tabs.map((tab) => fetchTab(spreadsheetId, tab)));
    return sheets;
  }

  /**
   * Merge locally added custom rows (from "+ إضافة كلمة") onto fresh Google Sheet data
   * while deduplicating if the user later added the same German word in the Google Sheet.
   */
  function mergeLocalAdditions(freshSheets, localAdditions) {
    if (!Array.isArray(localAdditions) || localAdditions.length === 0) {
      return freshSheets;
    }

    return freshSheets.map((sheet) => {
      if (sheet.index_ !== 1) return sheet; // Vocab sheet is index 1

      const existingGerman = new Set(
        sheet.data
          .map((r) => (Array.isArray(r.row) ? String(r.row[1] || '').trim().toLowerCase() : ''))
          .filter(Boolean)
      );

      const remainingLocal = localAdditions.filter((rowArr) => {
        const g = Array.isArray(rowArr) ? String(rowArr[1] || '').trim().toLowerCase() : '';
        return g && !existingGerman.has(g);
      });

      if (remainingLocal.length === 0) return sheet;

      const maxIdx = sheet.data.reduce((m, r) => (r.index_ > m ? r.index_ : m), -1);
      const appended = remainingLocal.map((rowArr, i) => ({
        index_: maxIdx + 1 + i,
        row: [...rowArr],
        _localOnly: true,
      }));

      return {
        ...sheet,
        data: [...sheet.data, ...appended],
      };
    });
  }

  window.SheetSync = {
    DEFAULT_SHEET_CONFIG,
    parseCSV,
    fetchLiveSheetData,
    mergeLocalAdditions,
  };
})();
