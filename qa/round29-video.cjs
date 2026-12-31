// Round 29 — Video Editing & Post-Production rebuilt as a full course.
const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto((process.env.QA_URL || 'http://127.0.0.1:8080') + '/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1200);
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('Video QA');
  const QA_EMAIL = 'veqa-' + Date.now() + '@skillbridge.test';
  await p.locator('#signup-email').fill(QA_EMAIL);
  console.log('QA EMAIL (purge with qa/purge-qa.cjs):', QA_EMAIL);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }
  const nav = (await vis(p.getByRole('button', { name: /^Pathways$/ }))) || (await vis(p.getByText('Pathways', { exact: false })));
  await nav.click(); await p.waitForTimeout(2000);

  const prev = p.getByRole('button', { name: /preview roadmap/i });
  const n = await prev.count(); let opened=false;
  for (let i=0;i<n;i++){
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1200);
    const txt = await p.locator('body').innerText();
    if (/A full video editing course|Module 8 · Client Work/.test(txt)) { opened=true; break; }
    const bk = await vis(p.getByText('Back to all pathways', { exact: false })); if (bk) { await bk.click(); await p.waitForTimeout(1000); }
  }
  const body = await p.locator('body').innerText();
  console.log('VIDEO PATHWAY OPENED:', opened);
  console.log('MODULES:', (body.match(/(\d+) modules/)||[,'?'])[1], '| WEEKS/HOURS:', (body.match(/(\d+) wks · (\d+)h/)||[,'?','?']).slice(1).join(' / '));
  console.log('MODULE HEADINGS:', ['Formats & Workflow','Cutting & Assembly','Story & Rhythm','Colour Correction & Grading','Audio & Music','Motion & Effects','Delivery & Formats','Client Work & Capstone'].filter(m=>body.includes(m)).length, '/ 8');
  console.log('CAPSTONE LISTED:', /A 60-Second Brand Film and Three Cutdowns/.test(body));

  // open a specific lesson through the placement picker (the honest learner path)
  await p.selectOption('#placement-select', 've-113').catch(e=>console.log('select failed', e.message));
  await p.waitForTimeout(500);
  const jumpTxt = await p.locator('#placement').innerText().catch(()=>'');
  console.log('PICKER SAYS:', (jumpTxt.match(/You will open[\s\S]{0,140}/)||[''])[0].replace(/\n+/g,' ').slice(0,150));
  const startBtn = await vis(p.getByRole('button', { name: /start at this lesson/i }));
  await startBtn.click().catch(()=>{}); await p.waitForTimeout(3500);
  const lt = await p.locator('body').innerText();
  const frames = await p.locator('iframe').evaluateAll(f=>f.map(x=>x.getAttribute('src')||''));
  console.log('LESSON OPENED:', /Correction Before Grading/.test(lt), '| YOUTUBE IFRAME:', frames.some(s=>/youtube(-nocookie)?\.com\/embed/.test(s)), '| SHORT NOTES:', lt.includes('Short notes'), '| RELATE:', lt.includes('Think of it like this'));
  console.log('LESSON X OF Y:', (lt.match(/Lesson \d+ of \d+/)||['?'])[0]);
  const quizTab = await vis(p.getByText(/Quick Challenge/i));
  console.log('QUICK CHALLENGE TAB:', !!quizTab);
  if (quizTab) {
    await quizTab.click(); await p.waitForTimeout(1200);
    const qtxt = await p.locator('body').innerText();
    console.log('QUESTION SHOWN:', /What comes before grading/.test(qtxt));
    const col = await vis(p.getByText(/^Correction: exposure, white balance, contrast$/));
    await col?.click().catch(()=>{}); await p.waitForTimeout(900);
    const after = await p.locator('body').innerText();
    console.log('ANSWER FEEDBACK:', /correct|well done|nice|right/i.test(after));
  }
  await p.screenshot({ path: 'qa/screenshots/11G-video-course.png', fullPage: false });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
