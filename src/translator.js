(function () {
  const HISTORY_KEY = 'german_trainer_translate_history_v1';
  const MAX_HISTORY = 12;

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify((list || []).slice(0, MAX_HISTORY)));
    } catch (e) {}
  }

  function addToHistory(entry) {
    const prev = loadHistory();
    const key = `${entry.from}|${entry.to}|${String(entry.query || '').trim().toLowerCase()}`;
    const filtered = prev.filter(
      (x) => `${x.from}|${x.to}|${String(x.query || '').trim().toLowerCase()}` !== key
    );
    const next = [{ ...entry, ts: Date.now() }, ...filtered].slice(0, MAX_HISTORY);
    saveHistory(next);
    return next;
  }

  function clearHistory() {
    saveHistory([]);
    return [];
  }

  function detectLikelyLang(text) {
    const s = String(text || '').trim();
    if (/[\u0600-\u06FF]/.test(s)) return 'ar';
    return 'de';
  }

  function searchLocalDictionary(query, items) {
    const q = String(query || '').trim().toLowerCase();
    if (!q || !Array.isArray(items) || items.length === 0) return [];
    const qNoArt = q.replace(/^(der|die|das)\s+/i, '').trim();

    const scored = [];
    for (const it of items) {
      const de = String(it.german || '').trim().toLowerCase();
      const deFull = `${it.articleKey ? `${it.articleKey} ` : ''}${de}`.trim();
      const ar = String(it.arabic || '').trim().toLowerCase();
      const en = String(it.english || '').trim().toLowerCase();

      let score = 0;
      if (de === q || de === qNoArt || deFull === q || ar === q || en === q) {
        score = 100;
      } else if (
        de.startsWith(qNoArt) ||
        ar.startsWith(q) ||
        en.startsWith(q)
      ) {
        score = 60;
      } else if (
        q.length >= 2 &&
        (de.includes(qNoArt) || ar.includes(q) || en.includes(q))
      ) {
        score = 30;
      }
      if (score > 0) scored.push({ item: it, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 5).map((s) => s.item);
  }

  async function tryAppsScriptTranslate({ text, from, to, to2 }) {
    const cfg = window.SheetSync && window.SheetSync.DEFAULT_SHEET_CONFIG;
    const baseUrl = cfg && cfg.appsScriptUrl;
    if (!baseUrl) return null;

    const url =
      `${baseUrl}?action=translate` +
      `&q=${encodeURIComponent(text)}` +
      `&from=${encodeURIComponent(from || '')}` +
      `&to=${encodeURIComponent(to)}` +
      (to2 ? `&to2=${encodeURIComponent(to2)}` : '') +
      `&_t=${Date.now()}`;

    const res = await fetch(url, { method: 'GET', cache: 'no-store', credentials: 'omit' });
    if (!res.ok) return null;
    const json = await res.json();
    // If Apps Script is older version (returns sheets instead of translated), fall through to MyMemory
    if (!json || !json.ok || typeof json.translated !== 'string' || !json.translated.trim()) {
      return null;
    }
    return {
      ok: true,
      provider: 'Google Translate',
      providerCode: 'google',
      translated: json.translated.trim(),
      translated2: String(json.translated2 || '').trim(),
      alternates: [],
    };
  }

  async function fetchMyMemoryPair(text, from, to) {
    const src = from || detectLikelyLang(text);
    if (src === to) return { text, alternates: [] };
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=${encodeURIComponent(`${src}|${to}`)}`;
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const rawMain = String((json && json.responseData && json.responseData.translatedText) || '').trim();
    const cleanedMain = rawMain.replace(/^[-–—]\s*/, '').trim();

    const alternates = [];
    const seen = new Set([cleanedMain.toLowerCase()]);
    if (Array.isArray(json && json.matches)) {
      for (const m of json.matches) {
        const cand = String((m && m.translation) || '')
          .replace(/^[-–—]\s*/, '')
          .trim();
        if (!cand || cand.length > 90) continue;
        const low = cand.toLowerCase();
        if (!seen.has(low) && Number(m.match || 0) >= 0.7) {
          seen.add(low);
          alternates.push(cand);
        }
        if (alternates.length >= 4) break;
      }
    }
    return { text: cleanedMain, alternates };
  }

  async function translateOnline({ text, from, to, to2 }) {
    const T = (k) => (window.AppI18n ? window.AppI18n.t(k) : k);
    const cleaned = String(text || '').trim();
    if (!cleaned) throw new Error(T('اكتب كلمة أو جملة أولاً للترجمة'));
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error(T('أنت غير متصل بالإنترنت حالياً — يمكنك البحث في قاموسك الشخصي بالأسفل.'));
    }

    // Layer 2: Try Official Google Translate via user's Apps Script
    try {
      const googleRes = await tryAppsScriptTranslate({ text: cleaned, from, to, to2 });
      if (googleRes) return googleRes;
    } catch (e) {
      // Fallback silently to Layer 3
    }

    // Layer 3: Free CORS-enabled MyMemory fallback
    const [primary, secondary] = await Promise.all([
      fetchMyMemoryPair(cleaned, from, to),
      to2 && to2 !== to && to2 !== from
        ? fetchMyMemoryPair(cleaned, from, to2).catch(() => ({ text: '', alternates: [] }))
        : Promise.resolve({ text: '', alternates: [] }),
    ]);

    if (!primary.text) {
      throw new Error(T('تعذر الحصول على ترجمة حالياً — حاول مرة أخرى'));
    }

    return {
      ok: true,
      provider: 'MyMemory',
      providerCode: 'mymemory',
      translated: primary.text,
      translated2: secondary.text || '',
      alternates: primary.alternates || [],
    };
  }

  window.AppTranslator = {
    loadHistory,
    addToHistory,
    clearHistory,
    detectLikelyLang,
    searchLocalDictionary,
    translateOnline,
  };
})();
