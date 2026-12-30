const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1200 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(600);
  const email = `diagmentor-${Date.now()}@skillbridge.test`;
  await p.locator('#signup-name').fill('Diag Mentor');
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6500);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) await enter.click();
  await p.waitForTimeout(2500);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ })); await nav.click(); await p.waitForTimeout(3000);
  console.log('EMAIL:', email);
  const t = await p.locator('body').innerText();
  console.log('DESK:', /Mentor desk/.test(t), '| FORM:', /Your payout details/.test(t), '| SEAT NEEDED MSG:', /seat/i.test(t.slice(0, 3000)));
  if (await p.locator('#payout-bank').count()) {
    await p.locator('#payout-bank').fill('Zenith Bank');
    await p.waitForTimeout(300);
    console.log('after bank fill →', await p.locator('#payout-bank').inputValue());
    await p.locator('#payout-account-name').fill('Diag Mentor');
    await p.locator('#payout-account-number').fill('1234567890');
    await p.locator('#payout-note').fill('narration note');
    await p.waitForTimeout(300);
    const btn = p.getByRole('button', { name: /Save payout details/i });
    console.log('BUTTONS:', await btn.count(), '| DISABLED:', await btn.first().isDisabled().catch(()=>'n/a'));
    console.log('values:', await p.locator('#payout-bank').inputValue(), '/', await p.locator('#payout-account-number').inputValue());
  }
  await b.close();
})();
