'use strict';

/**
 * lib/channel.js — fetch YouTube channel metadata & uploads via /api/v2/channel.
 */

const { apiGet } = require('./api');
const { mapEntry } = require('./search');
const { YTDLError } = require('./errors');

const CHANNEL_TABS = ['videos', 'shorts', 'streams', 'playlists'];

/**
 * Fetch a YouTube channel's metadata and latest uploads.
 * @param {string} input  @handle, channel URL, or UC... channel ID
 * @param {{tab?: 'videos'|'shorts'|'streams'|'playlists', cursor?: string, timeout?: number}} [opts]
 */
async function getChannel(input, opts = {}) {
    const q = String(input ?? '').trim();
    if (!q) throw new YTDLError('A channel @handle, URL, or UC... ID is required', { code: 'INVALID_INPUT' });

    const tab = String(opts.tab || 'videos').toLowerCase().trim();
    if (!CHANNEL_TABS.includes(tab)) {
        throw new YTDLError(`Invalid tab "${opts.tab}". Use one of: ${CHANNEL_TABS.join(', ')}`, { code: 'INVALID_TAB' });
    }

    const params = { q, tab };
    if (opts.cursor) params.cursor = opts.cursor;

    const data = await apiGet('channel', params, opts);
    const items = (data.items || []).map(mapEntry);

    return {
        status: true,
        id: data.channelId || '',
        channelId: data.channelId || '',
        title: data.title || '',
        handle: data.handle || '',
        url: data.url || '',
        description: data.description || '',
        subscribersText: data.subscribersText || null,
        videoCountText: data.videoCountText || null,
        avatar: data.avatar || '',
        thumbnails: data.thumbnails || [],
        tab: data.tab || tab,
        count: data.count ?? items.length,
        nextCursor: data.nextCursor || null,
        items,
        requestId: data.requestId || null
    };
}

module.exports = { getChannel, CHANNEL_TABS };
