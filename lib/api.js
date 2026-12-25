'use strict';

/**
 * lib/api.js — lightweight client for the ytdl-neww API (v2 by default).
 *
 * Configure via options ({ baseUrl, version, timeout, retries }) or env vars:
 *   YTDL_API_BASE    (default: https://ytdl-neww.vercel.app)
 *   YTDL_API_VERSION (default: v2)
 */

const { retry, sleep, UA } = require('./http');
const { YTDLError } = require('./errors');

const DEFAULT_BASE_URL = 'https://ytdl-neww.vercel.app';
const DEFAULT_VERSION = 'v2';

function getConfig(opts = {}) {
    const baseUrl = String(opts.baseUrl || process.env.YTDL_API_BASE || DEFAULT_BASE_URL).replace(/\/+$/, '');
    const version = String(opts.version || process.env.YTDL_API_VERSION || DEFAULT_VERSION).replace(/^\/+|\/+$/g, '');
    return {
        baseUrl,
        version,
        timeout: opts.timeout ?? 30000,
        retries: opts.retries ?? 2
    };
}

function buildApiUrl(endpoint, params = {}, opts = {}) {
    const { baseUrl, version } = getConfig(opts);
    const cleanEndpoint = String(endpoint).replace(/^\/+/, '');
    const url = new URL(`${baseUrl}/api/${version}/${cleanEndpoint}`);
    for (const [k, v] of Object.entries(params)) {
        if (v === undefined || v === null || v === '') continue;
        url.searchParams.set(k, String(v));
    }
    return url.toString();
}

/**
 * Send a GET request to the ytdl API and return the parsed JSON body.
 * Throws a typed YTDLError on HTTP, network, timeout, or API-level failures.
 */
async function apiGet(endpoint, params = {}, opts = {}) {
    const { timeout, retries } = getConfig(opts);
    const url = buildApiUrl(endpoint, params, opts);

    return retry(async () => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeout);
        try {
            const res = await fetch(url, {
                method: 'GET',
                headers: {
                    accept: 'application/json',
                    'user-agent': UA,
                    ...(opts.headers || {})
                },
                signal: ctrl.signal
            });

            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                throw new YTDLError(`API returned invalid JSON (HTTP ${res.status})`, {
                    code: 'BAD_RESPONSE',
                    status: res.status
                });
            }

            if (!res.ok || data?.success === false) {
                const msg = data?.error || data?.message || `API request failed (HTTP ${res.status})`;
                const code = data?.code || (res.status === 404 ? 'NOT_FOUND' : res.status === 429 ? 'RATE_LIMITED' : 'API_ERROR');
                const err = new YTDLError(msg, { code, status: res.status });
                // Don't retry client errors except 429/408
                if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
                    err._noRetry = true;
                }
                throw err;
            }

            return data;
        } catch (err) {
            if (err instanceof YTDLError) throw err;
            if (err.name === 'AbortError') {
                throw new YTDLError('API request timed out', { code: 'TIMEOUT', cause: err });
            }
            throw new YTDLError(err.message || 'Network error', { code: 'NETWORK', cause: err });
        } finally {
            clearTimeout(timer);
        }
    }, retries, 700, err => !err._noRetry);
}

/**
 * Simple helper to execute an array of items with bounded concurrency.
 */
async function runWithConcurrency(items, concurrency, fn) {
    const limit = Math.max(1, Math.min(Number(concurrency) || 3, 20));
    const results = new Array(items.length);
    let idx = 0;

    async function worker() {
        while (idx < items.length) {
            const current = idx++;
            results[current] = await fn(items[current], current);
        }
    }

    const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
    await Promise.all(workers);
    return results;
}

module.exports = {
    DEFAULT_BASE_URL,
    DEFAULT_VERSION,
    getConfig,
    buildApiUrl,
    apiGet,
    runWithConcurrency,
    sleep
};
