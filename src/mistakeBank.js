(function () {
  const MASTERY_STREAK_REQUIRED = 2;

  const QUESTION_TYPE_LABELS = {
    meaning: 'اختيار المعنى',
    article: 'أداة التعريف',
    sentence: 'تكوين الجمل',
    truefalse: 'صح وخطأ',
    missing: 'أكمل الجملة',
    listening: 'استماع وفهم',
    writing: 'كتابة وإملاء',
    conjugation: 'تصريف الأفعال',
    manual: 'مضافة يدوياً',
  };

  /**
   * Stable cross-sync identifier for a vocab/sentence item
   * (Survives Google Sheet row insertions/re-ordering)
   */
  function getItemKey(item) {
    if (!item) return '';
    const german = String(item.german || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
    const art = String(item.articleKey || '').trim().toLowerCase();
    return `${german}|${art}`;
  }

  function recordWrong(mistakesMap, item, questionType) {
    const key = getItemKey(item);
    if (!key) return { nextMap: mistakesMap, record: null };

    const prev = mistakesMap[key];
    const prevTypes = Array.isArray(prev?.wrongTypes) ? prev.wrongTypes : [];
    const nextTypes =
      questionType && !prevTypes.includes(questionType)
        ? [questionType, ...prevTypes]
        : prevTypes;

    const nextRecord = {
      key,
      german: item.german || prev?.german || '',
      articleKey: item.articleKey || prev?.articleKey || null,
      articleRaw: item.articleRaw || prev?.articleRaw || '',
      arabic: item.arabic || prev?.arabic || '',
      ipa: item.ipa || prev?.ipa || '',
      lesson: item.lesson || prev?.lesson || 'عام',
      category: item.category || prev?.category || 'عام',
      notes: item.notes || prev?.notes || '',
      wrongCount: (prev?.wrongCount || 0) + 1,
      correctStreak: 0,
      mastered: false,
      lastWrongType: questionType || prev?.lastWrongType || 'meaning',
      wrongTypes: nextTypes,
      lastWrongAt: new Date().toISOString(),
      lastCorrectAt: prev?.lastCorrectAt || null,
    };

    return {
      nextMap: { ...mistakesMap, [key]: nextRecord },
      record: nextRecord,
    };
  }

  function recordCorrect(mistakesMap, item) {
    const key = getItemKey(item);
    const prev = key ? mistakesMap[key] : null;
    if (!prev || prev.mastered) {
      return { nextMap: mistakesMap, updated: false, justMastered: false, record: prev || null };
    }

    const nextStreak = (prev.correctStreak || 0) + 1;
    const justMastered = nextStreak >= MASTERY_STREAK_REQUIRED;
    const nextRecord = {
      ...prev,
      correctStreak: nextStreak,
      mastered: justMastered,
      lastCorrectAt: new Date().toISOString(),
    };

    return {
      nextMap: { ...mistakesMap, [key]: nextRecord },
      updated: true,
      justMastered,
      record: nextRecord,
    };
  }

  function addManualMistake(mistakesMap, item) {
    const key = getItemKey(item);
    if (!key) return { nextMap: mistakesMap, added: false };
    const existing = mistakesMap[key];
    if (existing && !existing.mastered) {
      return { nextMap: mistakesMap, added: false };
    }

    const prevTypes = Array.isArray(existing?.wrongTypes) ? existing.wrongTypes : [];
    const nextTypes = prevTypes.includes('manual') ? prevTypes : ['manual', ...prevTypes];

    const nextRecord = {
      key,
      german: item.german || '',
      articleKey: item.articleKey || null,
      articleRaw: item.articleRaw || '',
      arabic: item.arabic || '',
      ipa: item.ipa || '',
      lesson: item.lesson || 'عام',
      category: item.category || 'عام',
      notes: item.notes || '',
      wrongCount: existing ? Math.max(1, existing.wrongCount) : 1,
      correctStreak: 0,
      mastered: false,
      lastWrongType: 'manual',
      wrongTypes: nextTypes,
      lastWrongAt: new Date().toISOString(),
      lastCorrectAt: existing?.lastCorrectAt || null,
    };

    return {
      nextMap: { ...mistakesMap, [key]: nextRecord },
      added: true,
    };
  }

  function markMastered(mistakesMap, key) {
    const prev = mistakesMap[key];
    if (!prev) return mistakesMap;
    return {
      ...mistakesMap,
      [key]: {
        ...prev,
        correctStreak: MASTERY_STREAK_REQUIRED,
        mastered: true,
        lastCorrectAt: new Date().toISOString(),
      },
    };
  }

  function reopenMistake(mistakesMap, key) {
    const prev = mistakesMap[key];
    if (!prev) return mistakesMap;
    return {
      ...mistakesMap,
      [key]: {
        ...prev,
        correctStreak: 0,
        mastered: false,
        lastWrongAt: new Date().toISOString(),
      },
    };
  }

  function removeMistake(mistakesMap, key) {
    if (!mistakesMap[key]) return mistakesMap;
    const next = { ...mistakesMap };
    delete next[key];
    return next;
  }

  function clearMastered(mistakesMap) {
    const next = {};
    for (const [k, rec] of Object.entries(mistakesMap)) {
      if (rec && !rec.mastered) next[k] = rec;
    }
    return next;
  }

  window.MistakeBank = {
    MASTERY_STREAK_REQUIRED,
    QUESTION_TYPE_LABELS,
    getItemKey,
    recordWrong,
    recordCorrect,
    addManualMistake,
    markMastered,
    reopenMistake,
    removeMistake,
    clearMastered,
  };
})();
