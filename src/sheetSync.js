(function () {
  const DEFAULT_SHEET_CONFIG = {
    spreadsheetId: '1wF_dl4ktFs53qptmjWUJF-mL8Pw4vjnk0_rN-WTvziY',
    sheetUrl:
      'https://docs.google.com/spreadsheets/d/1wF_dl4ktFs53qptmjWUJF-mL8Pw4vjnk0_rN-WTvziY/edit',
    appsScriptUrl:
      'https://script.google.com/macros/s/AKfycbzDdeaKTzwVwZg6RX-PWi6M235uWnGs3mHls2VvWV9zj7Y8kyc895abuJu07vBfOt3B/exec',
    tabs: [
      { index_: 0, name: 'الحروف والتراكيب الصوتية', gid: '0' },
      { index_: 1, name: 'المنهج الشامل (مفردات وجمل)', gid: '77711122' },
      { index_: 2, name: 'فوائد وتصويبات لغوية', gid: '1145272262' },
    ],
  };

  /**
   * RFC-4180 compliant CSV parser (fallback if Apps Script is unreachable)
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

    while (rows.length > 0 && rows[rows.length - 1].every((c) => String(c || '').trim() === '')) {
      rows.pop();
    }
    return rows;
  }

  async function fetchTabCsv(spreadsheetId, tab) {
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
      spreadsheetId
    )}/gviz/tq?tqx=out:csv&headers=0&gid=${encodeURIComponent(tab.gid)}&_t=${Date.now()}`;

    const res = await fetch(url, { method: 'GET', cache: 'no-store', credentials: 'omit' });
    if (!res.ok) throw new Error(`HTTP ${res.status} while fetching tab "${tab.name}"`);

    const text = await res.text();
    const parsedRows = parseCSV(text);
    return {
      index_: tab.index_,
      name: tab.name,
      data: parsedRows.map((r, idx) => ({ index_: idx, row: r })),
    };
  }

  async function fetchLiveSheetDataCsv(config = DEFAULT_SHEET_CONFIG) {
    const tabs = config.tabs || DEFAULT_SHEET_CONFIG.tabs;
    const spreadsheetId = config.spreadsheetId || DEFAULT_SHEET_CONFIG.spreadsheetId;
    return Promise.all(tabs.map((tab) => fetchTabCsv(spreadsheetId, tab)));
  }

  /**
   * Fetch complete cloud state (all 3 content tabs + Mistake Bank + Exam History) from Apps Script
   */
  async function fetchCloudState(config = DEFAULT_SHEET_CONFIG) {
    const url = `${config.appsScriptUrl}?_t=${Date.now()}`;
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    if (!payload || !payload.ok) {
      throw new Error((payload && payload.error) || 'CLOUD_LOAD_FAILED');
    }
    return payload;
  }

  /**
   * Send write mutation to Apps Script using text/plain (avoids CORS preflight)
   */
  async function postCloudAction(action, bodyFields, pin, config = DEFAULT_SHEET_CONFIG) {
    const res = await fetch(config.appsScriptUrl, {
      method: 'POST',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(Object.assign({ action, pin: String(pin || '') }, bodyFields || {})),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    if (!payload || !payload.ok) {
      throw new Error((payload && payload.error) || 'CLOUD_WRITE_FAILED');
    }
    return payload;
  }

  function recordTimeMs(rec) {
    if (!rec) return 0;
    const t1 = rec.lastWrongAt ? Date.parse(rec.lastWrongAt) || 0 : 0;
    const t2 = rec.lastCorrectAt ? Date.parse(rec.lastCorrectAt) || 0 : 0;
    return Math.max(t1, t2);
  }

  /**
   * Merge cloud Mistake Bank with local Mistake Bank cleanly (newer record wins per key)
   */
  function mergeMistakes(cloudMap, localMap) {
    const merged = { ...(cloudMap || {}) };
    let localHadExtra = false;

    for (const [key, localRec] of Object.entries(localMap || {})) {
      if (!localRec || !key) continue;
      const cloudRec = merged[key];
      if (!cloudRec) {
        merged[key] = localRec;
        localHadExtra = true;
      } else if (recordTimeMs(localRec) > recordTimeMs(cloudRec)) {
        merged[key] = localRec;
        localHadExtra = true;
      }
    }

    return { merged, localHadExtra };
  }

  /**
   * Merge cloud Exam History with local Exam History cleanly (union by id, newest first)
   */
  function mergeExamHistory(cloudList, localList) {
    const byId = new Map();
    let localHadExtra = false;

    for (const item of Array.isArray(cloudList) ? cloudList : []) {
      if (item && item.id != null) byId.set(String(item.id), item);
    }
    for (const item of Array.isArray(localList) ? localList : []) {
      if (item && item.id != null && !byId.has(String(item.id))) {
        byId.set(String(item.id), item);
        localHadExtra = true;
      }
    }

    const merged = Array.from(byId.values()).sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    return { merged, localHadExtra };
  }

  function mergeLocalAdditions(freshSheets, localAdditions) {
    if (!Array.isArray(localAdditions) || localAdditions.length === 0) {
      return freshSheets;
    }

    return freshSheets.map((sheet) => {
      if (sheet.index_ !== 1) return sheet;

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
    fetchLiveSheetData: fetchLiveSheetDataCsv,
    fetchCloudState,
    postCloudAction,
    mergeMistakes,
    mergeExamHistory,
    mergeLocalAdditions,
  };
})();
