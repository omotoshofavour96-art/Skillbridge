// Round 23c — UI proof for the mentor-seat screens WITHOUT touching the database.
// The app is signed in for real; only the handful of REST/RPC replies the new
// feature reads are fulfilled in the browser, so every post-migration screen is
// exercised (mentor desk, payout form, money totals, admin seat directory,
// learner payout card). Nothing here writes a row anywhere.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');

const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
};

const now = new Date().toISOString();
const DEAL = {
  id: '00000000-0000-4000-8000-00000000d001',
  learner_id: '00000000-0000-4000-8000-00000000a001',
  learner_name: 'Seat Learner',
  learner_email: 'seat.learner@skillbridge.test',
  package_id: 'session-60',
  package_title: '1:1 mentorship session',
  amount_ng: 25000,
  mentor_id: 'lucas',
  mentor_name: 'Lucas Ferreira',
  pathway_title: 'Frontend Web Engineering',
  goal: 'I finished the frontend pathway and want a portfolio review before I apply.',
  preferred_window: 'weekday evenings after 18:00 WAT',
  status: 'payment_sent',
  payment_reference: 'TRF-MOCK-904118',
  scheduled_for: null,
  meeting_link: null,
  mentor_note: null,
  created_at: now,
  updated_at: now,
};
let payout = { mentor_id: 'lucas', bank_name: '', account_name: '', account_number: '', payment_note: '' };

function wantsObject(req) {
  return String(req.headers()['accept'] || '').includes('vnd.pgrst.object');
}

async function installMocks(page, { seat, deals, seats, payoutSeed }) {
  payout = payoutSeed;
  await page.route('**/rest/v1/**', async (route) => {
    const req = route.request();
    const url = req.url();
    const method = req.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });

    const json = (payload) =>
      route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(payload) });

    if (url.includes('/rest/v1/rpc/my_mentor_seat')) return json(seat ?? null);

    if (url.includes('/rest/v1/rpc/mentor_seat_directory')) return json(seats ?? []);

    if (url.includes('/rest/v1/rpc/assign_mentor_seat') || url.includes('/rest/v1/rpc/release_mentor_seat')) {
      return route.fulfill({ status: 204, headers: CORS });
    }

    if (url.includes('/rest/v1/mentor_profiles')) {
      if (method === 'PATCH' || method === 'POST') {
        const patch = JSON.parse(req.postData() || '{}');
        payout = { ...payout, ...patch };
        return json(wantsObject(req) ? payout : [payout]);
      }
      if (payout.bank_name) return json([payout]);
      return json([]);
    }

    if (url.includes('/rest/v1/mentorship_requests')) {
      // the learner's own list filters by learner_id; the desk list does not
      if (url.includes('learner_id=eq.')) return json(deals.own ?? []);
      if (method === 'POST') {
        const row = { ...DEAL, status: 'awaiting_payment', payment_reference: null };
        return json(wantsObject(req) ? row : [row]);
      }
      return json(deals.book ?? []);
    }

    return route.continue();
  });
}

async function signup(p, { name, email, role }) {
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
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
  await nav.click(); await p.waitForTimeout(2800);
}

(async () => {
  const stamp = Date.now();
  const emails = [];
  const purge = () => { try { execFileSync('node', ['qa/purge-qa.cjs', ...emails], { stdio: 'pipe' }); console.log('PURGED: QA accounts removed'); } catch (e) { console.log('PURGE FAILED', String(e).slice(0, 100)); } };

  const b = await chromium.launch();
  const errs = [];
  const newPage = async () => {
    const c = await b.newContext({ viewport: { width: 1440, height: 1100 } });
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    return p;
  };

  try {
    /* ---------- A. mentor holding the Lucas seat ---------- */
    const mentor = await newPage();
    const mentorEmail = `mock-mentor-${stamp}@skillbridge.test`; emails.push(mentorEmail);
    await installMocks(mentor, {
      seat: 'lucas',
      deals: { own: [], book: [DEAL] },
      seats: [],
      payoutSeed: { mentor_id: 'lucas', bank_name: '', account_name: '', account_number: '', payment_note: '' },
    });
    await signup(mentor, { name: 'Mock Mentor', email: mentorEmail, role: 'learner' });
    await gotoMentorship(mentor);
    let t = await mentor.locator('body').innerText();
    console.log('A MENTOR DESK:', /Mentor desk · Lucas Ferreira/.test(t), '| PAYOUT FORM:', /Your payout details/.test(t), '| NOT ADDRESSED TO LEARNER:', /These are your own deals/.test(t));
    console.log('A MONEY TILES:', /money in/i.test(t), /check the transfer/i.test(t), /not paid yet/i.test(t), '| TO CHECK AMOUNT:', /₦25,000/.test(t));
    console.log('A SEES LEARNER + REF:', t.includes('Seat Learner'), /TRF-MOCK-904118/.test(t), '| CONFIRM CONTROL:', /Confirm & book/.test(t));
    console.log('A NO ADMIN SEAT PANEL:', !/Mentor seats/.test(t));
    // save payout details
    await mentor.locator('#payout-bank').fill('Zenith Bank');
    await mentor.locator('#payout-account-name').fill('Lucas Ferreira Adeyemi');
    await mentor.locator('#payout-account-number').fill('1234567890');
    await mentor.locator('#payout-note').fill('Use your SkillBridge email as the transfer narration.');
    await mentor.getByRole('button', { name: /Save payout details/i }).click();
    await mentor.waitForTimeout(1500);
    t = await mentor.locator('body').innerText();
    console.log('A PAYOUT SAVED:', /Learners can pay you/.test(t), '| SAVED FLAG:', /Saved/.test(t));
    await mentor.screenshot({ path: 'qa/screenshots/10B-mentor-own-desk.png', fullPage: true });

    /* ---------- B. learner with a pending request to Lucas ---------- */
    const learner = await newPage();
    const learnerEmail = `mock-learner-${stamp}@skillbridge.test`; emails.push(learnerEmail);
    await installMocks(learner, {
      seat: null,
      deals: { own: [{ ...DEAL, status: 'awaiting_payment', payment_reference: null }], book: [] },
      seats: [],
      payoutSeed: { mentor_id: 'lucas', bank_name: 'Zenith Bank', account_name: 'Lucas Ferreira Adeyemi', account_number: '1234567890', payment_note: 'Use your SkillBridge email as the transfer narration.' },
    });
    await signup(learner, { name: 'Mock Learner', email: learnerEmail, role: 'learner' });
    await gotoMentorship(learner);
    t = await learner.locator('body').innerText();
    console.log('B LEARNER SEES MENTOR ACCOUNT:', /Pay ₦25,000 straight to Lucas Ferreira/.test(t), '| BANK:', /Zenith Bank/.test(t), '| NAME:', /Lucas Ferreira Adeyemi/.test(t), '| NUMBER:', /1234567890/.test(t));
    console.log('B COPY BUTTONS:', await learner.getByRole('button', { name: /^Copy$/ }).count(), '| OWNERSHIP LINE:', /belongs to your mentor, not to SkillBridge/.test(t));
    console.log('B NO DESK FOR LEARNER:', !/Mentor desk/.test(t), '| NO CONFIRM CONTROL:', !/Confirm & book/.test(t));
    await learner.screenshot({ path: 'qa/screenshots/10C-learner-sees-mentor-account.png', fullPage: true });

    /* ---------- C. admin: seat directory ---------- */
    if (process.env.ADMIN_CODE) {
      const admin = await newPage();
      const adminEmail = `mock-admin-${stamp}@skillbridge.test`; emails.push(adminEmail);
      await installMocks(admin, {
        seat: null,
        deals: { own: [], book: [DEAL] },
        seats: [
          { mentor_id: 'chidi', claimed: false, claimed_email: null, payout_ready: false },
          { mentor_id: 'hannah', claimed: false, claimed_email: null, payout_ready: false },
          { mentor_id: 'lucas', claimed: true, claimed_email: 'lucas.mentor@skillbridge.test', payout_ready: true },
          { mentor_id: 'nadia', claimed: false, claimed_email: null, payout_ready: false },
          { mentor_id: 'amaka', claimed: false, claimed_email: null, payout_ready: false },
          { mentor_id: 'wanjiru', claimed: false, claimed_email: null, payout_ready: false },
        ],
        payoutSeed: { mentor_id: 'lucas', bank_name: 'Zenith Bank', account_name: 'Lucas Ferreira Adeyemi', account_number: '1234567890', payment_note: '' },
      });
      await signup(admin, { name: 'Mock Admin', email: adminEmail, role: 'admin' });
      await gotoMentorship(admin);
      t = await admin.locator('body').innerText();
      console.log('C ADMIN DESK:', /Mentor desk · every mentor/.test(t), '| SEAT PANEL:', /Mentor seats/.test(t), '| COUNTER:', /1\/6 seated/.test(t));
      console.log('C DIRECTORY ROWS:', await admin.locator('li:has(input[aria-label^="Email for"])').count(), '| GIVE BUTTONS:', await admin.getByRole('button', { name: /Give seat/i }).count(), '| SEATED BADGE:', /Seated · lucas.mentor@skillbridge.test/.test(t), '| PAYOUT BADGE:', /Payout details added/.test(t));
      console.log('C ADMIN SEES DEAL:', /Confirm & book/.test(t), '| NO PAYOUT FORM (no seat held):', !/Your payout details/.test(t));
      await admin.screenshot({ path: 'qa/screenshots/10E-admin-seats.png', fullPage: true });
    } else {
      console.log('C SKIPPED: no ADMIN_CODE in environment');
    }

    console.log('ERRORS:', errs.length ? errs.slice(0, 3) : 'none');
  } finally {
    purge();
    await b.close();
  }
})();
