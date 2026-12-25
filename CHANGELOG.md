# Changelog

## 1.0.2
### Changed
- **API v2 migration.** Removed all built-in scrapers (`savenow`, `Innertube`, `Piped`, `Invidious`, and watch-page HTML scraping) and switched every endpoint to `https://ytdl-neww.vercel.app/api/v2/*` (configurable via `baseUrl` / `YTDL_API_BASE` and `version` / `YTDL_API_VERSION`).
- `ytmp3` now supports `320`, `256`, `128`, `mp3`, and `m4a` with optional `exact: true`.
- `ytmp4` now supports `144p` through `2K (1440p)`, `4K (2160p)`, and `8K (4320p)`, plus `best`, `lowest`, `fallback: true`, and `async: true`.
- `search` now supports `type`, `sort`, `duration`, `uploadDate`, `limit` (up to 50), `cursor` pagination, and `resolve: true`.
- `saveFile` progress callbacks now report download `speed` (bytes/sec) and `etaSeconds`.

### Added
- `download(input, quality, opts)` — unified smart downloader for any audio/video quality alias.
- `getAllFormats(input, opts)` / `ytall` — fetch every available video and audio format in one call (`type`, `qualities` filtering).
- `suggest(query, opts)` — YouTube search autocomplete suggestions.
- `getChannel(input, opts)` — channel metadata and latest uploads (`videos`, `shorts`, `streams`, `playlists`).
- `startJob(url, quality, opts)`, `getJob(jobId, opts)`, `waitForJob(urlOrJobId, quality, opts)` — async conversion API for 2K/4K/8K and long videos.
- `batchDownload(inputs, opts)` and `downloadPlaylist(urlOrId, opts)` — concurrency-limited batch downloading.
- `compareQualities(input, opts)` — format matrix with `MB/min` metrics and smart picks (`bestOverall`, `bestMobile`, `bestUnder50MB`, `bestUnder25MB`, `bestAudio`).
- `planDownload(input, opts)` — automatic quality selector for file-size budgets (ideal for Discord/Telegram/WhatsApp bots) with audio fallback.
- `smartDownload(input, quality, opts)` — resilient downloader with exponential backoff + jitter, auto async-job switching for 2K/4K/8K, and optional `maxSizeMB`.
- `createQueue({ concurrency })` — `EventEmitter` download manager with `add`, `pause`, `resume`, `clear`, and `getStatus`.
- `watchChannel(channel, opts)` — live channel upload watcher with `onNewVideo` callback, `checkNow()`, and `stop()`.
- `exportPlaylist(input, format, opts)` & `serializePlaylist(playlist, format)` — export playlists as `m3u`, `m3u8`, `csv`, `md`, `txt`, or `json`.
- `getBestThumbnail(input, opts)` — probes CDN for the highest-resolution existing thumbnail (with optional `save: true`).
- `formatChapters(chapters, format, opts)` — export chapters to `text`, `lrc`, `srt`, `vtt`, `ffmetadata`, or `json`.
- CLI: added `dl`, `all`, `suggest`, `channel`, `job`, `batch`, `compare`, `plan`, `smart`, `thumb`, `export`, `watch`, `--pretty`, `-o/--output`, `-c/--concurrency`, `--max-mb`, `--prefer`, `--format`, `--interval`, `--type`, `--sort`, `--duration`, `--date`, `--tab`, `--qualities`, `--cursor`, `--resolve`, `--exact`, `--fallback`, `--async`, `--wait`, `--api`, and TTY progress bar with speed & ETA.

### Removed
- `lib/innertube.js` and all direct YouTube / third-party scraper code.

## 1.0.1
### Changed
- **New engines.** Replaced the movanest (`savetube`) and `ytdl-new` scrapers with the savenow downloader and a 4-provider search (Innertube → Piped → Invidious → HTML) with caching.
- **Zero dependencies.** `axios`, `qs` and `sanitize-filename` removed; uses Node 18+ built-in `fetch`.
- Unicode-aware `slugify` (non-Latin titles no longer become `download`).

### Added
- **Full video details** from `getInfo`: description, views, likes, publish/upload date, category, keywords, chapters, channel id/url, live/private/unlisted flags, country list, all thumbnails. Falls back to basic info (`partial: true`) if YouTube blocks the detailed lookup.
- **`getPlaylist(url|id, { limit, all })`** — title, description, owner, video count, views, last updated, total duration and every video (with pagination). CLI: `ytdl playlist <url> --all`.
- Dual package: CommonJS (`require`) and ESM (`import`) via `exports` map, plus TypeScript types.
- `search(query, opts)`; `ytmp3`/`ytmp4`/`getInfo` accept a **URL or a search query**.
- `save: true` option downloads the file to disk, with `onProgress` callbacks.
- `ytmp4(url, 'worst')`, `'720p'` style qualities, automatic fallback chain for `'best'`.
- `getLink`, `saveFile`, `resolve`, `extractVideoId`, `isYouTubeUrl`, `formatDuration`, `formatBytes`, `thumbnails`.
- `YTDLError` with stable `.code` values.
- CLI: `ytdl search`, `--save`, `--dir`, `--limit`, `--quality all`, `--version`.

### Removed
- `savetube` and `ytdlnewDownload` low-level exports.
