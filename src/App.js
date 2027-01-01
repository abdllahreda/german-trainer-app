(function () {
  const React = window.React;
  const { useState, useMemo, useEffect, useRef } = React;
  const html = window.htm.bind(React.createElement);
  const {
    BookOpen,
    Brain,
    CheckCircle2,
    XCircle,
    Search,
    Plus,
    Pencil,
    Trash2,
    RotateCcw,
    Sparkles,
    Volume2,
    Layers,
    X,
    Eye,
    EyeOff,
    HelpCircle,
    ChevronLeft,
    ChevronRight,
    Trophy,
    History,
    Database,
    Download,
    Upload,
    RefreshCw,
    ExternalLink,
    Target,
    Flag,
    Play,
    Keyboard,
    Sun,
    Moon,
    BarChart3,
    Flame,
    LayoutGrid,
    List,
    Info,
    Home,
    Languages,
    ArrowLeftRight,
    Video,
    Clock,
    PictureInPicture2,
    Maximize2,
    Minimize2,
  } = window.AppIcons;

  const LIGHT_THEME = {
    name: 'Mint',
    fontHeading: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    fontBody: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    bg: '#F7FBF9',
    lane: '#E8F3EE',
    card: '#FFFFFF',
    fg: '#1F2D27',
    mutedText: '#52665E',
    primary: '#3D8C80',
    primaryFg: '#FFFFFF',
    accent: '#D0648A',
    borderSubtle: 'rgba(0,0,0,0.12)',
    chartPalette: ['#3D8C80', '#1BA68F', '#52B788', '#D0648A', '#E07A9E', '#6C8B84'],
    status: {
      success: { bg: '#DCFCE7', fg: '#166534' },
      warning: { bg: '#FEF3C7', fg: '#92400E' },
      danger: { bg: '#FEE2E2', fg: '#991B1B' },
      info: { bg: '#DCEAFE', fg: '#1D4ED8' },
      neutral: { bg: '#E4E7EC', fg: '#374151' },
    },
  };

  const DARK_THEME = {
    name: 'Mint Dark',
    fontHeading: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    fontBody: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    bg: '#0E1715',
    lane: '#182824',
    card: '#13201D',
    fg: '#EAF4F0',
    mutedText: '#9BB5AC',
    primary: '#46A395',
    primaryFg: '#FFFFFF',
    accent: '#E0759A',
    borderSubtle: 'rgba(255,255,255,0.14)',
    chartPalette: ['#46A395', '#2DD4BF', '#52B788', '#E0759A', '#F472B6', '#7FA99B'],
    status: {
      success: { bg: '#133524', fg: '#86EFAC' },
      warning: { bg: '#3B2C11', fg: '#FDE68A' },
      danger: { bg: '#3B181E', fg: '#FCA5A5' },
      info: { bg: '#172A46', fg: '#93C5FD' },
      neutral: { bg: '#1F2E2A', fg: '#CBD5E1' },
    },
  };

  function slug(str) {
    return (
      String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'item'
    );
  }

  function extractArticle(articleStr) {
    const s = String(articleStr || '').trim();
    if (/^der\b/i.test(s)) return 'der';
    if (/^die\b/i.test(s)) return 'die';
    if (/^das\b/i.test(s)) return 'das';
    return null;
  }

  const T = (key, vars) => (window.AppI18n ? window.AppI18n.t(key, vars) : key);
  const isRtlUi = () => (window.AppI18n ? window.AppI18n.isRtl() : true);
  const uiLocale = () => (window.AppI18n ? window.AppI18n.getLocale() : 'ar-EG');

  function getArticleStyle(article, isDark = false) {
    if (isDark) {
      if (article === 'der') return { bg: '#172A46', fg: '#93C5FD', label: T('der (مذكر)') };
      if (article === 'die') return { bg: '#3D192B', fg: '#F9A8D4', label: T('die (مؤنث)') };
      if (article === 'das') return { bg: '#133524', fg: '#86EFAC', label: T('das (محايد)') };
      return { bg: '#1F2E2A', fg: '#CBD5E1', label: T('أخرى') };
    }
    if (article === 'der') return { bg: '#DCEAFE', fg: '#1D4ED8', label: T('der (مذكر)') };
    if (article === 'die') return { bg: '#FCE7F3', fg: '#9D174D', label: T('die (مؤنث)') };
    if (article === 'das') return { bg: '#DCFCE7', fg: '#166534', label: T('das (محايد)') };
    return { bg: '#E4E7EC', fg: '#374151', label: T('أخرى') };
  }

  let speakBlankTimer = null;
  let speakEndFallbackTimer = null;
  let activeSpeechUtterance = null;

  function clearPendingSpeech() {
    if (speakBlankTimer) {
      clearTimeout(speakBlankTimer);
      speakBlankTimer = null;
    }
    if (speakEndFallbackTimer) {
      clearTimeout(speakEndFallbackTimer);
      speakEndFallbackTimer = null;
    }
    activeSpeechUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // Ignore
      }
    }
  }

  function speakGerman(text, rate = 0.92, onEnd = null) {
    const cleanText = String(text || '').trim();
    if (!cleanText) {
      if (typeof onEnd === 'function') onEnd();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (typeof onEnd === 'function') {
        speakEndFallbackTimer = setTimeout(() => {
          speakEndFallbackTimer = null;
          onEnd();
        }, 350);
      }
      return;
    }
    try {
      clearPendingSpeech();
      let finished = false;
      const notifyDone = () => {
        if (finished) return;
        finished = true;
        if (speakEndFallbackTimer) {
          clearTimeout(speakEndFallbackTimer);
          speakEndFallbackTimer = null;
        }
        activeSpeechUtterance = null;
        if (typeof onEnd === 'function') onEnd();
      };

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'de-DE';
      utterance.rate = rate;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const deVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'de-de') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
      if (deVoice) utterance.voice = deVoice;
      if (typeof onEnd === 'function') {
        utterance.onend = notifyDone;
        utterance.onerror = notifyDone;
        const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
        const estMs = Math.max(1500, Math.min(8500, Math.round((wordCount * 700 + 850) / Math.max(0.5, rate))));
        speakEndFallbackTimer = setTimeout(notifyDone, estMs);
      }
      activeSpeechUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      if (typeof onEnd === 'function') onEnd();
    }
  }

  // Detect whether a sheet/content string is predominantly Arabic vs German/Latin.
  // Text inside parentheses (e.g. "Apfel (أَپْفِل)") is ignored so German examples stay LTR
  // while Arabic explanations/notes (even when citing a German word) align cleanly RTL.
  function isArabicContent(str) {
    const raw = String(str || '').trim();
    if (!raw) return false;
    const outsideParen = raw.replace(/\([^)]*\)/g, ' ');
    const arOut = (outsideParen.match(/[\u0600-\u06FF]/g) || []).length;
    const latOut = (outsideParen.match(/[A-Za-zÄÖÜäöüß]/g) || []).length;
    if (arOut === 0) return false;
    if (latOut === 0) return true;
    const firstAr = outsideParen.search(/[\u0600-\u06FF]/);
    const firstLat = outsideParen.search(/[A-Za-zÄÖÜäöüß]/);
    return firstAr < firstLat || arOut >= latOut;
  }

  function stripLabelColon(label) {
    return String(label || '').replace(/[:：]\s*$/, '').trim();
  }

  // Speak a blanked "missing word" sentence without spoiling the answer:
  // speaks the visible chunks only, pausing silently for 600ms where "_____" appears.
  function speakGermanWithBlank(blankedText, rate = 0.92) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !blankedText) return;
    try {
      clearPendingSpeech();
      const parts = String(blankedText)
        .split(/_{2,}/)
        .map((p) => p.replace(/^[\s,;:]+|[\s]+$/g, '').trim())
        .filter((p) => /[A-Za-zÄÖÜäöüß0-9]/.test(p));
      if (parts.length === 0) return;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const deVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'de-de') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));

      const speakPart = (idx) => {
        if (idx >= parts.length) return;
        const utt = new SpeechSynthesisUtterance(parts[idx]);
        utt.lang = 'de-DE';
        utt.rate = rate;
        if (deVoice) utt.voice = deVoice;
        if (idx + 1 < parts.length) {
          utt.onend = () => {
            speakBlankTimer = setTimeout(() => {
              speakBlankTimer = null;
              speakPart(idx + 1);
            }, 600);
          };
        }
        window.speechSynthesis.speak(utt);
      };

      speakPart(0);
    } catch (e) {
      // Ignore speech synthesis errors in restricted environments
    }
  }

  function getGermanTimeGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) {
      return {
        german: 'Guten Morgen!',
        arabic: 'صباح الخير',
        ipa: 'گُوتِن مُوغْگِن [ˈɡuːtn̩ ˈmɔʁɡn̩]',
      };
    }
    if (h >= 12 && h < 18) {
      return {
        german: 'Guten Tag!',
        arabic: 'نهارك سعيد',
        ipa: 'گُوتِن تَاگ [ˈɡuːtn̩ taːk]',
      };
    }
    if (h >= 18 && h < 23) {
      return {
        german: 'Guten Abend!',
        arabic: 'مساء الخير',
        ipa: 'گُوتِن آبِنْت [ˈɡuːtn̩ ˈaːbn̩t]',
      };
    }
    return {
      german: 'Gute Nacht!',
      arabic: 'ليلة سعيدة',
      ipa: 'گُوتِه نَاخْت [ˈɡuːtə naxt]',
    };
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ── 3-Layer Semantic & Duplicate-Word Quiz Guard ────────────────────────────
  // Prevents the same German word repeated across lessons (e.g. "رجل" vs "الرجل / الزوج")
  // or synonymous Arabic/English meanings from colliding as competing quiz options
  // or unfair "false" True/False statements.
  const AR_KEEP_AL_WORDS = new Set([
    'الي',
    'الله',
    'الذي',
    'التي',
    'الذين',
    'اللذان',
    'اللتان',
    'اللواتي',
    'اللائي',
    'الان',
  ]);

  function normalizeGermanKey(str) {
    let s = String(str || '').trim().toLowerCase();
    s = s.replace(/^(der|die|das|ein|eine|einen|einem|einer|den|dem|des)\s+(?=\S)/i, '');
    s = s.replace(/[؟?!.,;:"'«»()\[\]{}–—-]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function normalizeArabicChunk(str) {
    const s = String(str || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[؟?!.,;:،؛"'«»()\[\]{}–—-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (!s) return '';
    return s
      .split(' ')
      .map((w) => {
        if (w.length >= 4 && w.startsWith('ال') && !AR_KEEP_AL_WORDS.has(w)) {
          return w.slice(2);
        }
        return w;
      })
      .join(' ')
      .trim();
  }

  function extractArabicMeaningTokens(arabicStr) {
    const tokens = new Set();
    const raw = String(arabicStr || '').trim();
    if (!raw || raw === '—') return tokens;

    const noParen = raw.replace(/\([^)]*\)/g, ' ');
    // Split synonyms on "/", "؛", ";", "|", or " أو " (never split on Arabic comma "،" inside sentences)
    const parts = noParen.split(/[/؛;|]|\s+أو\s+/);
    for (const p of parts) {
      const norm = normalizeArabicChunk(p);
      if (norm.length >= 2) tokens.add(norm);
    }
    const fullNoParen = normalizeArabicChunk(noParen);
    if (fullNoParen.length >= 2) tokens.add(fullNoParen);
    const fullWithParen = normalizeArabicChunk(raw);
    if (fullWithParen.length >= 2) tokens.add(fullWithParen);
    return tokens;
  }

  function extractEnglishMeaningTokens(englishStr) {
    const tokens = new Set();
    const raw = String(englishStr || '').trim();
    if (!raw || raw === '—') return tokens;

    const noParen = raw.replace(/\([^)]*\)/g, ' ');
    const parts = noParen.split(/[/;|]/);
    for (const p of parts) {
      let norm = p
        .toLowerCase()
        .replace(/[?!.,;:"'()\[\]{}–—-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      norm = norm.replace(/^(the|a|an|to)\s+(?=\S)/, '').trim();
      if (norm.length >= 2) tokens.add(norm);
    }
    return tokens;
  }

  function setsOverlap(setA, setB) {
    if (!setA || !setB || setA.size === 0 || setB.size === 0) return false;
    const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
    for (const val of smaller) {
      if (larger.has(val)) return true;
    }
    return false;
  }

  function buildQuizSemanticsIndex(allItems) {
    const metaByItem = new WeakMap();
    const pooledByGermanKey = new Map();

    for (const it of allItems) {
      const deKey = normalizeGermanKey(it.german);
      const arTokens = extractArabicMeaningTokens(it.arabic);
      const enTokens = extractEnglishMeaningTokens(it.english);
      metaByItem.set(it, { deKey, arTokens, enTokens });

      if (deKey) {
        let bucket = pooledByGermanKey.get(deKey);
        if (!bucket) {
          bucket = { arTokens: new Set(), enTokens: new Set() };
          pooledByGermanKey.set(deKey, bucket);
        }
        for (const t of arTokens) bucket.arTokens.add(t);
        for (const t of enTokens) bucket.enTokens.add(t);
      }
    }

    const getMeta = (it) => {
      let m = metaByItem.get(it);
      if (!m) {
        m = {
          deKey: normalizeGermanKey(it?.german),
          arTokens: extractArabicMeaningTokens(it?.arabic),
          enTokens: extractEnglishMeaningTokens(it?.english),
        };
        if (it && typeof it === 'object') metaByItem.set(it, m);
      }
      return m;
    };

    const getTargetForbidden = (targetItem) => {
      const m = getMeta(targetItem);
      const pooled = m.deKey ? pooledByGermanKey.get(m.deKey) : null;
      return {
        deKey: m.deKey,
        arTokens: new Set([...m.arTokens, ...(pooled ? pooled.arTokens : [])]),
        enTokens: new Set([...m.enTokens, ...(pooled ? pooled.enTokens : [])]),
      };
    };

    const conflictsWithUsed = (cand, usedDeKeys, usedArTokens, usedEnTokens) => {
      const cm = getMeta(cand);
      if (cm.deKey && usedDeKeys.has(cm.deKey)) return true;
      if (setsOverlap(cm.arTokens, usedArTokens)) return true;
      if (setsOverlap(cm.enTokens, usedEnTokens)) return true;
      return false;
    };

    const markUsed = (cand, usedDeKeys, usedArTokens, usedEnTokens) => {
      const cm = getMeta(cand);
      if (cm.deKey) usedDeKeys.add(cm.deKey);
      for (const t of cm.arTokens) usedArTokens.add(t);
      for (const t of cm.enTokens) usedEnTokens.add(t);
    };

    return { getMeta, getTargetForbidden, conflictsWithUsed, markUsed };
  }

  // Expose semantic helpers for quick diagnostics / verification
  if (typeof window !== 'undefined') {
    window.__QuizSemantics = {
      normalizeGermanKey,
      normalizeArabicChunk,
      extractArabicMeaningTokens,
      extractEnglishMeaningTokens,
      setsOverlap,
      buildQuizSemanticsIndex,
    };
  }

  // Smart German Writing / Dictation Evaluator
  const GERMAN_SPECIAL_KEYS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

  function cleanGermanCompare(str) {
    return String(str || '')
      .trim()
      .replace(/[؟?!.,;:]+$/g, '')
      .replace(/\s+/g, ' ');
  }

  function stripGermanSpecials(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/ß/g, 'ss');
  }

  function evaluateGermanWriting(rawInput, item) {
    const userClean = cleanGermanCompare(rawInput);
    const targetWord = cleanGermanCompare(item.german);
    const targetWithArt = item.articleKey ? `${item.articleKey} ${targetWord}` : targetWord;

    if (!userClean) {
      return { isCorrect: false, revealed: true, note: null, expected: targetWithArt };
    }

    // 1. Exact match (with or without article)
    if (userClean === targetWord || userClean === targetWithArt) {
      return { isCorrect: true, capTip: false, note: null, expected: targetWithArt };
    }

    // 2. Case-insensitive match (check Großschreibung for capitalized nouns)
    const uLow = userClean.toLowerCase();
    const wLow = targetWord.toLowerCase();
    const aLow = targetWithArt.toLowerCase();
    if (uLow === wLow || uLow === aLow) {
      const startsUpper = /^[A-ZÄÖÜ]/.test(targetWord);
      const userNounPart = uLow === aLow && item.articleKey ? userClean.slice(item.articleKey.length + 1) : userClean;
      const missedCapital = startsUpper && userNounPart && !/^[A-ZÄÖÜ]/.test(userNounPart);
      return {
        isCorrect: true,
        capTip: missedCapital,
        note: missedCapital
          ? T('تذكير مهم (Großschreibung): إجابتك صحيحة، لكن الأسماء في الألمانية تبدأ دائماً بحرف كبير: {w}', { w: targetWithArt })
          : null,
        expected: targetWithArt,
      };
    }

    // 3. Correct noun spelling, wrong article (e.g., "die Apfel" instead of "der Apfel")
    if (item.articleKey) {
      const artMatch = userClean.match(/^(der|die|das)\s+(.+)$/i);
      if (artMatch && artMatch[2].toLowerCase() === wLow && artMatch[1].toLowerCase() !== item.articleKey) {
        return {
          isCorrect: false,
          note: T('كتابة الكلمة صحيحة، لكن أداة التعريف غير صحيحة! الصواب: {w}', { w: targetWithArt }),
          expected: targetWithArt,
        };
      }
    }

    // 4. Missed Umlaut / Eszett
    const uStrip = stripGermanSpecials(userClean);
    if (uStrip === stripGermanSpecials(targetWord) || uStrip === stripGermanSpecials(targetWithArt)) {
      return {
        isCorrect: false,
        note: T('انتبه لحروف الإمالة (ä / ö / ü / ß)! استخدم شريط الحروف الألمانية بالأسفل — الصواب: {w}', { w: targetWithArt }),
        expected: targetWithArt,
      };
    }

    return { isCorrect: false, note: null, expected: targetWithArt };
  }

  function buildWritingHint(item) {
    const word = cleanGermanCompare(item.german);
    if (!word) return '';
    const maskedWords = word.split(' ').map((w) => {
      if (w.length <= 1) return w;
      return `${w[0]}${'_'.repeat(Math.min(w.length - 1, 8))}`;
    });
    return `${item.articleKey ? `${item.articleKey} ` : ''}${maskedWords.join(' ')}`;
  }

  // Dynamic font size for question target text so short words look bold and long sentences never bloat the box
  function getTargetFontClass(text) {
    const len = String(text || '').trim().length;
    if (len <= 14) return 'text-2xl sm:text-3xl leading-tight';
    if (len <= 28) return 'text-xl sm:text-2xl leading-snug';
    if (len <= 48) return 'text-base sm:text-xl leading-snug';
    return 'text-sm sm:text-lg leading-relaxed';
  }

  // Golden Sweet Spot flexible width for Summary cards: max 3-4 spacious cards/row on Laptop, 2 for long sentences
  function getFlexCardBasis(item, showAllDetails, showEnglish) {
    if (showAllDetails) return '360px';
    const germanLen = `${item.articleKey ? `${item.articleKey} ` : ''}${item.german || ''}`.trim().length;
    const englishLen = showEnglish ? String(item.english || '').trim().length : 0;
    const arabicLen = String(item.arabic || '').trim().length;
    const ipaLen = String(item.ipa || '').trim().length;
    const weight = Math.max(germanLen * 1.15, englishLen * 0.95, arabicLen * 0.95, ipaLen * 0.72);
    if (weight <= 22) return '272px'; // Max 4 spacious cards/row on 1280px
    if (weight <= 38) return '355px'; // 3 spacious cards/row on 1280px
    return '490px'; // 2 wide cards/row for long sentences
  }

  // Smart semantic coloring for the Information (ⓘ) note trigger & popover
  // - Calm borderless/transparent rest state (no outer circle at rest; soft circular halo blooms on hover/open)
  // - Correction / Warning notes (تصويب / خطأ / انتبه...) → Warm Amber
  // - Standard linguistic / pronunciation info notes → Calm Info Sky-Blue
  // - Sheet-only reference details → Calm Neutral Mint-Slate
  function getNoteToneStyle(item, isDark, isOpen) {
    const combined = `${item?.sheetMeaning || ''} ${item?.notes || ''}`;
    const isCorrection = /تصويب|تصحيح|خطأ|خاطئ|الخلط|انتبه|احذر|تحذير/.test(combined);
    const hasNotes = Boolean(item?.notes && String(item.notes).trim());

    if (isCorrection) {
      return {
        kind: 'correction',
        label: T('تصويب هام'),
        title: T('تصويب وتنبيه لغوي هام'),
        btnStyle: isOpen
          ? {
              backgroundColor: '#D97706',
              color: '#FFFFFF',
              borderColor: '#D97706',
            }
          : {
              backgroundColor: 'transparent',
              color: isDark ? '#F5B942' : '#C2680B',
              borderColor: 'transparent',
              '--note-hover-bg': isDark ? 'rgba(245, 158, 11, 0.22)' : '#FEF3C7',
              '--note-hover-border': isDark ? 'rgba(251, 191, 36, 0.42)' : 'rgba(217, 119, 6, 0.34)',
              '--note-hover-color': isDark ? '#FCD34D' : '#B45309',
            },
        accentColor: isDark ? '#FCD34D' : '#B45309',
        borderColor: isDark ? 'rgba(251, 191, 36, 0.55)' : '#D97706',
      };
    }

    if (hasNotes) {
      return {
        kind: 'info',
        label: T('ملاحظة'),
        title: T('معلومة وملاحظة لغوية'),
        btnStyle: isOpen
          ? {
              backgroundColor: '#0284C7',
              color: '#FFFFFF',
              borderColor: '#0284C7',
            }
          : {
              backgroundColor: 'transparent',
              color: isDark ? '#6FAFD4' : '#4B8CB8',
              borderColor: 'transparent',
              '--note-hover-bg': isDark ? 'rgba(56, 189, 248, 0.2)' : '#E0F2FE',
              '--note-hover-border': isDark ? 'rgba(125, 211, 252, 0.36)' : 'rgba(2, 132, 199, 0.28)',
              '--note-hover-color': isDark ? '#7DD3FC' : '#0369A1',
            },
        accentColor: isDark ? '#7DD3FC' : '#0369A1',
        borderColor: isDark ? 'rgba(125, 211, 252, 0.52)' : '#0284C7',
      };
    }

    return {
      kind: 'sheet',
      label: T('ملاحظة'),
      title: T('تفاصيل الورقة'),
      btnStyle: isOpen
        ? {
            backgroundColor: isDark ? '#46A395' : '#3D8C80',
            color: '#FFFFFF',
            borderColor: isDark ? '#46A395' : '#3D8C80',
          }
        : {
            backgroundColor: 'transparent',
            color: isDark ? '#7FA196' : '#6F867E',
            borderColor: 'transparent',
            '--note-hover-bg': isDark ? 'rgba(148, 163, 184, 0.18)' : '#EEF4F2',
            '--note-hover-border': isDark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(61, 140, 128, 0.24)',
            '--note-hover-color': isDark ? '#A6C2B9' : '#3D8C80',
          },
      accentColor: isDark ? '#8CE0D0' : '#3D8C80',
      borderColor: isDark ? 'rgba(70, 163, 149, 0.55)' : '#3D8C80',
    };
  }

  // Render Arabic phonetic text + isolated LTR IPA brackets so [ˈʔapfl̩] never flips in RTL
  function renderPhoneticText(text) {
    if (!text) return '—';
    const str = String(text);
    const parts = str.split(/(\[[^\]]+\]|\/[^/]+\/)/g);
    if (parts.length === 1) return str;
    return parts.map((part, idx) => {
      if (!part) return null;
      if ((part.startsWith('[') && part.endsWith(']')) || (part.startsWith('/') && part.endsWith('/'))) {
        return html`<span key=${idx} dir="ltr" className="ipa-ltr font-mono text-[0.92em] mx-1">${part}</span>`;
      }
      return part;
    });
  }

  function getLessonMeta(rawName) {
    if (window.VideoStudio && typeof window.VideoStudio.parseLessonMeta === 'function') {
      return window.VideoStudio.parseLessonMeta(rawName);
    }
    const raw = String(rawName || '').trim();
    const cleanName = raw.replace(/\s*\([^)]*\)\s*$/, '').trim() || raw;
    return {
      raw,
      cleanName,
      hasTimeRange: false,
      startSeconds: null,
      endSeconds: null,
      startLabel: '',
      endLabel: '',
      rangeLabel: '',
    };
  }

  function cleanLesson(rawName) {
    return getLessonMeta(rawName).cleanName;
  }

  function formatMultiFilterLabel(arr, allText, mapFn = null) {
    if (!Array.isArray(arr) || arr.length === 0) return allText;
    const mapped = mapFn ? arr.map(mapFn) : arr;
    const sep = isRtlUi() ? '، ' : ', ';
    if (mapped.length === 1) return mapped[0];
    if (mapped.length === 2) return `${mapped[0]}${sep}${mapped[1]}`;
    return `${mapped[0]}${sep}${mapped[1]} (+${mapped.length - 2})`;
  }

  // Reusable Multi-Select Dropdown (position: fixed so it NEVER clips inside sticky/scrollable mobile bars)
  function MultiSelectDropdown({
    allLabel,
    selected,
    options,
    onChange,
    theme,
    isDark,
    maxWidthClass = 'max-w-[175px] sm:max-w-[215px]',
  }) {
    const [open, setOpen] = useState(false);
    const [filterText, setFilterText] = useState('');
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 260, maxHeight: 300 });
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    const selectedArr = Array.isArray(selected) ? selected : [];
    const selectedSet = useMemo(() => new Set(selectedArr), [selectedArr]);

    const computePos = () => {
      const el = triggerRef.current;
      if (!el || typeof window === 'undefined') return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const width = Math.min(280, Math.max(220, vw - 20));
      let left = rect.right - width;
      if (left < 10) left = 10;
      if (left + width > vw - 10) left = Math.max(10, vw - width - 10);
      const spaceBelow = vh - rect.bottom - 14;
      const spaceAbove = rect.top - 14;
      const openUp = spaceBelow < 210 && spaceAbove > spaceBelow;
      const maxHeight = Math.max(180, Math.min(320, openUp ? spaceAbove : spaceBelow));
      const top = openUp ? Math.max(10, rect.top - maxHeight - 6) : rect.bottom + 6;
      setMenuPos({ top, left, width, maxHeight });
    };

    useEffect(() => {
      if (!open) return;
      computePos();
      const onDocClick = (e) => {
        if (
          triggerRef.current &&
          triggerRef.current.contains(e.target)
        ) {
          return;
        }
        if (menuRef.current && menuRef.current.contains(e.target)) {
          return;
        }
        setOpen(false);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') setOpen(false);
      };
      const onWinChange = () => computePos();
      document.addEventListener('mousedown', onDocClick);
      document.addEventListener('keydown', onKey);
      window.addEventListener('resize', onWinChange);
      window.addEventListener('scroll', onWinChange, true);
      return () => {
        document.removeEventListener('mousedown', onDocClick);
        document.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onWinChange);
        window.removeEventListener('scroll', onWinChange, true);
      };
    }, [open]);

    const toggleVal = (val) => {
      if (selectedSet.has(val)) {
        onChange(selectedArr.filter((v) => v !== val));
      } else {
        onChange([...selectedArr, val]);
      }
    };

    const filteredOpts = useMemo(() => {
      const q = filterText.trim().toLowerCase();
      if (!q) return options;
      return options.filter((o) => String(o.label || '').toLowerCase().includes(q));
    }, [options, filterText]);

    const triggerLabel = useMemo(() => {
      if (selectedArr.length === 0) return allLabel;
      const firstOpt = options.find((o) => o.value === selectedArr[0]);
      const firstText = firstOpt ? firstOpt.label : selectedArr[0];
      if (selectedArr.length === 1) return firstText;
      return `${firstText} +${selectedArr.length - 1}`;
    }, [selectedArr, options, allLabel]);

    const isActive = selectedArr.length > 0;

    return html`
      <div className="relative inline-block shrink-0">
        <button
          ref=${triggerRef}
          type="button"
          onClick=${() => {
            if (!open) setFilterText('');
            setOpen((prev) => !prev);
          }}
          style=${
            isActive
              ? {
                  backgroundColor: theme.lane,
                  borderColor: theme.primary,
                  color: theme.primary,
                }
              : {
                  backgroundColor: theme.card,
                  borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)',
                  color: theme.fg,
                }
          }
          className=${`inline-flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap ${maxWidthClass}`}
          title=${isActive ? T('المحدد ({n}): {list}', { n: selectedArr.length, list: selectedArr.join(isRtlUi() ? '، ' : ', ') }) : allLabel}
        >
          <span className="truncate">${triggerLabel}</span>
          ${isActive &&
          html`
            <span
              style=${{ backgroundColor: theme.primary, color: '#FFFFFF' }}
              className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none shrink-0"
            >
              ${selectedArr.length}
            </span>
          `}
          <span className="text-[10px] opacity-70 shrink-0">${open ? '▲' : '▼'}</span>
        </button>

        ${open &&
        window.ReactDOM &&
        window.ReactDOM.createPortal(
          html`
            <div
              ref=${menuRef}
              dir=${isRtlUi() ? 'rtl' : 'ltr'}
              style=${{
                position: 'fixed',
                top: `${menuPos.top}px`,
                left: `${menuPos.left}px`,
                width: `${menuPos.width}px`,
                maxHeight: `${menuPos.maxHeight}px`,
                backgroundColor: theme.card,
                borderColor: isDark ? 'rgba(70, 163, 149, 0.45)' : 'rgba(61, 140, 128, 0.35)',
                zIndex: 70,
              }}
              className="rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
            >
              <!-- Top quick bar -->
              <div
                style=${{ backgroundColor: theme.lane }}
                className="px-3 py-2 flex items-center justify-between gap-2 border-b border-black/[0.08] shrink-0"
              >
                <button
                  type="button"
                  onClick=${() => onChange([])}
                  style=${{ color: theme.primary }}
                  className="text-xs font-bold hover:underline whitespace-nowrap"
                >
                  ${selectedArr.length === 0 ? T('✓ الكل محدد') : T('اختيار الكل (مسح)')}
                </button>
                <button
                  type="button"
                  onClick=${() => setOpen(false)}
                  style=${{ backgroundColor: theme.primary, color: '#FFFFFF' }}
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold whitespace-nowrap"
                >
                  ${T('تم')}
                </button>
              </div>

              <!-- Instant search when list has > 8 options -->
              ${options.length > 8 &&
              html`
                <div className="p-2 border-b border-black/[0.07] shrink-0">
                  <input
                    type="text"
                    value=${filterText}
                    onChange=${(e) => setFilterText(e.target.value)}
                    placeholder=${T('ابحث داخل القائمة...')}
                    className="w-full px-2.5 py-1 rounded-lg border border-black/[0.12] text-xs focus:outline-none focus:border-teal-600"
                  />
                </div>
              `}

              <!-- Scrollable multi-select checkbox list -->
              <div className="overflow-y-auto p-1.5 space-y-0.5 flex-1">
                ${filteredOpts.length === 0
                  ? html`<div className="text-xs text-slate-400 text-center py-4">${T('لا توجد نتائج')}</div>`
                  : filteredOpts.map((opt) => {
                      const checked = selectedSet.has(opt.value);
                      return html`
                        <label
                          key=${opt.value}
                          style=${
                            checked
                              ? { backgroundColor: theme.lane, color: theme.primary }
                              : { color: theme.fg }
                          }
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs sm:text-[13px] font-semibold cursor-pointer hover:bg-black/[0.04] transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              checked=${checked}
                              onChange=${() => toggleVal(opt.value)}
                              style=${{ accentColor: theme.primary }}
                              className="w-3.5 h-3.5 rounded shrink-0"
                            />
                            <span className="truncate">${opt.label}</span>
                          </div>
                          ${typeof opt.count === 'number' &&
                          html`
                            <span className="text-[11px] font-mono opacity-65 shrink-0">
                              (${opt.count})
                            </span>
                          `}
                        </label>
                      `;
                    })}
              </div>
            </div>
          `,
          document.body
        )}
      </div>
    `;
  }

  function App({
    data,
    updateItem,
    deleteItem,
    insertItem,
    onResetSnapshot,
    onImportBackup,
    syncState,
    onSyncNow,
    onToggleAutoSync,
    mistakesMap,
    setMistakesMap,
    examHistory,
    setExamHistory,
    cloudPin,
    cloudSaving,
    onActivatePin,
    onClearPin,
    themeMode,
    onToggleTheme,
    uiLang,
    onChangeLang,
    progress,
    setProgress,
    videos,
    setVideos,
  }) {
    const isDark = themeMode === 'dark';
    const isRtl = uiLang === 'ar';
    const THEME = isDark ? DARK_THEME : LIGHT_THEME;
    const { headerRef, controlsHidden, isScrolled } = window.useStickyHeader();

    const [activeTab, setActiveTab] = useState('home'); // 'home' | 'progress' | 'quiz' | 'mistakes' | 'summary' | 'phonetics' | 'notes'
    const [phoneticsSearch, setPhoneticsSearch] = useState('');
    const [phoneticsSection, setPhoneticsSection] = useState('الكل');
    const [notesLesson, setNotesLesson] = useState('الكل');
    const [quizFormat, setQuizFormat] = useState('smart'); // 'smart' | 'all' | 'exam25' | 'mistakes'
    const [smartRoundNumber, setSmartRoundNumber] = useState(1);
    const [smartRoundFinished, setSmartRoundFinished] = useState(false);
    const [quizFinished, setQuizFinished] = useState(false);
    const smartRoundHistoryRef = useRef({}); // { [wordKey]: string[] of already-asked question types }
    const [listeningRevealed, setListeningRevealed] = useState(false);
    const [isListeningPlaying, setIsListeningPlaying] = useState(false);
    const listeningOptionsRef = useRef(null);
    const listeningPlayTokenRef = useRef(0);

    // Immersive UI Translation Helper (Arabic meaning + German audio peek when UI is DE / EN)
    const UI_HINT_STORAGE_KEY = 'german_trainer_ui_hint_mode_v1';
    const [uiHintMode, setUiHintMode] = useState(() => {
      try {
        const saved = localStorage.getItem(UI_HINT_STORAGE_KEY);
        if (saved === 'hover' || saved === 'alt' || saved === 'off') return saved;
      } catch (e) {}
      return 'hover';
    });
    const handleChangeUiHintMode = (mode) => {
      const valid = mode === 'alt' || mode === 'off' ? mode : 'hover';
      setUiHintMode(valid);
      setUiPeek(null);
      try {
        localStorage.setItem(UI_HINT_STORAGE_KEY, valid);
      } catch (e) {}
    };
    const [uiPeek, setUiPeek] = useState(null);
    const uiPeekHoverElRef = useRef(null);
    const uiPeekStashedRef = useRef(null);
    const uiPeekOverPillRef = useRef(false);
    const uiPeekShowTimerRef = useRef(null);
    const uiPeekHideTimerRef = useRef(null);
    const uiPeekTouchTimerRef = useRef(null);
    const uiPeekSuppressClickUntilRef = useRef(0);

    const restoreStashedUiPeekTitle = () => {
      const st = uiPeekStashedRef.current;
      if (st && st.el) {
        try {
          if (st.el.getAttribute('data-stashed-title') !== null) {
            st.el.setAttribute('title', st.title);
            st.el.removeAttribute('data-stashed-title');
          }
        } catch (e) {}
      }
      uiPeekStashedRef.current = null;
    };

    const clearUiPeekTimers = () => {
      if (uiPeekShowTimerRef.current) {
        clearTimeout(uiPeekShowTimerRef.current);
        uiPeekShowTimerRef.current = null;
      }
      if (uiPeekHideTimerRef.current) {
        clearTimeout(uiPeekHideTimerRef.current);
        uiPeekHideTimerRef.current = null;
      }
      if (uiPeekTouchTimerRef.current) {
        clearTimeout(uiPeekTouchTimerRef.current);
        uiPeekTouchTimerRef.current = null;
      }
    };

    const dismissUiPeek = () => {
      clearUiPeekTimers();
      restoreStashedUiPeekTitle();
      setUiPeek(null);
    };

    useEffect(() => {
      if (uiLang === 'ar' || uiHintMode === 'off' || !window.AppI18n || !window.AppI18n.lookupArabicForText) {
        dismissUiPeek();
        return;
      }

      const resolvePeekFromNode = (startNode) => {
        if (!startNode || startNode.nodeType !== 1) return null;
        if (startNode.closest && (startNode.closest('[data-ui-peek-pill="true"]') || startNode.closest('[data-ui-peek-ignore="true"]'))) {
          return null;
        }
        let el = startNode;
        for (let depth = 0; depth < 5 && el && el !== document.body; depth++) {
          const tag = el.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION' || tag === 'IFRAME') {
            return null;
          }
          // 1. Direct compact text content match
          const interactiveCount = el.querySelectorAll ? el.querySelectorAll('button, a, input, select').length : 0;
          const isLeafLike = tag === 'BUTTON' || tag === 'A' || interactiveCount <= 1;
          if (isLeafLike) {
            const rawText = String(el.textContent || '').replace(/\s+/g, ' ').trim();
            if (rawText && rawText.length <= 180) {
              const hit = window.AppI18n.lookupArabicForText(rawText, uiLang);
              if (hit) {
                const anchor = el.closest('button, a') || el;
                return { anchor, arabic: hit.arabic, sourceText: hit.sourceText };
              }
            }
          }
          // 2. Tooltip / aria-label match (great for icon-only buttons like Settings, Dark Mode, Sync, Close)
          const attrText =
            el.getAttribute('data-stashed-title') || el.getAttribute('title') || el.getAttribute('aria-label') || '';
          if (attrText) {
            const hit = window.AppI18n.lookupArabicForText(attrText, uiLang);
            if (hit) {
              return { anchor: el, arabic: hit.arabic, sourceText: hit.sourceText };
            }
          }
          el = el.parentElement;
        }
        return null;
      };

      const showPeekForMatch = (match) => {
        if (!match || !match.anchor || !match.anchor.isConnected) return;
        const rect = match.anchor.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        restoreStashedUiPeekTitle();
        const existingTitle = match.anchor.getAttribute('title');
        if (existingTitle) {
          match.anchor.setAttribute('data-stashed-title', existingTitle);
          match.anchor.removeAttribute('title');
          uiPeekStashedRef.current = { el: match.anchor, title: existingTitle };
        }

        const vw = window.innerWidth || document.documentElement.clientWidth || 390;
        const estHalfW = Math.min(175, Math.max(78, match.arabic.length * 4.4 + (uiLang === 'de' ? 46 : 24)));
        const centerX = rect.left + rect.width / 2;
        const clampedLeft = Math.max(10 + estHalfW, Math.min(vw - 10 - estHalfW, centerX));
        const showAbove = rect.top >= 58;

        setUiPeek({
          arabic: match.arabic,
          sourceText: match.sourceText,
          left: Math.round(clampedLeft),
          top: Math.round(showAbove ? rect.top - 8 : rect.bottom + 8),
          placement: showAbove ? 'above' : 'below',
        });
      };

      const scheduleHide = (delayMs = 240) => {
        if (uiPeekHideTimerRef.current) clearTimeout(uiPeekHideTimerRef.current);
        uiPeekHideTimerRef.current = setTimeout(() => {
          uiPeekHideTimerRef.current = null;
          if (!uiPeekOverPillRef.current) {
            restoreStashedUiPeekTitle();
            setUiPeek(null);
          }
        }, delayMs);
      };

      const handleMouseOver = (e) => {
        const target = e.target;
        if (target && target.closest && target.closest('[data-ui-peek-pill="true"]')) {
          if (uiPeekHideTimerRef.current) {
            clearTimeout(uiPeekHideTimerRef.current);
            uiPeekHideTimerRef.current = null;
          }
          return;
        }
        uiPeekHoverElRef.current = target;
        if (uiPeekShowTimerRef.current) {
          clearTimeout(uiPeekShowTimerRef.current);
          uiPeekShowTimerRef.current = null;
        }

        const match = resolvePeekFromNode(target);
        if (!match) {
          scheduleHide(220);
          return;
        }

        if (uiHintMode === 'alt') {
          if (!e.altKey) {
            scheduleHide(180);
            return;
          }
          if (uiPeekHideTimerRef.current) {
            clearTimeout(uiPeekHideTimerRef.current);
            uiPeekHideTimerRef.current = null;
          }
          uiPeekShowTimerRef.current = setTimeout(() => {
            uiPeekShowTimerRef.current = null;
            showPeekForMatch(match);
          }, 120);
          return;
        }

        // 'hover' mode: calm 550ms hover pause so normal mouse movement has zero noise
        if (uiPeekHideTimerRef.current) {
          clearTimeout(uiPeekHideTimerRef.current);
          uiPeekHideTimerRef.current = null;
        }
        uiPeekShowTimerRef.current = setTimeout(() => {
          uiPeekShowTimerRef.current = null;
          showPeekForMatch(match);
        }, 550);
      };

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          dismissUiPeek();
          return;
        }
        if (uiHintMode === 'alt' && e.key === 'Alt' && uiPeekHoverElRef.current) {
          const match = resolvePeekFromNode(uiPeekHoverElRef.current);
          if (match) {
            if (uiPeekHideTimerRef.current) {
              clearTimeout(uiPeekHideTimerRef.current);
              uiPeekHideTimerRef.current = null;
            }
            showPeekForMatch(match);
          }
        }
      };

      const handleKeyUp = (e) => {
        if (uiHintMode === 'alt' && e.key === 'Alt') {
          if (uiPeekShowTimerRef.current) {
            clearTimeout(uiPeekShowTimerRef.current);
            uiPeekShowTimerRef.current = null;
          }
          scheduleHide(240);
        }
      };

      const handleScroll = () => {
        dismissUiPeek();
      };

      const handleClickCapture = (e) => {
        if (e.target && e.target.closest && e.target.closest('[data-ui-peek-pill="true"]')) {
          return;
        }
        if (Date.now() < uiPeekSuppressClickUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        dismissUiPeek();
      };

      // Mobile / Touch: gentle 450ms Long-Press shows Arabic meaning without triggering button click
      let touchStartX = 0;
      let touchStartY = 0;
      const handleTouchStart = (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const target = e.target;
        if (target && target.closest && target.closest('[data-ui-peek-pill="true"]')) return;
        if (uiPeekTouchTimerRef.current) clearTimeout(uiPeekTouchTimerRef.current);
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        const match = resolvePeekFromNode(target);
        if (!match) {
          dismissUiPeek();
          return;
        }
        uiPeekTouchTimerRef.current = setTimeout(() => {
          uiPeekTouchTimerRef.current = null;
          uiPeekSuppressClickUntilRef.current = Date.now() + 750;
          showPeekForMatch(match);
        }, 450);
      };

      const handleTouchMove = (e) => {
        if (!uiPeekTouchTimerRef.current || !e.touches || e.touches.length !== 1) return;
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > 10 || dy > 10) {
          clearTimeout(uiPeekTouchTimerRef.current);
          uiPeekTouchTimerRef.current = null;
        }
      };

      const handleTouchEnd = () => {
        if (uiPeekTouchTimerRef.current) {
          clearTimeout(uiPeekTouchTimerRef.current);
          uiPeekTouchTimerRef.current = null;
        }
      };

      document.addEventListener('mouseover', handleMouseOver, { passive: true });
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('keyup', handleKeyUp);
      window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
      document.addEventListener('click', handleClickCapture, true);
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchmove', handleTouchMove, { passive: true });
      document.addEventListener('touchend', handleTouchEnd, { passive: true });
      document.addEventListener('touchcancel', handleTouchEnd, { passive: true });

      return () => {
        dismissUiPeek();
        document.removeEventListener('mouseover', handleMouseOver);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('scroll', handleScroll, true);
        document.removeEventListener('click', handleClickCapture, true);
        document.removeEventListener('touchstart', handleTouchStart);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
        document.removeEventListener('touchcancel', handleTouchEnd);
      };
    }, [uiLang, uiHintMode]);

    const [quizQuestionType, setQuizQuestionType] = useState([]); // [] = all types
    const [quizLessonFilter, setQuizLessonFilter] = useState([]); // [] = all lessons
    const [quizCategoryFilter, setQuizCategoryFilter] = useState([]); // [] = all categories
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [tfFollowUpActive, setTfFollowUpActive] = useState(false);
    const [tfFollowUpAnswer, setTfFollowUpAnswer] = useState(null);
    const [builtTokens, setBuiltTokens] = useState([]);
    const [writingInput, setWritingInput] = useState('');
    const [writingResult, setWritingResult] = useState(null);
    const [writingHintShown, setWritingHintShown] = useState(false);
    const writingInputRef = useRef(null);
    const quizCardRef = useRef(null);
    const tfFollowUpRef = useRef(null);
    const feedbackPanelRef = useRef(null);
    const [quizStats, setQuizStats] = useState({ correct: 0, total: 0, streak: 0 });
    const [quizSeed, setQuizSeed] = useState(1);
    const [examFinished, setExamFinished] = useState(false);
    const [questionSnapshots, setQuestionSnapshots] = useState({});
    const [highestQuestionIndex, setHighestQuestionIndex] = useState(0);
    const navigatingHistoryRef = useRef(false);

    // Mistake Bank UI state
    const [mistakesSessionKeys, setMistakesSessionKeys] = useState([]);
    const [lastMistakeEvent, setLastMistakeEvent] = useState(null);
    const [mistakeStatusFilter, setMistakeStatusFilter] = useState('active'); // 'active' | 'mastered' | 'all'
    const [mistakeLessonFilter, setMistakeLessonFilter] = useState('الكل');
    const [mistakeSearch, setMistakeSearch] = useState('');
    const [mistakeSort, setMistakeSort] = useState('count'); // 'count' | 'recent'
    const [pinInput, setPinInput] = useState('');
    const [pinBusy, setPinBusy] = useState(false);
    const [pinError, setPinError] = useState('');

    // Summary & Explorer state
    const [searchQuery, setSearchQuery] = useState('');
    // Summary & Explorer state (multi-select arrays: [] = all)
    const [selectedCategory, setSelectedCategory] = useState([]);
    const [selectedLesson, setSelectedLesson] = useState([]);
    const [selectedArticleFilter, setSelectedArticleFilter] = useState([]);
    const [flashcardMode, setFlashcardMode] = useState(false);
    const [revealedCards, setRevealedCards] = useState({});
    const [showAllCardDetails, setShowAllCardDetails] = useState(false);
    const [showEnglish, setShowEnglish] = useState(true);
    const [showCardMetaTags, setShowCardMetaTags] = useState(false);
    const [summaryViewMode, setSummaryViewMode] = useState('cards'); // 'cards' | 'list'
    const [activeNotePopover, setActiveNotePopover] = useState(null); // { idx, flipUp, alignRight, pinned }
    const [quizMetaPopover, setQuizMetaPopover] = useState(null); // { flipUp, alignRight, pinned }
    const [optionInfoPopover, setOptionInfoPopover] = useState(null); // { key, flipUp, alignRight, pinned }
    const [deckItemsVersion, setDeckItemsVersion] = useState(0);

    // Drawer / CRUD & Data Manager modal state
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [dataModalOpen, setDataModalOpen] = useState(false);
    const [translatorOpen, setTranslatorOpen] = useState(false);
    const [trQuery, setTrQuery] = useState('');
    const [trFrom, setTrFrom] = useState('de'); // 'de' | 'ar' | 'en'
    const [trTo, setTrTo] = useState('ar'); // 'ar' | 'de' | 'en'
    const [trLoading, setTrLoading] = useState(false);
    const [trError, setTrError] = useState('');
    const [trResult, setTrResult] = useState(null);
    const [trHistory, setTrHistory] = useState(() =>
      window.AppTranslator ? window.AppTranslator.loadHistory() : []
    );
    const trInputRef = useRef(null);
    const [editingItem, setEditingItem] = useState(null);
    const [formTargetLesson, setFormTargetLesson] = useState('');
    const [formNewLessonName, setFormNewLessonName] = useState('');
    const [showSheetExtraFields, setShowSheetExtraFields] = useState(false);
    const [formAutoFillState, setFormAutoFillState] = useState('idle'); // 'idle' | 'loading' | 'verified' | 'rules'
    const autoFillSeqRef = useRef(0);

    // YouTube Video Study Studio state
    const [activeVideoId, setActiveVideoId] = useState(() =>
      Array.isArray(videos) && videos.length > 0 ? videos[0].id : null
    );
    const [videoUrlInput, setVideoUrlInput] = useState('');
    const [videoTitleInput, setVideoTitleInput] = useState('');
    const [videoLessonInput, setVideoLessonInput] = useState('عام');
    const [videoAddBusy, setVideoAddBusy] = useState(false);
    const [videoAddError, setVideoAddError] = useState('');
    const [videoSearch, setVideoSearch] = useState('');
    const [videoLessonFilter, setVideoLessonFilter] = useState('الكل');
    const [videoPlatformFilter, setVideoPlatformFilter] = useState('الكل');
    const [videoStartAt, setVideoStartAt] = useState(0);
    const [videoPlayNonce, setVideoPlayNonce] = useState(0);
    const [activeChapterSec, setActiveChapterSec] = useState(null);
    const [chaptersBusy, setChaptersBusy] = useState(false);
    const [chaptersPasteOpen, setChaptersPasteOpen] = useState(false);
    const [chaptersPasteText, setChaptersPasteText] = useState('');
    const [chaptersStatusMsg, setChaptersStatusMsg] = useState('');
    const [chapterSearch, setChapterSearch] = useState('');
    const [showVideoLessons, setShowVideoLessons] = useState(() => {
      try {
        return localStorage.getItem('german_trainer_video_lessons_open_v1') !== '0';
      } catch (e) {
        return true;
      }
    });
    const [showVideoChapters, setShowVideoChapters] = useState(() => {
      try {
        return localStorage.getItem('german_trainer_video_chapters_open_v1') !== '0';
      } catch (e) {
        return true;
      }
    });
    const [videoNoteTime, setVideoNoteTime] = useState('');
    const [videoNoteText, setVideoNoteText] = useState('');
    const [editingVideoTitleId, setEditingVideoTitleId] = useState(null);
    const [editingVideoTitleText, setEditingVideoTitleText] = useState('');
    const [videoResumeMap, setVideoResumeMap] = useState(() =>
      window.VideoStudio ? window.VideoStudio.loadResumeMap() : {}
    );
    const [videoLiveSeconds, setVideoLiveSeconds] = useState(0);
    const [miniPlayerActive, setMiniPlayerActive] = useState(false);
    const [miniPlayerCollapsed, setMiniPlayerCollapsed] = useState(false);
    const [miniPlayerLarge, setMiniPlayerLarge] = useState(false);
    const [miniPlayerPos, setMiniPlayerPos] = useState(null); // null = bottom-left default, or { x, y }
    const [miniDragging, setMiniDragging] = useState(false);
    const lastSavedResumeRef = useRef({ id: null, sec: 0, at: 0 });
    const videoIsPlayingRef = useRef(false);
    const prevTabRef = useRef(activeTab);
    const miniDragRef = useRef(null);
    const videoPlayerRef = useRef(null);
    const videoIframeRef = useRef(null);
    const [formState, setFormState] = useState({
      category: '',
      german: '',
      article: '',
      ipa: '',
      arabic: '',
      english: '',
      sheetPron: '',
      sheetMeaning: '',
      notes: '',
    });
    const [toastMsg, setToastMsg] = useState(null);
    const fileInputRef = useRef(null);

    const handleSubmitPin = async (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const cleaned = String(pinInput || '').trim();
      if (!cleaned) return;
      setPinBusy(true);
      setPinError('');
      const res = await onActivatePin(cleaned);
      setPinBusy(false);
      if (res && res.ok) {
        setPinInput('');
        showToast(T('تم تفعيل الحفظ السحابي الدائم في Google Sheet ✓'));
      } else {
        setPinError((res && res.error) || T('الرمز السري غير صحيح'));
      }
    };

    // Close modals/drawers on Escape
    useEffect(() => {
      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          if (translatorOpen) setTranslatorOpen(false);
          if (drawerOpen) setDrawerOpen(false);
          if (dataModalOpen) setDataModalOpen(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [translatorOpen, drawerOpen, dataModalOpen]);

    useEffect(() => {
      if (translatorOpen && trInputRef.current && window.innerWidth >= 768) {
        setTimeout(() => {
          if (trInputRef.current) trInputRef.current.focus();
        }, 60);
      }
    }, [translatorOpen]);

    const vocabRange = useMemo(() => {
      if (!Array.isArray(data) || data.length === 0) return null;
      return (
        data.find(
          (r) =>
            r?.name === 'المنهج الشامل (مفردات وجمل)' ||
            (Array.isArray(r?.data) &&
              r.data.some(
                (rowObj) =>
                  Array.isArray(rowObj?.row) &&
                  rowObj.row.some((c) => String(c || '').includes('الكلمة بالألمانية'))
              ))
        ) || data[0]
      );
    }, [data]);

    const phoneticsRange = useMemo(() => {
      if (!Array.isArray(data) || data.length === 0) return null;
      return (
        data.find(
          (r) =>
            r?.name === 'الحروف والتراكيب الصوتية' ||
            (Array.isArray(r?.data) &&
              r.data.some(
                (rowObj) =>
                  Array.isArray(rowObj?.row) &&
                  rowObj.row.some((c) => String(c || '').includes('الحرف (كبير / صغير)'))
              ))
        ) || null
      );
    }, [data]);

    const notesRange = useMemo(() => {
      if (!Array.isArray(data) || data.length === 0) return null;
      return (
        data.find(
          (r) =>
            r?.name === 'فوائد وتصويبات لغوية' ||
            (Array.isArray(r?.data) &&
              r.data.some(
                (rowObj) =>
                  Array.isArray(rowObj?.row) &&
                  rowObj.row.some((c) => String(c || '').includes('المسألة اللغوية'))
              ))
        ) || null
      );
    }, [data]);

    const vocabRangeIndex = vocabRange?.index_ ?? 0;
    const rawRows = vocabRange && Array.isArray(vocabRange.data) ? vocabRange.data : [];

    // Dynamic header detection
    const { colMap, items, lessons, categories } = useMemo(() => {
      const headerRowObj =
        rawRows.find(
          (r) =>
            Array.isArray(r.row) && r.row.some((c) => String(c || '').includes('الكلمة بالألمانية'))
        ) || rawRows[0];

      const hRow = headerRowObj && Array.isArray(headerRowObj.row) ? headerRowObj.row : [];
      const findIdx = (kw, fallback) => {
        const idx = hRow.findIndex((c) => String(c || '').includes(kw));
        return idx >= 0 ? idx : fallback;
      };

      const map = {
        category: findIdx('التصنيف', 0),
        german: findIdx('الكلمة بالألمانية', 1),
        article: findIdx('أداة التعريف', 2),
        ipa: findIdx('النطق الصوتي', 3),
        arabic: findIdx('المعنى المعتمد', 4),
        sheetPron: findIdx('النطق في الورقة', 5),
        sheetMeaning: findIdx('المعنى في الورقة', 6),
        notes: findIdx('ملاحظات', 7),
        english: findIdx('بالإنجليزية', 8),
      };

      const parsedItems = [];
      const lessonSet = new Set();
      let currentLesson = 'عام';

      for (const r of rawRows) {
        if (!r || r.index_ === (headerRowObj ? headerRowObj.index_ : 0)) continue;
        const row = Array.isArray(r.row) ? r.row : [];
        const col0 = String(row[map.category] ?? '').trim();
        const col1 = String(row[map.german] ?? '').trim();

        if (col0 && !col1 && row.filter((x) => String(x ?? '').trim() !== '').length === 1) {
          currentLesson = col0;
          lessonSet.add(col0);
          continue;
        }

        if (!col1 && !String(row[map.arabic] ?? '').trim()) continue;

        const cat = col0 || 'غير مصنف';
        const articleRaw = String(row[map.article] ?? '').trim();
        const articleKey = extractArticle(articleRaw);
        const isSentence =
          cat.includes('[جملة]') ||
          articleRaw.includes('جملة') ||
          articleRaw.includes('سؤال') ||
          articleRaw.includes('تعبير') ||
          col1.split(' ').length >= 3;

        parsedItems.push({
          index_: r.index_,
          lesson: currentLesson,
          category: cat,
          german: col1,
          articleRaw,
          articleKey,
          ipa: String(row[map.ipa] ?? '').trim(),
          arabic: String(row[map.arabic] ?? '').trim(),
          english: String(row[map.english] ?? '').trim(),
          sheetPron: String(row[map.sheetPron] ?? '').trim(),
          sheetMeaning: String(row[map.sheetMeaning] ?? '').trim(),
          notes: String(row[map.notes] ?? '').trim(),
          isSentence,
        });
      }

      const catCounts = new Map();
      for (const pi of parsedItems) {
        if (pi.category) catCounts.set(pi.category, (catCounts.get(pi.category) || 0) + 1);
      }
      const allCats = Array.from(catCounts.entries())
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total);

      return {
        colMap: map,
        items: parsedItems,
        lessons: Array.from(lessonSet),
        categories: allCats,
      };
    }, [rawRows]);

    // Parse Phonetics & Alphabet sheet
    const { phoneticsItems, phoneticsSections } = useMemo(() => {
      const rows = phoneticsRange && Array.isArray(phoneticsRange.data) ? phoneticsRange.data : [];
      const parsed = [];
      let currentSection = 'الحروف الأبجدية';
      const sectionSet = new Set();

      for (const r of rows) {
        const row = Array.isArray(r?.row) ? r.row : [];
        const nonEmpty = row.filter((x) => String(x ?? '').trim() !== '');
        if (nonEmpty.length === 0) continue;

        const c0 = String(row[0] ?? '').trim();
        if (nonEmpty.length === 1) {
          if (c0.includes('ثانياً') || c0.includes('الإمالة')) {
            currentSection = 'حروف الإمالة والتراكيب';
          } else {
            currentSection = 'الحروف الأبجدية';
          }
          continue;
        }

        if (c0.includes('الحرف (كبير') || c0.includes('التركيب / الحرف')) continue;

        sectionSet.add(currentSection);
        if (currentSection === 'الحروف الأبجدية') {
          parsed.push({
            index_: r.index_,
            section: currentSection,
            symbol: c0,
            sheetPron: String(row[1] ?? '').trim(),
            accuratePron: String(row[2] ?? '').trim(),
            ipaOrAlt: String(row[3] ?? '').trim(),
            example: String(row[4] ?? '').trim(),
            rules: String(row[5] ?? '').trim(),
          });
        } else {
          parsed.push({
            index_: r.index_,
            section: currentSection,
            symbol: c0,
            ipaOrAlt: String(row[1] ?? '').trim(),
            sheetPron: String(row[2] ?? '').trim(),
            accuratePron: String(row[3] ?? '').trim(),
            example: String(row[4] ?? '').trim(),
            rules: String(row[5] ?? '').trim(),
          });
        }
      }

      return { phoneticsItems: parsed, phoneticsSections: Array.from(sectionSet) };
    }, [phoneticsRange]);

    const filteredPhonetics = useMemo(() => {
      const q = phoneticsSearch.trim().toLowerCase();
      return phoneticsItems.filter((it) => {
        if (phoneticsSection !== 'الكل' && it.section !== phoneticsSection) return false;
        if (q) {
          const hay =
            `${it.symbol} ${it.sheetPron} ${it.accuratePron} ${it.ipaOrAlt} ${it.example} ${it.rules}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [phoneticsItems, phoneticsSearch, phoneticsSection]);

    // Parse Linguistic Notes & Corrections sheet
    const { linguisticNotes, notesLessons } = useMemo(() => {
      const rows = notesRange && Array.isArray(notesRange.data) ? notesRange.data : [];
      const parsed = [];
      const lessonSet = new Set();
      let currentLesson = 'قواعد عامة';

      for (const r of rows) {
        const row = Array.isArray(r?.row) ? r.row : [];
        const nonEmpty = row.filter((x) => String(x ?? '').trim() !== '');
        if (nonEmpty.length === 0) continue;

        const c0 = String(row[0] ?? '').trim();
        if (c0.includes('المسألة اللغوية')) continue;

        if (nonEmpty.length === 1) {
          currentLesson = c0;
          lessonSet.add(c0);
          continue;
        }

        parsed.push({
          index_: r.index_,
          lesson: currentLesson,
          issue: c0,
          originalNote: String(row[1] ?? '').trim(),
          correction: String(row[2] ?? '').trim(),
          examples: String(row[3] ?? '').trim(),
        });
      }

      return { linguisticNotes: parsed, notesLessons: Array.from(lessonSet) };
    }, [notesRange]);

    const filteredNotes = useMemo(() => {
      return linguisticNotes.filter((it) => {
        if (notesLesson !== 'الكل' && it.lesson !== notesLesson) return false;
        return true;
      });
    }, [linguisticNotes, notesLesson]);

    // Enrich Mistake Bank entries with live Google Sheet item details
    const {
      mistakeEntries,
      activeMistakes,
      masteredMistakes,
      activeMistakeKeySet,
      mistakeLessons,
      totalWrongCount,
    } = useMemo(() => {
      const liveByKey = new Map();
      for (const it of items) {
        const k = window.MistakeBank.getItemKey(it);
        if (k && !liveByKey.has(k)) liveByKey.set(k, it);
      }

      const entries = Object.values(mistakesMap || {})
        .filter((rec) => rec && rec.key)
        .map((rec) => {
          const live = liveByKey.get(rec.key) || null;
          return {
            ...rec,
            german: live?.german || rec.german,
            articleKey: live ? live.articleKey : rec.articleKey,
            articleRaw: live?.articleRaw || rec.articleRaw || '',
            arabic: live?.arabic || rec.arabic,
            ipa: live?.ipa || rec.ipa || '',
            lesson: live?.lesson || rec.lesson || 'عام',
            category: live?.category || rec.category || 'عام',
            notes: live?.notes || rec.notes || '',
            liveItem: live,
          };
        });

      const active = entries.filter((e) => !e.mastered);
      const mastered = entries.filter((e) => e.mastered);
      const keySet = new Set(active.map((e) => e.key));
      const lSet = new Set(entries.map((e) => e.lesson).filter(Boolean));
      const totalWrong = entries.reduce((sum, e) => sum + (e.wrongCount || 0), 0);

      return {
        mistakeEntries: entries,
        activeMistakes: active,
        masteredMistakes: mastered,
        activeMistakeKeySet: keySet,
        mistakeLessons: Array.from(lSet),
        totalWrongCount: totalWrong,
      };
    }, [mistakesMap, items]);

    const filteredMistakes = useMemo(() => {
      const q = mistakeSearch.trim().toLowerCase();
      const list = mistakeEntries.filter((m) => {
        if (mistakeStatusFilter === 'active' && m.mastered) return false;
        if (mistakeStatusFilter === 'mastered' && !m.mastered) return false;
        if (mistakeLessonFilter !== 'الكل' && m.lesson !== mistakeLessonFilter) return false;
        if (q) {
          const hay = `${m.german} ${m.arabic} ${m.ipa} ${m.category} ${m.lesson} ${m.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      return [...list].sort((a, b) => {
        if (mistakeSort === 'recent') {
          return String(b.lastWrongAt || '').localeCompare(String(a.lastWrongAt || ''));
        }
        if ((b.wrongCount || 0) !== (a.wrongCount || 0)) {
          return (b.wrongCount || 0) - (a.wrongCount || 0);
        }
        return String(b.lastWrongAt || '').localeCompare(String(a.lastWrongAt || ''));
      });
    }, [mistakeEntries, mistakeStatusFilter, mistakeLessonFilter, mistakeSearch, mistakeSort]);

    // Keep latest items, progress & mistakes in refs so active quiz sessions are NEVER reshuffled mid-quiz
    const latestItemsRef = useRef(items);
    latestItemsRef.current = items;
    const latestProgressRef = useRef(progress);
    latestProgressRef.current = progress;
    const latestActiveMistakesRef = useRef(activeMistakeKeySet);
    latestActiveMistakesRef.current = activeMistakeKeySet;

    const isQuizSessionActive =
      activeTab === 'quiz' &&
      !examFinished &&
      !smartRoundFinished &&
      !quizFinished &&
      (quizStats.total > 0 ||
        currentQuestionIndex > 0 ||
        selectedAnswer !== null ||
        tfFollowUpActive ||
        builtTokens.length > 0 ||
        Boolean(writingInput.trim()));

    // Expose active quiz flag so Service Worker updates hold reload until user finishes
    useEffect(() => {
      window.__QUIZ_IN_PROGRESS__ = isQuizSessionActive;
    }, [isQuizSessionActive]);

    // Refresh quiz deck on data updates ONLY when user is NOT mid-quiz
    useEffect(() => {
      if (!isQuizSessionActive) {
        setDeckItemsVersion((v) => v + 1);
      }
    }, [items]);

    // Build quiz pool (frozen during an active quiz session; updates cleanly on reset/filter/next session)
    const quizQuestions = useMemo(() => {
      const deckItems = latestItemsRef.current;
      const sessionKeySet = quizFormat === 'mistakes' ? new Set(mistakesSessionKeys) : null;
      const rawPool = deckItems.filter((it) => {
        if (quizFormat === 'mistakes') {
          if (!sessionKeySet || sessionKeySet.size === 0) return false;
          if (!sessionKeySet.has(window.MistakeBank.getItemKey(it))) return false;
        }
        if (quizLessonFilter.length > 0 && !quizLessonFilter.includes(it.lesson)) return false;
        if (quizCategoryFilter.length > 0 && !quizCategoryFilter.includes(it.category)) return false;
        return true;
      });
      if (rawPool.length === 0) return [];

      // Deduplicate identical word+article entries repeated across multiple lessons
      // (keeps the richest row so e.g. "Wasser" 4x or "der Mann" 2x doesn't repeat in the same quiz,
      // while preserving homographs with different articles like "der Deutsche" vs "die Deutsche").
      const itemRichness = (it) =>
        String(it.arabic || '').length * 2 +
        String(it.notes || '').length +
        String(it.ipa || '').length +
        (it.english ? 12 : 0);
      const dedupMap = new Map();
      for (const it of rawPool) {
        const deKey = normalizeGermanKey(it.german);
        const dedupKey = deKey ? `${deKey}|${it.articleKey || ''}` : `idx:${it.index_}`;
        const prev = dedupMap.get(dedupKey);
        if (!prev || itemRichness(it) > itemRichness(prev)) {
          dedupMap.set(dedupKey, it);
        }
      }
      const pool = Array.from(dedupMap.values());

      // Precompute 3-layer semantic index across the ENTIRE deck (German key + Arabic tokens + English tokens)
      const sem = buildQuizSemanticsIndex(deckItems);

      const pickSafeDistractors = (targetItem, count, preferSameCategory = true) => {
        const forbidden = sem.getTargetForbidden(targetItem);
        const usedDeKeys = new Set(forbidden.deKey ? [forbidden.deKey] : []);
        const usedArTokens = new Set(forbidden.arTokens);
        const usedEnTokens = new Set(forbidden.enTokens);
        const usedExactArabic = new Set([targetItem.arabic]);

        const validOthers = deckItems.filter(
          (o) =>
            o.index_ !== targetItem.index_ &&
            o.arabic &&
            o.arabic !== '—' &&
            o.arabic !== targetItem.arabic &&
            !sem.conflictsWithUsed(o, usedDeKeys, usedArTokens, usedEnTokens)
        );

        const buckets = preferSameCategory
          ? [
              shuffleArray(
                validOthers.filter(
                  (o) => o.category === targetItem.category && o.isSentence === targetItem.isSentence
                )
              ),
              shuffleArray(
                validOthers.filter(
                  (o) => o.category !== targetItem.category && o.isSentence === targetItem.isSentence
                )
              ),
              shuffleArray(validOthers.filter((o) => o.isSentence !== targetItem.isSentence)),
            ]
          : [
              shuffleArray(validOthers.filter((o) => o.isSentence === targetItem.isSentence)),
              shuffleArray(validOthers.filter((o) => o.isSentence !== targetItem.isSentence)),
            ];

        const picked = [];
        for (const bucket of buckets) {
          for (const candidate of bucket) {
            if (picked.length >= count) break;
            if (usedExactArabic.has(candidate.arabic)) continue;
            if (sem.conflictsWithUsed(candidate, usedDeKeys, usedArTokens, usedEnTokens)) continue;
            usedExactArabic.add(candidate.arabic);
            sem.markUsed(candidate, usedDeKeys, usedArTokens, usedEnTokens);
            picked.push(candidate);
          }
          if (picked.length >= count) break;
        }
        return picked;
      };

      const wantsType = (t) => quizQuestionType.length === 0 || quizQuestionType.includes(t);
      const candidates = [];

      // 1. Meaning questions
      if (wantsType('meaning')) {
        const meaningPool = pool.filter((it) => it.german && it.arabic && it.arabic !== '—');
        for (const it of meaningPool) {
          const distractors = pickSafeDistractors(it, 3, true);

          if (distractors.length >= 3) {
            const optionItemsByArabic = { [it.arabic]: it };
            for (const d of distractors) optionItemsByArabic[d.arabic] = d;
            candidates.push({
              id: `m-${it.index_}-${quizSeed}`,
              type: 'meaning',
              item: it,
              prompt: 'ما المعنى العربي الصحيح للكلمة/العبارة:',
              target: it.german,
              options: shuffleArray([it.arabic, ...distractors.map((d) => d.arabic)]),
              optionItemsByArabic,
              correctAnswer: it.arabic,
            });
          }
        }
      }

      // 2. Article questions
      if (wantsType('article')) {
        const articlePool = pool.filter(
          (it) => it.articleKey === 'der' || it.articleKey === 'die' || it.articleKey === 'das'
        );
        for (const it of articlePool) {
          candidates.push({
            id: `a-${it.index_}-${quizSeed}`,
            type: 'article',
            item: it,
            prompt: 'اختر أداة التعريف المناسبة للاسم الألماني:',
            target: it.german,
            hintArabic: it.arabic,
            options: ['der', 'die', 'das'],
            correctAnswer: it.articleKey,
          });
        }
      }

      // 3. Sentence building questions
      if (wantsType('sentence')) {
        const sentencePool = pool.filter(
          (it) =>
            it.isSentence &&
            it.german.split(/\s+/).length >= 3 &&
            it.german.split(/\s+/).length <= 7 &&
            !it.german.includes('...')
        );
        for (const it of sentencePool) {
          const cleanTokens = it.german
            .replace(/[؟?!.,]/g, '')
            .split(/\s+/)
            .filter(Boolean);
          if (cleanTokens.length >= 3) {
            candidates.push({
              id: `s-${it.index_}-${quizSeed}`,
              type: 'sentence',
              item: it,
              prompt: 'رتّب الكلمات لتكوين الجملة الألمانية الصحيحة للمعنى:',
              target: it.arabic,
              tokens: shuffleArray(cleanTokens.map((t, i) => ({ id: `${i}-${t}`, text: t }))),
              correctSentence: cleanTokens.join(' '),
            });
          }
        }
      }

      // 4. True / False questions
      if (wantsType('truefalse')) {
        const tfPool = pool.filter((it) => it.german && it.arabic && it.arabic !== '—');
        for (const it of tfPool) {
          const makeTrue = Math.random() < 0.5;
          let proposed = it.arabic;
          let proposedItem = null;
          let correctionOptions = [];
          const optionItemsByArabic = { [it.arabic]: it };

          if (!makeTrue) {
            const safeFalseList = pickSafeDistractors(it, 1, false);
            const picked = safeFalseList[0];
            if (!picked) continue;
            proposed = picked.arabic;
            proposedItem = picked;

            const corrDistractors = pickSafeDistractors(it, 3, false);
            for (const c of corrDistractors) {
              optionItemsByArabic[c.arabic] = c;
            }
            correctionOptions = shuffleArray([it.arabic, ...corrDistractors.map((c) => c.arabic)]);
          }
          candidates.push({
            id: `tf-${it.index_}-${quizSeed}`,
            type: 'truefalse',
            item: it,
            prompt: 'هل المعنى العربي التالي صحيح لهذه الكلمة/الجملة؟',
            target: it.german,
            proposedMeaning: proposed,
            proposedItem,
            trueMeaning: it.arabic,
            correctionOptions,
            optionItemsByArabic,
            options: ['صح', 'خطأ'],
            correctAnswer: makeTrue ? 'صح' : 'خطأ',
          });
        }
      }

      // 5. Missing Word questions
      if (wantsType('missing')) {
        const missingPool = pool.filter(
          (it) => it.isSentence && it.german.split(/\s+/).length >= 3 && !it.german.includes('...')
        );
        // Case-insensitive deduplicated word bank so e.g. "Der" and "der" never appear together
        const uniqueWordsByLower = new Map();
        for (const x of deckItems) {
          const parts = String(x.german || '')
            .replace(/[؟?!.,]/g, '')
            .split(/\s+/)
            .map((w) => w.trim())
            .filter((w) => w.length >= 2);
          for (const w of parts) {
            const low = w.toLowerCase();
            if (!uniqueWordsByLower.has(low)) uniqueWordsByLower.set(low, w);
          }
        }
        const allGermanWords = Array.from(uniqueWordsByLower.values());
        const wordLookup = new Map();
        for (const x of deckItems) {
          if (!x.german || !x.arabic || x.arabic === '—') continue;
          const k = x.german.trim().toLowerCase();
          if (!wordLookup.has(k)) wordLookup.set(k, x);
        }

        for (const it of missingPool) {
          const rawWords = it.german.split(/\s+/).filter(Boolean);
          const eligibleIndices = rawWords
            .map((w, idx) => ({ w: w.replace(/[؟?!.,]/g, ''), idx }))
            .filter((x) => x.w.length >= 2);
          if (eligibleIndices.length === 0) continue;

          const chosen = eligibleIndices[Math.floor(Math.random() * eligibleIndices.length)];
          const correctWord = chosen.w;
          const blankedSentence = rawWords
            .map((w, idx) => (idx === chosen.idx ? '_____' : w))
            .join(' ');

          const targetWordItem = wordLookup.get(correctWord.trim().toLowerCase()) || null;
          const targetWordForbidden = targetWordItem ? sem.getTargetForbidden(targetWordItem) : null;
          const usedWordLowers = new Set([correctWord.toLowerCase()]);
          const usedWordAr = new Set(targetWordForbidden ? targetWordForbidden.arTokens : []);
          const usedWordEn = new Set(targetWordForbidden ? targetWordForbidden.enTokens : []);
          const usedWordDe = new Set(
            targetWordForbidden && targetWordForbidden.deKey ? [targetWordForbidden.deKey] : [normalizeGermanKey(correctWord)]
          );

          const distractors = [];
          for (const w of shuffleArray(allGermanWords)) {
            if (distractors.length >= 3) break;
            const low = w.toLowerCase();
            if (usedWordLowers.has(low)) continue;
            const candItem = wordLookup.get(low);
            if (candItem && sem.conflictsWithUsed(candItem, usedWordDe, usedWordAr, usedWordEn)) continue;
            usedWordLowers.add(low);
            if (candItem) sem.markUsed(candItem, usedWordDe, usedWordAr, usedWordEn);
            distractors.push(w);
          }

          if (distractors.length >= 3) {
            const opts = shuffleArray([correctWord, ...distractors]);
            const optionItemsByWord = {};
            for (const w of opts) {
              const found = wordLookup.get(w.trim().toLowerCase());
              if (found) optionItemsByWord[w] = found;
            }
            candidates.push({
              id: `ms-${it.index_}-${quizSeed}`,
              type: 'missing',
              item: it,
              prompt: 'اختر الكلمة الألمانية المفقودة لإكمال الجملة:',
              target: blankedSentence,
              hintArabic: it.arabic,
              options: opts,
              optionItemsByWord,
              correctAnswer: correctWord,
            });
          }
        }
      }

      // 6. Listening & Comprehension questions
      if (wantsType('listening')) {
        const listeningPool = pool.filter((it) => it.german && it.arabic && it.arabic !== '—');
        for (const it of listeningPool) {
          const distractors = pickSafeDistractors(it, 3, true);

          if (distractors.length >= 3) {
            const optionItemsByArabic = { [it.arabic]: it };
            for (const d of distractors) optionItemsByArabic[d.arabic] = d;
            candidates.push({
              id: `l-${it.index_}-${quizSeed}`,
              type: 'listening',
              item: it,
              prompt: 'استمع جيداً للكلمة أو الجملة بالألمانية ثم اختر المعنى العربي الصحيح:',
              options: shuffleArray([it.arabic, ...distractors.map((d) => d.arabic)]),
              optionItemsByArabic,
              correctAnswer: it.arabic,
            });
          }
        }
      }

      // 7. Writing & Dictation (Schreiben) questions
      if (wantsType('writing')) {
        const writingPool = pool.filter((it) => {
          if (!it.german || !it.arabic || it.arabic === '—' || it.german.includes('...')) return false;
          const wordCount = it.german.trim().split(/\s+/).length;
          return wordCount >= 1 && wordCount <= 5;
        });
        for (const it of writingPool) {
          candidates.push({
            id: `w-${it.index_}-${quizSeed}`,
            type: 'writing',
            item: it,
            prompt: it.articleKey
              ? 'اكتب الكلمة بالألمانية (مع أو بدون أداة التعريف، ويمكنك الاستماع كإملاء):'
              : 'اكتب الكلمة أو العبارة بالألمانية (ويمكنك الاستماع للنطق كإملاء):',
            target: it.arabic,
            correctAnswer: it.articleKey ? `${it.articleKey} ${it.german}` : it.german,
          });
        }
      }

      // 8. Verb Conjugation (Konjugation — Präsens across all 6 German pronouns)
      if (wantsType('conjugation') && window.VerbConjugator) {
        const seenInfinitives = new Set();
        const pronounOrder = window.VerbConjugator.PRONOUNS;
        // Weight slightly toward forms that vary most (du, er, ihr, ich) while covering wir & sie/Sie too
        const weightedIds = ['du', 'er', 'du', 'er', 'ihr', 'ich', 'ich', 'wir', 'sie'];

        for (const it of pool) {
          const conj = window.VerbConjugator.conjugateItem(it);
          if (!conj) continue;
          if (seenInfinitives.has(conj.infinitive)) continue;
          seenInfinitives.add(conj.infinitive);

          // When user explicitly drills ONLY conjugation, generate 2 different pronouns per verb for richer practice
          const onlyConjSelected = quizQuestionType.length === 1 && quizQuestionType[0] === 'conjugation';
          const countForVerb = onlyConjSelected ? 2 : 1;
          const usedPronouns = new Set();

          for (let k = 0; k < countForVerb; k++) {
            let pickedId = weightedIds[Math.floor(Math.random() * weightedIds.length)];
            if (usedPronouns.has(pickedId)) {
              const rem = pronounOrder.map((p) => p.id).filter((id) => !usedPronouns.has(id));
              pickedId = rem[Math.floor(Math.random() * rem.length)];
            }
            usedPronouns.add(pickedId);
            const pronoun = pronounOrder.find((p) => p.id === pickedId) || pronounOrder[1];
            const correctForm = conj.forms[pronoun.id];
            const distractors = window.VerbConjugator.buildConjugationDistractors(conj, pronoun.id);
            if (distractors.length < 3) continue;

            candidates.push({
              id: `cj-${it.index_}-${pronoun.id}-${quizSeed}`,
              type: 'conjugation',
              item: it,
              conjugation: conj,
              pronoun,
              prompt: 'اختر التصريف الصحيح للفعل في المضارع مع الضمير المطلوب:',
              target: `${pronoun.de} _____`,
              options: shuffleArray([correctForm, ...distractors]),
              correctAnswer: correctForm,
            });
          }
        }
      }

      // Smart Round (1×/word): pick exactly 1 varied question per unique word,
      // prioritizing active mistakes & unseen words first, then weak accuracy, then mastered words,
      // while rotating question types across rounds (Round #2 asks different types than Round #1).
      if (quizFormat === 'smart') {
        const byWord = new Map();
        for (const q of candidates) {
          const wKey =
            (window.MistakeBank && q.item ? window.MistakeBank.getItemKey(q.item) : '') ||
            `idx:${q.item ? q.item.index_ : q.id}`;
          let group = byWord.get(wKey);
          if (!group) {
            group = { wordKey: wKey, item: q.item, questions: [] };
            byWord.set(wKey, group);
          }
          group.questions.push(q);
        }

        const wordStatsMap =
          (latestProgressRef.current && latestProgressRef.current.wordStats) || {};
        const mistakeSet = latestActiveMistakesRef.current || new Set();

        const tier1 = []; // Active mistakes or never-practiced words
        const tier2 = []; // Practiced with accuracy < 80%
        const tier3 = []; // Well-known words (accuracy >= 80%)

        for (const g of byWord.values()) {
          const st = wordStatsMap[g.wordKey];
          const total = st ? Number(st.total || 0) : 0;
          const correct = st ? Number(st.correct || 0) : 0;
          if (mistakeSet.has(g.wordKey) || total === 0) {
            tier1.push(g);
          } else if (correct / total < 0.8) {
            tier2.push(g);
          } else {
            tier3.push(g);
          }
        }

        const orderedGroups = [...shuffleArray(tier1), ...shuffleArray(tier2), ...shuffleArray(tier3)];
        const prevHistory = smartRoundHistoryRef.current || {};
        const nextHistory = { ...prevHistory };
        const typeCounts = {};
        const smartList = [];

        for (const g of orderedGroups) {
          const usedTypes = Array.isArray(nextHistory[g.wordKey]) ? [...nextHistory[g.wordKey]] : [];
          let eligible = g.questions.filter((q) => !usedTypes.includes(q.type));
          let updatedUsed = usedTypes;
          if (eligible.length === 0) {
            eligible = g.questions;
            updatedUsed = [];
          }

          // Balance question types evenly across the round, with random tie-breaking
          const shuffledEligible = shuffleArray(eligible);
          let bestQ = shuffledEligible[0];
          let bestCount = typeCounts[bestQ.type] || 0;
          for (let i = 1; i < shuffledEligible.length; i++) {
            const candQ = shuffledEligible[i];
            const c = typeCounts[candQ.type] || 0;
            if (c < bestCount) {
              bestQ = candQ;
              bestCount = c;
            }
          }

          typeCounts[bestQ.type] = (typeCounts[bestQ.type] || 0) + 1;
          updatedUsed.push(bestQ.type);
          nextHistory[g.wordKey] = updatedUsed;
          smartList.push(bestQ);
        }

        smartRoundHistoryRef.current = nextHistory;
        return smartList;
      }

      const shuffled = shuffleArray(candidates);
      return quizFormat === 'exam25' ? shuffled.slice(0, 25) : shuffled;
    }, [
      deckItemsVersion,
      quizFormat,
      mistakesSessionKeys,
      quizQuestionType,
      quizLessonFilter,
      quizCategoryFilter,
      quizSeed,
    ]);

    const currentQuestion =
      quizQuestions.length > 0 ? quizQuestions[currentQuestionIndex % quizQuestions.length] : null;

    useEffect(() => {
      setWritingInput('');
      setWritingResult(null);
      setWritingHintShown(false);
      setIsListeningPlaying(false);
      listeningPlayTokenRef.current += 1;
    }, [currentQuestion ? currentQuestion.id : null]);

    // Auto-scroll smoothly to newly revealed listening choices if they extend below the fold
    useEffect(() => {
      if (navigatingHistoryRef.current) return;
      if (
        currentQuestion &&
        currentQuestion.type === 'listening' &&
        listeningRevealed &&
        selectedAnswer === null &&
        listeningOptionsRef.current
      ) {
        scrollIntoViewIfNeeded(listeningOptionsRef.current, 60);
      }
    }, [listeningRevealed]);

    // Smart smooth auto-scroll helper (only scrolls when newly revealed content is out of view)
    const scrollIntoViewIfNeeded = (el, delayMs = 70) => {
      if (!el || typeof window === 'undefined') return;
      setTimeout(() => {
        window.requestAnimationFrame(() => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const vh = window.innerHeight || document.documentElement.clientHeight;
          // Already comfortably visible on screen — do not jump unnecessarily
          if (rect.top >= 72 && rect.bottom <= vh - 16) return;

          let targetY;
          if (rect.height <= vh - 88) {
            // Reveal entire panel with comfortable bottom margin so "السؤال التالي" is ready to tap
            targetY = window.scrollY + (rect.bottom - vh) + 24;
          } else {
            // Tall panel: align top cleanly with breathing room
            targetY = window.scrollY + rect.top - 20;
          }
          window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        });
      }, delayMs);
    };

    // 1. Auto-scroll to True/False correction options when "خطأ" reveals them
    useEffect(() => {
      if (navigatingHistoryRef.current) return;
      if (tfFollowUpActive && tfFollowUpRef.current) {
        scrollIntoViewIfNeeded(tfFollowUpRef.current, 70);
      }
    }, [tfFollowUpActive]);

    // 2. Auto-scroll to Feedback Panel + "السؤال التالي" button after answering ANY question type
    useEffect(() => {
      if (navigatingHistoryRef.current) {
        navigatingHistoryRef.current = false;
        return;
      }
      if (selectedAnswer !== null && feedbackPanelRef.current) {
        if (writingInputRef.current && document.activeElement === writingInputRef.current) {
          try {
            writingInputRef.current.blur();
          } catch (e) {}
        }
        scrollIntoViewIfNeeded(feedbackPanelRef.current, currentQuestion && currentQuestion.type === 'writing' ? 130 : 70);
      }
    }, [selectedAnswer]);

    // 3. Auto-scroll cleanly back to the top when moving between questions or showing Exam/Round Results
    useEffect(() => {
      if (activeTab === 'quiz') {
        if (window.scrollY > 24) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }, [currentQuestionIndex, examFinished, smartRoundFinished, quizFinished]);

    const recordQuizMistakeOutcome = (question, isCorrect, extraWrongItem = null) => {
      if (!question || !question.item) return;
      const itemKey = window.MistakeBank.getItemKey(question.item);
      if (window.ProgressTracker) {
        setProgress((prev) => window.ProgressTracker.recordAnswer(prev, itemKey, isCorrect));
      }
      if (isCorrect) {
        const res = window.MistakeBank.recordCorrect(mistakesMap, question.item);
        if (res.updated) {
          setMistakesMap(res.nextMap);
          setLastMistakeEvent({
            type: res.justMastered ? 'mastered' : 'progress',
            correctStreak: res.record.correctStreak,
          });
        } else {
          setLastMistakeEvent(null);
        }
      } else {
        const res1 = window.MistakeBank.recordWrong(mistakesMap, question.item, question.type);
        let nextMap = res1.nextMap || mistakesMap;
        let addedSecond = null;

        if (extraWrongItem) {
          const extraKey = window.MistakeBank.getItemKey(extraWrongItem);
          if (extraKey && extraKey !== itemKey) {
            const res2 = window.MistakeBank.recordWrong(nextMap, extraWrongItem, question.type);
            if (res2.record) {
              nextMap = res2.nextMap;
              addedSecond = extraWrongItem;
            }
          }
        }

        if (res1.record) {
          setMistakesMap(nextMap);
          if (addedSecond) {
            setLastMistakeEvent({
              type: 'added_double',
              wrongCount: res1.record.wrongCount,
              extraGerman: `${addedSecond.articleKey ? `${addedSecond.articleKey} ` : ''}${addedSecond.german}`,
            });
          } else {
            setLastMistakeEvent({
              type: 'added',
              wrongCount: res1.record.wrongCount,
            });
          }
        }
      }
    };

    const startMistakesQuiz = (specificKeys = null) => {
      const keys =
        Array.isArray(specificKeys) && specificKeys.length > 0
          ? specificKeys
          : activeMistakes.map((m) => m.key);
      clearPendingSpeech();
      listeningPlayTokenRef.current += 1;
      setListeningRevealed(false);
      setIsListeningPlaying(false);
      setMistakesSessionKeys(keys);
      setQuizFormat('mistakes');
      smartRoundHistoryRef.current = {};
      setSmartRoundNumber(1);
      setSmartRoundFinished(false);
      setQuizFinished(false);
      setQuizLessonFilter([]);
      setQuizCategoryFilter([]);
      setQuizQuestionType([]);
      setSelectedAnswer(null);
      setTfFollowUpActive(false);
      setTfFollowUpAnswer(null);
      setBuiltTokens([]);
      setWritingInput('');
      setWritingResult(null);
      setWritingHintShown(false);
      setLastMistakeEvent(null);
      setQuestionSnapshots({});
      setHighestQuestionIndex(0);
      setCurrentQuestionIndex(0);
      setQuizStats({ correct: 0, total: 0, streak: 0 });
      setExamFinished(false);
      setQuizSeed((s) => s + 1);
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSelectOption = (opt) => {
      if (selectedAnswer !== null || tfFollowUpActive || !currentQuestion) return;
      navigatingHistoryRef.current = false;
      if (
        currentQuestion.type === 'truefalse' &&
        currentQuestion.correctAnswer === 'خطأ' &&
        opt === 'خطأ' &&
        Array.isArray(currentQuestion.correctionOptions) &&
        currentQuestion.correctionOptions.length > 0
      ) {
        setTfFollowUpActive(true);
        return;
      }
      setSelectedAnswer(opt);
      const isCorrect = opt === currentQuestion.correctAnswer;
      let extraWrongItem = null;
      if (!isCorrect) {
        if (currentQuestion.type === 'truefalse' && currentQuestion.proposedItem) {
          extraWrongItem = currentQuestion.proposedItem;
        } else if (
          (currentQuestion.type === 'meaning' || currentQuestion.type === 'listening') &&
          currentQuestion.optionItemsByArabic &&
          currentQuestion.optionItemsByArabic[opt]
        ) {
          extraWrongItem = currentQuestion.optionItemsByArabic[opt];
        } else if (currentQuestion.type === 'missing' && opt) {
          const cleanOpt = String(opt).trim().toLowerCase();
          extraWrongItem =
            items.find(
              (x) => x.german && x.german.trim().toLowerCase() === cleanOpt && x.arabic && x.arabic !== '—'
            ) || null;
        }
      }
      recordQuizMistakeOutcome(currentQuestion, isCorrect, extraWrongItem);
      setQuizStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));
    };

    const handleSelectTfCorrection = (opt) => {
      if (tfFollowUpAnswer !== null || !currentQuestion) return;
      navigatingHistoryRef.current = false;
      setTfFollowUpAnswer(opt);
      setSelectedAnswer('خطأ');
      const isCorrect = opt === currentQuestion.trueMeaning;
      const extraWrongItem =
        !isCorrect && currentQuestion.optionItemsByArabic && currentQuestion.optionItemsByArabic[opt]
          ? currentQuestion.optionItemsByArabic[opt]
          : null;
      recordQuizMistakeOutcome(currentQuestion, isCorrect, extraWrongItem);
      setQuizStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));
    };

    const handleToggleToken = (tokenObj) => {
      if (selectedAnswer !== null) return;
      const exists = builtTokens.some((t) => t.id === tokenObj.id);
      if (exists) {
        setBuiltTokens(builtTokens.filter((t) => t.id !== tokenObj.id));
      } else {
        speakGerman(tokenObj.text);
        setBuiltTokens([...builtTokens, tokenObj]);
      }
    };

    const handleCheckSentence = () => {
      if (!currentQuestion || builtTokens.length === 0 || selectedAnswer !== null) return;
      navigatingHistoryRef.current = false;
      const userSentence = builtTokens.map((t) => t.text).join(' ');
      const isCorrect = userSentence.toLowerCase() === currentQuestion.correctSentence.toLowerCase();
      setSelectedAnswer(userSentence);
      recordQuizMistakeOutcome(currentQuestion, isCorrect);
      setQuizStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));
    };

    const handleInsertGermanChar = (ch) => {
      if (selectedAnswer !== null) return;
      const inputEl = writingInputRef.current;
      if (inputEl && typeof inputEl.selectionStart === 'number') {
        const start = inputEl.selectionStart;
        const end = inputEl.selectionEnd;
        const nextVal = writingInput.slice(0, start) + ch + writingInput.slice(end);
        setWritingInput(nextVal);
        setTimeout(() => {
          try {
            inputEl.focus();
            inputEl.setSelectionRange(start + ch.length, start + ch.length);
          } catch (e) {}
        }, 0);
      } else {
        setWritingInput((prev) => prev + ch);
      }
    };

    const handleCheckWriting = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!currentQuestion || selectedAnswer !== null) return;
      if (!writingInput.trim()) return;
      navigatingHistoryRef.current = false;
      let evalRes = evaluateGermanWriting(writingInput, currentQuestion.item);
      // Fair synonym acceptance: if another sheet entry has the exact same normalized Arabic meaning
      // (e.g. Ciao / Tschau both = "تشاو / إلى اللقاء"), accept it as correct too!
      if (!evalRes.isCorrect && currentQuestion.item && currentQuestion.item.arabic) {
        const targetArNorm = normalizeArabicChunk(currentQuestion.item.arabic);
        if (targetArNorm) {
          for (const alt of items) {
            if (alt.index_ === currentQuestion.item.index_ || !alt.arabic) continue;
            if (normalizeArabicChunk(alt.arabic) === targetArNorm) {
              const altEval = evaluateGermanWriting(writingInput, alt);
              if (altEval.isCorrect) {
                evalRes = {
                  ...altEval,
                  note:
                    altEval.note ||
                    T('إجابة صحيحة! (مرادف صحيح ومعتمد، والبطاقة الحالية تعرض أيضاً: {w})', { w: evalRes.expected }),
                };
                break;
              }
            }
          }
        }
      }
      setWritingResult(evalRes);
      setSelectedAnswer(writingInput.trim());
      recordQuizMistakeOutcome(currentQuestion, evalRes.isCorrect);
      setQuizStats((prev) => ({
        correct: prev.correct + (evalRes.isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: evalRes.isCorrect ? prev.streak + 1 : 0,
      }));
    };

    const handleRevealWriting = () => {
      if (!currentQuestion || selectedAnswer !== null) return;
      navigatingHistoryRef.current = false;
      const evalRes = evaluateGermanWriting('', currentQuestion.item);
      setWritingResult(evalRes);
      setSelectedAnswer('—');
      recordQuizMistakeOutcome(currentQuestion, false);
      setQuizStats((prev) => ({
        correct: prev.correct,
        total: prev.total + 1,
        streak: 0,
      }));
    };

    const handlePlayListeningAudio = (rate = 0.92) => {
      if (!currentQuestion || currentQuestion.type !== 'listening') return;
      const it = currentQuestion.item;
      const textToSpeak = `${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`;
      const token = ++listeningPlayTokenRef.current;
      setIsListeningPlaying(true);
      speakGerman(textToSpeak, rate, () => {
        if (listeningPlayTokenRef.current !== token) return;
        setIsListeningPlaying(false);
        setListeningRevealed(true);
      });
    };

    const applyQuestionSnapshot = (snap) => {
      listeningPlayTokenRef.current += 1;
      setIsListeningPlaying(false);
      if (snap) {
        setSelectedAnswer(snap.selectedAnswer ?? null);
        setTfFollowUpActive(Boolean(snap.tfFollowUpActive));
        setTfFollowUpAnswer(snap.tfFollowUpAnswer ?? null);
        setBuiltTokens(Array.isArray(snap.builtTokens) ? snap.builtTokens : []);
        setWritingInput(snap.writingInput || '');
        setWritingResult(snap.writingResult ?? null);
        setWritingHintShown(Boolean(snap.writingHintShown));
        setLastMistakeEvent(snap.lastMistakeEvent ?? null);
        setListeningRevealed(Boolean(snap.listeningRevealed || snap.selectedAnswer !== null));
      } else {
        setSelectedAnswer(null);
        setTfFollowUpActive(false);
        setTfFollowUpAnswer(null);
        setBuiltTokens([]);
        setWritingInput('');
        setWritingResult(null);
        setWritingHintShown(false);
        setLastMistakeEvent(null);
        setListeningRevealed(false);
      }
    };

    const captureCurrentSnapshot = () => ({
      selectedAnswer,
      tfFollowUpActive,
      tfFollowUpAnswer,
      builtTokens,
      writingInput,
      writingResult,
      writingHintShown,
      lastMistakeEvent,
      listeningRevealed,
    });

    const handlePrevQuestion = () => {
      if (currentQuestionIndex <= 0) return;
      clearPendingSpeech();
      setQuizMetaPopover(null);
      setOptionInfoPopover(null);
      const targetIdx = currentQuestionIndex - 1;
      const nextSnaps = {
        ...questionSnapshots,
        [currentQuestionIndex]: captureCurrentSnapshot(),
      };
      setQuestionSnapshots(nextSnaps);
      navigatingHistoryRef.current = true;
      applyQuestionSnapshot(nextSnaps[targetIdx]);
      setCurrentQuestionIndex(targetIdx);
    };

    const handleNextQuestion = () => {
      clearPendingSpeech();
      setQuizMetaPopover(null);
      setOptionInfoPopover(null);
      const nextSnaps = {
        ...questionSnapshots,
        [currentQuestionIndex]: captureCurrentSnapshot(),
      };
      if (quizFormat === 'smart' && currentQuestionIndex + 1 >= quizQuestions.length) {
        setQuestionSnapshots({});
        setHighestQuestionIndex(0);
        setSmartRoundFinished(true);
        applyQuestionSnapshot(null);
        return;
      }
      if ((quizFormat === 'all' || quizFormat === 'mistakes') && currentQuestionIndex + 1 >= quizQuestions.length) {
        setQuestionSnapshots({});
        setHighestQuestionIndex(0);
        setQuizFinished(true);
        applyQuestionSnapshot(null);
        return;
      }
      if (quizFormat === 'exam25' && currentQuestionIndex + 1 >= quizQuestions.length) {
        const totalQ = quizQuestions.length;
        const pct = totalQ > 0 ? Math.round((quizStats.correct / totalQ) * 100) : 0;
        const nowStr = new Intl.DateTimeFormat('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date());
        setExamHistory((prev) => [
          {
            id: Date.now(),
            time: nowStr,
            lesson: formatMultiFilterLabel(quizLessonFilter, 'الكل', cleanLesson),
            correct: quizStats.correct,
            total: totalQ,
            percentage: pct,
          },
          ...prev,
        ]);
        setQuestionSnapshots({});
        setHighestQuestionIndex(0);
        setExamFinished(true);
        applyQuestionSnapshot(null);
        return;
      }
      const targetIdx = currentQuestionIndex + 1;
      setQuestionSnapshots(nextSnaps);
      setHighestQuestionIndex((prev) => Math.max(prev, targetIdx));
      navigatingHistoryRef.current = Boolean(nextSnaps[targetIdx] && nextSnaps[targetIdx].selectedAnswer !== null);
      applyQuestionSnapshot(nextSnaps[targetIdx]);
      setCurrentQuestionIndex(targetIdx);
    };

    const handleStartNextSmartRound = () => {
      clearPendingSpeech();
      setQuizMetaPopover(null);
      setOptionInfoPopover(null);
      setSmartRoundNumber((n) => n + 1);
      setSmartRoundFinished(false);
      setQuizFinished(false);
      setQuestionSnapshots({});
      setHighestQuestionIndex(0);
      applyQuestionSnapshot(null);
      setCurrentQuestionIndex(0);
      setQuizStats({ correct: 0, total: 0, streak: 0 });
      setExamFinished(false);
      setQuizSeed((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleResetQuiz = () => {
      clearPendingSpeech();
      setQuizMetaPopover(null);
      setOptionInfoPopover(null);
      if (quizFormat === 'mistakes') {
        setMistakesSessionKeys(activeMistakes.map((m) => m.key));
      }
      smartRoundHistoryRef.current = {};
      setSmartRoundNumber(1);
      setSmartRoundFinished(false);
      setQuizFinished(false);
      setQuestionSnapshots({});
      setHighestQuestionIndex(0);
      applyQuestionSnapshot(null);
      setCurrentQuestionIndex(0);
      setQuizStats({ correct: 0, total: 0, streak: 0 });
      setExamFinished(false);
      setQuizSeed((s) => s + 1);
    };

    // Filtered items for Summary & Explorer
    const filteredItems = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return items.filter((it) => {
        if (selectedCategory.length > 0 && !selectedCategory.includes(it.category)) return false;
        if (selectedLesson.length > 0 && !selectedLesson.includes(it.lesson)) return false;
        if (selectedArticleFilter.length > 0) {
          const key = it.articleKey || 'other';
          if (!selectedArticleFilter.includes(key)) return false;
        }
        if (q) {
          const hay =
            `${it.german} ${it.arabic} ${it.english} ${it.ipa} ${it.sheetPron} ${it.sheetMeaning} ${it.category} ${it.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [items, searchQuery, selectedCategory, selectedLesson, selectedArticleFilter]);

    const showToast = (msg) => {
      setToastMsg(msg);
      setTimeout(() => setToastMsg(null), 3000);
    };

    const detectCurrentStudyLesson = () => {
      if (activeTab === 'summary' && selectedLesson.length === 1) return selectedLesson[0];
      if (activeTab === 'quiz' && quizLessonFilter.length === 1) return quizLessonFilter[0];
      if (
        activeTab === 'quiz' &&
        currentQuestion &&
        currentQuestion.item &&
        currentQuestion.item.lesson &&
        lessons.includes(currentQuestion.item.lesson)
      ) {
        return currentQuestion.item.lesson;
      }
      if (activeTab === 'videos' && activeVideo && window.VideoStudio) {
        const linked = window.VideoStudio.getVideoLinkedLessons(activeVideo);
        if (linked.length > 0) {
          const ordered = lessons.filter((l) => linked.includes(l));
          if (ordered.length > 0) return ordered[ordered.length - 1];
        }
      }
      if (activeTab === 'mistakes' && mistakeLessonFilter !== 'الكل' && lessons.includes(mistakeLessonFilter)) {
        return mistakeLessonFilter;
      }
      return lessons.length > 0 ? lessons[lessons.length - 1] : '';
    };

    const runAuthoritativeAutoFill = async ({ german, arabic, english }) => {
      if (!window.GermanAutoFill || !String(german || '').trim()) return;
      const seq = ++autoFillSeqRef.current;
      const catNames = categories.map((c) => c.name);

      // Step 1 (0ms): Instant local fill so inputs are never blank while verifying
      const instant = window.GermanAutoFill.buildAutoFilledEntry({
        german,
        arabic,
        english,
        existingCategories: catNames,
      });
      setFormState((prev) => ({
        ...prev,
        german: instant.german,
        article: instant.article,
        ipa: instant.ipa,
        category: instant.category || prev.category,
        notes: prev.notes || instant.notes || '',
      }));

      // Step 2 (~150ms): 100% authoritative German Wiktionary lookup (der/die/das + official IPA + plural)
      if (typeof window.GermanAutoFill.buildAuthoritativeEntry === 'function') {
        setFormAutoFillState('loading');
        try {
          const auth = await window.GermanAutoFill.buildAuthoritativeEntry({
            german: instant.german,
            arabic,
            english,
            existingCategories: catNames,
          });
          if (seq !== autoFillSeqRef.current) return;
          if (auth && auth.verified) {
            setFormState((prev) => ({
              ...prev,
              german: auth.german,
              article: auth.article,
              ipa: auth.ipa,
              category: auth.category || prev.category,
              notes: prev.notes || auth.notes || '',
            }));
            setFormAutoFillState('verified');
            return;
          }
        } catch (e) {}
      }
      if (seq === autoFillSeqRef.current) {
        setFormAutoFillState('rules');
      }
    };

    const handleAutoFillFormFromGerman = (rawGermanOverride = null) => {
      const g = rawGermanOverride !== null ? rawGermanOverride : formState.german;
      if (!String(g || '').trim()) return;
      runAuthoritativeAutoFill({
        german: g,
        arabic: formState.arabic,
        english: formState.english,
      });
    };

    const openAddDrawer = () => {
      autoFillSeqRef.current += 1;
      setEditingItem(null);
      setFormTargetLesson(detectCurrentStudyLesson());
      setFormNewLessonName('');
      setShowSheetExtraFields(false);
      setFormAutoFillState('idle');
      setFormState({
        category: selectedCategory.length === 1 ? selectedCategory[0] : 'مفردات عامة',
        german: '',
        article: 'der (مذكر)',
        ipa: '',
        arabic: '',
        english: '',
        sheetPron: '',
        sheetMeaning: '',
        notes: '',
      });
      setDrawerOpen(true);
    };

    const openAddDrawerPrefilled = ({ german = '', arabic = '', english = '' }) => {
      setEditingItem(null);
      setFormTargetLesson(detectCurrentStudyLesson());
      setFormNewLessonName('');
      setShowSheetExtraFields(false);
      setFormState({
        category: selectedCategory.length === 1 ? selectedCategory[0] : 'مفردات عامة',
        german: String(german || '').trim(),
        article: '—',
        ipa: '',
        arabic: String(arabic || '').trim(),
        english: String(english || '').trim(),
        sheetPron: '',
        sheetMeaning: '',
        notes: '',
      });
      setTranslatorOpen(false);
      setDrawerOpen(true);
      runAuthoritativeAutoFill({ german, arabic, english });
    };

    // YouTube Video Study Studio helpers
    const safeVideos = Array.isArray(videos) ? videos : [];
    const activeVideo = useMemo(() => {
      if (safeVideos.length === 0) return null;
      return safeVideos.find((v) => v.id === activeVideoId) || safeVideos[0];
    }, [safeVideos, activeVideoId]);

    // Live YouTube playback position tracking (stays active in both docked Studio AND floating Mini-Player!)
    useEffect(() => {
      const playerMounted = activeTab === 'videos' || miniPlayerActive;
      if (!playerMounted || !activeVideo || !window.VideoStudio) {
        setVideoLiveSeconds(0);
        videoIsPlayingRef.current = false;
        return;
      }
      const mInfo = window.VideoStudio.getMediaInfo(activeVideo);
      if (mInfo.platform !== 'youtube') {
        setVideoLiveSeconds(0);
        return;
      }

      const activeId = activeVideo.id;
      const savedInit = (videoResumeMap[activeId] && videoResumeMap[activeId].seconds) || 0;
      setVideoLiveSeconds(savedInit);

      const onYtMessage = (event) => {
        if (!event || !event.origin || !event.origin.includes('youtube')) return;
        let payload = event.data;
        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch (e) {
            return;
          }
        }
        if (!payload || typeof payload !== 'object') return;
        const info = payload.info;
        if (!info || typeof info !== 'object') return;

        if (typeof info.playerState === 'number') {
          if (info.playerState === 1 || info.playerState === 3) {
            videoIsPlayingRef.current = true;
          } else if (info.playerState === 0 || info.playerState === 2) {
            videoIsPlayingRef.current = false;
          }
        }

        if (typeof info.currentTime === 'number' && Number.isFinite(info.currentTime)) {
          const sec = Math.floor(info.currentTime);
          if (sec >= 2) {
            setVideoLiveSeconds(sec);
            const now = Date.now();
            const prev = lastSavedResumeRef.current;
            const isPaused = info.playerState === 2;
            if (
              isPaused ||
              prev.id !== activeId ||
              (Math.abs(sec - prev.sec) >= 3 && now - prev.at >= 4000)
            ) {
              lastSavedResumeRef.current = { id: activeId, sec, at: now };
              const nextMap = window.VideoStudio.saveResumePosition(activeId, sec);
              setVideoResumeMap(nextMap);
            }
          }
        }
      };

      window.addEventListener('message', onYtMessage);
      const t1 = setTimeout(() => {
        if (videoIframeRef.current) window.VideoStudio.sendYouTubeListeningHandshake(videoIframeRef.current);
      }, 900);
      const t2 = setTimeout(() => {
        if (videoIframeRef.current) window.VideoStudio.sendYouTubeListeningHandshake(videoIframeRef.current);
      }, 2200);

      return () => {
        window.removeEventListener('message', onYtMessage);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }, [activeTab === 'videos' || miniPlayerActive, activeVideo && activeVideo.id, videoPlayNonce]);

    // Auto-float into Mini-Player if user leaves Videos tab while a video is actively playing
    useEffect(() => {
      if (prevTabRef.current === 'videos' && activeTab !== 'videos') {
        if (videoIsPlayingRef.current && activeVideo && window.VideoStudio) {
          const mInfo = window.VideoStudio.getMediaInfo(activeVideo);
          if (mInfo.embeddable) {
            setMiniPlayerActive(true);
            setMiniPlayerCollapsed(false);
          }
        }
      }
      prevTabRef.current = activeTab;
    }, [activeTab, activeVideo]);

    // Re-clamp floating mini-player position on viewport resize / phone rotation
    useEffect(() => {
      if (!miniPlayerActive) return;
      const onWinResize = () => {
        setMiniPlayerPos((prev) => {
          if (!prev) return prev;
          const vw = window.innerWidth || document.documentElement.clientWidth;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const maxW = vw <= 640 ? Math.min(235, vw - 24) : 330;
          return {
            x: Math.max(8, Math.min(prev.x, vw - maxW - 8)),
            y: Math.max(8, Math.min(prev.y, vh - 56)),
          };
        });
      };
      window.addEventListener('resize', onWinResize);
      return () => window.removeEventListener('resize', onWinResize);
    }, [miniPlayerActive]);

    // Smooth mouse & touch dragging for Floating Mini-Player (clamped safely inside viewport)
    useEffect(() => {
      if (!miniDragging) return;
      const getPt = (ev) => {
        if (ev.touches && ev.touches[0]) return { cx: ev.touches[0].clientX, cy: ev.touches[0].clientY };
        return { cx: ev.clientX, cy: ev.clientY };
      };
      const onMove = (ev) => {
        const drag = miniDragRef.current;
        if (!drag) return;
        const { cx, cy } = getPt(ev);
        const vw = window.innerWidth || document.documentElement.clientWidth;
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const nx = Math.max(8, Math.min(Math.round(drag.startLeft + (cx - drag.startX)), vw - drag.width - 8));
        const ny = Math.max(8, Math.min(Math.round(drag.startTop + (cy - drag.startY)), vh - 56));
        setMiniPlayerPos({ x: nx, y: ny });
      };
      const onUp = () => {
        setMiniDragging(false);
        miniDragRef.current = null;
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('touchend', onUp);
      return () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      };
    }, [miniDragging]);

    const handleStartMiniDrag = (e) => {
      if (e.target && e.target.closest && e.target.closest('button, a')) return;
      const cardEl = videoPlayerRef.current;
      if (!cardEl) return;
      const rect = cardEl.getBoundingClientRect();
      const pt = e.touches && e.touches[0] ? e.touches[0] : e;
      miniDragRef.current = {
        startX: pt.clientX,
        startY: pt.clientY,
        startLeft: rect.left,
        startTop: rect.top,
        width: rect.width,
      };
      setMiniDragging(true);
    };

    const handleLaunchFloatingMiniPlayer = (targetTab = 'summary') => {
      setMiniPlayerActive(true);
      setMiniPlayerCollapsed(false);
      setActiveTab(targetTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const availableVideoPlatforms = useMemo(() => {
      if (!window.VideoStudio) return [];
      const counts = new Map();
      for (const v of safeVideos) {
        const info = window.VideoStudio.getMediaInfo(v);
        counts.set(info.platform, (counts.get(info.platform) || 0) + 1);
      }
      const order = ['youtube', 'instagram', 'facebook', 'tiktok', 'link'];
      return order
        .filter((p) => counts.has(p))
        .map((p) => ({ ...window.VideoStudio.PLATFORM_META[p], count: counts.get(p) }));
    }, [safeVideos]);

    const filteredVideos = useMemo(() => {
      const q = videoSearch.trim().toLowerCase();
      return safeVideos.filter((v) => {
        const linked = window.VideoStudio ? window.VideoStudio.getVideoLinkedLessons(v) : [];
        const mInfo = window.VideoStudio ? window.VideoStudio.getMediaInfo(v) : { platform: 'youtube' };
        if (videoPlatformFilter !== 'الكل' && mInfo.platform !== videoPlatformFilter) {
          return false;
        }
        if (
          videoLessonFilter !== 'الكل' &&
          (v.lesson || 'عام') !== videoLessonFilter &&
          !linked.includes(videoLessonFilter)
        ) {
          return false;
        }
        if (q) {
          const hay = `${v.title || ''} ${v.channel || ''} ${v.lesson || ''} ${mInfo.meta ? mInfo.meta.label : ''} ${linked.join(' ')} ${(v.notes || [])
            .map((n) => n.text)
            .join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [safeVideos, videoSearch, videoLessonFilter, videoPlatformFilter]);

    const findVideoForLesson = (rawLesson) => {
      if (!rawLesson || rawLesson === 'عام' || !window.VideoStudio) return null;
      return (
        safeVideos.find((v) => window.VideoStudio.getVideoLinkedLessons(v).includes(rawLesson)) || null
      );
    };

    const openVideoAtLesson = (rawLesson) => {
      const vid = findVideoForLesson(rawLesson);
      if (!vid) return;
      const meta = getLessonMeta(rawLesson);
      const startSec = meta.startSeconds !== null ? meta.startSeconds : 0;
      if (activeTab === 'videos' && activeVideo && activeVideo.id === vid.id) {
        handleJumpToTimestamp(startSec);
        return;
      }
      setActiveVideoId(vid.id);
      setActiveChapterSec(startSec);
      setChaptersPasteOpen(false);
      setChaptersStatusMsg('');
      setVideoStartAt(startSec);
      setVideoPlayNonce((n) => n + 1);
      setActiveTab('videos');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const openSummaryForLesson = (rawLesson) => {
      setSearchQuery('');
      setSelectedLesson(rawLesson ? [rawLesson] : []);
      setSelectedCategory([]);
      setSelectedArticleFilter([]);
      setActiveTab('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleUpdateVideoLinkedLessons = (videoId, nextLinked) => {
      const arr = Array.isArray(nextLinked) ? nextLinked.filter(Boolean) : [];
      const nowIso = new Date().toISOString();
      const summaryLabel =
        arr.length === 0
          ? 'عام'
          : arr.length === 1
          ? cleanLesson(arr[0])
          : `${cleanLesson(arr[0])} (${arr.length} دروس)`;
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) =>
          v.id === videoId
            ? { ...v, linkedLessons: arr, lesson: summaryLabel, updatedAt: nowIso }
            : v
        )
      );
    };

    const handleAddVideo = async (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!window.VideoStudio) return;
      const rawUrl = String(videoUrlInput || '').trim();
      if (!rawUrl) {
        setVideoAddError(T('الصق رابط فيديو يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي رابط تعليمي أولاً'));
        return;
      }
      const parsed = window.VideoStudio.parseMediaUrl
        ? window.VideoStudio.parseMediaUrl(rawUrl)
        : window.VideoStudio.parseYouTubeUrl(rawUrl);
      if (!parsed) {
        setVideoAddError(T('الرابط غير صالح — الصق رابطاً كاملاً من يوتيوب أو إنستجرام أو فيسبوك أو أي موقع تعليمي'));
        return;
      }

      const duplicate = safeVideos.find(
        (v) =>
          (v.url && parsed.canonicalUrl && v.url.toLowerCase() === parsed.canonicalUrl.toLowerCase()) ||
          (parsed.platform === 'youtube' &&
            parsed.videoId &&
            v.videoId === parsed.videoId &&
            (v.playlistId || null) === (parsed.playlistId || null)) ||
          (parsed.platform === 'youtube' && !parsed.videoId && parsed.playlistId && v.playlistId === parsed.playlistId)
      );
      if (duplicate) {
        setActiveVideoId(duplicate.id);
        setVideoStartAt(parsed.startSeconds || 0);
        setVideoPlayNonce((n) => n + 1);
        setVideoUrlInput('');
        setVideoTitleInput('');
        setVideoAddError('');
        showToast(T('هذا المصدر موجود بالفعل في مكتبتك — تم فتحه الآن'));
        return;
      }

      setVideoAddBusy(true);
      setVideoAddError('');
      let meta = null;
      let autoChapters = [];
      try {
        const [metaRes, chRes] = await Promise.all([
          window.VideoStudio.fetchMetadata(parsed).catch(() => null),
          parsed.platform === 'youtube' && parsed.videoId
            ? window.VideoStudio.fetchChaptersViaAppsScript(parsed.videoId).catch(() => ({ chapters: [] }))
            : Promise.resolve({ chapters: [] }),
        ]);
        meta = metaRes;
        if (chRes && Array.isArray(chRes.chapters)) autoChapters = chRes.chapters;
      } catch (err) {}

      const nowIso = new Date().toISOString();
      const fallbackTitle = parsed.defaultTitle || 'مصدر تعليمي';
      const newVideo = {
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: parsed.kind,
        url: parsed.canonicalUrl,
        videoId: parsed.videoId,
        playlistId: parsed.playlistId,
        title: String(videoTitleInput || '').trim() || (meta && meta.title) || fallbackTitle,
        channel: (meta && meta.channel) || parsed.channel || '',
        thumbnail: (meta && meta.thumbnail) || parsed.thumbnail || '',
        lesson: videoLessonInput && videoLessonInput !== 'عام' ? cleanLesson(videoLessonInput) : 'عام',
        linkedLessons: videoLessonInput && videoLessonInput !== 'عام' ? [videoLessonInput] : [],
        notes: [],
        chapters: autoChapters,
        addedAt: nowIso,
        updatedAt: nowIso,
      };

      setVideos((prev) => [newVideo, ...(Array.isArray(prev) ? prev : [])]);
      setActiveVideoId(newVideo.id);
      setVideoPlatformFilter('الكل');
      setActiveChapterSec(null);
      setChaptersPasteOpen(false);
      setChaptersStatusMsg('');
      setVideoStartAt(parsed.startSeconds || 0);
      setVideoPlayNonce((n) => n + 1);
      setVideoUrlInput('');
      setVideoTitleInput('');
      setVideoAddBusy(false);
      const platformLabel =
        (window.VideoStudio.PLATFORM_META[parsed.platform] &&
          T(window.VideoStudio.PLATFORM_META[parsed.platform].label)) ||
        T('رابط تعليمي');
      showToast(
        autoChapters.length > 0
          ? T('تمت إضافة الفيديو وجلب {n} فصول تلقائياً ✓', { n: autoChapters.length })
          : T('تمت إضافة رابط {p} إلى مكتبتك ✓', { p: platformLabel })
      );
    };

    const handleDeleteVideo = (id) => {
      setVideos((prev) => {
        const next = (Array.isArray(prev) ? prev : []).filter((v) => v.id !== id);
        if (activeVideoId === id) {
          setActiveVideoId(next[0] ? next[0].id : null);
          setVideoStartAt(0);
        }
        return next;
      });
      if (editingVideoTitleId === id) setEditingVideoTitleId(null);
      showToast(T('تم حذف الفيديو من مكتبتك'));
    };

    const handleStartEditVideoTitle = (v) => {
      if (!v) return;
      setEditingVideoTitleId(v.id);
      setEditingVideoTitleText(v.title || '');
    };

    const handleSaveVideoTitle = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const cleaned = String(editingVideoTitleText || '').trim();
      if (!editingVideoTitleId || !cleaned) return;
      const nowIso = new Date().toISOString();
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) =>
          v.id === editingVideoTitleId ? { ...v, title: cleaned, updatedAt: nowIso } : v
        )
      );
      setEditingVideoTitleId(null);
      setEditingVideoTitleText('');
      showToast(T('تم تحديث العنوان وحفظه ✓'));
    };

    const handleAddVideoNote = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!activeVideo) return;
      const text = String(videoNoteText || '').trim();
      if (!text) return;
      const secs =
        window.VideoStudio && videoNoteTime.trim()
          ? window.VideoStudio.parseTimestampToSeconds(videoNoteTime)
          : null;
      const formattedTime =
        secs !== null && window.VideoStudio
          ? window.VideoStudio.formatSecondsToTimestamp(secs)
          : '';
      const noteObj = {
        id: `vn-${Date.now()}`,
        time: formattedTime,
        seconds: secs,
        text,
        createdAt: new Date().toISOString(),
      };
      const nowIso = new Date().toISOString();
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) => {
          if (v.id !== activeVideo.id) return v;
          const nextNotes = [noteObj, ...(Array.isArray(v.notes) ? v.notes : [])];
          return { ...v, notes: nextNotes, updatedAt: nowIso };
        })
      );
      setVideoNoteTime('');
      setVideoNoteText('');
      showToast(T('تم حفظ الملحوظة على الفيديو ✓'));
    };

    const handleDeleteVideoNote = (videoId, noteId) => {
      const nowIso = new Date().toISOString();
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) => {
          if (v.id !== videoId) return v;
          return {
            ...v,
            notes: (Array.isArray(v.notes) ? v.notes : []).filter((n) => n.id !== noteId),
            updatedAt: nowIso,
          };
        })
      );
    };

    const handleJumpToTimestamp = (seconds) => {
      if (seconds === null || seconds === undefined) return;
      const sec = Math.max(0, Math.floor(Number(seconds) || 0));
      setActiveChapterSec(sec);
      videoIsPlayingRef.current = true;
      if (activeVideo && sec >= 2 && window.VideoStudio) {
        setVideoLiveSeconds(sec);
        lastSavedResumeRef.current = { id: activeVideo.id, sec, at: Date.now() };
        setVideoResumeMap(window.VideoStudio.saveResumePosition(activeVideo.id, sec));
      }
      const sought =
        window.VideoStudio && videoIframeRef.current
          ? window.VideoStudio.seekIframePlayer(videoIframeRef.current, sec)
          : false;
      if (!sought) {
        setVideoStartAt(sec);
        setVideoPlayNonce((n) => n + 1);
      }
      if (window.innerWidth < 1024 && videoPlayerRef.current) {
        videoPlayerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    const handleFetchVideoChapters = async () => {
      if (!activeVideo || !activeVideo.videoId || !window.VideoStudio) return;
      setChaptersBusy(true);
      setChaptersStatusMsg('');
      const res = await window.VideoStudio.fetchChaptersViaAppsScript(activeVideo.videoId);
      setChaptersBusy(false);
      if (res && res.ok && res.chapters.length > 0) {
        const nowIso = new Date().toISOString();
        setVideos((prev) =>
          (Array.isArray(prev) ? prev : []).map((v) =>
            v.id === activeVideo.id ? { ...v, chapters: res.chapters, updatedAt: nowIso } : v
          )
        );
        setChaptersPasteOpen(false);
        setShowVideoChapters(true);
        try {
          localStorage.setItem('german_trainer_video_chapters_open_v1', '1');
        } catch (e) {}
        showToast(T('تم جلب {n} فصول من يوتيوب تلقائياً وحفظها ✓', { n: res.chapters.length }));
      } else if (res && res.needsPermission) {
        setChaptersStatusMsg(
          'محتاج تمنح إذن الاتصال بيوتيوب مرة واحدة فقط داخل Apps Script: افتح Apps Script ← اختر الدالة extractYouTubeChapters (أو activateYouTubeChaptersPermission) من القائمة العلوية ← اضغط ▶ Run ← Review permissions → Allow. بعدها هيشتغل الجلب التلقائي للأبد!'
        );
      } else if (res && res.supported && res.chapters.length === 0) {
        setChaptersStatusMsg(T('هذا الفيديو لا يحتوي على فصول مقسمة على يوتيوب.'));
      } else {
        setChaptersStatusMsg(
          'تأكد من تحديث Apps Script بآخر نسخة من Code.gs (مع عمل New version → Deploy)، ثم تشغيل الدالة مرة واحدة لمنح الإذن.'
        );
      }
    };

    const toggleVideoLessonsPanel = () => {
      setShowVideoLessons((prev) => {
        const next = !prev;
        try {
          localStorage.setItem('german_trainer_video_lessons_open_v1', next ? '1' : '0');
        } catch (e) {}
        return next;
      });
    };

    const toggleVideoChaptersPanel = () => {
      setShowVideoChapters((prev) => {
        const next = !prev;
        try {
          localStorage.setItem('german_trainer_video_chapters_open_v1', next ? '1' : '0');
        } catch (e) {}
        return next;
      });
    };

    const handleImportPastedChapters = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!activeVideo || !window.VideoStudio) return;
      const parsed = window.VideoStudio.parseChaptersFromText(chaptersPasteText);
      if (parsed.length === 0) {
        setChaptersStatusMsg(T('لم يتم العثور على توقيتات صالحة — الصق نصاً مثل: 00:00 المقدمة / 01:45 التحيات'));
        return;
      }
      const nowIso = new Date().toISOString();
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) =>
          v.id === activeVideo.id ? { ...v, chapters: parsed, updatedAt: nowIso } : v
        )
      );
      setChaptersPasteText('');
      setChaptersPasteOpen(false);
      setChaptersStatusMsg('');
      showToast(T('تم استخراج {n} فصول بنجاح ✓', { n: parsed.length }));
    };

    const handleClearVideoChapters = () => {
      if (!activeVideo) return;
      const nowIso = new Date().toISOString();
      setVideos((prev) =>
        (Array.isArray(prev) ? prev : []).map((v) =>
          v.id === activeVideo.id ? { ...v, chapters: [], updatedAt: nowIso } : v
        )
      );
      setActiveChapterSec(null);
    };

    // Quick In-App Translator (3-Layer: Local Sheet -> Apps Script Google Translate -> MyMemory)
    const trLocalMatches = useMemo(() => {
      if (!translatorOpen || !window.AppTranslator) return [];
      return window.AppTranslator.searchLocalDictionary(trQuery, items);
    }, [translatorOpen, trQuery, items]);

    const getSecondaryTargetLang = (src, dst) => {
      if ((src === 'de' && dst === 'ar') || (src === 'ar' && dst === 'de')) return 'en';
      if ((src === 'de' && dst === 'en') || (src === 'en' && dst === 'de')) return 'ar';
      if ((src === 'ar' && dst === 'en') || (src === 'en' && dst === 'ar')) return 'de';
      return '';
    };

    const handleSwapTrLangs = () => {
      setTrFrom(trTo);
      setTrTo(trFrom);
      setTrError('');
    };

    const handleChangeTrFrom = (nextFrom) => {
      setTrFrom(nextFrom);
      if (nextFrom === trTo) {
        setTrTo(nextFrom === 'ar' ? 'de' : 'ar');
      }
      setTrError('');
    };

    const handleChangeTrTo = (nextTo) => {
      setTrTo(nextTo);
      if (nextTo === trFrom) {
        setTrFrom(nextTo === 'de' ? 'ar' : 'de');
      }
      setTrError('');
    };

    const insertCharInTranslator = (ch) => {
      const el = trInputRef.current;
      if (!el) {
        setTrQuery((prev) => prev + ch);
        return;
      }
      const start = el.selectionStart ?? trQuery.length;
      const end = el.selectionEnd ?? trQuery.length;
      const next = trQuery.slice(0, start) + ch + trQuery.slice(end);
      setTrQuery(next);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + ch.length, start + ch.length);
      }, 0);
    };

    const handleRunTranslate = async (override = null) => {
      if (!window.AppTranslator) return;
      const rawText = String(override && typeof override.text === 'string' ? override.text : trQuery).trim();
      if (!rawText) {
        setTrError(T('اكتب كلمة أو جملة أولاً للترجمة'));
        return;
      }

      let effFrom = (override && override.from) || trFrom;
      let effTo = (override && override.to) || trTo;

      // Smart auto-flip when typing Arabic while source is German (or vice versa)
      if (!override) {
        const hasArabic = /[\u0600-\u06FF]/.test(rawText);
        const hasLatin = /[A-Za-zÄÖÜäöüß]/.test(rawText);
        if (hasArabic && !hasLatin && effFrom !== 'ar') {
          effFrom = 'ar';
          effTo = trFrom === 'en' ? 'en' : 'de';
          setTrFrom(effFrom);
          setTrTo(effTo);
        } else if (hasLatin && !hasArabic && effFrom === 'ar') {
          effFrom = 'de';
          effTo = 'ar';
          setTrFrom(effFrom);
          setTrTo(effTo);
        }
      }

      if (effFrom === effTo) {
        effTo = effFrom === 'ar' ? 'de' : 'ar';
        setTrTo(effTo);
      }

      const to2 = getSecondaryTargetLang(effFrom, effTo);
      setTrLoading(true);
      setTrError('');

      try {
        const res = await window.AppTranslator.translateOnline({
          text: rawText,
          from: effFrom,
          to: effTo,
          to2,
        });
        const fullResult = {
          query: rawText,
          from: effFrom,
          to: effTo,
          to2,
          translated: res.translated,
          translated2: res.translated2 || '',
          alternates: res.alternates || [],
          provider: res.provider,
          providerCode: res.providerCode,
          wikiInfo: null,
        };
        setTrResult(fullResult);
        const nextHist = window.AppTranslator.addToHistory({
          query: rawText,
          from: effFrom,
          to: effTo,
          translated: res.translated,
          translated2: res.translated2 || '',
        });
        setTrHistory(nextHist);

        // Enrich single German word asynchronously with authoritative Wiktionary article + IPA + plural
        const germanCandidate =
          effFrom === 'de' ? rawText : effTo === 'de' ? res.translated : to2 === 'de' ? res.translated2 : '';
        if (
          germanCandidate &&
          window.GermanAutoFill &&
          typeof window.GermanAutoFill.lookupAuthoritativeGerman === 'function'
        ) {
          window.GermanAutoFill.lookupAuthoritativeGerman(germanCandidate)
            .then((wiki) => {
              if (!wiki) return;
              setTrResult((prev) =>
                prev && prev.query === rawText && prev.translated === res.translated
                  ? { ...prev, wikiInfo: wiki }
                  : prev
              );
            })
            .catch(() => {});
        }
      } catch (err) {
        setTrError((err && err.message) || T('تعذر الاتصال بخدمة الترجمة حالياً'));
      } finally {
        setTrLoading(false);
      }
    };

    const openEditDrawer = (it) => {
      autoFillSeqRef.current += 1;
      setEditingItem(it);
      setFormAutoFillState('idle');
      setShowSheetExtraFields(Boolean(it.sheetPron || it.sheetMeaning));
      setFormState({
        category: it.category,
        german: it.german,
        article: it.articleRaw,
        ipa: it.ipa,
        arabic: it.arabic,
        english: it.english || '',
        sheetPron: it.sheetPron,
        sheetMeaning: it.sheetMeaning,
        notes: it.notes,
      });
      setDrawerOpen(true);
    };

    const handleSaveItem = (e) => {
      e.preventDefault();
      if (!formState.german.trim() || !formState.arabic.trim()) return;

      const rowArr = [];
      rowArr[colMap.category] = formState.category.trim() || 'مفردات عامة';
      rowArr[colMap.german] = formState.german.trim();
      rowArr[colMap.article] = formState.article.trim() || '—';
      rowArr[colMap.ipa] = formState.ipa.trim();
      rowArr[colMap.arabic] = formState.arabic.trim();
      rowArr[colMap.sheetPron] = formState.sheetPron.trim();
      rowArr[colMap.sheetMeaning] = formState.sheetMeaning.trim();
      rowArr[colMap.notes] = formState.notes.trim();
      rowArr[colMap.english] = formState.english.trim();

      if (editingItem) {
        updateItem(vocabRangeIndex, editingItem.index_, rowArr);
        showToast(T('تم تحديث البطاقة بنجاح'));
      } else {
        const isCreatingNew = formTargetLesson === '__NEW__';
        const resolvedLesson = isCreatingNew ? formNewLessonName.trim() : formTargetLesson;
        insertItem(vocabRangeIndex, undefined, rowArr, {
          targetLesson: resolvedLesson,
          createNewLesson: isCreatingNew && Boolean(resolvedLesson),
        });
        showToast(
          resolvedLesson
            ? T('تمت إضافة "{w}" إلى {l} ✓', { w: formState.german.trim(), l: cleanLesson(resolvedLesson) })
            : T('تمت إضافة "{w}" إلى قاموسك ✓', { w: formState.german.trim() })
        );
      }
      setDrawerOpen(false);
    };

    const handleDeleteItem = (it) => {
      deleteItem(vocabRangeIndex, it.index_);
      showToast(T('تم حذف "{w}"', { w: it.german }));
    };

    const toggleRevealCard = (idx) => {
      setRevealedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const computePopoverPlacement = (el, popW = 264, estH = 210) => {
      if (!el || typeof window === 'undefined') {
        return {
          flipUp: false,
          alignRight: false,
          fixedLeft: 12,
          fixedTop: 64,
          fixedBottom: null,
          fixedWidth: 264,
        };
      }
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const vw = window.innerWidth || document.documentElement.clientWidth;
      const pad = 12;
      const fixedWidth = Math.min(popW, Math.max(200, vw - pad * 2));
      const triggerCenter = rect.left + rect.width / 2;
      const fixedLeft = Math.max(
        pad,
        Math.min(Math.round(triggerCenter - fixedWidth / 2), vw - fixedWidth - pad)
      );
      const spaceBelow = vh - rect.bottom;
      const spaceAbove = rect.top;
      const flipUp = spaceBelow < estH && spaceAbove > spaceBelow;
      const fixedTop = flipUp ? null : Math.min(Math.max(pad, Math.round(rect.bottom + 8)), vh - pad - 90);
      const fixedBottom = flipUp
        ? Math.min(Math.max(pad, Math.round(vh - rect.top + 8)), vh - pad - 90)
        : null;
      const alignRight = rect.left + fixedWidth > vw - pad;
      return { flipUp, alignRight, fixedLeft, fixedTop, fixedBottom, fixedWidth };
    };

    const getFixedPopoverStyle = (pos, borderColor) => ({
      position: 'fixed',
      left: `${pos && pos.fixedLeft != null ? pos.fixedLeft : 12}px`,
      ...(pos && pos.flipUp
        ? { bottom: `${pos.fixedBottom != null ? pos.fixedBottom : 12}px` }
        : { top: `${pos && pos.fixedTop != null ? pos.fixedTop : 64}px` }),
      width: `${pos && pos.fixedWidth ? pos.fixedWidth : 264}px`,
      maxWidth: 'calc(100vw - 24px)',
      maxHeight: '70vh',
      overflowY: 'auto',
      zIndex: 80,
      backgroundColor: THEME.card,
      borderColor,
    });

    const renderPortaledPopover = (content) => {
      if (typeof document !== 'undefined' && window.ReactDOM && window.ReactDOM.createPortal) {
        return window.ReactDOM.createPortal(content, document.body);
      }
      return content;
    };

    // Close note / quiz-meta / option-info popovers on outside click, Escape, scroll, or resize
    useEffect(() => {
      if (!activeNotePopover && !quizMetaPopover && !optionInfoPopover) return;
      const closeAll = () => {
        setActiveNotePopover(null);
        setQuizMetaPopover(null);
        setOptionInfoPopover(null);
      };
      const onDocClick = () => closeAll();
      const onKey = (e) => {
        if (e.key === 'Escape') closeAll();
      };
      const onScroll = (e) => {
        if (e && e.target && e.target.closest && e.target.closest('.note-floating-popover')) return;
        closeAll();
      };
      const onResize = () => closeAll();
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onKey);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', onResize);
      return () => {
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKey);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onResize);
      };
    }, [activeNotePopover, quizMetaPopover, optionInfoPopover]);

    const handleImportFile = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (Array.isArray(parsed)) {
            onImportBackup(parsed, null);
          } else if (parsed && Array.isArray(parsed.data)) {
            onImportBackup(parsed.data, Array.isArray(parsed.examHistory) ? parsed.examHistory : null);
            if (Array.isArray(parsed.examHistory)) {
              setExamHistory(parsed.examHistory);
            }
            if (parsed.mistakes && typeof parsed.mistakes === 'object' && !Array.isArray(parsed.mistakes)) {
              setMistakesMap(parsed.mistakes);
            }
            if (parsed.progress && typeof parsed.progress === 'object') {
              setProgress(parsed.progress);
            }
            if (Array.isArray(parsed.videos)) {
              setVideos(parsed.videos);
            }
          } else {
            throw new Error('Invalid format');
          }
          setDataModalOpen(false);
          showToast(T('تم استيراد النسخة الاحتياطية بنجاح'));
        } catch (err) {
          showToast(T('ملف النسخة الاحتياطية غير صالح'));
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    };

    const isQuestionCorrect = useMemo(() => {
      if (selectedAnswer === null || !currentQuestion) return false;
      if (currentQuestion.type === 'sentence') {
        return selectedAnswer.toLowerCase() === currentQuestion.correctSentence.toLowerCase();
      }
      if (currentQuestion.type === 'writing') {
        return Boolean(writingResult && writingResult.isCorrect);
      }
      if (currentQuestion.type === 'truefalse' && tfFollowUpActive) {
        return tfFollowUpAnswer === currentQuestion.trueMeaning;
      }
      return selectedAnswer === currentQuestion.correctAnswer;
    }, [selectedAnswer, currentQuestion, tfFollowUpActive, tfFollowUpAnswer, writingResult]);

    const { availableLessons, availableCategories, availableArticles } = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = (it) => {
        if (!q) return true;
        const hay =
          `${it.german} ${it.arabic} ${it.english} ${it.ipa} ${it.sheetPron} ${it.sheetMeaning} ${it.category} ${it.notes}`.toLowerCase();
        return hay.includes(q);
      };
      const matchesArticle = (it, artFilters) => {
        if (!Array.isArray(artFilters) || artFilters.length === 0) return true;
        const key = it.articleKey || 'other';
        return artFilters.includes(key);
      };

      const lessonCounts = new Map();
      for (const it of items) {
        if (!matchesSearch(it)) continue;
        if (selectedCategory.length > 0 && !selectedCategory.includes(it.category)) continue;
        if (!matchesArticle(it, selectedArticleFilter)) continue;
        lessonCounts.set(it.lesson, (lessonCounts.get(it.lesson) || 0) + 1);
      }
      const nextLessons = lessons
        .filter((l) => lessonCounts.has(l))
        .map((l) => ({ name: l, total: lessonCounts.get(l) }));

      const catMap = new Map();
      for (const it of items) {
        if (!matchesSearch(it)) continue;
        if (selectedLesson.length > 0 && !selectedLesson.includes(it.lesson)) continue;
        if (!matchesArticle(it, selectedArticleFilter)) continue;
        if (!catMap.has(it.category)) {
          catMap.set(it.category, { name: it.category, total: 0 });
        }
        catMap.get(it.category).total += 1;
      }
      const nextCategories = Array.from(catMap.values()).sort((a, b) => b.total - a.total);

      const artCounts = { der: 0, die: 0, das: 0, other: 0 };
      for (const it of items) {
        if (!matchesSearch(it)) continue;
        if (selectedLesson.length > 0 && !selectedLesson.includes(it.lesson)) continue;
        if (selectedCategory.length > 0 && !selectedCategory.includes(it.category)) continue;
        if (it.articleKey === 'der') artCounts.der += 1;
        else if (it.articleKey === 'die') artCounts.die += 1;
        else if (it.articleKey === 'das') artCounts.das += 1;
        else artCounts.other += 1;
      }
      const allArticleDefs = [
        { id: 'der', label: 'der (مذكر)', total: artCounts.der },
        { id: 'die', label: 'die (مؤنث)', total: artCounts.die },
        { id: 'das', label: 'das (محايد)', total: artCounts.das },
        { id: 'other', label: 'أفعال / جمل / أخرى', total: artCounts.other },
      ];
      const nextArticles = allArticleDefs.filter((a) => a.total > 0);

      return {
        availableLessons: nextLessons,
        availableCategories: nextCategories,
        availableArticles: nextArticles,
      };
    }, [items, lessons, searchQuery, selectedLesson, selectedCategory, selectedArticleFilter]);

    useEffect(() => {
      if (selectedLesson.length === 0) return;
      const avail = new Set(availableLessons.map((l) => l.name));
      const pruned = selectedLesson.filter((x) => avail.has(x));
      if (pruned.length !== selectedLesson.length) setSelectedLesson(pruned);
    }, [availableLessons, selectedLesson]);

    useEffect(() => {
      if (selectedCategory.length === 0) return;
      const avail = new Set(availableCategories.map((c) => c.name));
      const pruned = selectedCategory.filter((x) => avail.has(x));
      if (pruned.length !== selectedCategory.length) setSelectedCategory(pruned);
    }, [availableCategories, selectedCategory]);

    useEffect(() => {
      if (selectedArticleFilter.length === 0) return;
      const avail = new Set(availableArticles.map((a) => a.id));
      const pruned = selectedArticleFilter.filter((x) => avail.has(x));
      if (pruned.length !== selectedArticleFilter.length) setSelectedArticleFilter(pruned);
    }, [availableArticles, selectedArticleFilter]);

    // Interdependent 3-way multi-select filters for Quiz section
    const { availableQuizLessons, availableQuizCategories, availableQuizTypes } = useMemo(() => {
      const supportsSingleType = (it, qType) => {
        if (qType === 'meaning') return Boolean(it.german && it.arabic && it.arabic !== '—');
        if (qType === 'article')
          return it.articleKey === 'der' || it.articleKey === 'die' || it.articleKey === 'das';
        if (qType === 'sentence') {
          const len = it.german ? it.german.split(/\s+/).length : 0;
          return it.isSentence && len >= 3 && len <= 7 && !it.german.includes('...');
        }
        if (qType === 'truefalse') return Boolean(it.german && it.arabic && it.arabic !== '—');
        if (qType === 'missing') {
          const len = it.german ? it.german.split(/\s+/).length : 0;
          return it.isSentence && len >= 3 && !it.german.includes('...');
        }
        if (qType === 'listening') return Boolean(it.german && it.arabic && it.arabic !== '—');
        if (qType === 'writing') {
          if (!it.german || !it.arabic || it.arabic === '—' || it.german.includes('...')) return false;
          const len = it.german.trim().split(/\s+/).length;
          return len >= 1 && len <= 5;
        }
        if (qType === 'conjugation') {
          return Boolean(window.VerbConjugator && window.VerbConjugator.isConjugatableVerb(it));
        }
        return true;
      };
      const supportsAnyType = (it, typesArr) => {
        if (!Array.isArray(typesArr) || typesArr.length === 0) return true;
        return typesArr.some((t) => supportsSingleType(it, t));
      };

      const lessonCounts = new Map();
      for (const it of items) {
        if (quizCategoryFilter.length > 0 && !quizCategoryFilter.includes(it.category)) continue;
        if (!supportsAnyType(it, quizQuestionType)) continue;
        lessonCounts.set(it.lesson, (lessonCounts.get(it.lesson) || 0) + 1);
      }
      const nextLessons = lessons
        .filter((l) => lessonCounts.has(l))
        .map((l) => ({ name: l, total: lessonCounts.get(l) }));

      const catCounts = new Map();
      for (const it of items) {
        if (quizLessonFilter.length > 0 && !quizLessonFilter.includes(it.lesson)) continue;
        if (!supportsAnyType(it, quizQuestionType)) continue;
        catCounts.set(it.category, (catCounts.get(it.category) || 0) + 1);
      }
      const nextCategories = Array.from(catCounts.entries())
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total);

      const typeDefs = [
        { id: 'meaning', label: 'اختيار المعنى' },
        { id: 'article', label: 'أداة التعريف (der/die/das)' },
        { id: 'sentence', label: 'تكوين الجمل' },
        { id: 'truefalse', label: 'صح وخطأ' },
        { id: 'missing', label: 'أكمل الجملة' },
        { id: 'listening', label: 'استماع وفهم' },
        { id: 'writing', label: 'كتابة وإملاء (Schreiben)' },
        { id: 'conjugation', label: 'تصريف الأفعال (Konjugation)' },
      ];
      const nextTypes = typeDefs
        .map((t) => {
          let count = 0;
          for (const it of items) {
            if (quizLessonFilter.length > 0 && !quizLessonFilter.includes(it.lesson)) continue;
            if (quizCategoryFilter.length > 0 && !quizCategoryFilter.includes(it.category)) continue;
            if (supportsSingleType(it, t.id)) count += 1;
          }
          return { ...t, total: count };
        })
        .filter((t) => t.total > 0);

      return {
        availableQuizLessons: nextLessons,
        availableQuizCategories: nextCategories,
        availableQuizTypes: nextTypes,
      };
    }, [items, lessons, quizLessonFilter, quizCategoryFilter, quizQuestionType]);

    useEffect(() => {
      if (quizLessonFilter.length === 0) return;
      const avail = new Set(availableQuizLessons.map((l) => l.name));
      const pruned = quizLessonFilter.filter((x) => avail.has(x));
      if (pruned.length !== quizLessonFilter.length) setQuizLessonFilter(pruned);
    }, [availableQuizLessons, quizLessonFilter]);

    useEffect(() => {
      if (quizCategoryFilter.length === 0) return;
      const avail = new Set(availableQuizCategories.map((c) => c.name));
      const pruned = quizCategoryFilter.filter((x) => avail.has(x));
      if (pruned.length !== quizCategoryFilter.length) setQuizCategoryFilter(pruned);
    }, [availableQuizCategories, quizCategoryFilter]);

    useEffect(() => {
      if (quizQuestionType.length === 0) return;
      const avail = new Set(availableQuizTypes.map((t) => t.id));
      const pruned = quizQuestionType.filter((x) => avail.has(x));
      if (pruned.length !== quizQuestionType.length) setQuizQuestionType(pruned);
    }, [availableQuizTypes, quizQuestionType]);

    // Reading context label for Layer 1 pinned bar
    const summaryContextLabel = [
      formatMultiFilterLabel(selectedLesson, T('كل الدروس'), cleanLesson),
      selectedCategory.length > 0 ? formatMultiFilterLabel(selectedCategory, '') : null,
      selectedArticleFilter.length > 0 ? formatMultiFilterLabel(selectedArticleFilter, '') : null,
      searchQuery.trim() ? T('بحث: "{q}"', { q: searchQuery.trim() }) : null,
    ]
      .filter(Boolean)
      .join(' • ');

    const hasSummaryFilters =
      selectedLesson.length > 0 ||
      selectedCategory.length > 0 ||
      selectedArticleFilter.length > 0 ||
      searchQuery.trim() !== '';

    // Progress Analytics & Lesson Mastery calculations
    const analytics = useMemo(() => {
      const dailyLog = (progress && progress.dailyLog) || {};
      const wordStats = (progress && progress.wordStats) || {};
      const todayKey = window.ProgressTracker.getTodayKey();
      const todayEntry = dailyLog[todayKey] || { answered: 0, correct: 0 };
      const dailyStreak = window.ProgressTracker.computeCurrentStreak(dailyLog);
      const bestStreak = Math.max((progress && progress.bestStreak) || 0, dailyStreak);
      const last7Days = window.ProgressTracker.getLast7Days(dailyLog);

      let totalAnswered = 0;
      let totalCorrect = 0;
      for (const day of Object.values(dailyLog)) {
        totalAnswered += (day && day.answered) || 0;
        totalCorrect += (day && day.correct) || 0;
      }
      const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

      // Per-lesson and per-category stats
      const lessonMap = new Map();
      const catMap = new Map();
      let practicedUnique = 0;

      for (const it of items) {
        const key = window.MistakeBank.getItemKey(it);
        const st = wordStats[key];
        const practiced = Boolean(st && st.attempts > 0);
        const isMistake = activeMistakeKeySet.has(key);
        if (practiced) practicedUnique += 1;

        if (!lessonMap.has(it.lesson)) {
          lessonMap.set(it.lesson, {
            name: it.lesson,
            total: 0,
            practiced: 0,
            attempts: 0,
            correct: 0,
            mistakes: 0,
          });
        }
        const lObj = lessonMap.get(it.lesson);
        lObj.total += 1;
        if (practiced) lObj.practiced += 1;
        if (st) {
          lObj.attempts += st.attempts || 0;
          lObj.correct += st.correct || 0;
        }
        if (isMistake) lObj.mistakes += 1;

        if (!catMap.has(it.category)) {
          catMap.set(it.category, {
            name: it.category,
            total: 0,
            attempts: 0,
            correct: 0,
            mistakes: 0,
          });
        }
        const cObj = catMap.get(it.category);
        cObj.total += 1;
        if (st) {
          cObj.attempts += st.attempts || 0;
          cObj.correct += st.correct || 0;
        }
        if (isMistake) cObj.mistakes += 1;
      }

      const lessonStats = lessons
        .filter((l) => lessonMap.has(l))
        .map((l) => {
          const obj = lessonMap.get(l);
          const coveragePct = obj.total > 0 ? Math.round((obj.practiced / obj.total) * 100) : 0;
          const accPct = obj.attempts > 0 ? Math.round((obj.correct / obj.attempts) * 100) : null;
          return { ...obj, coveragePct, accPct };
        });

      const weakCategories = Array.from(catMap.values())
        .filter((c) => c.mistakes > 0 || (c.attempts >= 2 && c.correct / c.attempts < 0.8))
        .map((c) => ({
          ...c,
          accPct: c.attempts > 0 ? Math.round((c.correct / c.attempts) * 100) : 0,
        }))
        .sort((a, b) => b.mistakes - a.mistakes || a.accPct - b.accPct)
        .slice(0, 6);

      const examAvg =
        examHistory.length > 0
          ? Math.round(examHistory.reduce((s, e) => s + (e.percentage || 0), 0) / examHistory.length)
          : null;
      const examBest =
        examHistory.length > 0
          ? Math.max(...examHistory.map((e) => e.percentage || 0))
          : null;

      return {
        todayAnswered: todayEntry.answered || 0,
        dailyStreak,
        bestStreak,
        last7Days,
        totalAnswered,
        totalCorrect,
        overallAccuracy,
        practicedUnique,
        coveragePct: items.length > 0 ? Math.round((practicedUnique / items.length) * 100) : 0,
        lessonStats,
        weakCategories,
        examAvg,
        examBest,
      };
    }, [progress, items, lessons, activeMistakeKeySet, examHistory, uiLang]);

    const startFilteredQuiz = ({ lesson = 'الكل', category = 'الكل', mode = 'smart' }) => {
      clearPendingSpeech();
      listeningPlayTokenRef.current += 1;
      setListeningRevealed(false);
      setIsListeningPlaying(false);
      setQuizFormat(mode);
      smartRoundHistoryRef.current = {};
      setSmartRoundNumber(1);
      setSmartRoundFinished(false);
      setQuizFinished(false);
      setQuizLessonFilter(lesson && lesson !== 'الكل' ? [lesson] : []);
      setQuizCategoryFilter(category && category !== 'الكل' ? [category] : []);
      setQuizQuestionType([]);
      setSelectedAnswer(null);
      setTfFollowUpActive(false);
      setTfFollowUpAnswer(null);
      setBuiltTokens([]);
      setLastMistakeEvent(null);
      setQuestionSnapshots({});
      setHighestQuestionIndex(0);
      setCurrentQuestionIndex(0);
      setQuizStats({ correct: 0, total: 0, streak: 0 });
      setExamFinished(false);
      setQuizSeed((s) => s + 1);
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Fast lookup map for individual German words (used for post-answer word-by-word ⓘ popovers)
    const vocabWordLookup = useMemo(() => {
      const map = new Map();
      for (const x of items) {
        if (!x.german || !x.arabic || x.arabic === '—') continue;
        const clean = x.german.replace(/[؟?!.,]/g, '').trim().toLowerCase();
        if (!clean || clean.includes(' ')) continue;
        if (!map.has(clean)) map.set(clean, x);
      }
      return map;
    }, [items]);

    // Compact 6-Pronoun Conjugation Mini-Table (used in Quiz Feedback & Library verb ⓘ popovers)
    const renderConjugationMiniTable = (conj, highlightPronounId = null, compact = false) => {
      if (!conj || !window.VerbConjugator) return null;
      const shortPron = {
        ich: T('أنا'),
        du: T('أنت'),
        er: T('هو / هي'),
        wir: T('نحن'),
        ihr: T('أنتم'),
        sie: T('هم / حضرتك'),
      };
      const conjKindLabel = window.VerbConjugator.getLocalizedKind
        ? window.VerbConjugator.getLocalizedKind(conj, uiLang)
        : conj.kind;
      return html`
        <div className=${`space-y-1.5 ${compact ? 'pt-1.5 border-t border-black/[0.08]' : ''}`}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold" style=${{ color: THEME.primary }}>
              ${T('تصريف الفعل (Präsens) — {k}', { k: conjKindLabel })}
            </span>
            <span className="text-[10px] text-slate-500">${T('اضغط على أي تصريف للاستماع 🔊')}</span>
          </div>
          <div
            dir="ltr"
            className=${`grid ${compact ? 'grid-cols-2 gap-1' : 'grid-cols-2 sm:grid-cols-3 gap-1.5'}`}
          >
            ${window.VerbConjugator.PRONOUNS.map((p) => {
              const isHighlighted = highlightPronounId === p.id;
              const form = conj.forms[p.id];
              const speakStr = `${p.speak} ${conj.speakForms[p.id]}`;
              return html`
                <button
                  key=${p.id}
                  type="button"
                  onClick=${(e) => {
                    e.stopPropagation();
                    speakGerman(speakStr);
                  }}
                  style=${
                    isHighlighted
                      ? {
                          backgroundColor: THEME.primary,
                          color: '#FFFFFF',
                          borderColor: THEME.primary,
                        }
                      : {
                          backgroundColor: compact ? THEME.lane : THEME.card,
                          color: THEME.fg,
                          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.09)',
                        }
                  }
                  className=${`flex items-center justify-between gap-1.5 ${
                    compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
                  } rounded-xl border text-left transition-colors`}
                  title=${T('استمع: {s}', { s: speakStr })}
                >
                  <span className="truncate font-bold">
                    <span className=${isHighlighted ? 'opacity-85 mr-1' : 'opacity-60 mr-1'}>${p.de}</span>
                    <span>${form}</span>
                  </span>
                  ${uiLang !== 'de' &&
                  html`
                    <span
                      dir=${isRtl ? 'rtl' : 'ltr'}
                      className=${`text-[10px] shrink-0 ${isHighlighted ? 'opacity-90' : 'text-slate-500'}`}
                    >
                      ${shortPron[p.id]}
                    </span>
                  `}
                </button>
              `;
            })}
          </div>
        </div>
      `;
    };

    // Compact floating Info (ⓘ) trigger rendered AFTER answering (options, sentence words, proposed meaning)
    const renderOptionInfoTrigger = (optKey, optItem, positionClass, inline = false) => {
      if (!optItem) return null;
      const isOpen = optionInfoPopover && optionInfoPopover.key === optKey;
      const optArtStyle = getArticleStyle(optItem.articleKey, isDark);
      const wrapClass = inline
        ? `relative inline-flex items-center shrink-0 ${isOpen ? 'z-40' : 'z-10'}`
        : `absolute top-1/2 -translate-y-1/2 ${positionClass} ${isOpen ? 'z-40' : 'z-10'}`;
      return html`
        <div
          className=${wrapClass}
          onMouseEnter=${(e) => {
            const pos = computePopoverPlacement(e.currentTarget);
            setOptionInfoPopover((prev) =>
              prev && prev.key === optKey && prev.pinned ? prev : { key: optKey, ...pos, pinned: false }
            );
          }}
          onMouseLeave=${() => {
            setOptionInfoPopover((prev) => (prev && prev.key === optKey && !prev.pinned ? null : prev));
          }}
        >
          <button
            type="button"
            onClick=${(e) => {
              e.stopPropagation();
              const pos = computePopoverPlacement(e.currentTarget);
              setOptionInfoPopover((prev) =>
                prev && prev.key === optKey && prev.pinned ? null : { key: optKey, ...pos, pinned: true }
              );
            }}
            style=${
              isOpen
                ? {
                    backgroundColor: '#0284C7',
                    color: '#FFFFFF',
                    borderColor: '#0284C7',
                  }
                : {
                    backgroundColor: 'transparent',
                    color: isDark ? '#6FAFD4' : '#4B8CB8',
                    borderColor: 'transparent',
                    '--note-hover-bg': isDark ? 'rgba(56, 189, 248, 0.22)' : '#E0F2FE',
                    '--note-hover-border': isDark ? 'rgba(125, 211, 252, 0.38)' : 'rgba(2, 132, 199, 0.3)',
                    '--note-hover-color': isDark ? '#7DD3FC' : '#0369A1',
                  }
            }
            className=${`info-note-btn inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 ${
              isOpen ? 'is-open' : ''
            }`}
            aria-label=${T('عرض ترجمة ونطق هذا الخيار')}
            title=${T('عرض تفاصيل هذا الخيار')}
          >
            <${Info} className="w-3.5 h-3.5" />
          </button>

          ${isOpen &&
          renderPortaledPopover(html`
            <div
              dir=${isRtl ? 'rtl' : 'ltr'}
              data-canvas-id="option-info-popover"
              onClick=${(e) => e.stopPropagation()}
              style=${getFixedPopoverStyle(
                optionInfoPopover,
                isDark ? 'rgba(125, 211, 252, 0.52)' : '#0284C7'
              )}
              className=${`note-floating-popover rounded-2xl border p-3 shadow-2xl ${isRtl ? 'text-right' : 'text-left'} space-y-2`}
            >
              <div dir="ltr" className="flex items-start justify-between gap-2 pb-1.5 border-b border-black/[0.08]">
                <div className="flex items-start gap-2 min-w-0 flex-1 text-left">
                  <button
                    type="button"
                    onClick=${() =>
                      speakGerman(`${optItem.articleKey ? `${optItem.articleKey} ` : ''}${optItem.german}`)
                    }
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="p-1.5 rounded-lg hover:bg-teal-100 transition-colors shrink-0 mt-0.5"
                    title=${T('استماع للنطق بالألمانية')}
                  >
                    <${Volume2} className="w-3.5 h-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      ${optItem.articleKey &&
                      html`
                        <span style=${{ color: optArtStyle.fg }} className="font-bold mr-1">
                          ${optItem.articleKey}
                        </span>
                      `}
                      ${optItem.german}
                    </div>
                    ${optItem.english &&
                    html`<div className="text-[11px] font-medium text-slate-500 leading-snug">${optItem.english}</div>`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick=${() => setOptionInfoPopover(null)}
                  className="p-0.5 rounded-md hover:bg-slate-100 text-slate-400 shrink-0"
                  title=${T('إغلاق')}
                >
                  <${X} className="w-3.5 h-3.5" />
                </button>
              </div>
              <div dir="rtl" className="text-sm font-bold text-teal-800 leading-snug text-right">${optItem.arabic}</div>
              ${optItem.ipa &&
              html`
                <div
                  dir="rtl"
                  className="text-xs font-semibold text-teal-900 bg-teal-50/75 border border-teal-100 px-2 py-1 rounded-lg"
                >
                  ${renderPhoneticText(optItem.ipa)}
                </div>
              `}
            </div>
          `)}
        </div>
      `;
    };

    const activeSection =
      activeTab === 'home' || activeTab === 'progress'
        ? 'home'
        : activeTab === 'quiz' || activeTab === 'mistakes'
        ? 'practice'
        : 'library';

    const launchQuizFromHome = (mode = 'smart') => {
      clearPendingSpeech();
      setQuizMetaPopover(null);
      setOptionInfoPopover(null);
      if (mode === 'mistakes') {
        setMistakesSessionKeys(activeMistakes.map((x) => x.key));
      }
      smartRoundHistoryRef.current = {};
      setSmartRoundNumber(1);
      setSmartRoundFinished(false);
      setQuizFinished(false);
      setQuizFormat(mode);
      setQuestionSnapshots({});
      setHighestQuestionIndex(0);
      applyQuestionSnapshot(null);
      setCurrentQuestionIndex(0);
      setQuizStats({ correct: 0, total: 0, streak: 0 });
      setExamFinished(false);
      setQuizSeed((s) => s + 1);
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 3 Clean Top-Level Pillars (Option A)
    const primaryTabs = [
      { id: 'home', targetTab: 'home', label: T('الرئيسية'), shortLabel: T('الرئيسية'), Icon: Home },
      {
        id: 'practice',
        targetTab: 'quiz',
        label: T('التدريب والاختبارات'),
        shortLabel: T('التدريب'),
        Icon: Brain,
        badge: activeMistakes.length,
      },
      { id: 'library', targetTab: 'summary', label: T('المكتبة والمراجعة'), shortLabel: T('المكتبة'), Icon: BookOpen },
    ];

    const renderSectionSubBar = (section) => {
      if (section === 'practice') {
        const subItems = [
          { id: 'quiz', label: T('الاختبارات التفاعلية'), Icon: Brain },
          { id: 'mistakes', label: T('بنك الأخطاء'), Icon: Target, badge: activeMistakes.length },
        ];
        return html`
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex bg-black/[0.05] p-1 rounded-xl">
              ${subItems.map(
                ({ id, label, Icon, badge }) => html`
                  <button
                    key=${id}
                    type="button"
                    onClick=${() => {
                      setActiveTab(id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style=${
                      activeTab === id
                        ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                        : { color: THEME.fg }
                    }
                    className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <${Icon} className="w-3.5 h-3.5 shrink-0" />
                    <span>${label}</span>
                    ${badge > 0 &&
                    html`
                      <span
                        style=${
                          activeTab === id
                            ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#FFFFFF' }
                            : { backgroundColor: THEME.accent, color: '#FFFFFF' }
                        }
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none font-mono"
                      >
                        ${badge}
                      </span>
                    `}
                  </button>
                `
              )}
            </div>
          </div>
        `;
      }

      if (section === 'library') {
        const subItems = [
          { id: 'summary', label: T('المفردات والجمل'), Icon: Layers, count: items.length },
          { id: 'phonetics', label: T('الحروف الصوتية'), Icon: Volume2 },
          { id: 'notes', label: T('الفوائد اللغوية'), Icon: BookOpen },
          {
            id: 'videos',
            label: T('الفيديوهات والمصادر'),
            Icon: Video,
            count: safeVideos.length > 0 ? safeVideos.length : undefined,
          },
        ];
        return html`
          <div className="flex items-center justify-between gap-2">
            <div className="mobile-pill-strip bg-black/[0.05] p-1 rounded-xl w-full sm:w-fit">
              ${subItems.map(
                ({ id, label, Icon, count }) => html`
                  <button
                    key=${id}
                    type="button"
                    onClick=${() => {
                      setActiveTab(id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style=${
                      activeTab === id
                        ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                        : { color: THEME.fg }
                    }
                    className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <${Icon} className="w-3.5 h-3.5 shrink-0" />
                    <span>${label}</span>
                    ${typeof count === 'number' &&
                    html`
                      <span
                        style=${
                          activeTab === id
                            ? { backgroundColor: 'rgba(255,255,255,0.22)', color: '#FFFFFF' }
                            : { backgroundColor: THEME.lane, color: THEME.primary }
                        }
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none font-mono"
                      >
                        ${count}
                      </span>
                    `}
                  </button>
                `
              )}
            </div>
          </div>
        `;
      }

      if (section === 'home' && activeTab === 'progress') {
        return html`
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex bg-black/[0.05] p-1 rounded-xl">
              <button
                type="button"
                onClick=${() => {
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style=${{ color: THEME.fg }}
                className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
              >
                <${Home} className="w-3.5 h-3.5 shrink-0" />
                <span>${T('الرئيسية')}</span>
              </button>
              <button
                type="button"
                style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
              >
                <${BarChart3} className="w-3.5 h-3.5 shrink-0" />
                <span>${T('أدائي')}</span>
              </button>
            </div>
          </div>
        `;
      }

      return null;
    };

    return html`
      <div
        dir=${isRtl ? 'rtl' : 'ltr'}
        data-canvas-id="app-root"
        style=${{
          backgroundColor: THEME.bg,
          color: THEME.fg,
          fontFamily: THEME.fontBody,
          minHeight: '100vh',
        }}
        className="w-full safe-bottom"
      >
        <!-- Toast Notification -->
        ${toastMsg &&
        html`
          <div
            data-canvas-id="toast-banner"
            style=${{ backgroundColor: isDark ? '#233A34' : THEME.fg, color: '#FFFFFF' }}
            className="fixed bottom-6 left-6 z-50 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 border border-white/10"
          >
            <${CheckCircle2} className="w-4 h-4 text-emerald-400" />
            <span>${toastMsg}</span>
          </div>
        `}

        <!-- Immersive UI Translation Helper Micro-Pill (DE / EN mode only) -->
        ${uiPeek &&
        uiLang !== 'ar' &&
        renderPortaledPopover(html`
          <div
            data-canvas-id="ui-peek-pill"
            data-ui-peek-pill="true"
            dir="rtl"
            onMouseEnter=${() => {
              uiPeekOverPillRef.current = true;
              if (uiPeekHideTimerRef.current) {
                clearTimeout(uiPeekHideTimerRef.current);
                uiPeekHideTimerRef.current = null;
              }
            }}
            onMouseLeave=${() => {
              uiPeekOverPillRef.current = false;
              if (uiPeekHideTimerRef.current) clearTimeout(uiPeekHideTimerRef.current);
              uiPeekHideTimerRef.current = setTimeout(() => {
                uiPeekHideTimerRef.current = null;
                if (!uiPeekOverPillRef.current) {
                  restoreStashedUiPeekTitle();
                  setUiPeek(null);
                }
              }, 160);
            }}
            style=${{
              position: 'fixed',
              left: `${uiPeek.left}px`,
              top: `${uiPeek.top}px`,
              transform: uiPeek.placement === 'above' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
              zIndex: 90,
              maxWidth: 'min(340px, calc(100vw - 20px))',
              backgroundColor: isDark ? 'rgba(20, 34, 31, 0.96)' : 'rgba(255, 255, 255, 0.97)',
              color: isDark ? '#F1F5F9' : '#0F172A',
              borderColor: isDark ? 'rgba(94, 234, 212, 0.35)' : 'rgba(61, 140, 128, 0.35)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-xl text-right"
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style=${{ backgroundColor: THEME.primary }} />
            <span className="text-xs sm:text-[13px] font-bold leading-snug">
              ${uiPeek.arabic}
            </span>
            ${uiLang === 'de' &&
            html`
              <button
                type="button"
                data-canvas-id="ui-peek-speak-btn"
                onClick=${(e) => {
                  e.stopPropagation();
                  speakGerman(uiPeek.sourceText);
                }}
                style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                className="p-1 rounded-full hover:opacity-85 transition-opacity shrink-0"
                title=${T('استمع لنطق هذا العنصر بالألمانية')}
              >
                <${Volume2} className="w-3.5 h-3.5" />
              </button>
            `}
          </div>
        `)}

        <!-- LAYER 2: Controlling Navigation Header (Tucks on scroll down, glides back on scroll up) -->
        <div
          ref=${headerRef}
          className=${`ctrl-stick-wrap ${controlsHidden ? 'is-hidden' : ''} ${isScrolled ? 'is-scrolled' : ''}`}
        >
          <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-8 py-2 sm:py-2.5">
            <header
              data-canvas-id="header-bar"
              className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2 min-w-0 overflow-hidden">
                <button
                  type="button"
                  data-canvas-id="header-title-group"
                  onClick=${() => {
                    setActiveTab('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className=${`flex flex-col gap-0 min-w-0 flex-1 ${isRtl ? 'text-right' : 'text-left'} bg-transparent border-0 p-0 shadow-none`}
                  title=${T('العودة للشاشة الرئيسية')}
                >
                  <div className="hidden sm:flex items-center gap-2">
                    <span
                      style=${{ color: THEME.primary }}
                      className="font-mono text-[11px] tracking-wider uppercase font-semibold whitespace-nowrap"
                    >
                      GOETHE-INSTITUT STYLE • A1
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/[0.05] text-slate-700 font-medium whitespace-nowrap">
                      ${T('{n} مفردة وجملة', { n: items.length })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h1
                      style=${{ fontFamily: THEME.fontHeading }}
                      className="text-base sm:text-xl font-bold tracking-tight truncate"
                    >
                      ${T('مدرب اللغة الألمانية التفاعلي')}
                    </h1>
                    <span className="sm:hidden text-[10px] px-1.5 py-0.5 rounded-full bg-black/[0.06] text-slate-600 font-semibold whitespace-nowrap shrink-0">
                      ${items.length}
                    </span>
                  </div>
                </button>

                <!-- Compact actions beside title on < lg screens -->
                <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    data-canvas-id="open-translator-mobile-btn"
                    onClick=${() => setTranslatorOpen(true)}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
                    title=${T('المترجم الفوري (ألماني ↔ عربي ↔ إنجليزي)')}
                  >
                    <${Languages} className="w-4 h-4" />
                    <span className="hidden sm:inline">${T('مترجم')}</span>
                  </button>
                  <button
                    type="button"
                    onClick=${onToggleTheme}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="p-2 rounded-xl hover:opacity-90 transition-opacity"
                    title=${isDark ? T('التبديل للوضع النهاري') : T('التبديل للوضع الليلي')}
                  >
                    ${isDark ? html`<${Sun} className="w-4 h-4" />` : html`<${Moon} className="w-4 h-4" />`}
                  </button>
                  <button
                    type="button"
                    onClick=${() => onSyncNow(false)}
                    disabled=${syncState.status === 'syncing'}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="relative flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-60 whitespace-nowrap"
                    title=${T('تحديث من Google Sheet')}
                  >
                    <${RefreshCw} className=${`w-4 h-4 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">${syncState.status === 'syncing' ? T('جاري التحديث...') : T('تحديث الشيت')}</span>
                    ${syncState.status === 'synced' &&
                    html`<span className="absolute top-1 right-1 sm:static w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white sm:ring-0" />`}
                  </button>
                  <button
                    type="button"
                    data-canvas-id="open-settings-mobile-btn"
                    onClick=${() => setDataModalOpen(true)}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="p-2 rounded-xl hover:opacity-90 transition-opacity"
                    title=${T('إدارة البيانات والمزامنة')}
                  >
                    <${Database} className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick=${openAddDrawer}
                    style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap"
                  >
                    <${Plus} className="w-4 h-4" />
                    <span className="sm:hidden">${T('إضافة')}</span>
                    <span className="hidden sm:inline">${T('إضافة كلمة')}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-2.5 min-w-0">
                <!-- Clean 3-Pillar Top Switcher (Fits comfortably on Mobile & Laptop with zero clutter!) -->
                <div
                  data-canvas-id="view-switcher"
                  className="grid grid-cols-3 sm:inline-flex bg-black/[0.05] p-1 rounded-xl w-full sm:w-fit gap-0.5"
                >
                  ${primaryTabs.map(
                    ({ id, targetTab, label, shortLabel, Icon, badge }) => html`
                      <button
                        key=${id}
                        type="button"
                        onClick=${() => {
                          setActiveTab(targetTab);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style=${
                          activeSection === id
                            ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                            : { color: THEME.fg }
                        }
                        className="flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <${Icon} className="w-4 h-4 shrink-0" />
                        <span className="sm:hidden">${shortLabel}</span>
                        <span className="hidden sm:inline">${label}</span>
                        ${badge > 0 &&
                        html`
                          <span
                            style=${
                              activeSection === id
                                ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#FFFFFF' }
                                : { backgroundColor: THEME.accent, color: '#FFFFFF' }
                            }
                            className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none font-mono shrink-0"
                          >
                            ${badge}
                          </span>
                        `}
                      </button>
                    `
                  )}
                </div>

                <!-- Desktop Actions (lg+) -->
                <div className="hidden lg:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-canvas-id="open-translator-btn"
                    onClick=${() => setTranslatorOpen(true)}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
                    title=${T('المترجم الفوري (ألماني ↔ عربي ↔ إنجليزي)')}
                  >
                    <${Languages} className="w-4 h-4" />
                    <span>${T('مترجم')}</span>
                  </button>
                  <button
                    type="button"
                    onClick=${onToggleTheme}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="p-2.5 rounded-xl hover:opacity-90 transition-opacity"
                    title=${isDark ? T('التبديل للوضع النهاري') : T('التبديل للوضع الليلي')}
                  >
                    ${isDark ? html`<${Sun} className="w-4 h-4" />` : html`<${Moon} className="w-4 h-4" />`}
                  </button>
                  <button
                    type="button"
                    onClick=${() => onSyncNow(false)}
                    disabled=${syncState.status === 'syncing'}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-60 whitespace-nowrap"
                    title=${T('تحديث تلقائي من Google Sheet')}
                  >
                    <${RefreshCw} className=${`w-4 h-4 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
                    <span>${syncState.status === 'syncing' ? T('جاري التحديث...') : T('تحديث الشيت')}</span>
                    ${syncState.status === 'synced' &&
                    html`<span className="w-2 h-2 rounded-full bg-emerald-500" />`}
                  </button>
                  <button
                    type="button"
                    data-canvas-id="open-settings-btn"
                    onClick=${() => setDataModalOpen(true)}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="p-2.5 rounded-xl hover:opacity-90 transition-opacity"
                    title=${T('إدارة البيانات والمزامنة')}
                  >
                    <${Database} className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    data-canvas-id="add-word-btn"
                    onClick=${openAddDrawer}
                    style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <${Plus} className="w-4 h-4" />
                    <span>${T('إضافة كلمة')}</span>
                  </button>
                </div>
              </div>
            </header>
          </div>
        </div>

        <div data-canvas-id="main-container" className="w-full max-w-[1440px] mx-auto px-3 sm:px-8 py-2.5 sm:py-4 sticky-safe-container">
          <!-- SECTION 0: HOME HUB (Clean Landing Screen) -->
          ${activeTab === 'home' &&
          (() => {
            const greeting = getGermanTimeGreeting();
            return html`
            <main data-canvas-id="home-section" className="max-w-5xl mx-auto space-y-4 sm:space-y-5 py-1 sm:py-3">
              <!-- Minimal Unboxed German Time Greeting -->
              <div className="flex items-center flex-wrap gap-2 px-1 pt-0.5">
                <span
                  dir="ltr"
                  style=${{ color: THEME.primary }}
                  className="text-xl sm:text-2xl font-extrabold tracking-tight"
                >
                  ${greeting.german}
                </span>
                <button
                  type="button"
                  onClick=${() => speakGerman(greeting.german)}
                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                  className="p-1.5 rounded-lg hover:bg-teal-100 transition-colors shrink-0"
                  title=${T('استمع للتحية بالألمانية')}
                >
                  <${Volume2} className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs sm:text-sm font-semibold text-slate-500">
                  ${T('— ماذا تريد أن تذاكر اليوم؟')}
                </span>
              </div>

              <!-- 3 Main Pillar Hub Cards -->
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <!-- Hub Card 1: Practice & Quizzes -->
                <div className="app-card bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center"
                      >
                        <${Brain} className="w-6 h-6" />
                      </div>
                      ${activeMistakes.length > 0 &&
                      html`
                        <span
                          style=${{ backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }}
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                        >
                          ${T('{n} خطأ نشط', { n: activeMistakes.length })}
                        </span>
                      `}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">${T('التدريب والاختبارات')}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        ${T('8 أنواع أسئلة تفاعلية (معنى، أدوات، تصريف أفعال، جمل، استماع، كتابة وإملاء) مع بنك الأخطاء الذكي.')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick=${() => launchQuizFromHome('smart')}
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm"
                    >
                      <${Sparkles} className="w-4 h-4" />
                      <span>${T('ابدأ جولة ذكية')}</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick=${() => launchQuizFromHome('all')}
                        style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                        className="flex-1 px-1.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-center whitespace-nowrap"
                        title=${T('امتحان شامل')}
                      >
                        ${T('امتحان شامل')}
                      </button>
                      <button
                        type="button"
                        onClick=${() => launchQuizFromHome('exam25')}
                        style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                        className="flex-[1.25] px-1.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-center whitespace-nowrap"
                        title=${T('امتحان 25 سؤال')}
                      >
                        ${T('امتحان 25 سؤال')}
                      </button>
                      <button
                        type="button"
                        disabled=${activeMistakes.length === 0}
                        onClick=${() => startMistakesQuiz()}
                        style=${
                          activeMistakes.length > 0
                            ? { backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }
                            : { backgroundColor: THEME.lane, color: THEME.fg }
                        }
                        className="flex-1 px-1.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-center whitespace-nowrap disabled:opacity-45"
                        title=${T('اختبر أخطائي مباشرة ({n})', { n: activeMistakes.length })}
                      >
                        ${T('اختبر أخطائي')}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Hub Card 2: Study Library -->
                <div className="app-card bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center"
                      >
                        <${BookOpen} className="w-6 h-6" />
                      </div>
                      <span
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold font-mono"
                      >
                        ${T('{n} مفردة', { n: items.length })}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">${T('المكتبة والمراجعة')}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        ${T('تصفّح المفردات والجمل بوضع القائمة أو البطاقات، مع مرجع الحروف الصوتية والفوائد اللغوية.')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick=${() => {
                        setActiveTab('summary');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm"
                    >
                      <${Layers} className="w-4 h-4" />
                      <span>${T('المفردات والجمل')}</span>
                    </button>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick=${() => {
                          setActiveTab('phonetics');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                        className="px-2 py-2 rounded-xl text-xs font-bold text-center whitespace-nowrap"
                        title=${T('الحروف والتراكيب الصوتية')}
                      >
                        ${T('الصوتيات')}
                      </button>
                      <button
                        type="button"
                        onClick=${() => {
                          setActiveTab('notes');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                        className="px-2 py-2 rounded-xl text-xs font-bold text-center whitespace-nowrap"
                        title=${T('الفوائد والتصويبات اللغوية')}
                      >
                        ${T('الفوائد')}
                      </button>
                      <button
                        type="button"
                        data-canvas-id="home-videos-btn"
                        onClick=${() => {
                          setActiveTab('videos');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="px-2 py-2 rounded-xl text-xs font-bold text-center whitespace-nowrap"
                        title=${T('استوديو فيديوهات يوتيوب')}
                      >
                        ${T('فيديوهات')}${safeVideos.length > 0 ? ` (${safeVideos.length})` : ''}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Hub Card 3: Progress & Lessons -->
                <div className="app-card bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center"
                      >
                        <${BarChart3} className="w-6 h-6" />
                      </div>
                      <span
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                      >
                        ${T('{n} درس', { n: lessons.length })}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">${T('أدائي')}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        ${T('تابع نشاطك اليومي خلال آخر 7 أيام، وتغطية كل درس، والتصنيفات التي تحتاج تركيزك.')}
                      </p>
                    </div>
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>${T('المتدرَّب عليها: {a} / {b}', { a: analytics.practicedUnique, b: items.length })}</span>
                        <span className="font-mono font-bold" style=${{ color: THEME.primary }}>${analytics.coveragePct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full overflow-hidden" style=${{ backgroundColor: THEME.lane }}>
                        <div
                          style=${{ width: `${analytics.coveragePct}%`, backgroundColor: THEME.primary }}
                          className="h-full rounded-full transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick=${() => {
                        setActiveTab('progress');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm"
                    >
                      <${Trophy} className="w-4 h-4" />
                      <span>${T('عرض أدائي')}</span>
                    </button>
                    <button
                      type="button"
                      onClick=${() => {
                        setActiveTab('mistakes');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      style=${
                        activeMistakes.length > 0
                          ? { backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold text-center"
                    >
                      ${T('بنك الأخطاء ({n})', { n: activeMistakes.length })}
                    </button>
                  </div>
                </div>
              </div>
            </main>
          `;
          })()}

          <!-- SECTION 1: INTERACTIVE QUIZ -->
          ${activeTab === 'quiz' &&
          html`
            <main data-canvas-id="quiz-section" className="space-y-2.5 sm:space-y-3.5">
              ${renderSectionSubBar('practice')}
              <!-- Sticky Quiz Controls Row -->
              <div
                className=${`flt-stick ${controlsHidden ? 'is-hidden' : ''}`}
              >
                <div
                  data-canvas-id="quiz-controls-row"
                  className="flt-stick-inner flex flex-wrap items-center justify-between gap-2 bg-white p-2 sm:p-3 rounded-2xl border border-black/[0.08] shadow-xs"
                >
                  <div className="mobile-pill-strip">
                    ${[
                      { id: 'smart', label: T('جولة ذكية') },
                      { id: 'all', label: T('اختبار شامل') },
                      { id: 'exam25', label: T('امتحان 25 سؤال') },
                      { id: 'mistakes', label: T('اختبار أخطائي'), count: activeMistakes.length },
                    ].map(
                      (m) => html`
                        <button
                          key=${m.id}
                          type="button"
                          data-quiz-mode=${m.id}
                          onClick=${() => {
                            clearPendingSpeech();
                            if (m.id === 'mistakes') {
                              setMistakesSessionKeys(activeMistakes.map((x) => x.key));
                            }
                            smartRoundHistoryRef.current = {};
                            setSmartRoundNumber(1);
                            setSmartRoundFinished(false);
                            setQuizFinished(false);
                            setQuizFormat(m.id);
                            setQuestionSnapshots({});
                            setHighestQuestionIndex(0);
                            applyQuestionSnapshot(null);
                            setCurrentQuestionIndex(0);
                            setQuizStats({ correct: 0, total: 0, streak: 0 });
                            setExamFinished(false);
                            setQuizSeed((s) => s + 1);
                          }}
                          style=${
                            quizFormat === m.id
                              ? {
                                  backgroundColor: m.id === 'mistakes' ? THEME.accent : THEME.primary,
                                  color: '#FFFFFF',
                                }
                              : { backgroundColor: THEME.lane, color: THEME.fg }
                          }
                          className="flex items-center gap-1.5 px-3 py-1 sm:py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>${m.label}</span>
                          ${typeof m.count === 'number' &&
                          html`
                            <span
                              style=${
                                quizFormat === m.id
                                  ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#FFFFFF' }
                                  : { backgroundColor: m.count > 0 ? THEME.accent : '#94A3B8', color: '#FFFFFF' }
                              }
                              className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none font-mono"
                            >
                              ${m.count}
                            </span>
                          `}
                        </button>
                      `
                    )}
                  </div>

                  <div className="flt-controls-row flex flex-wrap items-center gap-2">
                    <${MultiSelectDropdown}
                      allLabel=${T('كل الدروس ({n})', { n: availableQuizLessons.length })}
                      selected=${quizLessonFilter}
                      options=${availableQuizLessons.map((l) => ({ value: l.name, label: cleanLesson(l.name), count: l.total }))}
                      onChange=${(next) => {
                        clearPendingSpeech();
                        smartRoundHistoryRef.current = {};
                        setSmartRoundNumber(1);
                        setSmartRoundFinished(false);
                        setQuizFinished(false);
                        setQuizLessonFilter(next);
                        setQuestionSnapshots({});
                        setHighestQuestionIndex(0);
                        applyQuestionSnapshot(null);
                        setCurrentQuestionIndex(0);
                        setQuizStats({ correct: 0, total: 0, streak: 0 });
                        setExamFinished(false);
                      }}
                      theme=${THEME}
                      isDark=${isDark}
                    />

                    <${MultiSelectDropdown}
                      allLabel=${T('كل التصنيفات ({n})', { n: availableQuizCategories.length })}
                      selected=${quizCategoryFilter}
                      options=${availableQuizCategories.map((c) => ({ value: c.name, label: c.name, count: c.total }))}
                      onChange=${(next) => {
                        clearPendingSpeech();
                        smartRoundHistoryRef.current = {};
                        setSmartRoundNumber(1);
                        setSmartRoundFinished(false);
                        setQuizFinished(false);
                        setQuizCategoryFilter(next);
                        setQuestionSnapshots({});
                        setHighestQuestionIndex(0);
                        applyQuestionSnapshot(null);
                        setCurrentQuestionIndex(0);
                        setQuizStats({ correct: 0, total: 0, streak: 0 });
                        setExamFinished(false);
                      }}
                      theme=${THEME}
                      isDark=${isDark}
                    />

                    <${MultiSelectDropdown}
                      allLabel=${T('كل أنواع الأسئلة')}
                      selected=${quizQuestionType}
                      options=${availableQuizTypes.map((t) => ({ value: t.id, label: T(t.label), count: t.total }))}
                      onChange=${(next) => {
                        clearPendingSpeech();
                        smartRoundHistoryRef.current = {};
                        setSmartRoundNumber(1);
                        setSmartRoundFinished(false);
                        setQuizFinished(false);
                        setQuizQuestionType(next);
                        setQuestionSnapshots({});
                        setHighestQuestionIndex(0);
                        applyQuestionSnapshot(null);
                        setCurrentQuestionIndex(0);
                        setQuizStats({ correct: 0, total: 0, streak: 0 });
                        setExamFinished(false);
                      }}
                      theme=${THEME}
                      isDark=${isDark}
                    />
                  </div>
                </div>
              </div>

              <!-- Quiz Content Area -->
              <div className="flex justify-center">
                ${quizFormat === 'exam25' && examFinished
                  ? html`
                      <div ref=${quizCardRef} className="w-full max-w-4xl mx-auto space-y-6">
                        <div className="bg-white rounded-2xl border border-black/[0.09] shadow-sm p-6 sm:p-8 text-center space-y-5">
                          <div
                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
                          >
                            <${Trophy} className="w-8 h-8" />
                          </div>
                          <div className="space-y-1">
                            <h2 className="text-2xl font-bold">${T('اكتمل الامتحان الشامل!')}</h2>
                            <p className="text-sm text-slate-600">
                              ${quizStats.correct / Math.max(quizQuestions.length, 1) >= 0.8
                                ? T('ممتاز جداً! (Sehr gut!) مستواك رائع')
                                : quizStats.correct / Math.max(quizQuestions.length, 1) >= 0.6
                                ? T('جيد جداً! (Gut gemacht!) واصل التقدم')
                                : T('بداية جيدة! (Weiter üben!) راجع البطاقات وحاول مجدداً')}
                            </p>
                          </div>
                          <div
                            style=${{ backgroundColor: THEME.lane }}
                            className="inline-flex items-center gap-6 px-8 py-4 rounded-2xl"
                          >
                            <div className="text-center">
                              <div className="text-3xl font-bold font-mono" style=${{ color: THEME.primary }}>
                                ${quizStats.correct} / ${quizQuestions.length}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('الدرجة النهائية')}</div>
                            </div>
                            <div className="w-px h-10 bg-black/[0.1]" />
                            <div className="text-center">
                              <div className="text-3xl font-bold font-mono" style=${{ color: THEME.accent }}>
                                ${quizQuestions.length > 0
                                  ? Math.round((quizStats.correct / quizQuestions.length) * 100)
                                  : 0}%
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('النسبة المئوية')}</div>
                            </div>
                          </div>
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick=${handleResetQuiz}
                              style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm hover:opacity-95"
                            >
                              <${RotateCcw} className="w-4 h-4" />
                              <span>${T('بدء امتحان جديد (25 سؤال)')}</span>
                            </button>
                          </div>
                        </div>

                        ${examHistory.length > 0 &&
                        html`
                          <div className="app-card bg-white rounded-2xl border p-5 space-y-3">
                            <div className="flex items-center gap-2">
                              <${History} className="w-5 h-5" style=${{ color: THEME.primary }} />
                              <h3 className="text-base font-bold">${T('سجل درجات الامتحانات ({n})', { n: examHistory.length })}</h3>
                            </div>
                            <div className="divide-y divide-black/[0.06] rounded-xl overflow-hidden border border-black/[0.06]">
                              ${examHistory.map(
                                (h, idx) => html`
                                  <div key=${h.id} className="zebra-row px-3 py-2.5 flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-3">
                                      <span
                                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                        className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                      >
                                        #${examHistory.length - idx}
                                      </span>
                                      <span className="font-medium text-slate-700">${cleanLesson(h.lesson)}</span>
                                      <span className="text-xs text-slate-400">${h.time}</span>
                                    </div>
                                    <div className="flex items-center gap-3 font-mono font-bold">
                                      <span>${h.correct} / ${h.total}</span>
                                      <span
                                        style=${{
                                          backgroundColor:
                                            h.percentage >= 60 ? THEME.status.success.bg : THEME.status.danger.bg,
                                          color:
                                            h.percentage >= 60 ? THEME.status.success.fg : THEME.status.danger.fg,
                                        }}
                                        className="px-2.5 py-0.5 rounded-full text-xs"
                                      >
                                        ${h.percentage}%
                                      </span>
                                    </div>
                                  </div>
                                `
                              )}
                            </div>
                          </div>
                        `}
                      </div>
                    `
                  : quizFormat === 'smart' && smartRoundFinished
                  ? html`
                      <div ref=${quizCardRef} data-canvas-id="smart-round-summary" className="w-full max-w-4xl mx-auto">
                        <div className="app-card bg-white rounded-2xl border p-6 sm:p-8 text-center space-y-5">
                          <div
                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
                          >
                            <${Sparkles} className="w-8 h-8" />
                          </div>
                          <div className="space-y-1.5">
                            <h2 className="text-2xl font-bold">
                              ${T('اكتملت الجولة #{n}!', { n: smartRoundNumber })}
                            </h2>
                            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                              ${T('راجعت {n} كلمة بسؤال متنوّع لكل كلمة (الأولوية للكلمات الجديدة والأصعب).', {
                                n: quizQuestions.length,
                              })}
                            </p>
                          </div>
                          <div
                            style=${{ backgroundColor: THEME.lane }}
                            className="inline-flex flex-wrap items-center justify-center gap-5 sm:gap-7 px-6 sm:px-8 py-4 rounded-2xl"
                          >
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.primary }}>
                                ${quizStats.correct} / ${quizQuestions.length}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('الدرجة النهائية')}</div>
                            </div>
                            <div className="w-px h-10 bg-black/[0.1]" />
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.accent }}>
                                ${quizQuestions.length > 0
                                  ? Math.round((quizStats.correct / quizQuestions.length) * 100)
                                  : 0}%
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('النسبة المئوية')}</div>
                            </div>
                            <div className="w-px h-10 bg-black/[0.1]" />
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.fg }}>
                                ${quizQuestions.length}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('كلمات الجولة')}</div>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                            <button
                              type="button"
                              data-canvas-id="smart-next-round-btn"
                              onClick=${handleStartNextSmartRound}
                              style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm hover:opacity-95"
                            >
                              <${Sparkles} className="w-4 h-4" />
                              <span>${T('جولة تانية بأنواع أسئلة مختلفة')}</span>
                            </button>
                            <button
                              type="button"
                              onClick=${() => {
                                clearPendingSpeech();
                                smartRoundHistoryRef.current = {};
                                setSmartRoundNumber(1);
                                setSmartRoundFinished(false);
                                setQuizFinished(false);
                                setQuizFormat('all');
                                setQuestionSnapshots({});
                                setHighestQuestionIndex(0);
                                applyQuestionSnapshot(null);
                                setCurrentQuestionIndex(0);
                                setQuizStats({ correct: 0, total: 0, streak: 0 });
                                setExamFinished(false);
                                setQuizSeed((s) => s + 1);
                              }}
                              style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border border-black/[0.08]"
                            >
                              <${RotateCcw} className="w-4 h-4" />
                              <span>${T('التبديل للاختبار الشامل')}</span>
                            </button>
                            ${activeMistakes.length > 0 &&
                            html`
                              <button
                                type="button"
                                onClick=${() => startMistakesQuiz()}
                                style=${{ backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
                              >
                                <${Target} className="w-4 h-4" />
                                <span>${T('اختبر أخطائي مباشرة ({n})', { n: activeMistakes.length })}</span>
                              </button>
                            `}
                          </div>
                        </div>
                      </div>
                    `
                  : (quizFormat === 'all' || quizFormat === 'mistakes') && quizFinished
                  ? html`
                      <div ref=${quizCardRef} data-canvas-id="quiz-complete-summary" className="w-full max-w-4xl mx-auto">
                        <div className="app-card bg-white rounded-2xl border p-6 sm:p-8 text-center space-y-5">
                          <div
                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
                          >
                            <${Trophy} className="w-8 h-8" />
                          </div>
                          <div className="space-y-1.5">
                            <h2 className="text-2xl font-bold">
                              ${quizFormat === 'mistakes'
                                ? activeMistakes.length === 0
                                  ? T('مبروك! أتقنت كل أخطائك! 🎉')
                                  : T('مبروك! أتممت جلسة مراجعة الأخطاء!')
                                : T('مبروك! أتممت الاختبار الشامل!')}
                            </h2>
                            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                              ${quizFormat === 'mistakes' && activeMistakes.length === 0
                                ? T('رائع! لم يتبقَّ أي خطأ نشط في بنك الأخطاء.')
                                : quizStats.correct / Math.max(quizQuestions.length, 1) >= 0.8
                                ? T('ممتاز جداً! (Sehr gut!) مستواك رائع')
                                : quizStats.correct / Math.max(quizQuestions.length, 1) >= 0.6
                                ? T('جيد جداً! (Gut gemacht!) واصل التقدم')
                                : T('بداية جيدة! (Weiter üben!) راجع البطاقات وحاول مجدداً')}
                            </p>
                          </div>
                          <div
                            style=${{ backgroundColor: THEME.lane }}
                            className="inline-flex flex-wrap items-center justify-center gap-5 sm:gap-7 px-6 sm:px-8 py-4 rounded-2xl"
                          >
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.primary }}>
                                ${quizStats.correct} / ${quizQuestions.length}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('الدرجة النهائية')}</div>
                            </div>
                            <div className="w-px h-10 bg-black/[0.1]" />
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.accent }}>
                                ${quizQuestions.length > 0
                                  ? Math.round((quizStats.correct / quizQuestions.length) * 100)
                                  : 0}%
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('النسبة المئوية')}</div>
                            </div>
                            <div className="w-px h-10 bg-black/[0.1]" />
                            <div className="text-center">
                              <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.fg }}>
                                ${quizQuestions.length}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">${T('عدد الأسئلة')}</div>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                            ${quizFormat === 'mistakes'
                              ? activeMistakes.length > 0
                                ? html`
                                    <button
                                      type="button"
                                      onClick=${() => startMistakesQuiz()}
                                      style=${{ backgroundColor: THEME.accent, color: '#FFFFFF' }}
                                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm hover:opacity-95"
                                    >
                                      <${Target} className="w-4 h-4" />
                                      <span>${T('مراجعة الأخطاء المتبقية ({n})', { n: activeMistakes.length })}</span>
                                    </button>
                                  `
                                : null
                              : html`
                                  <button
                                    type="button"
                                    onClick=${handleResetQuiz}
                                    style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm hover:opacity-95"
                                  >
                                    <${RotateCcw} className="w-4 h-4" />
                                    <span>${T('إعادة الاختبار بترتيب جديد')}</span>
                                  </button>
                                `}
                            <button
                              type="button"
                              onClick=${() => {
                                clearPendingSpeech();
                                smartRoundHistoryRef.current = {};
                                setSmartRoundNumber(1);
                                setSmartRoundFinished(false);
                                setQuizFinished(false);
                                setQuizFormat('smart');
                                setQuestionSnapshots({});
                                setHighestQuestionIndex(0);
                                applyQuestionSnapshot(null);
                                setCurrentQuestionIndex(0);
                                setQuizStats({ correct: 0, total: 0, streak: 0 });
                                setExamFinished(false);
                                setQuizSeed((s) => s + 1);
                              }}
                              style=${
                                quizFormat === 'mistakes' && activeMistakes.length === 0
                                  ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                  : { backgroundColor: THEME.lane, color: THEME.fg }
                              }
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border border-black/[0.08]"
                            >
                              <${Sparkles} className="w-4 h-4" />
                              <span>
                                ${quizFormat === 'mistakes' && activeMistakes.length === 0
                                  ? T('ابدأ جولة ذكية')
                                  : T('جولة ذكية')}
                              </span>
                            </button>
                            ${quizFormat === 'all' &&
                            activeMistakes.length > 0 &&
                            html`
                              <button
                                type="button"
                                onClick=${() => startMistakesQuiz()}
                                style=${{ backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
                              >
                                <${Target} className="w-4 h-4" />
                                <span>${T('اختبر أخطائي مباشرة ({n})', { n: activeMistakes.length })}</span>
                              </button>
                            `}
                          </div>
                        </div>
                      </div>
                    `
                  : currentQuestion
                  ? html`
                      <div ref=${quizCardRef} className="app-card bg-white rounded-2xl border p-3.5 sm:p-5 w-full max-w-4xl flex-1">
                        <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2 mb-2.5 sm:mb-3">
                          <div className="flex items-center gap-1.5 min-w-0 flex-1">
                            <div
                              className="relative shrink-0"
                              onMouseEnter=${(e) => {
                                const pos = computePopoverPlacement(e.currentTarget);
                                setQuizMetaPopover((prev) =>
                                  prev && prev.pinned ? prev : { ...pos, pinned: false }
                                );
                              }}
                              onMouseLeave=${() => {
                                setQuizMetaPopover((prev) => (prev && !prev.pinned ? null : prev));
                              }}
                            >
                              <button
                                type="button"
                                onClick=${(e) => {
                                  e.stopPropagation();
                                  const pos = computePopoverPlacement(e.currentTarget);
                                  setQuizMetaPopover((prev) =>
                                    prev && prev.pinned ? null : { ...pos, pinned: true }
                                  );
                                }}
                                style=${
                                  quizMetaPopover
                                    ? {
                                        backgroundColor: '#0284C7',
                                        color: '#FFFFFF',
                                        borderColor: '#0284C7',
                                      }
                                    : {
                                        backgroundColor: 'transparent',
                                        color: isDark ? '#6FAFD4' : '#4B8CB8',
                                        borderColor: 'transparent',
                                        '--note-hover-bg': isDark ? 'rgba(56, 189, 248, 0.2)' : '#E0F2FE',
                                        '--note-hover-border': isDark
                                          ? 'rgba(125, 211, 252, 0.36)'
                                          : 'rgba(2, 132, 199, 0.28)',
                                        '--note-hover-color': isDark ? '#7DD3FC' : '#0369A1',
                                      }
                                }
                                className=${`info-note-btn inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 ${
                                  quizMetaPopover ? 'is-open' : ''
                                }`}
                                aria-label=${T('تفاصيل الدرس والتصنيف')}
                                title=${T('عرض الدرس والتصنيف')}
                              >
                                <${Info} className="w-3.5 h-3.5" />
                              </button>

                              ${quizMetaPopover &&
                              renderPortaledPopover(html`
                                <div
                                  dir=${isRtl ? 'rtl' : 'ltr'}
                                  data-canvas-id="quiz-meta-popover"
                                  onClick=${(e) => e.stopPropagation()}
                                  style=${getFixedPopoverStyle(
                                    quizMetaPopover,
                                    isDark ? 'rgba(125, 211, 252, 0.52)' : '#0284C7'
                                  )}
                                  className=${`note-floating-popover rounded-2xl border p-3 shadow-2xl ${isRtl ? 'text-right' : 'text-left'} space-y-2`}
                                >
                                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/[0.08]">
                                    <span
                                      className="text-[11px] font-bold flex items-center gap-1"
                                      style=${{ color: isDark ? '#7DD3FC' : '#0369A1' }}
                                    >
                                      <${Info} className="w-3.5 h-3.5 shrink-0" />
                                      <span>${T('تفاصيل السؤال')}</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick=${() => setQuizMetaPopover(null)}
                                      className="p-0.5 rounded-md hover:bg-slate-100 text-slate-400 shrink-0"
                                      title=${T('إغلاق')}
                                    >
                                      <${X} className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <div
                                    style=${{ backgroundColor: THEME.lane }}
                                    className="text-xs text-slate-700 px-2.5 py-2 rounded-xl space-y-1.5"
                                  >
                                    <div title=${currentQuestion.item.lesson}>
                                      <strong>${T('الدرس:')}</strong> ${cleanLesson(currentQuestion.item.lesson)}
                                    </div>
                                    <div><strong>${T('التصنيف:')}</strong> ${currentQuestion.item.category}</div>
                                    ${(() => {
                                      const linkedVid = findVideoForLesson(currentQuestion.item.lesson);
                                      if (!linkedVid) return null;
                                      const lMeta = getLessonMeta(currentQuestion.item.lesson);
                                      return html`
                                        <button
                                          type="button"
                                          onClick=${() => {
                                            setQuizMetaPopover(null);
                                            openVideoAtLesson(currentQuestion.item.lesson);
                                          }}
                                          style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                          className="mt-1 w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-black/[0.08] hover:opacity-90"
                                        >
                                          <${Play} className="w-3 h-3" />
                                          <span>
                                            ${T('شاهد شرح الدرس')}${lMeta.startLabel ? ` (${lMeta.startLabel})` : ''}
                                          </span>
                                        </button>
                                      `;
                                    })()}
                                  </div>
                                </div>
                              `)}
                            </div>
                            <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                              ${T(currentQuestion.prompt)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            ${quizFormat === 'smart' &&
                            html`
                              <span
                                data-canvas-id="smart-round-badge"
                                style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold whitespace-nowrap border border-black/[0.06]"
                              >
                                ${T('جولة #{n}', { n: smartRoundNumber })}
                              </span>
                            `}
                            <span
                              data-canvas-id="quiz-progress-counter"
                              className="text-[11px] sm:text-xs font-mono text-slate-500 whitespace-nowrap"
                            >
                              ${(currentQuestionIndex % quizQuestions.length) + 1}/${quizQuestions.length}
                            </span>
                            <div
                              style=${{ backgroundColor: THEME.lane }}
                              className="flex items-center px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl text-[11px] sm:text-xs font-mono font-semibold whitespace-nowrap"
                              title=${T('النتيجة الحالية')}
                            >
                              <span>${quizStats.correct}/${quizStats.total}</span>
                            </div>
                            <button
                              type="button"
                              onClick=${handleResetQuiz}
                              title=${T('إعادة الاختبار')}
                              className="p-1.5 rounded-xl border border-black/[0.1] bg-white hover:bg-black/[0.04] transition-colors"
                            >
                              <${RotateCcw} className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div style=${{ backgroundColor: THEME.lane }} className="p-3.5 sm:p-4 rounded-2xl text-center mb-3.5 sm:mb-4">
                          ${currentQuestion.type === 'listening'
                            ? html`
                                <div className="flex items-center justify-center gap-2 sm:gap-3 flex-nowrap">
                                  <button
                                    type="button"
                                    data-canvas-id="listening-play-btn"
                                    onClick=${() => handlePlayListeningAudio(0.92)}
                                    style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
                                  >
                                    <${Volume2} className=${`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isListeningPlaying ? 'animate-pulse' : ''}`} />
                                    <span>${T('تشغيل الصوت')}</span>
                                  </button>
                                  <button
                                    type="button"
                                    data-canvas-id="listening-slow-btn"
                                    onClick=${() => handlePlayListeningAudio(0.62)}
                                    style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border border-black/[0.12] shadow-xs hover:bg-slate-50 transition-colors whitespace-nowrap"
                                    title=${T('استماع بسرعة بطيئة')}
                                  >
                                    <span>🐢</span>
                                    <span>${T('بطيء')}</span>
                                  </button>
                                </div>
                              `
                            : currentQuestion.type === 'writing'
                            ? html`
                                <div className="space-y-2">
                                  <div
                                    dir="rtl"
                                    className=${`${getTargetFontClass(currentQuestion.target)} font-bold tracking-tight text-slate-900`}
                                  >
                                    ${currentQuestion.target}
                                  </div>
                                  <div className="flex items-center justify-center gap-2 flex-nowrap">
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const it = currentQuestion.item;
                                        speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`, 0.92);
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors whitespace-nowrap"
                                      title=${T('استماع للنطق بالألمانية (إملاء سمعي)')}
                                    >
                                      <${Volume2} className="w-4 h-4" />
                                      <span>${T('استماع للإملاء')}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const it = currentQuestion.item;
                                        speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`, 0.6);
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border border-black/[0.1] shadow-xs hover:bg-slate-50 transition-colors whitespace-nowrap"
                                    >
                                      <span>🐢</span>
                                      <span>${T('بطيء')}</span>
                                    </button>
                                  </div>
                                  ${writingHintShown &&
                                  selectedAnswer === null &&
                                  html`
                                    <div
                                      dir="ltr"
                                      className="inline-block px-3.5 py-1 rounded-xl bg-white/90 border border-teal-200 font-mono text-sm sm:text-base font-bold tracking-widest text-teal-900"
                                    >
                                      ${buildWritingHint(currentQuestion.item)}
                                    </div>
                                  `}
                                </div>
                              `
                            : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? T('استماع لمصدر الفعل بالألمانية')
                                          : T('استماع للضمير مع التصريف الصحيح')
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${T(currentQuestion.pronoun.ar)}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      ${T('الفعل:')} <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`
                                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                  <div
                                    data-ui-peek-ignore="true"
                                    dir=${currentQuestion.type === 'sentence' ? 'rtl' : 'ltr'}
                                    className=${`${getTargetFontClass(currentQuestion.target)} font-bold tracking-tight`}
                                  >
                                    ${currentQuestion.target}
                                  </div>
                                  ${(currentQuestion.type !== 'sentence' || selectedAnswer !== null) &&
                                  html`
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const it = currentQuestion.item;
                                        if (currentQuestion.type === 'missing' && selectedAnswer === null) {
                                          speakGermanWithBlank(currentQuestion.target);
                                          return;
                                        }
                                        const textToSpeak =
                                          currentQuestion.type === 'sentence' || currentQuestion.type === 'missing'
                                            ? it.german
                                            : currentQuestion.type === 'article' && selectedAnswer === null
                                            ? it.german
                                            : `${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`;
                                        speakGerman(textToSpeak);
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        currentQuestion.type === 'missing' && selectedAnswer === null
                                          ? T('استماع للجملة مع سكتة مكان الكلمة المفقودة')
                                          : T('استماع للنطق بالألمانية')
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  `}
                                </div>
                              `}
                          ${currentQuestion.proposedMeaning &&
                          html`
                            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 border border-black/[0.08] text-sm sm:text-base font-bold text-teal-900">
                              <span>${T('المعنى المقترح:')} <span dir="rtl">${currentQuestion.proposedMeaning}</span></span>
                              ${selectedAnswer !== null &&
                              currentQuestion.proposedItem &&
                              renderOptionInfoTrigger(
                                `proposed-${currentQuestion.id}`,
                                currentQuestion.proposedItem,
                                '',
                                true
                              )}
                            </div>
                          `}
                          ${currentQuestion.hintArabic &&
                          html`
                            <div className="mt-1.5 text-xs sm:text-sm text-slate-600 font-medium">
                              ${T('المعنى:')} <span dir="rtl">${currentQuestion.hintArabic}</span>
                            </div>
                          `}
                        </div>

                        <!-- Listening Listen-First Gate (hides options until audio playback completes) -->
                        ${currentQuestion.type === 'listening' &&
                        !listeningRevealed &&
                        selectedAnswer === null &&
                        html`
                          <div
                            data-canvas-id="listening-gate"
                            style=${{ backgroundColor: THEME.lane }}
                            className="rounded-2xl border-2 border-dashed border-black/[0.12] p-5 sm:p-6 text-center space-y-3"
                          >
                            <p
                              className="text-xs sm:text-sm font-semibold leading-relaxed"
                              style=${{ color: isListeningPlaying ? THEME.primary : THEME.fg }}
                            >
                              ${isListeningPlaying
                                ? T('🔊 استمع جيداً وفكّر في المعنى — ستظهر الاختيارات فور انتهاء النطق...')
                                : T('🎧 اضغط «تشغيل الصوت» واستمع أولاً — ستظهر الاختيارات تلقائياً بعد انتهاء النطق.')}
                            </p>
                            <button
                              type="button"
                              data-canvas-id="listening-skip-audio-btn"
                              onClick=${() => {
                                listeningPlayTokenRef.current += 1;
                                setIsListeningPlaying(false);
                                setListeningRevealed(true);
                              }}
                              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline underline-offset-4 transition-colors"
                            >
                              ${T('إظهار الاختيارات بدون صوت')}
                            </button>
                          </div>
                        `}

                        <!-- Multiple Choice Options -->
                        ${(currentQuestion.type === 'meaning' ||
                          currentQuestion.type === 'article' ||
                          currentQuestion.type === 'truefalse' ||
                          currentQuestion.type === 'missing' ||
                          (currentQuestion.type === 'listening' && (listeningRevealed || selectedAnswer !== null)) ||
                          currentQuestion.type === 'conjugation') &&
                        html`
                          <div
                            ref=${currentQuestion.type === 'listening' ? listeningOptionsRef : null}
                            data-canvas-id=${currentQuestion.type === 'listening' ? 'listening-options' : undefined}
                            className=${`grid gap-2 sm:gap-2.5 ${
                              currentQuestion.type === 'article'
                                ? 'grid-cols-3'
                                : currentQuestion.type === 'truefalse' ||
                                  currentQuestion.type === 'missing' ||
                                  currentQuestion.type === 'conjugation'
                                ? 'grid-cols-2'
                                : 'grid-cols-1 sm:grid-cols-2'
                            }`}
                          >
                            ${currentQuestion.options.map((opt) => {
                              const isSelected = selectedAnswer === opt;
                              const isCorrectOpt = opt === currentQuestion.correctAnswer;
                              let btnStyle = {
                                backgroundColor: THEME.card,
                                borderColor: THEME.borderSubtle,
                                color: THEME.fg,
                              };
                              if (selectedAnswer !== null) {
                                if (isCorrectOpt) {
                                  btnStyle = {
                                    backgroundColor: THEME.status.success.bg,
                                    borderColor: '#16A34A',
                                    color: THEME.status.success.fg,
                                  };
                                } else if (isSelected) {
                                  btnStyle = {
                                    backgroundColor: THEME.status.danger.bg,
                                    borderColor: '#DC2626',
                                    color: THEME.status.danger.fg,
                                  };
                                }
                              } else if (tfFollowUpActive && opt === 'خطأ') {
                                btnStyle = {
                                  backgroundColor: THEME.status.success.bg,
                                  borderColor: '#16A34A',
                                  color: THEME.status.success.fg,
                                };
                              }

                              const optItem =
                                selectedAnswer !== null
                                  ? currentQuestion.type === 'meaning' || currentQuestion.type === 'listening'
                                    ? currentQuestion.optionItemsByArabic && currentQuestion.optionItemsByArabic[opt]
                                    : currentQuestion.type === 'missing'
                                    ? currentQuestion.optionItemsByWord && currentQuestion.optionItemsByWord[opt]
                                    : null
                                  : null;
                              const optKey = `main-${currentQuestion.id}-${opt}`;
                              const isOptInfoOpen = optionInfoPopover && optionInfoPopover.key === optKey;
                              const isLtrOpt =
                                currentQuestion.type === 'article' ||
                                currentQuestion.type === 'missing' ||
                                currentQuestion.type === 'conjugation';

                              return html`
                                <div key=${opt} className=${`relative ${isOptInfoOpen ? 'z-30' : ''}`}>
                                  <button
                                    type="button"
                                    disabled=${selectedAnswer !== null || tfFollowUpActive}
                                    onClick=${() => handleSelectOption(opt)}
                                    style=${btnStyle}
                                    dir=${isLtrOpt ? 'ltr' : currentQuestion.type === 'truefalse' ? (isRtl ? 'rtl' : 'ltr') : 'rtl'}
                                    className=${`w-full py-2.5 sm:py-3.5 ${
                                      optItem ? 'px-9 sm:px-10' : 'px-3 sm:px-3.5'
                                    } rounded-xl border-2 text-sm sm:text-base font-bold transition-all hover:border-teal-600 text-center`}
                                  >
                                    <span>${currentQuestion.type === 'truefalse' ? T(opt) : opt}</span>
                                  </button>
                                  ${optItem &&
                                  renderOptionInfoTrigger(optKey, optItem, isLtrOpt ? 'right-2' : 'left-2')}
                                </div>
                              `;
                            })}
                          </div>
                        `}

                        <!-- True/False Follow-Up Multiple Choice -->
                        ${currentQuestion.type === 'truefalse' &&
                        tfFollowUpActive &&
                        html`
                          <div ref=${tfFollowUpRef} className="mt-5 pt-5 border-t border-black/[0.08] space-y-3">
                            <p className="text-sm font-bold text-teal-800">
                              ${T('أحسنت! المعنى المقترح خاطئ. اختر المعنى الصحيح الآن:')}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              ${currentQuestion.correctionOptions.map((opt) => {
                                const isSelected = tfFollowUpAnswer === opt;
                                const isCorrectOpt = opt === currentQuestion.trueMeaning;
                                let btnStyle = {
                                  backgroundColor: THEME.card,
                                  borderColor: THEME.borderSubtle,
                                  color: THEME.fg,
                                };
                                if (tfFollowUpAnswer !== null) {
                                  if (isCorrectOpt) {
                                    btnStyle = {
                                      backgroundColor: THEME.status.success.bg,
                                      borderColor: '#16A34A',
                                      color: THEME.status.success.fg,
                                    };
                                  } else if (isSelected) {
                                    btnStyle = {
                                      backgroundColor: THEME.status.danger.bg,
                                      borderColor: '#DC2626',
                                      color: THEME.status.danger.fg,
                                    };
                                  }
                                }

                                const optItem =
                                  tfFollowUpAnswer !== null && currentQuestion.optionItemsByArabic
                                    ? currentQuestion.optionItemsByArabic[opt]
                                    : null;
                                const optKey = `tf-${currentQuestion.id}-${opt}`;
                                const isOptInfoOpen = optionInfoPopover && optionInfoPopover.key === optKey;

                                return html`
                                  <div key=${opt} className=${`relative ${isOptInfoOpen ? 'z-30' : ''}`}>
                                    <button
                                      type="button"
                                      disabled=${tfFollowUpAnswer !== null}
                                      onClick=${() => handleSelectTfCorrection(opt)}
                                      style=${btnStyle}
                                      dir="rtl"
                                      className=${`w-full py-3.5 sm:py-4 ${
                                        optItem ? 'px-9 sm:px-10' : 'px-3.5 sm:px-4'
                                      } rounded-xl border-2 text-sm sm:text-base font-bold transition-all hover:border-teal-600 text-center`}
                                    >
                                      <span>${opt}</span>
                                    </button>
                                    ${optItem && renderOptionInfoTrigger(optKey, optItem, 'left-2')}
                                  </div>
                                `;
                              })}
                            </div>
                          </div>
                        `}

                        <!-- Sentence Builder -->
                        ${currentQuestion.type === 'sentence' &&
                        html`
                          <div className="space-y-3">
                            <div
                              dir="ltr"
                              className="min-h-[52px] p-2.5 rounded-xl border-2 border-dashed border-black/[0.15] bg-slate-50 flex flex-wrap items-center gap-2"
                            >
                              ${builtTokens.length === 0
                                ? html`
                                    <span className="text-xs sm:text-sm text-slate-400 mx-auto">
                                      ${T('اضغط على الكلمات بالأسفل لترتيب الجملة هنا...')}
                                    </span>
                                  `
                                : builtTokens.map(
                                    (t) => html`
                                      <button
                                        key=${t.id}
                                        type="button"
                                        disabled=${selectedAnswer !== null}
                                        onClick=${() => handleToggleToken(t)}
                                        style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-bold shadow-xs hover:opacity-90 transition-opacity disabled:opacity-80"
                                        title=${T('اضغط لإزالة الكلمة')}
                                      >
                                        <span>${t.text}</span>
                                        ${selectedAnswer === null && html`<${X} className="w-3.5 h-3.5 opacity-90" />`}
                                      </button>
                                    `
                                  )}
                            </div>

                            <div dir="ltr" className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                              ${currentQuestion.tokens.map((t) => {
                                const used = builtTokens.some((b) => b.id === t.id);
                                const cleanTok = String(t.text || '').replace(/[؟?!.,]/g, '').trim().toLowerCase();
                                const tokItem = selectedAnswer !== null ? vocabWordLookup.get(cleanTok) || null : null;
                                const tokKey = `sent-${currentQuestion.id}-${t.id}`;
                                const isTokOpen = optionInfoPopover && optionInfoPopover.key === tokKey;
                                return html`
                                  <div
                                    key=${t.id}
                                    className=${`relative inline-flex items-center ${isTokOpen ? 'z-30' : ''}`}
                                  >
                                    <button
                                      type="button"
                                      disabled=${selectedAnswer !== null}
                                      onClick=${() => handleToggleToken(t)}
                                      className=${`py-1.5 ${
                                        tokItem ? 'pl-3 pr-8' : 'px-3'
                                      } rounded-xl border text-sm font-bold transition-all ${
                                        used
                                          ? 'bg-teal-50 border-teal-500 text-teal-800 ring-1 ring-teal-300 shadow-xs'
                                          : 'bg-white border-black/[0.15] hover:border-teal-600 shadow-xs'
                                      }`}
                                      title=${used ? T('اضغط لإلغاء التحديد') : T('اضغط لإضافة الكلمة')}
                                    >
                                      <span>${t.text}</span>
                                    </button>
                                    ${tokItem && renderOptionInfoTrigger(tokKey, tokItem, 'right-1')}
                                  </div>
                                `;
                              })}
                            </div>

                            ${selectedAnswer === null &&
                            html`
                              <div className="flex items-center justify-center gap-2.5 pt-1">
                                <button
                                  type="button"
                                  disabled=${builtTokens.length === 0}
                                  onClick=${handleCheckSentence}
                                  style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                  className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold disabled:opacity-40"
                                >
                                  <span>${T('تحقق من الجملة')}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled=${builtTokens.length === 0}
                                  onClick=${() => setBuiltTokens([])}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border border-black/[0.12] bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                                >
                                  <${RotateCcw} className="w-3.5 h-3.5" />
                                  <span>${T('مسح الكل')}</span>
                                </button>
                              </div>
                            `}
                          </div>
                        `}

                        <!-- Writing & Dictation Input (Schreiben) -->
                        ${currentQuestion.type === 'writing' &&
                        html`
                          <form onSubmit=${handleCheckWriting} className="space-y-2.5 sm:space-y-3">
                            <div className="relative">
                              <input
                                ref=${writingInputRef}
                                type="text"
                                dir="ltr"
                                autoComplete="off"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck=${false}
                                disabled=${selectedAnswer !== null}
                                value=${writingInput}
                                onChange=${(e) => setWritingInput(e.target.value)}
                                placeholder=${currentQuestion.item.articleKey
                                  ? T('مثال: Apfel أو der Apfel...')
                                  : T('اكتب الكلمة بالألمانية هنا...')}
                                className="w-full px-3.5 py-2.5 sm:py-3 rounded-2xl border-2 border-black/[0.14] bg-white text-lg sm:text-xl font-bold text-center text-slate-900 focus:outline-none focus:border-teal-600 disabled:bg-slate-50 disabled:text-slate-600"
                              />
                            </div>

                            <!-- German Special Characters Bar (ä ö ü ß Ä Ö Ü) -->
                            ${selectedAnswer === null &&
                            html`
                              <div dir="ltr" className="flex items-center justify-center flex-wrap gap-1.5">
                                ${GERMAN_SPECIAL_KEYS.map(
                                  (ch) => html`
                                    <button
                                      key=${ch}
                                      type="button"
                                      onMouseDown=${(e) => e.preventDefault()}
                                      onClick=${() => handleInsertGermanChar(ch)}
                                      style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                      className="min-w-[38px] sm:min-w-[42px] h-9 sm:h-10 px-2 rounded-xl border border-teal-200/80 text-base font-bold hover:bg-teal-100 active:scale-95 transition-all shadow-xs"
                                      title=${T('إدراج الحرف {ch}', { ch })}
                                    >
                                      ${ch}
                                    </button>
                                  `
                                )}
                              </div>

                              <div className="flex items-center justify-center flex-nowrap gap-1.5 sm:gap-2.5 pt-0.5">
                                <button
                                  type="submit"
                                  disabled=${!writingInput.trim()}
                                  style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
                                >
                                  <${Keyboard} className="w-4 h-4 shrink-0" />
                                  <span>${T('تحقق')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick=${() => setWritingHintShown(true)}
                                  disabled=${writingHintShown}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-teal-100 disabled:opacity-40 whitespace-nowrap"
                                >
                                  ${T('تلميح')}
                                </button>
                                <button
                                  type="button"
                                  onClick=${handleRevealWriting}
                                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-black/[0.12] bg-white text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                                >
                                  ${T('إظهار الإجابة')}
                                </button>
                              </div>
                            `}
                          </form>
                        `}

                        <!-- Instant Feedback & Goethe Expert Notes + Permanent Bottom Navigation Footer -->
                        <div ref=${feedbackPanelRef}>
                          ${selectedAnswer !== null &&
                          html`
                            <div
                              style=${{
                                backgroundColor: isQuestionCorrect
                                  ? THEME.status.success.bg
                                  : THEME.status.danger.bg,
                                color: isQuestionCorrect ? THEME.status.success.fg : THEME.status.danger.fg,
                              }}
                              className="mt-5 p-4 sm:p-5 rounded-2xl border border-black/[0.08] space-y-3"
                            >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                                ${isQuestionCorrect
                                  ? html`<${CheckCircle2} className="w-5 h-5 shrink-0" />`
                                  : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? 'استماع لمصدر الفعل بالألمانية'
                                          : 'استماع للضمير مع التصريف الصحيح'
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${currentQuestion.pronoun.ar}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      الفعل: <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`<${XCircle} className="w-5 h-5 shrink-0" />`}
                                <span>
                                  ${isQuestionCorrect
                                    ? currentQuestion.type === 'truefalse'
                                      ? T('إجابة صحيحة! أحسنت (المعنى: {m})', { m: currentQuestion.trueMeaning })
                                      : T('إجابة صحيحة! أحسنت')
                                    : currentQuestion.type === 'truefalse'
                                    ? T('إجابة غير صحيحة — الصواب: {a} (المعنى الصحيح: {m})', {
                                        a: T(currentQuestion.correctAnswer),
                                        m: currentQuestion.trueMeaning,
                                      })
                                    : T('إجابة غير صحيحة — الصواب: {a}', {
                                        a:
                                          currentQuestion.type === 'sentence'
                                            ? currentQuestion.correctSentence
                                            : currentQuestion.correctAnswer,
                                      })}
                                </span>
                              </div>

                              ${lastMistakeEvent &&
                              html`
                                <span
                                  style=${
                                    lastMistakeEvent.type === 'mastered'
                                      ? { backgroundColor: '#166534', color: '#FFFFFF' }
                                      : lastMistakeEvent.type === 'progress'
                                      ? isDark
                                        ? { backgroundColor: 'rgba(134, 239, 172, 0.16)', color: '#86EFAC' }
                                        : { backgroundColor: '#FFFFFF', color: '#166534' }
                                      : isDark
                                      ? { backgroundColor: 'rgba(252, 165, 165, 0.16)', color: '#FCA5A5' }
                                      : { backgroundColor: 'rgba(153, 27, 27, 0.14)', color: '#991B1B' }
                                  }
                                  className="px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap"
                                >
                                  ${lastMistakeEvent.type === 'mastered'
                                    ? T('🎉 تم إتقان الكلمة وتخرجت من بنك الأخطاء!')
                                    : lastMistakeEvent.type === 'progress'
                                    ? T('✓ تقدم الإتقان: {a}/{b}', {
                                        a: lastMistakeEvent.correctStreak,
                                        b: window.MistakeBank.MASTERY_STREAK_REQUIRED,
                                      })
                                    : lastMistakeEvent.type === 'added_double'
                                    ? T('📌 خطأ مزدوج — أُضيفتا لبنك الأخطاء (+ {w})', { w: lastMistakeEvent.extraGerman })
                                    : T('📌 أُضيفت لبنك الأخطاء ({n})', { n: lastMistakeEvent.wrongCount })}
                                </span>
                              `}
                            </div>

                            <div className="bg-white/90 text-slate-800 p-3.5 sm:p-4 rounded-xl space-y-2 text-sm">
                              ${currentQuestion.type === 'writing' &&
                              writingResult &&
                              writingResult.note &&
                              html`
                                <div
                                  style=${{
                                    backgroundColor: THEME.status.warning.bg,
                                    color: THEME.status.warning.fg,
                                  }}
                                  className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold"
                                >
                                  💡 ${writingResult.note}
                                </div>
                              `}

                              ${(currentQuestion.type === 'listening' || currentQuestion.type === 'writing') &&
                              html`
                                <div className="flex items-center justify-between gap-2 flex-wrap bg-slate-50 border border-black/[0.08] px-3.5 py-2.5 rounded-xl">
                                  <span className="text-xs font-bold text-slate-600">${T('الكتابة الصحيحة بالألمانية:')}</span>
                                  <span dir="ltr" className="text-lg sm:text-xl font-bold text-slate-900">
                                    ${currentQuestion.item.articleKey
                                      ? `${currentQuestion.item.articleKey} `
                                      : ''}${currentQuestion.item.german}
                                  </span>
                                </div>
                              `}

                              <!-- Cross-Learning Insight: explain the proposed/wrong option's real German/Arabic pair too -->
                              ${(() => {
                                const extras = [];
                                const seenKeys = new Set();
                                const pushExtra = (prefix, targetItem, mode) => {
                                  if (!targetItem) return;
                                  const k = `${mode}:${targetItem.german}:${targetItem.arabic}`;
                                  if (seenKeys.has(k)) return;
                                  seenKeys.add(k);
                                  extras.push({ prefix, item: targetItem, mode });
                                };

                                if (currentQuestion.type === 'truefalse') {
                                  if (currentQuestion.proposedItem) {
                                    pushExtra(
                                      T('أما المعنى المقترح «{m}» فيقابله بالألمانية:', { m: currentQuestion.proposedItem.arabic }),
                                      currentQuestion.proposedItem,
                                      'ar-to-de'
                                    );
                                  }
                                  if (
                                    tfFollowUpAnswer &&
                                    tfFollowUpAnswer !== currentQuestion.trueMeaning &&
                                    currentQuestion.optionItemsByArabic &&
                                    currentQuestion.optionItemsByArabic[tfFollowUpAnswer]
                                  ) {
                                    const chosenItem = currentQuestion.optionItemsByArabic[tfFollowUpAnswer];
                                    pushExtra(
                                      T('والمعنى الذي اخترته «{m}» يقابله بالألمانية:', { m: chosenItem.arabic }),
                                      chosenItem,
                                      'ar-to-de'
                                    );
                                  }
                                } else if (
                                  (currentQuestion.type === 'meaning' || currentQuestion.type === 'listening') &&
                                  !isQuestionCorrect &&
                                  currentQuestion.optionItemsByArabic &&
                                  currentQuestion.optionItemsByArabic[selectedAnswer]
                                ) {
                                  const chosenItem = currentQuestion.optionItemsByArabic[selectedAnswer];
                                  pushExtra(
                                    T('أما المعنى الذي اخترته «{m}» فيقابله بالألمانية:', { m: chosenItem.arabic }),
                                    chosenItem,
                                    'ar-to-de'
                                  );
                                } else if (currentQuestion.type === 'missing' && !isQuestionCorrect && selectedAnswer) {
                                  const cleanSel = String(selectedAnswer).trim().toLowerCase();
                                  const matchedItem = items.find(
                                    (x) => x.german && x.german.trim().toLowerCase() === cleanSel && x.arabic && x.arabic !== '—'
                                  );
                                  if (matchedItem) {
                                    pushExtra(
                                      T('للفائدة — الكلمة التي اخترتها «{w}» تعني بالعربية:', {
                                        w: `${matchedItem.articleKey ? `${matchedItem.articleKey} ` : ''}${matchedItem.german}`,
                                      }),
                                      matchedItem,
                                      'de-to-ar'
                                    );
                                  }
                                }

                                if (extras.length === 0) return null;

                                return html`
                                  <div className="space-y-1.5">
                                    ${extras.map(
                                      (ex, idx) => html`
                                        <div
                                          key=${idx}
                                          style=${{
                                            backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : '#EFF6FF',
                                            borderColor: isDark ? 'rgba(125, 211, 252, 0.28)' : '#BFDBFE',
                                          }}
                                          className="flex items-center justify-between gap-2 flex-wrap px-3.5 py-2 rounded-xl border text-xs sm:text-sm"
                                        >
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <${Info}
                                              className="w-4 h-4 shrink-0"
                                              style=${{ color: isDark ? '#7DD3FC' : '#1D4ED8' }}
                                            />
                                            <span className="text-slate-700">${ex.prefix}</span>
                                            ${ex.mode === 'ar-to-de'
                                              ? html`
                                                  <strong dir="ltr" className="text-slate-900 font-bold">
                                                    ${ex.item.articleKey ? `${ex.item.articleKey} ` : ''}${ex.item.german}
                                                  </strong>
                                                  ${ex.item.ipa &&
                                                  html`
                                                    <span className="text-xs text-slate-500">
                                                      (${renderPhoneticText(ex.item.ipa)})
                                                    </span>
                                                  `}
                                                `
                                              : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? 'استماع لمصدر الفعل بالألمانية'
                                          : 'استماع للضمير مع التصريف الصحيح'
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${currentQuestion.pronoun.ar}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      الفعل: <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`
                                                  <strong className="text-teal-800 font-bold">
                                                    ${ex.item.arabic}
                                                  </strong>
                                                `}
                                          </div>
                                          <button
                                            type="button"
                                            onClick=${() =>
                                              speakGerman(`${ex.item.articleKey ? `${ex.item.articleKey} ` : ''}${ex.item.german}`)
                                            }
                                            style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-black/[0.1] text-[11px] font-bold shrink-0"
                                            title=${T('استمع للنطق بالألمانية')}
                                          >
                                            <${Volume2} className="w-3.5 h-3.5" />
                                            <span>${T('استمع')}</span>
                                          </button>
                                        </div>
                                      `
                                    )}
                                  </div>
                                `;
                              })()}

                              <!-- Verb Conjugation Full 6-Pronoun Table & Rule (for conjugation questions) -->
                              ${currentQuestion.type === 'conjugation' &&
                              currentQuestion.conjugation &&
                              html`
                                <div className="space-y-2.5">
                                  <div
                                    style=${{
                                      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.12)' : '#EFF6FF',
                                      borderColor: isDark ? 'rgba(125, 211, 252, 0.28)' : '#BFDBFE',
                                    }}
                                    className="flex items-start gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm"
                                  >
                                    <${Info}
                                      className="w-4 h-4 shrink-0 mt-0.5"
                                      style=${{ color: isDark ? '#7DD3FC' : '#1D4ED8' }}
                                    />
                                    <span className="text-slate-700 leading-relaxed">
                                      <strong>${T('القاعدة: ')}</strong>
                                      ${window.VerbConjugator && window.VerbConjugator.getLocalizedRule
                                        ? window.VerbConjugator.getLocalizedRule(currentQuestion.conjugation, uiLang)
                                        : currentQuestion.conjugation.ruleAr}
                                    </span>
                                  </div>
                                  ${renderConjugationMiniTable(
                                    currentQuestion.conjugation,
                                    currentQuestion.pronoun && currentQuestion.pronoun.id,
                                    false
                                  )}
                                </div>
                              `}

                              <div className="flex items-center justify-between gap-2.5 flex-wrap bg-teal-50/90 border border-teal-200/80 px-3.5 py-2.5 rounded-xl">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <${Volume2} className="w-5 h-5 text-teal-700 shrink-0" />
                                  <span className="font-bold text-xs sm:text-sm text-teal-950">
                                    ${T('النطق الصوتي النموذجي:')}
                                  </span>
                                  <span dir="rtl" className="text-base sm:text-xl font-bold text-teal-900 tracking-wide">
                                    ${renderPhoneticText(currentQuestion.item.ipa)}
                                  </span>
                                  ${currentQuestion.item.english &&
                                  html`
                                    <span
                                      dir="ltr"
                                      style=${{ backgroundColor: THEME.card }}
                                      className="px-2 py-0.5 rounded-lg border border-black/[0.08] text-xs font-semibold text-slate-600"
                                    >
                                      EN: ${currentQuestion.item.english}
                                    </span>
                                  `}
                                </div>
                                <button
                                  type="button"
                                  onClick=${() => {
                                    const it = currentQuestion.item;
                                    speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`);
                                  }}
                                  style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs hover:opacity-95 transition-opacity shrink-0"
                                >
                                  <${Volume2} className="w-4 h-4" />
                                  <span>${T('استمع')}</span>
                                </button>
                              </div>

                              <!-- Word-by-word ⓘ breakdown for multi-word sentences after answering -->
                              ${(() => {
                                const rawWords = String(currentQuestion.item.german || '')
                                  .split(/\s+/)
                                  .map((w) => w.replace(/[؟?!.,]/g, '').trim())
                                  .filter((w) => w.length >= 2);
                                if (rawWords.length < 2) return null;
                                const seen = new Set();
                                const matchedWords = [];
                                for (const w of rawWords) {
                                  const key = w.toLowerCase();
                                  if (seen.has(key)) continue;
                                  const found = vocabWordLookup.get(key);
                                  if (found && found.index_ !== currentQuestion.item.index_) {
                                    seen.add(key);
                                    matchedWords.push({ word: w, item: found });
                                  }
                                }
                                if (matchedWords.length === 0) return null;
                                return html`
                                  <div className="flex items-center flex-wrap gap-1.5 text-xs bg-slate-50 border border-black/[0.06] px-3 py-2 rounded-xl">
                                    <span className="font-bold text-slate-600 ml-1">${T('مفردات داخل الجملة:')}</span>
                                    <div dir="ltr" className="flex items-center flex-wrap gap-1.5">
                                      ${matchedWords.map((mw) => {
                                        const wKey = `fbword-${currentQuestion.id}-${mw.word.toLowerCase()}`;
                                        const isWOpen = optionInfoPopover && optionInfoPopover.key === wKey;
                                        return html`
                                          <span
                                            key=${wKey}
                                            style=${{ backgroundColor: THEME.card }}
                                            className=${`relative inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-black/[0.1] font-semibold text-slate-800 ${
                                              isWOpen ? 'z-30' : ''
                                            }`}
                                          >
                                            <span>${mw.word}</span>
                                            ${renderOptionInfoTrigger(wKey, mw.item, '', true)}
                                          </span>
                                        `;
                                      })}
                                    </div>
                                  </div>
                                `;
                              })()}

                              ${(currentQuestion.item.sheetPron || currentQuestion.item.sheetMeaning) &&
                              (isRtl
                                ? html`
                                    <div dir="rtl" className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg text-right">
                                      ${currentQuestion.item.sheetPron &&
                                      html`
                                        <span>
                                          <strong>${T('النطق في الورقة: ')}</strong>
                                          ${currentQuestion.item.sheetPron}
                                        </span>
                                      `}
                                      ${currentQuestion.item.sheetMeaning &&
                                      html`
                                        <span>
                                          <strong>${T('المعنى في الورقة: ')}</strong>
                                          ${currentQuestion.item.sheetMeaning}
                                        </span>
                                      `}
                                    </div>
                                  `
                                : html`
                                    <div dir="ltr" className="space-y-1 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg text-left">
                                      ${currentQuestion.item.sheetPron &&
                                      html`
                                        <div className="flex items-baseline justify-between gap-3">
                                          <strong className="shrink-0">${stripLabelColon(T('النطق في الورقة: '))}</strong>
                                          <span
                                            dir=${isArabicContent(currentQuestion.item.sheetPron) ? 'rtl' : 'ltr'}
                                            className=${isArabicContent(currentQuestion.item.sheetPron) ? 'text-right' : 'text-left'}
                                          >
                                            ${currentQuestion.item.sheetPron}
                                          </span>
                                        </div>
                                      `}
                                      ${currentQuestion.item.sheetMeaning &&
                                      html`
                                        <div className="flex items-baseline justify-between gap-3">
                                          <strong className="shrink-0">${stripLabelColon(T('المعنى في الورقة: '))}</strong>
                                          <span
                                            dir=${isArabicContent(currentQuestion.item.sheetMeaning) ? 'rtl' : 'ltr'}
                                            className=${isArabicContent(currentQuestion.item.sheetMeaning) ? 'text-right' : 'text-left'}
                                          >
                                            ${currentQuestion.item.sheetMeaning}
                                          </span>
                                        </div>
                                      `}
                                    </div>
                                  `)}

                              ${currentQuestion.item.notes &&
                              (() => {
                                const fbTone = getNoteToneStyle(currentQuestion.item, isDark, false);
                                const noteIsAr = isArabicContent(currentQuestion.item.notes);
                                if (isRtl) {
                                  return html`
                                    <div dir="rtl" className="flex items-start gap-2 text-right">
                                      <${Info}
                                        className="w-4 h-4 shrink-0 mt-0.5"
                                        style=${{ color: fbTone.accentColor }}
                                      />
                                      <span className="flex-1">
                                        <strong>${T('ملاحظة المعلم: ')}</strong>
                                        ${currentQuestion.item.notes}
                                      </span>
                                    </div>
                                  `;
                                }
                                return html`
                                  <div dir="ltr" className="space-y-1 text-left">
                                    <div className="flex items-center gap-1.5 text-xs font-bold" style=${{ color: fbTone.accentColor }}>
                                      <${Info} className="w-3.5 h-3.5 shrink-0" />
                                      <span>${stripLabelColon(T('ملاحظة المعلم: '))}</span>
                                    </div>
                                    <p
                                      dir=${noteIsAr ? 'rtl' : 'ltr'}
                                      className=${`text-xs sm:text-sm leading-relaxed ${noteIsAr ? 'text-right' : 'text-left'}`}
                                    >
                                      ${currentQuestion.item.notes}
                                    </p>
                                  </div>
                                `;
                              })()}
                            </div>
                          </div>
                        `}

                          <!-- Persistent Quiz Bottom Navigation Bar: Previous always visible; Next appears when answered or reviewing -->
                          <div className="mt-4 pt-3 border-t border-black/[0.07] flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled=${currentQuestionIndex <= 0}
                              onClick=${handlePrevQuestion}
                              style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-black/[0.08] text-xs sm:text-sm font-bold disabled:opacity-40 transition-opacity"
                              title=${T('العودة للسؤال السابق')}
                            >
                              ${isRtl ? html`<${ChevronRight} className="w-4 h-4" />` : html`<${ChevronLeft} className="w-4 h-4" />`}
                              <span>${T('السؤال السابق')}</span>
                            </button>

                            ${(selectedAnswer !== null || currentQuestionIndex < highestQuestionIndex) &&
                            html`
                              <button
                                type="button"
                                onClick=${handleNextQuestion}
                                style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm"
                              >
                                <span>
                                  ${quizFormat === 'smart' && currentQuestionIndex + 1 >= quizQuestions.length
                                    ? T('عرض نتيجة الجولة')
                                    : currentQuestionIndex + 1 >= quizQuestions.length
                                    ? T('عرض النتيجة النهائية')
                                    : currentQuestionIndex < highestQuestionIndex
                                    ? T('متابعة التالي')
                                    : T('السؤال التالي')}
                                </span>
                                ${isRtl ? html`<${ChevronLeft} className="w-4 h-4" />` : html`<${ChevronRight} className="w-4 h-4" />`}
                              </button>
                            `}
                          </div>
                        </div>
                      </div>
                    `
                  : quizFormat === 'mistakes'
                  ? html`
                      <div className="bg-white p-8 sm:p-10 rounded-2xl text-center border border-black/[0.08] w-full max-w-4xl flex-1 space-y-4">
                        <div
                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                          className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                        >
                          <${CheckCircle2} className="w-7 h-7" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          ${T('لا توجد أخطاء نشطة للاختبار حالياً!')}
                        </h3>
                        <p className="text-sm text-slate-600 max-w-md mx-auto">
                          ${T('أي سؤال تغلط فيه في الاختبار الشامل أو امتحان 25 سؤال (أو أي كلمة تضع عليها علامة 🚩 من التلخيص) هتظهر هنا تلقائياً لمراجعتها وإتقانها.')}
                        </p>
                        <button
                          type="button"
                          onClick=${() => setQuizFormat('all')}
                          style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                          className="px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm"
                        >
                          ${T('ابدأ الاختبار الشامل')}
                        </button>
                      </div>
                    `
                  : html`
                      <div className="bg-white p-10 rounded-2xl text-center border border-black/[0.08] w-full max-w-4xl flex-1">
                        <${HelpCircle} className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                        <p className="text-slate-600 font-medium">
                          ${T('لا توجد أسئلة مطابقة لهذا الفلتر. جرّب اختيار "كل الدروس" أو "اختبار شامل".')}
                        </p>
                      </div>
                    `}
              </div>
            </main>
          `}

          <!-- SECTION 1B: MISTAKE BANK & SMART REVIEW -->
          ${activeTab === 'mistakes' &&
          html`
            <main data-canvas-id="mistakes-section" className="space-y-3.5 sm:space-y-4">
              ${renderSectionSubBar('practice')}
              ${!cloudPin &&
              html`
                <form
                  onSubmit=${handleSubmitPin}
                  style=${{ backgroundColor: THEME.status.warning.bg, color: THEME.status.warning.fg }}
                  className="rounded-2xl border border-amber-300/70 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="text-xs sm:text-sm font-semibold leading-relaxed">
                    <span>${T('☁️ فعّل الحفظ السحابي مرة واحدة عشان بنك الأخطاء والدرجات يتحفظوا في Google Sheet ويتزامنوا بين الآيفون واللابتوب:')}</span>
                    ${pinError && html`<div className="text-red-700 font-bold mt-1">${pinError}</div>`}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="password"
                      inputMode="numeric"
                      value=${pinInput}
                      onChange=${(e) => setPinInput(e.target.value)}
                      placeholder=${T('الرمز السري (PIN)')}
                      className="w-36 px-3 py-1.5 rounded-xl border border-amber-400/70 bg-white text-slate-900 text-sm font-mono text-center"
                    />
                    <button
                      type="submit"
                      disabled=${pinBusy || !pinInput.trim()}
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs disabled:opacity-50 whitespace-nowrap"
                    >
                      ${pinBusy ? T('جاري التحقق...') : T('تفعيل الحفظ')}
                    </button>
                  </div>
                </form>
              `}

              <!-- Compact KPI & Action Banner -->
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white rounded-2xl border border-black/[0.08] p-4 flex items-center justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">${T('تحتاج مراجعة الآن')}</div>
                    <div className="text-2xl font-bold font-mono mt-0.5" style=${{ color: THEME.accent }}>
                      ${activeMistakes.length}
                    </div>
                  </div>
                  <div
                    style=${{ backgroundColor: '#FCE7F3', color: THEME.accent }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                  >
                    <${Target} className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-black/[0.08] p-4 flex items-center justify-between shadow-xs">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">${T('كلمات تم إتقانها (2/2)')}</div>
                    <div className="text-2xl font-bold font-mono mt-0.5" style=${{ color: THEME.primary }}>
                      ${masteredMistakes.length}
                    </div>
                  </div>
                  <div
                    style=${{ backgroundColor: THEME.status.success.bg, color: THEME.status.success.fg }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                  >
                    <${CheckCircle2} className="w-5 h-5" />
                  </div>
                </div>

                <div
                  style=${{ backgroundColor: THEME.lane }}
                  className="rounded-2xl border border-teal-200/70 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-teal-950">${T('جاهز تتقن أخطاءك؟')}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      ${T('جاوب صح مرتين متتاليتين لتتخرج الكلمة')}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled=${activeMistakes.length === 0}
                    onClick=${() => startMistakesQuiz()}
                    style=${{ backgroundColor: THEME.accent, color: '#FFFFFF' }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:opacity-95 disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <${Play} className="w-3.5 h-3.5" />
                    <span>${T('اختبار أخطائي')}</span>
                  </button>
                </div>
              </div>

              <!-- Layer 2: Controlling Filter Bar -->
              <div className=${`flt-stick ${controlsHidden ? 'is-hidden' : ''}`}>
                <div className="flt-stick-inner flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 bg-white p-3.5 rounded-2xl border border-black/[0.08] shadow-xs">
                  <div className="mobile-pill-strip">
                    ${[
                      { id: 'active', label: T('تحتاج مراجعة ({n})', { n: activeMistakes.length }) },
                      { id: 'mastered', label: T('تم إتقانها ({n})', { n: masteredMistakes.length }) },
                      { id: 'all', label: T('الكل ({n})', { n: mistakeEntries.length }) },
                    ].map(
                      (p) => html`
                        <button
                          key=${p.id}
                          type="button"
                          onClick=${() => setMistakeStatusFilter(p.id)}
                          style=${
                            mistakeStatusFilter === p.id
                              ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                              : { backgroundColor: THEME.lane, color: THEME.fg }
                          }
                          className="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                        >
                          <span>${p.label}</span>
                        </button>
                      `
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 sm:justify-end min-w-0">
                    <div className="relative flex-1 sm:max-w-[220px] min-w-0">
                      <${Search} className=${`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2`} />
                      <input
                        type="text"
                        value=${mistakeSearch}
                        onChange=${(e) => setMistakeSearch(e.target.value)}
                        placeholder=${T('ابحث في أخطائك...')}
                        className=${`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-1.5 rounded-xl border border-black/[0.12] text-sm focus:outline-none focus:border-teal-600`}
                      />
                    </div>

                    <div className="flt-controls-row flex items-center gap-2">
                      <select
                        value=${mistakeLessonFilter}
                        onChange=${(e) => setMistakeLessonFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-xl border border-black/[0.12] bg-white text-xs sm:text-sm font-medium"
                      >
                        <option value="الكل">${T('كل الدروس')}</option>
                        ${mistakeLessons.map((l) => html`<option key=${l} value=${l}>${cleanLesson(l)}</option>`)}
                      </select>

                      <select
                        value=${mistakeSort}
                        onChange=${(e) => setMistakeSort(e.target.value)}
                        className="px-2.5 py-1.5 rounded-xl border border-black/[0.12] bg-white text-xs sm:text-sm font-medium"
                      >
                        <option value="count">${T('الأكثر تكراراً للخطأ')}</option>
                        <option value="recent">${T('الأحدث خطأً')}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Layer 1: Reading Context Strip -->
              <div className="reading-context-stick rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-teal-950">
                <div className="truncate">
                  <span>
                    ${T('بنك الأخطاء')} • ${mistakeStatusFilter === 'active'
                      ? T('تحتاج مراجعة')
                      : mistakeStatusFilter === 'mastered'
                      ? T('تم إتقانها')
                      : T('الكل')}
                    ${mistakeLessonFilter !== 'الكل' ? ` • ${cleanLesson(mistakeLessonFilter)}` : ''}
                  </span>
                  <span className="mx-1.5 opacity-40">|</span>
                  <span style=${{ color: THEME.primary }}>${T('{n} كلمة', { n: filteredMistakes.length })}</span>
                </div>
                ${masteredMistakes.length > 0 &&
                html`
                  <button
                    type="button"
                    onClick=${() => {
                      setMistakesMap((prev) => window.MistakeBank.clearMastered(prev));
                      showToast(T('تم مسح الكلمات المتقنة من القائمة'));
                    }}
                    className="text-teal-800 hover:underline whitespace-nowrap shrink-0"
                  >
                    ${T('مسح المتقنة ({n})', { n: masteredMistakes.length })}
                  </button>
                `}
              </div>

              <!-- Mistake Cards or Empty State -->
              ${filteredMistakes.length === 0
                ? html`
                    <div className="bg-white p-8 sm:p-12 rounded-2xl text-center border border-black/[0.08] space-y-3">
                      <div
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                      >
                        <${Target} className="w-7 h-7" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">
                        ${mistakeEntries.length === 0
                          ? T('بنك الأخطاء فارغ حالياً — بداية ممتازة!')
                          : mistakeStatusFilter === 'active'
                          ? T('أحسنت! أتقنت كل أخطاءك النشطة 🎉')
                          : T('لا توجد كلمات مطابقة لهذا الفلتر')}
                      </h3>
                      <p className="text-sm text-slate-600 max-w-md mx-auto">
                        ${mistakeEntries.length === 0
                          ? T('أي سؤال تجاوب عليه خطأ في الاختبارات هيتسجل هنا تلقائياً، وتقدر كمان تضيف أي كلمة صعبة من تبويب "التلخيص والمراجعة" بضغطة على أيقونة العلم 🚩.')
                          : T('واصل التدريب في الاختبارات التفاعلية أو راجع الكلمات المتقنة.')}
                      </p>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick=${() => {
                            setQuizFormat('all');
                            setActiveTab('quiz');
                          }}
                          style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                          className="px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm"
                        >
                          ${T('الانتقال للاختبارات التفاعلية')}
                        </button>
                      </div>
                    </div>
                  `
                : html`
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      ${filteredMistakes.map((m) => {
                        const artStyle = getArticleStyle(m.articleKey, isDark);
                        const req = window.MistakeBank.MASTERY_STREAK_REQUIRED;
                        const progress = Math.min(req, m.correctStreak || 0);
                        const mEnglish = (m.liveItem && m.liveItem.english) || m.english || '';
                        return html`
                          <div
                            key=${m.key}
                            className="app-card bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  style=${
                                    m.mastered
                                      ? { backgroundColor: THEME.status.success.bg, color: THEME.status.success.fg }
                                      : { backgroundColor: THEME.status.danger.bg, color: THEME.status.danger.fg }
                                  }
                                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                                >
                                  ${m.mastered
                                    ? T('✓ تم إتقانها')
                                    : m.wrongCount === 1
                                    ? T('أخطأت فيها مرة')
                                    : T('أخطأت فيها {n} مرات', { n: m.wrongCount })}
                                </span>

                                <!-- Mastery 2-step dots -->
                                <div className="flex items-center gap-1" title=${T('إتقان: {a} من {b}', { a: progress, b: req })}>
                                  ${Array.from({ length: req }).map(
                                    (_, i) => html`
                                      <span
                                        key=${i}
                                        style=${{
                                          backgroundColor: i < progress ? THEME.primary : '#E2E8F0',
                                        }}
                                        className="w-2.5 h-2.5 rounded-full transition-colors"
                                      />
                                    `
                                  )}
                                  <span className="text-[11px] font-mono text-slate-500 mr-1">
                                    ${progress}/${req}
                                  </span>
                                </div>
                              </div>

                              <div dir="ltr" className="flex items-start gap-2.5 pt-0.5 text-left">
                                <button
                                  type="button"
                                  onClick=${() =>
                                    speakGerman(`${m.articleKey ? `${m.articleKey} ` : ''}${m.german}`)
                                  }
                                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                  className="p-1.5 rounded-xl hover:bg-teal-100 transition-colors shrink-0 mt-0.5"
                                  title=${T('استماع للنطق بالألمانية')}
                                >
                                  <${Volume2} className="w-4 h-4" />
                                </button>
                                <div className="min-w-0 flex-1 text-left">
                                  <div className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                                    ${m.articleKey &&
                                    html`
                                      <span style=${{ color: artStyle.fg }} className="font-bold mr-1.5">
                                        ${m.articleKey}
                                      </span>
                                    `}
                                    ${m.german}
                                  </div>
                                  ${mEnglish &&
                                  html`
                                    <div className="text-xs sm:text-[13px] font-medium text-slate-500 leading-snug mt-0.5">
                                      ${mEnglish}
                                    </div>
                                  `}
                                </div>
                              </div>

                              <div dir="rtl" className="pt-2 border-t border-black/[0.06] text-base font-bold text-teal-800 text-right">${m.arabic}</div>

                              ${m.ipa &&
                              html`
                                <div
                                  dir="rtl"
                                  className="text-sm font-bold text-teal-900 bg-teal-50/75 border border-teal-100 px-2.5 py-1.5 rounded-lg text-right"
                                >
                                  ${renderPhoneticText(m.ipa)}
                                </div>
                              `}

                              ${Array.isArray(m.wrongTypes) &&
                              m.wrongTypes.length > 0 &&
                              html`
                                <div className="flex flex-wrap gap-1.5">
                                  ${m.wrongTypes.map(
                                    (t) => html`
                                      <span
                                        key=${t}
                                        style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                                      >
                                        ${T(window.MistakeBank.QUESTION_TYPE_LABELS[t] || t)}
                                      </span>
                                    `
                                  )}
                                </div>
                              `}

                              ${m.notes &&
                              html`
                                <p
                                  dir=${isArabicContent(m.notes) ? 'rtl' : 'ltr'}
                                  className=${`text-xs text-slate-600 bg-slate-50 p-2 rounded-lg leading-relaxed ${
                                    isArabicContent(m.notes) ? 'text-right' : 'text-left'
                                  }`}
                                >
                                  ${m.notes}
                                </p>
                              `}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-black/[0.06]">
                              <span className="text-[11px] text-slate-400 truncate" title=${m.lesson}>
                                ${cleanLesson(m.lesson)}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                ${!m.mastered &&
                                m.liveItem &&
                                html`
                                  <button
                                    type="button"
                                    onClick=${() => startMistakesQuiz([m.key])}
                                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold hover:bg-teal-100 transition-colors"
                                  >
                                    ${T('اختبرني')}
                                  </button>
                                `}
                                ${m.mastered
                                  ? html`
                                      <button
                                        type="button"
                                        onClick=${() => {
                                          setMistakesMap((prev) => window.MistakeBank.reopenMistake(prev, m.key));
                                          showToast(T('أُعيدت الكلمة للمراجعة'));
                                        }}
                                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                                      >
                                        ${T('إعادة للمراجعة')}
                                      </button>
                                    `
                                  : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? 'استماع لمصدر الفعل بالألمانية'
                                          : 'استماع للضمير مع التصريف الصحيح'
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${currentQuestion.pronoun.ar}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      الفعل: <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`
                                      <button
                                        type="button"
                                        onClick=${() => {
                                          setMistakesMap((prev) => window.MistakeBank.markMastered(prev, m.key));
                                          showToast(T('تم تعليم الكلمة كمتقنة ✓'));
                                        }}
                                        style=${{
                                          backgroundColor: THEME.status.success.bg,
                                          color: THEME.status.success.fg,
                                        }}
                                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold hover:opacity-90"
                                      >
                                        ${T('أتقنتها ✓')}
                                      </button>
                                    `}
                                <button
                                  type="button"
                                  onClick=${() => {
                                    setMistakesMap((prev) => window.MistakeBank.removeMistake(prev, m.key));
                                    showToast(T('تمت الإزالة من بنك الأخطاء'));
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                                  title=${T('حذف من بنك الأخطاء')}
                                >
                                  <${Trash2} className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        `;
                      })}
                    </div>
                  `}
            </main>
          `}

          <!-- SECTION 2: SUMMARY, ANALYTICS & QUICK REVIEW -->
          ${activeTab === 'summary' &&
          html`
            <main data-canvas-id="summary-section" className="space-y-2.5 sm:space-y-3">
              ${renderSectionSubBar('library')}
              <!-- Layer 2: Controlling Filter Bar -->
              <div className=${`flt-stick ${controlsHidden ? 'is-hidden' : ''}`}>
                <div
                  data-canvas-id="explorer-toolbar"
                  className="flt-stick-inner flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 bg-white p-2 sm:p-2.5 rounded-2xl border border-black/[0.08] shadow-xs"
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto sm:flex-1 min-w-0">
                    <div className="relative flex-1 min-w-0 sm:max-w-xs">
                      <${Search} className=${`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-2.5' : 'left-2.5'} top-1/2 -translate-y-1/2`} />
                      <input
                        type="text"
                        value=${searchQuery}
                        onChange=${(e) => setSearchQuery(e.target.value)}
                        placeholder=${T('ابحث بالألمانية أو العربية أو الإنجليزية...')}
                        className=${`w-full ${isRtl ? 'pr-8 pl-2.5' : 'pl-8 pr-2.5'} py-1.5 rounded-xl border border-black/[0.12] text-sm focus:outline-none focus:border-teal-600`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick=${() => {
                        setSummaryViewMode((prev) => (prev === 'cards' ? 'list' : 'cards'));
                        setActiveNotePopover(null);
                      }}
                      style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                      className="flex sm:hidden items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                      title=${summaryViewMode === 'cards' ? T('التبديل لوضع القائمة السريعة') : T('التبديل لوضع البطاقات')}
                    >
                      ${summaryViewMode === 'cards'
                        ? html`<${List} className="w-3.5 h-3.5" />`
                        : html`<${LayoutGrid} className="w-3.5 h-3.5" />`}
                      <span>${summaryViewMode === 'cards' ? T('قائمة') : T('بطاقات')}</span>
                    </button>

                    <button
                      type="button"
                      onClick=${() => {
                        setFlashcardMode(!flashcardMode);
                        setRevealedCards({});
                      }}
                      style=${
                        flashcardMode
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex sm:hidden items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      ${flashcardMode ? html`<${EyeOff} className="w-3.5 h-3.5" />` : html`<${Eye} className="w-3.5 h-3.5" />`}
                      <span>${T('مراجعة')}</span>
                    </button>
                  </div>

                  <div className="flt-controls-row flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0">
                    <${MultiSelectDropdown}
                      allLabel=${T('كل الدروس ({n})', { n: availableLessons.length })}
                      selected=${selectedLesson}
                      options=${availableLessons.map((l) => ({ value: l.name, label: cleanLesson(l.name), count: l.total }))}
                      onChange=${setSelectedLesson}
                      theme=${THEME}
                      isDark=${isDark}
                    />

                    <${MultiSelectDropdown}
                      allLabel=${T('كل التصنيفات ({n})', { n: availableCategories.length })}
                      selected=${selectedCategory}
                      options=${availableCategories.map((c) => ({ value: c.name, label: c.name, count: c.total }))}
                      onChange=${setSelectedCategory}
                      theme=${THEME}
                      isDark=${isDark}
                    />

                    <${MultiSelectDropdown}
                      allLabel=${T('كل الأدوات ({n})', { n: availableArticles.length })}
                      selected=${selectedArticleFilter}
                      options=${availableArticles.map((a) => ({ value: a.id, label: T(a.label), count: a.total }))}
                      onChange=${setSelectedArticleFilter}
                      theme=${THEME}
                      isDark=${isDark}
                    />

                    <!-- Mobile compact display toggles inside horizontal strip -->
                    <button
                      type="button"
                      onClick=${() => setShowEnglish((prev) => !prev)}
                      style=${
                        showEnglish
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex sm:hidden items-center px-2.5 py-1 rounded-xl text-xs font-mono font-bold whitespace-nowrap shrink-0"
                      title=${T('إظهار أو إخفاء الترجمة الإنجليزية')}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick=${() => setShowCardMetaTags((prev) => !prev)}
                      style=${
                        showCardMetaTags
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex sm:hidden items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
                      title=${T('إظهار أو إخفاء التصنيف والدرس على البطاقات')}
                    >
                      <${Layers} className="w-3.5 h-3.5" />
                      <span>${T('التصنيفات')}</span>
                    </button>
                    <button
                      type="button"
                      onClick=${() => {
                        setShowAllCardDetails(!showAllCardDetails);
                        setActiveNotePopover(null);
                      }}
                      style=${
                        showAllCardDetails
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex sm:hidden items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
                      title=${T('إظهار أو إخفاء الملاحظات في كل البطاقات')}
                    >
                      <${BookOpen} className="w-3.5 h-3.5" />
                      <span>${T('ملاحظات')}</span>
                    </button>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                    <!-- Cards / List Segmented Toggle -->
                    <div className="inline-flex bg-black/[0.05] p-0.5 rounded-xl">
                      <button
                        type="button"
                        onClick=${() => {
                          setSummaryViewMode('cards');
                          setActiveNotePopover(null);
                        }}
                        style=${
                          summaryViewMode === 'cards'
                            ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                            : { color: THEME.fg }
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                        title=${T('عرض البطاقات المريحة (3-4 في الصف)')}
                      >
                        <${LayoutGrid} className="w-3.5 h-3.5" />
                        <span>${T('بطاقات')}</span>
                      </button>
                      <button
                        type="button"
                        onClick=${() => {
                          setSummaryViewMode('list');
                          setActiveNotePopover(null);
                        }}
                        style=${
                          summaryViewMode === 'list'
                            ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                            : { color: THEME.fg }
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                        title=${T('عرض القائمة السريعة (سطر لكل كلمة)')}
                      >
                        <${List} className="w-3.5 h-3.5" />
                        <span>${T('قائمة')}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick=${() => setShowEnglish((prev) => !prev)}
                      style=${
                        showEnglish
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex items-center px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors whitespace-nowrap"
                      title=${T('إظهار أو إخفاء الترجمة الإنجليزية (EN)')}
                    >
                      EN
                    </button>

                    <button
                      type="button"
                      onClick=${() => setShowCardMetaTags((prev) => !prev)}
                      style=${
                        showCardMetaTags
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                      title=${T('إظهار أو إخفاء وسوم التصنيف والدرس على البطاقات والصفوف')}
                    >
                      <${Layers} className="w-3.5 h-3.5" />
                      <span>${T('التصنيفات')}</span>
                    </button>

                    <button
                      type="button"
                      onClick=${() => {
                        setShowAllCardDetails(!showAllCardDetails);
                        setActiveNotePopover(null);
                      }}
                      style=${
                        showAllCardDetails
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                      title=${T('عرض الملاحظات وتفاصيل الورقة داخل كل البطاقات')}
                    >
                      <${BookOpen} className="w-3.5 h-3.5" />
                      <span>${showAllCardDetails ? T('إخفاء الملاحظات') : T('الملاحظات')}</span>
                    </button>

                    <button
                      type="button"
                      onClick=${() => {
                        setFlashcardMode(!flashcardMode);
                        setRevealedCards({});
                      }}
                      style=${
                        flashcardMode
                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                          : { backgroundColor: THEME.lane, color: THEME.fg }
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      ${flashcardMode ? html`<${EyeOff} className="w-3.5 h-3.5" />` : html`<${Eye} className="w-3.5 h-3.5" />`}
                      <span>${T('مراجعة سريعة')}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Layer 1: Reading Context Strip (+ Sticky List Column Header when in List View, zero gap / zero overlap) -->
              <div
                className=${`reading-context-stick ${
                  summaryViewMode === 'list' ? 'rounded-t-2xl border border-black/[0.08]' : 'rounded-xl'
                }`}
              >
                <div className="px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
                  <div className="truncate text-teal-950 flex items-center gap-1.5 min-w-0">
                    <span className="truncate">${summaryContextLabel}</span>
                    <span className="opacity-40 shrink-0">|</span>
                    <span style=${{ color: THEME.primary }} className="shrink-0">${T('{n} بطاقة', { n: filteredItems.length })}</span>
                    ${flashcardMode && html`<span className="mr-1 px-2 py-0.5 rounded-full bg-teal-700 text-white text-[10px] shrink-0">${T('مراجعة سريعة')}</span>`}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    ${selectedLesson.length === 1 &&
                    (() => {
                      const rawL = selectedLesson[0];
                      const linkedVid = findVideoForLesson(rawL);
                      if (!linkedVid) return null;
                      const lMeta = getLessonMeta(rawL);
                      return html`
                        <button
                          type="button"
                          data-canvas-id="summary-watch-lesson-btn"
                          onClick=${() => openVideoAtLesson(rawL)}
                          style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs hover:opacity-95 whitespace-nowrap"
                          title=${T('فتح فيديو "{t}" على بداية {l}', { t: linkedVid.title, l: cleanLesson(rawL) })}
                        >
                          <${Play} className="w-3 h-3" />
                          <span>
                            ${T('شاهد في الفيديو')}${lMeta.startLabel ? ` (${lMeta.startLabel})` : ''}
                          </span>
                        </button>
                      `;
                    })()}
                    ${hasSummaryFilters &&
                    html`
                      <button
                        type="button"
                        onClick=${() => {
                          setSearchQuery('');
                          setSelectedLesson([]);
                          setSelectedCategory([]);
                          setSelectedArticleFilter([]);
                        }}
                        className="text-teal-800 hover:underline whitespace-nowrap shrink-0"
                      >
                        ${T('مسح الفلاتر')}
                      </button>
                    `}
                  </div>
                </div>

                ${summaryViewMode === 'list' &&
                html`
                  <div
                    dir="ltr"
                    className="list-col-header hidden sm:flex items-stretch px-2 border-t border-black/[0.08] text-[11px] font-bold text-slate-600"
                  >
                    <div
                      className=${`${
                        showEnglish ? 'w-[28%] min-w-[160px] lg:min-w-[215px]' : 'w-[33%] min-w-[175px] lg:min-w-[225px]'
                      } shrink-0 text-left py-1.5 px-2 pl-10`}
                    >
                      ${T('الألمانية (Wort)')}
                    </div>
                    ${showEnglish &&
                    html`
                      <div className="vocab-col-sep w-[18%] min-w-[95px] lg:min-w-[130px] shrink-0 text-left py-1.5 px-3">
                        English (EN)
                      </div>
                    `}
                    <div
                      dir="rtl"
                      className=${`vocab-col-sep ${
                        showEnglish ? 'w-[23%] min-w-[130px] lg:min-w-[160px]' : 'w-[27%] min-w-[140px] lg:min-w-[175px]'
                      } shrink-0 text-right py-1.5 px-3`}
                    >
                      ${T('النطق الصوتي')}
                    </div>
                    <div dir="rtl" className="vocab-col-sep flex-1 min-w-0 text-right py-1.5 px-3">
                      ${T('المعنى بالعربية')}
                    </div>
                  </div>
                `}
              </div>

              <!-- Vocabulary Display: Language-Aligned Quick List OR Spacious Flexible Cards (3-4/row) -->
              ${summaryViewMode === 'list'
                ? html`
                    <div className="vocab-list-shell -mt-2.5 sm:-mt-3 bg-white rounded-b-2xl border-x border-b shadow-xs">
                      ${filteredItems.map((it) => {
                        const artStyle = getArticleStyle(it.articleKey, isDark);
                        const isRevealed = !flashcardMode || !!revealedCards[it.index_];
                        const verbConj = window.VerbConjugator ? window.VerbConjugator.conjugateItem(it) : null;
                        const hasExtraDetails = Boolean(it.notes || it.sheetPron || it.sheetMeaning || verbConj);
                        const isPopoverOpen =
                          !showAllCardDetails && activeNotePopover && activeNotePopover.idx === it.index_;
                        const mKey = window.MistakeBank.getItemKey(it);
                        const isFlagged = activeMistakeKeySet.has(mKey);
                        const shortLesson = it.lesson.replace(/\s*\([^)]*\)/, '');
                        const noteTone = getNoteToneStyle(it, isDark, isPopoverOpen);

                        return html`
                          <div
                            key=${it.index_}
                            className=${`vocab-list-row group relative px-3 sm:px-2 py-2.5 sm:py-0 ${
                              isPopoverOpen ? 'z-30' : 'hover:z-20'
                            }`}
                          >
                            <div
                              dir="ltr"
                              className="flex flex-col sm:flex-row sm:items-stretch gap-2 sm:gap-0"
                            >
                              <!-- Col 1 (Far Left, LTR): Pinned Speaker + German Word -->
                              <div
                                className=${`flex items-start sm:items-center justify-between gap-2 sm:py-2.5 sm:px-2 ${
                                  showEnglish
                                    ? 'sm:w-[28%] sm:min-w-[160px] lg:min-w-[215px]'
                                    : 'sm:w-[33%] sm:min-w-[175px] lg:min-w-[225px]'
                                } shrink-0`}
                              >
                                <div dir="ltr" className="flex items-start gap-2.5 min-w-0 flex-1 text-left">
                                  <button
                                    type="button"
                                    onClick=${() =>
                                      speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`)
                                    }
                                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                    className="p-1.5 rounded-lg hover:bg-teal-100 transition-colors shrink-0 mt-0.5"
                                    title=${T('استماع للنطق بالألمانية')}
                                  >
                                    <${Volume2} className="w-3.5 h-3.5" />
                                  </button>
                                  <div className="min-w-0 flex-1 text-left">
                                    <div className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                                      ${it.articleKey &&
                                      html`
                                        <span style=${{ color: artStyle.fg }} className="font-bold mr-1">
                                          ${it.articleKey}
                                        </span>
                                      `}
                                      ${it.german}
                                    </div>
                                    <!-- Mobile inline English right under German -->
                                    ${showEnglish &&
                                    isRevealed &&
                                    it.english &&
                                    html`
                                      <div className="sm:hidden text-xs font-medium text-slate-500 leading-snug mt-0.5">
                                        ${it.english}
                                      </div>
                                    `}
                                  </div>
                                </div>

                                <!-- Mobile quick actions on row 1 -->
                                <div className="flex sm:hidden items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick=${() => {
                                      if (isFlagged) {
                                        setMistakesMap((prev) => window.MistakeBank.removeMistake(prev, mKey));
                                        showToast(T('تمت الإزالة من بنك الأخطاء'));
                                      } else {
                                        const res = window.MistakeBank.addManualMistake(mistakesMap, it);
                                        if (res.added) {
                                          setMistakesMap(res.nextMap);
                                          showToast(T('أُضيفت الكلمة لبنك الأخطاء 🚩'));
                                        }
                                      }
                                    }}
                                    style=${
                                      isFlagged
                                        ? { backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }
                                        : undefined
                                    }
                                    className="p-1 rounded-lg text-slate-400"
                                    title=${isFlagged ? T('في بنك الأخطاء') : T('إضافة لبنك الأخطاء')}
                                  >
                                    <${Flag} className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick=${() => openEditDrawer(it)}
                                    className="p-1 rounded-lg text-slate-500"
                                    title=${T('تعديل')}
                                  >
                                    <${Pencil} className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              ${isRevealed
                                ? html`
                                    <!-- Col 2 (Left-Center, Desktop LTR): English Translation -->
                                    ${showEnglish &&
                                    html`
                                      <div
                                        dir="ltr"
                                        className="vocab-col-sep hidden sm:flex items-center sm:w-[18%] sm:min-w-[95px] lg:min-w-[130px] shrink-0 text-left text-[13px] font-medium text-slate-600 leading-snug sm:py-2.5 sm:px-3"
                                      >
                                        ${it.english || html`<span className="opacity-35">—</span>`}
                                      </div>
                                    `}

                                    <!-- Col 3 (Right-Center, Desktop RTL): Phonetic / IPA (right) + Fixed Info (ⓘ) Trigger (left) -->
                                    <div
                                      dir="rtl"
                                      className=${`vocab-col-sep hidden sm:flex items-center justify-between gap-2 ${
                                        showEnglish
                                          ? 'sm:w-[23%] sm:min-w-[130px] lg:min-w-[160px]'
                                          : 'sm:w-[27%] sm:min-w-[140px] lg:min-w-[175px]'
                                      } shrink-0 text-right sm:py-2.5 sm:px-3`}
                                    >
                                      <div className="min-w-0 flex-1 flex items-center justify-start">
                                        ${it.ipa
                                          ? html`
                                              <div className="text-xs sm:text-[13px] font-semibold text-teal-900 bg-teal-50/75 border border-teal-100 px-2.5 py-0.5 rounded-lg leading-snug max-w-full">
                                                ${renderPhoneticText(it.ipa)}
                                              </div>
                                            `
                                          : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? 'استماع لمصدر الفعل بالألمانية'
                                          : 'استماع للضمير مع التصريف الصحيح'
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${currentQuestion.pronoun.ar}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      الفعل: <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`<span className="text-xs text-slate-400">—</span>`}
                                      </div>

                                      ${hasExtraDetails &&
                                      !showAllCardDetails &&
                                      html`
                                        <div
                                          className="relative shrink-0"
                                          onMouseEnter=${(e) => {
                                            const pos = computePopoverPlacement(e.currentTarget);
                                            setActiveNotePopover((prev) =>
                                              prev && prev.idx === it.index_ && prev.pinned
                                                ? prev
                                                : { idx: it.index_, ...pos, pinned: false }
                                            );
                                          }}
                                          onMouseLeave=${() => {
                                            setActiveNotePopover((prev) =>
                                              prev && prev.idx === it.index_ && !prev.pinned ? null : prev
                                            );
                                          }}
                                        >
                                          <button
                                            type="button"
                                            onClick=${(e) => {
                                              e.stopPropagation();
                                              const pos = computePopoverPlacement(e.currentTarget);
                                              setActiveNotePopover((prev) =>
                                                prev && prev.idx === it.index_ && prev.pinned
                                                  ? null
                                                  : { idx: it.index_, ...pos, pinned: true }
                                              );
                                            }}
                                            style=${noteTone.btnStyle}
                                            className=${`info-note-btn inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 ${
                                              isPopoverOpen ? 'is-open' : ''
                                            }`}
                                            aria-label=${noteTone.title}
                                            title=${noteTone.title}
                                          >
                                            <${Info} className="w-4 h-4" />
                                          </button>

                                          ${isPopoverOpen &&
                                          renderPortaledPopover(html`
                                            <div
                                              dir="rtl"
                                              onClick=${(e) => e.stopPropagation()}
                                              style=${getFixedPopoverStyle(activeNotePopover, noteTone.borderColor)}
                                              className="note-floating-popover rounded-2xl border p-3 shadow-2xl text-right space-y-2"
                                            >
                                              <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/[0.08]">
                                                <div className="min-w-0">
                                                  <span className="text-[11px] font-bold flex items-center gap-1" style=${{ color: noteTone.accentColor }}>
                                                    <${Info} className="w-3.5 h-3.5 shrink-0" />
                                                    <span>${noteTone.title}</span>
                                                  </span>
                                                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                                                    ${it.category} • ${shortLesson}
                                                  </div>
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick=${() => setActiveNotePopover(null)}
                                                  className="p-0.5 rounded-md hover:bg-slate-100 text-slate-400 shrink-0"
                                                  title=${T('إغلاق')}
                                                >
                                                  <${X} className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                              ${it.notes &&
                                              html`<p className="text-xs font-medium text-slate-800 leading-relaxed">${it.notes}</p>`}
                                              ${verbConj && renderConjugationMiniTable(verbConj, null, true)}
                                              ${(it.sheetPron || it.sheetMeaning) &&
                                              html`
                                                <div
                                                  style=${{ backgroundColor: THEME.lane }}
                                                  className="text-[11px] text-slate-600 px-2.5 py-1.5 rounded-xl flex flex-wrap gap-x-3 gap-y-0.5"
                                                >
                                                  ${it.sheetPron && html`<span><strong>${T('نطق الورقة:')}</strong> ${it.sheetPron}</span>`}
                                                  ${it.sheetMeaning && html`<span><strong>${T('معنى الورقة:')}</strong> ${it.sheetMeaning}</span>`}
                                                </div>
                                              `}
                                            </div>
                                          `)}
                                        </div>
                                      `}
                                    </div>

                                    <!-- Col 4 (Far Right, RTL): Arabic Meaning + Optional Meta + Mobile Popover + Desktop Actions -->
                                    <div
                                      dir="rtl"
                                      className="vocab-col-sep flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:flex-1 min-w-0 text-right sm:py-2.5 sm:px-3"
                                    >
                                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 flex-1">
                                        <div className="text-sm sm:text-[15px] font-bold text-teal-800 leading-snug text-right">
                                          ${it.arabic}
                                        </div>
                                        <!-- Mobile IPA inline beside Arabic -->
                                        ${it.ipa &&
                                        html`
                                          <div
                                            dir="rtl"
                                            className="sm:hidden text-xs font-semibold text-teal-900 bg-teal-50/75 border border-teal-100 px-2 py-0.5 rounded-lg"
                                          >
                                            ${renderPhoneticText(it.ipa)}
                                          </div>
                                        `}
                                        ${showCardMetaTags &&
                                        html`
                                          <span
                                            style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[130px]"
                                          >
                                            ${it.category}
                                          </span>
                                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                            ${shortLesson}
                                          </span>
                                        `}
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <!-- Mobile-only Info trigger (on desktop it lives pinned left inside Col 3) -->
                                        ${hasExtraDetails &&
                                        !showAllCardDetails &&
                                        html`
                                          <div className="relative shrink-0 sm:hidden">
                                            <button
                                              type="button"
                                              onClick=${(e) => {
                                                e.stopPropagation();
                                                const pos = computePopoverPlacement(e.currentTarget);
                                                setActiveNotePopover((prev) =>
                                                  prev && prev.idx === it.index_ && prev.pinned
                                                    ? null
                                                    : { idx: it.index_, ...pos, pinned: true }
                                                );
                                              }}
                                              style=${noteTone.btnStyle}
                                              className=${`info-note-btn inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 ${
                                                isPopoverOpen ? 'is-open' : ''
                                              }`}
                                              aria-label=${noteTone.title}
                                              title=${noteTone.title}
                                            >
                                              <${Info} className="w-4 h-4" />
                                            </button>

                                            ${isPopoverOpen &&
                                            renderPortaledPopover(html`
                                              <div
                                                dir=${isRtl ? 'rtl' : 'ltr'}
                                                onClick=${(e) => e.stopPropagation()}
                                                style=${getFixedPopoverStyle(activeNotePopover, noteTone.borderColor)}
                                                className=${`note-floating-popover rounded-2xl border p-3 shadow-2xl ${isRtl ? 'text-right' : 'text-left'} space-y-2`}
                                              >
                                                <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/[0.08]">
                                                  <div className="min-w-0">
                                                    <span className="text-[11px] font-bold flex items-center gap-1" style=${{ color: noteTone.accentColor }}>
                                                      <${Info} className="w-3.5 h-3.5 shrink-0" />
                                                      <span>${noteTone.title}</span>
                                                    </span>
                                                    <div dir="auto" className="text-[10px] text-slate-500 truncate mt-0.5">
                                                      ${it.category} • ${shortLesson}
                                                    </div>
                                                  </div>
                                                  <button
                                                    type="button"
                                                    onClick=${() => setActiveNotePopover(null)}
                                                    className="p-0.5 rounded-md hover:bg-slate-100 text-slate-400 shrink-0"
                                                    title=${T('إغلاق')}
                                                  >
                                                    <${X} className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                                ${it.notes &&
                                                html`
                                                  <p
                                                    dir=${isArabicContent(it.notes) ? 'rtl' : 'ltr'}
                                                    className=${`text-xs font-medium text-slate-800 leading-relaxed ${
                                                      isArabicContent(it.notes) ? 'text-right' : 'text-left'
                                                    }`}
                                                  >
                                                    ${it.notes}
                                                  </p>
                                                `}
                                                ${verbConj && renderConjugationMiniTable(verbConj, null, true)}
                                                ${(it.sheetPron || it.sheetMeaning) &&
                                                (isRtl
                                                  ? html`
                                                      <div
                                                        style=${{ backgroundColor: THEME.lane }}
                                                        className="text-[11px] text-slate-600 px-2.5 py-1.5 rounded-xl flex flex-wrap gap-x-3 gap-y-0.5"
                                                      >
                                                        ${it.sheetPron && html`<span><strong>${T('نطق الورقة:')}</strong> ${it.sheetPron}</span>`}
                                                        ${it.sheetMeaning && html`<span><strong>${T('معنى الورقة:')}</strong> ${it.sheetMeaning}</span>`}
                                                      </div>
                                                    `
                                                  : html`
                                                      <div
                                                        dir="ltr"
                                                        style=${{ backgroundColor: THEME.lane }}
                                                        className="text-[11px] text-slate-600 px-2.5 py-1.5 rounded-xl space-y-0.5 text-left"
                                                      >
                                                        ${it.sheetPron &&
                                                        html`
                                                          <div className="flex items-baseline justify-between gap-2">
                                                            <strong className="shrink-0">${stripLabelColon(T('نطق الورقة:'))}</strong>
                                                            <span dir=${isArabicContent(it.sheetPron) ? 'rtl' : 'ltr'}>${it.sheetPron}</span>
                                                          </div>
                                                        `}
                                                        ${it.sheetMeaning &&
                                                        html`
                                                          <div className="flex items-baseline justify-between gap-2">
                                                            <strong className="shrink-0">${stripLabelColon(T('معنى الورقة:'))}</strong>
                                                            <span dir=${isArabicContent(it.sheetMeaning) ? 'rtl' : 'ltr'}>${it.sheetMeaning}</span>
                                                          </div>
                                                        `}
                                                      </div>
                                                    `)}
                                              </div>
                                            `)}
                                          </div>
                                        `}

                                        <div className="hidden sm:flex items-center gap-0.5 shrink-0">
                                          <button
                                            type="button"
                                            onClick=${() => {
                                              if (isFlagged) {
                                        setMistakesMap((prev) => window.MistakeBank.removeMistake(prev, mKey));
                                        showToast(T('تمت الإزالة من بنك الأخطاء'));
                                      } else {
                                        const res = window.MistakeBank.addManualMistake(mistakesMap, it);
                                        if (res.added) {
                                          setMistakesMap(res.nextMap);
                                          showToast(T('أُضيفت الكلمة لبنك الأخطاء 🚩'));
                                        }
                                      }
                                    }}
                                    style=${
                                      isFlagged
                                        ? { backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }
                                        : undefined
                                    }
                                    className=${`p-1 rounded-lg transition-colors ${
                                      isFlagged
                                        ? 'opacity-100'
                                        : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:bg-pink-50 text-slate-400 hover:text-pink-700'
                                    }`}
                                    title=${isFlagged ? T('في بنك الأخطاء (اضغط للإزالة)') : T('إضافة لبنك الأخطاء')}
                                  >
                                    <${Flag} className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick=${() => openEditDrawer(it)}
                                    className="p-1 rounded-lg opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:bg-slate-100 text-slate-500 transition-opacity"
                                    title=${T('تعديل')}
                                  >
                                    <${Pencil} className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick=${() => handleDeleteItem(it)}
                                    className="p-1 rounded-lg opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:bg-red-50 text-red-500 transition-opacity"
                                    title=${T('حذف')}
                                  >
                                            <${Trash2} className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  `
                                : currentQuestion.type === 'conjugation'
                            ? html`
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                                    <div
                                      dir="ltr"
                                      className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2 flex-wrap justify-center"
                                    >
                                      <span style=${{ color: THEME.primary }}>${currentQuestion.pronoun.de}</span>
                                      <span
                                        style=${
                                          selectedAnswer !== null
                                            ? { color: isQuestionCorrect ? '#16A34A' : THEME.accent }
                                            : undefined
                                        }
                                      >
                                        ${selectedAnswer !== null ? currentQuestion.correctAnswer : '_____'}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => {
                                        const cj = currentQuestion.conjugation;
                                        const pr = currentQuestion.pronoun;
                                        if (selectedAnswer === null) {
                                          speakGerman(cj.infinitive);
                                        } else {
                                          speakGerman(`${pr.speak} ${cj.speakForms[pr.id]}`);
                                        }
                                      }}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-2 rounded-xl border border-black/[0.1] shadow-xs hover:bg-teal-50 transition-colors shrink-0"
                                      title=${
                                        selectedAnswer === null
                                          ? 'استماع لمصدر الفعل بالألمانية'
                                          : 'استماع للضمير مع التصريف الصحيح'
                                      }
                                    >
                                      <${Volume2} className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                                    <span
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="px-2.5 py-0.5 rounded-lg border border-black/[0.08] font-bold"
                                    >
                                      ${currentQuestion.pronoun.ar}
                                    </span>
                                    <span className="text-slate-600 font-semibold">
                                      الفعل: <strong dir="ltr" className="text-slate-900 font-bold">${currentQuestion.conjugation.infinitive}</strong> (${currentQuestion.item.arabic})
                                    </span>
                                  </div>
                                </div>
                              `
                            : html`
                                    <div dir="rtl" className="flex-1 flex items-center justify-start sm:justify-center">
                                      <button
                                        type="button"
                                        onClick=${() => toggleRevealCard(it.index_)}
                                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                        className="px-4 py-1.5 rounded-xl text-xs font-bold"
                                      >
                                        ${T('اضغط لإظهار المعنى والنطق')}
                                      </button>
                                    </div>
                                  `}
                            </div>

                            ${showAllCardDetails &&
                            hasExtraDetails &&
                            isRevealed &&
                            html`
                              <div dir="rtl" className="mt-2 sm:mt-0 sm:px-3 sm:pb-2.5 pt-1.5 border-t border-black/[0.06] text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 text-right">
                                ${it.notes && html`<span className="font-medium text-slate-800">${it.notes}</span>`}
                                ${it.sheetPron && html`<span><strong>${T('نطق الورقة:')}</strong> ${it.sheetPron}</span>`}
                                ${it.sheetMeaning && html`<span><strong>${T('معنى الورقة:')}</strong> ${it.sheetMeaning}</span>`}
                              </div>
                            `}
                          </div>
                        `;
                      })}
                    </div>
                  `
                : html`
              <!-- Vocabulary Cards Flex Grid (Balanced 3-4 spacious cards/row, 2 for long sentences) -->
              <div className="flex flex-wrap gap-3.5">
                ${filteredItems.map((it) => {
                  const artStyle = getArticleStyle(it.articleKey, isDark);
                  const isRevealed = !flashcardMode || !!revealedCards[it.index_];
                  const verbConj = window.VerbConjugator ? window.VerbConjugator.conjugateItem(it) : null;
                  const hasExtraDetails = Boolean(it.notes || it.sheetPron || it.sheetMeaning || verbConj);
                  const isPopoverOpen = !showAllCardDetails && activeNotePopover && activeNotePopover.idx === it.index_;
                  const mKey = window.MistakeBank.getItemKey(it);
                  const isFlagged = activeMistakeKeySet.has(mKey);
                  const cardBasis = getFlexCardBasis(it, showAllCardDetails, showEnglish);
                  const shortLesson = it.lesson.replace(/\s*\([^)]*\)/, '');
                  const noteTone = getNoteToneStyle(it, isDark, isPopoverOpen);

                  return html`
                    <div
                      key=${it.index_}
                      style=${{ '--card-basis': cardBasis }}
                      className=${`vocab-flex-card app-card group relative bg-white rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                        isPopoverOpen ? 'z-30' : 'hover:z-20'
                      }`}
                    >
                      <!-- Optional Meta Tags Strip (Hidden by default for calm reading; toggled via التصنيفات) -->
                      ${showCardMetaTags &&
                      html`
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <span
                            style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[155px]"
                          >
                            ${it.category}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate max-w-[90px]">
                            ${shortLesson}
                          </span>
                          ${!it.articleKey &&
                          it.articleRaw &&
                          it.articleRaw !== '—' &&
                          html`
                            <span
                              style=${{ backgroundColor: artStyle.bg, color: artStyle.fg }}
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 truncate max-w-[72px]"
                            >
                              ${it.articleRaw.replace(/^—\s*/, '').replace(/[()]/g, '')}
                            </span>
                          `}
                        </div>
                      `}

                      <!-- Upper Latin Zone (LTR): Fixed Left Speaker + German Word + English Meaning + Subtle Corner Actions -->
                      <div dir="ltr" className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1 text-left">
                          <button
                            type="button"
                            onClick=${() =>
                              speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`)
                            }
                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                            className="p-1.5 rounded-xl hover:bg-teal-100 transition-colors shrink-0 mt-0.5"
                            title=${T('استماع للنطق بالألمانية')}
                          >
                            <${Volume2} className="w-4 h-4" />
                          </button>
                          <div className="min-w-0 flex-1 text-left">
                            <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                              ${it.articleKey &&
                              html`
                                <span style=${{ color: artStyle.fg }} className="font-bold mr-1.5">
                                  ${it.articleKey}
                                </span>
                              `}
                              ${it.german}
                            </div>
                            ${showEnglish &&
                            isRevealed &&
                            it.english &&
                            html`
                              <div className="text-xs sm:text-[13px] font-medium text-slate-500 leading-snug mt-0.5">
                                ${it.english}
                              </div>
                            `}
                          </div>
                        </div>

                        <div dir="rtl" className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick=${() => {
                              if (isFlagged) {
                                setMistakesMap((prev) => window.MistakeBank.removeMistake(prev, mKey));
                                showToast(T('تمت الإزالة من بنك الأخطاء'));
                              } else {
                                const res = window.MistakeBank.addManualMistake(mistakesMap, it);
                                if (res.added) {
                                  setMistakesMap(res.nextMap);
                                  showToast(T('أُضيفت الكلمة لبنك الأخطاء 🚩'));
                                }
                              }
                            }}
                            style=${
                              isFlagged
                                ? { backgroundColor: isDark ? '#3D192B' : '#FCE7F3', color: THEME.accent }
                                : undefined
                            }
                            className=${`p-1 rounded-lg transition-colors ${
                              isFlagged
                                ? 'opacity-100'
                                : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 hover:bg-pink-50 text-slate-400 hover:text-pink-700'
                            }`}
                            title=${isFlagged ? T('موجودة في بنك الأخطاء (اضغط للإزالة)') : T('إضافة لبنك الأخطاء للمراجعة')}
                          >
                            <${Flag} className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick=${() => openEditDrawer(it)}
                            className="p-1 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 hover:bg-slate-100 text-slate-500 transition-opacity"
                            title=${T('تعديل')}
                          >
                            <${Pencil} className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick=${() => handleDeleteItem(it)}
                            className="p-1 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 hover:bg-red-50 text-red-500 transition-opacity"
                            title=${T('حذف')}
                          >
                            <${Trash2} className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <!-- Lower Arabic Zone (RTL): Arabic Meaning + IPA + Optional Floating Note Popover -->
                      ${isRevealed
                        ? html`
                            <div dir="rtl" className="pt-2 border-t border-black/[0.06] space-y-1.5 text-right">
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-sm sm:text-base font-bold text-teal-800 leading-snug text-right">
                                  ${it.arabic}
                                </div>
                                ${hasExtraDetails &&
                                !showAllCardDetails &&
                                html`
                                  <div
                                    className="relative shrink-0"
                                    onMouseEnter=${(e) => {
                                      const pos = computePopoverPlacement(e.currentTarget);
                                      setActiveNotePopover((prev) =>
                                        prev && prev.idx === it.index_ && prev.pinned
                                          ? prev
                                          : { idx: it.index_, ...pos, pinned: false }
                                      );
                                    }}
                                    onMouseLeave=${() => {
                                      setActiveNotePopover((prev) =>
                                        prev && prev.idx === it.index_ && !prev.pinned ? null : prev
                                      );
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick=${(e) => {
                                        e.stopPropagation();
                                        const pos = computePopoverPlacement(e.currentTarget);
                                        setActiveNotePopover((prev) =>
                                          prev && prev.idx === it.index_ && prev.pinned
                                            ? null
                                            : { idx: it.index_, ...pos, pinned: true }
                                        );
                                      }}
                                      style=${noteTone.btnStyle}
                                      className=${`info-note-btn inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 ${
                                        isPopoverOpen ? 'is-open' : ''
                                      }`}
                                      aria-label=${noteTone.title}
                                      title=${noteTone.title}
                                    >
                                      <${Info} className="w-4 h-4" />
                                    </button>

                                    ${isPopoverOpen &&
                                    renderPortaledPopover(html`
                                      <div
                                        dir=${isRtl ? 'rtl' : 'ltr'}
                                        onClick=${(e) => e.stopPropagation()}
                                        style=${getFixedPopoverStyle(activeNotePopover, noteTone.borderColor)}
                                        className=${`note-floating-popover rounded-2xl border p-3 shadow-2xl ${isRtl ? 'text-right' : 'text-left'} space-y-2`}
                                      >
                                        <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/[0.08]">
                                          <div className="min-w-0">
                                            <span className="text-[11px] font-bold flex items-center gap-1" style=${{ color: noteTone.accentColor }}>
                                              <${Info} className="w-3.5 h-3.5 shrink-0" />
                                              <span>${noteTone.title}</span>
                                            </span>
                                            <div dir="auto" className="text-[10px] text-slate-500 truncate mt-0.5">
                                              ${it.category} • ${shortLesson}
                                            </div>
                                          </div>
                                          <button
                                            type="button"
                                            onClick=${() => setActiveNotePopover(null)}
                                            className="p-0.5 rounded-md hover:bg-slate-100 text-slate-400 shrink-0"
                                            title=${T('إغلاق')}
                                          >
                                            <${X} className="w-3.5 h-3.5" />
                                          </button>
                                        </div>

                                        ${it.notes &&
                                        html`
                                          <p
                                            dir=${isArabicContent(it.notes) ? 'rtl' : 'ltr'}
                                            className=${`text-xs font-medium text-slate-800 leading-relaxed ${
                                              isArabicContent(it.notes) ? 'text-right' : 'text-left'
                                            }`}
                                          >
                                            ${it.notes}
                                          </p>
                                        `}

                                        ${verbConj && renderConjugationMiniTable(verbConj, null, true)}

                                        ${(it.sheetPron || it.sheetMeaning) &&
                                        (isRtl
                                          ? html`
                                              <div
                                                style=${{ backgroundColor: THEME.lane }}
                                                className="text-[11px] text-slate-600 px-2.5 py-1.5 rounded-xl flex flex-wrap gap-x-3 gap-y-0.5"
                                              >
                                                ${it.sheetPron && html`<span><strong>${T('نطق الورقة:')}</strong> ${it.sheetPron}</span>`}
                                                ${it.sheetMeaning && html`<span><strong>${T('معنى الورقة:')}</strong> ${it.sheetMeaning}</span>`}
                                              </div>
                                            `
                                          : html`
                                              <div
                                                dir="ltr"
                                                style=${{ backgroundColor: THEME.lane }}
                                                className="text-[11px] text-slate-600 px-2.5 py-1.5 rounded-xl space-y-0.5 text-left"
                                              >
                                                ${it.sheetPron &&
                                                html`
                                                  <div className="flex items-baseline justify-between gap-2">
                                                    <strong className="shrink-0">${stripLabelColon(T('نطق الورقة:'))}</strong>
                                                    <span dir=${isArabicContent(it.sheetPron) ? 'rtl' : 'ltr'}>${it.sheetPron}</span>
                                                  </div>
                                                `}
                                                ${it.sheetMeaning &&
                                                html`
                                                  <div className="flex items-baseline justify-between gap-2">
                                                    <strong className="shrink-0">${stripLabelColon(T('معنى الورقة:'))}</strong>
                                                    <span dir=${isArabicContent(it.sheetMeaning) ? 'rtl' : 'ltr'}>${it.sheetMeaning}</span>
                                                  </div>
                                                `}
                                              </div>
                                            `)}
                                      </div>
                                    `)}
                                  </div>
                                `}
                              </div>

                              ${it.ipa &&
                              html`
                                <div
                                  dir="rtl"
                                  className="text-xs sm:text-sm font-bold text-teal-900 bg-teal-50/75 border border-teal-100 px-2.5 py-1 rounded-lg tracking-wide text-right"
                                >
                                  ${renderPhoneticText(it.ipa)}
                                </div>
                              `}

                              ${showAllCardDetails &&
                              hasExtraDetails &&
                              html`
                                <div className="space-y-1 pt-0.5">
                                  ${it.notes &&
                                  html`
                                    <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg leading-relaxed">
                                      ${it.notes}
                                    </p>
                                  `}
                                  ${(it.sheetPron || it.sheetMeaning) &&
                                  html`
                                    <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                                      ${it.sheetPron && html`<span>${T('نطق الورقة:')} ${it.sheetPron}</span>`}
                                      ${it.sheetMeaning && html`<span>${T('معنى الورقة:')} ${it.sheetMeaning}</span>`}
                                    </div>
                                  `}
                                </div>
                              `}
                            </div>
                          `
                        : html`
                            <button
                              type="button"
                              onClick=${() => toggleRevealCard(it.index_)}
                              style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                              className="w-full py-2 rounded-xl text-xs font-bold mt-0.5"
                            >
                              ${T('اضغط لإظهار المعنى والنطق')}
                            </button>
                          `}
                    </div>
                  `;
                })}
              </div>
                `}
            </main>
          `}

          <!-- SECTION 2B: PROGRESS & ANALYTICS -->
          ${activeTab === 'progress' &&
          html`
            <main data-canvas-id="progress-section" className="space-y-4 sm:space-y-5">
              ${renderSectionSubBar('home')}
              <!-- Top 4 KPI Cards -->
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="app-card bg-white rounded-2xl border p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">${T('سلسلة المذاكرة')}</span>
                    <${Flame} className="w-5 h-5" style=${{ color: THEME.accent }} />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.accent }}>
                    ${analytics.dailyStreak} <span className="text-sm font-sans font-semibold text-slate-500">${T('يوم')}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    ${T('اليوم: {a} سؤال • الأطول: {b}', { a: analytics.todayAnswered, b: analytics.bestStreak })}
                  </div>
                </div>

                <div className="app-card bg-white rounded-2xl border p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">${T('دقة الإجابات')}</span>
                    <${CheckCircle2} className="w-5 h-5" style=${{ color: THEME.primary }} />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono" style=${{ color: THEME.primary }}>
                    ${analytics.overallAccuracy}%
                  </div>
                  <div className="text-[11px] text-slate-500">
                    ${T('{a} صحيح من {b} سؤال', { a: analytics.totalCorrect, b: analytics.totalAnswered })}
                  </div>
                </div>

                <div className="app-card bg-white rounded-2xl border p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">${T('تغطية المنهج')}</span>
                    <${BookOpen} className="w-5 h-5" style=${{ color: THEME.primary }} />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
                    ${analytics.coveragePct}%
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style=${{ backgroundColor: THEME.lane }}>
                    <div
                      style=${{ width: `${analytics.coveragePct}%`, backgroundColor: THEME.primary }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                  <div className="text-[11px] text-slate-500">
                    ${T('{a} / {b} مفردة تم التدرب عليها', { a: analytics.practicedUnique, b: items.length })}
                  </div>
                </div>

                <div className="app-card bg-white rounded-2xl border p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">${T('امتحانات 25 سؤال')}</span>
                    <${Trophy} className="w-5 h-5" style=${{ color: THEME.accent }} />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
                    ${analytics.examAvg !== null ? `${analytics.examAvg}%` : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    ${examHistory.length > 0
                      ? T('{a} امتحان • الأعلى: {b}%', { a: examHistory.length, b: analytics.examBest })
                      : T('لم تكتمل امتحانات بعد')}
                  </div>
                </div>
              </div>

              <!-- Last 7 Days Activity Chart -->
              <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <${BarChart3} className="w-5 h-5" style=${{ color: THEME.primary }} />
                    <h2 className="text-base font-bold text-slate-900">${T('نشاطك خلال آخر 7 أيام')}</h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">${T('عدد الأسئلة المجابة يومياً')}</span>
                </div>

                ${(() => {
                  const maxDay = Math.max(10, ...analytics.last7Days.map((d) => d.answered));
                  return html`
                    <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-32 pt-4">
                      ${analytics.last7Days.map((d) => {
                        const pct = d.answered > 0 ? Math.max(12, Math.round((d.answered / maxDay) * 100)) : 5;
                        return html`
                          <div key=${d.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                            <span className="text-[11px] font-mono font-bold text-slate-600">
                              ${d.answered > 0 ? d.answered : ''}
                            </span>
                            <div className="w-full max-w-[38px] flex-1 flex items-end">
                              <div
                                style=${{
                                  height: `${pct}%`,
                                  backgroundColor:
                                    d.answered > 0
                                      ? d.isToday
                                        ? THEME.accent
                                        : THEME.primary
                                      : THEME.lane,
                                }}
                                className="w-full rounded-t-xl transition-all"
                                title=${T('{l}: {a} سؤال ({c} صحيح)', { l: d.label, a: d.answered, c: d.correct })}
                              />
                            </div>
                            <span
                              className=${`text-[11px] truncate max-w-full ${
                                d.isToday ? 'font-bold text-teal-800' : 'text-slate-500'
                              }`}
                            >
                              ${d.label}
                            </span>
                          </div>
                        `;
                      })}
                    </div>
                  `;
                })()}
              </div>

              <!-- Weak Categories Spotlight (if any) -->
              ${analytics.weakCategories.length > 0 &&
              html`
                <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5 shadow-xs space-y-3">
                  <div className="flex items-center gap-2">
                    <${Target} className="w-5 h-5" style=${{ color: THEME.accent }} />
                    <h2 className="text-base font-bold text-slate-900">${T('تصنيفات تحتاج تركيزك')}</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    ${analytics.weakCategories.map(
                      (c) => html`
                        <div
                          key=${c.name}
                          style=${{ backgroundColor: THEME.lane }}
                          className="p-3.5 rounded-xl flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">${c.name}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              ${c.mistakes > 0 ? T('{n} أخطاء نشطة', { n: c.mistakes }) : T('دقة {n}%', { n: c.accPct })} • ${T('{n} كلمة', { n: c.total })}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick=${() => startFilteredQuiz({ category: c.name })}
                            style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 hover:opacity-95"
                          >
                            ${T('تدرب')}
                          </button>
                        </div>
                      `
                    )}
                  </div>
                </div>
              `}

              <!-- Lesson-by-Lesson Progress Grid -->
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    ${T('تقدمك في الدروس ({n})', { n: analytics.lessonStats.length })}
                  </h2>
                  <span className="text-xs text-slate-500">${T('اضغط "اختبر" للتدرب على أي درس مباشرة')}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  ${analytics.lessonStats.map(
                    (ls) => html`
                      <div
                        key=${ls.name}
                        className="app-card bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-slate-900 truncate" title=${ls.name}>
                              ${cleanLesson(ls.name)}
                            </h3>
                            ${ls.mistakes > 0 &&
                            html`
                              <span
                                style=${{ backgroundColor: THEME.status.danger.bg, color: THEME.status.danger.fg }}
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                              >
                                ${T('{n} أخطاء', { n: ls.mistakes })}
                              </span>
                            `}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-slate-600">
                              <span>${T('المتدرَّب عليها: {a} / {b}', { a: ls.practiced, b: ls.total })}</span>
                              <span className="font-mono font-bold" style=${{ color: THEME.primary }}>
                                ${ls.coveragePct}%
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full overflow-hidden" style=${{ backgroundColor: THEME.lane }}>
                              <div
                                style=${{ width: `${ls.coveragePct}%`, backgroundColor: THEME.primary }}
                                className="h-full rounded-full transition-all"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.06] text-xs">
                          <span className="text-slate-500 truncate">
                            ${ls.accPct !== null ? T('الدقة: {n}%', { n: ls.accPct }) : T('لم يُختبر بعد')}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            ${(() => {
                              const linkedVid = findVideoForLesson(ls.name);
                              if (!linkedVid) return null;
                              const lMeta = getLessonMeta(ls.name);
                              return html`
                                <button
                                  type="button"
                                  onClick=${() => openVideoAtLesson(ls.name)}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold hover:opacity-90"
                                  title=${`${T('مشاهدة {l} في الفيديو', { l: cleanLesson(ls.name) })}${lMeta.startLabel ? ` (${lMeta.startLabel})` : ''}`}
                                >
                                  <${Play} className="w-3 h-3" style=${{ color: THEME.primary }} />
                                  <span>${T('فيديو')}</span>
                                </button>
                              `;
                            })()}
                            <button
                              type="button"
                              onClick=${() => startFilteredQuiz({ lesson: ls.name })}
                              style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold hover:opacity-90"
                            >
                              ${T('اختبر هذا الدرس')}
                            </button>
                          </div>
                        </div>
                      </div>
                    `
                  )}
                </div>
              </div>
            </main>
          `}

          <!-- SECTION 3: PHONETICS & ALPHABET -->
          ${activeTab === 'phonetics' &&
          html`
            <main data-canvas-id="phonetics-section" className="space-y-3.5">
              ${renderSectionSubBar('library')}
              <div className=${`flt-stick ${controlsHidden ? 'is-hidden' : ''}`}>
                <div className="flt-stick-inner flex flex-wrap items-center justify-between gap-2.5 bg-white p-3.5 rounded-2xl border border-black/[0.08] shadow-xs">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                    <div className="relative min-w-[180px] flex-1 max-w-sm">
                      <${Search} className=${`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2`} />
                      <input
                        type="text"
                        value=${phoneticsSearch}
                        onChange=${(e) => setPhoneticsSearch(e.target.value)}
                        placeholder=${T('ابحث عن حرف أو تركيب أو قاعدة...')}
                        className=${`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 rounded-xl border border-black/[0.12] text-sm focus:outline-none focus:border-teal-600`}
                      />
                    </div>

                    <div className="mobile-pill-strip">
                      ${['الكل', ...phoneticsSections].map(
                        (sec) => html`
                          <button
                            key=${sec}
                            type="button"
                            onClick=${() => setPhoneticsSection(sec)}
                            style=${
                              phoneticsSection === sec
                                ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                : { backgroundColor: THEME.lane, color: THEME.fg }
                            }
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <span>${sec === 'الكل' ? T('الكل') : sec}</span>
                          </button>
                        `
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-slate-500">
                    ${T('النتائج: {n}', { n: filteredPhonetics.length })}
                  </span>
                </div>
              </div>

              <!-- Reading Context Layer -->
              <div className="reading-context-stick rounded-xl px-3.5 py-2 flex items-center justify-between text-xs font-semibold text-teal-950">
                <span>${T('الحروف والتراكيب الصوتية')} • ${phoneticsSection === 'الكل' ? T('الكل') : phoneticsSection}</span>
                <span style=${{ color: THEME.primary }}>${T('{n} عنصر', { n: filteredPhonetics.length })}</span>
              </div>

              ${filteredPhonetics.length === 0
                ? html`
                    <div className="bg-white p-10 rounded-2xl text-center border border-black/[0.08]">
                      <${HelpCircle} className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                      <p className="text-slate-600 font-medium">${T('لا توجد حروف أو تراكيب صوتية مطابقة للبحث.')}</p>
                    </div>
                  `
                : html`
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      ${filteredPhonetics.map((it) => {
                        const speakLetter = it.symbol.split(/[\s/]+/)[0] || it.symbol;
                        const exIsAr = isArabicContent(it.example);
                        const rulesIsAr = isArabicContent(it.rules);
                        const sheetPronIsAr = isArabicContent(it.sheetPron);
                        return html`
                          <div
                            key=${it.index_}
                            className="app-card bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  dir=${isArabicContent(it.section) ? 'rtl' : 'ltr'}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                                >
                                  ${it.section}
                                </span>
                                ${it.ipaOrAlt &&
                                it.ipaOrAlt !== '—' &&
                                html`
                                  <span
                                    dir="ltr"
                                    className="text-xs font-mono font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md shrink-0"
                                  >
                                    ${it.ipaOrAlt}
                                  </span>
                                `}
                              </div>

                              <div dir="ltr" className="flex items-center justify-between gap-2 pt-1 text-left">
                                <div className="text-2xl font-bold text-slate-900">${it.symbol}</div>
                                <button
                                  type="button"
                                  onClick=${() => speakGerman(speakLetter)}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                  className="p-2 rounded-xl hover:bg-teal-100 transition-colors shrink-0"
                                  title=${T('استماع لنطق الحرف')}
                                >
                                  <${Volume2} className="w-4 h-4" />
                                </button>
                              </div>

                              ${it.accuratePron &&
                              html`
                                <div
                                  dir="rtl"
                                  className="text-base font-bold text-teal-900 bg-teal-50/75 border border-teal-100 px-3 py-1.5 rounded-lg text-right"
                                >
                                  ${renderPhoneticText(it.accuratePron)}
                                </div>
                              `}

                              ${it.sheetPron &&
                              (isRtl
                                ? html`
                                    <div dir="rtl" className="text-xs text-slate-500 text-right">
                                      <strong>${T('النطق في الورقة: ')}</strong>
                                      ${it.sheetPron}
                                    </div>
                                  `
                                : html`
                                    <div dir="ltr" className="flex items-baseline justify-between gap-2 text-xs text-slate-500 text-left">
                                      <strong className="shrink-0">${stripLabelColon(T('النطق في الورقة: '))}</strong>
                                      <span dir=${sheetPronIsAr ? 'rtl' : 'ltr'} className=${sheetPronIsAr ? 'text-right' : 'text-left'}>
                                        ${it.sheetPron}
                                      </span>
                                    </div>
                                  `)}

                              ${it.example &&
                              (isRtl
                                ? html`
                                    <div dir="rtl" className="flex items-center justify-between gap-2 bg-slate-50 border border-black/[0.06] px-3 py-2 rounded-xl text-right">
                                      <div className="text-xs font-semibold text-slate-800">
                                        <span className="text-slate-500">${T('مثال: ')}</span>
                                        <span dir=${exIsAr ? 'rtl' : 'ltr'}>${it.example}</span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick=${() => speakGerman(it.example.replace(/\([^)]*\)/g, '').trim())}
                                        style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                        className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                        title=${T('استماع للمثال')}
                                      >
                                        <${Volume2} className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  `
                                : exIsAr
                                ? html`
                                    <div dir="ltr" className="flex items-center justify-between gap-2 bg-slate-50 border border-black/[0.06] px-3 py-2 rounded-xl text-left">
                                      <div className="min-w-0 flex-1 space-y-0.5">
                                        <div className="text-[11px] font-bold text-slate-500">${stripLabelColon(T('مثال: '))}</div>
                                        <div dir="rtl" className="text-xs font-semibold text-slate-800 text-right">${it.example}</div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick=${() => speakGerman(it.example.replace(/\([^)]*\)/g, '').trim())}
                                        style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                        className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                        title=${T('استماع للمثال')}
                                      >
                                        <${Volume2} className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  `
                                : html`
                                    <div dir="ltr" className="flex items-center justify-between gap-2 bg-slate-50 border border-black/[0.06] px-3 py-2 rounded-xl text-left">
                                      <div className="text-xs font-semibold text-slate-800">
                                        <span className="text-slate-500">${T('مثال: ')}</span>
                                        <span>${it.example}</span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick=${() => speakGerman(it.example.replace(/\([^)]*\)/g, '').trim())}
                                        style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                        className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                        title=${T('استماع للمثال')}
                                      >
                                        <${Volume2} className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  `)}

                              ${it.rules &&
                              html`
                                <p
                                  dir=${rulesIsAr ? 'rtl' : 'ltr'}
                                  className=${`text-xs text-slate-600 leading-relaxed ${rulesIsAr ? 'text-right' : 'text-left'}`}
                                >
                                  ${it.rules}
                                </p>
                              `}
                            </div>
                          </div>
                        `;
                      })}
                    </div>
                  `}
            </main>
          `}

          <!-- SECTION 4: LINGUISTIC NOTES & CORRECTIONS -->
          ${activeTab === 'notes' &&
          html`
            <main data-canvas-id="notes-section" className="space-y-3.5">
              ${renderSectionSubBar('library')}
              <div className=${`flt-stick ${controlsHidden ? 'is-hidden' : ''}`}>
                <div className="flt-stick-inner flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-black/[0.08] shadow-xs">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <select
                      value=${notesLesson}
                      onChange=${(e) => setNotesLesson(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-black/[0.12] bg-white text-sm font-medium max-w-full"
                    >
                      <option value="الكل">${T('كل الأقسام والدروس ({n})', { n: linguisticNotes.length })}</option>
                      ${notesLessons.map((l) => html`<option key=${l} value=${l}>${cleanLesson(l)}</option>`)}
                    </select>
                  </div>

                  <span className="text-xs font-semibold text-slate-500">
                    ${T('النتائج: {n}', { n: filteredNotes.length })}
                  </span>
                </div>
              </div>

              <!-- Reading Context Layer -->
              <div className="reading-context-stick rounded-xl px-3.5 py-2 flex items-center justify-between text-xs font-semibold text-teal-950">
                <span className="truncate">${T('الفوائد والتصويبات اللغوية')} • ${notesLesson === 'الكل' ? T('الكل') : cleanLesson(notesLesson)}</span>
                <span style=${{ color: THEME.primary }}>${T('{n} فائدة', { n: filteredNotes.length })}</span>
              </div>

              ${filteredNotes.length === 0
                ? html`
                    <div className="bg-white p-10 rounded-2xl text-center border border-black/[0.08]">
                      <${HelpCircle} className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                      <p className="text-slate-600 font-medium">${T('لا توجد فوائد أو تصويبات مطابقة للبحث.')}</p>
                    </div>
                  `
                : html`
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      ${filteredNotes.map((it) => {
                        const issueIsAr = isArabicContent(it.issue);
                        const origIsAr = isArabicContent(it.originalNote);
                        const corrIsAr = isArabicContent(it.correction);
                        const exIsAr = isArabicContent(it.examples);
                        return html`
                          <div
                            key=${it.index_}
                            className="app-card bg-white rounded-2xl border p-5 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  dir=${isArabicContent(cleanLesson(it.lesson)) ? 'rtl' : 'ltr'}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                                  title=${it.lesson}
                                >
                                  ${cleanLesson(it.lesson)}
                                </span>
                              </div>

                              <h3
                                dir=${issueIsAr ? 'rtl' : 'ltr'}
                                className=${`text-base font-bold text-slate-900 ${issueIsAr ? 'text-right' : 'text-left'}`}
                              >
                                ${it.issue}
                              </h3>

                              ${it.originalNote &&
                              (isRtl
                                ? html`
                                    <div
                                      dir="rtl"
                                      style=${{
                                        backgroundColor: THEME.status.warning.bg,
                                        color: THEME.status.warning.fg,
                                      }}
                                      className="text-xs font-medium px-3 py-2 rounded-xl text-right"
                                    >
                                      <strong>${T('ما كُتب في الملاحظات: ')}</strong>
                                      <span dir=${origIsAr ? 'rtl' : 'ltr'}>${it.originalNote}</span>
                                    </div>
                                  `
                                : html`
                                    <div
                                      dir="ltr"
                                      style=${{
                                        backgroundColor: THEME.status.warning.bg,
                                        color: THEME.status.warning.fg,
                                      }}
                                      className="text-xs font-medium px-3 py-2 rounded-xl space-y-0.5 text-left"
                                    >
                                      <div className="text-[11px] font-bold opacity-85">
                                        ${stripLabelColon(T('ما كُتب في الملاحظات: '))}
                                      </div>
                                      <div dir=${origIsAr ? 'rtl' : 'ltr'} className=${origIsAr ? 'text-right' : 'text-left'}>
                                        ${it.originalNote}
                                      </div>
                                    </div>
                                  `)}

                              ${it.correction &&
                              html`
                                <p
                                  dir=${corrIsAr ? 'rtl' : 'ltr'}
                                  className=${`text-sm text-slate-700 leading-relaxed ${corrIsAr ? 'text-right' : 'text-left'}`}
                                >
                                  ${it.correction}
                                </p>
                              `}
                            </div>

                            ${it.examples &&
                            (isRtl
                              ? html`
                                  <div dir="rtl" className="flex items-center justify-between gap-2 bg-teal-50/70 border border-teal-100 px-3 py-2 rounded-xl mt-2 text-right">
                                    <div className="text-xs font-semibold text-teal-950">
                                      <strong>${T('أمثلة تطبيقية: ')}</strong>
                                      <span dir=${exIsAr ? 'rtl' : 'ltr'}>${it.examples}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => speakGerman(it.examples.replace(/\([^)]*\)/g, '').trim())}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                      title=${T('استماع للأمثلة')}
                                    >
                                      <${Volume2} className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                `
                              : exIsAr
                              ? html`
                                  <div dir="ltr" className="flex items-center justify-between gap-2 bg-teal-50/70 border border-teal-100 px-3 py-2 rounded-xl mt-2 text-left">
                                    <div className="min-w-0 flex-1 space-y-0.5">
                                      <div className="text-[11px] font-bold text-teal-800">${stripLabelColon(T('أمثلة تطبيقية: '))}</div>
                                      <div dir="rtl" className="text-xs font-semibold text-teal-950 text-right">${it.examples}</div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => speakGerman(it.examples.replace(/\([^)]*\)/g, '').trim())}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                      title=${T('استماع للأمثلة')}
                                    >
                                      <${Volume2} className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                `
                              : html`
                                  <div dir="ltr" className="flex items-center justify-between gap-2 bg-teal-50/70 border border-teal-100 px-3 py-2 rounded-xl mt-2 text-left">
                                    <div className="text-xs font-semibold text-teal-950">
                                      <strong>${T('أمثلة تطبيقية: ')}</strong>
                                      <span>${it.examples}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick=${() => speakGerman(it.examples.replace(/\([^)]*\)/g, '').trim())}
                                      style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                      className="p-1.5 rounded-lg border border-black/[0.08] hover:bg-teal-50 shrink-0"
                                      title=${T('استماع للأمثلة')}
                                    >
                                      <${Volume2} className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                `)}
                          </div>
                        `;
                      })}
                    </div>
                  `}
            </main>
          `}

          <!-- SECTION 5: MULTI-PLATFORM VIDEO & STUDY RESOURCES STUDIO (Stays mounted seamlessly as Floating Mini-Player when browsing other tabs!) -->
          ${(activeTab === 'videos' || (miniPlayerActive && activeVideo)) &&
          (() => {
            const activeMediaInfo =
              activeVideo && window.VideoStudio
                ? window.VideoStudio.getMediaInfo(activeVideo)
                : { platform: 'youtube', isVertical: false, embeddable: false, meta: { label: 'فيديو', openLabel: 'فتح الرابط', bg: THEME.lane, fg: THEME.primary, darkBg: THEME.lane, darkFg: THEME.primary } };
            const embedUrl =
              activeVideo && window.VideoStudio
                ? window.VideoStudio.buildEmbedUrl(activeVideo, {
                    startSeconds: videoStartAt,
                    autoplay: videoPlayNonce > 0 && videoStartAt > 0,
                  })
                : '';
            const isFloatingMini = activeTab !== 'videos' && miniPlayerActive && Boolean(embedUrl);
            if (activeTab !== 'videos' && !isFloatingMini) return null;

            const activeChapters =
              activeVideo && Array.isArray(activeVideo.chapters) ? activeVideo.chapters : [];
            const isYouTubeActive = activeMediaInfo.platform === 'youtube';
            const isInstagramPost = activeVideo && activeVideo.kind === 'instagram_post';
            const isVerticalFrame = activeMediaInfo.isVertical || isInstagramPost;
            const savedResumeSec =
              activeVideo && videoResumeMap[activeVideo.id] ? Number(videoResumeMap[activeVideo.id].seconds || 0) : 0;
            const latestLessonEnd =
              activeVideo && isYouTubeActive && window.VideoStudio
                ? window.VideoStudio.getLatestLinkedLessonEnd(activeVideo)
                : null;

            const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
            const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
            const isSmallScreen = vw <= 640;
            const miniWidth = miniPlayerCollapsed
              ? isSmallScreen
                ? Math.min(270, vw - 24)
                : 300
              : isVerticalFrame
              ? isSmallScreen
                ? miniPlayerLarge
                  ? Math.min(250, vw - 24)
                  : 190
                : miniPlayerLarge
                ? 280
                : 220
              : isSmallScreen
              ? miniPlayerLarge
                ? Math.min(340, vw - 24)
                : Math.min(235, vw - 24)
              : miniPlayerLarge
              ? 460
              : 330;

            const clampedMiniX = miniPlayerPos
              ? Math.max(8, Math.min(miniPlayerPos.x, vw - miniWidth - 8))
              : null;
            const clampedMiniY = miniPlayerPos
              ? Math.max(8, Math.min(miniPlayerPos.y, vh - 56))
              : null;

            const floatingCardStyle = isFloatingMini
              ? {
                  position: 'fixed',
                  zIndex: 45,
                  width: `${miniWidth}px`,
                  maxWidth: 'calc(100vw - 16px)',
                  ...(miniPlayerPos
                    ? { left: `${clampedMiniX}px`, top: `${clampedMiniY}px` }
                    : {
                        left: isSmallScreen ? '12px' : '20px',
                        bottom: 'max(14px, env(safe-area-inset-bottom, 14px))',
                      }),
                  backgroundColor: THEME.card,
                  borderColor: THEME.primary,
                }
              : undefined;

            const stageOuterClass = isFloatingMini
              ? 'w-full bg-black'
              : isVerticalFrame
              ? 'w-full flex flex-col items-center justify-center py-3 px-2'
              : 'relative w-full bg-black';

            const stageOuterStyle = isFloatingMini
              ? miniPlayerCollapsed
                ? { height: '1px', overflow: 'hidden', opacity: 0, pointerEvents: 'none' }
                : undefined
              : isVerticalFrame
              ? { backgroundColor: isDark ? '#090F0E' : '#111827' }
              : undefined;

            const stageInnerClass = isFloatingMini
              ? 'w-full bg-black'
              : isVerticalFrame
              ? `w-full rounded-xl overflow-hidden shadow-xl bg-white ${
                  isInstagramPost ? 'max-w-[440px]' : 'max-w-[360px]'
                }`
              : 'w-full h-full';

            const stageInnerStyle = isFloatingMini
              ? isVerticalFrame
                ? { height: `${Math.round(miniWidth * (isInstagramPost ? 1.18 : 1.55))}px` }
                : { aspectRatio: '16 / 9' }
              : isVerticalFrame
              ? {
                  height:
                    activeMediaInfo.platform === 'instagram'
                      ? '560px'
                      : activeMediaInfo.platform === 'tiktok'
                      ? '580px'
                      : '540px',
                }
              : { aspectRatio: '16 / 9' };

            return html`
              <main
                data-canvas-id="videos-section"
                className=${isFloatingMini ? 'pointer-events-none' : 'space-y-4'}
              >
                ${!isFloatingMini && renderSectionSubBar('library')}

                <!-- Top Add Multi-Platform Video / Reel / Study Resource Bar -->
                ${!isFloatingMini &&
                html`
                  <div className="app-card bg-white rounded-2xl border p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        >
                          <${Video} className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-sm sm:text-base font-bold leading-tight">
                            ${T('استوديو الفيديوهات والمصادر التعليمية')}
                          </h2>
                          <p className="text-[11px] text-slate-500">
                            ${T('الصق رابط يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي رابط تعليمي — وتعلم مع المترجم والقاموس في نفس الشاشة')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <form onSubmit=${handleAddVideo} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        data-canvas-id="video-url-input"
                        value=${videoUrlInput}
                        onChange=${(e) => {
                          setVideoUrlInput(e.target.value);
                          if (videoAddError) setVideoAddError('');
                        }}
                        placeholder=${T('رابط يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي موقع...')}
                        className="sm:col-span-5 px-3 py-2 rounded-xl border border-black/[0.14] text-sm focus:outline-none focus:border-teal-600"
                      />
                      <input
                        type="text"
                        data-canvas-id="video-title-input"
                        value=${videoTitleInput}
                        onChange=${(e) => setVideoTitleInput(e.target.value)}
                        placeholder=${T('عنوان اختياري (مفيد للريلز والروابط)')}
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-black/[0.14] text-sm focus:outline-none focus:border-teal-600"
                      />
                      <select
                        value=${videoLessonInput}
                        onChange=${(e) => setVideoLessonInput(e.target.value)}
                        className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-black/[0.14] text-sm font-medium bg-white"
                      >
                        <option value="عام">${T('عام')}</option>
                        ${lessons.map((l) => html`<option key=${l} value=${l}>${cleanLesson(l)}</option>`)}
                      </select>
                      <button
                        type="submit"
                        data-canvas-id="video-add-btn"
                        disabled=${videoAddBusy}
                        style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                        className="sm:col-span-2 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold shadow-xs hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
                      >
                        ${videoAddBusy
                          ? html`<${RefreshCw} className="w-4 h-4 animate-spin" /><span>${T('جاري الجلب...')}</span>`
                          : html`<${Plus} className="w-4 h-4" /><span>${T('إضافة')}</span>`}
                      </button>
                    </form>

                    ${videoAddError &&
                    html`
                      <div
                        style=${{ backgroundColor: THEME.status.danger.bg, color: THEME.status.danger.fg }}
                        className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2"
                      >
                        <${XCircle} className="w-4 h-4 shrink-0" />
                        <span>${videoAddError}</span>
                      </div>
                    `}
                  </div>
                `}

                ${safeVideos.length === 0
                  ? !isFloatingMini &&
                    html`
                      <div className="app-card bg-white rounded-2xl border p-8 sm:p-10 text-center space-y-3">
                        <div
                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                          className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                        >
                          <${Video} className="w-7 h-7" />
                        </div>
                        <h3 className="text-base sm:text-lg font-bold">${T('مكتبة الفيديوهات والمصادر جاهزة لدروسك!')}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                          ${T('انسخ رابط أي فيديو أو Playlist من يوتيوب، أو ريل إنستجرام تعليمي، أو فيديو فيسبوك / تيك توك، أو أي مقال تعليمي — وتابعهم كلهم من مكان واحد مع المترجم والقاموس والملاحظات!')}
                        </p>
                      </div>
                    `
                  : html`
                      <div className=${isFloatingMini ? '' : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'}>
                        <!-- Main Player + Study Tools + Timestamp Notes (8 cols on desktop) -->
                        <div className=${isFloatingMini ? '' : 'lg:col-span-8 space-y-3.5 min-w-0'}>
                          ${activeVideo &&
                          html`
                            <div
                              ref=${videoPlayerRef}
                              data-canvas-id=${isFloatingMini ? 'floating-mini-player' : 'video-player-card'}
                              style=${floatingCardStyle}
                              className=${
                                isFloatingMini
                                  ? 'pointer-events-auto rounded-2xl border-2 shadow-2xl overflow-hidden select-none'
                                  : 'app-card bg-white rounded-2xl border overflow-hidden'
                              }
                            >
                              <!-- Floating Mini-Player Draggable Header Bar -->
                              ${isFloatingMini &&
                              html`
                                <div
                                  data-canvas-id="mini-player-drag-bar"
                                  onMouseDown=${handleStartMiniDrag}
                                  onTouchStart=${handleStartMiniDrag}
                                  style=${{
                                    backgroundColor: isDark ? '#142420' : THEME.lane,
                                    color: THEME.fg,
                                    cursor: miniDragging ? 'grabbing' : 'grab',
                                  }}
                                  className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-black/[0.1]"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                    <span
                                      className="w-2 h-2 rounded-full shrink-0"
                                      style=${{ backgroundColor: THEME.primary }}
                                    />
                                    <span className="text-[11px] font-bold truncate" title=${activeVideo.title}>
                                      ${activeVideo.title}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      type="button"
                                      data-canvas-id="mini-player-collapse-btn"
                                      onClick=${() => setMiniPlayerCollapsed((c) => !c)}
                                      className="p-1 rounded-lg hover:bg-black/[0.08] text-xs font-bold leading-none"
                                      title=${miniPlayerCollapsed ? T('إظهار الفيديو') : T('طي للصوت فقط')}
                                    >
                                      ${miniPlayerCollapsed ? '▲' : '▼'}
                                    </button>
                                    ${!miniPlayerCollapsed &&
                                    html`
                                      <button
                                        type="button"
                                        data-canvas-id="mini-player-size-btn"
                                        onClick=${() => setMiniPlayerLarge((l) => !l)}
                                        className="p-1 rounded-lg hover:bg-black/[0.08]"
                                        title=${miniPlayerLarge ? T('تصغير الحجم') : T('تكبير الحجم')}
                                      >
                                        ${miniPlayerLarge
                                          ? html`<${Minimize2} className="w-3.5 h-3.5" />`
                                          : html`<${Maximize2} className="w-3.5 h-3.5" />`}
                                      </button>
                                    `}
                                    <button
                                      type="button"
                                      data-canvas-id="mini-player-expand-studio-btn"
                                      onClick=${() => {
                                        setMiniPlayerCollapsed(false);
                                        setActiveTab('videos');
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                      }}
                                      style=${{ color: THEME.primary }}
                                      className="p-1 rounded-lg hover:bg-black/[0.08]"
                                      title=${T('العودة لشاشة الفيديو الكاملة')}
                                    >
                                      <${Video} className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      data-canvas-id="mini-player-close-btn"
                                      onClick=${() => {
                                        videoIsPlayingRef.current = false;
                                        setMiniPlayerActive(false);
                                        setMiniPlayerCollapsed(false);
                                      }}
                                      className="p-1 rounded-lg hover:bg-red-500/15 hover:text-red-600"
                                      title=${T('إغلاق المشغّل المصغّر')}
                                    >
                                      <${X} className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              `}

                              <!-- SINGLE PERSISTENT MEDIA STAGE & IFRAME (Identical DOM path in Docked & Floating states = ZERO Reload!) -->
                              ${embedUrl
                                ? html`
                                    <div
                                      data-canvas-id=${isVerticalFrame && !isFloatingMini ? 'video-vertical-stage' : 'video-media-stage'}
                                      className=${stageOuterClass}
                                      style=${stageOuterStyle}
                                    >
                                      <div className=${stageInnerClass} style=${stageInnerStyle}>
                                        <iframe
                                          ref=${videoIframeRef}
                                          key=${`${activeVideo.id}-${videoPlayNonce}`}
                                          src=${embedUrl}
                                          title=${activeVideo.title || 'Media Player'}
                                          onLoad=${() => {
                                            if (isYouTubeActive && window.VideoStudio && videoIframeRef.current) {
                                              window.VideoStudio.sendYouTubeListeningHandshake(videoIframeRef.current);
                                            }
                                          }}
                                          className=${`w-full h-full border-0 ${miniDragging ? 'pointer-events-none' : ''}`}
                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                          referrerPolicy="strict-origin-when-cross-origin"
                                          allowFullScreen
                                        />
                                      </div>
                                    </div>
                                  `
                                : !isFloatingMini &&
                                  html`
                                    <div
                                      data-canvas-id="video-resource-fallback-card"
                                      style=${{ backgroundColor: THEME.lane }}
                                      className="p-6 sm:p-8 text-center space-y-3"
                                    >
                                      <div
                                        style=${{
                                          backgroundColor: isDark ? activeMediaInfo.meta.darkBg : activeMediaInfo.meta.bg,
                                          color: isDark ? activeMediaInfo.meta.darkFg : activeMediaInfo.meta.fg,
                                        }}
                                        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                                      >
                                        <${ExternalLink} className="w-6 h-6" />
                                      </div>
                                      <div className="space-y-1 max-w-md mx-auto">
                                        <div className="text-sm sm:text-base font-bold break-words">
                                          ${activeVideo.title}
                                        </div>
                                        <div dir="ltr" className="text-xs text-slate-500 truncate">
                                          ${activeVideo.url}
                                        </div>
                                      </div>
                                      <a
                                        href=${activeVideo.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:opacity-95"
                                      >
                                        <${ExternalLink} className="w-4 h-4" />
                                        <span>${T('{l} في نافذة جديدة', { l: T(activeMediaInfo.meta.openLabel) })}</span>
                                      </a>
                                    </div>
                                  `}

                              <!-- Video Title + Platform Badge + Instant Side-by-Side Study Toolbar (Docked Mode Only) -->
                              ${!isFloatingMini &&
                              html`
                              <div className="p-3.5 sm:p-4 space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                      <span
                                        data-canvas-id="active-video-platform-badge"
                                        style=${{
                                          backgroundColor: isDark ? activeMediaInfo.meta.darkBg : activeMediaInfo.meta.bg,
                                          color: isDark ? activeMediaInfo.meta.darkFg : activeMediaInfo.meta.fg,
                                        }}
                                        className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                                      >
                                        ${T(activeMediaInfo.meta.label)}
                                      </span>
                                      ${(() => {
                                        const linkedArr = window.VideoStudio
                                          ? window.VideoStudio.getVideoLinkedLessons(activeVideo)
                                          : [];
                                        const badgeLabel =
                                          linkedArr.length > 1
                                            ? T('{n} دروس مرتبطة', { n: linkedArr.length })
                                            : linkedArr.length === 1
                                            ? cleanLesson(linkedArr[0])
                                            : activeVideo.lesson && activeVideo.lesson !== 'عام'
                                            ? cleanLesson(activeVideo.lesson)
                                            : T('عام');
                                        return html`
                                          <span
                                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                            className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                                          >
                                            ${badgeLabel}
                                          </span>
                                        `;
                                      })()}
                                      ${activeVideo.playlistId &&
                                      html`
                                        <span
                                          style=${{ backgroundColor: THEME.status.info.bg, color: THEME.status.info.fg }}
                                          className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                                        >
                                          ${T('قائمة تشغيل (Playlist)')}
                                        </span>
                                      `}
                                      ${activeVideo.channel &&
                                      html`<span className="text-xs text-slate-500 font-medium">${activeVideo.channel}</span>`}
                                    </div>
                                    ${editingVideoTitleId === activeVideo.id
                                      ? html`
                                          <form
                                            onSubmit=${handleSaveVideoTitle}
                                            className="flex items-center gap-1.5 mt-1"
                                          >
                                            <input
                                              type="text"
                                              autoFocus
                                              data-canvas-id="video-edit-title-input"
                                              value=${editingVideoTitleText}
                                              onChange=${(e) => setEditingVideoTitleText(e.target.value)}
                                              onKeyDown=${(e) => {
                                                if (e.key === 'Escape') setEditingVideoTitleId(null);
                                              }}
                                              placeholder=${T('اكتب عنواناً واضحاً للفيديو أو الريل...')}
                                              className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border border-teal-600 text-sm font-bold focus:outline-none"
                                            />
                                            <button
                                              type="submit"
                                              data-canvas-id="video-edit-title-save-btn"
                                              disabled=${!editingVideoTitleText.trim()}
                                              style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                              className="px-3 py-1.5 rounded-xl text-xs font-bold hover:opacity-95 disabled:opacity-50 shrink-0"
                                            >
                                              ${T('حفظ')}
                                            </button>
                                            <button
                                              type="button"
                                              onClick=${() => setEditingVideoTitleId(null)}
                                              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 shrink-0"
                                            >
                                              ${T('إلغاء')}
                                            </button>
                                          </form>
                                        `
                                      : html`
                                          <div className="flex items-start gap-2">
                                            <h3 className="text-sm sm:text-base font-bold leading-snug break-words flex-1">
                                              ${activeVideo.title}
                                            </h3>
                                            <button
                                              type="button"
                                              data-canvas-id="video-edit-title-btn"
                                              onClick=${() => handleStartEditVideoTitle(activeVideo)}
                                              style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                              className="p-1.5 rounded-lg hover:opacity-90 shrink-0"
                                              title=${T('تعديل العنوان')}
                                            >
                                              <${Pencil} className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        `}
                                  </div>
                                </div>

                                <!-- Quick Resume & Next-Lesson Strip (YouTube: Last Stopped Position + End of Latest Linked Lesson) -->
                                ${isYouTubeActive &&
                                (savedResumeSec >= 5 || latestLessonEnd) &&
                                html`
                                  <div
                                    data-canvas-id="video-resume-strip"
                                    style=${{ backgroundColor: THEME.lane }}
                                    className="px-3 py-2 rounded-xl flex flex-wrap items-center gap-2"
                                  >
                                    ${latestLessonEnd &&
                                    html`
                                      <button
                                        type="button"
                                        data-canvas-id="video-next-lesson-btn"
                                        onClick=${() => handleJumpToTimestamp(latestLessonEnd.endSeconds)}
                                        style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs hover:opacity-95"
                                        title=${`${T('ابدأ الدرس القادم')} (${latestLessonEnd.cleanName} — ${latestLessonEnd.endLabel})`}
                                      >
                                        <${Play} className="w-3.5 h-3.5" />
                                        <span>${T('ابدأ الدرس القادم')}</span>
                                        <span
                                          dir="ltr"
                                          className="px-1.5 py-0.5 rounded bg-white/20 font-mono text-[11px] leading-none"
                                        >
                                          ${latestLessonEnd.endLabel}
                                        </span>
                                      </button>
                                    `}
                                    ${savedResumeSec >= 5 &&
                                    html`
                                      <button
                                        type="button"
                                        data-canvas-id="video-resume-last-btn"
                                        onClick=${() => handleJumpToTimestamp(savedResumeSec)}
                                        style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-black/[0.1] hover:opacity-90"
                                        title=${T('استكمال المشاهدة من آخر لحظة توقفت عندها')}
                                      >
                                        <${Clock} className="w-3.5 h-3.5" style=${{ color: THEME.primary }} />
                                        <span>${T('استكمل من آخر توقف')}</span>
                                        <span
                                          dir="ltr"
                                          style=${{ color: THEME.primary }}
                                          className="font-mono text-[11px] font-bold"
                                        >
                                          ${window.VideoStudio.formatSecondsToTimestamp(savedResumeSec)}
                                        </span>
                                      </button>
                                    `}
                                  </div>
                                `}

                                <!-- Study Actions Right Under Video (Without Leaving or Resetting Video!) -->
                                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/[0.08]">
                                  <button
                                    type="button"
                                    data-canvas-id="video-open-translator-btn"
                                    onClick=${() => setTranslatorOpen(true)}
                                    style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs hover:opacity-95"
                                  >
                                    <${Languages} className="w-3.5 h-3.5" />
                                    <span>${T('ترجم كلمة سمعتها')}</span>
                                  </button>

                                  <button
                                    type="button"
                                    data-canvas-id="video-add-word-btn"
                                    onClick=${openAddDrawer}
                                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold hover:opacity-90"
                                  >
                                    <${Plus} className="w-3.5 h-3.5" />
                                    <span>${T('إضافة كلمة لقاموسي')}</span>
                                  </button>

                                  ${embedUrl &&
                                  html`
                                    <button
                                      type="button"
                                      data-canvas-id="video-float-btn"
                                      onClick=${() => handleLaunchFloatingMiniPlayer('summary')}
                                      style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold hover:opacity-90"
                                      title=${T('تصغير الفيديو كمشغّل عائم ومواصلة تصفح الكلمات والاختبارات')}
                                    >
                                      <${PictureInPicture2} className="w-3.5 h-3.5" />
                                      <span>${T('مشغّل عائم')}</span>
                                    </button>
                                  `}

                                  <a
                                    href=${activeVideo.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                    className=${`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 ${isRtl ? 'mr-auto' : 'ml-auto'}`}
                                    title=${T(activeMediaInfo.meta.openLabel)}
                                  >
                                    <${ExternalLink} className="w-3.5 h-3.5" />
                                    <span>${T(activeMediaInfo.meta.openLabel)}</span>
                                  </a>
                                </div>
                              </div>
                              `}
                            </div>

                            <!-- Linked Curriculum Lessons for This Video (Docked Mode Only) -->
                            ${!isFloatingMini &&
                            (() => {
                              const linkedRaw = window.VideoStudio
                                ? window.VideoStudio.getVideoLinkedLessons(activeVideo)
                                : [];
                              const orderedLinked = lessons
                                .filter((l) => linkedRaw.includes(l))
                                .concat(linkedRaw.filter((l) => !lessons.includes(l)));
                              const timedLessons = lessons.filter((l) => getLessonMeta(l).hasTimeRange);

                              return html`
                                <div
                                  data-canvas-id="video-linked-lessons-card"
                                  className="app-card bg-white rounded-2xl border p-3.5 sm:p-4 space-y-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      data-canvas-id="video-lessons-toggle-btn"
                                      onClick=${toggleVideoLessonsPanel}
                                      className="flex items-center gap-1.5 text-sm font-bold bg-transparent border-0 p-0 shadow-none"
                                      title=${showVideoLessons ? T('إخفاء قائمة الدروس') : T('إظهار قائمة الدروس')}
                                    >
                                      <${BookOpen} className="w-4 h-4 shrink-0" style=${{ color: THEME.primary }} />
                                      <span>
                                        ${T('دروس المنهج في هذا الفيديو')}${orderedLinked.length > 0 ? ` (${orderedLinked.length})` : ''}
                                      </span>
                                      ${orderedLinked.length > 0 &&
                                      html`
                                        <span
                                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                          className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                                        >
                                          ${showVideoLessons ? T('إخفاء ▲') : T('إظهار ▼')}
                                        </span>
                                      `}
                                    </button>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      ${orderedLinked.length > 0 &&
                                      html`
                                        <span className="hidden sm:inline text-[10px] font-semibold text-emerald-700">
                                          ${T('محفوظة دائماً ✓')}
                                        </span>
                                      `}
                                      <${MultiSelectDropdown}
                                        allLabel=${T('ربط دروس بهذا الفيديو')}
                                        selected=${linkedRaw}
                                        options=${lessons.map((l) => ({
                                          value: l,
                                          label: cleanLesson(l),
                                        }))}
                                        onChange=${(next) => handleUpdateVideoLinkedLessons(activeVideo.id, next)}
                                        theme=${THEME}
                                        isDark=${isDark}
                                        maxWidthClass="max-w-[175px]"
                                      />
                                      ${timedLessons.length > 0 &&
                                      orderedLinked.length < timedLessons.length &&
                                      html`
                                        <button
                                          type="button"
                                          data-canvas-id="video-link-all-lessons-btn"
                                          onClick=${() => {
                                            handleUpdateVideoLinkedLessons(activeVideo.id, timedLessons);
                                            showToast(T('تم ربط {n} دروس بهذا الفيديو وحفظها للأبد ✓', { n: timedLessons.length }));
                                          }}
                                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                          className="px-2.5 py-1.5 rounded-xl text-xs font-bold hover:opacity-90 whitespace-nowrap"
                                        >
                                          ${T('ربط كل الدروس ({n})', { n: timedLessons.length })}
                                        </button>
                                      `}
                                    </div>
                                  </div>

                                  ${orderedLinked.length > 0
                                    ? showVideoLessons &&
                                      html`
                                        <div
                                          data-canvas-id="video-linked-lessons-grid"
                                          className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[260px] overflow-y-auto pl-0.5"
                                        >
                                          ${orderedLinked.map((rawL) => {
                                            const meta = getLessonMeta(rawL);
                                            const hasSec = meta.startSeconds !== null;
                                            const isActiveL = hasSec && activeChapterSec === meta.startSeconds;
                                            return html`
                                              <div
                                                key=${rawL}
                                                style=${
                                                  isActiveL
                                                    ? {
                                                        backgroundColor: THEME.primary,
                                                        color: THEME.primaryFg,
                                                        borderColor: THEME.primary,
                                                      }
                                                    : {
                                                        backgroundColor: THEME.lane,
                                                        color: THEME.fg,
                                                        borderColor: 'transparent',
                                                      }
                                                }
                                                className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all min-w-0"
                                              >
                                                <button
                                                  type="button"
                                                  data-canvas-id=${`video-lesson-jump-${meta.cleanName}`}
                                                  onClick=${() => {
                                                    if (hasSec) handleJumpToTimestamp(meta.startSeconds);
                                                  }}
                                                  className="flex items-center gap-2 flex-1 min-w-0 text-right bg-transparent border-0 p-0 shadow-none"
                                                  title=${
                                                    meta.rangeLabel
                                                      ? `${meta.cleanName} (${meta.rangeLabel}) — اضغط للانتقال لبداية الدرس`
                                                      : meta.cleanName
                                                  }
                                                >
                                                  ${meta.startLabel &&
                                                  html`
                                                    <span
                                                      style=${
                                                        isActiveL
                                                          ? { backgroundColor: 'rgba(255,255,255,0.22)', color: '#FFFFFF' }
                                                          : { backgroundColor: THEME.card, color: THEME.primary }
                                                      }
                                                      className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold shrink-0"
                                                    >
                                                      ${meta.startLabel}
                                                    </span>
                                                  `}
                                                  <span className="text-xs font-bold truncate">${meta.cleanName}</span>
                                                </button>
                                                <div className="flex items-center gap-1 shrink-0">
                                                  <button
                                                    type="button"
                                                    onClick=${() => openSummaryForLesson(rawL)}
                                                    style=${
                                                      isActiveL
                                                        ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                                                        : { backgroundColor: THEME.card, color: THEME.fg }
                                                    }
                                                    className="p-1 rounded-lg hover:opacity-90"
                                                    title=${`مفردات ${meta.cleanName}`}
                                                  >
                                                    <${Layers} className="w-3.5 h-3.5" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick=${() => startFilteredQuiz({ lesson: rawL })}
                                                    style=${
                                                      isActiveL
                                                        ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                                                        : { backgroundColor: THEME.card, color: THEME.primary }
                                                    }
                                                    className="p-1 rounded-lg hover:opacity-90"
                                                    title=${`اختبار ${meta.cleanName}`}
                                                  >
                                                    <${Brain} className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                              </div>
                                            `;
                                          })}
                                        </div>
                                      `
                                    : html`
                                        <p className="text-xs text-slate-500">
                                          ${T('اربط هذا الفيديو بدروسه من الشيت مرة واحدة — هيتحفظ الربط للأبد وتقدر تخفي وتظهر الدروس في أي وقت وتقفز للفيديو من أي درس في التطبيق!')}
                                        </p>
                                      `}
                                </div>
                              `;
                            })()}

                            <!-- Interactive Video Chapters (YouTube Sections — Only for YouTube Videos in Docked Mode) -->
                            ${!isFloatingMini && isYouTubeActive &&
                            (() => {
                              const chQ = chapterSearch.trim().toLowerCase();
                              const visibleChapters = chQ
                                ? activeChapters.filter(
                                    (c) =>
                                      String(c.title || '').toLowerCase().includes(chQ) ||
                                      String(c.time || '').includes(chQ)
                                  )
                                : activeChapters;

                              return html`
                                <div
                                  data-canvas-id="video-chapters-card"
                                  className="app-card bg-white rounded-2xl border p-3.5 sm:p-4 space-y-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      data-canvas-id="video-chapters-toggle-btn"
                                      onClick=${toggleVideoChaptersPanel}
                                      className="flex items-center gap-1.5 text-sm font-bold bg-transparent border-0 p-0 shadow-none"
                                      title=${showVideoChapters ? T('إخفاء الفصول') : T('إظهار الفصول')}
                                    >
                                      <${List} className="w-4 h-4 shrink-0" style=${{ color: THEME.primary }} />
                                      <span>
                                        ${T('فصول الفيديو (Chapters)')}${activeChapters.length > 0 ? ` (${activeChapters.length})` : ''}
                                      </span>
                                      ${activeChapters.length > 0 &&
                                      html`
                                        <span
                                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                          className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                                        >
                                          ${showVideoChapters ? T('إخفاء ▲') : T('إظهار ▼')}
                                        </span>
                                      `}
                                    </button>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      ${activeVideo.videoId &&
                                      html`
                                        <button
                                          type="button"
                                          data-canvas-id="video-chapters-auto-btn"
                                          disabled=${chaptersBusy}
                                          onClick=${handleFetchVideoChapters}
                                          style=${
                                            activeChapters.length === 0
                                              ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                              : { backgroundColor: THEME.lane, color: THEME.primary }
                                          }
                                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold hover:opacity-90 disabled:opacity-60"
                                        >
                                          <${RefreshCw} className=${`w-3.5 h-3.5 ${chaptersBusy ? 'animate-spin' : ''}`} />
                                          <span>${chaptersBusy ? T('جاري الجلب...') : activeChapters.length > 0 ? T('تحديث تلقائي') : T('جلب الفصول تلقائياً')}</span>
                                        </button>
                                      `}
                                      <button
                                        type="button"
                                        data-canvas-id="video-chapters-paste-toggle"
                                        onClick=${() => {
                                          setChaptersPasteOpen((prev) => !prev);
                                          setChaptersStatusMsg('');
                                        }}
                                        className="px-2 py-1.5 rounded-xl text-[11px] font-semibold text-slate-500 hover:bg-black/[0.04]"
                                        title=${T('لصق فصول يدوياً (اختياري)')}
                                      >
                                        ${T('لصق يدوي')}
                                      </button>
                                      ${activeChapters.length > 0 &&
                                      html`
                                        <button
                                          type="button"
                                          onClick=${handleClearVideoChapters}
                                          className="px-2 py-1.5 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-red-600"
                                          title=${T('مسح قائمة الفصول')}
                                        >
                                          ${T('مسح')}
                                        </button>
                                      `}
                                    </div>
                                  </div>

                                  ${chaptersStatusMsg &&
                                  html`
                                    <div
                                      style=${{ backgroundColor: THEME.status.warning.bg, color: THEME.status.warning.fg }}
                                      className="px-3 py-2.5 rounded-xl text-xs font-semibold leading-relaxed"
                                    >
                                      ${chaptersStatusMsg}
                                    </div>
                                  `}

                                  ${chaptersPasteOpen &&
                                  html`
                                    <form onSubmit=${handleImportPastedChapters} className="space-y-2">
                                      <textarea
                                        rows=${4}
                                        data-canvas-id="video-chapters-textarea"
                                        dir="auto"
                                        value=${chaptersPasteText}
                                        onChange=${(e) => setChaptersPasteText(e.target.value)}
                                        placeholder=${T('الصق فصول الفيديو هنا (اختياري)، مثلاً:\n00:00 المقدمة\n01:25 التحيات الصباحية')}
                                        className="w-full px-3 py-2 rounded-xl border border-black/[0.14] text-xs sm:text-sm focus:outline-none focus:border-teal-600"
                                      />
                                      <div className="flex items-center justify-end gap-2">
                                        <button
                                          type="button"
                                          onClick=${() => setChaptersPasteOpen(false)}
                                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200"
                                        >
                                          ${T('إلغاء')}
                                        </button>
                                        <button
                                          type="submit"
                                          data-canvas-id="video-chapters-extract-btn"
                                          disabled=${!chaptersPasteText.trim()}
                                          style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                          className="px-4 py-1.5 rounded-xl text-xs font-bold hover:opacity-95 disabled:opacity-50"
                                        >
                                          ${T('استخراج الفصول')}
                                        </button>
                                      </div>
                                    </form>
                                  `}

                                  ${activeChapters.length > 0
                                    ? showVideoChapters &&
                                      html`
                                        <div className="space-y-2">
                                          ${activeChapters.length >= 8 &&
                                          html`
                                            <div className="relative">
                                              <${Search} className=${`w-3.5 h-3.5 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2`} />
                                              <input
                                                type="text"
                                                value=${chapterSearch}
                                                onChange=${(e) => setChapterSearch(e.target.value)}
                                                placeholder=${T('ابحث داخل فصول الفيديو (مثلاً: الحروف، الأفعال، ch)...')}
                                                className=${`w-full ${isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 rounded-xl border border-black/[0.12] text-xs sm:text-sm focus:outline-none focus:border-teal-600`}
                                              />
                                            </div>
                                          `}
                                          <div
                                            data-canvas-id="video-chapters-grid"
                                            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[260px] overflow-y-auto pl-0.5"
                                          >
                                            ${visibleChapters.map((ch, idx) => {
                                              const isActiveCh = activeChapterSec === ch.seconds;
                                              return html`
                                                <button
                                                  key=${`${ch.seconds}-${idx}`}
                                                  type="button"
                                                  data-canvas-id=${`video-chapter-btn-${idx}`}
                                                  onClick=${() => handleJumpToTimestamp(ch.seconds)}
                                                  style=${
                                                    isActiveCh
                                                      ? {
                                                          backgroundColor: THEME.primary,
                                                          color: THEME.primaryFg,
                                                          borderColor: THEME.primary,
                                                        }
                                                      : {
                                                          backgroundColor: THEME.lane,
                                                          color: THEME.fg,
                                                          borderColor: 'transparent',
                                                        }
                                                  }
                                                  className=${`flex items-center gap-2 px-3 py-2 rounded-xl border ${isRtl ? 'text-right' : 'text-left'} hover:opacity-95 transition-all min-w-0`}
                                                >
                                                  <span
                                                    style=${
                                                      isActiveCh
                                                        ? { backgroundColor: 'rgba(255,255,255,0.22)', color: '#FFFFFF' }
                                                        : { backgroundColor: THEME.card, color: THEME.primary }
                                                    }
                                                    className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold shrink-0"
                                                  >
                                                    ${ch.time}
                                                  </span>
                                                  <span dir="auto" className="text-xs font-semibold truncate flex-1">
                                                    ${ch.title}
                                                  </span>
                                                </button>
                                              `;
                                            })}
                                          </div>
                                        </div>
                                      `
                                    : !chaptersPasteOpen &&
                                      !chaptersStatusMsg &&
                                      html`
                                        <p className="text-xs text-slate-500">
                                          ${T('اضغط "جلب الفصول تلقائياً" لسحب فصول الفيديو الرسمية من يوتيوب والتنقّل بينها فوراً بدون إعادة تحميل الفيديو.')}
                                        </p>
                                      `}
                                </div>
                              `;
                            })()}

                            <!-- Timestamped Study Notes for Active Video (Docked Mode Only) -->
                            ${!isFloatingMini &&
                            html`
                            <div className="app-card bg-white rounded-2xl border p-4 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="text-sm font-bold flex items-center gap-1.5">
                                  <${Clock} className="w-4 h-4" style=${{ color: THEME.primary }} />
                                  <span>${T('ملاحظاتك على هذا الفيديو ({n})', { n: (activeVideo.notes || []).length })}</span>
                                </h4>
                                <span className="text-[11px] text-slate-500">${T('اضغط على أي توقيت للانتقال إليه مباشرة')}</span>
                              </div>

                              <form onSubmit=${handleAddVideoNote} className="flex flex-col sm:flex-row gap-2">
                                ${isYouTubeActive &&
                                html`
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <input
                                      type="text"
                                      dir="ltr"
                                      data-canvas-id="video-note-time-input"
                                      value=${videoNoteTime}
                                      onChange=${(e) => setVideoNoteTime(e.target.value)}
                                      placeholder="04:20"
                                      className="w-24 px-3 py-2 rounded-xl border border-black/[0.14] text-sm font-mono text-center focus:outline-none focus:border-teal-600"
                                      title=${T('توقيت اختياري مثل 04:20')}
                                    />
                                    ${videoLiveSeconds >= 2 &&
                                    html`
                                      <button
                                        type="button"
                                        data-canvas-id="video-note-stamp-now-btn"
                                        onClick=${() =>
                                          setVideoNoteTime(
                                            window.VideoStudio.formatSecondsToTimestamp(videoLiveSeconds)
                                          )
                                        }
                                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                        className="px-2.5 py-2 rounded-xl text-[11px] font-mono font-bold hover:opacity-90 whitespace-nowrap"
                                        title=${T('التقاط التوقيت الحالي للفيديو تلقائياً')}
                                      >
                                        ⏱ ${window.VideoStudio.formatSecondsToTimestamp(videoLiveSeconds)}
                                      </button>
                                    `}
                                  </div>
                                `}
                                <input
                                  type="text"
                                  data-canvas-id="video-note-text-input"
                                  value=${videoNoteText}
                                  onChange=${(e) => setVideoNoteText(e.target.value)}
                                  placeholder=${T('اكتب قاعدة أو جملة مهمة سمعتها...')}
                                  className="flex-1 px-3 py-2 rounded-xl border border-black/[0.14] text-sm focus:outline-none focus:border-teal-600"
                                />
                                <button
                                  type="submit"
                                  data-canvas-id="video-note-save-btn"
                                  disabled=${!videoNoteText.trim()}
                                  style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
                                >
                                  ${T('حفظ الملحوظة')}
                                </button>
                              </form>

                              ${Array.isArray(activeVideo.notes) && activeVideo.notes.length > 0 &&
                              html`
                                <div className="space-y-1.5 pt-1">
                                  ${activeVideo.notes.map(
                                    (n) => html`
                                      <div
                                        key=${n.id}
                                        style=${{ backgroundColor: THEME.lane }}
                                        className="px-3 py-2 rounded-xl flex items-start justify-between gap-2 text-xs sm:text-sm"
                                      >
                                        <div className="flex items-start gap-2 min-w-0 flex-1">
                                          ${n.time &&
                                          html`
                                            <button
                                              type="button"
                                              onClick=${() => handleJumpToTimestamp(n.seconds)}
                                              style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                                              className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold shrink-0 hover:opacity-90"
                                              title=${T('الانتقال لهذا التوقيت في الفيديو')}
                                            >
                                              ⏱ ${n.time}
                                            </button>
                                          `}
                                          <span className="font-medium leading-relaxed break-words">${n.text}</span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick=${() => handleDeleteVideoNote(activeVideo.id, n.id)}
                                          className="p-1 rounded-lg text-slate-400 hover:text-red-600 shrink-0"
                                          title=${T('حذف الملحوظة')}
                                        >
                                          <${Trash2} className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    `
                                  )}
                                </div>
                              `}
                            </div>
                            `}
                          `}
                        </div>

                        <!-- Saved Video Library Sidebar (Docked Mode Only — 4 cols on desktop) -->
                        ${!isFloatingMini &&
                        html`
                        <div className="lg:col-span-4 app-card bg-white rounded-2xl border p-3.5 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="text-sm font-bold">${T('مكتبة الفيديوهات والمصادر ({n})', { n: filteredVideos.length })}</h3>
                                  <select
                                    value=${videoLessonFilter}
                                    onChange=${(e) => setVideoLessonFilter(e.target.value)}
                                    className="px-2 py-1 rounded-lg border border-black/[0.12] text-xs font-medium bg-white max-w-[140px]"
                                  >
                                    <option value="الكل">${T('كل الدروس')}</option>
                                    <option value="عام">${T('عام')}</option>
                                    ${lessons.map((l) => html`<option key=${l} value=${l}>${cleanLesson(l)}</option>`)}
                                  </select>
                                </div>

                                ${availableVideoPlatforms.length > 1 &&
                                html`
                                  <div
                                    data-canvas-id="video-platform-filters"
                                    className="flex items-center gap-1.5 flex-wrap"
                                  >
                                    <button
                                      type="button"
                                      onClick=${() => setVideoPlatformFilter('الكل')}
                                      style=${
                                        videoPlatformFilter === 'الكل'
                                          ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                          : { backgroundColor: THEME.lane, color: THEME.fg }
                                      }
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap"
                                    >
                                      ${T('الكل ({n})', { n: safeVideos.length })}
                                    </button>
                                    ${availableVideoPlatforms.map(
                                      (p) => html`
                                        <button
                                          key=${p.id}
                                          type="button"
                                          data-canvas-id=${`video-platform-filter-${p.id}`}
                                          onClick=${() => setVideoPlatformFilter(p.id)}
                                          style=${
                                            videoPlatformFilter === p.id
                                              ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                              : {
                                                  backgroundColor: isDark ? p.darkBg : p.bg,
                                                  color: isDark ? p.darkFg : p.fg,
                                                }
                                          }
                                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap"
                                        >
                                          ${T(p.label)} (${p.count})
                                        </button>
                                      `
                                    )}
                                  </div>
                                `}

                          <div className="relative">
                            <${Search} className=${`w-3.5 h-3.5 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2`} />
                            <input
                              type="text"
                              value=${videoSearch}
                              onChange=${(e) => setVideoSearch(e.target.value)}
                              placeholder=${T('ابحث في فيديوهاتك أو ملاحظاتك...')}
                              className=${`w-full ${isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'} py-1.5 rounded-xl border border-black/[0.12] text-xs sm:text-sm focus:outline-none focus:border-teal-600`}
                            />
                          </div>

                          <div className="space-y-2 max-h-[540px] overflow-y-auto pl-0.5">
                            ${filteredVideos.map((v) => {
                              const isCurrent = activeVideo && activeVideo.id === v.id;
                              const vInfo = window.VideoStudio
                                ? window.VideoStudio.getMediaInfo(v)
                                : { platform: 'youtube', meta: { label: 'يوتيوب', bg: '#FEE2E2', fg: '#B91C1C', darkBg: '#451618', darkFg: '#FCA5A5' } };
                              return html`
                                <div
                                  key=${v.id}
                                  style=${
                                    isCurrent
                                      ? { backgroundColor: THEME.lane, borderColor: THEME.primary }
                                      : { backgroundColor: THEME.card, borderColor: 'rgba(0,0,0,0.08)' }
                                  }
                                  className="rounded-xl border p-2 flex items-start gap-2.5 transition-colors"
                                >
                                  <button
                                    type="button"
                                    onClick=${() => {
                                      setActiveVideoId(v.id);
                                      setActiveChapterSec(null);
                                      setChaptersPasteOpen(false);
                                      setChaptersStatusMsg('');
                                      setVideoStartAt(0);
                                      setVideoPlayNonce((n) => n + 1);
                                      if (window.innerWidth < 1024 && videoPlayerRef.current) {
                                        videoPlayerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                      }
                                    }}
                                    className=${`flex items-start gap-2.5 flex-1 min-w-0 ${isRtl ? 'text-right' : 'text-left'} bg-transparent border-0 p-0 shadow-none`}
                                  >
                                    <div
                                      className="w-24 rounded-lg overflow-hidden shrink-0 relative flex flex-col items-center justify-center gap-0.5"
                                      style=${{
                                        aspectRatio: '16 / 9',
                                        backgroundColor: v.thumbnail
                                          ? '#0F172A'
                                          : isDark
                                          ? vInfo.meta.darkBg
                                          : vInfo.meta.bg,
                                        color: isDark ? vInfo.meta.darkFg : vInfo.meta.fg,
                                      }}
                                    >
                                      ${v.thumbnail
                                        ? html`<img src=${v.thumbnail} alt="" className="w-full h-full object-cover" loading="lazy" />`
                                        : html`
                                            <${vInfo.platform === 'link' ? ExternalLink : Video} className="w-4 h-4" />
                                            <span className="text-[9px] font-bold">${T(vInfo.meta.label)}</span>
                                          `}
                                      ${v.playlistId &&
                                      html`
                                        <span className="absolute bottom-0.5 left-0.5 px-1 py-0.2 rounded bg-black/75 text-white text-[9px] font-bold">
                                          Playlist
                                        </span>
                                      `}
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="text-xs font-bold leading-snug line-clamp-2 break-words">
                                        ${v.title}
                                      </div>
                                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-500">
                                        <span
                                          style=${{
                                            backgroundColor: isDark ? vInfo.meta.darkBg : vInfo.meta.bg,
                                            color: isDark ? vInfo.meta.darkFg : vInfo.meta.fg,
                                          }}
                                          className="px-1.5 py-0.2 rounded font-bold"
                                        >
                                          ${T(vInfo.meta.label)}
                                        </span>
                                        <span>
                                          ${(() => {
                                            const lk = window.VideoStudio
                                              ? window.VideoStudio.getVideoLinkedLessons(v)
                                              : [];
                                            if (lk.length > 1) return T('{n} دروس', { n: lk.length });
                                            if (lk.length === 1) return cleanLesson(lk[0]);
                                            return v.lesson && v.lesson !== 'عام' ? cleanLesson(v.lesson) : T('عام');
                                          })()}
                                        </span>
                                        ${Array.isArray(v.notes) && v.notes.length > 0 &&
                                        html`<span>• ${T('{n} ملاحظة', { n: v.notes.length })}</span>`}
                                        ${videoResumeMap[v.id] &&
                                        videoResumeMap[v.id].seconds >= 5 &&
                                        html`
                                          <span
                                            dir="ltr"
                                            style=${{ color: THEME.primary }}
                                            className="font-mono font-bold"
                                          >
                                            • ⏱ ${window.VideoStudio.formatSecondsToTimestamp(videoResumeMap[v.id].seconds)}
                                          </span>
                                        `}
                                      </div>
                                    </div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick=${() => handleDeleteVideo(v.id)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 shrink-0"
                                    title=${T('حذف الفيديو')}
                                  >
                                    <${Trash2} className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              `;
                            })}
                          </div>
                        </div>
                        `}
                      </div>
                    `}
              </main>
            `;
          })()}

          <!-- Slide-Over Inspector / CRUD Drawer -->
          ${drawerOpen &&
          (() => {
            const currentDetectedLesson = detectCurrentStudyLesson();
            return html`
            <div
              className="fixed inset-0 z-50 bg-black/30 flex justify-end"
              onClick=${() => setDrawerOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                data-canvas-id="add-word-drawer"
                onClick=${(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white h-full shadow-2xl p-5 sm:p-6 overflow-y-auto flex flex-col justify-between"
              >
                <form onSubmit=${handleSaveItem} className="space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-black/[0.08]">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold">
                        ${editingItem ? T('تعديل المفردة / الجملة') : T('إضافة كلمة لقاموسك')}
                      </h3>
                      ${!editingItem && formAutoFillState === 'loading' &&
                      html`
                        <span
                          data-canvas-id="autofill-badge"
                          style=${{ color: THEME.primary }}
                          className="text-[11px] font-bold flex items-center gap-1 mt-0.5"
                        >
                          <${RefreshCw} className="w-3 h-3 animate-spin" />
                          <span>${T('جاري التحقق الموثّق من الأداة والنطق (Wiktionary)...')}</span>
                        </span>
                      `}
                      ${!editingItem && formAutoFillState === 'verified' &&
                      html`
                        <span
                          data-canvas-id="autofill-badge"
                          className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 mt-0.5"
                        >
                          <${CheckCircle2} className="w-3.5 h-3.5 shrink-0" />
                          <span>${T('موثّق من القاموس الألماني (Wiktionary) ✓')}</span>
                        </span>
                      `}
                      ${!editingItem && formAutoFillState === 'rules' &&
                      html`
                        <span
                          data-canvas-id="autofill-badge"
                          style=${{ color: THEME.primary }}
                          className="text-[11px] font-bold flex items-center gap-1 mt-0.5"
                        >
                          <${Sparkles} className="w-3 h-3" />
                          <span>${T('تمت التعبئة التلقائية — راجع واضغط حفظ')}</span>
                        </span>
                      `}
                    </div>
                    <button
                      type="button"
                      onClick=${() => setDrawerOpen(false)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 shrink-0"
                      title=${T('إغلاق')}
                    >
                      <${X} className="w-5 h-5" />
                    </button>
                  </div>

                  <!-- Target Lesson Selector (Choose current studying lesson, any lesson, or new lesson!) -->
                  ${!editingItem &&
                  html`
                    <div
                      style=${{ backgroundColor: THEME.lane }}
                      className="p-3 rounded-2xl space-y-2"
                    >
                      <label className="block text-xs font-bold" style=${{ color: THEME.primary }}>
                        ${T('تُضاف في أي درس؟')}
                      </label>
                      <select
                        data-canvas-id="add-word-lesson-select"
                        value=${formTargetLesson}
                        onChange=${(e) => setFormTargetLesson(e.target.value)}
                        style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                        className="w-full px-3 py-2 rounded-xl border border-black/[0.12] text-sm font-bold"
                      >
                        ${lessons.map((l) => {
                          const isCurrent = l === currentDetectedLesson;
                          return html`
                            <option key=${l} value=${l}>
                              ${cleanLesson(l)}${isCurrent ? T(' (درسك الحالي)') : ''}
                            </option>
                          `;
                        })}
                        <option value="__NEW__">${T('+ إنشاء درس جديد...')}</option>
                      </select>

                      ${formTargetLesson === '__NEW__' &&
                      html`
                        <input
                          type="text"
                          required
                          data-canvas-id="add-word-new-lesson-input"
                          value=${formNewLessonName}
                          onChange=${(e) => setFormNewLessonName(e.target.value)}
                          placeholder=${T('اكتب اسم الدرس الجديد (مثلاً: الدرس 18 أو كلمات خارجية)')}
                          style=${{ backgroundColor: THEME.card }}
                          className="w-full px-3 py-2 rounded-xl border border-teal-600 text-sm font-medium focus:outline-none"
                        />
                      `}
                    </div>
                  `}

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-slate-700">${T('الكلمة بالألمانية (Wort) *')}</label>
                      <div className="flex items-center gap-1">
                        ${formState.german.trim() &&
                        html`
                          <button
                            type="button"
                            onClick=${() =>
                              speakGerman(
                                `${extractArticle(formState.article) ? `${extractArticle(formState.article)} ` : ''}${formState.german.trim()}`
                              )
                            }
                            style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold hover:opacity-90"
                            title=${T('استماع للنطق')}
                          >
                            <${Volume2} className="w-3 h-3" />
                            <span>${T('نطق')}</span>
                          </button>
                        `}
                        <button
                          type="button"
                          data-canvas-id="add-word-autofill-btn"
                          onClick=${() => handleAutoFillFormFromGerman()}
                          disabled=${!formState.german.trim()}
                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold hover:opacity-90 disabled:opacity-45"
                          title=${T('توليد الأداة والنطق الصوتي والتصنيف تلقائياً من الكلمة الألمانية')}
                        >
                          <${Sparkles} className="w-3 h-3" />
                          <span>${T('تعبئة تلقائية')}</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      data-canvas-id="add-word-german-input"
                      value=${formState.german}
                      onChange=${(e) => setFormState({ ...formState, german: e.target.value })}
                      onBlur=${() => {
                        if (!editingItem && formState.german.trim() && !formState.ipa.trim()) {
                          handleAutoFillFormFromGerman(formState.german);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">${T('المعنى المعتمد بالعربية *')}</label>
                      <input
                        type="text"
                        dir="rtl"
                        required
                        data-canvas-id="add-word-arabic-input"
                        value=${formState.arabic}
                        onChange=${(e) => setFormState({ ...formState, arabic: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">${T('المعنى بالإنجليزية (EN)')}</label>
                      <input
                        type="text"
                        dir="ltr"
                        data-canvas-id="add-word-english-input"
                        placeholder="e.g. apple"
                        value=${formState.english}
                        onChange=${(e) => setFormState({ ...formState, english: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">${T('أداة التعريف والنوع')}</label>
                      <input
                        type="text"
                        data-canvas-id="add-word-article-input"
                        value=${formState.article}
                        onChange=${(e) => setFormState({ ...formState, article: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                      />
                      <div className="flex items-center gap-1 flex-wrap pt-0.5">
                        ${[
                          { label: 'der', val: 'der (مذكر)' },
                          { label: 'die', val: 'die (مؤنث)' },
                          { label: 'das', val: 'das (محايد)' },
                          { label: T('فعل'), val: 'فعل' },
                          { label: T('جملة'), val: 'جملة / تعبير' },
                        ].map(
                          (a) => html`
                            <button
                              key=${a.val}
                              type="button"
                              onClick=${() => setFormState({ ...formState, article: a.val })}
                              style=${
                                formState.article === a.val
                                  ? { backgroundColor: THEME.primary, color: THEME.primaryFg }
                                  : { backgroundColor: THEME.lane, color: THEME.fg }
                              }
                              className="px-1.5 py-0.5 rounded-md text-[10px] font-bold"
                            >
                              ${a.label}
                            </button>
                          `
                        )}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">${T('التصنيف / القاعدة')}</label>
                      <input
                        type="text"
                        list="vocab-categories-datalist"
                        data-canvas-id="add-word-category-input"
                        value=${formState.category}
                        onChange=${(e) => setFormState({ ...formState, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                      />
                      <datalist id="vocab-categories-datalist">
                        ${categories.map((c) => html`<option key=${c.name} value=${c.name} />`)}
                      </datalist>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">${T('النطق الصوتي النموذجي')}</label>
                    <input
                      type="text"
                      dir="rtl"
                      data-canvas-id="add-word-ipa-input"
                      value=${formState.ipa}
                      onChange=${(e) => setFormState({ ...formState, ipa: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">${T('ملاحظات (اختياري)')}</label>
                    <textarea
                      rows=${2}
                      value=${formState.notes}
                      onChange=${(e) => setFormState({ ...formState, notes: e.target.value })}
                      placeholder=${T('ملحوظة قصيرة أو مثال...')}
                      className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                    />
                  </div>

                  <!-- Optional Paper-Notebook Fields (Collapsed by default so Translator additions stay super clean!) -->
                  <div className="pt-1">
                    <button
                      type="button"
                      data-canvas-id="add-word-toggle-sheet-fields"
                      onClick=${() => setShowSheetExtraFields((s) => !s)}
                      className="text-xs font-semibold text-slate-500 hover:text-teal-700 flex items-center gap-1 bg-transparent border-0 p-0 shadow-none"
                    >
                      <span>${showSheetExtraFields ? T('إخفاء حقول الورقة ▲') : T('حقول الورقة (النطق/المعنى في الورقة — اختياري) ▼')}</span>
                    </button>

                    ${showSheetExtraFields &&
                    html`
                      <div className="grid grid-cols-2 gap-3 mt-2.5 pt-2.5 border-t border-black/[0.06]">
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-600">${T('النطق في الورقة')}</label>
                          <input
                            type="text"
                            value=${formState.sheetPron}
                            onChange=${(e) => setFormState({ ...formState, sheetPron: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-600">${T('المعنى في الورقة')}</label>
                          <input
                            type="text"
                            value=${formState.sheetMeaning}
                            onChange=${(e) => setFormState({ ...formState, sheetMeaning: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-black/[0.15] text-sm"
                          />
                        </div>
                      </div>
                    `}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/[0.08]">
                    <button
                      type="button"
                      onClick=${() => setDrawerOpen(false)}
                      className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200"
                    >
                      ${T('إلغاء')}
                    </button>
                    <button
                      type="submit"
                      data-canvas-id="add-word-submit-btn"
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="px-5 py-2 rounded-xl text-sm font-bold shadow-sm"
                    >
                      ${editingItem ? T('حفظ التغييرات') : T('حفظ الكلمة')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          `;
          })()}

          <!-- Settings, Language & Data Management Modal -->
          ${dataModalOpen &&
          html`
            <div
              className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
              onClick=${() => setDataModalOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                onClick=${(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between pb-3 border-b border-black/[0.08]">
                  <div className="flex items-center gap-2">
                    <${Database} className="w-5 h-5" style=${{ color: THEME.primary }} />
                    <h3 className="text-lg font-bold">${T('الإعدادات والمزامنة مع الشيت')}</h3>
                  </div>
                  <button
                    type="button"
                    onClick=${() => setDataModalOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                    title=${T('إغلاق')}
                  >
                    <${X} className="w-5 h-5" />
                  </button>
                </div>

                <!-- Interface Language Selector (AR / EN / DE Immersion) -->
                <div
                  data-canvas-id="settings-language-card"
                  className="p-3.5 rounded-xl border border-black/[0.08] bg-slate-50 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <${Languages} className="w-4 h-4" style=${{ color: THEME.primary }} />
                      <span className="font-bold text-sm text-slate-900">${T('لغة واجهة التطبيق')}</span>
                    </div>
                    <span
                      style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                      className="px-2 py-0.5 rounded-full font-mono font-bold text-[11px]"
                    >
                      ${String(uiLang || 'ar').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    ${T('غيّر لغة العناوين والأسئلة والأزرار — بينما تبقى ترجمات الكلمات ومحتوى الشيت كما هي.')}
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    ${(window.AppI18n ? window.AppI18n.LANGS : []).map((langOpt) => {
                      const active = uiLang === langOpt.id;
                      return html`
                        <button
                          key=${langOpt.id}
                          type="button"
                          data-lang-option=${langOpt.id}
                          onClick=${() => onChangeLang && onChangeLang(langOpt.id)}
                          style=${
                            active
                              ? {
                                  backgroundColor: THEME.primary,
                                  color: THEME.primaryFg,
                                  borderColor: THEME.primary,
                                }
                              : {
                                  backgroundColor: THEME.card,
                                  color: THEME.fg,
                                  borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)',
                                }
                          }
                          className="flex flex-col items-center justify-center gap-0.5 px-2 py-2.5 rounded-xl border text-center transition-all shadow-xs"
                        >
                          <span className="text-sm font-extrabold leading-tight">${langOpt.label}</span>
                          <span className=${`text-[10px] font-mono ${active ? 'opacity-90' : 'text-slate-500'}`}>
                            ${langOpt.code} • ${langOpt.dir.toUpperCase()}
                          </span>
                        </button>
                      `;
                    })}
                  </div>

                  <!-- Immersive UI Arabic Translation Helper Mode Selector -->
                  <div className="pt-2.5 mt-1 border-t border-black/[0.08] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-800">
                        ${T('مساعد فهم الواجهة بالعربية')}
                      </span>
                      <span
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      >
                        ${uiHintMode === 'hover'
                          ? T('تلقائي (0.55ث)')
                          : uiHintMode === 'alt'
                          ? T('مع مفتاح Alt')
                          : T('إيقاف')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      ${T('عند استخدام الألمانية أو الإنجليزية، يعرض تلميحاً أنيقاً بالمعنى العربي + النطق الصوتي لأي زر أو عنوان.')}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      ${[
                        { id: 'hover', label: T('تلقائي (0.55ث)'), sub: T('توقف بالماوس / مطوّلاً') },
                        { id: 'alt', label: T('مع مفتاح Alt'), sub: T('Alt + ماوس / مطوّلاً') },
                        { id: 'off', label: T('إيقاف'), sub: T('انغماس كامل') },
                      ].map((opt) => {
                        const active = uiHintMode === opt.id;
                        return html`
                          <button
                            key=${opt.id}
                            type="button"
                            data-ui-hint-mode=${opt.id}
                            onClick=${() => handleChangeUiHintMode(opt.id)}
                            style=${
                              active
                                ? {
                                    backgroundColor: THEME.primary,
                                    color: THEME.primaryFg,
                                    borderColor: THEME.primary,
                                  }
                                : {
                                    backgroundColor: THEME.card,
                                    color: THEME.fg,
                                    borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)',
                                  }
                            }
                            className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-2 rounded-xl border text-center transition-all"
                          >
                            <span className="text-[11px] font-bold leading-tight">${opt.label}</span>
                            <span className=${`text-[9px] leading-tight ${active ? 'opacity-90' : 'text-slate-500'}`}>
                              ${opt.sub}
                            </span>
                          </button>
                        `;
                      })}
                    </div>
                  </div>
                </div>

                <!-- Google Sheet Live Sync Card -->
                <div style=${{ backgroundColor: THEME.lane }} className="p-3.5 rounded-xl space-y-2.5 text-xs text-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-teal-950">${T('مزامنة Google Sheet التلقائية')}</span>
                    <span
                      style=${{
                        backgroundColor:
                          syncState.status === 'synced'
                            ? THEME.status.success.bg
                            : syncState.status === 'error'
                            ? THEME.status.danger.bg
                            : '#FFFFFF',
                        color:
                          syncState.status === 'synced'
                            ? THEME.status.success.fg
                            : syncState.status === 'error'
                            ? THEME.status.danger.fg
                            : THEME.primary,
                      }}
                      className="px-2.5 py-0.5 rounded-full font-bold text-[11px]"
                    >
                      ${syncState.status === 'syncing'
                        ? T('جاري التحديث...')
                        : syncState.status === 'synced'
                        ? T('متزامن')
                        : syncState.status === 'error'
                        ? T('تعذر الاتصال')
                        : T('وضع أوفلاين')}
                    </span>
                  </div>

                  ${syncState.lastSyncedAt &&
                  html`
                    <div className="text-[11px] text-slate-600">
                      ${T('آخر تحديث ناجح:')} ${new Intl.DateTimeFormat(uiLocale(), {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      }).format(new Date(syncState.lastSyncedAt))}
                    </div>
                  `}

                  ${syncState.error &&
                  html`<div className="text-[11px] text-red-700 font-medium">${syncState.error}</div>`}

                  <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
                    <span className="font-semibold text-slate-800">${T('تحديث تلقائي عند فتح التطبيق')}</span>
                    <input
                      type="checkbox"
                      checked=${syncState.autoSync}
                      onChange=${(e) => onToggleAutoSync(e.target.checked)}
                      className="w-4 h-4 accent-teal-700"
                    />
                  </label>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled=${syncState.status === 'syncing'}
                      onClick=${() => onSyncNow(false)}
                      style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shadow-xs hover:opacity-95 disabled:opacity-60"
                    >
                      <${RefreshCw} className=${`w-3.5 h-3.5 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
                      <span>${T('تحديث الآن من الشيت')}</span>
                    </button>
                    <a
                      href=${window.SheetSync.DEFAULT_SHEET_CONFIG.sheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-black/[0.1] text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <${ExternalLink} className="w-3.5 h-3.5" />
                      <span>${T('فتح الشيت')}</span>
                    </a>
                  </div>
                </div>

                <!-- Permanent Cloud Save (Apps Script PIN) Card -->
                <div className="p-3.5 rounded-xl border border-black/[0.08] bg-slate-50 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">${T('الحفظ السحابي الدائم في الشيت')}</span>
                    <span
                      style=${
                        cloudPin
                          ? { backgroundColor: THEME.status.success.bg, color: THEME.status.success.fg }
                          : { backgroundColor: THEME.status.warning.bg, color: THEME.status.warning.fg }
                      }
                      className="px-2.5 py-0.5 rounded-full font-bold text-[11px]"
                    >
                      ${cloudSaving
                        ? T('جاري الحفظ...')
                        : cloudPin
                        ? T('مفعّل ✓ (قراءة + كتابة)')
                        : T('للقراءة فقط')}
                    </span>
                  </div>

                  ${cloudPin
                    ? html`
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          ${T('بنك الأخطاء وسجل الامتحانات وتعديلات الكلمات بتتحفظ تلقائياً جوه الـ Google Sheet بتاعك وتتزامن بين الآيفون واللابتوب.')}
                        </p>
                        <button
                          type="button"
                          onClick=${() => {
                            onClearPin();
                            showToast(T('تم إيقاف الحفظ السحابي على هذا الجهاز'));
                          }}
                          className="text-[11px] font-semibold text-slate-500 hover:text-red-600 underline"
                        >
                          ${T('تغيير أو إيقاف الرمز السري على هذا الجهاز')}
                        </button>
                      `
                    : html`
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          ${T('أدخل الرمز السري (PIN) مرة واحدة على هذا الجهاز لحفظ بنك الأخطاء وسجل الامتحانات والكلمات الجديدة مباشرة في Google Sheet.')}
                        </p>
                        <form onSubmit=${handleSubmitPin} className="flex items-center gap-2">
                          <input
                            type="password"
                            inputMode="numeric"
                            value=${pinInput}
                            onChange=${(e) => setPinInput(e.target.value)}
                            placeholder=${T('أدخل الرمز السري (PIN)')}
                            className="flex-1 px-3 py-2 rounded-xl border border-black/[0.15] bg-white text-sm font-mono"
                          />
                          <button
                            type="submit"
                            disabled=${pinBusy || !pinInput.trim()}
                            style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                            className="px-4 py-2 rounded-xl text-xs font-bold shadow-xs disabled:opacity-50 whitespace-nowrap"
                          >
                            ${pinBusy ? T('تحقق...') : T('تفعيل')}
                          </button>
                        </form>
                        ${pinError && html`<div className="text-[11px] text-red-700 font-bold">${pinError}</div>`}
                      `}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-black/[0.06]">
                  <div><strong>${T('المفردات والجمل:')}</strong> ${items.length}</div>
                  <div><strong>${T('الحروف الصوتية:')}</strong> ${phoneticsItems.length}</div>
                  <div><strong>${T('الفوائد اللغوية:')}</strong> ${linguisticNotes.length}</div>
                  <div><strong>${T('بنك الأخطاء (نشط):')}</strong> ${activeMistakes.length}</div>
                  <div><strong>${T('سجل الامتحانات:')}</strong> ${examHistory.length}</div>
                  <div><strong>${T('إجمالي الأخطاء المسجلة:')}</strong> ${totalWrongCount}</div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick=${async () => {
                      try {
                        if ('caches' in window) {
                          const keys = await caches.keys();
                          await Promise.all(keys.map((k) => caches.delete(k)));
                        }
                        if ('serviceWorker' in navigator) {
                          const regs = await navigator.serviceWorker.getRegistrations();
                          await Promise.all(regs.map((r) => r.update()));
                        }
                      } catch (e) {}
                      window.location.reload();
                    }}
                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90"
                  >
                    <${RefreshCw} className="w-4 h-4" />
                    <span>${T('تحديث نسخة التطبيق ({v})', { v: window.__APP_VERSION__ || 'v1.37' })}</span>
                  </button>

                  <button
                    type="button"
                    onClick=${() => {
                      window.AppStorage.exportBackupJson(data, examHistory, mistakesMap, progress, safeVideos);
                      showToast(T('تم تنزيل النسخة الاحتياطية (JSON)'));
                    }}
                    style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90"
                  >
                    <${Download} className="w-4 h-4" />
                    <span>${T('تصدير نسخة احتياطية (JSON)')}</span>
                  </button>

                  <input
                    ref=${fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange=${handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick=${() => fileInputRef.current && fileInputRef.current.click()}
                    style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90"
                  >
                    <${Upload} className="w-4 h-4" />
                    <span>${T('استيراد نسخة احتياطية')}</span>
                  </button>

                  <button
                    type="button"
                    onClick=${() => {
                      if (
                        window.confirm(
                          T('هل تريد استعادة النسخة المدمجة ومسح التعديلات المحلية؟ يمكنك التحديث بعدها من الشيت.')
                        )
                      ) {
                        onResetSnapshot();
                        setDataModalOpen(false);
                        showToast(T('تمت إعادة الضبط بنجاح'));
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <${RotateCcw} className="w-4 h-4" />
                    <span>${T('إعادة ضبط البيانات المحلية')}</span>
                  </button>
                </div>
              </div>
            </div>
          `}

          <!-- Quick In-App Translator Slide-Over Drawer (Accessible from any screen without resetting active quiz) -->
          ${translatorOpen &&
          (() => {
            const langLabel = (code) =>
              code === 'de' ? T('الألمانية (DE)') : code === 'ar' ? T('العربية (AR)') : T('الإنجليزية (EN)');
            const langShort = (code) => (code === 'de' ? 'DE' : code === 'ar' ? 'AR' : 'EN');

            let resolvedDe = '';
            let resolvedAr = '';
            let resolvedEn = '';
            if (trResult) {
              if (trResult.from === 'de') resolvedDe = trResult.query;
              else if (trResult.to === 'de') resolvedDe = trResult.translated;
              else if (trResult.to2 === 'de') resolvedDe = trResult.translated2;

              if (trResult.from === 'ar') resolvedAr = trResult.query;
              else if (trResult.to === 'ar') resolvedAr = trResult.translated;
              else if (trResult.to2 === 'ar') resolvedAr = trResult.translated2;

              if (trResult.from === 'en') resolvedEn = trResult.query;
              else if (trResult.to === 'en') resolvedEn = trResult.translated;
              else if (trResult.to2 === 'en') resolvedEn = trResult.translated2;
            }

            return html`
              <div
                data-canvas-id="translator-backdrop"
                className="fixed inset-0 z-50 bg-black/35 flex justify-end"
                onClick=${() => setTranslatorOpen(false)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  data-canvas-id="translator-drawer"
                  onClick=${(e) => e.stopPropagation()}
                  className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden"
                >
                  <!-- Drawer Sticky Header -->
                  <div
                    className="px-5 py-3.5 border-b border-black/[0.08] flex items-center justify-between gap-2 shrink-0"
                    style=${{ backgroundColor: THEME.card }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      >
                        <${Languages} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold leading-tight truncate">${T('المترجم الفوري')}</h3>
                        <p className="text-[11px] text-slate-500 truncate">
                          ${T('قاموسك الشخصي أولاً + ترجمة أونلاين فورية')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick=${() => setTranslatorOpen(false)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 shrink-0"
                      title=${T('إغلاق (Esc)')}
                    >
                      <${X} className="w-5 h-5" />
                    </button>
                  </div>

                  <!-- Scrollable Body -->
                  <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                    <!-- Language Pair Selector -->
                    <div
                      style=${{ backgroundColor: THEME.lane }}
                      className="p-2 rounded-2xl flex items-center gap-2"
                    >
                      <select
                        aria-label=${T('لغة المصدر')}
                        value=${trFrom}
                        onChange=${(e) => handleChangeTrFrom(e.target.value)}
                        style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-black/[0.1] text-xs sm:text-sm font-bold"
                      >
                        <option value="de">${T('الألمانية (DE)')}</option>
                        <option value="ar">${T('العربية (AR)')}</option>
                        <option value="en">${T('الإنجليزية (EN)')}</option>
                      </select>

                      <button
                        type="button"
                        onClick=${handleSwapTrLangs}
                        style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                        className="p-2 rounded-xl border border-black/[0.1] hover:opacity-90 shrink-0"
                        title=${T('تبديل اللغتين')}
                      >
                        <${ArrowLeftRight} className="w-4 h-4" />
                      </button>

                      <select
                        aria-label=${T('لغة الترجمة')}
                        value=${trTo}
                        onChange=${(e) => handleChangeTrTo(e.target.value)}
                        style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-black/[0.1] text-xs sm:text-sm font-bold"
                      >
                        <option value="ar">${T('العربية (AR)')}</option>
                        <option value="de">${T('الألمانية (DE)')}</option>
                        <option value="en">${T('الإنجليزية (EN)')}</option>
                      </select>
                    </div>

                    <!-- Input Form -->
                    <form
                      onSubmit=${(e) => {
                        e.preventDefault();
                        handleRunTranslate();
                      }}
                      className="space-y-2.5"
                    >
                      <div className="relative">
                        <textarea
                          ref=${trInputRef}
                          rows=${2}
                          dir=${trFrom === 'ar' ? 'rtl' : 'ltr'}
                          value=${trQuery}
                          onChange=${(e) => {
                            setTrQuery(e.target.value);
                            if (trError) setTrError('');
                          }}
                          onKeyDown=${(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleRunTranslate();
                            }
                          }}
                          placeholder=${
                            trFrom === 'de'
                              ? T('اكتب كلمة أو جملة بالألمانية (أو بالعربية للتحويل التلقائي)...')
                              : trFrom === 'ar'
                              ? T('اكتب كلمة أو جملة بالعربية لترجمتها...')
                              : T('اكتب كلمة أو جملة للترجمة...')
                          }
                          className=${`w-full py-2.5 rounded-2xl border border-black/[0.15] text-sm sm:text-base font-medium focus:outline-none focus:border-teal-600 resize-none ${
                            trFrom === 'ar' ? 'pr-3.5 pl-9' : 'pl-3.5 pr-9'
                          }`}
                        />
                        ${trQuery &&
                        html`
                          <button
                            type="button"
                            onClick=${() => {
                              setTrQuery('');
                              setTrResult(null);
                              setTrError('');
                              if (trInputRef.current) trInputRef.current.focus();
                            }}
                            className=${`absolute top-2 ${
                              trFrom === 'ar' ? 'left-2' : 'right-2'
                            } p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/[0.05]`}
                            title=${T('مسح النص')}
                          >
                            <${X} className="w-4 h-4" />
                          </button>
                        `}
                      </div>

                      <!-- German Umlaut & ß Keys (helpful when typing German) -->
                      ${trFrom === 'de' &&
                      html`
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div dir="ltr" className="flex items-center gap-1 flex-wrap">
                            ${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(
                              (ch) => html`
                                <button
                                  key=${ch}
                                  type="button"
                                  onClick=${() => insertCharInTranslator(ch)}
                                  style=${{ backgroundColor: THEME.lane, color: THEME.fg }}
                                  className="px-2 py-1 rounded-lg text-xs font-mono font-bold hover:opacity-85"
                                >
                                  ${ch}
                                </button>
                              `
                            )}
                          </div>
                          ${trQuery.trim() &&
                          html`
                            <button
                              type="button"
                              onClick=${() => speakGerman(trQuery.trim())}
                              style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold hover:opacity-90"
                              title=${T('استماع للنص الألماني')}
                            >
                              <${Volume2} className="w-3.5 h-3.5" />
                              <span>${T('نطق')}</span>
                            </button>
                          `}
                        </div>
                      `}

                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled=${trLoading || !trQuery.trim()}
                          style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-50"
                        >
                          ${trLoading
                            ? html`<${RefreshCw} className="w-4 h-4 animate-spin" /><span>${T('جاري الترجمة...')}</span>`
                            : html`<${Sparkles} className="w-4 h-4" /><span>${T('ترجم الآن')}</span>`}
                        </button>
                      </div>
                    </form>

                    <!-- Error Message -->
                    ${trError &&
                    html`
                      <div
                        style=${{ backgroundColor: THEME.status.danger.bg, color: THEME.status.danger.fg }}
                        className="px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2"
                      >
                        <${XCircle} className="w-4 h-4 shrink-0" />
                        <span>${trError}</span>
                      </div>
                    `}

                    <!-- Online Translation Result Card -->
                    ${trResult &&
                    html`
                      <div
                        data-canvas-id="translator-result-card"
                        style=${{
                          backgroundColor: THEME.lane,
                          borderColor: isDark ? 'rgba(70,163,149,0.35)' : 'rgba(61,140,128,0.28)',
                        }}
                        className="rounded-2xl border p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-bold text-slate-600">
                            ${langLabel(trResult.from)} ${isRtl ? '←' : '→'} ${langLabel(trResult.to)}
                          </span>
                          <span
                            style=${
                              trResult.providerCode === 'google'
                                ? { backgroundColor: THEME.status.success.bg, color: THEME.status.success.fg }
                                : { backgroundColor: THEME.card, color: THEME.primary }
                            }
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-black/[0.06]"
                          >
                            ${trResult.providerCode === 'google' ? 'Google Translate ✓' : `${trResult.provider} Online`}
                          </span>
                        </div>

                        <!-- Main Translation Output -->
                        <div className="flex items-start justify-between gap-3">
                          <div
                            dir=${trResult.to === 'ar' ? 'rtl' : 'ltr'}
                            className=${`text-lg sm:text-xl font-bold leading-snug flex-1 break-words ${
                              trResult.to === 'ar' ? 'text-right' : 'text-left'
                            }`}
                            style=${{ color: THEME.fg }}
                          >
                            ${trResult.translated}
                          </div>

                          ${resolvedDe &&
                          html`
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick=${() => {
                                  const w = trResult.wikiInfo;
                                  const speakText =
                                    w && w.articleKey ? `${w.articleKey} ${w.german}` : resolvedDe;
                                  speakGerman(speakText, 0.92);
                                }}
                                style=${{ backgroundColor: THEME.card, color: THEME.primary }}
                                className="p-2 rounded-xl border border-black/[0.08] hover:opacity-90"
                                title=${T('استماع للنطق بالألمانية')}
                              >
                                <${Volume2} className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick=${() => {
                                  const w = trResult.wikiInfo;
                                  const speakText =
                                    w && w.articleKey ? `${w.articleKey} ${w.german}` : resolvedDe;
                                  speakGerman(speakText, 0.62);
                                }}
                                style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                                className="px-2 py-2 rounded-xl border border-black/[0.08] text-xs font-bold hover:opacity-90"
                                title=${T('استماع بطيء')}
                              >
                                🐢
                              </button>
                            </div>
                          `}
                        </div>

                        <!-- Authoritative German Dictionary Strip (Verified Article + Official IPA + Plural from Wiktionary) -->
                        ${trResult.wikiInfo &&
                        (() => {
                          const w = trResult.wikiInfo;
                          const artSt = w.articleKey ? getArticleStyle(w.articleKey, isDark) : null;
                          return html`
                            <div
                              data-canvas-id="translator-wiki-card"
                              style=${{ backgroundColor: THEME.card }}
                              className="px-3 py-2 rounded-xl border border-black/[0.07] space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div dir="ltr" className="flex items-center gap-1.5 flex-wrap">
                                  ${artSt
                                    ? html`
                                        <span
                                          style=${{ backgroundColor: artSt.bg, color: artSt.fg }}
                                          className="px-2 py-0.5 rounded-md text-xs font-mono font-bold"
                                        >
                                          ${w.articleKey}
                                        </span>
                                      `
                                    : html`
                                        <span
                                          style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                          className="px-2 py-0.5 rounded-md text-[11px] font-bold"
                                        >
                                          ${w.article}
                                        </span>
                                      `}
                                  <span className="text-sm font-bold">${w.german}</span>
                                  ${w.officialIpa &&
                                  html`
                                    <span className="text-xs font-mono text-slate-500">[${w.officialIpa}]</span>
                                  `}
                                </div>
                                <span className="text-[10px] font-bold text-emerald-700 shrink-0">
                                  Wiktionary ✓
                                </span>
                              </div>
                              ${w.plural &&
                              html`
                                <div className="text-[11px] text-slate-600 font-medium">
                                  ${T('الجمع:')} <span dir="ltr" className="font-bold">die ${w.plural}</span>
                                </div>
                              `}
                            </div>
                          `;
                        })()}

                        <!-- Secondary Language Translation (Dual EN/AR/DE Bonus) -->
                        ${trResult.translated2 &&
                        trResult.to2 &&
                        html`
                          <div
                            style=${{ backgroundColor: THEME.card }}
                            className="px-3 py-2 rounded-xl border border-black/[0.06] flex items-center justify-between gap-2"
                          >
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/[0.06] text-slate-600 shrink-0">
                              ${langShort(trResult.to2)}
                            </span>
                            <span
                              dir=${trResult.to2 === 'ar' ? 'rtl' : 'ltr'}
                              className=${`text-xs sm:text-sm font-semibold flex-1 break-words ${
                                trResult.to2 === 'ar' ? 'text-right' : 'text-left'
                              }`}
                            >
                              ${trResult.translated2}
                            </span>
                          </div>
                        `}

                        <!-- Alternate Meanings Chips -->
                        ${Array.isArray(trResult.alternates) &&
                        trResult.alternates.length > 0 &&
                        html`
                          <div className="space-y-1">
                            <div className="text-[11px] font-semibold text-slate-500">${T('معانٍ أخرى محتملة:')}</div>
                            <div className="flex flex-wrap gap-1.5">
                              ${trResult.alternates.map(
                                (alt, idx) => html`
                                  <span
                                    key=${idx}
                                    dir=${trResult.to === 'ar' ? 'rtl' : 'ltr'}
                                    style=${{ backgroundColor: THEME.card, color: THEME.fg }}
                                    className="px-2.5 py-1 rounded-lg text-xs font-medium border border-black/[0.07]"
                                  >
                                    ${alt}
                                  </span>
                                `
                              )}
                            </div>
                          </div>
                        `}

                        <!-- 1-Click Add to User's Personal Google Sheet -->
                        ${(resolvedDe || resolvedAr) &&
                        html`
                          <div className="pt-2 border-t border-black/[0.08] flex items-center justify-between gap-2 flex-wrap">
                            <button
                              type="button"
                              data-canvas-id="translator-add-to-sheet-btn"
                              onClick=${() =>
                                openAddDrawerPrefilled({
                                  german: resolvedDe || trResult.query,
                                  arabic: resolvedAr || trResult.translated,
                                  english: resolvedEn,
                                })
                              }
                              style=${{ backgroundColor: THEME.primary, color: THEME.primaryFg }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs hover:opacity-95"
                            >
                              <${Plus} className="w-3.5 h-3.5" />
                              <span>${T('أضفها لقاموسي (Google Sheet)')}</span>
                            </button>
                            ${trResult.providerCode === 'mymemory' &&
                            html`
                              <span className="text-[10px] text-slate-500">
                                ${T('للترقية لـ Google Translate الرسمي: حدّث Code.gs')}
                              </span>
                            `}
                          </div>
                        `}
                      </div>
                    `}

                    <!-- Layer 1: Instant Personal Dictionary Matches (0ms Offline) -->
                    ${trLocalMatches.length > 0 &&
                    html`
                      <div data-canvas-id="translator-local-matches" className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold flex items-center gap-1.5" style=${{ color: THEME.primary }}>
                            <${BookOpen} className="w-3.5 h-3.5" />
                            <span>${T('من قاموسك الشخصي ({n})', { n: trLocalMatches.length })}</span>
                          </span>
                          <span className="text-[10px] text-slate-500">${T('موجود بالفعل في الشيت ✓')}</span>
                        </div>

                        <div className="space-y-2">
                          ${trLocalMatches.map((it) => {
                            const artStyle = getArticleStyle(it.articleKey);
                            const verbConj =
                              window.VerbConjugator && typeof window.VerbConjugator.conjugateItem === 'function'
                                ? window.VerbConjugator.conjugateItem(it)
                                : null;
                            return html`
                              <div
                                key=${it.index_}
                                style=${{ backgroundColor: THEME.card }}
                                className="app-card rounded-xl border p-3 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div dir="ltr" className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <button
                                      type="button"
                                      onClick=${() =>
                                        speakGerman(`${it.articleKey ? `${it.articleKey} ` : ''}${it.german}`)
                                      }
                                      style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                      className="p-1.5 rounded-lg hover:opacity-90 shrink-0"
                                      title=${T('استماع للنطق')}
                                    >
                                      <${Volume2} className="w-3.5 h-3.5" />
                                    </button>
                                    ${it.articleKey &&
                                    html`
                                      <span
                                        style=${{ backgroundColor: artStyle.bg, color: artStyle.fg }}
                                        className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold shrink-0"
                                      >
                                        ${it.articleKey}
                                      </span>
                                    `}
                                    <span className="text-sm font-bold break-words">${it.german}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-500 shrink-0" title=${it.lesson}>
                                    ${cleanLesson(it.lesson)}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                                  <span dir="rtl" className="font-bold text-slate-800">${it.arabic}</span>
                                  ${it.english &&
                                  html`
                                    <span dir="ltr" className="text-slate-500 font-medium">${it.english}</span>
                                  `}
                                </div>

                                ${it.ipa &&
                                html`
                                  <div className="text-[11px] text-teal-800 font-medium">
                                    ${T('النطق: ')}${renderPhoneticText(it.ipa)}
                                  </div>
                                `}

                                ${verbConj &&
                                html`
                                  <div
                                    dir="ltr"
                                    style=${{ backgroundColor: THEME.lane }}
                                    className="grid grid-cols-3 gap-1 p-1.5 rounded-lg text-[10px] font-mono"
                                  >
                                    <span>ich <strong>${verbConj.forms.ich}</strong></span>
                                    <span>du <strong>${verbConj.forms.du}</strong></span>
                                    <span>er/sie <strong>${verbConj.forms.er}</strong></span>
                                    <span>wir <strong>${verbConj.forms.wir}</strong></span>
                                    <span>ihr <strong>${verbConj.forms.ihr}</strong></span>
                                    <span>sie/Sie <strong>${verbConj.forms.sie}</strong></span>
                                  </div>
                                `}
                              </div>
                            `;
                          })}
                        </div>
                      </div>
                    `}

                    <!-- Recent Translation History -->
                    ${trHistory.length > 0 &&
                    html`
                      <div className="space-y-2 pt-2 border-t border-black/[0.08]">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                            <${History} className="w-3.5 h-3.5" />
                            <span>${T('آخر الترجمات ({n})', { n: trHistory.length })}</span>
                          </span>
                          <button
                            type="button"
                            onClick=${() => {
                              if (window.AppTranslator) {
                                setTrHistory(window.AppTranslator.clearHistory());
                              }
                            }}
                            className="text-[11px] text-slate-400 hover:text-red-600 font-semibold"
                          >
                            ${T('مسح السجل')}
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          ${trHistory.map((h, i) => {
                            const hDe = h.from === 'de' ? h.query : h.to === 'de' ? h.translated : '';
                            return html`
                              <div
                                key=${`${h.ts}-${i}`}
                                style=${{ backgroundColor: THEME.card }}
                                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-black/[0.08] hover:border-teal-600/40 transition-colors"
                              >
                                <button
                                  type="button"
                                  onClick=${() => {
                                    setTrQuery(h.query);
                                    setTrFrom(h.from);
                                    setTrTo(h.to);
                                    handleRunTranslate({ text: h.query, from: h.from, to: h.to });
                                  }}
                                  className=${`flex-1 min-w-0 ${isRtl ? 'text-right' : 'text-left'} bg-transparent border-0 p-0 shadow-none`}
                                >
                                  <div className="flex items-center gap-1.5 text-xs font-bold truncate">
                                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/[0.05] text-slate-600 shrink-0">
                                      ${langShort(h.from)}→${langShort(h.to)}
                                    </span>
                                    <span dir=${h.from === 'ar' ? 'rtl' : 'ltr'} className="truncate">
                                      ${h.query}
                                    </span>
                                  </div>
                                  <div
                                    dir=${h.to === 'ar' ? 'rtl' : 'ltr'}
                                    className="text-xs text-slate-500 truncate mt-0.5"
                                  >
                                    ${h.translated}${h.translated2 ? ` • ${h.translated2}` : ''}
                                  </div>
                                </button>
                                ${hDe &&
                                html`
                                  <button
                                    type="button"
                                    onClick=${() => speakGerman(hDe)}
                                    style=${{ backgroundColor: THEME.lane, color: THEME.primary }}
                                    className="p-1.5 rounded-lg hover:opacity-90 shrink-0"
                                    title=${T('استماع')}
                                  >
                                    <${Volume2} className="w-3.5 h-3.5" />
                                  </button>
                                `}
                              </div>
                            `;
                          })}
                        </div>
                      </div>
                    `}
                  </div>
                </div>
              </div>
            `;
          })()}
        </div>
      </div>
    `;
  }

  function AppShell() {
    const [themeMode, setThemeMode] = useState(() => window.AppStorage.loadTheme());
    const [uiLang, setUiLang] = useState(() => (window.AppI18n ? window.AppI18n.getLang() : 'ar'));
    const [progress, setProgressState] = useState(() => window.AppStorage.loadProgress());
    const [dataset, setDataset] = useState(() => window.AppStorage.loadInitialData());
    const [mistakesMap, setMistakesMapState] = useState(() => window.AppStorage.loadMistakes());
    const [examHistory, setExamHistoryState] = useState(() => window.AppStorage.loadExamHistory());
    const [videos, setVideosState] = useState(() =>
      window.AppStorage.loadVideos ? window.AppStorage.loadVideos() : []
    );
    const activeTheme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

    useEffect(() => {
      document.documentElement.setAttribute('data-theme', themeMode);
      window.AppStorage.saveTheme(themeMode);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', themeMode === 'dark' ? '#0E1715' : '#3D8C80');
      }
    }, [themeMode]);

    const handleToggleTheme = () => {
      setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    const handleChangeLang = (nextLang) => {
      const applied = window.AppI18n ? window.AppI18n.setLang(nextLang) : nextLang;
      setUiLang(applied);
      const info = window.AppI18n ? window.AppI18n.getLangInfo(applied) : { label: applied };
      flashShellToast(T('تم تغيير اللغة إلى {l} ✓', { l: info.label }));
    };

    const setProgress = (updater) => {
      setProgressState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        window.AppStorage.saveProgress(next);
        return next;
      });
    };
    const [cloudPin, setCloudPin] = useState(() => {
      // Support optional 1-click setup via #pin=XXXX (immediately stripped from URL)
      try {
        const hash = String(window.location.hash || '');
        const match = hash.match(/pin=([^&]+)/i);
        if (match && match[1]) {
          const decoded = decodeURIComponent(match[1]).trim();
          window.AppStorage.saveCloudPin(decoded);
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
          return decoded;
        }
      } catch (e) {}
      return window.AppStorage.loadCloudPin();
    });
    const [cloudSaving, setCloudSaving] = useState(false);

    const [syncState, setSyncState] = useState(() => {
      const meta = window.AppStorage.loadSyncMeta();
      return {
        status: meta.lastSyncedAt ? 'synced' : 'idle',
        lastSyncedAt: meta.lastSyncedAt || null,
        autoSync: meta.autoSync !== false,
        error: null,
      };
    });
    const [shellToast, setShellToast] = useState(null);
    const [pendingAppUpdate, setPendingAppUpdate] = useState(() => Boolean(window.__PENDING_APP_UPDATE__));
    const lastSyncAttemptRef = useRef(0);

    useEffect(() => {
      const onUpdateReady = () => setPendingAppUpdate(true);
      window.addEventListener('app-update-available', onUpdateReady);
      return () => window.removeEventListener('app-update-available', onUpdateReady);
    }, []);
    const mistakesSaveTimerRef = useRef(null);
    const videosSaveTimerRef = useRef(null);
    const datasetRef = useRef(dataset);
    const mistakesRef = useRef(mistakesMap);
    const examsRef = useRef(examHistory);
    const videosRef = useRef(videos);
    const cloudPinRef = useRef(cloudPin);

    useEffect(() => { datasetRef.current = dataset; }, [dataset]);
    useEffect(() => { mistakesRef.current = mistakesMap; }, [mistakesMap]);
    useEffect(() => { examsRef.current = examHistory; }, [examHistory]);
    useEffect(() => { videosRef.current = videos; }, [videos]);
    useEffect(() => { cloudPinRef.current = cloudPin; }, [cloudPin]);

    const flashShellToast = (msg) => {
      setShellToast(msg);
      setTimeout(() => setShellToast(null), 3500);
    };

    const countVocabRows = (sheets) => {
      const vocabSheet = Array.isArray(sheets) ? sheets.find((s) => s.index_ === 1) : null;
      return vocabSheet && Array.isArray(vocabSheet.data) ? vocabSheet.data.length : 0;
    };

    const handleInvalidPinDetected = () => {
      window.AppStorage.saveCloudPin('');
      setCloudPin('');
      cloudPinRef.current = '';
      flashShellToast(T('الرمز السري تغيّر — أدخل الرمز الجديد لتفعيل الحفظ السحابي'));
    };

    const pushCloudMistakes = (nextMap) => {
      const pin = cloudPinRef.current;
      if (!pin || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      if (mistakesSaveTimerRef.current) clearTimeout(mistakesSaveTimerRef.current);
      mistakesSaveTimerRef.current = setTimeout(async () => {
        setCloudSaving(true);
        try {
          await window.SheetSync.postCloudAction('save_mistakes', { mistakes: nextMap }, pin);
        } catch (err) {
          if (err && String(err.message) === 'INVALID_PIN') {
            handleInvalidPinDetected();
          }
        } finally {
          setCloudSaving(false);
        }
      }, 500);
    };

    const pushCloudExams = async (nextHistory) => {
      const pin = cloudPinRef.current;
      if (!pin || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      setCloudSaving(true);
      try {
        await window.SheetSync.postCloudAction('save_exams', { examHistory: nextHistory }, pin);
      } catch (err) {
        if (err && String(err.message) === 'INVALID_PIN') {
          handleInvalidPinDetected();
        }
      } finally {
        setCloudSaving(false);
      }
    };

    const setMistakesMap = (updater) => {
      setMistakesMapState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        window.AppStorage.saveMistakes(next);
        pushCloudMistakes(next);
        return next;
      });
    };

    const pushCloudVideos = (nextList) => {
      const pin = cloudPinRef.current;
      if (!pin || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      if (videosSaveTimerRef.current) clearTimeout(videosSaveTimerRef.current);
      videosSaveTimerRef.current = setTimeout(async () => {
        setCloudSaving(true);
        try {
          await window.SheetSync.postCloudAction('save_videos', { videos: nextList }, pin);
        } catch (err) {
          if (err && String(err.message) === 'INVALID_PIN') {
            handleInvalidPinDetected();
          }
        } finally {
          setCloudSaving(false);
        }
      }, 500);
    };

    const setExamHistory = (updater) => {
      setExamHistoryState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        window.AppStorage.saveExamHistory(next);
        pushCloudExams(next);
        return next;
      });
    };

    const setVideos = (updater) => {
      setVideosState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (window.AppStorage.saveVideos) window.AppStorage.saveVideos(next);
        pushCloudVideos(next);
        return next;
      });
    };

    const syncFromSheet = async (silent = true) => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncState((prev) => ({
          ...prev,
          status: 'offline',
          error: silent ? null : T('أنت غير متصل بالإنترنت حالياً — يتم عرض آخر نسخة محفوظة.'),
        }));
        if (!silent) flashShellToast(T('لا يوجد اتصال بالإنترنت — يتم عرض النسخة المحفوظة'));
        return;
      }

      lastSyncAttemptRef.current = Date.now();
      setSyncState((prev) => ({ ...prev, status: 'syncing', error: null }));

      try {
        let freshSheets = null;
        let cloudMistakes = null;
        let cloudExams = null;
        let cloudVideos = null;

        try {
          const cloud = await window.SheetSync.fetchCloudState();
          freshSheets = cloud.sheets;
          cloudMistakes = cloud.mistakes || {};
          cloudExams = cloud.examHistory || [];
          if (Array.isArray(cloud.videos)) cloudVideos = cloud.videos;
        } catch (cloudErr) {
          // Fallback to GViz CSV read-only if Apps Script is temporarily unreachable
          freshSheets = await window.SheetSync.fetchLiveSheetData();
        }

        const localAdditions = window.AppStorage.loadLocalAdditions();
        const mergedSheets = window.SheetSync.mergeLocalAdditions(freshSheets, localAdditions);

        const prevCount = countVocabRows(datasetRef.current);
        const nextCount = countVocabRows(mergedSheets);
        const sheetsChanged = JSON.stringify(mergedSheets) !== JSON.stringify(datasetRef.current);

        if (sheetsChanged) {
          setDataset(mergedSheets);
          window.AppStorage.saveData(mergedSheets);
        }

        let needPushProgress = false;
        let finalMistakes = mistakesRef.current;
        let finalExams = examsRef.current;
        let finalVideos = videosRef.current;

        if (cloudMistakes !== null) {
          const mRes = window.SheetSync.mergeMistakes(cloudMistakes, mistakesRef.current);
          finalMistakes = mRes.merged;
          if (JSON.stringify(finalMistakes) !== JSON.stringify(mistakesRef.current)) {
            setMistakesMapState(finalMistakes);
            window.AppStorage.saveMistakes(finalMistakes);
          }
          if (mRes.localHadExtra) needPushProgress = true;
        }

        if (cloudExams !== null) {
          const eRes = window.SheetSync.mergeExamHistory(cloudExams, examsRef.current);
          finalExams = eRes.merged;
          if (JSON.stringify(finalExams) !== JSON.stringify(examsRef.current)) {
            setExamHistoryState(finalExams);
            window.AppStorage.saveExamHistory(finalExams);
          }
          if (eRes.localHadExtra) needPushProgress = true;
        }

        if (cloudVideos !== null && window.VideoStudio) {
          const vRes = window.VideoStudio.mergeVideos(cloudVideos, videosRef.current);
          finalVideos = vRes.merged;
          if (JSON.stringify(finalVideos) !== JSON.stringify(videosRef.current)) {
            setVideosState(finalVideos);
            if (window.AppStorage.saveVideos) window.AppStorage.saveVideos(finalVideos);
          }
          if (vRes.localHadExtra) needPushProgress = true;
        }

        // If local device had offline mistakes/exams/videos not yet in Google Sheet, push them now
        if (needPushProgress && cloudPinRef.current) {
          window.SheetSync.postCloudAction(
            'save_all_progress',
            { mistakes: finalMistakes, examHistory: finalExams, videos: finalVideos },
            cloudPinRef.current
          ).catch(() => {});
        }

        const nowIso = new Date().toISOString();
        setSyncState((prev) => {
          const next = { ...prev, status: 'synced', lastSyncedAt: nowIso, error: null };
          window.AppStorage.saveSyncMeta({ autoSync: next.autoSync, lastSyncedAt: nowIso });
          return next;
        });

        if (!silent) {
          flashShellToast(T('تمت المزامنة بنجاح مع Google Sheet ✓'));
        } else if (prevCount > 0 && nextCount > prevCount) {
          const diff = nextCount - prevCount;
          flashShellToast(T('تم تحديث البيانات تلقائياً من الشيت (+{n} صف جديد)', { n: diff }));
        }
      } catch (err) {
        const msg = err && err.message ? err.message : T('تعذر الاتصال بـ Google Sheet');
        setSyncState((prev) => ({ ...prev, status: 'error', error: msg }));
        if (!silent) flashShellToast(T('تعذر التحديث من Google Sheet'));
      }
    };

    const handleActivatePin = async (pinCandidate) => {
      try {
        await window.SheetSync.postCloudAction('ping', {}, pinCandidate);
        window.AppStorage.saveCloudPin(pinCandidate);
        setCloudPin(pinCandidate);
        cloudPinRef.current = pinCandidate;

        // Immediately merge with cloud & upload any existing local mistakes/exams
        setCloudSaving(true);
        try {
          const cloud = await window.SheetSync.fetchCloudState();
          const mRes = window.SheetSync.mergeMistakes(cloud.mistakes || {}, mistakesRef.current);
          const eRes = window.SheetSync.mergeExamHistory(cloud.examHistory || [], examsRef.current);
          const vRes = window.VideoStudio
            ? window.VideoStudio.mergeVideos(cloud.videos || [], videosRef.current)
            : { merged: videosRef.current };
          setMistakesMapState(mRes.merged);
          window.AppStorage.saveMistakes(mRes.merged);
          setExamHistoryState(eRes.merged);
          window.AppStorage.saveExamHistory(eRes.merged);
          setVideosState(vRes.merged);
          if (window.AppStorage.saveVideos) window.AppStorage.saveVideos(vRes.merged);

          await window.SheetSync.postCloudAction(
            'save_all_progress',
            { mistakes: mRes.merged, examHistory: eRes.merged, videos: vRes.merged },
            pinCandidate
          );
        } catch (e) {} finally {
          setCloudSaving(false);
        }
        return { ok: true };
      } catch (err) {
        const msg = err && String(err.message) === 'INVALID_PIN'
          ? T('الرمز السري غير صحيح — تأكد من الرقم وحاول مجدداً')
          : T('تعذر الاتصال بـ Google Sheet، تأكد من الإنترنت');
        return { ok: false, error: msg };
      }
    };

    const handleClearPin = () => {
      window.AppStorage.saveCloudPin('');
      setCloudPin('');
      cloudPinRef.current = '';
    };

    // Auto-sync on initial open, tab return (after 60s), and network reconnect
    useEffect(() => {
      if (!syncState.autoSync) return;

      syncFromSheet(true);

      const onVisibility = () => {
        if (document.visibilityState === 'visible' && Date.now() - lastSyncAttemptRef.current > 300000) {
          syncFromSheet(true);
        }
      };
      const onOnline = () => syncFromSheet(true);

      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('online', onOnline);
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('online', onOnline);
      };
    }, [syncState.autoSync]);

    const handleToggleAutoSync = (enabled) => {
      setSyncState((prev) => {
        window.AppStorage.saveSyncMeta({ autoSync: enabled, lastSyncedAt: prev.lastSyncedAt });
        return { ...prev, autoSync: enabled };
      });
    };

    const updateDataset = (updater) => {
      setDataset((prev) => {
        const next = updater(prev);
        window.AppStorage.saveData(next);
        return next;
      });
    };

    const updateItem = (rangeIndex, rowIndex, rowArr) => {
      updateDataset((prev) =>
        prev.map((sheet) => {
          if (sheet.index_ !== rangeIndex) return sheet;
          return {
            ...sheet,
            data: sheet.data.map((r) => (r.index_ === rowIndex ? { ...r, row: [...rowArr] } : r)),
          };
        })
      );
      if (rangeIndex === 1 && cloudPinRef.current) {
        setCloudSaving(true);
        window.SheetSync.postCloudAction('update_vocab', { rowIndex, row: rowArr }, cloudPinRef.current)
          .then(() => flashShellToast(T('تم حفظ التعديل في Google Sheet ✓')))
          .catch(() => {})
          .finally(() => setCloudSaving(false));
      }
    };

    const insertRowIntoVocabSheetData = (rows, rowArr, opts = {}, localOnly = false) => {
      const targetLesson = String((opts && opts.targetLesson) || '').trim();
      const createNewLesson = Boolean(opts && opts.createNewLesson);
      const list = Array.isArray(rows) ? [...rows] : [];

      if (targetLesson && createNewLesson) {
        const dividerArr = [targetLesson];
        list.push({ index_: list.length, row: dividerArr, ...(localOnly ? { _localOnly: true } : {}) });
        list.push({ index_: list.length, row: [...rowArr], ...(localOnly ? { _localOnly: true } : {}) });
        return list.map((r, i) => ({ ...r, index_: i }));
      }

      if (targetLesson) {
        let inLesson = false;
        let insertPos = -1;
        for (let i = 1; i < list.length; i++) {
          const row = Array.isArray(list[i].row) ? list[i].row : [];
          const c0 = String(row[0] ?? '').trim();
          const c1 = String(row[1] ?? '').trim();
          const nonEmpty = row.filter((x) => String(x ?? '').trim() !== '').length;
          const isDivider = Boolean(c0 && !c1 && nonEmpty === 1);
          if (!inLesson) {
            if (isDivider && c0 === targetLesson) {
              inLesson = true;
              insertPos = i + 1;
            }
          } else {
            if (isDivider) break;
            if (nonEmpty > 0) insertPos = i + 1;
          }
        }
        if (insertPos >= 1 && insertPos <= list.length) {
          list.splice(insertPos, 0, {
            index_: insertPos,
            row: [...rowArr],
            ...(localOnly ? { _localOnly: true } : {}),
          });
          return list.map((r, i) => ({ ...r, index_: i }));
        }
      }

      const maxIdx = list.reduce((m, r) => (r.index_ > m ? r.index_ : m), -1);
      list.push({ index_: maxIdx + 1, row: [...rowArr], ...(localOnly ? { _localOnly: true } : {}) });
      return list;
    };

    const insertItem = (rangeIndex, _afterIndex, rowArr, opts = {}) => {
      const targetLesson = String((opts && opts.targetLesson) || '').trim();
      const createNewLesson = Boolean(opts && opts.createNewLesson);

      if (rangeIndex === 1 && cloudPinRef.current) {
        updateDataset((prev) =>
          prev.map((sheet) => {
            if (sheet.index_ !== rangeIndex) return sheet;
            return {
              ...sheet,
              data: insertRowIntoVocabSheetData(sheet.data, rowArr, opts, false),
            };
          })
        );
        setCloudSaving(true);
        window.SheetSync.postCloudAction(
          'add_vocab',
          { row: rowArr, targetLesson, createNewLesson },
          cloudPinRef.current
        )
          .then(() => flashShellToast(T('تمت إضافة الكلمة في Google Sheet مباشرة ✓')))
          .catch(() => {
            const prevLocals = window.AppStorage.loadLocalAdditions();
            window.AppStorage.saveLocalAdditions([...prevLocals, [...rowArr]]);
          })
          .finally(() => setCloudSaving(false));
        return;
      }

      if (rangeIndex === 1) {
        const prevLocals = window.AppStorage.loadLocalAdditions();
        window.AppStorage.saveLocalAdditions([...prevLocals, [...rowArr]]);
      }
      updateDataset((prev) =>
        prev.map((sheet) => {
          if (sheet.index_ !== rangeIndex) return sheet;
          return {
            ...sheet,
            data: insertRowIntoVocabSheetData(sheet.data, rowArr, opts, true),
          };
        })
      );
    };

    const deleteItem = (rangeIndex, rowIndex) => {
      updateDataset((prev) =>
        prev.map((sheet) => {
          if (sheet.index_ !== rangeIndex) return sheet;
          return {
            ...sheet,
            data: sheet.data.filter((r) => r.index_ !== rowIndex),
          };
        })
      );
      if (rangeIndex === 1 && cloudPinRef.current) {
        setCloudSaving(true);
        window.SheetSync.postCloudAction('delete_vocab', { rowIndex }, cloudPinRef.current)
          .then(() => flashShellToast(T('تم حذف الصف من Google Sheet ✓')))
          .catch(() => {})
          .finally(() => setCloudSaving(false));
      }
    };

    const handleResetSnapshot = () => {
      const fresh = window.AppStorage.resetToSnapshot();
      setDataset(fresh);
    };

    const handleImportBackup = (newData) => {
      window.AppStorage.saveData(newData);
      setDataset(newData);
    };

    return html`
      <${React.Fragment}>
        ${shellToast &&
        html`
          <div
            style=${{ backgroundColor: activeTheme.primary, color: '#FFFFFF' }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2"
          >
            <${CheckCircle2} className="w-4 h-4 text-emerald-200" />
            <span>${shellToast}</span>
          </div>
        `}
        ${pendingAppUpdate &&
        html`
          <div
            style=${{ backgroundColor: activeTheme.fg, color: activeTheme.card }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl shadow-xl border border-black/10 flex items-center gap-3 text-xs sm:text-sm font-semibold max-w-[92vw]"
          >
            <span className="truncate">${T('يتوفر تحديث جديد للتطبيق')}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick=${() => window.location.reload()}
                style=${{ backgroundColor: activeTheme.primary, color: '#FFFFFF' }}
                className="px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                ${T('تحديث الآن')}
              </button>
              <button
                type="button"
                onClick=${() => setPendingAppUpdate(false)}
                className="px-2 py-1 rounded-xl text-xs opacity-75 hover:opacity-100 whitespace-nowrap"
              >
                ${T('لاحقاً')}
              </button>
            </div>
          </div>
        `}
        <${App}
          data=${dataset}
          updateItem=${updateItem}
          deleteItem=${deleteItem}
          insertItem=${insertItem}
          onResetSnapshot=${handleResetSnapshot}
          onImportBackup=${handleImportBackup}
          syncState=${syncState}
          onSyncNow=${syncFromSheet}
          onToggleAutoSync=${handleToggleAutoSync}
          mistakesMap=${mistakesMap}
          setMistakesMap=${setMistakesMap}
          examHistory=${examHistory}
          setExamHistory=${setExamHistory}
          cloudPin=${cloudPin}
          cloudSaving=${cloudSaving}
          onActivatePin=${handleActivatePin}
          onClearPin=${handleClearPin}
          themeMode=${themeMode}
          onToggleTheme=${handleToggleTheme}
          uiLang=${uiLang}
          onChangeLang=${handleChangeLang}
          progress=${progress}
          setProgress=${setProgress}
          videos=${videos}
          setVideos=${setVideos}
        />
      </${React.Fragment}>
    `;
  }

  const rootEl = document.getElementById('root');
  if (rootEl) {
    const root = window.ReactDOM.createRoot(rootEl);
    root.render(React.createElement(AppShell));
  }
})();
