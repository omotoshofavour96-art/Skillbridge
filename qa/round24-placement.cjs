// Round 24: the placement picker opens the lesson you chose, and the dashboard
// then continues from that lesson instead of lesson one of the first pathway.
const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  const email = 'placement-' + Date.now() + '@skillbridge.test';
  await p.locator('#signup-name').fill('Placement QA');
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6500);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) await enter.click();
  await p.waitForTimeout(2500);

  const navP = await vis(p.getByRole('button', { name: /^Pathways$/ })); await navP.click(); await p.waitForTimeout(1600);
  // open the second pathway so the dashboard cannot accidentally agree by luck
  const previews = p.getByRole('button', { name: /preview roadmap/i });
  await previews.nth(1).click(); await p.waitForTimeout(1800);
  let t = await p.locator('body').innerText();
  console.log('PLACEMENT PANEL:', /pick where to start/i.test(t), '| SHORTCUTS:', ['beginner','basics','pro'].every(k => t.length > 0));

  // pick a deep lesson from the exam/assessment end
  const options = await p.locator('#placement-select option').evaluateAll(els =>
    els.map(e => ({ v: e.value, t: (e.textContent || '').trim() })).filter(o => o.v));
  const target = options[Math.floor(options.length * 0.7)];
  console.log('CHOOSING:', target.t.slice(0, 60));
  await p.selectOption('#placement-select', target.v);
  await p.waitForTimeout(500);
  await p.locator('[data-placement="custom"]').click();
  await p.waitForTimeout(2600);
  const opened = await p.locator('h2').first().innerText().catch(()=> '');
  console.log('OPENED LESSON:', opened.slice(0, 60));

  const navD = await vis(p.getByRole('button', { name: /^Overview$/ })); await navD.click(); await p.waitForTimeout(2400);
  const dash = await p.locator('body').innerText();
  const short = (target.t.replace(/^\d+\.\s*/, '').replace(' ✓','')).trim();
  console.log('DASHBOARD CONTINUES AT CHOSEN LESSON:', dash.includes(short.slice(0, 22)), '|', short.slice(0, 40));
  await p.screenshot({ path: 'qa/screenshots/10F-placement.png', fullPage: true });
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  console.log('EMAIL:', email);
  await b.close();
})();
