'use strict';

const { apiGet } = require('./api');
const { resolve } = require('./info');
const { formatDownloadResult, normalizeAudioQuality, saveFile } = require('./download');
const { extractVideoId, canonicalUrl } = require('./utils');

/**
 * YouTube -> MP3 / M4A via /api/v2/ytmp3.
 * @param {string} input  YouTube URL or search query
 * @param {'320'|'256'|'128'|'mp3'|'m4a'|'best'} [quality='320']
 * @param {object} [opts]  { dir='./', save=false, exact=false, onProgress, timeout, baseUrl }
 */
async function ytmp3(input, quality = '320', opts = {}) {
    const q = normalizeAudioQuality(quality);
    const id = extractVideoId(String(input ?? '').trim());
    const targetUrl = id ? canonicalUrl(id) : (await resolve(input, opts)).url;

    const params = { url: targetUrl, quality: q };
    if (opts.exact !== undefined) params.exact = opts.exact;

    const data = await apiGet('ytmp3', params, opts);
    const result = formatDownloadResult(data, 'audio', opts);

    if (opts.save) {
        Object.assign(result, await saveFile(result.url, result.path, opts));
    }
    return result;
}

module.exports = { ytmp3 };
