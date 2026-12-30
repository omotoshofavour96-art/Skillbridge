const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByRole('tab', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('Cyber QA');
  await p.locator('#signup-email').fill('cyqa-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);} 
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1600); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(3000); }
  const pw = await vis(p.getByText('Pathways', { exact: false })); if (pw) { await pw.click(); await p.waitForTimeout(2000); }
  const txt = await p.locator('body').innerText();
  const names = ['Graphic Design','Frontend Web','Backend Development','Data Analysis','Product & UX','Data Storytelling','Cybersecurity','AI Automation'];
  console.log('PATHWAY CARDS:', names.map(n => n.split(' ')[0] + ':' + txt.includes(n)).join(' '));
  console.log('COUNT FOUND:', names.filter(n => txt.includes(n)).length, '/ 8');
  const prev = p.getByRole('button', { name: /preview roadmap/i });
  let ok=false;
  for (let i=0;i<await prev.count();i++){
    if (!(await prev.nth(i).isVisible().catch(()=>false))) continue;
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1400);
    if (await vis(p.getByText(/What Threat Intelligence Actually Is|Pyramid of Pain/))) { ok=true; break; }
    const back = await vis(p.getByText('Back to all pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1300); }
  }
  console.log('CYBER ROADMAP:', ok);
  const pageTxt = await p.locator('body').innerText();
  console.log('TI PRESENT:', (await p.locator('body').innerText()).includes('Threat Intelligence'));
  console.log('MODULE TITLES:', (pageTxt.match(/Track · [A-Za-z &,]+/g)||[]).slice(0,9).join(' | '));
  console.log('UNITS:', (pageTxt.match(/Progress \(0\/(\d+)/)||[,'?'])[1], '| MODULES:', (pageTxt.match(/(\d+) modules/)||[,'?'])[1], '| WEEKS:', (pageTxt.match(/(\d+) wks · (\d+)h/)||[,'?']).slice(1).join(' / '));
  const start = await vis(p.getByRole('button', { name: /start first lesson/i }));
  if (start) { await start.click().catch(()=>{}); await p.waitForTimeout(3000); }
  const ifr = p.locator('iframe');
  console.log('IFRAMES:', await ifr.count());
  for (let i=0;i<await ifr.count();i++) console.log('  src:', await ifr.nth(i).getAttribute('src'));
  const h = await p.locator('h1, h2').first().innerText().catch(()=>'');
  console.log('LESSON:', h.trim().slice(0,60));
  await p.screenshot({ path: 'qa/screenshots/9N-ti-track.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
