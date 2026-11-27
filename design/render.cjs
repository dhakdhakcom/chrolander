const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const svg = fs.readFileSync(__dirname + '/logo.svg', 'utf8');
  for (const s of [16, 32, 48, 128]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<style>html,body{margin:0;background:transparent}</style><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${s}" height="${s}">`);
    await p.screenshot({ path: `${process.argv[2]}/${s}.png`, omitBackground: true });
  }
  await p.setViewportSize({ width: 560, height: 160 });
  await p.setContent(`<body style="margin:0;display:flex;gap:24px;align-items:center;padding:16px;background:#f6f7f9">${[128,48,32,16].map(s=>`<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${s}">`).join('')}<div style="background:#131518;padding:16px;border-radius:12px;display:flex;gap:16px;align-items:center">${[48,16].map(s=>`<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${s}">`).join('')}</div></body>`);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
})();
