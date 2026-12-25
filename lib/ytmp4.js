'use strict';

const { apiGet } = require('./api');
const { resolve } = require('./info');
const {
    formatDownloadResult,
    normalizeVideoQuality,
    getAllFormats,
    saveFile
} = require('./download');
const { waitForJob } = require('./jobs');
const { extractVideoId, canonicalUrl } = require('./utils');

/**
 * YouTube -> MP4 (144p through 8K) via /api/v2/ytmp4.
 * Pass `quality = null` to fetch all available video & audio formats via /api/v2/ytall.
 * Pass `opts.async = true` to convert via the background jobs API (great for 2K/4K/8K or long videos).
 *
 * @param {string} input  YouTube URL or search query
 * @param {string|null} [quality='best']  144|240|360|480|720|1080|1440|2160|4320|2k|4k|8k|best|lowest|null
 * @param {object} [opts]  { dir, save, fallback, async, onProgress, timeout, baseUrl }
 */
async function ytmp4(input, quality = 'best', opts = {}) {
    if (quality === null) {
        return getAllFormats(input, opts);
    }

    const q = normalizeVideoQuality(quality);
    const id = extractVideoId(String(input ?? '').trim());
    const targetUrl = id ? canonicalUrl(id) : (await resolve(input, opts)).url;

    let data;
    if (opts.async) {
        data = await waitForJob(targetUrl, q, opts);
    } else {
        const params = { url: targetUrl, quality: q };
        if (opts.fallback !== undefined) params.fallback = opts.fallback;
        data = await apiGet('ytmp4', params, opts);
    }

    const result = formatDownloadResult(data, 'video', opts);
    if (opts.save) {
        Object.assign(result, await saveFile(result.url, result.path, opts));
    }
    return result;
}

module.exports = { ytmp4 };
