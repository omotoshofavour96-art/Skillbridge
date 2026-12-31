// Two modes, both honest:
//  A. video mode — the player reports in and the meter waits for real playback
//     (press play). Nothing accrues from simply having the page open.
//  B. reading mode (low-bandwidth) — the lesson is text, so engaged reading time
//     accrues and unlocks at 60%.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const MODE = process.env.MODE || 'video';
const JOIN = 'Graphic Design & Brand Identity';
const openNavTo = async (p, label) => {
  const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
  await p.waitForTimeout(3500);
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(1000); }
  await p.locator('#signup-name').fill(`Mode ${MODE}`);
  await p.locator('#signup-email').fill(`mode-${MODE}-${Date.now()}@skillbridge.test`);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({ force: true }).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(7000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400); }
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /Enter SkillBridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(3000); }

  await openNavTo(p, 'Pathways');
  const cards = p.locator('article');
  for (let i=0;i<await cards.count();i++){ const art=cards.nth(i); const txt=(await art.innerText().catch(()=>''))||'';
    const btn=await vis(art.getByRole('button',{name:/^(Join free|Saved)$/})); if(!btn) continue;
    const label=(await btn.innerText().catch(()=>'')).trim(); const isTarget=txt.includes(JOIN);
    if(isTarget&&label==='Join free'){ await btn.click().catch(()=>{}); await p.waitForTimeout(1400);} 
    if(!isTarget&&label==='Saved'){ await btn.click().catch(()=>{}); await p.waitForTimeout(1400);} }

  await openNavTo(p, 'Tutor sessions');
  const watch = await vis(p.getByRole('button', { name: /Watch their free lesson/i }));
  await watch.click(); await p.waitForTimeout(5000);

  if (MODE === 'reading') {
    const lw = await vis(p.getByRole('button', { name: /^Text-first$/i }));
    if (lw) { await lw.click(); await p.waitForTimeout(2500); console.log('LOW-BANDWIDTH TOGGLED'); }
    else console.log('LOW-BANDWIDTH CONTROL NOT FOUND');
  }

  for (let i=0;i<5;i++) {
    await p.waitForTimeout(14000);
    const body = await p.locator('body').innerText();
    const m = body.match(/(\d+:\d\d) of (\d+:\d\d) · (\d+)%/) || body.match(/(\d+:\d\d) played — this tutor is unlocked/);
    console.log(`t+${(i+1)*14}s:`, m ? m[0] : '(none)');
    if (i === 0) console.log('PRESS-PLAY HINT:', /Press play — the meter counts the video/.test(body));
    if (/this tutor is unlocked/i.test(body)) break;
  }
  await p.screenshot({ path: `qa/screenshots/19D-mode-${MODE}.png` });
  await openNavTo(p, 'Tutor sessions');
  const body = await p.locator('body').innerText();
  console.log('UNLOCKED IN SESSIONS:', /Ready to book/i.test(body));
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  await b.close();
})();
