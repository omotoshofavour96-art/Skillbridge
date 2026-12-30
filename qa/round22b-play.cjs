// Verifies the mentor desk: an admin account confirms a learner's paid request.
// The admin code is read from the environment so it is never written to the repo.
const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const code = process.env.ADMIN_CODE;
  if (!code) { console.log('SKIP: no ADMIN_CODE in environment'); return; }
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('Mentor Desk QA');
  await p.locator('#signup-email').fill('desk-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  const adminRadio = p.locator('input[name="account-role"][value="admin"]');
  await adminRadio.check().catch(async () => { console.log('no admin radio'); });
  await p.waitForTimeout(500);
  if (await p.locator('#signup-code').count()) await p.locator('#signup-code').fill(code);
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(7000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ }));
  if (!nav) { console.log('ADMIN NAV: missing — account may not have admin role'); console.log('ERRORS:', errs.slice(0,2)); await b.close(); return; }
  await nav.click(); await p.waitForTimeout(3000);
  let t = await p.locator('body').innerText();
  console.log('MENTOR DESK VISIBLE:', /Mentor desk/.test(t));
  const pending = /Payment recorded/.test(t);
  console.log('SEES PAID REQUEST:', pending);
  if (pending) {
    await p.getByPlaceholder('2027-01-08T17:00').first().fill('2027-01-09T18:00');
    await p.getByPlaceholder('Meeting link').first().fill('https://meet.example.com/skillbridge-mentor');
    await p.getByPlaceholder('Note to the learner').first().fill('Confirmed — send your two case studies 24 hours before we meet.');
    await p.getByRole('button', { name: /Confirm & book/i }).first().click();
    await p.waitForTimeout(4500);
    t = await p.locator('body').innerText();
    console.log('CONFIRMED:', /Confirmed/.test(t), '| MEETING LINK:', /Join the session/.test(t));
    await p.screenshot({ path: 'qa/screenshots/9Y-mentor-desk.png', fullPage: true });
  }
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  await b.close();
})();
