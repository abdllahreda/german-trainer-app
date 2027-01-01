(function () {
  function getTodayKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftDateKey(dateObj, deltaDays) {
    const d = new Date(dateObj.getTime());
    d.setDate(d.getDate() + deltaDays);
    return getTodayKey(d);
  }

  function createEmptyProgress() {
    return {
      dailyLog: {},
      wordStats: {},
      bestStreak: 0,
    };
  }

  function computeCurrentStreak(dailyLog) {
    const log = dailyLog || {};
    const now = new Date();
    const todayKey = getTodayKey(now);
    const yesterdayKey = shiftDateKey(now, -1);

    // Streak stays alive if user practiced today OR yesterday
    let startOffset = 0;
    if (log[todayKey] && log[todayKey].answered > 0) {
      startOffset = 0;
    } else if (log[yesterdayKey] && log[yesterdayKey].answered > 0) {
      startOffset = -1;
    } else {
      return 0;
    }

    let streak = 0;
    for (let i = startOffset; i > startOffset - 365; i--) {
      const k = shiftDateKey(now, i);
      if (log[k] && log[k].answered > 0) {
        streak += 1;
      } else {
        break;
      }
    }
    return streak;
  }

  function recordAnswer(progress, itemKey, isCorrect) {
    const base = progress && typeof progress === 'object' ? progress : createEmptyProgress();
    const today = getTodayKey();

    const prevDay = (base.dailyLog && base.dailyLog[today]) || { answered: 0, correct: 0 };
    const nextDailyLog = {
      ...(base.dailyLog || {}),
      [today]: {
        answered: (prevDay.answered || 0) + 1,
        correct: (prevDay.correct || 0) + (isCorrect ? 1 : 0),
      },
    };

    const nextWordStats = { ...(base.wordStats || {}) };
    if (itemKey) {
      const prevW = nextWordStats[itemKey] || { attempts: 0, correct: 0, lastSeen: today };
      nextWordStats[itemKey] = {
        attempts: (prevW.attempts || 0) + 1,
        correct: (prevW.correct || 0) + (isCorrect ? 1 : 0),
        lastSeen: today,
      };
    }

    const curStreak = computeCurrentStreak(nextDailyLog);
    const nextBest = Math.max(base.bestStreak || 0, curStreak);

    return {
      dailyLog: nextDailyLog,
      wordStats: nextWordStats,
      bestStreak: nextBest,
    };
  }

  function getLast7Days(dailyLog) {
    const log = dailyLog || {};
    const now = new Date();
    const locale = window.AppI18n ? window.AppI18n.getLocale() : 'ar-EG';
    const todayLabel = window.AppI18n ? window.AppI18n.t('اليوم') : 'اليوم';
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const days = [];
    for (let i = -6; i <= 0; i++) {
      const d = new Date(now.getTime());
      d.setDate(d.getDate() + i);
      const key = getTodayKey(d);
      const entry = log[key] || { answered: 0, correct: 0 };
      days.push({
        key,
        label: i === 0 ? todayLabel : fmt.format(d),
        answered: entry.answered || 0,
        correct: entry.correct || 0,
        isToday: i === 0,
      });
    }
    return days;
  }

  window.ProgressTracker = {
    getTodayKey,
    createEmptyProgress,
    computeCurrentStreak,
    recordAnswer,
    getLast7Days,
  };
})();
