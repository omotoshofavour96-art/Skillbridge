// Round 25 — the anti-fraud guards, tested for real:
//   A. a mentor cannot point payments at somebody else's account
//   B. changing the payout account hides it from learners until an admin clears it
//   C. a learner can report "it did not happen", and the count lands on the record
const { chromium } = require('playwright');
const fs = require('fs');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split('\n').filter(l=>l.includes('=')&&!l.startsWith('#'))
  .map(l=>[l.slice(0,l.indexOf('=')).trim(), l.slice(l.indexOf('=')+1).trim()]));

async function token(page) {
  return page.evaluate(() => {
    for (const st of [localStorage, sessionStorage]) for (let i=0;i<st.length;i++) {
      const k = st.key(i); if (!k || !k.toLowerCase().includes('auth')) continue;
      try { const v = JSON.parse(st.getItem(k)); const t = v.access_token || (v.currentSession&&v.currentSession.access_token); if (t) return t; } catch {}
    }
    return null;
  });
}
async function rpc(page, fn, args) {
  const tok = await token(page);
  return page.evaluate(async ({ url, key, tok, fn, args }) => {
    const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method:'POST',
      headers:{ apikey:key, authorization:`Bearer ${tok}`, 'content-type':'application/json' }, body: JSON.stringify(args) });
    return { ok: r.ok, status: r.status, body: r.ok ? await r.json().catch(()=>null) : await r.text() };
  }, { url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_PUBLISHABLE_KEY, tok, fn, args });
}
async function rest(page, path, init) {
  const tok = await token(page);
  return page.evaluate(async ({ url, key, tok, path, init }) => {
    const r = await fetch(`${url}/rest/v1/${path}`, {
      method: (init && init.method) || 'GET',
      headers: { apikey: key, authorization: `Bearer ${tok}`, 'content-type': 'application/json',
                 prefer: (init && init.prefer) || '' },
      body: init && init.body ? JSON.stringify(init.body) : undefined,
    });
    const text = await r.text();
    let body = text;
    try { body = JSON.parse(text); } catch {}
    return { ok: r.ok, status: r.status, body };
  }, { url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_PUBLISHABLE_KEY, tok, path, init });
}

async function signup(p, { name, email, role }) {
  await p.goto((process.env.QA_URL || 'http://127.0.0.1:8080') + '/', { waitUntil: 'networkidle' });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill(name);
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  if (role === 'admin') {
    await p.locator('input[name="account-role"][value="admin"]').check().catch(()=>{});
    await p.waitForTimeout(400);
    if (await p.locator('#signup-code').count()) await p.locator('#signup-code').fill(process.env.ADMIN_CODE);
  } else await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6500);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }
}
async function gotoMentorship(p) {
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ })); await nav.click(); await p.waitForTimeout(2800);
}

(async () => {
  const b = await chromium.launch();
  const stamp = Date.now();
  const mentorEmail = `safe-mentor-${stamp}@skillbridge.test`;
  const learnerEmail = `safe-learner-${stamp}@skillbridge.test`;

  // mentor + admin
  const mp = await (await b.newContext({ viewport:{width:1440,height:1100} })).newPage();
  await signup(mp, { name: 'Safeguard Mentor', email: mentorEmail });
  const ap = await (await b.newContext({ viewport:{width:1440,height:1100} })).newPage();
  await signup(ap, { name: 'Safeguard Admin', email: `safe-admin-${stamp}@skillbridge.test`, role: 'admin' });
  await gotoMentorship(ap);
  const reset = await rpc(ap, 'admin_reset_mentor_seat', { p_mentor_id: 'lucas' });
  console.log('0 RESET SEAT:', reset.ok);
  const give = await rpc(ap, 'assign_mentor_seat', { p_mentor_id: 'lucas', p_email: mentorEmail });
  console.log('0 SEAT GIVEN:', give.ok, give.ok ? '' : give.body);

  // A — a mentor cannot use someone else's account name
  await mp.reload({ waitUntil: 'networkidle' }); await gotoMentorship(mp);
  await mp.locator('#payout-bank').fill('Zenith Bank');
  await mp.locator('#payout-account-name').fill('Chinedu Okonkwo');
  await mp.locator('#payout-account-number').fill('1234567890');
  await mp.getByRole('button', { name: /Save payout details/i }).click();
  await mp.waitForTimeout(3000);
  let t = await mp.locator('body').innerText();
  console.log('A WRONG NAME REFUSED:', /must be your own name/i.test(t));

  // correct name
  await mp.locator('#payout-account-name').fill('Lucas Ferreira');
  await mp.getByRole('button', { name: /Save payout details/i }).click();
  await mp.waitForTimeout(3500);
  t = await mp.locator('body').innerText();
  console.log('A OWN NAME ACCEPTED:', /Learners can pay you/i.test(t));

  // learner books Lucas and sees the account
  const lp = await (await b.newContext({ viewport:{width:1440,height:1100} })).newPage();
  await signup(lp, { name: 'Safeguard Learner', email: learnerEmail });
  await gotoMentorship(lp);
  await lp.getByRole('button', { name: /1:1 mentorship session/ }).first().click();
  await lp.getByRole('button', { name: /Lucas Ferreira/ }).first().click();
  await lp.locator('#mentor-goal').fill('I want a portfolio review before I start applying for junior frontend roles this month.');
  await lp.getByRole('button', { name: /Request this session/i }).click();
  await lp.waitForTimeout(4500);
  t = await lp.locator('body').innerText();
  console.log('B LEARNER SEES ACCOUNT:', /1234567890/.test(t));

  // B — the mentor changes the account: learners must stop seeing it
  await mp.reload({ waitUntil: 'networkidle' });
  await mp.waitForTimeout(1500);
  await gotoMentorship(mp);
  await mp.waitForSelector('#payout-bank', { timeout: 20000 });
  await mp.waitForFunction(() => {
    const el = document.querySelector('#payout-bank');
    return Boolean(el && el.value);
  }, null, { timeout: 25000 }).catch(() => console.log('B NOTE: saved bank did not prefill in time'));
  await mp.locator('#payout-bank').fill('Zenith Bank');
  await mp.locator('#payout-account-name').fill('Lucas Ferreira');
  await mp.locator('#payout-account-number').fill('9998887776');
  await mp.locator('#payout-note').fill('New account — please wait for review.');
  await mp.getByRole('button', { name: /Save payout details/i }).click();
  await mp.waitForTimeout(3500);
  const probe = await rpc(lp, 'mentor_public_record', {});
  const lucas = Array.isArray(probe.body) ? probe.body.find((r) => r.mentor_id === 'lucas') : null;
  console.log('B SEAT FLAGGED FOR REVIEW:', Boolean(lucas && lucas.under_review), '| payout_ready:', Boolean(lucas && lucas.payout_ready));
  await lp.reload({ waitUntil: 'networkidle' }); await gotoMentorship(lp);
  t = await lp.locator('body').innerText();
  console.log('B LEARNER NO LONGER SEES NEW ACCOUNT:', !/9998887776/.test(t));

  // admin clears it → learner sees it again
  await gotoMentorship(ap);
  const clear = await rpc(ap, 'admin_review_mentor_seat', { p_mentor_id: 'lucas', p_approve: true, p_suspend: false });
  console.log('B ADMIN CLEARED:', clear.ok);
  await lp.reload({ waitUntil: 'networkidle' }); await gotoMentorship(lp);
  t = await lp.locator('body').innerText();
  console.log('B LEARNER SEES IT AGAIN:', /9998887776/.test(t));

  // C — the learner reports that it did not happen, and it lands on the record
  const mine = await rest(lp, 'mentorship_requests?select=id,status,mentor_id&limit=1');
  const req = Array.isArray(mine.body) ? mine.body[0] : null;
  if (!req) {
    console.log('C SKIPPED: no request row visible');
  } else {
    const confirm = await rest(mp, `mentorship_requests?id=eq.${req.id}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { status: 'confirmed', scheduled_for: '2027-02-01T18:00:00Z' },
    });
    console.log('C MENTOR CONFIRMED:', confirm.ok);
    const rate = await rpc(lp, 'submit_mentor_rating', {
      p_request_id: req.id, p_score: 2, p_happened: false, p_comment: 'Nobody joined the call.',
    });
    console.log('C REPORT ACCEPTED:', rate.ok, rate.ok ? '' : String(rate.body).slice(0, 120));
    const after = await rpc(lp, 'mentor_public_record', {});
    const row = Array.isArray(after.body) ? after.body.find((r) => r.mentor_id === 'lucas') : null;
    console.log('C NO-SHOW COUNTED:', Boolean(row && row.no_shows >= 1), '| ratings:', row && row.ratings_count);
  }

  await lp.screenshot({ path: 'qa/screenshots/10G-safeguards.png', fullPage: true });
  console.log('MENTOR EMAIL:', mentorEmail, '| LEARNER EMAIL:', learnerEmail);
  await b.close();
})();
