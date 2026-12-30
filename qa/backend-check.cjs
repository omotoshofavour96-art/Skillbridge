const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });

  await p.getByRole('tab', { name: /create account/i }).click();
  await p.waitForTimeout(500);
  await p.locator('#signup-name').fill('Backend Check');
  await p.locator('#signup-email').fill('backend-check@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await p.getByText(/I am here to learn/i).first().click().catch(() => {});
  const boxes = p.locator('input[type="checkbox"]');
  for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(3000);
  for (let i = 0; i < 6; i++) {
    const next = p.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i }).last();
    if (!(await next.count())) break;
    if (!(await next.isEnabled().catch(() => false))) {
      const cb = p.locator('input[type="checkbox"]:not(:checked)').first();
      if (await cb.count()) await cb.check({ force: true }).catch(() => {});
      await p.waitForTimeout(400);
    }
    if (!(await next.isEnabled().catch(() => false))) break;
    await next.click().catch(() => {}); await p.waitForTimeout(1400);
  }
  await p.getByText('Pathways', { exact: false }).first().click().catch(() => {});
  await p.waitForTimeout(1500);
  const body = await p.content();
  console.log('BACKEND PATHWAY LISTED:', /Backend Development/.test(body));
  console.log('5 PATHWAYS ON SCREEN:', /Graphic Design/.test(body) && /Frontend/.test(body) && /Product/.test(body) && /Data Storytelling/.test(body) && /Backend Development/.test(body));
  await p.screenshot({ path: 'qa/screenshots/97-pathways-five.png' });

  await p.getByText('Backend Development', { exact: false }).first().click().catch(() => {});
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'qa/screenshots/98-backend-pathway.png' });
  const openBtn = p.getByRole('button', { name: /continue|start|open|resume|view skill tree/i }).first();
  if (await openBtn.count()) { await openBtn.click().catch(() => {}); await p.waitForTimeout(2000); }
  await p.getByText('Lesson Player', { exact: false }).first().click().catch(() => {});
  await p.waitForTimeout(2200);
  const iframes = p.locator('iframe');
  console.log('IFRAMES:', await iframes.count());
  for (let i = 0; i < await iframes.count(); i++) console.log('  src:', await iframes.nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/99-backend-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0, 3) : 'none');
  await b.close();
})();
