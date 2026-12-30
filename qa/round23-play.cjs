const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  const email = 'placement-' + Date.now() + '@skillbridge.test';
  await p.locator('#signup-name').fill('Placement QA');
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6500);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }

  /* ---------- Placement: pick where you start ---------- */
  const navPathways = await vis(p.getByRole('button', { name: /^Pathways$/ }));
  console.log('PATHWAYS NAV:', Boolean(navPathways));
  await navPathways.click(); await p.waitForTimeout(1500);
  const firstOpen = await vis(p.getByRole('button', { name: /Preview roadmap|Open pathway/i }));
  await firstOpen.click(); await p.waitForTimeout(1800);
  let t = await p.locator('body').innerText();
  console.log('PLACEMENT PANEL:', /Already know some of this\? Choose where you start\./.test(t), '| SELECT:', Boolean(await p.locator('#placement-select').count()), '| CHIPS:', ['New to this — start at lesson 1','I know the basics','I already work in this'].filter(x=>t.includes(x)).join(' / '));
  const groups = await p.locator('#placement-select optgroup').count();
  const opts = await p.locator('#placement-select option').count();
  console.log('SELECT GROUPS:', groups, '| OPTIONS:', opts);
  // pick a lesson in the third module and check the preview resolves
  const third = p.locator('#placement-select optgroup').nth(2).locator('option').first();
  const thirdVal = await third.getAttribute('value');
  const thirdLabel = await third.innerText();
  await p.locator('#placement-select').selectOption(thirdVal);
  await p.waitForTimeout(500);
  t = await p.locator('body').innerText();
  console.log('PREVIEW FOR:', thirdLabel.slice(0,40), '| SHOWN:', t.includes(thirdLabel.replace(/^\d+\.\s*/,'').replace(' ✓','').slice(0,28)));
  await p.screenshot({ path: 'qa/screenshots/9Z-placement.png', fullPage: true });
  await p.locator('button[data-placement="custom"]').click();
  await p.waitForTimeout(2200);
  t = await p.locator('body').innerText();
  const jumpedTitle = await p.locator('h2').first().innerText().catch(()=>'');
  console.log('JUMPED TO LESSON:', jumpedTitle.slice(0,45), '| MATCHES PICK:', thirdLabel.replace(/^\d+\.\s*/,'').replace(' ✓','').slice(0,20).length>0 && jumpedTitle.includes(thirdLabel.replace(/^\d+\.\s*/,'').replace(' ✓','').slice(0,20)));
  console.log('PLAYER JUMP SELECT:', Boolean(await p.locator('#lesson-jump').count()));
  // jump again from inside the player to lesson 2
  const jumpOpts = p.locator('#lesson-jump option');
  console.log('PLAYER LESSON OPTIONS:', await jumpOpts.count());
  const secondVal = await jumpOpts.nth(1).getAttribute('value');
  await p.locator('#lesson-jump').selectOption(secondVal); await p.waitForTimeout(1800);
  const nowTitle = await p.locator('h2').first().innerText().catch(()=>'');
  console.log('PLAYER JUMP WORKED:', nowTitle.slice(0,45), '| CHANGED:', nowTitle !== jumpedTitle);

  /* ---------- Mentorship before / after the seat migration ---------- */
  const navM = await vis(p.getByRole('button', { name: /^Mentorship$/ }));
  await navM.click(); await p.waitForTimeout(2500);
  t = await p.locator('body').innerText();
  console.log('MENTORSHIP LOADS:', /A mentor beside you/.test(t), '| DESK HIDDEN FROM LEARNER:', !/Mentor desk/.test(t));
  await p.getByRole('button', { name: /1:1 mentorship session/ }).first().click();
  await p.getByRole('button', { name: /Lucas Ferreira/ }).first().click();
  await p.locator('#mentor-goal').fill('I already work as a junior developer and want a portfolio review before I apply for mid-level roles in Lagos.');
  await p.getByRole('button', { name: /Request this session/i }).click();
  await p.waitForTimeout(4500);
  t = await p.locator('body').innerText();
  console.log('REQUEST CREATED:', /Awaiting payment/.test(t), '| PAY STEP HONEST:', /has not added their payout details|Pay ₦25,000 straight to Lucas Ferreira/.test(t));
  await p.screenshot({ path: 'qa/screenshots/10A-mentorship-payout.png', fullPage: true });
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  console.log('EMAIL:', email);
  await b.close();
})();
