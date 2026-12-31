// Round 38: a tutor's lesson belongs to the pathway it was posted in.
// A graphic design lesson must reach graphic design learners and nobody else.
// This signs up two learners:
//   MOBILE  — joins Mobile App Development only: must NOT see the lesson in the
//             catalogue strip or the lesson jump list, and the tutor must sit
//             behind "Show tutors from other pathways".
//   GRAPHIC — joins Graphic Design & Brand Identity: must see the lesson and the
//             tutor under "From the lessons you can watch".
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const SCOPE = process.env.SCOPE || 'mobile';
const JOIN = SCOPE === 'graphic' ? 'Graphic Design & Brand Identity' : 'Mobile App Development';
const LESSON = 'Spacing That Survives a Small Screen';

const signUp = async (p) => {
  let ready = false;
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) { ready = true; break; }
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) ||
               (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  if (!ready) throw new Error('no signup form');
  await p.locator('#signup-name').fill(SCOPE === 'graphic' ? 'Graphic Learner' : 'Mobile Learner');
  await p.locator('#signup-email').fill(`scope-${SCOPE}-${Date.now()}@skillbridge.test`);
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
};

const openNavTo = async (p, label) => {
  const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
  await p.waitForTimeout(3000);
};

const enrolledTitles = async (p) =>
  p.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      if (!key.includes('state')) continue;
      try {
        const raw = JSON.parse(localStorage.getItem(key));
        const paths = raw?.state?.pathways;
        if (Array.isArray(paths) && paths.length) return paths.filter((x) => x.enrolled).map((x) => x.title);
      } catch {}
    }
    return null;
  });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  await signUp(p);

  // Join exactly one pathway, and leave every other one alone.
  await openNavTo(p, 'Pathways');
  // Normalise enrolment: the target pathway joined, every other pathway left.
  const cards = p.locator('article');
  for (let i = 0; i < await cards.count(); i++) {
    const art = cards.nth(i);
    const txt = (await art.innerText().catch(() => '')) || '';
    const btn = await vis(art.getByRole('button', { name: /^(Join free|Saved)$/ }));
    if (!btn) continue;
    const label = (await btn.innerText().catch(() => '')).trim();
    const isTarget = txt.includes(JOIN);
    if ((isTarget && label === 'Join free') || (!isTarget && label === 'Saved')) {
      await btn.click().catch(() => {});
      await p.waitForTimeout(1500);
    }
  }
  console.log('ENROLLED IN:', JSON.stringify(await enrolledTitles(p)));

  // The strip only exists when there is a tutor lesson on a pathway this learner is on.
  let body = await p.locator('body').innerText();
  console.log('CATALOGUE STRIP:', /Free lessons from tutors on your pathways/i.test(body));
  console.log('LESSON IN CATALOGUE:', body.includes(LESSON));

  await openNavTo(p, 'Tutor sessions');
  body = await p.locator('body').innerText();
  console.log('SCOPE LINE:', (body.match(/Showing tutors who teach[^\n]*/) || ['(none)'])[0].slice(0, 90));
  console.log('TUTOR OFFERED UP FRONT:', /From the lessons you can watch/i.test(body) && body.includes('Amina Bello'));
  console.log('BEHIND OTHER PATHWAYS:', /Show tutors from other pathways \(\d+\)/.test(body));

  // If the tutor is hidden, the toggle must reveal them.
  const toggle = await vis(p.getByRole('button', { name: /Show tutors from other pathways/i }));
  if (toggle) {
    await toggle.click();
    await p.waitForTimeout(1200);
    body = await p.locator('body').innerText();
    console.log('REVEALED AFTER TOGGLE:', body.includes('Amina Bello'));
  }

  // And the lesson must stay out of the jump list when it is not their pathway.
  await openNavTo(p, 'Lesson Player');
  const paths = await p.locator('#lesson-jump optgroup').evaluateAll((els) => els.map((e) => e.label));
  const seenTitles = await p.locator('#lesson-jump option').evaluateAll((els) => els.map((e) => e.textContent || ''));
  console.log('JUMP LIST HAS THE TUTOR LESSON:', seenTitles.some((t) => t.includes(LESSON)));
  console.log('JUMP GROUPS:', paths.length);

  await p.screenshot({ path: `qa/screenshots/15A-scope-${SCOPE}.png`, fullPage: false });
  await openNavTo(p, 'Tutor sessions');
  await p.screenshot({ path: `qa/screenshots/15B-scope-${SCOPE}-sessions.png`, fullPage: false });
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
