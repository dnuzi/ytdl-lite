'use strict';

/**
 * lib/download.js — unified v2 API downloader (144p–8K video, 320/256/128 MP3, M4A)
 * plus a streaming file saver with live speed & progress callbacks.
 */

const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { apiGet } = require('./api');
const { UA } = require('./http');
const { YTDLError } = require('./errors');
const { extractVideoId, canonicalUrl, thumbnails, buildPath } = require('./utils');

const AUDIO_QUALITIES = ['320', '256', '128', 'mp3', 'm4a'];
const VIDEO_QUALITIES = ['144', '240', '360', '480', '720', '1080', '1440', '2160', '4320'];
const QUALITY_ALIASES = {
    sd: '360',
    hd: '720',
    fhd: '1080',
    fullhd: '1080',
    '2k': '1440',
    qhd: '1440',
    '4k': '2160',
    uhd: '2160',
    '8k': '4320',
    highest: 'best',
    worst: 'lowest'
};
const FORMATS = [...AUDIO_QUALITIES, ...VIDEO_QUALITIES];

function normalizeVideoQuality(quality = '360') {
    const raw = String(quality ?? '360').toLowerCase().trim().replace(/p$/, '');
    const mapped = QUALITY_ALIASES[raw] || raw;
    if (!['best', 'lowest', ...VIDEO_QUALITIES].includes(mapped)) {
        throw new YTDLError(
            `Invalid video quality "${quality}". Use ${VIDEO_QUALITIES.join(', ')}, 2k, 4k, 8k, best, or lowest`,
            { code: 'INVALID_QUALITY' }
        );
    }
    return mapped;
}

function normalizeAudioQuality(quality = '320') {
    const raw = String(quality ?? '320').toLowerCase().trim().replace(/kbps$/i, '').replace(/^mp3_?/i, '');
    const mapped = raw === 'best' || raw === '' ? 'mp3' : raw;
    if (!AUDIO_QUALITIES.includes(mapped)) {
        throw new YTDLError(
            `Invalid audio quality "${quality}". Use ${AUDIO_QUALITIES.join(', ')}`,
            { code: 'INVALID_QUALITY' }
        );
    }
    return mapped;
}

function formatDownloadResult(data, kind, opts = {}) {
    const dir = opts.dir || './';
    const id = data.videoId || extractVideoId(data.videoUrl || data.url || '') || '';
    const title = data.title || 'YouTube Video';
    const ext = data.ext || (kind === 'audio' ? (String(data.quality).toLowerCase().includes('m4a') ? 'm4a' : 'mp3') : 'mp4');
    const url = data.downloadUrl || data.url || '';
    const filePath = opts.filename
        ? path.join(dir, opts.filename)
        : buildPath(title, ext, dir);

    return {
        status: true,
        id,
        videoId: id,
        title,
        author: data.channel || data.author || '',
        channel: data.channel || data.author || '',
        duration: data.duration || '',
        seconds: Number(data.durationSeconds) || 0,
        thumbnail: data.thumbnail || (id ? thumbnails(id).maxres : ''),
        thumbnails: id ? thumbnails(id) : {},
        url,
        downloadUrl: url,
        quality: data.quality || '',
        label: data.label || '',
        type: kind,
        ext,
        bitrate: data.bitrate ?? null,
        filesize: data.filesize || null,
        expiresAt: data.expiresAt || null,
        expiresIn: data.expiresIn ?? null,
        requestId: data.requestId || null,
        path: filePath
    };
}

/**
 * Resolve a direct download URL for a YouTube video via /api/v2/download, /ytmp3, or /ytmp4.
 * @param {string} videoUrl  YouTube URL
 * @param {string} [format='mp3']  audio/video quality or alias
 * @param {object} [opts]
 * @returns {Promise<string>}
 */
async function getLink(videoUrl, format = 'mp3', opts = {}) {
    const raw = String(videoUrl ?? '').trim();
    if (!raw) throw new YTDLError('A YouTube URL is required', { code: 'INVALID_INPUT' });

    const fmt = String(format ?? 'mp3').toLowerCase().trim();
    const mapped = QUALITY_ALIASES[fmt.replace(/p$/, '')] || fmt;
    const isAudio = AUDIO_QUALITIES.includes(mapped) || mapped === 'bestaudio';
    const isVideo = VIDEO_QUALITIES.includes(mapped.replace(/p$/, '')) || ['best', 'lowest'].includes(mapped);

    if (!isAudio && !isVideo) {
        throw new YTDLError(
            `Unsupported format "${format}". Use audio (${AUDIO_QUALITIES.join(', ')}, bestaudio) or video (${VIDEO_QUALITIES.join(', ')}, 2k, 4k, 8k, best, lowest)`,
            { code: 'INVALID_QUALITY' }
        );
    }

    const endpoint = isAudio && mapped !== 'bestaudio' ? 'ytmp3' : isVideo && mapped !== 'best' ? 'ytmp4' : 'download';
    const params = { url: raw };
    if (endpoint === 'ytmp3') {
        params.quality = mapped;
        if (opts.exact !== undefined) params.exact = opts.exact;
    } else if (endpoint === 'ytmp4') {
        params.quality = mapped.replace(/p$/, '');
        if (opts.fallback !== undefined) params.fallback = opts.fallback;
    } else {
        params.quality = mapped;
    }

    const data = await apiGet(endpoint, params, opts);
    if (!data.downloadUrl) {
        throw new YTDLError('API did not return a downloadUrl', { code: 'BAD_RESPONSE' });
    }
    return data.downloadUrl;
}

/**
 * Unified smart downloader via /api/v2/download.
 * Accepts any URL or search query, and any audio/video quality alias
 * (best, 4k, 1080p, 720p, mp3, 320, m4a, bestaudio, etc.).
 */
async function download(input, quality = 'best', opts = {}) {
    const text = String(input ?? '').trim();
    if (!text) throw new YTDLError('A YouTube URL or search query is required', { code: 'INVALID_INPUT' });

    const { resolve } = require('./info');
    const id = extractVideoId(text);
    const targetUrl = id ? canonicalUrl(id) : (await resolve(text, opts)).url;

    const data = await apiGet('download', { url: targetUrl, quality: quality ?? 'best' }, opts);
    const isAudio = data.ext === 'mp3' || data.ext === 'm4a' || String(data.quality || '').toUpperCase().startsWith('MP3') || String(data.quality || '').toUpperCase().startsWith('M4A');
    const result = formatDownloadResult(data, isAudio ? 'audio' : 'video', opts);

    if (opts.save) {
        Object.assign(result, await saveFile(result.url, result.path, opts));
    }
    return result;
}

/**
 * Fetch every available video & audio download link via /api/v2/ytall.
 * @param {string} input  YouTube URL or search query
 * @param {{type?: 'all'|'video'|'audio', qualities?: string[]|string}} [opts]
 */
async function getAllFormats(input, opts = {}) {
    const text = String(input ?? '').trim();
    if (!text) throw new YTDLError('A YouTube URL or search query is required', { code: 'INVALID_INPUT' });

    const { resolve } = require('./info');
    const id = extractVideoId(text);
    const targetUrl = id ? canonicalUrl(id) : (await resolve(text, opts)).url;

    const params = { url: targetUrl };
    if (opts.type) params.type = opts.type;
    if (opts.qualities) {
        params.qualities = Array.isArray(opts.qualities) ? opts.qualities.join(',') : String(opts.qualities);
    }

    const data = await apiGet('ytall', params, opts);
    const videoId = data.videoId || id || extractVideoId(targetUrl);
    const dir = opts.dir || './';
    const title = data.title || 'YouTube Video';

    const mapItem = item => {
        const isAudio = item.kind === 'audio' || item.ext === 'mp3' || item.ext === 'm4a';
        const ext = item.ext || (isAudio ? 'mp3' : 'mp4');
        return {
            type: isAudio ? 'audio' : 'video',
            kind: item.kind || (isAudio ? 'audio' : 'video'),
            quality: item.quality,
            label: item.label || item.quality,
            badge: item.badge || null,
            ext,
            height: item.height ?? null,
            bitrate: item.bitrate ?? null,
            fps: item.fps ?? null,
            hdr: !!item.hdr,
            filesize: item.filesizeHuman || item.filesize || null,
            filesizeBytes: typeof item.filesize === 'number' ? item.filesize : null,
            url: item.downloadUrl || item.url || null,
            downloadUrl: item.downloadUrl || item.url || null,
            path: buildPath(title, ext, dir)
        };
    };

    const video = (data.video || []).map(mapItem);
    const audio = (data.audio || []).map(mapItem);
    const downloads = (data.downloads || [...video, ...audio]).map(mapItem);

    return {
        status: true,
        id: videoId,
        videoId,
        title,
        author: data.channel || '',
        channel: data.channel || '',
        duration: data.duration || '',
        seconds: Number(data.durationSeconds) || 0,
        thumbnail: data.thumbnail || (videoId ? thumbnails(videoId).maxres : ''),
        thumbnails: videoId ? thumbnails(videoId) : {},
        video,
        audio,
        medias: downloads,
        downloads,
        skipped: data.skipped || [],
        requestId: data.requestId || null
    };
}

/**
 * Stream a URL to disk with progress, bytes/sec speed, and ETA.
 * @returns {Promise<{file: string, size: number}>}
 */
async function saveFile(url, filePath, opts = {}) {
    if (!url) throw new YTDLError('No download URL provided', { code: 'INVALID_INPUT' });
    const abs = path.resolve(filePath);
    await fs.promises.mkdir(path.dirname(abs), { recursive: true });

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.saveTimeout ?? 30 * 60 * 1000);
    const startedAt = Date.now();
    try {
        const res = await fetch(url, { headers: { 'user-agent': UA }, signal: ctrl.signal });
        if (!res.ok || !res.body) {
            throw new YTDLError(`Download failed (HTTP ${res.status})`, { code: 'HTTP_ERROR', status: res.status });
        }

        const total = Number(res.headers.get('content-length')) || 0;
        let done = 0;
        const src = Readable.fromWeb(res.body);
        src.on('data', chunk => {
            done += chunk.length;
            if (opts.onProgress) {
                const elapsedSec = Math.max((Date.now() - startedAt) / 1000, 0.001);
                const speed = Math.round(done / elapsedSec);
                const percent = total ? +(done / total * 100).toFixed(1) : null;
                const etaSeconds = total && speed > 0 ? Math.max(0, Math.round((total - done) / speed)) : null;
                opts.onProgress({
                    stage: 'downloading',
                    downloaded: done,
                    total,
                    percent,
                    speed,
                    etaSeconds
                });
            }
        });
        await pipeline(src, fs.createWriteStream(abs));
        return { file: abs, size: done };
    } catch (err) {
        await fs.promises.unlink(abs).catch(() => {});
        if (err instanceof YTDLError) throw err;
        if (err.name === 'AbortError') throw new YTDLError('Download timed out', { code: 'TIMEOUT', cause: err });
        throw new YTDLError(err.message, { code: 'NETWORK', cause: err });
    } finally {
        clearTimeout(timer);
    }
}

module.exports = {
    getLink,
    download,
    getAllFormats,
    ytall: getAllFormats,
    saveFile,
    formatDownloadResult,
    normalizeAudioQuality,
    normalizeVideoQuality,
    FORMATS,
    AUDIO_QUALITIES,
    VIDEO_QUALITIES,
    QUALITY_ALIASES
};
