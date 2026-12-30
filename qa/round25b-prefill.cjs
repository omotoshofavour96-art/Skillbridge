// The mentor's saved payout must load back into the form on a fresh visit —
// otherwise they retype it and can accidentally flag their own seat for review.
const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
  const si = await vis(p.getByRole('button', { name: /^Sign in$/i })); await si.click(); await p.waitForTimeout(700);
  await p.locator('#signin-email').fill(process.env.QA_EMAIL);
  await p.locator('#signin-password').fill('Bridge2026learn');
  await p.getByRole('button', { name: /^Sign in$/ }).last().click(); await p.waitForTimeout(6500);
  const nav = await vis(p.getByRole('button', { name: /^Mentorship$/ })); await nav.click(); await p.waitForTimeout(3200);
  await p.waitForSelector('#payout-bank', { timeout: 20000 });
  await p.waitForTimeout(2500);
  console.log('BANK PREFILLED:', await p.locator('#payout-bank').inputValue());
  console.log('NUMBER PREFILLED:', await p.locator('#payout-account-number').inputValue());
  console.log('NAME PREFILLED:', await p.locator('#payout-account-name').inputValue());
  const btn = p.getByRole('button', { name: /Save payout details/i });
  console.log('SAVE DISABLED UNTIL EDITED:', await btn.first().isDisabled().catch(()=>'n/a'));
  await p.locator('#payout-account-number').fill('7777777777');
  await p.waitForTimeout(300);
  console.log('SAVE ENABLED AFTER EDIT:', !(await btn.first().isDisabled().catch(()=>true)));
  await p.screenshot({ path: 'qa/screenshots/10H-payout-prefill.png', fullPage: true });
  console.log('ERRORS:', errs.length ? errs.slice(0,2) : 'none');
  await b.close();
})();
