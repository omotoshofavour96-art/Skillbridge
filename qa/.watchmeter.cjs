// Round 42: watched means played, not just claimed.
// A one-minute tutor lesson needs 45 seconds of counted time. This signs up a
// learner, joins the pathway, opens the lesson, and watches the meter climb to
// the threshold — then confirms Tutor sessions unlocks on its own.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const JOIN = 'Graphic Design & Brand Identity';
const WAIT = Number(process.env.WAIT_SECONDS || 60);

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

  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) ||
               (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  await p.locator('#signup-name').fill('Meter Learner');
  await p.locator('#signup-email').fill(`meter-${Date.now()}@skillbridge.test`);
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

  await openNavTo(p, 'Tutor sessions');
  let body = await p.locator('body').innerText();
  console.log('LOCKED BEFORE WATCHING:', /Watch their lesson to unlock a session/i.test(body));
  console.log('FORM ABSENT BEFORE WATCHING:', !/3 · Tell /.test(body));

  const watch = await vis(p.getByRole('button', { name: /Watch their free lesson/i }));
  await watch.click();
  await p.waitForTimeout(5000);
  body = await p.locator('body').innerText();
  const meter = body.match(/(\d+:\d\d) of (\d+:\d\d) · (\d+)%/);
  console.log('METER AT START:', meter ? meter[0] : '(none)');
  await p.screenshot({ path: 'qa/screenshots/19A-meter-start.png' });

  // Watch it climb.
  for (const step of [15, 30, 45]) {
    await p.waitForTimeout(step === 15 ? 12000 : 15000);
    body = await p.locator('body').innerText();
    const m = body.match(/(\d+:\d\d) of (\d+:\d\d) · (\d+)%/) || body.match(/(\d+:\d\d) played — this tutor is unlocked/);
    console.log(`AFTER ~${step}s:`, m ? m[0] : '(none)');
    if (/this tutor is unlocked/i.test(body)) break;
  }
  body = await p.locator('body').innerText();
  console.log('UNLOCKED MESSAGE:', /this tutor is unlocked/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/19B-meter-done.png' });

  await openNavTo(p, 'Tutor sessions');
  body = await p.locator('body').innerText();
  console.log('READY TO BOOK NOW:', /Ready to book/i.test(body));
  console.log('FORM PRESENT NOW:', /3 · Tell /.test(body));
  console.log('FORM HEADING:', (body.match(/3 · Tell [^\n]*/) || ['(none)'])[0]);
  const head = p.getByText('2 · Choose your tutor').first();
  await head.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  await p.screenshot({ path: 'qa/screenshots/19C-meter-unlocked.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
