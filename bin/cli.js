#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const {
    ytmp3, ytmp4, download, smartDownload, getAllFormats,
    getInfo, getPlaylist, downloadPlaylist,
    getChannel, search, suggest,
    compareQualities, planDownload, watchChannel,
    exportPlaylist, getBestThumbnail,
    startJob, getJob, waitForJob, batchDownload,
    formatBytes, formatDuration
} = require('../index');
const pkg = require('../package.json');

const HELP = `
ytdl-lite v${pkg.version} — YouTube downloader, search & metadata CLI

Usage:
  ytdl mp3      <url|query> [-q 320|256|128|m4a] [--exact] [--save] [-d ./music]
  ytdl mp4      <url|query> [-q 144..4320|2k|4k|8k|best|lowest|all] [--fallback] [--async] [--save] [-d ./videos]
  ytdl dl       <url|query> [-q best|4k|1080p|720p|mp3|320|m4a|bestaudio] [--save] [-d ./]
  ytdl all      <url|query> [--type all|video|audio] [--qualities 2160p,1080p,MP3_320]
  ytdl info     <url|query>
  ytdl search   <query>     [-n 10] [--type all|video|playlist|channel|short|live]
                            [--sort relevance|date|views|rating]
                            [--duration any|short|medium|long]
                            [--date any|hour|today|week|month|year]
                            [--resolve] [-q best|mp3|720p]
  ytdl suggest  <query>
  ytdl playlist <url|id>    [-n 100 | --all] [--save] [-q best|mp3|720p] [-c 3] [-d ./]
  ytdl channel  <@handle|url|id> [--tab videos|shorts|streams|playlists]
  ytdl job      <url>       [-q 2160p] [--wait] [--save] [-d ./]
  ytdl job      status <jobId>
  ytdl batch    <file.txt>  [-q best|mp3|720p] [--save] [-c 3] [-d ./]
  ytdl compare  <url|query> [--pretty]
  ytdl plan     <url|query> [--max-mb 50] [--prefer video|audio] [--resolve] [--pretty]
  ytdl smart    <url|query> [-q best|4k|mp3] [--max-mb 100] [--save] [-d ./]
  ytdl thumb    <url|query> [--save] [-d ./] [-o cover.jpg]
  ytdl export   <url|id>    [--format m3u|csv|md|txt|json] [--all] [-o list.m3u]
  ytdl watch    <@handle|url|id> [--tab videos|shorts|streams] [--interval 60]

Options:
  -q, --quality      Quality/bitrate alias (mp3, 320, m4a, 720p, 1080p, 2k, 4k, 8k, best, lowest, all)
  -n, --limit        Max search / playlist results
  -d, --dir          Output directory (default ./)
  -o, --output       Custom output filename (single download)
  -s, --save         Download file(s) to disk
  -c, --concurrency  Parallel downloads for playlist/batch (default 3)
      --max-mb       Max filesize budget in MB (for plan / smart)
      --prefer       Preferred media type for plan (video, audio)
      --format       Export format for playlist export (m3u, m3u8, csv, md, txt, json)
      --interval     Poll interval in seconds for watch (default 60)
      --type         Result/format type filter (all, video, audio, playlist, channel, short, live)
      --sort         Search sort order (relevance, date, views, rating)
      --duration     Search duration filter (any, short, medium, long)
      --date         Search upload date filter (any, hour, today, week, month, year)
      --tab          Channel tab (videos, shorts, streams, playlists)
      --qualities    Comma-separated subset for "all" command
      --cursor       Pagination cursor
      --resolve      Resolve #1 search result to a direct download link
      --exact        Fail with 404 if exact MP3 bitrate is unavailable
      --fallback     Fallback to closest lower MP4 quality if target unavailable
      --async        Use background jobs API for MP4 conversion
      --wait         Wait until background job finishes
      --all          Fetch all playlist videos
      --api          Override API base URL (default https://ytdl-neww.vercel.app)
      --pretty       Human-readable summary instead of JSON
      --json         Force JSON output (default)
  -v, --version      Print version
  -h, --help         Show this help
`;

function parseArgs(argv) {
    const o = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '-q' || a === '--quality') o.quality = argv[++i];
        else if (a === '-n' || a === '--limit') o.limit = parseInt(argv[++i], 10);
        else if (a === '-d' || a === '--dir') o.dir = argv[++i];
        else if (a === '-o' || a === '--output') o.filename = argv[++i];
        else if (a === '-c' || a === '--concurrency') o.concurrency = parseInt(argv[++i], 10);
        else if (a === '--max-mb') o.maxSizeMB = parseFloat(argv[++i]);
        else if (a === '--prefer') o.prefer = argv[++i];
        else if (a === '--format') o.format = argv[++i];
        else if (a === '--interval') o.interval = parseInt(argv[++i], 10);
        else if (a === '--type') o.type = argv[++i];
        else if (a === '--sort') o.sort = argv[++i];
        else if (a === '--duration') o.duration = argv[++i];
        else if (a === '--date' || a === '--upload-date') o.uploadDate = argv[++i];
        else if (a === '--tab') o.tab = argv[++i];
        else if (a === '--qualities') o.qualities = argv[++i];
        else if (a === '--cursor') o.cursor = argv[++i];
        else if (a === '--api') o.baseUrl = argv[++i];
        else if (a === '-s' || a === '--save') o.save = true;
        else if (a === '--resolve') o.resolve = true;
        else if (a === '--exact') o.exact = true;
        else if (a === '--fallback') o.fallback = true;
        else if (a === '--async') o.async = true;
        else if (a === '--wait') o.wait = true;
        else if (a === '--all') o.all = true;
        else if (a === '--pretty') o.pretty = true;
        else if (a === '--json') o.json = true;
        else if (a === '-h' || a === '--help') o.help = true;
        else if (a === '-v' || a === '--version') o.version = true;
        else o._.push(a);
    }
    return o;
}

function renderBar(pct, width = 20) {
    const filled = Math.max(0, Math.min(width, Math.round((pct / 100) * width)));
    return `[${'='.repeat(filled)}${' '.repeat(width - filled)}]`;
}

function formatPretty(cmd, result) {
    if (cmd === 'suggest') {
        return result.map((s, i) => `  ${i + 1}. ${s}`).join('\n') || '  (no suggestions)';
    }
    if (cmd === 'search') {
        const items = Array.isArray(result) ? result : result.results || [];
        const lines = items.map((r, i) =>
            `  ${String(i + 1).padStart(2)}. [${r.kind}] ${r.title}${r.duration ? ` (${r.duration})` : ''}\n      ${r.channel || r.author || ''} · ${r.url}`
        );
        if (!Array.isArray(result) && result.resolvedDownload?.downloadUrl) {
            lines.push(`\n  Resolved download: ${result.resolvedDownload.downloadUrl}`);
        }
        return lines.join('\n') || '  (no results)';
    }
    if (cmd === 'info') {
        return [
            `  ${result.title}`,
            `  Channel:  ${result.channel} | Duration: ${result.duration || formatDuration(result.seconds)}`,
            `  Best Vid: ${result.bestVideo?.label || 'n/a'} (${result.bestVideo?.filesizeHuman || '?'})`,
            `  Best Aud: ${result.bestAudio?.label || 'n/a'} (${result.bestAudio?.filesizeHuman || '?'})`,
            `  Formats:  ${result.video?.length || 0} video, ${result.audio?.length || 0} audio`,
            `  URL:      ${result.url}`
        ].join('\n');
    }
    if (cmd === 'channel') {
        const lines = [
            `  ${result.title} (${result.handle || result.channelId})`,
            result.subscribersText ? `  Subscribers: ${result.subscribersText}` : '',
            `  Tab: ${result.tab} · ${result.items.length} items\n`
        ].filter(Boolean);
        for (const [i, it] of result.items.slice(0, 15).entries()) {
            lines.push(`  ${String(i + 1).padStart(2)}. ${it.title}${it.duration ? ` (${it.duration})` : ''}\n      ${it.url}`);
        }
        return lines.join('\n');
    }
    if (cmd === 'playlist' && result.items) {
        const lines = [
            `  ${result.title} — ${result.author}`,
            `  ${result.videoCount} videos · ${formatDuration(result.totalSeconds)} total\n`
        ];
        for (const it of result.items.slice(0, 20)) {
            lines.push(`  ${String(it.index).padStart(2)}. ${it.title}${it.duration ? ` (${it.duration})` : ''}`);
        }
        if (result.items.length > 20) lines.push(`  ... and ${result.items.length - 20} more`);
        return lines.join('\n');
    }
    if (cmd === 'compare') {
        const lines = [
            `  ${result.title} (${result.duration})`,
            `  Best overall:   ${result.recommendations.bestOverall?.label || 'n/a'} (${result.recommendations.bestOverall?.filesize || '?'})`,
            `  Best mobile:    ${result.recommendations.bestMobile?.label || 'n/a'} (${result.recommendations.bestMobile?.filesize || '?'})`,
            `  Best <= 50 MB:  ${result.recommendations.bestUnder50MB?.label || 'n/a'} (${result.recommendations.bestUnder50MB?.filesize || '?'})`,
            `  Best <= 25 MB:  ${result.recommendations.bestUnder25MB?.label || 'n/a'} (${result.recommendations.bestUnder25MB?.filesize || '?'})`,
            `  Best audio:     ${result.recommendations.bestAudio?.label || 'n/a'} (${result.recommendations.bestAudio?.filesize || '?'})`,
            '',
            '  Video formats:'
        ];
        for (const v of result.video) {
            lines.push(`    - ${String(v.label).padEnd(14)} ${String(v.filesize || '?').padEnd(10)} ${v.mbPerMinute != null ? `${v.mbPerMinute} MB/m` : ''}${v.tooLarge ? ' [>2GB]' : ''}`);
        }
        lines.push('  Audio formats:');
        for (const a of result.audio) {
            lines.push(`    - ${String(a.label).padEnd(14)} ${String(a.filesize || '?').padEnd(10)} ${a.mbPerMinute != null ? `${a.mbPerMinute} MB/m` : ''}`);
        }
        return lines.join('\n');
    }
    if (cmd === 'plan') {
        return [
            `  ${result.title} (${result.duration})`,
            `  Fits budget: ${result.fits ? 'yes' : 'no'}${result.fallbackToAudio ? ' (fell back to audio)' : ''}`,
            `  Selected:    ${result.selected?.label || 'none'} (${result.selected?.filesize || '?'})`,
            result.download?.downloadUrl ? `  URL:         ${result.download.downloadUrl}` : ''
        ].filter(Boolean).join('\n');
    }
    if (cmd === 'thumb') {
        return result.file
            ? `  Saved ${result.quality} (${result.width}x${result.height}) -> ${result.file}`
            : `  ${result.quality} (${result.width}x${result.height})\n  ${result.url}`;
    }
    if (cmd === 'export') {
        return result.file
            ? `  Exported ${result.count} videos (${result.format}) -> ${result.file}`
            : result.content;
    }
    if (cmd === 'all') {
        const v = (result.video || []).map(f => `    - ${f.label} (${f.filesize || '?'}) -> ${f.url || 'unavailable'}`);
        const a = (result.audio || []).map(f => `    - ${f.label} (${f.filesize || '?'}) -> ${f.url || 'unavailable'}`);
        return [
            `  ${result.title}`,
            `  Video (${v.length}):`, ...v,
            `  Audio (${a.length}):`, ...a
        ].join('\n');
    }
    if (result?.file) {
        return `  Saved: ${result.file} (${formatBytes(result.size || 0)})\n  Title: ${result.title} [${result.label || result.quality}]`;
    }
    if (result?.downloadUrl || result?.url) {
        return `  ${result.title || ''}\n  ${result.label || result.quality || ''} ${result.filesize ? `(${result.filesize})` : ''}\n  ${result.downloadUrl || result.url}`;
    }
    return JSON.stringify(result, null, 2);
}

(async () => {
    const o = parseArgs(process.argv.slice(2));
    const [cmd, ...rest] = o._;
    const input = rest.join(' ').trim();

    if (o.version) return console.log(pkg.version);
    if (o.help || !cmd || (!input && cmd !== 'help')) return console.log(HELP);
    if (cmd === 'help') return console.log(HELP);

    const showProgress = !o.json && process.stderr.isTTY;
    let wroteLine = false;
    let lastStr = '';

    const onProgress = p => {
        if (!showProgress) return;
        let line;
        if (p.stage === 'converting') {
            const pct = p.progress != null ? `${Math.round(Number(p.progress))}%` : (p.status || 'converting...');
            line = `Converting (${p.jobId || 'job'}): ${pct}`;
        } else if (p.stage === 'downloading') {
            const speed = p.speed ? `${formatBytes(p.speed)}/s` : '';
            const eta = p.etaSeconds != null ? ` ETA ${p.etaSeconds}s` : '';
            line = p.percent != null
                ? `${renderBar(p.percent)} ${p.percent.toFixed(1)}% ${speed}${eta}`
                : `Downloading ${formatBytes(p.downloaded || 0)} ${speed}`;
        }
        if (line && line !== lastStr) {
            process.stderr.write(`\r${line}   `);
            lastStr = line;
            wroteLine = true;
        }
    };

    const opts = {
        dir: o.dir,
        filename: o.filename,
        save: o.save,
        exact: o.exact,
        fallback: o.fallback,
        async: o.async,
        baseUrl: o.baseUrl,
        onProgress
    };

    try {
        let result;
        if (cmd === 'mp3') {
            result = await ytmp3(input, o.quality || '320', opts);
        } else if (cmd === 'mp4') {
            result = await ytmp4(input, o.quality === 'all' ? null : (o.quality || 'best'), opts);
        } else if (cmd === 'dl' || cmd === 'download') {
            result = await download(input, o.quality || 'best', opts);
        } else if (cmd === 'all' || cmd === 'ytall') {
            result = await getAllFormats(input, {
                type: o.type,
                qualities: o.qualities,
                dir: o.dir,
                baseUrl: o.baseUrl
            });
        } else if (cmd === 'info') {
            result = await getInfo(input, { baseUrl: o.baseUrl });
        } else if (cmd === 'search') {
            result = await search(input, {
                limit: o.limit || 10,
                type: o.type,
                sort: o.sort,
                duration: o.duration,
                uploadDate: o.uploadDate,
                cursor: o.cursor,
                resolve: o.resolve,
                quality: o.quality,
                baseUrl: o.baseUrl
            });
        } else if (cmd === 'suggest') {
            result = await suggest(input, { baseUrl: o.baseUrl });
        } else if (cmd === 'channel') {
            result = await getChannel(input, { tab: o.tab, cursor: o.cursor, baseUrl: o.baseUrl });
        } else if (cmd === 'playlist') {
            if (o.save) {
                result = await downloadPlaylist(input, {
                    ...opts,
                    limit: o.limit || 100,
                    all: o.all,
                    cursor: o.cursor,
                    quality: o.quality || 'best',
                    concurrency: o.concurrency || 3,
                    onItem: item => {
                        if (process.stderr.isTTY) {
                            process.stderr.write(
                                item.ok
                                    ? `\n[${item.index + 1}] Saved: ${item.data.title}`
                                    : `\n[${item.index + 1}] Failed: ${item.error}`
                            );
                            wroteLine = true;
                        }
                    }
                });
            } else {
                result = await getPlaylist(input, {
                    limit: o.limit || 100,
                    all: o.all,
                    cursor: o.cursor,
                    baseUrl: o.baseUrl
                });
            }
        } else if (cmd === 'job') {
            if (rest[0] === 'status' && rest[1]) {
                result = await getJob(rest[1], { baseUrl: o.baseUrl });
            } else if (o.wait && o.save) {
                result = await ytmp4(input, o.quality || '2160p', { ...opts, async: true });
            } else if (o.wait) {
                result = await waitForJob(input, o.quality || '2160p', opts);
            } else {
                result = await startJob(input, o.quality || '2160p', { baseUrl: o.baseUrl });
            }
        } else if (cmd === 'batch') {
            const lines = fs.readFileSync(input, 'utf8')
                .split(/\r?\n/)
                .map(l => l.trim())
                .filter(l => l && !l.startsWith('#'));
            result = await batchDownload(lines, {
                ...opts,
                quality: o.quality || 'best',
                concurrency: o.concurrency || 3,
                onItem: item => {
                    if (process.stderr.isTTY) {
                        process.stderr.write(
                            item.ok
                                ? `\n[${item.index + 1}/${lines.length}] OK: ${item.data.title}`
                                : `\n[${item.index + 1}/${lines.length}] ERR: ${item.error}`
                        );
                        wroteLine = true;
                    }
                }
            });
        } else if (cmd === 'compare') {
            result = await compareQualities(input, { baseUrl: o.baseUrl });
        } else if (cmd === 'plan') {
            result = await planDownload(input, {
                maxSizeMB: o.maxSizeMB,
                prefer: o.prefer,
                resolveUrl: o.resolve,
                baseUrl: o.baseUrl
            });
        } else if (cmd === 'smart') {
            result = await smartDownload(input, o.quality || 'best', {
                ...opts,
                maxSizeMB: o.maxSizeMB,
                prefer: o.prefer
            });
        } else if (cmd === 'thumb') {
            result = await getBestThumbnail(input, {
                save: o.save,
                dir: o.dir,
                output: o.filename,
                baseUrl: o.baseUrl
            });
        } else if (cmd === 'export') {
            result = await exportPlaylist(input, o.format || 'm3u', {
                limit: o.limit || 100,
                all: o.all,
                cursor: o.cursor,
                output: o.filename,
                dir: o.dir,
                save: o.save || Boolean(o.filename),
                baseUrl: o.baseUrl
            });
        } else if (cmd === 'watch') {
            const intervalSec = Math.max(10, o.interval || 60);
            console.error(`Watching ${input} (${o.tab || 'videos'}) every ${intervalSec}s. Press Ctrl+C to stop.`);
            const watcher = watchChannel(input, {
                tab: o.tab || 'videos',
                intervalMs: intervalSec * 1000,
                baseUrl: o.baseUrl,
                onNewVideo: v => console.log(JSON.stringify({ event: 'new_video', video: v })),
                onError: e => console.error(`Watch error: ${e.message}`)
            });
            process.on('SIGINT', () => { watcher.stop(); process.exit(0); });
            return;
        } else {
            console.error(`Unknown command: ${cmd}`);
            console.log(HELP);
            process.exit(1);
        }

        if (wroteLine) process.stderr.write('\n');
        console.log(o.pretty ? formatPretty(cmd, result) : JSON.stringify(result, null, 2));
    } catch (err) {
        if (wroteLine) process.stderr.write('\n');
        console.error(`Error [${err.code || 'ERROR'}]: ${err.message}`);
        process.exit(1);
    }
})();
