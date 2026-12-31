const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8091/');
  const res = await p.evaluate(async () => {
    const target = 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=wn4gBoAzTmA');
    try {
      const r = await fetch(target);
      const j = await r.json();
      return { ok: r.ok, author: j.author_name, title: j.title };
    } catch (e) {
      return { ok: false, error: String(e).slice(0, 120) };
    }
  });
  console.log('BROWSER FETCH:', JSON.stringify(res));
  await b.close();
})();
