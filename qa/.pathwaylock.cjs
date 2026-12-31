// Round 40: a tutor's pathway picker is anchored to the pathways they are already
// approved on. Anything else sits in a clearly-labelled "teach a new pathway" group
// and is warned about before it is submitted.
//   PHASE=create — make a tutor account (operator then approves a lesson for them).
//   PHASE=verify — sign in, read the picker, switch to a new pathway, read the warning.
const { chromium } = require('playwright');
const vis = async (loc) => {
  for (let i = 0; i < await loc.count(); i++)
    if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  return null;
};
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const PHASE = process.env.PHASE || 'create';

const signIn = async (p, email) => {
  await p.locator('input[type="email"]').first().fill(email);
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  await (await vis(p.getByRole('button', { name: /^sign in$/i }))).click();
  await p.waitForTimeout(7000);
};

const openStudio = async (p) => {
  if (!/Submit a lesson for review/.test(await p.locator('body').innerText())) {
    const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
    if (burger) { await burger.click(); await p.waitForTimeout(900); }
    await p.locator('button:has-text("Tutor Studio")').first().dispatchEvent('click');
    await p.waitForTimeout(3000);
  }
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3500);

  if (PHASE === 'create') {
    let ready = false;
    for (let i = 0; i < 20; i++) {
      if (await p.locator('#signup-name').count()) { ready = true; break; }
      const ca = (await vis(p.getByRole('button', { name: /create account/i }))) ||
                 (await vis(p.getByText(/^Create account$/i)));
      if (ca) { await ca.click().catch(() => {}); await p.waitForTimeout(900); continue; }
      await p.waitForTimeout(1000);
    }
    const email = `lock-${Date.now()}@skillbridge.test`;
    await p.locator('#signup-name').fill('Bisi Okafor');
    await p.locator('#signup-email').fill(email);
    await p.locator('#signup-password').fill('Bridge2026learn');
    await (await vis(p.getByText(/I teach or tutor/i)))?.click();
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
    await openStudio(p);
    const body = await p.locator('body').innerText();
    console.log('EMAIL:', email);
    console.log('FIRST-TIME NOTE:', /This first lesson is what puts you on a pathway/.test(body));
    console.log('NO VERIFIED GROUP YET:', !/already approved/i.test(body));
    await p.screenshot({ path: 'qa/screenshots/17A-lock-first-lesson.png' });
  } else {
    await signIn(p, process.env.EMAIL);
    await openStudio(p);
    const groups = await p.locator('form select optgroup').first().evaluateAll((els) => els.map((e) => e.label));
    console.log('OPTGROUPS:', JSON.stringify(groups));
    const current = await p.locator('form select').first().inputValue();
    console.log('DEFAULT PATHWAY:', current);
    let body = await p.locator('body').innerText();
    console.log('VERIFIED LINE:', (body.match(/You are approved on[^\n]*/) || ['(none)'])[0]);
    console.log('WARNING HIDDEN ON VERIFIED PICK:', !/New pathway for you\./.test(body));
    await p.screenshot({ path: 'qa/screenshots/17B-lock-verified.png' });

    // Switch to a pathway they have never been approved on.
    const options = await p.locator('form select').first().evaluateAll((els) =>
      Array.from(els[0].querySelectorAll('option')).map((o) => ({ value: o.textContent || '', group: o.parentElement?.tagName }))
    );
    const outsider = options.find((o) => o.group === 'OPTGROUP' && !/Graphic Design/.test(o.value));
    if (outsider) {
      await p.locator('form select').first().selectOption({ label: outsider.value });
      await p.waitForTimeout(800);
      body = await p.locator('body').innerText();
      console.log('PICKED:', outsider.value);
      console.log('WARNING SHOWN ON NEW PATHWAY:', /New pathway for you\./.test(body));
      await p.screenshot({ path: 'qa/screenshots/17C-lock-new-pathway.png' });
    } else {
      console.log('NO OUTSIDER OPTION FOUND');
    }
  }
  console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  await b.close();
})();
