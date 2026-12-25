'use strict';

/**
 * lib/extras.js — Zero-dependency power utilities:
 *   - exportPlaylist(input, format, opts) : export playlists as m3u/csv/md/txt/json
 *   - getBestThumbnail(input, opts)       : probe & optionally save highest-res cover art
 *   - formatChapters(chapters, format)    : export chapters to LRC / SRT / VTT / FFMETADATA / YouTube text
 */

const fs = require('node:fs');
const path = require('node:path');
const { getPlaylist } = require('./playlist');
const { saveFile } = require('./download');
const { resolve } = require('./info');
const { YTDLError } = require('./errors');
const { extractVideoId, thumbnails, slugify } = require('./utils');

const EXPORT_FORMATS = ['m3u', 'm3u8', 'csv', 'md', 'markdown', 'txt', 'json'];

function escapeCsv(val) {
    const s = String(val ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Serialize a playlist object into M3U8, CSV, Markdown, TXT, or JSON.
 */
function serializePlaylist(playlist, format = 'm3u') {
    const fmt = String(format || 'm3u').toLowerCase().trim();
    if (!EXPORT_FORMATS.includes(fmt)) {
        throw new YTDLError(`Unsupported export format "${format}". Use: ${EXPORT_FORMATS.join(', ')}`, { code: 'INVALID_FORMAT' });
    }

    const items = playlist.items || [];
    if (fmt === 'json') return JSON.stringify(playlist, null, 2);
    if (fmt === 'txt') return items.map(v => v.url).join('\n') + '\n';

    if (fmt === 'm3u' || fmt === 'm3u8') {
        const lines = ['#EXTM3U', `#PLAYLIST:${playlist.title || 'YouTube Playlist'}`];
        for (const v of items) {
            const dur = v.seconds > 0 ? Math.round(v.seconds) : -1;
            const label = v.author ? `${v.author} - ${v.title}` : v.title;
            lines.push(`#EXTINF:${dur},${label}`);
            lines.push(v.url);
        }
        return lines.join('\n') + '\n';
    }

    if (fmt === 'csv') {
        const header = 'index,id,title,channel,duration,seconds,url';
        const rows = items.map(v => [
            v.index, v.id, escapeCsv(v.title), escapeCsv(v.author || v.channel),
            escapeCsv(v.duration), v.seconds || 0, v.url
        ].join(','));
        return [header, ...rows].join('\n') + '\n';
    }

    // md / markdown
    const lines = [
        `# ${playlist.title || 'YouTube Playlist'}`,
        '',
        playlist.author ? `> By **${playlist.author}** · ${items.length} videos` : `> ${items.length} videos`,
        '',
        '| # | Title | Channel | Duration | Link |',
        '| --- | --- | --- | --- | --- |'
    ];
    for (const v of items) {
        const title = String(v.title || '').replace(/\|/g, '\\|');
        const ch = String(v.author || v.channel || '').replace(/\|/g, '\\|');
        lines.push(`| ${v.index} | ${title} | ${ch} | ${v.duration || ''} | [Watch](${v.url}) |`);
    }
    return lines.join('\n') + '\n';
}

/**
 * Fetch a YouTube playlist and export it as M3U8, CSV, Markdown, TXT, or JSON.
 * Pass `opts.output` (or `opts.save: true`) to write it straight to disk.
 */
async function exportPlaylist(input, format = 'm3u', opts = {}) {
    const playlist = await getPlaylist(input, {
        limit: opts.limit,
        all: opts.all,
        cursor: opts.cursor,
        timeout: opts.timeout,
        baseUrl: opts.baseUrl,
        version: opts.version
    });
    const content = serializePlaylist(playlist, format);
    const ext = format === 'markdown' ? 'md' : format === 'm3u8' ? 'm3u8' : String(format).toLowerCase();
    const outPath = opts.output || (opts.save ? path.join(opts.dir || './', `${slugify(playlist.title || playlist.id)}.${ext}`) : null);

    let file = null;
    if (outPath) {
        file = path.resolve(outPath);
        await fs.promises.mkdir(path.dirname(file), { recursive: true });
        await fs.promises.writeFile(file, content, 'utf8');
    }

    return {
        status: true,
        id: playlist.id,
        title: playlist.title,
        format: ext,
        count: playlist.items.length,
        content,
        file
    };
}

/**
 * Probe YouTube thumbnail CDN to return the highest-resolution existing thumbnail.
 * Optionally saves it to disk with `opts.save = true`.
 */
async function getBestThumbnail(input, opts = {}) {
    const text = String(input ?? '').trim();
    if (!text) throw new YTDLError('A YouTube URL, ID, or search query is required', { code: 'INVALID_INPUT' });

    let id = /^[\w-]{11}$/.test(text) ? text : extractVideoId(text);
    let title = 'thumbnail';
    if (!id) {
        const v = await resolve(text, opts);
        id = v.id;
        title = v.title || title;
    }

    const thumbs = thumbnails(id);
    const order = [
        ['maxres', thumbs.maxres, 1280, 720],
        ['standard', thumbs.standard, 640, 480],
        ['high', thumbs.high, 480, 360],
        ['medium', thumbs.medium, 320, 180],
        ['default', thumbs.default, 120, 90]
    ];

    let best = { quality: 'high', url: thumbs.high, width: 480, height: 360 };
    for (const [quality, url, width, height] of order) {
        try {
            const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(opts.timeout ?? 6000) });
            if (res.ok) {
                best = { quality, url, width, height };
                break;
            }
        } catch { /* try next smaller */ }
    }

    const result = { status: true, id, ...best, all: thumbs };
    if (opts.save) {
        const filePath = opts.output || path.join(opts.dir || './', `${slugify(opts.filename || title || id)}.jpg`);
        Object.assign(result, await saveFile(best.url, filePath, opts));
    }
    return result;
}

const pad2 = n => String(Math.floor(n)).padStart(2, '0');
const pad3 = n => String(Math.floor(n)).padStart(3, '0');

function tsSrt(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return `${pad2(h)}:${pad2(m)}:${pad2(s)},000`;
}

function tsVtt(sec) {
    return tsSrt(sec).replace(',', '.');
}

function tsLrc(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `[${pad2(m)}:${pad2(s)}.00]`;
}

/**
 * Convert an array of chapters ([{ time, seconds, title }]) into
 * YouTube text, LRC, SRT, WebVTT, FFMETADATA1 (for ffmpeg), or JSON.
 */
function formatChapters(chapters = [], format = 'text', opts = {}) {
    if (!Array.isArray(chapters)) {
        throw new YTDLError('chapters must be an array', { code: 'INVALID_INPUT' });
    }
    const fmt = String(format || 'text').toLowerCase().trim();
    const totalSec = Number(opts.totalSeconds) || (chapters.length ? chapters[chapters.length - 1].seconds + 60 : 0);

    if (fmt === 'json') return JSON.stringify(chapters, null, 2);
    if (fmt === 'text' || fmt === 'youtube') {
        return chapters.map(c => `${c.time} ${c.title}`).join('\n');
    }
    if (fmt === 'lrc') {
        return chapters.map(c => `${tsLrc(c.seconds)}${c.title}`).join('\n');
    }
    if (fmt === 'srt') {
        return chapters.map((c, i) => {
            const end = chapters[i + 1]?.seconds ?? totalSec;
            return `${i + 1}\n${tsSrt(c.seconds)} --> ${tsSrt(end)}\n${c.title}\n`;
        }).join('\n');
    }
    if (fmt === 'vtt' || fmt === 'webvtt') {
        const body = chapters.map((c, i) => {
            const end = chapters[i + 1]?.seconds ?? totalSec;
            return `${tsVtt(c.seconds)} --> ${tsVtt(end)}\n${c.title}\n`;
        }).join('\n');
        return `WEBVTT\n\n${body}`;
    }
    if (fmt === 'ffmetadata' || fmt === 'ffmpeg') {
        const lines = [';FFMETADATA1'];
        if (opts.title) lines.push(`title=${opts.title}`);
        if (opts.artist) lines.push(`artist=${opts.artist}`);
        chapters.forEach((c, i) => {
            const end = chapters[i + 1]?.seconds ?? totalSec;
            lines.push('[CHAPTER]', 'TIMEBASE=1/1000', `START=${c.seconds * 1000}`, `END=${end * 1000}`, `title=${c.title}`);
        });
        return lines.join('\n') + '\n';
    }
    throw new YTDLError(`Unsupported chapter format "${format}". Use: text, lrc, srt, vtt, ffmetadata, json`, { code: 'INVALID_FORMAT' });
}

module.exports = {
    serializePlaylist,
    exportPlaylist,
    getBestThumbnail,
    formatChapters,
    EXPORT_FORMATS
};
