'use strict';

/**
 * lib/search.js — YouTube search & autocomplete powered by /api/v2/search
 * and /api/v2/search/suggest with optional in-memory caching.
 */

const { apiGet } = require('./api');
const { YTDLError } = require('./errors');
const { thumbnails, parseDuration } = require('./utils');

const CACHE_TTL = 15 * 60 * 1000;
const cache = new Map();

function mapEntry(it) {
    const id = it.videoId || it.id || it.playlistId || it.channelId || '';
    const isVideo = !it.kind || it.kind === 'video' || it.kind === 'short' || it.kind === 'live';
    return {
        kind: it.kind || 'video',
        id,
        videoId: isVideo ? (it.videoId || id) : undefined,
        url: it.url || '',
        title: it.title || 'YouTube Video',
        author: it.channel || it.author || '',
        channel: it.channel || it.author || '',
        channelId: it.channelId || '',
        channelUrl: it.channelUrl || '',
        duration: it.duration || '',
        seconds: Number(it.durationSeconds) || parseDuration(it.duration),
        views: it.viewsText || (typeof it.views === 'number' ? `${it.views} views` : (it.views || '')),
        viewCount: typeof it.views === 'number' ? it.views : null,
        publishedText: it.publishedText || null,
        description: it.description || '',
        thumbnail: it.thumbnail || (isVideo && id ? thumbnails(id).high : ''),
        thumbnails: it.thumbnails || (isVideo && id ? thumbnails(id) : []),
        isLive: !!it.isLive,
        isShort: !!it.isShort,
        badges: it.badges || [],
        api: it.api || null
    };
}

/**
 * Search YouTube across videos, playlists, channels, shorts & live streams.
 * Passing a playlist URL/ID auto-resolves the playlist.
 * Set `opts.resolve = true` (with optional `opts.quality`) to attach `resolvedDownload` for the top hit.
 *
 * When `opts.raw === true` or `opts.withMeta === true`, returns the full structured response
 * ({ results, videos, shorts, playlists, channels, nextCursor, resolvedDownload, estimatedResults }).
 * By default returns the array of result items (matching v1.0.x behavior).
 */
async function search(query, opts = {}) {
    const q = String(query ?? '').trim();
    if (!q) throw new YTDLError('Search query is empty', { code: 'INVALID_INPUT' });

    const limit = Math.max(1, Math.min(Number(opts.limit) || 10, 50));
    const params = {
        q,
        type: opts.type || 'all',
        sort: opts.sort || 'relevance',
        duration: opts.duration || 'any',
        uploadDate: opts.uploadDate || 'any',
        limit
    };
    if (opts.cursor) params.cursor = opts.cursor;
    if (opts.resolve) {
        params.resolve = 'true';
        if (opts.quality) params.quality = opts.quality;
    }

    const cacheKey = JSON.stringify(params);
    const hit = cache.get(cacheKey);
    const canCache = opts.cache !== false && !opts.resolve && !opts.cursor;

    let data;
    if (canCache && hit && Date.now() - hit.at < CACHE_TTL) {
        data = hit.data;
    } else {
        data = await apiGet('search', params, opts);
        if (canCache) {
            if (cache.size > 200) cache.clear();
            cache.set(cacheKey, { data, at: Date.now() });
        }
    }

    const list = (data.results || data.videos || []).map(mapEntry).slice(0, limit);

    if (opts.raw || opts.withMeta || opts.resolve) {
        return {
            status: true,
            mode: data.mode || 'search',
            query: data.query || q,
            filters: data.filters || null,
            estimatedResults: data.estimatedResults ?? null,
            count: list.length,
            nextCursor: data.nextCursor || null,
            resolvedDownload: data.resolvedDownload || null,
            videos: (data.videos || []).map(mapEntry),
            shorts: (data.shorts || []).map(mapEntry),
            playlists: (data.playlists || []).map(mapEntry),
            channels: (data.channels || []).map(mapEntry),
            results: list
        };
    }

    return list;
}

/**
 * Autocomplete search suggestions via /api/v2/search/suggest.
 * @param {string} query
 * @param {object} [opts]
 * @returns {Promise<string[]>}
 */
async function suggest(query, opts = {}) {
    const q = String(query ?? '').trim();
    if (!q) throw new YTDLError('Search query is empty', { code: 'INVALID_INPUT' });
    const data = await apiGet('search/suggest', { q }, opts);
    return Array.isArray(data.suggestions) ? data.suggestions : [];
}

const clearSearchCache = () => cache.clear();

module.exports = { search, suggest, clearSearchCache, mapEntry };
