// Round 36: the whole product speaks one language — learners, tutors, tutor sessions.
// No "mentor", no "administrator" anywhere a learner can reach. This walks a fresh
// learner account through the sidebar, the tutor-session screen and the lesson player,
// then a fresh tutor account through the studio, and greps everything it sees.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const ROLE = process.env.AS || 'learner';

const signUp = async (p, roleLabel) => {
  let ready = false;
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) { ready = true; break; }
    const ca = await vis(p.getByRole('button', { name: /create account/i })) ||
               await vis(p.getByText(/^Create account$/i));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  if (!ready) throw new Error('no signup form');
  await p.locator('#signup-name').fill('Naming Check');
  await p.locator('#signup-email').fill('naming-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(roleLabel)))?.click();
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

const audit = async (p, label) => {
  const text = await p.locator('body').innerText();
  const mentor = (text.match(/mentor/gi) || []).length;
  const admin = (text.match(/administrator|admin\b/gi) || []).length;
  console.log(`${label} — 'mentor' ×${mentor} · 'admin' ×${admin}`);
  if (admin) console.log('   ADMIN CONTEXT:', JSON.stringify(text.split('\n').filter((l) => /administrator|admin\b/i.test(l)).slice(0, 4)));
  return text;
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(4000);
  await audit(p, 'LANDING');
  const landing = await p.locator('body').innerText();
  console.log('LANDING ROLE OPTIONS:', ['I am here to learn', 'I teach or tutor', 'I run a workspace'].filter((x) => landing.includes(x)).join(' / '));
  await signUp(p, ROLE === 'tutor' ? /I teach or tutor/i : /I am here to learn/i);

  // Sidebar (mobile drawer)
  const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await audit(p, 'SIDEBAR');
  console.log('SIDEBAR ITEMS:', JSON.stringify((await p.locator('nav, aside').first().innerText().catch(() => '')).split('\n').filter(Boolean).slice(0, 14)));
  await p.screenshot({ path: `qa/screenshots/13A-naming-${ROLE}-sidebar.png`, fullPage: false });

  if (ROLE === 'learner') {
    // Tutor sessions view
    await p.locator('button:has-text("Tutor sessions")').first().dispatchEvent('click');
    await p.waitForTimeout(3500);
    await audit(p, 'TUTOR SESSIONS');
    await p.screenshot({ path: 'qa/screenshots/13B-naming-tutor-sessions.png', fullPage: false });
    // Lesson player → the project submission panel
    const openNav = async () => { const b3 = await vis(p.getByRole('button', { name: /open navigation|menu/i })); if (b3) { await b3.click(); await p.waitForTimeout(900); } };
    await openNav();
    await p.locator('button:has-text("Lesson Player")').first().dispatchEvent('click');
    await p.waitForTimeout(2500);
    await audit(p, 'LESSON STUDIO');
    // Portfolio
    await openNav();
    await p.locator('button:has-text("Portfolio")').first().dispatchEvent('click');
    await p.waitForTimeout(2500);
    await audit(p, 'PORTFOLIO');
  } else {
    await p.waitForTimeout(2500);
    await audit(p, 'TUTOR STUDIO');
    await p.screenshot({ path: 'qa/screenshots/13C-naming-tutor-studio.png', fullPage: false });
  }
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
