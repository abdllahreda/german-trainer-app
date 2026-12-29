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

  const PLATFORM_META = {
    youtube: {
      id: 'youtube',
      label: 'يوتيوب',
      openLabel: 'فتح في يوتيوب',
      bg: '#FEE2E2',
      fg: '#B91C1C',
      darkBg: '#451618',
      darkFg: '#FCA5A5',
    },
    instagram: {
      id: 'instagram',
      label: 'إنستجرام',
      openLabel: 'فتح في إنستجرام',
      bg: '#FCE7F3',
      fg: '#BE185D',
      darkBg: '#461530',
      darkFg: '#F9A8D4',
    },
    facebook: {
      id: 'facebook',
      label: 'فيسبوك',
      openLabel: 'فتح في فيسبوك',
      bg: '#DBEAFE',
      fg: '#1D4ED8',
      darkBg: '#17294B',
      darkFg: '#93C5FD',
    },
    tiktok: {
      id: 'tiktok',
      label: 'تيك توك',
      openLabel: 'فتح في تيك توك',
      bg: '#E5E7EB',
      fg: '#111827',
      darkBg: '#262B32',
      darkFg: '#E5E7EB',
    },
    link: {
      id: 'link',
      label: 'رابط تعليمي',
      openLabel: 'فتح الرابط',
      bg: '#CCFBF1',
      fg: '#0F766E',
      darkBg: '#133A36',
      darkFg: '#5EEAD4',
    },
  };

  function parseYouTubeUrl(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return null;

    // Allow pasting a raw 11-char video ID directly
    if (isValidVideoId(trimmed)) {
      return {
        platform: 'youtube',
        kind: 'video',
        videoId: trimmed,
        playlistId: null,
        isVertical: false,
        embeddable: true,
        startSeconds: 0,
        canonicalUrl: `https://www.youtube.com/watch?v=${trimmed}`,
        thumbnail: `https://i.ytimg.com/vi/${trimmed}/hqdefault.jpg`,
        defaultTitle: `فيديو يوتيوب (${trimmed})`,
        channel: 'YouTube',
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
    const isShort = pathParts[0] === 'shorts';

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

    const isPurePlaylist = Boolean(playlistId && (!videoId || pathParts[0] === 'playlist'));
    const kind = playlistId ? 'playlist' : isShort ? 'youtube_short' : 'video';
    const canonicalUrl = isPurePlaylist
      ? `https://www.youtube.com/playlist?list=${playlistId}`
      : playlistId
      ? `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`
      : isShort
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`;

    return {
      platform: 'youtube',
      kind,
      videoId: videoId || null,
      playlistId: playlistId || null,
      isVertical: isShort && !playlistId,
      embeddable: true,
      startSeconds,
      canonicalUrl,
      thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
      defaultTitle:
        kind === 'playlist' && !videoId
          ? 'قائمة تشغيل يوتيوب (Playlist)'
          : isShort
          ? `YouTube Short (${videoId})`
          : `فيديو يوتيوب (${videoId})`,
      channel: 'YouTube',
    };
  }

  function parseMediaUrl(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return null;

    // 1. YouTube (videos, Shorts, playlists, raw IDs)
    const yt = parseYouTubeUrl(trimmed);
    if (yt) return yt;

    let urlStr = trimmed;
    if (!/^https?:\/\//i.test(urlStr)) {
      if (!/[a-z0-9-]+\.[a-z]{2,}/i.test(urlStr) || /\s/.test(urlStr)) return null;
      urlStr = 'https://' + urlStr;
    }

    let u;
    try {
      u = new URL(urlStr);
    } catch (e) {
      return null;
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname || !u.hostname.includes('.')) return null;

    const host = u.hostname.replace(/^(www|m|web|mobile)\./i, '').toLowerCase();
    const pathParts = u.pathname.split('/').filter(Boolean);

    // 2. Instagram (Reels, Posts, IGTV, Share links)
    if (host === 'instagram.com' || host === 'instagr.am') {
      let shortcode = null;
      let igType = 'reel';
      for (let i = 0; i < pathParts.length; i++) {
        const seg = pathParts[i].toLowerCase();
        if ((seg === 'reel' || seg === 'reels' || seg === 'p' || seg === 'tv') && pathParts[i + 1]) {
          const cand = pathParts[i + 1];
          if (/^[A-Za-z0-9_-]{5,}$/.test(cand) && cand.toLowerCase() !== 'reel') {
            shortcode = cand;
            igType = seg === 'p' ? 'p' : 'reel';
            break;
          }
        }
      }
      const isReel = igType === 'reel' || u.pathname.toLowerCase().includes('/reel');
      const canonicalUrl = shortcode
        ? `https://www.instagram.com/${igType}/${shortcode}/`
        : `${u.origin}${u.pathname}`;
      const handleMatch =
        pathParts[0] &&
        !['reel', 'reels', 'p', 'tv', 'share', 'stories', 'explore'].includes(pathParts[0].toLowerCase())
          ? `@${pathParts[0]}`
          : 'Instagram';
      return {
        platform: 'instagram',
        kind: isReel ? 'instagram_reel' : 'instagram_post',
        videoId: shortcode,
        playlistId: null,
        isVertical: isReel,
        embeddable: Boolean(shortcode),
        startSeconds: 0,
        canonicalUrl,
        thumbnail: '',
        defaultTitle: isReel
          ? `Instagram Reel${handleMatch !== 'Instagram' ? ` (${handleMatch})` : ''}`
          : `منشور إنستجرام${handleMatch !== 'Instagram' ? ` (${handleMatch})` : ''}`,
        channel: handleMatch,
      };
    }

    // 3. Facebook (Reels, Videos, fb.watch)
    if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') {
      const lowerPath = u.pathname.toLowerCase();
      const isReel = lowerPath.includes('/reel/') || lowerPath.includes('/share/r/');
      const isVideo =
        isReel ||
        host === 'fb.watch' ||
        lowerPath.includes('/videos/') ||
        lowerPath.includes('/watch') ||
        lowerPath.includes('/share/v/') ||
        Boolean(u.searchParams.get('v'));
      const vidMatch =
        u.searchParams.get('v') ||
        (lowerPath.match(/\/(?:reel|videos)\/([0-9A-Za-z_-]+)/) || [])[1] ||
        null;
      return {
        platform: 'facebook',
        kind: isReel ? 'facebook_reel' : isVideo ? 'facebook_video' : 'facebook_post',
        videoId: vidMatch,
        playlistId: null,
        isVertical: isReel,
        embeddable: isVideo,
        startSeconds: 0,
        canonicalUrl: u.toString(),
        thumbnail: '',
        defaultTitle: isReel ? 'Facebook Reel تعليمي' : isVideo ? 'فيديو فيسبوك تعليمي' : 'منشور فيسبوك',
        channel: 'Facebook',
      };
    }

    // 4. TikTok
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
      const vidMatch = (u.pathname.match(/\/video\/(\d+)/) || [])[1] || null;
      const authorMatch = (u.pathname.match(/\/(@[^/]+)/) || [])[1] || 'TikTok';
      return {
        platform: 'tiktok',
        kind: 'tiktok',
        videoId: vidMatch,
        playlistId: null,
        isVertical: true,
        embeddable: Boolean(vidMatch),
        startSeconds: 0,
        canonicalUrl: u.toString(),
        thumbnail: '',
        defaultTitle: `فيديو تيك توك${authorMatch !== 'TikTok' ? ` (${authorMatch})` : ''}`,
        channel: authorMatch,
      };
    }

    // 5. Any other educational web link (articles, DW, Goethe, podcasts, Drive, etc.)
    const readablePath = decodeURIComponent(u.pathname || '')
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .pop();
    const prettySlug =
      readablePath && readablePath.length >= 3 && readablePath.length <= 60
        ? readablePath.replace(/[-_]+/g, ' ').replace(/\.[a-z0-9]+$/i, '').trim()
        : '';
    return {
      platform: 'link',
      kind: 'link',
      videoId: null,
      playlistId: null,
      isVertical: false,
      embeddable: false,
      startSeconds: 0,
      canonicalUrl: u.toString(),
      thumbnail: '',
      defaultTitle: prettySlug ? `${prettySlug} — ${host}` : host,
      channel: host,
    };
  }

  function getMediaInfo(item) {
    if (!item) {
      return { platform: 'link', isVertical: false, embeddable: false, meta: PLATFORM_META.link };
    }
    const kind = String(item.kind || '').toLowerCase();
    const url = String(item.url || '').toLowerCase();

    let platform = 'youtube';
    if (kind.startsWith('instagram') || url.includes('instagram.com') || url.includes('instagr.am')) {
      platform = 'instagram';
    } else if (kind.startsWith('facebook') || url.includes('facebook.com') || url.includes('fb.watch')) {
      platform = 'facebook';
    } else if (kind === 'tiktok' || url.includes('tiktok.com')) {
      platform = 'tiktok';
    } else if (kind === 'link') {
      platform = 'link';
    } else if (
      kind === 'video' ||
      kind === 'playlist' ||
      kind === 'youtube_short' ||
      url.includes('youtube.com') ||
      url.includes('youtu.be')
    ) {
      platform = 'youtube';
    } else {
      platform = 'link';
    }

    const isVertical =
      kind === 'instagram_reel' ||
      kind === 'facebook_reel' ||
      kind === 'youtube_short' ||
      kind === 'tiktok' ||
      (platform === 'youtube' && url.includes('/shorts/')) ||
      (platform === 'instagram' && url.includes('/reel')) ||
      (platform === 'facebook' && url.includes('/reel'));

    let embeddable = false;
    if (platform === 'youtube') embeddable = Boolean(item.videoId || item.playlistId);
    else if (platform === 'instagram') embeddable = Boolean(item.videoId);
    else if (platform === 'facebook') embeddable = kind !== 'facebook_post';
    else if (platform === 'tiktok') embeddable = Boolean(item.videoId);

    return {
      platform,
      isVertical,
      embeddable,
      meta: PLATFORM_META[platform] || PLATFORM_META.link,
    };
  }

  async function fetchMetadata(parsed) {
    if (!parsed || !parsed.canonicalUrl) return null;
    if (parsed.platform && parsed.platform !== 'youtube' && parsed.platform !== 'tiktok') {
      // Instagram/Facebook/generic links rarely allow CORS oEmbed; skip slow failed fetches
      return {
        title: parsed.defaultTitle || '',
        channel: parsed.channel || '',
        thumbnail: parsed.thumbnail || '',
      };
    }

    const lookupUrl =
      parsed.platform === 'youtube' && parsed.videoId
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
        channel: String(json.author_name || parsed.channel || '').trim(),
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
    const info = getMediaInfo(item);

    if (info.platform === 'instagram') {
      if (!item.videoId) return '';
      const seg = item.kind === 'instagram_post' ? 'p' : 'reel';
      return `https://www.instagram.com/${seg}/${encodeURIComponent(item.videoId)}/embed/`;
    }

    if (info.platform === 'facebook') {
      if (!info.embeddable || !item.url) return '';
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        item.url
      )}&show_text=false&t=0`;
    }

    if (info.platform === 'tiktok') {
      if (!item.videoId) return '';
      return `https://www.tiktok.com/embed/v2/${encodeURIComponent(item.videoId)}`;
    }

    if (info.platform !== 'youtube') return '';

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

  const RESUME_KEY = 'german_trainer_video_resume_v1';

  function loadResumeMap() {
    try {
      const raw = localStorage.getItem(RESUME_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveResumePosition(videoKey, seconds) {
    const sec = Math.floor(Number(seconds) || 0);
    if (!videoKey || sec < 2) return loadResumeMap();
    const map = loadResumeMap();
    map[String(videoKey)] = { seconds: sec, updatedAt: Date.now() };
    try {
      localStorage.setItem(RESUME_KEY, JSON.stringify(map));
    } catch (e) {}
    return map;
  }

  function getLatestLinkedLessonEnd(video) {
    const linked = getVideoLinkedLessons(video);
    if (linked.length === 0) return null;
    let best = null;
    for (const rawL of linked) {
      const meta = parseLessonMeta(rawL);
      if (meta.endSeconds !== null && meta.endSeconds > 0) {
        if (!best || meta.endSeconds > best.endSeconds) {
          best = {
            rawLesson: rawL,
            cleanName: meta.cleanName,
            endSeconds: meta.endSeconds,
            endLabel: meta.endLabel,
          };
        }
      }
    }
    return best;
  }

  function sendYouTubeListeningHandshake(iframeEl) {
    if (!iframeEl || !iframeEl.contentWindow) return;
    try {
      iframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        '*'
      );
      iframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
        '*'
      );
    } catch (e) {}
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
    PLATFORM_META,
    parseYouTubeUrl,
    parseMediaUrl,
    getMediaInfo,
    fetchMetadata,
    buildEmbedUrl,
    loadResumeMap,
    saveResumePosition,
    getLatestLinkedLessonEnd,
    sendYouTubeListeningHandshake,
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
