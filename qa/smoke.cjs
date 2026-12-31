const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e))); p.on('console', m=>m.type()==='error'&&errs.push(m.text().slice(0,160)));
  await p.goto((process.env.QA_URL || 'http://127.0.0.1:8080') + '/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500);
  const t = await p.locator('body').innerText();
  console.log('BODY:', t.split('\n').filter(l=>l.trim()).slice(0,6).join(' | ').slice(0,200));
  const labels = await p.locator('button, [role="tab"]').evaluateAll(els => els.filter(e=>e.offsetParent).map(e=>(e.innerText||'').trim().slice(0,32)));
  console.log('BUTTONS:', JSON.stringify(labels.slice(0,10)));
  console.log('ERRORS:', errs.slice(0,3));
  await b.close();
})();
