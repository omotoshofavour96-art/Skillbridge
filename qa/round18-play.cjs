const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errors=[]; p.on('pageerror', e=>errors.push(e.message));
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
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1500);
    if (/Module 3 · Making Sense of Research/.test(await p.locator('body').innerText())) break;
    const back = await vis(p.getByText('Back to all pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1200); }
  }
  let t = await p.locator('body').innerText();
  console.log('MODULES:', (t.match(/Module \d · [^\n]+/g)||[]).join(' | '));
  console.log('WEEKS:', (t.match(/\d+ wks · \d+ ?h/)||['?'])[0]);
  await p.screenshot({path:'qa/screenshots/10A-ux-roadmap.png'});
  console.log('BUTTONS:', (await p.locator('button:visible').allInnerTexts()).map(x=>x.replace(/\n/g,' ')).filter(Boolean).slice(0,60).join(' ~ '));
  const lesson = await vis(p.getByRole('button', { name: /What UX and UI|enrol in|open pathway|open lesson|start lesson|start learning/i }));
  if (lesson) { console.log('CLICK', await lesson.innerText()); await lesson.click(); await p.waitForTimeout(2500); }
  const again = !(await p.locator('iframe').count()) && await vis(p.getByRole('button', { name: /What UX and UI|open lesson|start lesson|continue learning|resume/i }));
  if (again) { console.log('CLICK2', await again.innerText()); await again.click(); await p.waitForTimeout(2500); }
  t = await p.locator('body').innerText();
  console.log('IFRAME:', await p.locator('iframe').first().getAttribute('src').catch(()=>null));
  console.log('NOTES:', ['Short notes','Think of it like this','Want a little more?','In your language'].map(x=>x+'='+t.includes(x)).join(', '));
  await p.screenshot({path:'qa/screenshots/10B-ux-lesson.png'});
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(800);
  await p.screenshot({path:'qa/screenshots/10C-mobile.png'});
  console.log('mobile overflow px:', await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth));
  console.log('ERRORS:', errors);
  await b.close();
})();
