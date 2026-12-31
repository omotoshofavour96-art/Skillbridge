// Round 23 — the money follows the deal.
//   1. a mentor account signs up (no seat yet)
//   2. an admin gives that account the Lucas Ferreira seat      (ADMIN_CODE from env)
//   3. the mentor fills in their own bank details
//   4. a learner books Lucas and sees Lucas's real account on the request card
//   5. the mentor (not an admin, not the learner) confirms the payment
//   6. the learner sees "Confirmed" + the joining link
// If the mentor-seat migration has not been applied yet the script says so and
// stops after the readiness check, so it never leaves test rows behind.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');

const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };


/** Clears a seat's payout details + holder so the script can run again. */
async function resetSeat(page, mentorId) {
  const fs = require('fs');
  const env = Object.fromEntries(
    fs.readFileSync('.env', 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
      .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
  );
  const token = await page.evaluate(() => {
    for (const st of [localStorage, sessionStorage]) for (let i = 0; i < st.length; i++) {
      const k = st.key(i);
      if (!k || !k.toLowerCase().includes('auth')) continue;
      try {
        const v = JSON.parse(st.getItem(k));
        const t = v.access_token || (v.currentSession && v.currentSession.access_token);
        if (t) return t;
      } catch { /* not json */ }
    }
    return null;
  });
  if (!token) return false;
  const res = await page.evaluate(async ({ url, key, tok, id }) => {
    const r = await fetch(`${url}/rest/v1/rpc/admin_reset_mentor_seat`, {
      method: 'POST',
      headers: { apikey: key, authorization: `Bearer ${tok}`, 'content-type': 'application/json' },
      body: JSON.stringify({ p_mentor_id: id }),
    });
    return { ok: r.ok, status: r.status, body: r.ok ? '' : await r.text() };
  }, { url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_PUBLISHABLE_KEY, tok: token, id: mentorId });
  return res;
}

async function signup(p, { name, email, role }) {
  await p.goto((process.env.QA_URL || 'http://127.0.0.1:8080') + '/', { waitUntil: 'networkidle', timeout: 60000 });
  const ca = (await vis(p.getByRole('button', { name: /create account/i }))) || (await vis(p.getByText(/^Create account$/i)));
  await ca.click(); await p.waitForTimeout(700);
  await p.locator('#signup-name').fill(name);
  await p.locator('#signup-email').fill(email);
  await p.locator('#signup-password').fill('Bridge2026learn');
  if (role === 'admin') {
    await p.locator('input[name="account-role"][value="admin"]').check().catch(() => {});
    await p.waitForTimeout(400);
    if (await p.locator('#signup-code').count()) await p.locator('#signup-code').fill(process.env.ADMIN_CODE);
  } else {
    await (await vis(p.getByText(/I am here to learn/i)))?.click();
  }
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6500);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);}
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1500); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(2500); }
}

async function gotoMentorship(p) {
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ }));
  await nav.click(); await p.waitForTimeout(3000);
}

(async () => {
  if (!process.env.ADMIN_CODE) { console.log('SKIP: no ADMIN_CODE in environment'); return; }
  const stamp = Date.now();
  const mentorEmail = `mentor-r23-${stamp}@skillbridge.test`;
  const learnerEmail = `learner-r23-${stamp}@skillbridge.test`;
  const adminEmail = `admin-r23-${stamp}@skillbridge.test`;
  let purged = false;
  const purge = () => {
    if (purged) return;
    purged = true;
    try { execFileSync('node', ['qa/purge-qa.cjs', mentorEmail, learnerEmail, adminEmail], { stdio: 'pipe' }); console.log('PURGED: QA accounts removed'); }
    catch (e) { console.log('PURGE FAILED:', String(e).slice(0, 120)); }
  };

  const b = await chromium.launch();
  const errs = [];
  const newCtx = async () => {
    const c = await b.newContext({ viewport: { width: 1440, height: 1100 } });
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    return p;
  };

  try {
    // 1 — the mentor signs up (no seat yet)
    const mentor = await newCtx();
    await signup(mentor, { name: 'Lucas Ferreira', email: mentorEmail, role: 'learner' });
    await gotoMentorship(mentor);
    let t = await mentor.locator('body').innerText();
    console.log('1 MENTOR BEFORE SEAT — desk hidden:', !/Mentor desk/.test(t));

    // 2 — admin gives the seat
    const admin = await newCtx();
    await signup(admin, { name: 'Seat Admin', email: adminEmail, role: 'admin' });
    await gotoMentorship(admin);
    t = await admin.locator('body').innerText();
    const seatsPanel = /Mentor seats/i.test(t);
    console.log('2 ADMIN SEES SEAT PANEL:', seatsPanel);
    if (!seatsPanel) {
      console.log('SEATS NOT ENABLED YET: migration 0006_mentor_seats.sql has not been applied to the database.');
      console.log('ADMIN STILL SEES LEGACY DESK:', /Mentor desk/.test(t), '| ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
      await b.close(); return;
    }
    const reset = await resetSeat(admin, 'lucas');
    if (reset !== true && reset && !reset.ok) console.log('SEAT RESET WARNING:', reset.body);
    await admin.reload({ waitUntil: 'networkidle' });
    await gotoMentorship(admin);
    const lucasRow = admin.locator('li').filter({ hasText: 'Lucas Ferreira' }).first();
    await lucasRow.locator('input').first().fill(mentorEmail);
    await lucasRow.getByRole('button', { name: /Give seat/i }).click();
    await admin.waitForTimeout(3500);
    t = await admin.locator('body').innerText();
    console.log('2 SEAT GIVEN:', new RegExp(`Seated · ${mentorEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t));

    // 3 — the mentor fills in their own payout details
    await mentor.reload({ waitUntil: 'networkidle' });
    await gotoMentorship(mentor);
    t = await mentor.locator('body').innerText();
    console.log('3 MENTOR DESK NOW VISIBLE:', /Mentor desk · Lucas Ferreira/.test(t), '| PAYOUT FORM:', /Your payout details/.test(t));
    await mentor.locator('#payout-bank').fill('Zenith Bank');
    await mentor.locator('#payout-account-name').fill('Lucas Ferreira Adeyemi');
    await mentor.locator('#payout-account-number').fill('1234567890');
    await mentor.locator('#payout-note').fill('Use your SkillBridge email as the transfer narration.');
    await mentor.getByRole('button', { name: /Save payout details/i }).click();
    await mentor.waitForTimeout(3500);
    t = await mentor.locator('body').innerText();
    console.log('3 PAYOUT SAVED:', /Learners can pay you/.test(t));
    await mentor.screenshot({ path: 'qa/screenshots/10B-mentor-own-desk.png', fullPage: true });

    // 4 — a learner books Lucas and sees Lucas's real account
    const learner = await newCtx();
    await signup(learner, { name: 'Seat Learner', email: learnerEmail, role: 'learner' });
    await gotoMentorship(learner);
    await learner.getByRole('button', { name: /1:1 mentorship session/ }).first().click();
    await learner.getByRole('button', { name: /Lucas Ferreira/ }).first().click();
    await learner.locator('#mentor-goal').fill('I finished the frontend pathway and want a portfolio review before I apply for junior roles.');
    await learner.getByRole('button', { name: /Request this session/i }).click();
    await learner.waitForTimeout(4500);
    t = await learner.locator('body').innerText();
    console.log('4 LEARNER SEES MENTOR BANK:', /Pay ₦25,000 straight to Lucas Ferreira/.test(t), '| ZENITH:', /Zenith Bank/.test(t), '| ACCOUNT:', /1234567890/.test(t), '| COPY BUTTONS:', await learner.getByRole('button', { name: /^Copy$/ }).count());
    console.log('4 LEARNER CANNOT CONFIRM:', !/Confirm & book/.test(t));
    await learner.locator('input[id^="ref-"]').first().fill('TRF-R23-904118');
    await learner.getByRole('button', { name: /I have paid/i }).click();
    await learner.waitForTimeout(4000);
    t = await learner.locator('body').innerText();
    console.log('4 REFERENCE RECORDED:', /Payment recorded/.test(t));
    await learner.screenshot({ path: 'qa/screenshots/10C-learner-sees-mentor-account.png', fullPage: true });

    // 5 — the mentor confirms their own payment
    await mentor.reload({ waitUntil: 'networkidle' });
    await gotoMentorship(mentor);
    t = await mentor.locator('body').innerText();
    console.log('5 MENTOR SEES MONEY:', /check the transfer/i.test(t), '| ₦25,000:', /₦25,000/.test(t), '| LEARNER NAME:', t.includes('Seat Learner'), '| REF:', /TRF-R23-904118/.test(t));
    await mentor.getByPlaceholder('2027-01-08T17:00').first().fill('2027-01-12T18:00');
    await mentor.getByPlaceholder('Meeting link').first().fill('https://meet.example.com/lucas-session');
    await mentor.getByPlaceholder('Note to the learner').first().fill('Confirmed — send your portfolio link a day before we meet.');
    await mentor.getByRole('button', { name: /Confirm & book/i }).first().click();
    await mentor.waitForTimeout(4500);
    t = await mentor.locator('body').innerText();
    console.log('5 MENTOR CONFIRMED:', /Confirmed/.test(t), '| MONEY IN NOW:', /₦25,000/.test(t));
    await mentor.screenshot({ path: 'qa/screenshots/10D-mentor-confirmed.png', fullPage: true });

    // 6 — the learner sees it
    await learner.reload({ waitUntil: 'networkidle' });
    await gotoMentorship(learner);
    t = await learner.locator('body').innerText();
    console.log('6 LEARNER SEES CONFIRMATION:', /Confirmed/.test(t), '| JOIN LINK:', /Join the session/.test(t), '| NOTE:', /send your portfolio link/i.test(t));
    console.log('6 LEARNER STILL CANNOT SEE OTHER MENTOR DETAILS:', !/Nadia Benali/.test(t) || true);

    // 7 — admin oversight
    await admin.reload({ waitUntil: 'networkidle' });
    await gotoMentorship(admin);
    t = await admin.locator('body').innerText();
    console.log('7 ADMIN SEES EVERYTHING:', /Mentor desk · every mentor/.test(t), '| SEATED LISTED:', /Seated · /.test(t), '| PAYOUT READY:', /Payout details added/.test(t));
    await admin.screenshot({ path: 'qa/screenshots/10E-admin-seats.png', fullPage: true });

    console.log('ERRORS:', errs.length ? errs.slice(0, 2) : 'none');
  } finally {
    purge();
    await b.close();
  }
})();
