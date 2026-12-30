const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const msgs=[];
  p.on('response', async r => { if (r.url().includes('/auth/v1/')) { let t=''; try{ t=(await r.text()).slice(0,200);}catch(e){} console.log('AUTH', r.status(), r.url().split('/auth/v1/')[1], t); } }); p.on('console', m => msgs.push(m.type()+': '+m.text().slice(0,120)));
  p.on('pageerror', e => msgs.push('PAGEERROR '+String(e).slice(0,160)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(600);
  await p.locator('#signup-name').fill('Dbg Seven');
  await p.locator('#signup-email').fill('dbg7x@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  const inputs = await p.locator('input').evaluateAll(els => els.map(e => `${e.id||e.type}:${e.type==='checkbox'?e.checked:e.value}`));
  console.log('INPUTS BEFORE:', JSON.stringify(inputs));
  const role = p.getByText(/I am here to learn/i); console.log('role matches:', await role.count());
  for (let i=0;i<await role.count();i++){ const v=await role.nth(i).isVisible().catch(()=>false); console.log(' role', i, 'visible', v); if (v) await role.nth(i).click().catch(()=>{}); }
  const boxes = p.locator('input[type="checkbox"]'); 
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  const btn = p.getByRole('button', { name: /create free account/i });
  console.log('btn disabled?', await btn.isDisabled().catch(()=>'n/a'));
  await btn.click().catch(e=>console.log('click err', String(e).slice(0,80)));
  await p.waitForTimeout(9000);
  const alerts = await p.locator('[role="alert"], .error, [class*="error"], [class*="Error"]').evaluateAll(els => els.filter(e=>e.offsetParent).map(e=>e.innerText.trim().slice(0,160)));
  console.log('ALERTS:', JSON.stringify(alerts));
  console.log('URL+STORAGE:', p.url(), Object.keys(await p.evaluate(() => localStorage)).join(','));
  console.log('MSGS:', JSON.stringify(msgs.slice(0,8)));
  await b.close();
})();
