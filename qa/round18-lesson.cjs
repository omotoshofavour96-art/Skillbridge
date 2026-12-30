const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill('Design QA');
  await p.locator('#signup-email').fill('gdbg-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1600); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(3000); }
  const btns = p.locator('button');
  const names = [];
  for (let i=0;i<await btns.count();i++){ const t=(await btns.nth(i).innerText().catch(()=>'')).trim(); if(t && await btns.nth(i).isVisible().catch(()=>false)) names.push(t.slice(0,40)); }
  console.log('DASH BUTTONS:', JSON.stringify(names.slice(0,25)));
  const op = await vis(p.getByRole('button', { name: /open pathway|start|continue|resume|begin|open lesson/i }));
  if (op) { await op.click().catch(()=>{}); await p.waitForTimeout(2500); }
  const b2 = p.locator('button'); const n2=[];
  for (let i=0;i<await b2.count();i++){ const t=(await b2.nth(i).innerText().catch(()=>'')).trim(); if(t && /lesson|start|continue|begin|open|watch/i.test(t) && await b2.nth(i).isVisible().catch(()=>false)) n2.push(t.slice(0,50)); }
  console.log('PATHWAY BUTTONS:', JSON.stringify(n2.slice(0,20)));
  const les = await vis(p.getByRole('button', { name: /lesson|start|continue|begin|watch/i }));
  if (les) { await les.click().catch(()=>{}); await p.waitForTimeout(3000); }
  const l = await p.locator('body').innerText();
  console.log('LESSON PAGE:', ['Short notes','Key takeaways','Transcript','Quick Challenge','Quick notes'].map(x=>l.includes(x)).join(','), '| iframes:', await p.locator('iframe').count());
  const srcs = await p.locator('iframe').evaluateAll(els=>els.map(e=>e.getAttribute('src')));
  console.log('IFRAME SRC:', JSON.stringify(srcs.slice(0,2)));
  console.log('TITLE:', (l.split('\n').filter(x=>x.trim()).slice(0,6).join(' | ')).slice(0,220));
  await b.close();
})();
