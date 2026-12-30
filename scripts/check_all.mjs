// Checks every lesson video against YouTube oEmbed. Usage: node scripts/check_all.mjs <bundled seed module>
const m = await import(process.argv[2]);
const out = [];
const ids = [...new Set(m.LESSONS.filter((l) => l.video).map((l) => l.video.id))];
for (let i = 0; i < ids.length; i += 10)
  await Promise.all(ids.slice(i, i + 10).map(async (id) => {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`).catch(() => ({ status: 'net' }));
    if (r.status !== 200) out.push([id, r.status, m.LESSONS.filter((l) => l.video?.id === id).map((l) => l.id)]);
  }));
console.log('lessons', m.LESSONS.length, '| with video', m.LESSONS.filter((l) => l.video?.id).length, '| unique', ids.length, '| broken', JSON.stringify(out));
