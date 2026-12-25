'use strict';

/**
 * lib/jobs.js — non-blocking async conversion jobs API
 * (/api/v2/jobs/start and /api/v2/jobs/:jobId) for 2K/4K/8K and long videos.
 */

const { apiGet, sleep } = require('./api');
const { YTDLError } = require('./errors');
const { extractVideoId, canonicalUrl } = require('./utils');

/**
 * Start a background conversion job via /api/v2/jobs/start.
 * @param {string} url  YouTube URL
 * @param {string} [quality='2160p']
 * @param {object} [opts]
 */
async function startJob(url, quality = '2160p', opts = {}) {
    const raw = String(url ?? '').trim();
    if (!raw) throw new YTDLError('A YouTube URL is required', { code: 'INVALID_INPUT' });
    const id = extractVideoId(raw);
    const targetUrl = id ? canonicalUrl(id) : raw;

    const data = await apiGet('jobs/start', { url: targetUrl, quality }, opts);
    if (!data.jobId) {
        throw new YTDLError('API did not return a jobId', { code: 'BAD_RESPONSE' });
    }
    return data;
}

/**
 * Check status of an existing conversion job via /api/v2/jobs/:jobId.
 * @param {string} jobId
 * @param {object} [opts]
 */
async function getJob(jobId, opts = {}) {
    const id = String(jobId ?? '').trim();
    if (!id) throw new YTDLError('A jobId is required', { code: 'INVALID_INPUT' });
    return apiGet(`jobs/${encodeURIComponent(id)}`, {}, opts);
}

/**
 * Start a job (or poll an existing jobId) until `done === true`.
 * Emits `{ stage: 'converting', jobId, progress, status, raw }` via `opts.onProgress`.
 */
async function waitForJob(urlOrJobId, quality = '2160p', opts = {}) {
    const pollMs = opts.pollMs ?? 2000;
    const maxWaitMs = opts.maxWaitMs ?? 10 * 60 * 1000;
    const isUrl = /^https?:\/\//i.test(String(urlOrJobId)) || Boolean(extractVideoId(String(urlOrJobId)));

    let jobId = String(urlOrJobId).trim();
    if (isUrl) {
        const started = await startJob(jobId, quality, opts);
        jobId = started.jobId;
        if (started.done && started.downloadUrl) return started;
        if (opts.onProgress) {
            opts.onProgress({
                stage: 'converting',
                jobId,
                progress: started.progress ?? 0,
                status: started.status || 'queued',
                raw: started
            });
        }
    }

    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
        const state = await getJob(jobId, opts);
        if (opts.onProgress) {
            opts.onProgress({
                stage: 'converting',
                jobId,
                progress: state.progress ?? null,
                status: state.status || (state.done ? 'done' : 'processing'),
                raw: state
            });
        }
        if (state.error || state.status === 'failed' || state.status === 'error') {
            throw new YTDLError(state.error || state.message || 'Conversion job failed', { code: 'JOB_FAILED' });
        }
        if (state.done) {
            return state.result ? { ...state, ...state.result } : state;
        }
        await sleep(pollMs);
    }

    throw new YTDLError(`Job ${jobId} timed out after ${Math.round(maxWaitMs / 1000)}s`, { code: 'TIMEOUT' });
}

module.exports = { startJob, getJob, waitForJob };
