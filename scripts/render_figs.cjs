const fs = require('fs');
const { chromium } = require('playwright');

const css = `:root{--foreground:#1f2329;--secondary:#f2f4f7;--border:#d9dde3;--muted-foreground:#646a73;--font-sans:"PingFang SC",sans-serif}
body{margin:0;background:#fff;font-family:var(--font-sans)}
.c-amber{--node-bg:#fdf3e2;--node-border:#e0b878;--node-text:#1f2329;--node-text-sub:#6b5a3e}
.c-blue{--node-bg:#eaf1fb;--node-border:#93b4e0;--node-text:#1f2329;--node-text-sub:#3f5675}
.c-green{--node-bg:#e8f5e6;--node-border:#8ac37f;--node-text:#1f2329;--node-text-sub:#3f5c3a}
.c-purple{--node-bg:#f1ecfb;--node-border:#b3a0e0;--node-text:#1f2329;--node-text-sub:#4f4375}
.ts{font:400 12px var(--font-sans)}.th{font:500 14px var(--font-sans)}.tl{font:400 11px var(--font-sans)}
.arr{stroke:#8a919c;stroke-width:1.5;fill:none}
svg{display:block}
:root{--status-danger:#d54941;--status-danger-surface:#fdecea;--status-success:#2ea121;--status-success-surface:#e8f5e6}`;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  const files = process.argv.slice(2);
  for (const f of files) {
    const svg = fs.readFileSync(f, 'utf8');
    const h = Number(svg.match(/viewBox="0 0 680 (\d+)"/)[1]);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="wrap" style="width:680px">${svg}</div></body></html>`;
    fs.writeFileSync('/tmp/sop-diagrams/r.html', html);
    await page.setViewportSize({ width: 680, height: h });
    await page.goto('file:///tmp/sop-diagrams/r.html');
    await page.waitForTimeout(300);
    const out = f.replace(/\.svg$/, '.png');
    await page.locator('#wrap').screenshot({ path: out });
    console.log('rendered', out, 'height', h);
  }
  await browser.close();
})();
