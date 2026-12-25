<div align="center">

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/banner.svg" alt="ytdl-lite" width="100%"/>

<br/>

[![npm](https://img.shields.io/npm/v/ytdl-lite?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/ytdl-lite)
[![downloads](https://img.shields.io/npm/dm/ytdl-lite?style=for-the-badge&logo=npm&color=7c5cff)](https://www.npmjs.com/package/ytdl-lite)
[![node](https://img.shields.io/node/v/ytdl-lite?style=for-the-badge&logo=node.js&color=339933)](https://nodejs.org)
[![types](https://img.shields.io/badge/types-included-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](#-typescript)
[![deps](https://img.shields.io/badge/dependencies-0-00d4ff?style=for-the-badge)](package.json)
[![license](https://img.shields.io/badge/license-MIT-ffb86b?style=for-the-badge)](LICENSE)

**Fast, zero-dependency YouTube downloader, search & metadata client for Node.js.**
<br/>144p–8K MP4 · 320/256/128 MP3 · M4A · Playlists · Channels · Async Jobs · Batch · CLI

[Install](#-install) · [Quick start](#-quick-start) · [API](#-api-reference) · [CLI](#-cli) · [License](#-license)

</div>

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

## ✨ What's new in v1.0.2

- **No scrapers inside** — all built-in scrapers removed in favor of the clean `https://ytdl-neww.vercel.app/api/v2/*` engine (configurable via `baseUrl` / `YTDL_API_BASE`).
- **Full quality range** — MP4 from `144p` up to `2K (1440p)`, `4K (2160p)`, and `8K (4320p)`, plus `320`, `256`, `128` kbps MP3 and `M4A`.
- **Unified `download()` & `getAllFormats()` (`ytall`)** — resolve any quality alias or grab every available format in one call.
- **Advanced search & autocomplete** — filter by `type`, `sort`, `duration`, `uploadDate`, paginate with `cursor`, resolve the #1 hit with `resolve: true`, and get suggestions via `suggest()`.
- **Channel & playlist tools** — `getChannel()` (`videos`, `shorts`, `streams`, `playlists`), `getPlaylist()` with auto-pagination, and `downloadPlaylist()`.
- **Async conversion jobs** — `startJob()`, `getJob()`, and `waitForJob()` for 2K/4K/8K or long videos (`ytmp4(url, '4k', { async: true })`).
- **Batch downloading** — `batchDownload(urls, { concurrency: 3, save: true })`.
- **Upgraded CLI** — new `dl`, `all`, `suggest`, `channel`, `job`, `batch` commands, `--pretty` mode, speed/ETA progress bar.

<img src="https://raw.githubusercontent.com/dnuzi/ytdl-lite/main/assets/divider.svg" width="100%" alt=""/>

## 📦 Install

```bash
npm  install ytdl-lite
pnpm add     ytdl-lite
yarn add     ytdl-lite
bun  add     ytdl-lite
```

> Requires **Node.js ≥ 18**.

## 🚀 Quick start

```js
const {
  ytmp3, ytmp4, download, getAllFormats,
  search, suggest, getInfo, getPlaylist,
  getChannel, startJob, getJob, waitForJob,
  batchDownload, downloadPlaylist
} = require('ytdl-lite');
// ESM: import { ytmp3, ytmp4, ... } from 'ytdl-lite';

const URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

// Audio: 320 | 256 | 128 | mp3 | m4a
const song = await ytmp3(URL, '320');
console.log(song.downloadUrl, song.filesize);

// Save directly to disk with speed & ETA progress
await ytmp3('never gonna give you up', '320', {
  save: true,
  dir: './music',
  onProgress: p => p.percent != null && console.log(`${p.percent}%`)
});

// Video: 144 | 240 | 360 | 480 | 720 | 1080 | 1440 (2k) | 2160 (4k) | 4320 (8k) | best | lowest
const hd = await ytmp4(URL, '4k', { fallback: true });

// Unified smart downloader
const best = await download(URL, 'best');

// Every available format in one call
const all = await getAllFormats(URL, { type: 'all' });

// Full metadata + format list without building a file
const info = await getInfo(URL);

// Search with filters + autocomplete
const results = await search('lofi hip hop', { type: 'all', sort: 'views', limit: 10 });
const hints = await suggest('never gonna');

// Channel & playlist
const ch = await getChannel('@RickAstleyYT', { tab: 'videos' });
const pl = await getPlaylist('PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf', { all: true });

// Async job for 2K/4K/8K or long videos
const job = await waitForJob(URL, '2160p', {
  onProgress: p => console.log(p.progress, p.status)
});

// Batch download
const batch = await batchDownload([URL, 'believer imagine dragons'], {
  quality: 'mp3',
  concurrency: 2,
  save: true,
  dir: './downloads'
});
```

## ⚙️ Configuration

All API calls target `https://ytdl-neww.vercel.app/api/v2` by default. You can override this per call or with environment variables:

```bash
export YTDL_API_BASE=https://ytdl-neww.vercel.app
export YTDL_API_VERSION=v2
```

## 🧰 CLI

```bash
ytdl mp3      <url|query> [-q 320|256|128|m4a] [--exact] [--save] [-d ./music]
ytdl mp4      <url|query> [-q 144..4320|2k|4k|8k|best|lowest|all] [--fallback] [--async] [--save] [-d ./videos]
ytdl dl       <url|query> [-q best|4k|1080p|720p|mp3|320|m4a] [--save] [-d ./]
ytdl all      <url|query> [--type all|video|audio] [--qualities 2160p,1080p,MP3_320]
ytdl info     <url|query> [--pretty]
ytdl search   <query> [-n 10] [--type all] [--sort views] [--duration medium] [--date week] [--resolve]
ytdl suggest  <query> [--pretty]
ytdl playlist <url|id> [-n 100 | --all] [--save] [-q mp3] [-c 3] [-d ./playlist]
ytdl channel  <@handle|url|id> [--tab videos|shorts|streams|playlists] [--pretty]
ytdl job      <url> [-q 4k] [--wait] [--save] [-d ./]
ytdl job      status <jobId>
ytdl batch    <links.txt> [-q mp3] [--save] [-c 3] [-d ./downloads]
```

Pass `--pretty` for readable terminal output or omit it for clean JSON (great for piping to `jq`).

## 📄 License

MIT © [@DanuZz](https://github.com/dnuzi)
