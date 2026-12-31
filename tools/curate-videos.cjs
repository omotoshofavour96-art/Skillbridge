// Curate verified official YouTube videos for a pathway.
// usage: node tools/curate-videos.cjs specs.json out.json
const fs = require('fs');

const ALLOW = [
  'freecodecamp','expo','react native','meta','react','codevolution','net ninja','programming with mosh',
  'academind','fireship','flutter','google for developers','android developers','apple developer',
  'firebase','supabase','notjust.dev','sonny sangha','software mansion','callstack','js mastery',
  'hitesh choudhary','webscoop','dave gray','traversy media','javascript mastery','undirected',
  'theo - t3.gg','kevin powell','dev ed','codedamn','hackernoon','engineer man','ben awad',
  'alan becker','blender','blender guru','adobe','school of motion','ben marriott','jake in motion',
  'eyedesyn','motion design school','gfx mentor','mobox graphics','video copilot','lottiefiles',
  'polyfjord','grant abbitt','cg cookie','surfaced studio','andrew price','derek elliott','corridor crew',
  'brandon sanderson','reedsy','kindlepreneur','self publishing','dave chesson','grahl','writers digest',
  'the creative penn','kindle direct publishing','amazon kdp','joe bunting','ali abdaal','abba','studypie',
  'gumroad','paystack','draft2digital','book launchers','mandi lynn','sara cannon','journey to billions'
];

const decode = (s) => s.replace(/\\u0026/g, '&').replace(/\\"/g, '"').replace(/\s+/g, ' ').trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function search(q, attempt = 0) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAQ%253D%253D`;
  let html;
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36' }, signal: AbortSignal.timeout(20000) });
    html = await res.text();
  } catch (e) {
    if (attempt < 4) { await sleep(2500 * (attempt + 1)); return search(q, attempt + 1); }
    console.log('  search failed:', q, String(e.message));
    return [];
  }
  const out = [];
  const re = /"videoRenderer":\{"videoId":"([\w-]{11})"[\s\S]*?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.){4,120})"/g;
  let m;
  while ((m = re.exec(html)) && out.length < 12) out.push({ id: m[1], title: decode(m[2]) });
  const seen = new Set();
  return out.filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true)));
}

async function oembed(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) return null;
    const j = await r.json();
    return { id, title: j.title, channel: j.author_name, ok: true };
  } catch { return null; }
}

(async () => {
  const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const results = fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
  for (const s of specs) {
    if (results[s.id] && results[s.id].length) { console.log(`${s.id} cached`); continue; }
    await sleep(900);
    const cands = await search(s.q);
    const picks = [];
    for (const c of cands) {
      if (picks.length >= 8) break;
      const o = await oembed(c.id);
      if (o) picks.push({ ...o, searchTitle: c.title });
    }
    const scored = picks.map((p) => {
      const ch = p.channel.toLowerCase();
      const allowHit = ALLOW.some((a) => ch.includes(a));
      const titleHit = s.kw.some((k) => p.title.toLowerCase().includes(k.toLowerCase()));
      return { ...p, score: (allowHit ? 2 : 0) + (titleHit ? 2 : 0) };
    }).sort((a, b) => b.score - a.score);
    results[s.id] = scored;
    fs.writeFileSync(process.argv[3], JSON.stringify(results, null, 1));
    console.log(`${s.id} (${s.q}) -> ${scored.length} verified`);
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(results, null, 1));
})();
