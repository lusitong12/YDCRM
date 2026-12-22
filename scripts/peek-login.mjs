import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:3007';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  console.log('URL:', p.url());
  console.log('inputs:', await p.locator('input').count());
  console.log('buttons:', await p.locator('button').count());
  console.log('--- text ---');
  console.log((await p.locator('body').innerText()).slice(0, 600));
  await p.screenshot({ path: 'scripts/peek-login.png', fullPage: true });
  await b.close();
})();
