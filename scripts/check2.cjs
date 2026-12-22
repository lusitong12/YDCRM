const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const css=`:root{--foreground:#1f2329;--secondary:#f2f4f7;--border:#d9dde3;--muted-foreground:#646a73;--font-sans:"PingFang SC",sans-serif}
body{margin:0;background:#fff;font-family:var(--font-sans)}.c-amber{--node-bg:#fdf3e2;--node-border:#e0b878;--node-text:#1f2329;--node-text-sub:#6b5a3e}.c-blue{--node-bg:#eaf1fb;--node-border:#93b4e0;--node-text:#1f2329;--node-text-sub:#3f5675}.c-green{--node-bg:#e8f5e6;--node-border:#8ac37f;--node-text:#1f2329;--node-text-sub:#3f5c3a}.c-purple{--node-bg:#f1ecfb;--node-border:#b3a0e0;--node-text:#1f2329;--node-text-sub:#4f4375}
.ts{font:400 12px var(--font-sans)}.th{font:500 14px var(--font-sans)}.tl{font:400 11px var(--font-sans)}.arr{stroke:#8a919c;stroke-width:1.5;fill:none}`;
(async()=>{
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
for(const f of process.argv.slice(2)){
 const svg=fs.readFileSync(f,'utf8');const vb=svg.match(/viewBox="0 0 680 (\d+)"/);const h=Number(vb[1]);
 fs.writeFileSync('/tmp/sop-diagrams/t.html',`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div style="width:680px">${svg}</div></body></html>`);
 await p.setViewportSize({width:680,height:h});await p.goto('file:///tmp/sop-diagrams/t.html');await p.waitForTimeout(200);
 const r=await p.evaluate(()=>{const s=document.querySelector('svg');const ts=[...s.querySelectorAll('text')].map(t=>({t:t.textContent.slice(0,32),b:t.getBoundingClientRect()}));const o=[];
 for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i].b,c=ts[j].b;
  const ov=!(a.right<c.left+2||a.left>c.right-2||a.bottom<c.top+2||a.top>c.bottom-2);
  if(ov)o.push(`OVERLAP "${ts[i].t}" <> "${ts[j].t}"`);}
 for(const x of ts){if(x.b.right>640.5)o.push(`OVERFLOW-R ${x.b.right.toFixed(1)} "${x.t}"`);if(x.b.left<39.5)o.push(`OVERFLOW-L ${x.b.left.toFixed(1)} "${x.t}"`);}
 return o;});
 console.log('==',path.basename(f),r.length?r.join('\n'):'no text overlap / no overflow');
}
await b.close();})();
