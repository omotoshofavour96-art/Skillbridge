// Round 39: strict pathway scoping for Tutor sessions.
// A learner may only see and book tutors who teach a pathway they have joined.
// There is no "show every tutor" switch. Three learners are exercised:
//   mobile  — joined Mobile App Development: no graphic design tutor anywhere,
//             no toggle, request form present with a mobile tutor.
//   graphic — joined Graphic Design: the tutor from the lesson, first.
//   none    — joined nothing: told to join a pathway, no request form at all.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const SCOPE = process.env.SCOPE || 'mobile';
const JOIN = SCOPE === 'graphic' ? 'Graphic Design & Brand Identity' : SCOPE === 'mobile' ? 'Mobile App Development' : '';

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
  await p.locator('#signup-name').fill(`Strict ${SCOPE}`);
  await p.locator('#signup-email').fill(`strict-${SCOPE}-${Date.now()}@skillbridge.test`);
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
  await p.waitForTimeout(3500);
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
    return [];
  });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  await signUp(p);

  await openNavTo(p, 'Pathways');
  const cards = p.locator('article');
  for (let i = 0; i < await cards.count(); i++) {
    const art = cards.nth(i);
    const txt = (await art.innerText().catch(() => '')) || '';
    const btn = await vis(art.getByRole('button', { name: /^(Join free|Saved)$/ }));
    if (!btn) continue;
    const label = (await btn.innerText().catch(() => '')).trim();
    const isTarget = JOIN !== '' && txt.includes(JOIN);
    if (isTarget && label === 'Join free') { await btn.click().catch(() => {}); await p.waitForTimeout(1400); }
    if (!isTarget && label === 'Saved') { await btn.click().catch(() => {}); await p.waitForTimeout(1400); }
  }
  console.log('ENROLLED IN:', JSON.stringify(await enrolledTitles(p)));

  await openNavTo(p, 'Tutor sessions');
  const body = await p.locator('body').innerText();
  console.log('SCOPE LINE:', (body.match(/Only tutors who teach[^\n]*/) || body.match(/Join a pathway and the tutors[^\n]*/) || ['(none)'])[0].slice(0, 110));
  console.log('LESSON TUTOR SHOWN:', /from the lessons you can watch/i.test(body));
  console.log('GRAPHIC TUTOR NAME PRESENT:', body.includes('Amina Bello'));
  console.log('ROSTER SHOWN:', /bookable on your pathway/i.test(body));
  console.log('SHOW-OTHERS SWITCH GONE:', !/tutors from other pathways/i.test(body));
  console.log('REQUEST FORM PRESENT:', /3 · Tell /.test(body));
  console.log('EMPTY STATE:', /No tutor teaches your pathways yet|Join a pathway first/.test(body));
  console.log('FORM HEADING:', (body.match(/3 · Tell [^\n]*/) || ['(none)'])[0]);

  const heading = p.getByText('2 · Choose your tutor').first();
  await heading.scrollIntoViewIfNeeded();
  await p.waitForTimeout(700);
  await p.screenshot({ path: `qa/screenshots/16A-strict-${SCOPE}.png` });
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
