<div align="center">

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/banner.svg" alt="ytdl-lite" width="100%"/>

<br/>

[![npm](https://img.shields.io/npm/v/ytdl-lite?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/ytdl-lite)
[![downloads](https://img.shields.io/npm/dm/ytdl-lite?style=for-the-badge&logo=npm&color=7c5cff)](https://www.npmjs.com/package/ytdl-lite)
[![node](https://img.shields.io/node/v/ytdl-lite?style=for-the-badge&logo=node.js&color=339933)](https://nodejs.org)
[![types](https://img.shields.io/badge/types-included-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](#-typescript)
[![deps](https://img.shields.io/badge/dependencies-0-00d4ff?style=for-the-badge)](package.json)
[![api](https://img.shields.io/badge/engine-API%20v2-ff4d6d?style=for-the-badge)](#configuration)
[![license](https://img.shields.io/badge/license-MIT-ffb86b?style=for-the-badge)](LICENSE)

<p>
  <strong>Zero-dependency YouTube downloader, search &amp; metadata toolkit for Node.js.</strong><br/>
  144p–8K MP4 &nbsp;&bull;&nbsp; 320 / 256 / 128 kbps MP3 &nbsp;&bull;&nbsp; M4A &nbsp;&bull;&nbsp; Playlists &nbsp;&bull;&nbsp; Channels &nbsp;&bull;&nbsp; Async Jobs &nbsp;&bull;&nbsp; Batch &nbsp;&bull;&nbsp; CLI
</p>

<p>
  <a href="#highlights">Highlights</a> &nbsp;&middot;&nbsp;
  <a href="#install">Install</a> &nbsp;&middot;&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;&middot;&nbsp;
  <a href="#api-reference">API reference</a> &nbsp;&middot;&nbsp;
  <a href="#cli">CLI</a> &nbsp;&middot;&nbsp;
  <a href="#recipes">Recipes</a> &nbsp;&middot;&nbsp;
  <a href="#configuration">Configuration</a> &nbsp;&middot;&nbsp;
  <a href="#error-handling">Errors</a>
</p>

</div>

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<div align="center">
  <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/terminal.svg" alt="ytdl CLI demo" width="760"/>
</div>

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="highlights"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/spark.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Why ytdl-lite v1.0.2?</h2>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/bolt.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>API v2 Engine — Zero Scrapers</strong><br/>
      All built-in scrapers (savenow, Innertube, Piped, Invidious, HTML) have been removed. Powered directly by <code>ytdl-neww.vercel.app/api/v2</code>.
    </td>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/video.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>144p through 8K Video</strong><br/>
      Download MP4 from <code>144p</code> up to <code>2K (1440p)</code>, <code>4K (2160p)</code>, and <code>8K (4320p)</code> with smart fallback chains and quality aliases.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/audio.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>High-Bitrate Audio</strong><br/>
      Choose <code>320</code>, <code>256</code>, or <code>128 kbps</code> MP3, or original <code>M4A</code> — with strict <code>exact: true</code> matching when needed.
    </td>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/search.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>Filtered Search &amp; Suggest</strong><br/>
      Search videos, playlists, mixes, channels, shorts &amp; live streams with sorting, duration/date filters, cursor pagination, and autocomplete.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/clock.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>Async Conversion Jobs</strong><br/>
      Non-blocking job queue for 2K/4K/8K or long videos with live percentage polling via <code>startJob</code>, <code>getJob</code>, and <code>waitForJob</code>.
    </td>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/layers.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>Batch &amp; Playlist Downloads</strong><br/>
      Download entire playlists or lists of URLs/queries concurrently with bounded worker pools and per-item callbacks.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/channel.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>Channel Extraction</strong><br/>
      Fetch channel metadata, handles, avatars, and paginated tabs (<code>videos</code>, <code>shorts</code>, <code>streams</code>, <code>playlists</code>).
    </td>
    <td width="50%" valign="top">
      <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/shield.svg" width="20" height="20" align="absmiddle" alt=""/>
      &nbsp;<strong>Zero Dependencies &amp; Typed</strong><br/>
      Built on native Node 18+ <code>fetch</code>, ships dual CJS + ESM exports, bundled TypeScript definitions, and stable <code>YTDLError</code> codes.
    </td>
  </tr>
</table>

<br/>

<div align="center">
  <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/flow.svg" alt="How ytdl-lite works" width="860"/>
</div>

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="install"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/box.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Install</h2>

```bash
npm  install ytdl-lite
pnpm add     ytdl-lite
yarn add     ytdl-lite
bun  add     ytdl-lite
```

> Requires **Node.js >= 18**. Zero runtime dependencies.

<a id="quick-start"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/rocket.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Quick start</h2>

<table>
<tr><th>CommonJS</th><th>ES Modules</th></tr>
<tr><td>

```js
const {
  ytmp3, ytmp4, download, getAllFormats,
  search, suggest, getInfo, getPlaylist,
  getChannel, startJob, getJob, waitForJob,
  batchDownload, downloadPlaylist
} = require('ytdl-lite');
```

</td><td>

```js
import {
  ytmp3, ytmp4, download, getAllFormats,
  search, suggest, getInfo, getPlaylist,
  getChannel, startJob, getJob, waitForJob,
  batchDownload, downloadPlaylist
} from 'ytdl-lite';
```

</td></tr>
</table>

```js
const URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

// Audio — 320, 256, 128 kbps MP3 or original M4A (accepts URL or search text)
const audio = await ytmp3(URL, '320');
console.log(audio.downloadUrl, audio.filesize);

// Save directly to disk with live progress, speed & ETA
await ytmp3('never gonna give you up', '320', {
  save: true,
  dir: './music',
  onProgress: p => {
    if (p.percent != null) {
      console.log(`${p.percent}% (${p.speed} B/s, ETA ${p.etaSeconds}s)`);
    }
  }
});

// Video — 144p through 8K, with fallback
const video = await ytmp4(URL, '4k', { fallback: true });

// Unified smart downloader (accepts any video/audio quality alias)
const best = await download(URL, 'best');

// Every available video & audio format in one call
const all = await getAllFormats(URL, { type: 'all' });

// Full metadata + format list without building a file
const info = await getInfo(URL);

// Search with filters + autocomplete suggestions
const hits = await search('lofi hip hop', { type: 'all', sort: 'views', limit: 10 });
const hints = await suggest('never gonna');

// Channel & playlist metadata
const ch = await getChannel('@RickAstleyYT', { tab: 'videos' });
const pl = await getPlaylist('PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf', { all: true });

// Async conversion job for 2K/4K/8K or long videos
const job = await waitForJob(URL, '2160p', {
  onProgress: p => console.log(`[${p.jobId}] ${p.progress ?? 0}% (${p.status})`)
});

// Concurrency-limited batch download
const batch = await batchDownload([URL, 'believer imagine dragons'], {
  quality: 'mp3',
  concurrency: 2,
  save: true,
  dir: './downloads'
});
```

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="api-reference"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/code.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;API reference</h2>

| Function | Endpoint | Purpose |
| --- | --- | --- |
| `ytmp3(input, quality?, opts?)` | `/api/v2/ytmp3` | Direct MP3 (`320`/`256`/`128`) or `m4a` link (+ optional disk save) |
| `ytmp4(input, quality?, opts?)` | `/api/v2/ytmp4` | Direct MP4 (`144`–`4320`, `2k`, `4k`, `8k`, `best`, `lowest`, or `null` for all) |
| `download(input, quality?, opts?)` | `/api/v2/download` | Unified smart downloader accepting any video/audio quality alias |
| `getAllFormats(input, opts?)` / `ytall` | `/api/v2/ytall` | Every available quality grouped into `video[]`, `audio[]`, `downloads[]`, `skipped[]` |
| `getInfo(input, opts?)` | `/api/v2/info` | Full metadata, `bestVideo`, `bestAudio`, and every available format |
| `search(query, opts?)` | `/api/v2/search` | Filtered search across videos, shorts, playlists, channels & live streams |
| `suggest(query, opts?)` | `/api/v2/search/suggest` | Autocomplete search suggestions array |
| `getPlaylist(input, opts?)` | `/api/v2/playlist` | Playlist / Mix metadata and auto-paginated track list |
| `downloadPlaylist(input, opts?)` | `/api/v2/playlist` + `/download` | Fetch a playlist and download its tracks concurrently |
| `getChannel(input, opts?)` | `/api/v2/channel` | Channel metadata and tab uploads (`videos`, `shorts`, `streams`, `playlists`) |
| `startJob(url, quality?, opts?)` | `/api/v2/jobs/start` | Start a background conversion job for 2K/4K/8K or long videos |
| `getJob(jobId, opts?)` | `/api/v2/jobs/:jobId` | Poll current status and percentage of a conversion job |
| `waitForJob(urlOrJobId, quality?, opts?)` | `/api/v2/jobs/*` | Start (or attach to) a job and poll until `done: true` |
| `batchDownload(inputs, opts?)` | `/api/v2/download` | Download multiple URLs/queries concurrently with bounded workers |
| `resolve(input, opts?)` | `/api/v2/search` | Resolve a URL or plain search query into a single video object |
| `getLink(url, format?, opts?)` | `/api/v2/*` | Return only the direct `downloadUrl` string |
| `saveFile(url, filePath, opts?)` | direct stream | Stream any URL to disk with `downloaded`, `total`, `percent`, `speed`, `etaSeconds` |
| `compareQualities(input, opts?)` | `/api/v2/info` | Format comparison matrix with `mbPerMinute` and smart picks (`bestMobile`, `bestUnder25MB`, `bestUnder50MB`, `bestOverall`) |
| `planDownload(input, opts?)` | `/api/v2/info` | Auto-select the highest quality fitting a `maxSizeMB` / height budget (great for Discord/Telegram bots) |
| `smartDownload(input, quality?, opts?)` | `/api/v2/*` | Resilient downloader with exponential backoff + jitter, auto fallback, and auto async-jobs for 2K/4K/8K |
| `createQueue(opts?)` | local manager | `EventEmitter` download queue with `add`, `pause`, `resume`, `clear`, `getStatus`, and live events |
| `watchChannel(channel, opts?)` | `/api/v2/channel` | Live upload watcher polling a channel and firing `onNewVideo(video, channel)` with `.stop()` |
| `exportPlaylist(input, format?, opts?)` | `/api/v2/playlist` | Export playlists to `m3u`, `m3u8`, `csv`, `md`, `txt`, or `json` (optional file save) |
| `getBestThumbnail(input, opts?)` | CDN probe | Find and optionally save the highest-resolution existing thumbnail (`maxres` down to `default`) |
| `formatChapters(chapters, format?, opts?)` | pure utility | Convert chapters to `text`, `lrc`, `srt`, `vtt`, `ffmetadata` (ffmpeg), or `json` |

<details>
<summary><strong>Audio &amp; Video Qualities</strong></summary>

<br/>

| Type | Accepted values &amp; aliases |
| --- | --- |
| **Audio** (`ytmp3`) | `320` (default), `256`, `128`, `mp3`, `m4a`, `best` |
| **Video** (`ytmp4`) | `144`, `240`, `360` (`sd`), `480`, `720` (`hd`), `1080` (`fhd` / `fullhd`), `1440` (`2k` / `qhd`), `2160` (`4k` / `uhd`), `4320` (`8k`), `best` (`highest`), `lowest` (`worst`) |
| **Unified** (`download`) | Any audio or video alias above, plus `bestaudio` |
| **All formats** (`ytmp4(url, null)` / `getAllFormats`) | Returns `video[]`, `audio[]`, `medias[]`, `downloads[]`, and `skipped[]` (formats over the 2 GB limit) |

</details>

<details>
<summary><strong>Common Options (<code>Options</code>)</strong></summary>

<br/>

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dir` | `string` | `'./'` | Output directory for suggested / saved files |
| `filename` | `string` | auto-slug | Custom filename inside `dir` |
| `save` | `boolean` | `false` | Stream the resolved file to disk |
| `exact` | `boolean` | `false` | `ytmp3`: fail with `404` if exact bitrate is unavailable |
| `fallback` | `boolean` | `false` | `ytmp4`: fall back to closest lower quality if unavailable |
| `async` | `boolean` | `false` | `ytmp4`: convert using the background jobs API |
| `pollMs` | `number` | `2000` | Polling interval in ms when waiting on a job |
| `maxWaitMs` | `number` | `600000` | Max wait duration in ms for a background job |
| `timeout` | `number` | `30000` | Per-request timeout in ms |
| `retries` | `number` | `2` | Retry count with linear backoff for transient errors |
| `baseUrl` | `string` | `https://ytdl-neww.vercel.app` | Override API base URL |
| `version` | `string` | `'v2'` | API version (`'v2'` or `'v1'`) |
| `onProgress` | `(p: Progress) => void` | — | Callback for conversion and download progress |

</details>

<details>
<summary><strong>Search Options (<code>SearchOptions</code>)</strong></summary>

<br/>

| Option | Values | Default |
| --- | --- | --- |
| `type` | `all`, `video`, `playlist`, `channel`, `short`, `live`, `movie` | `all` |
| `sort` | `relevance`, `date`, `views`, `rating` | `relevance` |
| `duration` | `any`, `short` (&lt;4m), `medium` (4–20m), `long` (&gt;20m) | `any` |
| `uploadDate` | `any`, `hour`, `today`, `week`, `month`, `year` | `any` |
| `limit` | `1` – `50` | `10` |
| `cursor` | `nextCursor` pagination token | — |
| `resolve` | `boolean` — attach `resolvedDownload` for the #1 hit | `false` |
| `quality` | Quality alias used when `resolve: true` | — |
| `raw` / `withMeta` | Return full structured response object instead of array | `false` |
| `cache` | Enable 15-minute in-memory cache (`clearSearchCache()` resets it) | `true` |

</details>

<details>
<summary><strong>Utility Helpers</strong></summary>

<br/>

`slugify(title, max?)` &nbsp;&middot;&nbsp; `buildPath(title, ext, dir?)` &nbsp;&middot;&nbsp; `extractVideoId(input)` &nbsp;&middot;&nbsp; `isYouTubeUrl(input)` &nbsp;&middot;&nbsp; `extractPlaylistId(input)` &nbsp;&middot;&nbsp; `parseChapters(description)` &nbsp;&middot;&nbsp; `formatDuration(seconds)` &nbsp;&middot;&nbsp; `parseDuration(text)` &nbsp;&middot;&nbsp; `formatBytes(bytes)` &nbsp;&middot;&nbsp; `thumbnails(id)`

`slugify` is fully Unicode-aware and preserves combining marks (Sinhala, Japanese, Arabic, etc.).

</details>

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="cli"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/terminal.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;CLI</h2>

Install globally (`npm i -g ytdl-lite`) or run via `npx ytdl-lite`:

```bash
# Audio (320 / 256 / 128 / m4a)
ytdl mp3 "https://youtu.be/dQw4w9WgXcQ" -q 320 --save -d ./music
ytdl mp3 "never gonna give you up" -q m4a --exact --save

# Video (144p through 8K, fallback, async job, or all formats)
ytdl mp4 "https://youtu.be/dQw4w9WgXcQ" -q 4k --fallback --async --save -d ./videos
ytdl mp4 "https://youtu.be/dQw4w9WgXcQ" -q all

# Unified smart downloader & format listing
ytdl dl "https://youtu.be/dQw4w9WgXcQ" -q best --save -o rick.mp4
ytdl all "https://youtu.be/dQw4w9WgXcQ" --type audio --pretty

# Metadata, search & autocomplete
ytdl info "https://youtu.be/dQw4w9WgXcQ" --pretty
ytdl search "lofi hip hop" -n 10 --type video --sort views --duration medium --pretty
ytdl search "believer imagine dragons" --resolve -q mp3
ytdl suggest "never gonna" --pretty

# Playlists & channels
ytdl playlist "PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" --all --pretty
ytdl playlist "PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" --save -q mp3 -c 3 -d ./playlist
ytdl channel "@RickAstleyYT" --tab videos --pretty

# Async conversion jobs & batch file download
ytdl job "https://youtu.be/dQw4w9WgXcQ" -q 2160p
ytdl job status <jobId>
ytdl job "https://youtu.be/dQw4w9WgXcQ" -q 2160p --wait --save -d ./4k
ytdl batch links.txt -q mp3 --save -c 4 -d ./downloads

# Pro workflows: quality matrix, bot size-budget planner, resilient downloader
ytdl compare "https://youtu.be/dQw4w9WgXcQ" --pretty
ytdl plan "https://youtu.be/dQw4w9WgXcQ" --max-mb 25 --resolve --pretty
ytdl smart "https://youtu.be/dQw4w9WgXcQ" -q 4k --save -d ./4k
ytdl thumb "https://youtu.be/dQw4w9WgXcQ" --save -d ./covers
ytdl export "PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" --format m3u --all -o playlist.m3u
ytdl watch "@RickAstleyYT" --tab videos --interval 60
```

> Omit `--pretty` to get clean JSON on `stdout` (progress bars render to `stderr` on TTYs, so piping to `jq` always stays clean).

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="recipes"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/layers.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Recipes</h2>

### 4K video via background async job

```js
const { ytmp4 } = require('ytdl-lite');

const file = await ytmp4('https://youtu.be/dQw4w9WgXcQ', '4k', {
  async: true,
  fallback: true,
  save: true,
  dir: './4k',
  onProgress: p => {
    if (p.stage === 'converting') console.log(`Converting: ${p.progress ?? 0}%`);
    if (p.stage === 'downloading') console.log(`Downloading: ${p.percent}%`);
  }
});

console.log('Saved to:', file.file, `(${file.size} bytes)`);
```

### Search and resolve the top hit in one request

```js
const { search } = require('ytdl-lite');

const res = await search('believer imagine dragons', {
  resolve: true,
  quality: 'mp3',
  limit: 3
});

console.log(res.results[0].title);
console.log(res.resolvedDownload.downloadUrl);
```

### Download an entire playlist with concurrency control

```js
const { downloadPlaylist } = require('ytdl-lite');

const summary = await downloadPlaylist('PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf', {
  quality: '320',
  concurrency: 3,
  limit: 25,
  save: true,
  dir: './playlist',
  onItem: item => {
    console.log(item.ok ? `OK   ${item.data.title}` : `FAIL ${item.error}`);
  }
});

console.log(`${summary.succeeded}/${summary.total} downloaded`);
```

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="configuration"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/settings.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Configuration</h2>

By default, all requests use `https://ytdl-neww.vercel.app/api/v2`. Override globally with environment variables or per call via `{ baseUrl, version }`:

```bash
export YTDL_API_BASE="https://ytdl-neww.vercel.app"
export YTDL_API_VERSION="v2"
```

```js
await getInfo('https://youtu.be/dQw4w9WgXcQ', {
  baseUrl: 'https://your-mirror.example.com',
  version: 'v2',
  timeout: 45000,
  retries: 3
});
```

<a id="error-handling"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/shield.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;Error handling</h2>

Every error thrown by `ytdl-lite` is an instance of `YTDLError` with a stable `.code` (and HTTP `.status` when applicable):

```js
const { ytmp4, YTDLError } = require('ytdl-lite');

try {
  await ytmp4('https://youtu.be/dQw4w9WgXcQ', '8k');
} catch (err) {
  if (err instanceof YTDLError) {
    console.error(err.code, err.status, err.message);
  }
}
```

| Code | Meaning |
| --- | --- |
| `INVALID_INPUT` | Missing or empty URL, query, or `jobId` |
| `INVALID_URL` | Non-YouTube URL or invalid playlist ID |
| `INVALID_QUALITY` | Unsupported audio/video quality string |
| `INVALID_TAB` | Invalid channel tab (use `videos`, `shorts`, `streams`, `playlists`) |
| `NO_RESULTS` | Search query returned no matches |
| `NOT_FOUND` | Requested video, exact bitrate, or resource returned HTTP 404 |
| `RATE_LIMITED` | API returned HTTP 429 |
| `CONCURRENCY_LIMIT` | Active heavy request already running on the API |
| `JOB_FAILED` | Background conversion job reported an error |
| `TIMEOUT` | Request or job polling exceeded timeout |
| `BAD_RESPONSE` | API returned invalid JSON or missing expected field |
| `NETWORK` / `API_ERROR` | Network failure or API-level error |

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

<a id="license"></a>
<h2><img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/icons/license.svg" width="22" height="22" align="absmiddle" alt=""/> &nbsp;License</h2>

Released under the [MIT License](LICENSE) &copy; [@DanuZz](https://github.com/dnuzi).

<br/>

<div align="center">
  <p>
    <a href="https://github.com/dnuzi/ytdl-lite">GitHub</a> &nbsp;&middot;&nbsp;
    <a href="https://www.npmjs.com/package/ytdl-lite">npm</a> &nbsp;&middot;&nbsp;
    <a href="https://github.com/dnuzi/ytdl-lite/issues">Issues</a> &nbsp;&middot;&nbsp;
    <a href="https://github.com/dnuzi/ytdl-lite/blob/main/CHANGELOG.md">Changelog</a> &nbsp;&middot;&nbsp;
    <a href="https://www.dnuz.top">Website</a>
  </p>
  <br/>
  <a href="https://github.com/dnuzi/ytdl-lite">
    <img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/footer.svg" alt="ytdl-lite v1.0.2 footer" width="100%"/>
  </a>
</div>
