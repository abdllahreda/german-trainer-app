(function () {
  const DATA_KEY = 'german_trainer_sheet_data_v1';
  const HISTORY_KEY = 'german_trainer_exam_history_v1';
  const MISTAKES_KEY = 'german_trainer_mistakes_v1';
  const LOCAL_ADDITIONS_KEY = 'german_trainer_local_additions_v1';
  const SYNC_META_KEY = 'german_trainer_sync_meta_v1';
  const CLOUD_PIN_KEY = 'german_trainer_cloud_pin_v1';
  const THEME_KEY = 'german_trainer_theme_v1';
  const PROGRESS_KEY = 'german_trainer_progress_v1';
  const VIDEOS_KEY = 'german_trainer_videos_v1';

  function cloneData(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function loadInitialData() {
    try {
      const saved = localStorage.getItem(DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // Fall back to bundled snapshot
    }
    return cloneData(window.__INITIAL_SHEET_DATA__ || []);
  }

  function saveData(dataset) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(dataset));
    } catch (e) {
      // Ignore quota errors
    }
  }

  function loadLocalAdditions() {
    try {
      const saved = localStorage.getItem(LOCAL_ADDITIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  }

  function saveLocalAdditions(rows) {
    try {
      localStorage.setItem(LOCAL_ADDITIONS_KEY, JSON.stringify(rows || []));
    } catch (e) {}
  }

  function loadSyncMeta() {
    try {
      const saved = localStorage.getItem(SYNC_META_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { autoSync: true, lastSyncedAt: null };
  }

  function saveSyncMeta(meta) {
    try {
      localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
    } catch (e) {}
  }

  function resetToSnapshot() {
    const fresh = cloneData(window.__INITIAL_SHEET_DATA__ || []);
    try {
      localStorage.removeItem(DATA_KEY);
      localStorage.removeItem(LOCAL_ADDITIONS_KEY);
    } catch (e) {}
    return fresh;
  }

  function loadExamHistory() {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  }

  function saveExamHistory(history) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {}
  }

  function loadMistakes() {
    try {
      const saved = localStorage.getItem(MISTAKES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return {};
  }

  function saveMistakes(mistakesMap) {
    try {
      localStorage.setItem(MISTAKES_KEY, JSON.stringify(mistakesMap || {}));
    } catch (e) {}
  }

  function loadCloudPin() {
    try {
      return localStorage.getItem(CLOUD_PIN_KEY) || '';
    } catch (e) {}
    return '';
  }

  function saveCloudPin(pin) {
    try {
      if (pin) localStorage.setItem(CLOUD_PIN_KEY, String(pin).trim());
      else localStorage.removeItem(CLOUD_PIN_KEY);
    } catch (e) {}
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return 'light';
  }

  function saveTheme(mode) {
    try {
      localStorage.setItem(THEME_KEY, mode === 'dark' ? 'dark' : 'light');
    } catch (e) {}
  }

  function loadProgress() {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return window.ProgressTracker
      ? window.ProgressTracker.createEmptyProgress()
      : { dailyLog: {}, wordStats: {}, bestStreak: 0 };
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress || {}));
    } catch (e) {}
  }

  function loadVideos() {
    try {
      const saved = localStorage.getItem(VIDEOS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  }

  function saveVideos(list) {
    try {
      localStorage.setItem(VIDEOS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch (e) {}
  }

  function exportBackupJson(dataset, examHistory, mistakesMap, progress, videos) {
    const payload = {
      app: 'german-trainer-app',
      exportedAt: new Date().toISOString(),
      data: dataset,
      examHistory: examHistory || [],
      mistakes: mistakesMap || {},
      progress: progress || null,
      videos: Array.isArray(videos) ? videos : [],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `german-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  window.AppStorage = {
    loadInitialData,
    saveData,
    loadLocalAdditions,
    saveLocalAdditions,
    loadSyncMeta,
    saveSyncMeta,
    resetToSnapshot,
    loadExamHistory,
    saveExamHistory,
    loadMistakes,
    saveMistakes,
    loadCloudPin,
    saveCloudPin,
    loadTheme,
    saveTheme,
    loadProgress,
    saveProgress,
    loadVideos,
    saveVideos,
    exportBackupJson,
  };
})();
