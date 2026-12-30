const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('Design QA');
  await p.locator('#signup-email').fill('gdbg-' + Date.now() + '@skillbridge.test');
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
  const prev = p.getByRole('button', { name: /preview roadmap/i });
  const n = await prev.count();
  for (let i=0;i<n;i++){
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1600);
    const tt = await p.locator('body').innerText();
    if (/Module 2 · Research & Usability Testing/.test(tt)) { console.log('FOUND FE AT', i); break; }
    const back = await vis(p.getByText('Back to all pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1300); }
  }
  const t = await p.locator('body').innerText();
  console.log('--- PAGE (first 1800 chars) ---');
  const idx=t.indexOf('Product & UX Design');console.log('---');console.log('HEADER:', (t.match(/Product & UX Design/)||['NO'])[0]);
  console.log('MODULES:', (t.match(/(\d+) modules/)||[,'?'])[1], '| WEEKS:', (t.match(/(\d+) wks · (\d+)h/)||[,'?']).slice(1).join(' / '));
  console.log('NEW:', ['Module 3 · Structure, Flows & Words','Module 4 · Interface & Prototyping','Module 5 · Measure & Improve','Module 6 · Handoff & Career'].map(x=>t.includes(x)).join(','));
  console.log('LESSONS SHOWN:', (t.match(/\d+ lessons/g)||[]).slice(0,8).join(', '));
  const lt = await vis(p.getByText('What UX Design Actually Is', { exact: false })); if (lt) { await lt.click().catch(()=>{}); await p.waitForTimeout(2500); const l = await p.locator('body').innerText(); console.log('LESSON PAGE:', ['Short notes','Key takeaways','Transcript','Quick Challenge'].map(x=>l.includes(x)).join(','), '| iframes:', await p.locator('iframe').count(), '| embed:', (l.match(/youtube-nocookie/)||[''])[0] ? 'yes':'n/a'); }
  console.log('LEVELS:', (t.match(/Level \d · [^\n]{3,38}/g)||[]).slice(0,8).join(' | '));
  await b.close();
})();
