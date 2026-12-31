// Round 44/45: one pathway is the whole world, and lessons open in order.
const fs = require('fs');
const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
const URL = process.env.APP_URL || 'http://127.0.0.1:8091/';

// Read the real answer key straight out of the curriculum source.
function answerKey(lessonId) {
  const src = fs.readFileSync('src/data/seedData.ts', 'utf8');
  const start = src.indexOf(`id: '${lessonId}',`);
  if (start < 0) return [];
  const rest = src.slice(start + 10);
  const end = rest.search(/\n    id: '[a-z]/);
  const block = end > 0 ? rest.slice(0, end) : rest;
  return [...block.matchAll(/correctIndex: (\d+)/g)].map((m) => Number(m[1]));
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3000);
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(1000); }
  await p.locator('#signup-name').fill('Scope Check');
  await p.locator('#signup-email').fill(`scope-${Date.now()}@skillbridge.test`);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({ force: true }).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(7000);

  // Onboarding: choose ONE pathway — cybersecurity.
  const radios = p.locator('input[type="radio"][name="pathway"]');
  console.log('PATHWAY CHOICES ARE RADIOS:', await radios.count());
  const cyberLabel = p.locator('label', { hasText: /Cybersecurity & Ethical Hacking/i }).first();
  await cyberLabel.click({ force: true }).catch(async () => {
    await p.getByText(/Cybersecurity & Ethical Hacking/i).first().click();
  });
  await p.waitForTimeout(600);
  const checked = await p.locator('input[type="radio"][name="pathway"]:checked').count();
  console.log('RADIOS CHECKED AFTER ONE TAP:', checked);

  for (let s=0;s<10;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400); }
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /Enter SkillBridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(4000); }

  const LEAKS = [/graphic design/i, /typograph/i, /kerning/i, /logo/i, /brand identity/i, /colour palette/i, /design critique/i, /solstice/i];
  const scan = async (label) => {
    const body = await p.locator('body').innerText();
    const hits = LEAKS.filter((re) => re.test(body)).map(String);
    console.log(`LEAK SCAN ${label}:`, hits.length ? hits.join(' | ') : 'clean');
    return hits;
  };

  await scan('overview');
  await p.screenshot({ path: 'qa/screenshots/21A-overview-cyber.png' });

  const openNavTo = async (label) => {
    const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
    if (burger) { await burger.click(); await p.waitForTimeout(900); }
    await p.locator(`button:has-text("${label}")`).first().dispatchEvent('click');
    await p.waitForTimeout(3000);
  };

  await openNavTo('Pathways');
  const cards = await p.locator('article').count();
  const bodyPaths = await p.locator('body').innerText();
  console.log('PATHWAY CARDS SHOWN:', cards, '· browse gate present:', /Browse other pathways/i.test(bodyPaths));
  await scan('pathways');

  await openNavTo('Practice & Pace');
  const deckOptions = await p.locator('select[aria-label="Filter flashcard deck"] option').allInnerTexts();
  console.log('PRACTICE DECKS:', JSON.stringify(deckOptions.slice(0, 5)));
  const prac = await p.locator('body').innerText();
  console.log('PRACTICE QUESTION IS A REAL LESSON QUESTION:',
    /Which trio defines information security|real check/i.test(prac));
  await scan('practice');
  await p.screenshot({ path: 'qa/screenshots/21B-practice-cyber.png' });

  await openNavTo('Study Rooms');
  const comm = await p.locator('body').innerText();
  console.log('DESIGN ROOM HIDDEN:', !/Typography & Logo Critique/i.test(comm));
  await scan('study rooms');

  await openNavTo('Lesson Player');
  await p.waitForTimeout(2000);
  const tab2 = p.locator('button:has-text("Lesson 2")').first();
  await tab2.dispatchEvent('click');
  await p.waitForTimeout(1200);
  let body = await p.locator('body').innerText();
  console.log('LESSON 2 LOCKED:', /locked for now/i.test(body), '· lock panel:', await p.locator('[data-locked-lesson]').count());
  console.log('LOCK EXPLAINS WHY:', /marking it complete is not the same thing|pass the quick check/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/21C-lesson2-locked.png' });

  // Go to lesson 1 and actually pass its check.
  const take = await vis(p.getByRole('button', { name: /Take that check now/i }));
  await take.click();
  await p.waitForTimeout(2000);
  const tabs = p.locator('button:has-text("Quick Challenge")');
  console.log('QUIZ TAB FOUND:', await tabs.count());
  if (await tabs.count()) { await tabs.first().dispatchEvent('click'); await p.waitForTimeout(1800); }

  const key = answerKey('cy-101');
  console.log('ANSWER KEY LENGTH:', key.length);
  // Each question is a fieldset; options are the buttons inside it.
  const fieldsets = p.locator('fieldset');
  const fsCount = await fieldsets.count();
  console.log('QUIZ QUESTIONS RENDERED:', fsCount);
  for (let i = 0; i < Math.min(fsCount, key.length); i++) {
    const opts = fieldsets.nth(i).locator('input[type="radio"]');
    const n = await opts.count();
    const pick = Math.min(key[i], n - 1);
    if (n > 0) await opts.nth(pick).check({ force: true }).catch(()=>{});
  }
  await p.waitForTimeout(800);
  const answered = (await p.locator('body').innerText()).match(/(\d+) of (\d+) answered/);
  console.log('ANSWERED COUNTER:', answered ? answered[0] : '(none)');
  const grade = await vis(p.getByRole('button', { name: /Check answers/i }));
  if (grade) await grade.click();
  await p.waitForTimeout(2000);
  body = await p.locator('body').innerText();
  const score = body.match(/Score: (\d+\/\d+ \(\d+%\))/);
  console.log('QUIZ RESULT:', score ? score[1] : '(no score found)', '· passed:', /Passed — well done/i.test(body));
  await p.screenshot({ path: 'qa/screenshots/21D-quiz-passed.png' });

  // Now lesson 2 should open.
  const tab2b = p.locator('button:has-text("Lesson 2")').first();
  await tab2b.dispatchEvent('click');
  await p.waitForTimeout(1800);
  const lockPanels = await p.locator('[data-locked-lesson]').count();
  body = await p.locator('body').innerText();
  console.log('LESSON 2 UNLOCKED AFTER PASSING:', lockPanels === 0);
  await p.screenshot({ path: 'qa/screenshots/21E-lesson2-open.png' });
  const hits = await scan('lesson 2');
  if (hits.length) {
    const where = await p.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (/Kerning, Tracking/i.test(node.textContent || '')) {
          const path = [];
          let el = node.parentElement;
          for (let i = 0; i < 6 && el; i++) {
            path.push(`${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ').slice(0, 3).join('.') : ''}`);
            el = el.parentElement;
          }
          return path.join(' < ');
        }
      }
      return 'not found';
    });
    console.log('   LEAK SOURCE DOM:', where);
    const lines = (await p.locator('body').innerText()).split('\n');
    for (const line of lines) {
      if (/typograph|kerning|logo|brand identity/i.test(line)) console.log('   CONTEXT:', line.trim().slice(0, 170));
    }
  }
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
