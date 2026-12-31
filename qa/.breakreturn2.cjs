// Round 43: the five-minute breather ends by itself and drops the learner into
// their lesson workspace — no "back to learning" press. Opened from the
// DASHBOARD on purpose: the return must land on the lesson, not the dashboard.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(1000); }
  await p.locator('#signup-name').fill('Break Return');
  await p.locator('#signup-email').fill(`break-return-${Date.now()}@skillbridge.test`);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({ force: true }).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(7000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400); }
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /Enter SkillBridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(4000); }

  const openNavTo = async (label) => {
    const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
    if (burger) { await burger.click(); await p.waitForTimeout(900); }
    await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
    await p.waitForTimeout(3500);
  };
  await openNavTo('Lesson Player');
  const htmlA = await p.content();
  console.log('ON LESSON VIEW:', /data-watch-key/.test(htmlA));

  const openBreak = (await vis(p.getByRole('button', { name: /^Break$/i }))) || (await vis(p.getByRole('button', { name: /Open gentle break reminder/i })));
  await openBreak.click();
  await p.waitForTimeout(1200);
  console.log('RETURN NOTE:', (await p.locator('[data-break-return]').innerText().catch(()=>'(none)')).trim());

  // The learner says they are ready before the five minutes are up.
  const ready = await vis(p.getByRole('button', { name: /I am ready now/i }));
  await ready.click();
  await p.waitForTimeout(700);
  console.log('FINISHED STATE WITHOUT WAITING:', /Break complete/.test(await p.locator('body').innerText()));
  await p.waitForTimeout(3200);
  const body1 = await p.locator('body').innerText();
  console.log('MODAL GONE:', (await p.locator('[role="dialog"]').count()) === 0);
  console.log('STILL IN THE LESSON:', /data-watch-key/.test(await p.content()));
  console.log('TOAST:', (body1.match(/Break over[^\n]*/) || ['(none)'])[0]);
  await p.screenshot({ path: 'qa/screenshots/20D-break-return-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
