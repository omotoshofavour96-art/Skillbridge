// Round 46: the keeper console now asks the platform who really published a video.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const STATE = 'qa/.admin-state.json';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, storageState: STATE });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(process.env.APP_URL || 'http://127.0.0.1:8091/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(6000);
  // Finish onboarding if this account has not done it yet.
  for (let i = 0; i < 30; i++) {
    if (!(await p.locator('text=Step 1 of 3').count()) && !(await p.locator('text=CHOOSE YOUR PATHWAY').count())) break;
    const radios = p.locator('input[type="radio"][name="pathway"]');
    if (await radios.count() && !(await p.locator('input[type="radio"][name="pathway"]:checked').count()))
      await radios.first().check({ force: true }).catch(()=>{});
    const boxes = p.locator('input[type="checkbox"]:not(:checked)');
    if (await boxes.count()) await boxes.first().check({ force: true }).catch(()=>{});
    const next = (await vis(p.getByRole('button', { name: /^Continue$/i }))) || (await vis(p.getByRole('button', { name: /^Finish$|^Enter SkillBridge$/i })));
    if (next && await next.isEnabled().catch(()=>false)) await next.click().catch(()=>{});
    await p.waitForTimeout(1600);
  }
  const enterBtn = await vis(p.getByRole('button', { name: /Enter SkillBridge/i }));
  if (enterBtn) { await enterBtn.click().catch(()=>{}); await p.waitForTimeout(3500); }
  // Reach the review console (admin workspace).
  for (let i = 0; i < 4; i++) {
    const body = await p.locator('body').innerText();
    if (/Lesson review|Waiting for review|Approve/i.test(body)) break;
    const console_ = await vis(p.getByRole('button', { name: /Admin|Review queue|Lesson review/i })) ||
                     (await vis(p.locator('button:has-text("Admin")')));
    if (console_) await console_.click().catch(()=>{});
    await p.waitForTimeout(2500);
  }
  const body = await p.locator('body').innerText();
  console.log('ON REVIEW CONSOLE:', /Waiting for review|Lesson review/i.test(body));
  console.log('SUBMISSION LISTED:', /Colour systems that survive/i.test(body));
  // Wait for the oEmbed answer to arrive.
  let state = 'none';
  for (let i = 0; i < 12; i++) {
    const el = p.locator('[data-channel-check]').first();
    if (await el.count()) { state = await el.getAttribute('data-channel-check'); break; }
    await p.waitForTimeout(1500);
  }
  console.log('CHANNEL CHECK STATE:', state);
  const text = await p.locator('[data-channel-check]').first().innerText().catch(() => '(none)');
  console.log('CHANNEL CHECK COPY:', text.replace(/\n+/g, ' / ').slice(0, 260));
  console.log('NAMES THE REAL CHANNEL:', /Envato/i.test(text));
  console.log('WARNS ABOUT THE MISMATCH:', /not on Amina Bello|someone else/i.test(text));
  await p.screenshot({ path: 'qa/screenshots/22A-channel-check.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0, 3) : 'none');
  await b.close();
})();
