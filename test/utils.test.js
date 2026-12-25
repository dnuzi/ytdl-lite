'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const y = require('../index');

test('extractVideoId handles all URL shapes', () => {
    const id = 'dQw4w9WgXcQ';
    for (const u of [
        `https://www.youtube.com/watch?v=${id}`, `https://youtu.be/${id}?t=5`,
        `https://youtube.com/shorts/${id}`, `https://www.youtube.com/embed/${id}`,
        `https://m.youtube.com/watch?feature=share&v=${id}`, `https://music.youtube.com/watch?v=${id}`
    ]) assert.equal(y.extractVideoId(u), id, u);
    assert.equal(y.extractVideoId('hello world'), null);
});

test('slugify / buildPath', () => {
    assert.equal(y.slugify('Lelena - Official Song!'), 'lelena-official-song');
    assert.equal(y.slugify('!!!'), 'download');
    assert.equal(y.slugify('සිංදුව ගීතය'), 'සිංදුව-ගීතය');
    assert.equal(y.buildPath('My Song', 'mp3'), './my-song.mp3');
    assert.equal(y.buildPath('My Song', 'mp4', './out'), './out/my-song.mp4');
});

test('duration helpers', () => {
    assert.equal(y.formatDuration(83), '1:23');
    assert.equal(y.formatDuration(3725), '1:02:05');
    assert.equal(y.parseDuration('1:02:05'), 3725);
});

test('input validation', async () => {
    await assert.rejects(() => y.ytmp4('https://youtu.be/dQw4w9WgXcQ', '999'), { code: 'INVALID_QUALITY' });
    await assert.rejects(() => y.ytmp3('https://youtu.be/dQw4w9WgXcQ', 'flac'), { code: 'INVALID_QUALITY' });
    await assert.rejects(() => y.ytmp3(''), { code: 'INVALID_INPUT' });
    await assert.rejects(() => y.getLink('x', 'flac'), { code: 'INVALID_QUALITY' });
    await assert.rejects(() => y.getChannel('@test', { tab: 'invalid' }), { code: 'INVALID_TAB' });
    await assert.rejects(() => y.startJob(''), { code: 'INVALID_INPUT' });
    await assert.rejects(() => y.getJob(''), { code: 'INVALID_INPUT' });
    await assert.rejects(() => y.batchDownload([]), { code: 'INVALID_INPUT' });
});

test('v2 quality constants and aliases', () => {
    assert.ok(y.VIDEO_QUALITIES.includes('144'));
    assert.ok(y.VIDEO_QUALITIES.includes('2160'));
    assert.ok(y.VIDEO_QUALITIES.includes('4320'));
    assert.ok(y.AUDIO_QUALITIES.includes('320'));
    assert.ok(y.AUDIO_QUALITIES.includes('m4a'));
    assert.equal(y.QUALITY_ALIASES['4k'], '2160');
    assert.equal(y.QUALITY_ALIASES['8k'], '4320');
    assert.equal(y.QUALITY_ALIASES['2k'], '1440');
    assert.equal(y.DEFAULT_BASE_URL, 'https://ytdl-neww.vercel.app');
    assert.equal(y.DEFAULT_VERSION, 'v2');
});

test('ESM wrapper exposes the same API', async () => {
    const esm = await import('../index.mjs');
    assert.equal(esm.ytmp3, y.ytmp3);
    assert.equal(esm.download, y.download);
    assert.equal(esm.getAllFormats, y.getAllFormats);
    assert.equal(esm.getChannel, y.getChannel);
    assert.equal(esm.suggest, y.suggest);
    assert.equal(esm.startJob, y.startJob);
    assert.equal(esm.waitForJob, y.waitForJob);
    assert.equal(esm.batchDownload, y.batchDownload);
    assert.equal(esm.default, y);
});

test('playlist id + chapters', () => {
    assert.equal(y.extractPlaylistId('https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf'), 'PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf');
    assert.equal(y.extractPlaylistId('https://youtu.be/dQw4w9WgXcQ?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf'), 'PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf');
    assert.equal(y.extractPlaylistId('hello'), null);
    const ch = y.parseChapters('Intro text\n0:00 Intro\n1:30 - Verse\n1:02:05 Outro');
    assert.deepEqual(ch.map(c => c.seconds), [0, 90, 3725]);
    assert.deepEqual(y.parseChapters('no chapters here'), []);
});

test('serializePlaylist exports m3u, csv, md, txt, json', () => {
    const sample = {
        id: 'PL123',
        title: 'Test Mix',
        author: 'Rick',
        items: [
            { index: 1, id: 'dQw4w9WgXcQ', title: 'Track, One', author: 'Rick', duration: '3:33', seconds: 213, url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }
        ]
    };
    const m3u = y.serializePlaylist(sample, 'm3u');
    assert.match(m3u, /#EXTM3U/);
    assert.match(m3u, /#EXTINF:213,Rick - Track, One/);
    const csv = y.serializePlaylist(sample, 'csv');
    assert.match(csv, /"Track, One"/);
    const md = y.serializePlaylist(sample, 'md');
    assert.match(md, /\| 1 \| Track, One \|/);
    assert.equal(y.serializePlaylist(sample, 'txt').trim(), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    assert.equal(JSON.parse(y.serializePlaylist(sample, 'json')).title, 'Test Mix');
    assert.throws(() => y.serializePlaylist(sample, 'xml'), { code: 'INVALID_FORMAT' });
});

test('formatChapters exports lrc, srt, vtt, ffmetadata', () => {
    const ch = [
        { time: '0:00', seconds: 0, title: 'Intro' },
        { time: '1:30', seconds: 90, title: 'Drop' }
    ];
    assert.match(y.formatChapters(ch, 'lrc'), /\[01:30\.00\]Drop/);
    assert.match(y.formatChapters(ch, 'srt', { totalSeconds: 180 }), /00:00:00,000 --> 00:01:30,000/);
    assert.match(y.formatChapters(ch, 'vtt', { totalSeconds: 180 }), /^WEBVTT/);
    assert.match(y.formatChapters(ch, 'ffmetadata', { title: 'Mix' }), /;FFMETADATA1/);
    assert.throws(() => y.formatChapters(ch, 'ass'), { code: 'INVALID_FORMAT' });
});

test('createQueue lifecycle', () => {
    const q = y.createQueue({ concurrency: 2 });
    assert.equal(q.getStatus().concurrency, 2);
    assert.equal(q.getStatus().paused, false);
    q.pause();
    assert.equal(q.getStatus().paused, true);
    q.resume();
    assert.equal(q.getStatus().paused, false);
    assert.equal(q.clear(), 0);
});
