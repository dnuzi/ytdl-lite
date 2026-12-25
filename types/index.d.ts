export type AudioQuality = '320' | '256' | '128' | 'mp3' | 'm4a' | 'best';
export type VideoQuality = '144' | '240' | '360' | '480' | '720' | '1080' | '1440' | '2160' | '4320';
export type VideoQualityAlias =
  | VideoQuality
  | `${VideoQuality}p`
  | 'sd' | 'hd' | 'fhd' | 'fullhd' | '2k' | 'qhd' | '4k' | 'uhd' | '8k'
  | 'best' | 'highest' | 'lowest' | 'worst';
export type ChannelTab = 'videos' | 'shorts' | 'streams' | 'playlists';
export type Format = AudioQuality | VideoQuality;

export interface ApiOptions {
  /** Override API base URL (or set YTDL_API_BASE). Default: https://ytdl-neww.vercel.app */
  baseUrl?: string;
  /** API version (or set YTDL_API_VERSION). Default: v2 */
  version?: 'v2' | 'v1' | string;
  timeout?: number;
  retries?: number;
}

export interface Progress {
  stage: 'converting' | 'downloading';
  jobId?: string;
  progress?: number | null;
  status?: string;
  downloaded?: number;
  total?: number;
  percent?: number | null;
  speed?: number;
  etaSeconds?: number | null;
  raw?: unknown;
}

export interface Options extends ApiOptions {
  /** Directory used for the suggested / saved file path. Default "./" */
  dir?: string;
  /** Optional custom filename inside dir. */
  filename?: string;
  /** Also download the file to disk. */
  save?: boolean;
  /** Fail with 404 if the exact MP3 bitrate is unavailable. */
  exact?: boolean;
  /** Fall back to the closest lower MP4 quality if target is unavailable. */
  fallback?: boolean;
  /** Use background async jobs API for MP4 conversion (2K/4K/8K or long videos). */
  async?: boolean;
  pollMs?: number;
  maxWaitMs?: number;
  saveTimeout?: number;
  onProgress?: (p: Progress) => void;
}

export interface SearchOptions extends ApiOptions {
  limit?: number;
  type?: 'all' | 'video' | 'playlist' | 'channel' | 'short' | 'live' | 'movie';
  sort?: 'relevance' | 'date' | 'views' | 'rating';
  duration?: 'any' | 'short' | 'medium' | 'long';
  uploadDate?: 'any' | 'hour' | 'today' | 'week' | 'month' | 'year';
  cursor?: string;
  resolve?: boolean;
  quality?: string;
  cache?: boolean;
  raw?: boolean;
  withMeta?: boolean;
}

export interface SearchResult {
  kind: string;
  id: string;
  videoId?: string;
  url: string;
  title: string;
  author: string;
  channel: string;
  channelId: string;
  channelUrl: string;
  duration: string;
  seconds: number;
  views: string;
  viewCount: number | null;
  publishedText: string | null;
  description: string;
  thumbnail: string;
  thumbnails: unknown;
  isLive: boolean;
  isShort: boolean;
  badges: string[];
  api: unknown;
}

export interface SearchResponse {
  status: true;
  mode: string;
  query: string;
  filters: Record<string, string> | null;
  estimatedResults: number | null;
  count: number;
  nextCursor: string | null;
  resolvedDownload: Record<string, unknown> | null;
  videos: SearchResult[];
  shorts: SearchResult[];
  playlists: SearchResult[];
  channels: SearchResult[];
  results: SearchResult[];
}

export interface Thumbnails { default: string; medium: string; high: string; standard: string; maxres: string }
export interface Chapter { time: string; seconds: number; title: string }

export interface FormatEntry {
  quality: string;
  label: string;
  badge?: string | null;
  kind?: 'video' | 'audio' | string;
  type?: string;
  ext: string;
  height?: number | null;
  bitrate?: number | null;
  fps?: number | null;
  hdr?: boolean;
  filesize?: string | number | null;
  filesizeHuman?: string | null;
  filesizeBytes?: number | null;
  url?: string | null;
  downloadUrl?: string | null;
  path?: string;
}

export interface VideoInfo {
  status: true;
  id: string;
  videoId: string;
  url: string;
  title: string;
  author: string;
  channel: string;
  duration: string;
  seconds: number;
  views: number | null;
  playlistId: string | null;
  thumbnail: string;
  thumbnails: Thumbnails;
  thumbnailList: Array<{ url: string; width: number; height: number }>;
  bestVideo: FormatEntry | null;
  bestAudio: FormatEntry | null;
  counts: Record<string, number> | null;
  video: FormatEntry[];
  audio: FormatEntry[];
  formats: FormatEntry[];
  requestId: string | null;
}

export interface PlaylistItem {
  index: number;
  id: string;
  videoId: string;
  url: string;
  title: string;
  author: string;
  channel: string;
  channelId: string;
  channelUrl: string;
  duration: string;
  seconds: number;
  views: string | null;
  publishedText: string | null;
  thumbnail: string;
  isLive: boolean;
  isShort: boolean;
  api: unknown;
}

export interface PlaylistInfo {
  status: true;
  id: string;
  url: string;
  title: string;
  description: string;
  author: string;
  authorUrl: string;
  videoCount: number;
  videoCountText: string | null;
  viewsText: string | null;
  totalSeconds: number;
  thumbnail: string;
  thumbnails: Array<{ url: string; width: number; height: number }>;
  hasMore: boolean;
  nextCursor: string | null;
  count: number;
  items: PlaylistItem[];
  videos: PlaylistItem[];
  requestId: string | null;
}

export interface ChannelInfo {
  status: true;
  id: string;
  channelId: string;
  title: string;
  handle: string;
  url: string;
  description: string;
  subscribersText: string | null;
  videoCountText: string | null;
  avatar: string;
  thumbnails: Array<{ url: string; width: number; height: number }>;
  tab: ChannelTab;
  count: number;
  nextCursor: string | null;
  items: SearchResult[];
  requestId: string | null;
}

export interface DownloadResult {
  status: true;
  id: string;
  videoId: string;
  title: string;
  author: string;
  channel: string;
  duration: string;
  seconds: number;
  thumbnail: string;
  thumbnails: Thumbnails;
  url: string;
  downloadUrl: string;
  quality: string;
  label: string;
  type: 'audio' | 'video';
  ext: string;
  bitrate: number | null;
  filesize: string | null;
  expiresAt: string | null;
  expiresIn: number | null;
  requestId: string | null;
  path: string;
  file?: string;
  size?: number;
}

export interface AllFormatsResult {
  status: true;
  id: string;
  videoId: string;
  title: string;
  author: string;
  channel: string;
  duration: string;
  seconds: number;
  thumbnail: string;
  thumbnails: Thumbnails;
  video: FormatEntry[];
  audio: FormatEntry[];
  medias: FormatEntry[];
  downloads: FormatEntry[];
  skipped: unknown[];
  requestId: string | null;
}

export interface JobResponse {
  jobId: string;
  pollUrl?: string;
  status?: string;
  progress?: number;
  done?: boolean;
  downloadUrl?: string;
  [key: string]: unknown;
}

export interface BatchItemResult {
  ok: boolean;
  index: number;
  input: string;
  data?: DownloadResult;
  error?: string;
  code?: string;
}

export interface BatchResult {
  total: number;
  succeeded: number;
  failed: number;
  results: BatchItemResult[];
}

export interface QualityComparisonItem {
  quality: string;
  label: string;
  kind: 'video' | 'audio' | string;
  ext: string;
  height: number | null;
  bitrate: number | null;
  fps: number | null;
  hdr: boolean;
  tooLarge: boolean;
  filesizeBytes: number | null;
  filesize: string | null;
  mbPerMinute: number | null;
}

export interface QualityComparison {
  status: true;
  id: string;
  title: string;
  channel: string;
  duration: string;
  seconds: number;
  video: QualityComparisonItem[];
  audio: QualityComparisonItem[];
  recommendations: {
    bestOverall: QualityComparisonItem | null;
    bestMobile: QualityComparisonItem | null;
    smallestVideo: QualityComparisonItem | null;
    bestUnder50MB: QualityComparisonItem | null;
    bestUnder25MB: QualityComparisonItem | null;
    bestAudio: QualityComparisonItem | null;
  };
}

export interface DownloadPlan {
  status: true;
  id: string;
  title: string;
  duration: string;
  constraints: {
    maxSizeMB: number | null;
    prefer: 'video' | 'audio';
    minHeight: number | null;
    maxHeight: number | null;
  };
  fits: boolean;
  fallbackToAudio: boolean;
  selected: QualityComparisonItem | null;
  alternatives: QualityComparisonItem[];
  download?: DownloadResult;
}

export interface QueueStatus {
  paused: boolean;
  concurrency: number;
  pending: number;
  active: number;
  completed: number;
  failed: number;
}

export interface DownloadQueue {
  add(input: string, quality?: string, opts?: Options): Promise<DownloadResult>;
  pause(): void;
  resume(): void;
  clear(): number;
  getStatus(): QueueStatus;
  on(event: string, listener: (...args: unknown[]) => void): this;
  off(event: string, listener: (...args: unknown[]) => void): this;
  once(event: string, listener: (...args: unknown[]) => void): this;
}

export interface ChannelWatcher {
  checkNow(): Promise<SearchResult[]>;
  getSeenIds(): string[];
  stop(): void;
}

export interface ExportPlaylistResult {
  status: true;
  id: string;
  title: string;
  format: string;
  count: number;
  content: string;
  file: string | null;
}

export interface BestThumbnailResult {
  status: true;
  id: string;
  quality: 'maxres' | 'standard' | 'high' | 'medium' | 'default' | string;
  url: string;
  width: number;
  height: number;
  all: Thumbnails;
  file?: string;
  size?: number;
}

export function ytmp3(input: string, quality?: AudioQuality, opts?: Options): Promise<DownloadResult>;
export function ytmp4(input: string, quality: null, opts?: Options): Promise<AllFormatsResult>;
export function ytmp4(input: string, quality?: VideoQualityAlias, opts?: Options): Promise<DownloadResult>;
export function download(input: string, quality?: string, opts?: Options): Promise<DownloadResult>;
export function smartDownload(input: string, quality?: string, opts?: Options & { maxSizeMB?: number; prefer?: 'video' | 'audio'; maxAttempts?: number }): Promise<DownloadResult>;
export function compareQualities(input: string, opts?: ApiOptions): Promise<QualityComparison>;
export function planDownload(input: string, opts?: Options & { maxSizeMB?: number; prefer?: 'video' | 'audio'; minHeight?: number; maxHeight?: number; resolveUrl?: boolean }): Promise<DownloadPlan>;
export function createQueue(options?: { concurrency?: number; defaults?: Options }): DownloadQueue;
export function watchChannel(channelInput: string, opts?: ApiOptions & { tab?: ChannelTab; intervalMs?: number; seenIds?: string[]; onNewVideo?: (video: SearchResult, channel: ChannelInfo) => void; onError?: (err: Error) => void }): ChannelWatcher;
export function serializePlaylist(playlist: PlaylistInfo, format?: 'm3u' | 'm3u8' | 'csv' | 'md' | 'markdown' | 'txt' | 'json'): string;
export function exportPlaylist(input: string, format?: 'm3u' | 'm3u8' | 'csv' | 'md' | 'markdown' | 'txt' | 'json', opts?: ApiOptions & { limit?: number; all?: boolean; cursor?: string; output?: string; dir?: string; save?: boolean }): Promise<ExportPlaylistResult>;
export function getBestThumbnail(input: string, opts?: ApiOptions & { save?: boolean; dir?: string; output?: string; filename?: string }): Promise<BestThumbnailResult>;
export function formatChapters(chapters: Chapter[], format?: 'text' | 'youtube' | 'lrc' | 'srt' | 'vtt' | 'webvtt' | 'ffmetadata' | 'ffmpeg' | 'json', opts?: { totalSeconds?: number; title?: string; artist?: string }): string;
export function getAllFormats(input: string, opts?: Options & { type?: 'all' | 'video' | 'audio'; qualities?: string[] | string }): Promise<AllFormatsResult>;
export const ytall: typeof getAllFormats;
export function search(query: string, opts: SearchOptions & { raw: true }): Promise<SearchResponse>;
export function search(query: string, opts: SearchOptions & { resolve: true }): Promise<SearchResponse>;
export function search(query: string, opts?: SearchOptions): Promise<SearchResult[]>;
export function suggest(query: string, opts?: ApiOptions): Promise<string[]>;
export function getInfo(input: string, opts?: ApiOptions): Promise<VideoInfo>;
export function getPlaylist(input: string, opts?: ApiOptions & { limit?: number; all?: boolean; cursor?: string }): Promise<PlaylistInfo>;
export function downloadPlaylist(input: string, opts?: Options & { limit?: number; all?: boolean; quality?: string; concurrency?: number; onItem?: (item: BatchItemResult) => void }): Promise<BatchResult & { status: true; playlist: { id: string; title: string; author: string; videoCount: number; url: string } }>;
export function getChannel(input: string, opts?: ApiOptions & { tab?: ChannelTab; cursor?: string }): Promise<ChannelInfo>;
export function startJob(url: string, quality?: string, opts?: ApiOptions): Promise<JobResponse>;
export function getJob(jobId: string, opts?: ApiOptions): Promise<JobResponse>;
export function waitForJob(urlOrJobId: string, quality?: string, opts?: Options): Promise<JobResponse>;
export function batchDownload(inputs: string[], opts?: Options & { quality?: string; concurrency?: number; onItem?: (item: BatchItemResult) => void }): Promise<BatchResult>;
export function resolve(input: string, opts?: ApiOptions): Promise<SearchResult>;
export function getLink(videoUrl: string, format?: string, opts?: Options): Promise<string>;
export function saveFile(url: string, filePath: string, opts?: Pick<Options, 'onProgress' | 'saveTimeout'>): Promise<{ file: string; size: number }>;
export function clearSearchCache(): void;

export const FORMATS: string[];
export const AUDIO_QUALITIES: AudioQuality[];
export const VIDEO_QUALITIES: VideoQuality[];
export const QUALITY_ALIASES: Record<string, string>;
export const CHANNEL_TABS: ChannelTab[];
export const EXPORT_FORMATS: string[];
export const DEFAULT_BASE_URL: string;
export const DEFAULT_VERSION: string;

export class YTDLError extends Error {
  code: string; status?: number; cause?: unknown;
}

export function slugify(title?: string, max?: number): string;
export function buildPath(title: string, ext: 'mp3' | 'mp4' | 'm4a' | string, dir?: string): string;
export function extractVideoId(input: string): string | null;
export function isYouTubeUrl(input: string): boolean;
export function extractPlaylistId(input: string): string | null;
export function parseChapters(description: string): Chapter[];
export function formatDuration(seconds: number): string;
export function parseDuration(text: string): number;
export function formatBytes(bytes: number): string;
export function thumbnails(id: string): Thumbnails;

declare const ytdl: {
  ytmp3: typeof ytmp3;
  ytmp4: typeof ytmp4;
  download: typeof download;
  smartDownload: typeof smartDownload;
  compareQualities: typeof compareQualities;
  planDownload: typeof planDownload;
  createQueue: typeof createQueue;
  watchChannel: typeof watchChannel;
  serializePlaylist: typeof serializePlaylist;
  exportPlaylist: typeof exportPlaylist;
  getBestThumbnail: typeof getBestThumbnail;
  formatChapters: typeof formatChapters;
  getAllFormats: typeof getAllFormats;
  ytall: typeof ytall;
  search: typeof search;
  suggest: typeof suggest;
  getInfo: typeof getInfo;
  getPlaylist: typeof getPlaylist;
  downloadPlaylist: typeof downloadPlaylist;
  getChannel: typeof getChannel;
  startJob: typeof startJob;
  getJob: typeof getJob;
  waitForJob: typeof waitForJob;
  batchDownload: typeof batchDownload;
  resolve: typeof resolve;
  getLink: typeof getLink;
  saveFile: typeof saveFile;
  clearSearchCache: typeof clearSearchCache;
  FORMATS: typeof FORMATS;
  AUDIO_QUALITIES: typeof AUDIO_QUALITIES;
  VIDEO_QUALITIES: typeof VIDEO_QUALITIES;
  QUALITY_ALIASES: typeof QUALITY_ALIASES;
  CHANNEL_TABS: typeof CHANNEL_TABS;
  DEFAULT_BASE_URL: typeof DEFAULT_BASE_URL;
  DEFAULT_VERSION: typeof DEFAULT_VERSION;
  YTDLError: typeof YTDLError;
  slugify: typeof slugify;
  buildPath: typeof buildPath;
  extractVideoId: typeof extractVideoId;
  isYouTubeUrl: typeof isYouTubeUrl;
  extractPlaylistId: typeof extractPlaylistId;
  parseChapters: typeof parseChapters;
  formatDuration: typeof formatDuration;
  parseDuration: typeof parseDuration;
  formatBytes: typeof formatBytes;
  thumbnails: typeof thumbnails;
};
export default ytdl;
