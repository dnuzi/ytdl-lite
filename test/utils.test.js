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
