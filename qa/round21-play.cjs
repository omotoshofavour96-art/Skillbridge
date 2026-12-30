const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('New QA');
  await p.locator('#signup-email').fill('newqa-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }
  const pw = await vis(p.getByText('Pathways', { exact: false })); if (pw) { await pw.click(); await p.waitForTimeout(2000); }
  const all = await p.locator('body').innerText();
  const names = ['Graphic Design','Frontend Web','Backend Development','Data Analysis','Product & UX','Data Storytelling','Cybersecurity','Video Editing','Mobile App','Animation','E-book','AI Automation'];
  console.log('PATHWAY CARDS:', names.filter(n=>all.includes(n)).length, '/ 12');
  const targets = [['MOBILE', /Module 3 · Data, State and Offline/], ['ANIMATION', /Module 2 · Technique/], ['EBOOK', /Module 4 · Production/]];
  for (const t of targets) {
    const back = await vis(p.getByText('Back to all pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1200); }
    const prev = p.getByRole('button', { name: /preview roadmap/i });
    const n = await prev.count(); let found=false;
    for (let i=0;i<n;i++){
      await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1300);
      const txt = await p.locator('body').innerText();
      if (t[1].test(txt)) {
        console.log(t[0]+':', (txt.match(/(\d+) modules/)||[,'?'])[1], 'modules ·', (txt.match(/(\d+) wks · (\d+)h/)||[,'?']).slice(1).join(' / '));
        found=true; break;
      }
      const bk = await vis(p.getByText('Back to all pathways', { exact: false })); if (bk) { await bk.click(); await p.waitForTimeout(1100); }
    }
    if(!found) console.log(t[0]+': not found');
  }
  const start = await vis(p.getByRole('button', { name: /start first lesson|start lesson|resume/i }));
  if (start) { await start.click().catch(()=>{}); await p.waitForTimeout(2500); }
  const lt = await p.locator('body').innerText();
  console.log('SHORT NOTES:', lt.includes('Short notes'), '| RELATE:', lt.includes('Think of it like this'), '| VIDEO:', await p.locator('iframe').count());
  await p.screenshot({ path: 'qa/screenshots/9W-new-pathways.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  await b.close();
})();
