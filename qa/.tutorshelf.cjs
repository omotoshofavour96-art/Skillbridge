// Round 37: the tutor a learner books is the person whose free lesson they watched.
// Phase "submit": a tutor signs up and posts a free lesson (goes to the shared shelf, pending).
// The operator approves it in the database (the keeper's decision), then:
// Phase "check": a learner signs up and should see that tutor at the top of Tutor
// sessions, with the lesson one tap away.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const PHASE = process.env.PHASE || 'submit';
const TUTOR_NAME = process.env.TUTOR_NAME || 'Amina Bello';
const LESSON_TITLE = process.env.LESSON_TITLE || 'Spacing That Survives a Small Screen';

const signUp = async (p, roleLabel) => {
  let ready = false;
  for (let i = 0; i < 20; i++) {
    if (await p.locator('#signup-name').count()) { ready = true; break; }
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) ||
               (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
    await p.waitForTimeout(1000);
  }
  if (!ready) throw new Error('no signup form');
  await p.locator('#signup-name').fill(roleLabel === 'tutor' ? TUTOR_NAME : 'Shelf Reader');
  await p.locator('#signup-email').fill(`shelf-${roleLabel}-${Date.now()}@skillbridge.test`);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(roleLabel === 'tutor' ? /I teach or tutor/i : /I am here to learn/i)))?.click();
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

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);

  if (PHASE === 'submit') {
    await signUp(p, 'tutor');
    await p.waitForTimeout(2500);
    let body = await p.locator('body').innerText();
    if (!/Submit a lesson for review/.test(body)) {
      const openNav = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
      if (openNav) { await openNav.click(); await p.waitForTimeout(900); }
      await p.locator('button:has-text("Tutor Studio")').first().dispatchEvent('click');
      await p.waitForTimeout(2500);
      body = await p.locator('body').innerText();
    }
    console.log('STUDIO OPEN:', /Submit a lesson for review/.test(body));
    await p.getByPlaceholder('e.g. Responsive Spacing on Small Phone Screens').fill(LESSON_TITLE);
    await p.getByPlaceholder('https://…').fill('https://www.youtube.com/watch?v=inWWhr5tnEA');
    await p.getByPlaceholder(/Describe what learners will practice/).fill(
      'A short, practical walkthrough of spacing decisions that hold up on a 390px phone: the 8-point grid, why 44px tap targets matter, and how to test your spacing on the cheapest Android phone you can find.'
    );
    const boxes = p.locator('form input[type="checkbox"]');
    for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
    const submit = await vis(p.getByRole('button', { name: /send for review/i }));
    if (!submit) { console.log('NO SUBMIT BUTTON'); }
    else { await submit.click(); await p.waitForTimeout(6000); }
    body = await p.locator('body').innerText();
    console.log('SUBMITTED TOAST:', /shared shelf once SkillBridge approves|Lesson submitted/i.test(body));
    await p.screenshot({ path: 'qa/screenshots/14A-shelf-tutor-submitted.png', fullPage: false });
  } else {
    await signUp(p, 'learner');
    await p.waitForTimeout(2500);
    const openNav = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
    if (openNav) { await openNav.click(); await p.waitForTimeout(900); }
    await p.locator('button:has-text("Tutor sessions")').first().dispatchEvent('click');
    await p.waitForTimeout(4000);
    const body = await p.locator('body').innerText();
    console.log('LESSON GROUP HEADING:', /From the lessons you can watch/i.test(body));
    console.log('TUTOR CARD PRESENT:', body.includes(TUTOR_NAME));
    console.log('FREE LESSON BADGE:', /1 free lesson/i.test(body));
    console.log('WATCH LINK:', /Watch their free lesson/i.test(body));
    console.log('ROSTER STILL THERE:', /SkillBridge tutor roster/i.test(body));
    await p.screenshot({ path: 'qa/screenshots/14B-shelf-tutor-sessions.png', fullPage: false });

    // The lesson must be watchable, and arrive as a real playable lesson.
    const watch = await vis(p.getByRole('button', { name: /Watch their free lesson/i }));
    if (watch) {
      await watch.click();
      await p.waitForTimeout(4500);
      const lessonBody = await p.locator('body').innerText();
      console.log('LESSON OPENED:', lessonBody.includes(LESSON_TITLE));
      console.log('CREDITED TO TUTOR:', lessonBody.includes(TUTOR_NAME));
      const hasEmbed = await p.locator('iframe[src*="youtube"]').count();
      console.log('EMBED PRESENT:', hasEmbed > 0);
      await p.screenshot({ path: 'qa/screenshots/14C-shelf-lesson.png', fullPage: false });
    } else {
      console.log('NO WATCH LINK');
    }
  }
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
