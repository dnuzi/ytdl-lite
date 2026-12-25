'use strict';

/**
 * ytdl-lite v1.0.2 — zero-dependency YouTube downloader, search & metadata client.
 * Powered by the ytdl-neww v2 API (https://ytdl-neww.vercel.app/api/v2).
 *
 *   const { ytmp3, ytmp4, download, smartDownload, getAllFormats,
 *           compareQualities, planDownload, createQueue, watchChannel,
 *           exportPlaylist, getBestThumbnail, formatChapters,
 *           search, suggest, getInfo, getPlaylist, getChannel,
 *           startJob, getJob, waitForJob } = require('ytdl-lite');
 */

const { ytmp3 } = require('./lib/ytmp3');
const { ytmp4 } = require('./lib/ytmp4');
const { getInfo, resolve } = require('./lib/info');
const { getPlaylist } = require('./lib/playlist');
const { getChannel, CHANNEL_TABS } = require('./lib/channel');
const { search, suggest, clearSearchCache } = require('./lib/search');
const { startJob, getJob, waitForJob } = require('./lib/jobs');
const { batchDownload, downloadPlaylist } = require('./lib/batch');
const {
    compareQualities,
    planDownload,
    smartDownload,
    createQueue,
    watchChannel
} = require('./lib/smart');
const {
    serializePlaylist,
    exportPlaylist,
    getBestThumbnail,
    formatChapters,
    EXPORT_FORMATS
} = require('./lib/extras');
const {
    getLink,
    download,
    getAllFormats,
    ytall,
    saveFile,
    FORMATS,
    AUDIO_QUALITIES,
    VIDEO_QUALITIES,
    QUALITY_ALIASES
} = require('./lib/download');
const { DEFAULT_BASE_URL, DEFAULT_VERSION } = require('./lib/api');
const { YTDLError } = require('./lib/errors');
const utils = require('./lib/utils');

module.exports = {
    // high-level
    ytmp3, ytmp4, download, smartDownload, getAllFormats, ytall,
    getInfo, getPlaylist, downloadPlaylist, getChannel,
    search, suggest, batchDownload,
    // pro / smart workflows
    compareQualities, planDownload, createQueue, watchChannel,
    // exporters & media helpers
    serializePlaylist, exportPlaylist, getBestThumbnail, formatChapters,
    // async conversion jobs
    startJob, getJob, waitForJob,
    // building blocks
    resolve, getLink, saveFile, clearSearchCache,
    // constants / errors
    FORMATS, AUDIO_QUALITIES, VIDEO_QUALITIES, QUALITY_ALIASES, CHANNEL_TABS, EXPORT_FORMATS,
    DEFAULT_BASE_URL, DEFAULT_VERSION, YTDLError,
    // utilities
    slugify: utils.slugify,
    buildPath: utils.buildPath,
    extractVideoId: utils.extractVideoId,
    isYouTubeUrl: utils.isYouTubeUrl,
    extractPlaylistId: utils.extractPlaylistId,
    parseChapters: utils.parseChapters,
    formatDuration: utils.formatDuration,
    parseDuration: utils.parseDuration,
    formatBytes: utils.formatBytes,
    thumbnails: utils.thumbnails
};
