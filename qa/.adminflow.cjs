// Round 35: prove that an account holding the admin role — and only that account —
// sees the review console. Phase 1 creates a normal learner account and stores its
// session; the operator then promotes it in the database; phase 2 reloads the app and
// checks the account now lands on the console while ordinary learners never do.
const { chromium } = require('playwright');
const fs = require('fs');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const STATE = 'qa/.admin-state.json';
const PHASE = process.env.PHASE || 'create';

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    storageState: PHASE === 'check' ? STATE : undefined,
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  // The landing hero and the auth sheet can swap while auth resolves, so keep
  // hunting for the sign-up form for a few seconds instead of clicking blind.
  let ready = false;
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) { ready = true; break; }
    const ca = await vis(p.getByRole('button', { name: /create account/i })) ||
               await vis(p.getByText(/^Create account$/i));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  console.log('PHASE1 SIGNUP FORM READY:', ready);
  if (PHASE === 'create') {
    if (!ready) { console.log('NO SIGNUP FORM'); console.log('BODY:', (await p.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 250)); await b.close(); return; }
    const email = 'admincheck-' + Date.now() + '@skillbridge.test';
    await p.locator('#signup-name').fill('Bridge Keeper');
    await p.locator('#signup-email').fill(email);
    await p.locator('#signup-password').fill('Bridge2026learn');
    await (await vis(p.getByText(/I am here to learn/i)))?.click();
    const boxes = p.locator('input[type="checkbox"]');
    for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
    await p.getByRole('button', { name: /create free account/i }).click();
    await p.waitForTimeout(7000);
    for (let s = 0; s < 8; s++) {
      const n = await vis(p.getByRole('button', { name: /^continue$|^next$|^finish$|open my|show me|build my/i }));
      if (!n) break;
      if (!(await n.isEnabled().catch(() => false))) {
        const c = p.locator('button:not([disabled])');
        for (let j = 0; j < await c.count(); j++) {
          const t = (await c.nth(j).innerText().catch(() => '')).trim();
          if (!t || /^back$|^continue$|^skip/i.test(t)) continue;
          if (!(await c.nth(j).isVisible().catch(() => false))) continue;
          await c.nth(j).click().catch(() => {});
          await p.waitForTimeout(300);
        }
        const cb = await vis(p.locator('input[type="checkbox"]:not(:checked)'));
        if (cb) await cb.check({ force: true }).catch(() => {});
        await p.waitForTimeout(400);
      }
      if (!(await n.isEnabled().catch(() => false))) break;
      await n.click().catch(() => {});
      await p.waitForTimeout(1500);
    }
    const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i }));
    if (enter) { await enter.click(); await p.waitForTimeout(3000); }
    const body = await p.locator('body').innerText();
    console.log('PHASE1 EMAIL:', email);
    console.log('PHASE1 LANDED ON DASHBOARD:', /Learning overview|Quick challenge|Up next/i.test(body));
    console.log('PHASE1 SEES ADMIN:', /\bAdmin\b/.test(body));
    await ctx.storageState({ path: STATE });
    console.log('PHASE1 STATE SAVED:', fs.existsSync(STATE));
  } else {
    for (let i = 0; i < 3; i++) { await p.waitForTimeout(2500); }
    const body = await p.locator('body').innerText();
    console.log('PHASE2 MENTIONS ADMIN CONSOLE:', /Admin|Review queue|Lesson review/i.test(body));
    console.log('PHASE2 TABS:', ['Learner', 'Tutor', 'Admin'].filter((x) => new RegExp('\\b' + x + '\\b').test(body)).join(' | '));
    console.log('PHASE2 REVIEW QUEUE VISIBLE:', /Lesson review queue|Pending|Approve/i.test(body));
    console.log('PHASE2 BODY HEAD:', body.replace(/\n+/g, ' / ').slice(0, 320));
    await p.screenshot({ path: 'qa/screenshots/12F-admin-console.png', fullPage: false });
  }
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
