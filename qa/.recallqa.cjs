// Round 51: the text-first watch gate. Reading time alone cannot unlock a tutor —
// two questions built from the lesson's own sentences have to be answered first.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';

const openNavTo = async (p, label) => {
  const burger = await vis(p.getByRole('button', { name: /open navigation menu|open navigation/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
  await p.waitForTimeout(3000);
};

async function signIn(b, name, tag) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2500);
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(900); }
  const email = `${tag}-${Date.now()}@skillbridge.test`;
  await p.locator('#signup-name').fill(name);
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({ force: true }).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(7000);
  const radio = p.locator('input[type="radio"][name="pathway"]').first();
  if (await radio.count()) await radio.check({ force: true }).catch(()=>{});
  for (let s=0;s<10;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(350); continue; }
    await n.click().catch(()=>{}); await p.waitForTimeout(1400); }
  const enter = await vis(p.getByRole('button', { name: /Enter SkillBridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(4000); }
  return { ctx, p, errs, email };
}

(async () => {
  const b = await chromium.launch();
  const A = await signIn(b, 'Recall Learner', 'recall-a');
  console.log('ACCOUNT:', A.email);
  const p = A.p;

  await openNavTo(p, 'Tutor sessions');
  let body = await p.locator('body').innerText();
  console.log('TUTOR LISTED:', /Ifeoma Nwachukwu/i.test(body));
  console.log('LOCKED BEFORE WATCHING:', /Watch their free lesson/i.test(body));
  console.log('TEXT RULE STATED UP FRONT:', /two-question\s+recall check/i.test(body.replace(/\s+/g, ' ')));

  const watch = await vis(p.getByRole('button', { name: /Watch their free lesson|Watch their lesson/i }));
  if (watch) { await watch.click(); await p.waitForTimeout(5000); }
  // Text-first: reading time is what the meter counts, which is the soft door.
  const lw = await vis(p.getByRole('button', { name: /^Text-first$/i }));
  if (lw) { await lw.click(); await p.waitForTimeout(2000); }

  let panelUp = false;
  for (let i=0;i<8;i++) {
    await p.waitForTimeout(10000);
    const t = await p.locator('body').innerText();
    const m = t.match(/(\d+:\d\d) of (\d+:\d\d) · (\d+)%/) || t.match(/(\d+:\d\d) played · two questions to unlock/) || t.match(/(\d+:\d\d) played — this tutor is unlocked/);
    console.log(`t+${(i+1)*10}s:`, m ? m[0] : '(none)');
    panelUp = (await p.locator('[data-recall-check]').count()) > 0;
    if (panelUp) break;
  }
  body = await p.locator('body').innerText();
  console.log('WATCH METER SAYS TWO QUESTIONS:', /two questions to unlock/i.test(body));
  console.log('RECALL PANEL SHOWN:', panelUp);
  console.log('STILL NOT UNLOCKED:', !/this tutor is unlocked/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/25D-recall-panel.png' });

  const panel = p.locator('[data-recall-check]').first();
  const opts = panel.locator('button').filter({ hasNotText: /Check my answers/i });
  const n = await opts.count();
  console.log('OPTIONS OFFERED:', n);
  const texts = [];
  for (let i=0;i<n;i++) texts.push((await opts.nth(i).innerText()).trim());
  const isTruth = (t) => /Kerning fixes the space between two letters|Leading is the vertical gap between baselines/i.test(t);
  const firstWrong = texts.findIndex((t) => !isTruth(t));
  console.log('TRUTHS ARE THE LESSON\'S OWN SENTENCES:', texts.filter(isTruth).length === 2);
  console.log('DISTRACTORS COME FROM ELSEWHERE:', firstWrong !== -1);

  // Wrong first: every question answered, but not with the right sentence.
  for (let i=0;i<n;i++) if (!isTruth(texts[i])) await opts.nth(i).click();
  await panel.locator('button:has-text("Check my answers")').click();
  await p.waitForTimeout(1500);
  body = await p.locator('body').innerText();
  console.log('WRONG ANSWERS BLOCKED:', /not from this lesson/i.test(body));
  console.log('NO UNLOCK AFTER WRONG ANSWERS:', (await p.locator('[data-recall-check]').count()) > 0);
  await p.screenshot({ path: 'qa/screenshots/25E-recall-wrong.png' });

  // Now the right two.
  for (let i=0;i<n;i++) if (isTruth(texts[i])) await opts.nth(i).click();
  await panel.locator('button:has-text("Check my answers")').click();
  await p.waitForTimeout(2500);
  body = await p.locator('body').innerText();
  console.log('PANEL GONE AFTER RIGHT ANSWERS:', (await p.locator('[data-recall-check]').count()) === 0);
  console.log('CONFIRMED PASSED:', /this tutor is unlocked/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/25F-recall-passed.png' });

  // Survives a reload — the pass is recorded, not just local state.
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(6000);
  await openNavTo(p, 'Tutor sessions');
  await p.waitForTimeout(3000);
  body = await p.locator('body').innerText();
  console.log('AFTER RELOAD · CAN BOOK:', /you have watched their lesson/i.test(body));
  console.log('AFTER RELOAD · THEIR PRICE:', /₦18,000/.test(body));
  console.log('AFTER RELOAD · THEIR INCLUDES:', /written type review of one poster/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/25G-tutor-unlocked.png' });

  console.log('ERRORS:', A.errs.length ? A.errs.slice(0,3) : 'none');
  await b.close();
})();
