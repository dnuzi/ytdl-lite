'use strict';

/**
 * lib/playlist.js — YouTube playlist & Mix extraction via /api/v2/playlist.
 */

const { apiGet } = require('./api');
const { YTDLError } = require('./errors');
const { extractPlaylistId, thumbnails, parseDuration } = require('./utils');

function mapPlaylistItem(v, idx) {
    const id = v.videoId || v.id || '';
    const seconds = Number(v.durationSeconds) || parseDuration(v.duration);
    return {
        index: v.index ?? idx + 1,
        id,
        videoId: id,
        url: v.url || (id ? `https://www.youtube.com/watch?v=${id}` : ''),
        title: v.title || 'YouTube Video',
        author: v.channel || v.author || '',
        channel: v.channel || v.author || '',
        channelId: v.channelId || '',
        channelUrl: v.channelUrl || '',
        duration: v.duration || '',
        seconds,
        views: v.viewsText || (typeof v.views === 'number' ? `${v.views} views` : null),
        publishedText: v.publishedText || null,
        thumbnail: v.thumbnail || (id ? thumbnails(id).high : ''),
        isLive: !!v.isLive,
        isShort: !!v.isShort,
        api: v.api || null
    };
}

/**
 * Extract full YouTube playlist or Mix metadata and tracks via /api/v2/playlist.
 * @param {string} input  playlist URL or bare ID (PL..., RD..., OLAK...)
 * @param {{limit?: number, all?: boolean, cursor?: string, timeout?: number}} [opts]
 */
async function getPlaylist(input, opts = {}) {
    const raw = String(input ?? '').trim();
    const id = extractPlaylistId(raw);
    if (!id) throw new YTDLError('Not a valid playlist URL or id', { code: 'INVALID_URL' });

    const targetLimit = opts.all ? 2000 : Math.max(1, Math.min(Number(opts.limit) || 100, 2000));
    const pageLimit = Math.min(targetLimit, 200);

    const params = { url: id, limit: pageLimit };
    if (opts.cursor) params.cursor = opts.cursor;

    const first = await apiGet('playlist', params, opts);
    const items = (first.videos || []).map(mapPlaylistItem);
    let nextCursor = first.nextCursor || null;

    // Auto-paginate when `all: true` or requested limit exceeds a single 200-item page
    let pages = 1;
    while (nextCursor && items.length < targetLimit && pages < 15) {
        const more = await apiGet('playlist', {
            url: id,
            limit: Math.min(targetLimit - items.length, 200),
            cursor: nextCursor
        }, opts);
        const batch = (more.videos || []).map((v, i) => mapPlaylistItem(v, items.length + i));
        if (!batch.length) break;
        items.push(...batch);
        nextCursor = more.nextCursor || null;
        pages++;
    }

    const shown = items.slice(0, targetLimit);
    return {
        status: true,
        id: first.playlistId || id,
        url: first.url || `https://www.youtube.com/playlist?list=${id}`,
        title: first.title || '',
        description: first.description || '',
        author: first.author || '',
        authorUrl: first.authorUrl || '',
        videoCount: first.videoCount ?? shown.length,
        videoCountText: first.videoCountText || null,
        viewsText: first.viewsText || null,
        totalSeconds: shown.reduce((sum, item) => sum + (item.seconds || 0), 0),
        thumbnail: first.thumbnail || shown[0]?.thumbnail || '',
        thumbnails: first.thumbnails || [],
        hasMore: !!nextCursor || items.length > shown.length,
        nextCursor,
        count: shown.length,
        items: shown,
        videos: shown,
        requestId: first.requestId || null
    };
}

module.exports = { getPlaylist, mapPlaylistItem };
