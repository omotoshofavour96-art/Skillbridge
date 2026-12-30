const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(500);
  await p.locator('#signup-name').fill('Dbg Six');
  await p.locator('#signup-email').fill('dbgsix-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  const t1 = await p.locator('body').innerText();
  console.log('AFTER SIGNUP:', t1.split('\n').filter(l=>l.trim()).slice(0,10).join(' | ').slice(0,300));
  for (let i=0;i<6;i++){ const next = await vis(p.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i })); if (!next) break; if (!(await next.isEnabled().catch(()=>false))) break; await next.click().catch(()=>{}); await p.waitForTimeout(1200); }
  await (await vis(p.getByText('Pathways', { exact: false })))?.click(); await p.waitForTimeout(1800);
  const labels = await p.locator('button').evaluateAll(els => els.filter(e => e.offsetParent).map(e => (e.innerText||'').trim().slice(0,40)));
  console.log('BUTTONS:', JSON.stringify(labels));
  const txt0 = await p.locator('body').innerText();
  console.log('HEAD:', txt0.split('\n').slice(0,12).join(' | ').slice(0,400));
  const prev = p.getByRole('button', { name: /preview roadmap/i });
  console.log('preview buttons:', await prev.count());
  for (let i=0;i<Math.min(await prev.count(),8);i++){
    if (!(await prev.nth(i).isVisible().catch(()=>false))) continue;
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1400);
    const txt = await p.locator('body').innerText();
    console.log('--- click', i, '| heading:', txt.split('\n').slice(0,3).join(' / ').slice(0,90));
    console.log('   has Pivot Tables?', txt.includes('Pivot Tables in Ten Minutes'), '| has A Story Is a Decision?', txt.includes('A Story Is a Decision'), '| lessons visible:', (txt.match(/min/g)||[]).length);
    const back = await vis(p.getByText('Pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1300); }
  }
  await b.close();
})();
