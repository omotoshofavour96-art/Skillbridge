// Round 47/48/50: community is written by learners (not seeded), and the
// portfolio carries pictures, experience and certificates.
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';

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

const openNavTo = async (p, label) => {
  const burger = await vis(p.getByRole('button', { name: /open navigation menu|open navigation/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
  await p.waitForTimeout(3000);
};

(async () => {
  const b = await chromium.launch();
  const A = await signIn(b, 'Ada Learner', 'ugc-a');
  console.log('ACCOUNT A:', A.email);

  await openNavTo(A.p, 'Study Rooms');
  let body = await A.p.locator('body').innerText();
  console.log('A · NO SEEDED ROOMS:', /No rooms in/i.test(body));
  console.log('A · NO SEEDED REVIEWS:', /Nothing waiting for review/i.test(body));
  await A.p.screenshot({ path: 'qa/screenshots/23A-community-empty.png' });

  // Open a room as a learner
  await (await vis(A.p.getByRole('button', { name: /Open a room/i }))).click();
  await A.p.waitForTimeout(600);
  await A.p.locator('input[placeholder^="Room name"]').fill('Sunday incident-response drills');
  await A.p.locator('input[placeholder^="What you will work on"]').fill('Blue-team practice, 45 minutes, one room');
  await A.p.locator('textarea[placeholder^="How the room runs"]').fill('We take one incident per week and work it together on a shared screen.');
  await (await vis(A.p.getByRole('button', { name: /Open the room/i }))).click();
  await A.p.waitForTimeout(3000);
  body = await A.p.locator('body').innerText();
  console.log('A · ROOM CREATED:', /Sunday incident-response drills/i.test(body));

  // Post a message
  await A.p.locator('input[aria-label="Write a message in the study room"]').fill('First one in. I will bring a phishing email sample on Sunday.');
  await (await vis(A.p.getByRole('button', { name: /^Post$/ }))).click();
  await A.p.waitForTimeout(2500);
  body = await A.p.locator('body').innerText();
  console.log('A · MESSAGE POSTED:', /I will bring a phishing email sample/i.test(body));
  await A.p.screenshot({ path: 'qa/screenshots/23B-room-live.png' });

  // Share work with a photo
  await (await vis(A.p.getByRole('button', { name: /Share work/i }))).click();
  await A.p.waitForTimeout(500);
  await A.p.locator('input[placeholder^="What is the piece called"]').fill('Phishing triage checklist');
  await A.p.locator('textarea[placeholder^="What you were trying to solve"]').fill('A one-page checklist a small team can actually follow when a suspicious mail arrives.');
  await A.p.locator('input[type="file"]').first().setInputFiles('qa/fixtures/work-sample.png');
  await A.p.waitForTimeout(1200);
  await (await vis(A.p.getByRole('button', { name: /Post for review/i }))).click();
  await A.p.waitForTimeout(3000);
  body = await A.p.locator('body').innerText();
  console.log('A · WORK POSTED:', /Phishing triage checklist/i.test(body));
  const hasImage = await A.p.locator('img[alt="Phishing triage checklist"]').count();
  console.log('A · WORK SHOWS ITS PHOTO:', hasImage > 0);
  await A.p.screenshot({ path: 'qa/screenshots/23C-work-posted.png' });

  // ---- second learner sees it (real shared content, not seeded) ----
  const B = await signIn(b, 'Chidi Reviewer', 'ugc-b');
  console.log('ACCOUNT B:', B.email);
  await openNavTo(B.p, 'Study Rooms');
  await B.p.waitForTimeout(2500);
  let bodyB = await B.p.locator('body').innerText();
  console.log('B · SEES A\'S ROOM:', /Sunday incident-response drills/i.test(bodyB));
  const roomBtn = B.p.locator('button:has-text("Sunday incident-response drills")').first();
  if (await roomBtn.count()) { await roomBtn.click(); await B.p.waitForTimeout(2200); }
  bodyB = await B.p.locator('body').innerText();
  console.log('B · SEES A\'S MESSAGE:', /I will bring a phishing email sample/i.test(bodyB));
  console.log('B · SEES A\'S WORK:', /Phishing triage checklist/i.test(bodyB));

  // B leaves feedback on A's work
  await B.p.locator('article:has-text("Phishing triage checklist") button:has-text("Leave feedback")').first().click();
  await B.p.waitForTimeout(600);
  const fbForm = B.p.locator('article:has-text("Phishing triage checklist") form').first();
  await fbForm.locator('input').nth(0).fill('The checklist is short enough that a busy team will actually use it.');
  await fbForm.locator('input').nth(1).fill('Add the first three steps in bold so it can be read under pressure.');
  await fbForm.locator('input').nth(2).fill('Did you test it with someone who is not technical?');
  await fbForm.locator('button:has-text("Send feedback")').click();
  await B.p.waitForTimeout(3000);
  bodyB = await B.p.locator('body').innerText();
  console.log('B · FEEDBACK SAVED:', /busy team will actually use it/i.test(bodyB));
  await B.p.screenshot({ path: 'qa/screenshots/23D-peer-feedback.png' });

  // A reloads and sees B's feedback
  await A.p.reload({ waitUntil: 'networkidle' });
  await A.p.waitForTimeout(5000);
  await openNavTo(A.p, 'Study Rooms');
  await A.p.waitForTimeout(2500);
  body = await A.p.locator('body').innerText();
  console.log('A · SEES B\'S FEEDBACK AFTER RELOAD:', /busy team will actually use it/i.test(body));

  // ---- portfolio: a piece with a photo + experience, then the client view ----
  await openNavTo(A.p, 'Portfolio & Certs');
  await A.p.waitForTimeout(2000);
  await (await vis(A.p.getByRole('button', { name: /Add a piece/i }))).click();
  await A.p.waitForTimeout(500);
  await A.p.locator('input[placeholder^="What is it?"]').fill('Phishing triage one-pager');
  await A.p.locator('textarea[placeholder^="What problem it solved"]').fill('A checklist for a five-person clinic that was losing time to suspicious mail.');
  await A.p.locator('input[type="file"]').first().setInputFiles('qa/fixtures/work-sample.png');
  await A.p.waitForTimeout(1200);
  await (await vis(A.p.getByRole('button', { name: /Add to my portfolio/i }))).click();
  await A.p.waitForTimeout(2000);
  body = await A.p.locator('body').innerText();
  console.log('A · PIECE IN PORTFOLIO:', /Phishing triage one-pager/i.test(body));
  console.log('A · PIECE HAS A PHOTO:', (await A.p.locator('img[alt="Phishing triage one-pager"]').count()) > 0);

  // experience
  await (await vis(A.p.getByRole('button', { name: /Add experience/i }))).click();
  await A.p.waitForTimeout(500);
  await A.p.locator('input[placeholder^="Role"]').fill('IT support assistant');
  await A.p.locator('input[placeholder="Organisation"]').fill('Yaba Community Clinic');
  await A.p.locator('input[placeholder^="From"]').fill('Mar 2025');
  await A.p.locator('input[placeholder^="To"]').fill('Present');
  await A.p.locator('textarea[placeholder^="What you were responsible"]').fill('Handled suspicious email reports and kept the staff phishing log.');
  await (await vis(A.p.getByRole('button', { name: /Save to my portfolio/i }))).click();
  await A.p.waitForTimeout(1800);
  body = await A.p.locator('body').innerText();
  console.log('A · EXPERIENCE SAVED:', /Yaba Community Clinic/i.test(body));
  await A.p.screenshot({ path: 'qa/screenshots/23E-portfolio-work.png' });

  // client view
  await (await vis(A.p.getByRole('button', { name: /See it as a client does/i }))).click();
  await A.p.waitForTimeout(1800);
  body = await A.p.locator('body').innerText();
  console.log('CLIENT VIEW · WORK:', /Phishing triage one-pager/i.test(body));
  console.log('CLIENT VIEW · EXPERIENCE SECTION:', /Experience/i.test(body) && /Yaba Community Clinic/i.test(body));
  console.log('CLIENT VIEW · CERTIFICATES SECTION:', /Completion certificates/i.test(body));
  console.log('CLIENT VIEW · IMAGE:', (await A.p.locator('img[alt="Phishing triage one-pager"]').count()) > 0);
  await A.p.screenshot({ path: 'qa/screenshots/23F-client-view.png' });

  console.log('ERRORS A:', A.errs.length ? A.errs.slice(0,3) : 'none');
  console.log('ERRORS B:', B.errs.length ? B.errs.slice(0,3) : 'none');
  await b.close();
})();
