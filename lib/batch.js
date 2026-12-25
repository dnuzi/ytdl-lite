'use strict';

/**
 * lib/batch.js — concurrency-limited batch downloader for arrays of URLs/queries
 * or entire YouTube playlists.
 */

const { runWithConcurrency } = require('./api');
const { download } = require('./download');
const { getPlaylist } = require('./playlist');
const { YTDLError } = require('./errors');

/**
 * Download or resolve multiple YouTube URLs/queries concurrently.
 * @param {string[]} inputs
 * @param {{quality?: string, concurrency?: number, save?: boolean, dir?: string, onItem?: Function}} [opts]
 * @returns {Promise<{total: number, succeeded: number, failed: number, results: Array}>}
 */
async function batchDownload(inputs, opts = {}) {
    if (!Array.isArray(inputs) || !inputs.length) {
        throw new YTDLError('batchDownload expects a non-empty array of URLs or queries', { code: 'INVALID_INPUT' });
    }

    const quality = opts.quality || 'best';
    const concurrency = opts.concurrency ?? 3;
    const itemOpts = { ...opts };
    delete itemOpts.onItem;
    delete itemOpts.concurrency;

    const results = await runWithConcurrency(inputs, concurrency, async (input, index) => {
        try {
            const data = await download(input, quality, itemOpts);
            const entry = { ok: true, index, input, data };
            if (opts.onItem) opts.onItem(entry);
            return entry;
        } catch (err) {
            const entry = {
                ok: false,
                index,
                input,
                error: err.message,
                code: err.code || 'ERROR'
            };
            if (opts.onItem) opts.onItem(entry);
            return entry;
        }
    });

    const succeeded = results.filter(r => r.ok).length;
    return {
        total: results.length,
        succeeded,
        failed: results.length - succeeded,
        results
    };
}

/**
 * Download or resolve an entire playlist concurrently.
 * @param {string} playlistInput  playlist URL or ID
 * @param {{limit?: number, all?: boolean, quality?: string, concurrency?: number, save?: boolean, dir?: string, onItem?: Function}} [opts]
 */
async function downloadPlaylist(playlistInput, opts = {}) {
    const playlist = await getPlaylist(playlistInput, {
        limit: opts.limit,
        all: opts.all,
        cursor: opts.cursor,
        timeout: opts.timeout,
        baseUrl: opts.baseUrl,
        version: opts.version
    });
    const urls = playlist.items.map(item => item.url).filter(Boolean);
    const batch = urls.length
        ? await batchDownload(urls, opts)
        : { total: 0, succeeded: 0, failed: 0, results: [] };

    return {
        status: true,
        playlist: {
            id: playlist.id,
            title: playlist.title,
            author: playlist.author,
            videoCount: playlist.videoCount,
            url: playlist.url
        },
        ...batch
    };
}

module.exports = { batchDownload, downloadPlaylist };
