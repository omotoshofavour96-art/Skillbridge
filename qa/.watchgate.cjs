// Round 41: you may only book a tutor whose free lesson you have finished.
// One learner, one session, two visits to Tutor sessions:
//   1. joined Graphic Design, has watched nothing  -> tutor locked, no request form,
//      amber "One lesson first" panel instead.
//   2. opens that tutor's lesson, marks it complete -> tutor moves to "Ready to book"
//      and the request form appears, pre-addressed to that tutor.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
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
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);

  // ---- sign up
  let ready = false;
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) { ready = true; break; }
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) ||
               (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  await p.locator('#signup-name').fill('Watcher Learner');
  await p.locator('#signup-email').fill(`watch-${Date.now()}@skillbridge.test`);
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
  const enter = await vis(p.getByRole('button', { name: /Enter SkillBridge/i }));
  if (enter) { await enter.click(); await p.waitForTimeout(3000); }

  // ---- join exactly one pathway
  await openNavTo(p, 'Pathways');
  const cards = p.locator('article');
  for (let i = 0; i < await cards.count(); i++) {
    const art = cards.nth(i);
    const txt = (await art.innerText().catch(() => '')) || '';
    const btn = await vis(art.getByRole('button', { name: /^(Join free|Saved)$/ }));
    if (!btn) continue;
    const label = (await btn.innerText().catch(() => '')).trim();
    const isTarget = txt.includes(JOIN);
    if (isTarget && label === 'Join free') { await btn.click().catch(() => {}); await p.waitForTimeout(1400); }
    if (!isTarget && label === 'Saved') { await btn.click().catch(() => {}); await p.waitForTimeout(1400); }
  }

  // ---- visit 1: nothing watched yet
  await openNavTo(p, 'Tutor sessions');
  let body = await p.locator('body').innerText();
  console.log('VISIT 1 — locked section:', /Finish their lesson to unlock a session/i.test(body));
  console.log('VISIT 1 — ready section absent:', !/Ready to book/i.test(body));
  console.log('VISIT 1 — request form absent:', !/3 · Tell /.test(body));
  console.log('VISIT 1 — one-lesson panel:', /One lesson first, then you can book/i.test(body));
  console.log('VISIT 1 — roster blocked too:', /Not booking yet — no free lesson to watch/i.test(body));
  const head1 = p.getByText('2 · Choose your tutor').first();
  await head1.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  await p.screenshot({ path: 'qa/screenshots/18A-gate-locked.png' });

  // ---- watch the lesson and mark it complete
  const watch = await vis(p.getByRole('button', { name: /Watch their free lesson/i }));
  if (!watch) { console.log('NO WATCH BUTTON'); } else {
    await watch.click();
    await p.waitForTimeout(4500);
    const mark = await vis(p.getByRole('button', { name: /Mark complete/i }));
    console.log('LESSON OPENED, MARK COMPLETE FOUND:', Boolean(mark));
    if (mark) { await mark.click(); await p.waitForTimeout(2500); }
  }

  // ---- visit 2: now bookable
  await openNavTo(p, 'Tutor sessions');
  body = await p.locator('body').innerText();
  console.log('VISIT 2 — ready section:', /Ready to book/i.test(body));
  console.log('VISIT 2 — unlocked note:', /You finished “/.test(body));
  console.log('VISIT 2 — request form present:', /3 · Tell /.test(body));
  console.log('VISIT 2 — form heading:', (body.match(/3 · Tell [^\n]*/) || ['(none)'])[0]);
  const head2 = p.getByText('2 · Choose your tutor').first();
  await head2.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  await p.screenshot({ path: 'qa/screenshots/18B-gate-unlocked.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
