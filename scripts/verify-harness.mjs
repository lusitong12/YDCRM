import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:3007';
const SHARE = '/?pages=/intelligent-sop/harness,/intelligent-sop/materials,/intelligent-sop/overview';
const OUT = 'scripts';

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1680, height: 1050 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  // 1) 免登录分享模式进入 harness
  await page.goto(BASE + '/intelligent-sop/harness' + SHARE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  console.log('=== URL:', page.url());
  await page.screenshot({ path: `${OUT}/out-harness-full.png`, fullPage: true });

  const bodyTxt = await page.locator('body').innerText();
  console.log('=== 页面文本长度:', bodyTxt.length);
  console.log('=== 文本预览:\n', bodyTxt.slice(0, 700));

  const tabs = ['对接流程', '对话式工作台', '回调日志', 'Skill 分层', '待沟通确认'];
  console.log('\n=== Tab 命中检查 ===');
  for (const t of tabs) console.log(`  「${t}」: ${await page.getByText(t, { exact: false }).count()}`);

  console.log('\n=== 逐个 Tab 点击截图 ===');
  for (let i = 0; i < tabs.length; i++) {
    const loc = page.getByRole('tab', { name: new RegExp(tabs[i]) }).first();
    const c = await loc.count();
    if (!c) { console.log(`  未找到 tab: ${tabs[i]}`); continue; }
    await loc.click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `${OUT}/out-harness-tab-${i}-${tabs[i]}.png`, fullPage: true });
    const t2 = await page.locator('body').innerText();
    console.log(`  [${tabs[i]}] ok, 文本长度=${t2.length}`);
  }

  console.log('\n=== 关键内容断言 ===');
  const full = await page.locator('body').innerText();
  const checks = ['幂等唯一键', 'callbackId', '悠哉 ID', '草稿', 'DUPLICATE', 'Skill', '待确认'];
  for (const k of checks) console.log(`  含「${k}」: ${full.includes(k)}`);

  // 2) 素材库：AI 中台生成按钮 + AI 来源标签
  await page.goto(BASE + '/intelligent-sop/materials' + SHARE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${OUT}/out-material-library.png`, fullPage: true });
  const ml = await page.locator('body').innerText();
  console.log('\n=== 素材库 ===');
  console.log('  含「AI 中台生成」:', ml.includes('AI 中台生成'));
  console.log('  含「AI 来源」:', ml.includes('AI 来源'));
  const btn = page.getByRole('button', { name: /AI 中台生成/ }).first();
  console.log('  按钮可见:', await btn.count() ? await btn.isVisible() : false);

  console.log('\n=== console errors ===');
  errors.slice(0, 15).forEach(e => console.log('  !', e.slice(0, 200)));
  if (!errors.length) console.log('  (无)');

  await browser.close();
})();
