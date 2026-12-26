/* 안쪽 페이지 위에 넣는 방 그림 만들기: 3D 건물을 방마다 가로로 길게 찍음 (둥근 모양).
   node shoot-rooms.js <build.py로 만든 폴더> <three.min.js r128 경로> <그림을 둘 폴더> → PNG (rooms/에는 webp로 줄여서 넣음) */
const { chromium } = require('playwright'), fs = require('fs');
const [site, three, out] = process.argv.slice(2);
// 방: [보이는 폭, 오른쪽으로 미는 정도(px)] — 왼쪽에 간판 카드가 놓이므로 주인공을 오른쪽에
const ROOMS = { about: [7.5, 110], results: [4.6, 330], tips: [4.8, 250], audition: [4.6, 210], booking: [4.6, 210], lesson: [4.6, 170], consult: [4.2, 230], folder: [3.6, 170], school: [4, 230], games: [3.8, 170], contact: [5.4, 150, .22] };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 1600, height: 600 } })).newPage();
  await p.route(u => u.href.startsWith('http'), r => r.request().url().includes('three.min') ? r.fulfill({ path: three, contentType: 'text/javascript' }) : r.abort());
  await p.addInitScript(() => { let q = [], id = 0; window.requestAnimationFrame = f => { q.push(f); return ++id; }; window.cancelAnimationFrame = () => { q = []; }; window.__step = k => { for (let i = 0; i < k; i++) { const a = q; q = []; a.forEach(f => f(performance.now())); } }; });
  await p.goto('file://' + fs.realpathSync(site) + '/index.html');
  await p.waitForFunction(() => window.LV3D, null, { timeout: 20000, polling: 100 });
  await p.addStyleTag({ content: '#v3>*:not(#gl),body>*:not(#v3){display:none!important}#gl{opacity:1!important;transition:none!important}' });
  for (const [id, [r, shift, az]] of Object.entries(ROOMS)) {
    await p.evaluate(([id, r, shift, az]) => { LV3D.open(id); const g = LV3D.goal; g.ox = -shift; g.oy = 0; g.dist = Math.max(r * .62, 2.3) / (2 * Math.tan(13 * Math.PI / 180)) + 1.1; g.el = .09; if (az != null) g.az = az; LV3D.settle(); __step(6); LV3D.settle(); __step(2); }, [id, r, shift, az]);
    await p.waitForTimeout(120); await p.screenshot({ path: `${out}/${id}.png` });
  }
  await b.close();
})();
