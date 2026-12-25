'use strict';
/** Live manual test (needs internet): node test.js */
const ytdl = require('./index');
const URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

const step = async (name, fn) => {
    console.log(`\n[ ${name} ]`);
    try { console.log(await fn()); } catch (e) { console.error('  FAILED:', e.code, e.message); }
};

(async () => {
    await step('info', async () => {
        const i = await ytdl.getInfo(URL);
        return `${i.title} — ${i.channel} (${i.duration}) | bestVideo=${i.bestVideo?.label}, bestAudio=${i.bestAudio?.label}`;
    });
    await step('suggest', async () => await ytdl.suggest('never gonna'));
    await step('search', async () => (await ytdl.search('lofi hip hop', { limit: 3, sort: 'views' })).map(r => `${r.title} (${r.duration})`));
    await step('channel', async () => {
        const c = await ytdl.getChannel('@RickAstleyYT', { tab: 'videos' });
        return `${c.title} (${c.handle}) — ${c.items.length} items`;
    });
    await step('playlist', async () => {
        const p = await ytdl.getPlaylist('https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf', { limit: 5 });
        return `${p.title} (${p.videoCount} videos) -> ${p.items.map(i => i.title).slice(0, 3).join(' | ')}`;
    });
    await step('ytmp3 320', async () => (await ytdl.ytmp3(URL, '320')).downloadUrl);
    await step('ytmp4 720p', async () => (await ytdl.ytmp4(URL, '720p')).downloadUrl);
    await step('download best', async () => (await ytdl.download(URL, 'best')).label);
    await step('ytall', async () => {
        const all = await ytdl.getAllFormats(URL, { type: 'audio' });
        return all.audio.map(a => a.label).join(', ');
    });
})();
