// Round 49: the price a learner sees is the tutor's own, posted by the tutor.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';
const openNavTo = async (p, label) => {
  const burger = await vis(p.getByRole('button', { name: /open navigation menu|open navigation/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
  await p.waitForTimeout(3000);
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2500);
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(900); }
  await p.locator('#signup-name').fill('Offer Check');
  await p.locator('#signup-email').fill(`offer-${Date.now()}@skillbridge.test`);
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

  await openNavTo(p, 'Tutor sessions');
  let body = await p.locator('body').innerText();
  console.log('TUTOR LISTED:', /Amina Bello/i.test(body));
  console.log('LOCKED BEFORE WATCHING:', /Watch their lesson/i.test(body));

  const watch = await vis(p.getByRole('button', { name: /Watch their free lesson|Watch their lesson/i }));
  if (watch) { await watch.click(); await p.waitForTimeout(5000); }
  // Text-first so engaged reading counts toward the meter.
  const lw = await vis(p.getByRole('button', { name: /^Text-first$/i }));
  if (lw) { await lw.click(); await p.waitForTimeout(2000); }
  for (let i=0;i<8;i++) {
    await p.waitForTimeout(10000);
    const t = await p.locator('body').innerText();
    const m = t.match(/(\d+:\d\d) of (\d+:\d\d) · (\d+)%/) || t.match(/(\d+:\d\d) played — this tutor is unlocked/);
    console.log(`t+${(i+1)*10}s:`, m ? m[0] : '(none)');
    if (/this tutor is unlocked/i.test(t)) break;
  }
  await p.screenshot({ path: 'qa/screenshots/24A-watched.png' });

  await openNavTo(p, 'Tutor sessions');
  await p.waitForTimeout(3000);
  body = await p.locator('body').innerText();
  console.log('THEIR PRICE SHOWN:', /₦20,000/.test(body));
  console.log('ATTRIBUTED TO THE TUTOR:', /set by the tutor/i.test(body));
  console.log('THEIR INCLUDES:', /Written palette rationale in 24 hours/i.test(body));
  console.log('THEIR AVAILABILITY:', /16:00-20:00 WAT/.test(body));
  console.log('NO FIXED SKILLBRIDGE CATALOGUE:', !/₦15,000|₦45,000|₦90,000/.test(body));
  await p.screenshot({ path: 'qa/screenshots/24B-tutor-offer.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
