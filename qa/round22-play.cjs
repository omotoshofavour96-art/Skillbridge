const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  const email = 'mentor-' + Date.now() + '@skillbridge.test';
  await p.locator('#signup-name').fill('Mentorship QA');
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
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ }));
  console.log('NAV ITEM:', Boolean(nav));
  await nav.click(); await p.waitForTimeout(2000);
  let t = await p.locator('body').innerText();
  console.log('PAGE:', /A mentor beside you/.test(t), '| PACKAGES:', ['Portfolio & CV review','1:1 mentorship session','Career sprint','Six-week mentorship pack'].filter(x=>t.includes(x)).length, '| MENTORS:', ['Chidi Nwosu','Hannah Lindström','Nadia Benali','Lucas Ferreira','Amaka Eze','Wanjiru Kamau'].filter(x=>t.includes(x)).length, '| FREE NOTE:', /only paid part/.test(t));
  // pick career sprint + Nadia, fill goal
  await p.getByRole('button', { name: /Career sprint/ }).first().click();
  await p.getByRole('button', { name: /Nadia Benali/ }).first().click();
  await p.locator('#mentor-goal').fill('I finished the UX pathway and have two case studies. I want help deciding whether to add a third or start applying for junior roles.');
  await p.locator('#mentor-when').fill('weekday evenings after 18:00 WAT');
  await p.getByRole('button', { name: /Request this session/i }).click();
  await p.waitForTimeout(4500);
  t = await p.locator('body').innerText();
  console.log('REQUEST CREATED:', /Awaiting payment/.test(t), '| AMOUNT ON CARD:', /₦45,000/.test(t), '| TRANSFER STEP:', /Transfer reference/i.test(t));
  await p.locator('input[id^="ref-"]').first().fill('TRF-QA-778129');
  await p.getByRole('button', { name: /I have paid/i }).click();
  await p.waitForTimeout(4000);
  t = await p.locator('body').innerText();
  console.log('PAYMENT RECORDED:', /Payment recorded/.test(t), '| REF SHOWN:', /TRF-QA-778129/.test(t));
  console.log('HISTORY TABLE:', /Your mentorship history/.test(t));
  await p.screenshot({ path: 'qa/screenshots/9X-mentorship.png', fullPage: true });
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  console.log('EMAIL:', email);
  await b.close();
})();
