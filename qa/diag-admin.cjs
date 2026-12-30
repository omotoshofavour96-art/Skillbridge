const { chromium } = require('playwright');
const fs = require('fs');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(600);
  const email = `diagadmin-${Date.now()}@skillbridge.test`;
  await p.locator('#signup-name').fill('Diag Admin');
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  await p.locator('input[name="account-role"][value="admin"]').check().catch(()=>{});
  await p.waitForTimeout(400);
  if (await p.locator('#signup-code').count()) await p.locator('#signup-code').fill(process.env.ADMIN_CODE);
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(7000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) await enter.click();
  await p.waitForTimeout(3000);
  const tok = await p.evaluate(() => {
    for (const st of [localStorage, sessionStorage]) for (let i=0;i<st.length;i++) {
      const k = st.key(i); if (!k || !k.toLowerCase().includes('auth')) continue;
      try { const v = JSON.parse(st.getItem(k)); const t = v.access_token || (v.currentSession&&v.currentSession.access_token); if (t) return t; } catch {}
    }
    return null;
  });
  fs.writeFileSync('/tmp/admin_token.txt', tok || '');
  console.log('EMAIL:', email, '| TOKEN:', Boolean(tok));
  // what the app itself shows
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ })); await nav.click(); await p.waitForTimeout(2500);
  const t = await p.locator('body').innerText();
  console.log('SEAT PANEL:', /seated/i.test(t), '| OPEN SEAT COUNT:', (t.match(/Open seat/g)||[]).length, '| ERRORS SHOWN:', /Could not/.test(t));
  await b.close();
})();
