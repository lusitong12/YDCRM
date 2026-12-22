import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:3007';
const SHARE = '/?pages=/intelligent-sop/harness';
const OUT = 'scripts';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1680, height: 1050 } });
  await p.goto(BASE + '/intelligent-sop/harness' + SHARE, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2800);
  const tabs = ['对话式工作台', '回调日志', 'Skill 分层', '待沟通确认'];
  for (const t of tabs) {
    const loc = p.getByRole('tab', { name: new RegExp(t) }).first();
    if (!(await loc.count())) { console.log('miss', t); continue; }
    await loc.click(); await p.waitForTimeout(1200);
    const txt = await p.locator('body').innerText();
    const checks = ['幂等唯一键','callbackId','悠哉 ID','草稿','DUPLICATE','Skill','待确认','MODEL_TIMEOUT','字节流','个人层','合规层'];
    console.log(`\n=== Tab: ${t} (len=${txt.length}) ===`);
    console.log('  ' + checks.map(k => `${k}:${txt.includes(k)?'Y':'-'}`).join('  '));
    // Tab 关键行预览
    console.log('  --- 内容预览 ---');
    console.log(txt.split('\n').filter(l=>l.trim()).slice(0, 26).map(l=>'    '+l.slice(0,90)).join('\n'));
  }
  await b.close();
})();
