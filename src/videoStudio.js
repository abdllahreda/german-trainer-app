(function () {
  function parseTimestampToSeconds(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) return Math.max(0, parseInt(s, 10));

    // Handle YouTube style like 1h2m30s or 2m15s or 45s
    const ytMatch = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
    if (ytMatch && (ytMatch[1] || ytMatch[2] || ytMatch[3])) {
      const h = parseInt(ytMatch[1] || '0', 10);
      const m = parseInt(ytMatch[2] || '0', 10);
      const sec = parseInt(ytMatch[3] || '0', 10);
      return h * 3600 + m * 60 + sec;
    }

    // Handle HH:MM:SS or MM:SS
    const parts = s.split(':').map((p) => p.trim());
    if ((parts.length === 2 || parts.length === 3) && parts.every((p) => /^\d+$/.test(p))) {
      if (parts.length === 2) {
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      }
      return parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
    }
    return null;
  }

  function formatSecondsToTimestamp(totalSeconds) {
    const n = Number(totalSeconds);
    if (!Number.isFinite(n) || n < 0) return '';
    const sec = Math.floor(n % 60);
    const min = Math.floor((n / 60) % 60);
    const hr = Math.floor(n / 3600);
    const pad = (x) => String(x).padStart(2, '0');
    return hr > 0 ? `${hr}:${pad(min)}:${pad(sec)}` : `${pad(min)}:${pad(sec)}`;
  }

  function isValidVideoId(id) {
    return /^[A-Za-z0-9_-]{11}$/.test(String(id || ''));
  }

  function isValidPlaylistId(id) {
    return /^[A-Za-z0-9_-]{10,}$/.test(String(id || ''));
  }

  function parseYouTubeUrl(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return null;

    // Allow pasting a raw 11-char video ID or playlist ID directly
    if (isValidVideoId(trimmed)) {
      return {
        kind: 'video',
        videoId: trimmed,
        playlistId: null,
        startSeconds: 0,
        canonicalUrl: `https://www.youtube.com/watch?v=${trimmed}`,
        thumbnail: `https://i.ytimg.com/vi/${trimmed}/hqdefault.jpg`,
      };
    }

    let urlStr = trimmed;
    if (!/^https?:\/\//i.test(urlStr)) {
      urlStr = 'https://' + urlStr;
    }

    let u;
    try {
      u = new URL(urlStr);
    } catch (e) {
      return null;
    }

    const host = u.hostname.replace(/^www\./i, '').replace(/^m\./i, '').toLowerCase();
    const isYtHost =
      host === 'youtube.com' ||
      host === 'youtu.be' ||
      host === 'youtube-nocookie.com' ||
      host === 'music.youtube.com';
    if (!isYtHost) return null;

    let videoId = null;
    let playlistId = u.searchParams.get('list') || null;
    if (playlistId && !isValidPlaylistId(playlistId)) playlistId = null;

    const pathParts = u.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be') {
      if (pathParts[0] && isValidVideoId(pathParts[0])) {
        videoId = pathParts[0];
      }
    } else {
      const vParam = u.searchParams.get('v');
      if (vParam && isValidVideoId(vParam)) {
        videoId = vParam;
      } else if (
        (pathParts[0] === 'shorts' ||
          pathParts[0] === 'embed' ||
          pathParts[0] === 'live' ||
          pathParts[0] === 'v') &&
        pathParts[1] &&
        isValidVideoId(pathParts[1])
      ) {
        videoId = pathParts[1];
      }
    }

    if (!videoId && !playlistId) return null;

    const tParam = u.searchParams.get('t') || u.searchParams.get('start') || '';
    const parsedStart = parseTimestampToSeconds(tParam);
    const startSeconds = parsedStart && parsedStart > 0 ? parsedStart : 0;

    const kind = playlistId && (!videoId || pathParts[0] === 'playlist') ? 'playlist' : playlistId ? 'playlist_video' : 'video';
    const canonicalUrl =
      kind === 'playlist'
        ? `https://www.youtube.com/playlist?list=${playlistId}`
        : playlistId
        ? `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`
        : `https://www.youtube.com/watch?v=${videoId}`;

    return {
      kind: playlistId ? 'playlist' : 'video',
      videoId: videoId || null,
      playlistId: playlistId || null,
      startSeconds,
      canonicalUrl,
      thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
    };
  }

  async function fetchMetadata(parsed) {
    if (!parsed || !parsed.canonicalUrl) return null;
    const lookupUrl =
      parsed.videoId
        ? `https://www.youtube.com/watch?v=${parsed.videoId}`
        : parsed.canonicalUrl;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
    try {
      const res = await fetch(
        `https://noembed.com/embed?url=${encodeURIComponent(lookupUrl)}`,
        {
          method: 'GET',
          cache: 'no-store',
          signal: controller ? controller.signal : undefined,
        }
      );
      if (!res.ok) return null;
      const json = await res.json();
      if (!json || json.error) return null;
      return {
        title: String(json.title || '').trim(),
        channel: String(json.author_name || '').trim(),
        thumbnail: String(json.thumbnail_url || parsed.thumbnail || '').trim(),
      };
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function buildEmbedUrl(item, opts = {}) {
    if (!item) return '';
    const host = 'https://www.youtube.com';
    const params = new URLSearchParams();
    params.set('rel', '0');
    params.set('modestbranding', '1');
    params.set('hl', 'de');
    params.set('cc_lang_pref', 'de');
    params.set('enablejsapi', '1');
    if (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol)) {
      params.set('origin', window.location.origin);
    }

    const start = Number(opts.startSeconds || 0);
    if (start > 0) params.set('start', String(Math.floor(start)));
    if (opts.autoplay) params.set('autoplay', '1');

    if (item.playlistId && !item.videoId) {
      params.set('list', item.playlistId);
      return `${host}/embed/videoseries?${params.toString()}`;
    }
    if (item.videoId && item.playlistId && !opts.singleVideoOnly) {
      params.set('list', item.playlistId);
      return `${host}/embed/${encodeURIComponent(item.videoId)}?${params.toString()}`;
    }
    if (item.videoId) {
      return `${host}/embed/${encodeURIComponent(item.videoId)}?${params.toString()}`;
    }
    return '';
  }

  function seekIframePlayer(iframeEl, seconds) {
    if (!iframeEl || !iframeEl.contentWindow) return false;
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    try {
      iframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'seekTo', args: [sec, true] }),
        '*'
      );
      iframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
        '*'
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  function parseChaptersFromText(rawText) {
    const lines = String(rawText || '').split(/\r?\n/);
    const bySec = new Map();
    const rx = /(?:^|[\s(\[])(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[\s)\]]|$)/;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      const m = line.match(rx);
      if (!m) continue;
      const h = m[1] ? parseInt(m[1], 10) : 0;
      const min = parseInt(m[2], 10);
      const sec = parseInt(m[3], 10);
      if (min >= 60 || sec >= 60) continue;
      const totalSec = h * 3600 + min * 60 + sec;
      const title = line
        .replace(m[0], ' ')
        .replace(/^[\s\-–—|:•·.)\]]+/, '')
        .replace(/[\s\-–—|:•·(\[]+$/, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!title) continue;
      if (!bySec.has(totalSec)) {
        bySec.set(totalSec, {
          time: formatSecondsToTimestamp(totalSec),
          seconds: totalSec,
          title,
        });
      }
    }

    return Array.from(bySec.values()).sort((a, b) => a.seconds - b.seconds);
  }

  async function fetchChaptersViaAppsScript(videoId) {
    if (!videoId) return { ok: false, chapters: [], supported: false };
    const cfg = window.SheetSync && window.SheetSync.DEFAULT_SHEET_CONFIG;
    const baseUrl = cfg && cfg.appsScriptUrl;
    if (!baseUrl) return { ok: false, chapters: [], supported: false };

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
    try {
      const url = `${baseUrl}?action=yt_chapters&v=${encodeURIComponent(videoId)}&_t=${Date.now()}`;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) return { ok: false, chapters: [], supported: false, needsPermission: false };
      const json = await res.json();
      const errText = String((json && json.error) || '');
      if (
        errText.includes('UrlFetchApp') ||
        errText.includes('external_request') ||
        errText.includes('إذن')
      ) {
        return { ok: false, chapters: [], supported: true, needsPermission: true, error: errText };
      }
      // If Apps Script is older version (returns sheets instead of chapters), mark unsupported
      if (!json || !json.ok || !Array.isArray(json.chapters)) {
        return { ok: false, chapters: [], supported: false, needsPermission: false };
      }
      return { ok: true, chapters: json.chapters, supported: true, needsPermission: false };
    } catch (e) {
      return { ok: false, chapters: [], supported: false, needsPermission: false };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function mergeVideos(cloudList, localList) {
    const byId = new Map();
    let localHadExtra = false;

    const getStamp = (v) => {
      if (!v) return 0;
      return Date.parse(v.updatedAt || v.lastWatchedAt || v.addedAt || '') || 0;
    };

    for (const v of Array.isArray(cloudList) ? cloudList : []) {
      if (v && v.id) byId.set(String(v.id), v);
    }
    for (const v of Array.isArray(localList) ? localList : []) {
      if (!v || !v.id) continue;
      const existing = byId.get(String(v.id));
      if (!existing) {
        byId.set(String(v.id), v);
        localHadExtra = true;
      } else if (getStamp(v) > getStamp(existing)) {
        byId.set(String(v.id), {
          ...existing,
          ...v,
          linkedLessons:
            Array.isArray(v.linkedLessons) && v.linkedLessons.length > 0
              ? v.linkedLessons
              : existing.linkedLessons || [],
          chapters:
            Array.isArray(v.chapters) && v.chapters.length > 0
              ? v.chapters
              : existing.chapters || [],
        });
        localHadExtra = true;
      } else {
        const mergedLinked =
          Array.isArray(existing.linkedLessons) && existing.linkedLessons.length > 0
            ? existing.linkedLessons
            : v.linkedLessons || [];
        const mergedChapters =
          Array.isArray(existing.chapters) && existing.chapters.length > 0
            ? existing.chapters
            : v.chapters || [];
        if (
          mergedLinked.length > (existing.linkedLessons || []).length ||
          mergedChapters.length > (existing.chapters || []).length
        ) {
          byId.set(String(v.id), {
            ...existing,
            linkedLessons: mergedLinked,
            chapters: mergedChapters,
          });
          localHadExtra = true;
        }
      }
    }

    const merged = Array.from(byId.values()).sort(
      (a, b) => (Date.parse(b.addedAt || '') || 0) - (Date.parse(a.addedAt || '') || 0)
    );
    return { merged, localHadExtra };
  }

  function normalizeDigits(str) {
    return String(str || '').replace(/[\u0660-\u0669]/g, (d) =>
      String(d.charCodeAt(0) - 0x0660)
    );
  }

  function parseLessonTimePoint(token) {
    const t = normalizeDigits(token).trim();
    if (!t) return null;
    const parts = t.split(':').map((p) => p.trim());
    if (!parts.every((p) => /^\d+$/.test(p))) return null;
    if (parts.length === 1) {
      // Bare integer in lesson divider like (0-17) or (59-1:07) = minutes
      return parseInt(parts[0], 10) * 60;
    }
    if (parts.length === 2) {
      // H:MM in long-video lesson dividers like (59-1:07), (1:14-1:23)
      const first = parseInt(parts[0], 10);
      const second = parseInt(parts[1], 10);
      if (second >= 60) return null;
      return first * 3600 + second * 60;
    }
    if (parts.length === 3) {
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const s = parseInt(parts[2], 10);
      if (m >= 60 || s >= 60) return null;
      return h * 3600 + m * 60 + s;
    }
    return null;
  }

  function parseLessonMeta(rawName) {
    const raw = String(rawName || '').trim();
    if (!raw) {
      return {
        raw: '',
        cleanName: '',
        hasTimeRange: false,
        startSeconds: null,
        endSeconds: null,
        startLabel: '',
        endLabel: '',
        rangeLabel: '',
      };
    }

    const norm = normalizeDigits(raw);
    // Match trailing time range in parentheses like "(0-17)", "(59-1:07)", "(1:14-1:23)", "(1:05:30 - 1:20:00)"
    const m = norm.match(
      /\s*\(\s*(\d{1,3}(?::\d{1,2}){0,2})\s*[-–—~إلى]+\s*(\d{1,3}(?::\d{1,2}){0,2})\s*\)\s*$/
    );
    if (!m) {
      return {
        raw,
        cleanName: raw,
        hasTimeRange: false,
        startSeconds: null,
        endSeconds: null,
        startLabel: '',
        endLabel: '',
        rangeLabel: '',
      };
    }

    const startSeconds = parseLessonTimePoint(m[1]);
    const endSeconds = parseLessonTimePoint(m[2]);
    // Strip the matching suffix from original string
    const cleanName = raw
      .replace(
        /\s*\(\s*[\d\u0660-\u0669]{1,3}(?::[\d\u0660-\u0669]{1,2}){0,2}\s*[-–—~إلى]+\s*[\d\u0660-\u0669]{1,3}(?::[\d\u0660-\u0669]{1,2}){0,2}\s*\)\s*$/,
        ''
      )
      .trim() || raw;

    const startLabel = startSeconds !== null ? formatSecondsToTimestamp(startSeconds) : '';
    const endLabel = endSeconds !== null ? formatSecondsToTimestamp(endSeconds) : '';
    return {
      raw,
      cleanName,
      hasTimeRange: startSeconds !== null,
      startSeconds,
      endSeconds,
      startLabel,
      endLabel,
      rangeLabel: startLabel && endLabel ? `${startLabel} – ${endLabel}` : startLabel,
    };
  }

  function cleanLessonName(rawName) {
    return parseLessonMeta(rawName).cleanName;
  }

  function getVideoLinkedLessons(video) {
    if (!video) return [];
    if (Array.isArray(video.linkedLessons)) {
      return video.linkedLessons.filter(Boolean);
    }
    if (video.lesson && video.lesson !== 'عام') {
      return [video.lesson];
    }
    return [];
  }

  window.VideoStudio = {
    parseYouTubeUrl,
    fetchMetadata,
    buildEmbedUrl,
    seekIframePlayer,
    parseChaptersFromText,
    fetchChaptersViaAppsScript,
    parseTimestampToSeconds,
    formatSecondsToTimestamp,
    parseLessonMeta,
    cleanLessonName,
    getVideoLinkedLessons,
    mergeVideos,
  };
})();
