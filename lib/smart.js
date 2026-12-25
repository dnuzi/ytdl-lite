'use strict';

/**
 * lib/smart.js — Pro-level workflows built on top of ytdl-lite v2 API:
 *   - compareQualities(input, opts)   : format matrix + smart recommendations
 *   - planDownload(input, opts)       : pick best format under a size/quality budget
 *   - downloadWithFallback(in, q, o)  : resilient download with backoff + async job switch
 *   - createQueue(opts)               : EventEmitter download manager with pause/resume
 *   - watchChannel(channel, opts)     : live channel upload watcher with stop() handle
 */

const { EventEmitter } = require('node:events');
const { getInfo } = require('./info');
const { getChannel } = require('./channel');
const { download, getAllFormats } = require('./download');
const { ytmp3 } = require('./ytmp3');
const { ytmp4 } = require('./ytmp4');
const { sleep } = require('./api');
const { YTDLError } = require('./errors');
const { formatBytes } = require('./utils');

const MB = 1024 * 1024;

function parseSizeBytes(item) {
    if (typeof item?.filesize === 'number' && Number.isFinite(item.filesize)) return item.filesize;
    if (typeof item?.filesizeBytes === 'number' && Number.isFinite(item.filesizeBytes)) return item.filesizeBytes;
    const raw = String(item?.filesizeHuman || item?.filesize || '').trim();
    const m = /^([\d.]+)\s*(B|KB|MB|GB)$/i.exec(raw);
    if (!m) return null;
    const n = Number(m[1]);
    const unit = m[2].toUpperCase();
    const mult = unit === 'GB' ? 1024 ** 3 : unit === 'MB' ? 1024 ** 2 : unit === 'KB' ? 1024 : 1;
    return Math.round(n * mult);
}

/**
 * Compare every available video & audio format with computed metrics and smart picks.
 * @param {string} input  YouTube URL or search query
 * @param {object} [opts]
 */
async function compareQualities(input, opts = {}) {
    const info = await getInfo(input, opts);
    const minutes = Math.max((info.seconds || 0) / 60, 0.01);

    const enrich = item => {
        const bytes = parseSizeBytes(item);
        return {
            quality: item.quality,
            label: item.label || item.quality,
            kind: item.kind || (item.ext === 'mp3' || item.ext === 'm4a' ? 'audio' : 'video'),
            ext: item.ext,
            height: item.height ?? null,
            bitrate: item.bitrate ?? null,
            fps: item.fps ?? null,
            hdr: !!item.hdr,
            tooLarge: !!item.tooLarge,
            filesizeBytes: bytes,
            filesize: item.filesizeHuman || (bytes != null ? formatBytes(bytes) : null),
            mbPerMinute: bytes != null ? +(bytes / MB / minutes).toFixed(2) : null
        };
    };

    const video = (info.video || []).map(enrich).sort((a, b) => (b.height || 0) - (a.height || 0));
    const audio = (info.audio || []).map(enrich).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));

    const usableVideo = video.filter(v => !v.tooLarge);
    const bestOverall = usableVideo[0] || null;
    const bestMobile = usableVideo.find(v => (v.height || 0) <= 720) || usableVideo[usableVideo.length - 1] || null;
    const smallestVideo = [...usableVideo].sort((a, b) => (a.filesizeBytes ?? Infinity) - (b.filesizeBytes ?? Infinity))[0] || null;
    const bestUnder50MB = usableVideo.find(v => v.filesizeBytes != null && v.filesizeBytes <= 50 * MB) || null;
    const bestUnder25MB = usableVideo.find(v => v.filesizeBytes != null && v.filesizeBytes <= 25 * MB) || null;
    const bestAudio = audio[0] || null;

    return {
        status: true,
        id: info.id,
        title: info.title,
        channel: info.channel,
        duration: info.duration,
        seconds: info.seconds,
        video,
        audio,
        recommendations: {
            bestOverall,
            bestMobile,
            smallestVideo,
            bestUnder50MB,
            bestUnder25MB,
            bestAudio
        }
    };
}

/**
 * Pick the highest-quality format matching size & preference constraints.
 * Ideal for Discord (25MB), Telegram (50MB/2GB), or WhatsApp bots.
 *
 * @param {string} input  YouTube URL or search query
 * @param {{maxSizeMB?: number, prefer?: 'video'|'audio', minHeight?: number, maxHeight?: number, resolveUrl?: boolean}} [opts]
 */
async function planDownload(input, opts = {}) {
    const maxSizeMB = opts.maxSizeMB != null ? Number(opts.maxSizeMB) : null;
    const maxBytes = maxSizeMB != null && Number.isFinite(maxSizeMB) ? maxSizeMB * MB : null;
    const prefer = opts.prefer === 'audio' ? 'audio' : 'video';
    const minHeight = opts.minHeight != null ? Number(opts.minHeight) : null;
    const maxHeight = opts.maxHeight != null ? Number(opts.maxHeight) : null;

    const cmp = await compareQualities(input, opts);
    let pool = prefer === 'audio' ? cmp.audio : cmp.video.filter(v => !v.tooLarge);

    if (prefer === 'video') {
        if (minHeight != null) pool = pool.filter(v => (v.height || 0) >= minHeight);
        if (maxHeight != null) pool = pool.filter(v => (v.height || 0) <= maxHeight);
    }

    const fitsBudget = maxBytes != null
        ? pool.filter(f => f.filesizeBytes != null && f.filesizeBytes <= maxBytes)
        : pool;

    let selected = fitsBudget[0] || null;
    let fallbackToAudio = false;

    // If video didn't fit budget, smartly fall back to best fitting audio
    if (!selected && prefer === 'video' && maxBytes != null) {
        const audioFit = cmp.audio.filter(f => f.filesizeBytes != null && f.filesizeBytes <= maxBytes);
        if (audioFit[0]) {
            selected = audioFit[0];
            fallbackToAudio = true;
        }
    }

    const result = {
        status: true,
        id: cmp.id,
        title: cmp.title,
        duration: cmp.duration,
        constraints: { maxSizeMB, prefer, minHeight, maxHeight },
        fits: Boolean(selected),
        fallbackToAudio,
        selected,
        alternatives: (fitsBudget.length ? fitsBudget : cmp.audio).slice(0, 5)
    };

    if (opts.resolveUrl && selected) {
        result.download = selected.kind === 'audio'
            ? await ytmp3(`https://www.youtube.com/watch?v=${cmp.id}`, String(selected.bitrate || '320'), opts)
            : await ytmp4(`https://www.youtube.com/watch?v=${cmp.id}`, String(selected.height || 'best'), opts);
    }

    return result;
}

/**
 * Resilient smart downloader:
 *   - Handles rate limits & CONCURRENCY_LIMIT with exponential backoff + jitter
 *   - Optionally enforces maxSizeMB using planDownload()
 *   - Automatically switches to async conversion jobs for >=1440p (2K/4K/8K)
 *   - Automatically falls back to lower MP4 quality if target is unavailable
 */
async function smartDownload(input, quality = 'best', opts = {}) {
    if (opts.maxSizeMB != null) {
        const plan = await planDownload(input, { ...opts, resolveUrl: false });
        if (!plan.selected) {
            throw new YTDLError(
                `No format fits under ${opts.maxSizeMB} MB for "${plan.title}"`,
                { code: 'SIZE_LIMIT' }
            );
        }
        quality = plan.selected.kind === 'audio'
            ? (plan.selected.ext === 'm4a' ? 'm4a' : String(plan.selected.bitrate || '320'))
            : String(plan.selected.height || 'best');
    }

    const q = String(quality ?? 'best').toLowerCase().trim();
    const isHeavyVideo = /^(1440|2160|4320|2k|4k|8k|qhd|uhd)p?$/.test(q);
    const maxAttempts = opts.maxAttempts ?? 3;

    let lastErr;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
            if (isHeavyVideo || opts.async) {
                return await ytmp4(input, q, { ...opts, async: true, fallback: opts.fallback ?? true });
            }
            return await download(input, q, { ...opts, fallback: opts.fallback ?? true });
        } catch (err) {
            lastErr = err;
            const retryable = err.code === 'RATE_LIMITED'
                || err.code === 'CONCURRENCY_LIMIT'
                || err.code === 'TIMEOUT'
                || err.code === 'NETWORK'
                || err.status === 429
                || (err.status >= 500 && err.status < 600);

            if (!retryable || attempt === maxAttempts - 1) throw err;
            const backoff = Math.min(1000 * 2 ** attempt, 12000) + Math.floor(Math.random() * 450);
            if (opts.onProgress) {
                opts.onProgress({
                    stage: 'retrying',
                    attempt: attempt + 1,
                    maxAttempts,
                    waitMs: backoff,
                    reason: err.code || err.message
                });
            }
            await sleep(backoff);
        }
    }
    throw lastErr;
}

/**
 * Create a concurrency-limited EventEmitter download queue with pause/resume/status.
 * Events: 'queued', 'start', 'progress', 'done', 'error', 'paused', 'resumed', 'idle'
 */
function createQueue(options = {}) {
    const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 2, 10));
    const emitter = new EventEmitter();
    const pending = [];
    const active = new Map();
    const completed = [];
    const failed = [];
    let paused = false;
    let nextId = 1;

    function pump() {
        if (paused) return;
        while (active.size < concurrency && pending.length > 0) {
            const task = pending.shift();
            active.set(task.id, task);
            emitter.emit('start', { id: task.id, input: task.input, quality: task.quality });

            const runOpts = {
                ...options.defaults,
                ...task.opts,
                onProgress: p => {
                    emitter.emit('progress', { id: task.id, ...p });
                    if (task.opts.onProgress) task.opts.onProgress(p);
                }
            };

            smartDownload(task.input, task.quality, runOpts)
                .then(data => {
                    active.delete(task.id);
                    const record = { id: task.id, input: task.input, quality: task.quality, data };
                    completed.push(record);
                    emitter.emit('done', record);
                    task.resolve(data);
                })
                .catch(err => {
                    active.delete(task.id);
                    const record = { id: task.id, input: task.input, quality: task.quality, error: err };
                    failed.push(record);
                    emitter.emit('error', record);
                    task.reject(err);
                })
                .finally(() => {
                    if (!paused) pump();
                    if (active.size === 0 && pending.length === 0) {
                        emitter.emit('idle', getStatus());
                    }
                });
        }
    }

    function add(input, quality = 'best', opts = {}) {
        const id = nextId++;
        return new Promise((resolve, reject) => {
            const task = { id, input, quality, opts, resolve, reject };
            pending.push(task);
            emitter.emit('queued', { id, input, quality, position: pending.length });
            pump();
        });
    }

    function pause() {
        paused = true;
        emitter.emit('paused', getStatus());
    }

    function resume() {
        paused = false;
        emitter.emit('resumed', getStatus());
        pump();
    }

    function clear() {
        const dropped = pending.splice(0, pending.length);
        for (const t of dropped) {
            t.reject(new YTDLError('Queue cleared before task started', { code: 'QUEUE_CANCELLED' }));
        }
        return dropped.length;
    }

    function getStatus() {
        return {
            paused,
            concurrency,
            pending: pending.length,
            active: active.size,
            completed: completed.length,
            failed: failed.length
        };
    }

    return Object.assign(emitter, { add, pause, resume, clear, getStatus });
}

/**
 * Poll a YouTube channel for new uploads and fire `onNewVideo(video, channel)`.
 * Returns a controller with `.stop()` and `.checkNow()`.
 */
function watchChannel(channelInput, opts = {}) {
    const intervalMs = Math.max(10_000, Number(opts.intervalMs) || 60_000);
    const tab = opts.tab || 'videos';
    const seen = new Set(opts.seenIds || []);
    let initialized = seen.size > 0;
    let stopped = false;
    let timer = null;

    async function checkNow() {
        if (stopped) return [];
        const ch = await getChannel(channelInput, {
            tab,
            timeout: opts.timeout,
            baseUrl: opts.baseUrl,
            version: opts.version
        });

        const fresh = [];
        for (const item of ch.items || []) {
            const key = item.videoId || item.id;
            if (!key) continue;
            if (!initialized) {
                seen.add(key);
                continue;
            }
            if (!seen.has(key)) {
                seen.add(key);
                fresh.push(item);
                if (opts.onNewVideo) opts.onNewVideo(item, ch);
            }
        }
        initialized = true;
        return fresh;
    }

    function scheduleNext() {
        if (stopped) return;
        timer = setTimeout(async () => {
            try { await checkNow(); }
            catch (err) { if (opts.onError) opts.onError(err); }
            finally { scheduleNext(); }
        }, intervalMs);
    }

    // Kick off baseline check immediately
    checkNow().catch(err => { if (opts.onError) opts.onError(err); }).finally(scheduleNext);

    return {
        checkNow,
        getSeenIds: () => [...seen],
        stop() {
            stopped = true;
            if (timer) clearTimeout(timer);
        }
    };
}

module.exports = {
    compareQualities,
    planDownload,
    smartDownload,
    createQueue,
    watchChannel,
    getAllFormats
};
