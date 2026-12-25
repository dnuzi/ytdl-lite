'use strict';

/**
 * lib/info.js — video metadata & available formats powered by /api/v2/info.
 */

const { apiGet } = require('./api');
const { search } = require('./search');
const { YTDLError } = require('./errors');
const { extractVideoId, extractPlaylistId, canonicalUrl, thumbnails, formatDuration } = require('./utils');

/** Resolve a YouTube URL OR a plain search query to a single video object. */
async function resolve(input, opts = {}) {
    const text = String(input ?? '').trim();
    if (!text) throw new YTDLError('A YouTube URL or search query is required', { code: 'INVALID_INPUT' });

    const id = extractVideoId(text);
    if (id) {
        const url = canonicalUrl(id);
        return {
            id,
            videoId: id,
            url,
            title: 'YouTube Video',
            author: '',
            channel: '',
            duration: '',
            seconds: 0,
            views: '',
            thumbnail: thumbnails(id).high
        };
    }

    if (/^https?:\/\//i.test(text)) {
        throw new YTDLError('Not a valid YouTube URL', { code: 'INVALID_URL' });
    }

    const results = await search(text, { limit: 1, timeout: opts.timeout, baseUrl: opts.baseUrl, version: opts.version });
    if (!results.length) {
        throw new YTDLError(`No YouTube results found for "${text}"`, { code: 'NO_RESULTS' });
    }
    return results[0];
}

/**
 * Fetch full metadata + every available video/audio format via /api/v2/info
 * without building a download file.
 * Accepts a YouTube URL or a search query.
 */
async function getInfo(input, opts = {}) {
    const text = String(input ?? '').trim();
    if (!text) throw new YTDLError('A YouTube URL or search query is required', { code: 'INVALID_INPUT' });

    let id = extractVideoId(text);
    if (!id) {
        if (/^https?:\/\//i.test(text)) {
            throw new YTDLError('Not a valid YouTube URL', { code: 'INVALID_URL' });
        }
        const first = await resolve(text, opts);
        id = first.id;
    }

    const targetUrl = canonicalUrl(id);
    const data = await apiGet('info', { url: targetUrl }, opts);
    const videoId = data.videoId || id;
    const seconds = Number(data.durationSeconds) || 0;

    return {
        status: true,
        id: videoId,
        videoId,
        url: data.videoUrl || canonicalUrl(videoId),
        title: data.title || 'YouTube Video',
        author: data.channel || '',
        channel: data.channel || '',
        duration: data.duration || formatDuration(seconds),
        seconds,
        views: data.views ?? null,
        playlistId: extractPlaylistId(text),
        thumbnail: data.thumbnail || thumbnails(videoId).maxres,
        thumbnails: thumbnails(videoId),
        thumbnailList: Array.isArray(data.thumbnails) ? data.thumbnails : [],
        bestVideo: data.bestVideo || null,
        bestAudio: data.bestAudio || null,
        counts: data.counts || null,
        video: data.video || [],
        audio: data.audio || [],
        formats: data.formats || [],
        requestId: data.requestId || null
    };
}

module.exports = { getInfo, resolve };
