/* 3D 학원 건물: 앞이 열린 인형의 집 모양. three.js r128.
   buildWorld(THREE, 픽셀 여부) → { scene, tick(t), night(k), spots } — 화면 조작은 app.js */
function buildWorld(T, PX) {
  'use strict';
  var scene = new T.Scene(), PI = Math.PI;
  var FONT = (PX ? '"Galmuri",' : '') + '"Gmarket","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  /* ---------- 그림(텍스처) ---------- */
  function canvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  function tex(w, h, draw, rep) {
    var t = new T.CanvasTexture(canvas(w, h, draw)); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var texOak = tex(256, 256, function (g, w, h) { // 골이 진 나무 벽
    g.fillStyle = '#d9a566'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 8; i++) { var x = i * 32; g.fillStyle = ['#dcab6d', '#d5a05f', '#e0b176', '#d29b5a'][i % 4]; g.fillRect(x, 0, 32, h); g.fillStyle = '#8f5f2d'; g.fillRect(x, 0, 4, h); g.fillStyle = '#f0c98f'; g.fillRect(x + 4, 0, 2, h);
      g.globalAlpha = .16; g.fillStyle = '#7d5023'; for (var k = 0; k < 5; k++) g.fillRect(x + 7 + rnd() * 22, rnd() * h, 1, 40 + rnd() * 90); g.globalAlpha = 1; }
  }, true);
  var texFloor = tex(512, 256, function (g, w, h) {
    for (var r = 0; r < 4; r++) for (var c = -1; c < 3; c++) { var x = c * 230 + (r % 2) * 115, y = r * 64; g.fillStyle = ['#c98f55', '#c2874c', '#d09a61', '#bd8147'][(r * 3 + c + 4) % 4]; g.fillRect(x, y, 230, 64); g.fillStyle = '#9a6433'; g.fillRect(x, y, 230, 2); g.fillRect(x, y, 2, 64);
      g.globalAlpha = .12; g.fillStyle = '#6d4218'; for (var k = 0; k < 9; k++) g.fillRect(x + rnd() * 150, y + 5 + rnd() * 54, 60 + rnd() * 60, 1); g.globalAlpha = 1; }
  }, true);
  var texStone = tex(512, 512, function (g, w, h) {
    for (var r = 0; r < 8; r++) for (var c = -1; c < 4; c++) { var x = c * 170 + (r % 2) * 85, y = r * 64; g.fillStyle = ['#e9e4d9', '#e3ddd0', '#eee9df', '#dfd8ca'][(r * 5 + c + 8) % 4]; g.fillRect(x, y, 170, 64); g.fillStyle = '#c4bcab'; g.fillRect(x, y, 170, 3); g.fillRect(x, y, 3, 64); }
  }, true);
  var texTeal = tex(256, 512, function (g, w, h) { // 청록 몰딩 벽
    g.fillStyle = '#1f5557'; g.fillRect(0, 0, w, h);
    [[22, 24, 212, 290], [22, 340, 212, 148]].forEach(function (b) { g.lineWidth = 9; g.strokeStyle = '#123739'; g.strokeRect(b[0] + 3, b[1] + 3, b[2], b[3]); g.lineWidth = 6; g.strokeStyle = '#34797b'; g.strokeRect(b[0], b[1], b[2], b[3]); });
  }, true);
  var texCream = tex(256, 512, function (g, w, h) { // 흰 몰딩 벽
    g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ddd7ca'; g.fillRect(0, 300, w, 5); g.fillStyle = '#fff'; g.fillRect(0, 295, w, 5);
    g.lineWidth = 5; g.strokeStyle = '#d8d1c3'; g.strokeRect(30, 332, 196, 146); g.strokeStyle = '#fffdf8'; g.strokeRect(26, 328, 196, 146);
  }, true);
  var texPave = tex(256, 256, function (g, w, h) { for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { g.fillStyle = ['#cfc9bd', '#c6bfb2', '#d6d1c6'][(r * 2 + c) % 3]; g.fillRect(c * 64, r * 64, 64, 64); g.strokeStyle = '#ada596'; g.lineWidth = 2; g.strokeRect(c * 64, r * 64, 64, 64); } }, true);
  var texFoam = tex(128, 128, function (g, w, h) { for (var i = 0; i < 8; i++) { var L = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); L.addColorStop(0, '#14191b'); L.addColorStop(.5, '#4a5558'); L.addColorStop(1, '#14191b'); g.fillStyle = L; g.fillRect(i * 16, 0, 16, h); } }, true);
  var texAO = tex(128, 128, function (g, w, h) { // 구석이 어두워지는 그늘
    var L = g.createLinearGradient(0, 0, 0, h); L.addColorStop(0, 'rgba(20,14,6,.5)'); L.addColorStop(.3, 'rgba(20,14,6,.1)'); L.addColorStop(1, 'rgba(20,14,6,0)'); g.fillStyle = L; g.fillRect(0, 0, w, h);
    [0, 1].forEach(function (s) { var M = g.createLinearGradient(s ? w : 0, 0, s ? w * .7 : w * .3, 0); M.addColorStop(0, 'rgba(20,14,6,.42)'); M.addColorStop(1, 'rgba(20,14,6,0)'); g.fillStyle = M; g.fillRect(0, 0, w, h); });
  });
  var texGlow = tex(128, 128, function (g, w) { var R = g.createRadialGradient(64, 64, 2, 64, 64, 64); R.addColorStop(0, 'rgba(255,240,205,1)'); R.addColorStop(.25, 'rgba(255,220,150,.5)'); R.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = R; g.fillRect(0, 0, w, w); });
  function label(w, h, bg, lines, extra) {
    return tex(w, h, function (g) { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } if (extra) extra(g, w, h); lines.forEach(function (l) { g.font = (l.b ? '700 ' : '400 ') + l.s + 'px ' + FONT; g.fillStyle = l.c; g.textAlign = l.a || 'center'; g.textBaseline = 'middle'; g.fillText(l.t, l.x == null ? w / 2 : l.x, l.y); }); });
  }

  /* ---------- 재료 ---------- */
  var mats = [], indoor = [];
  function mat(color, o) {
    o = o || {}; var lin = new T.Color(color).convertSRGBToLinear(), m = new T.MeshStandardMaterial({ color: lin, roughness: o.r == null ? .82 : o.r, metalness: o.m || 0, map: o.map || null, flatShading: !!PX });
    m.userData.ts = o.ts || null; m.userData.glow = o.glow || 0;
    if (o.em) { m.emissive = new T.Color(o.em).convertSRGBToLinear(); m.emissiveIntensity = o.ei == null ? 1 : o.ei; }
    else if (o.inn !== false) { m.emissive = lin.clone().multiply(new T.Color('#ffe0b4')); m.emissiveMap = o.map || null; m.emissiveIntensity = 0; indoor.push(m); }
    mats.push(m); return m;
  }
  var OUT = { inn: false }, M = {
    oak: mat('#ffffff', { map: texOak, ts: 1 }), floor: mat('#ffffff', { map: texFloor, ts: 1.7 }), teal: mat('#ffffff', { map: texTeal, ts: [1.05, 2.5] }), cream: mat('#ffffff', { map: texCream, ts: [1.05, 2.5] }),
    stone: mat('#ffffff', { map: texStone, ts: 2.4, inn: false }), trim: mat('#f4f0e6', OUT), pave: mat('#ffffff', { map: texPave, ts: 2, inn: false }), foam: mat('#ffffff', { map: texFoam, ts: .8 }),
    wall: mat('#f3efe6'), wood: mat('#c98b4b'), woodL: mat('#e6b880'), dark: mat('#23282a', { r: .55 }), black: mat('#15181a', { r: .42 }), white: mat('#fbfaf6', { r: .5 }), grey: mat('#b9bcba'), hall: mat('#c9ccc8', { r: .35 }),
    green: mat('#1d4948'), greenO: mat('#1d4948', OUT), yellow: mat('#ffcb2e'), red: mat('#e2483a'), blue: mat('#1f8fe0'), blueD: mat('#1467ab'), pink: mat('#f08fa8'), gold: mat('#ffbf2f', { r: .25, m: .55, em: '#7a4a00', ei: .35 }),
    metal: mat('#9aa2a4', { r: .35, m: .7 }), leaf: mat(PX ? '#35864a' : '#4d9a63', OUT), leaf2: mat(PX ? '#4fa95a' : '#6bb277', OUT), trunk: mat('#80583a', OUT), road: mat('#4b5557', OUT), line: mat('#f7f3e6', OUT), roof: mat('#8fa39f', OUT), base: mat('#1a5553', OUT),
    lamp: mat('#fff3cf', { em: '#ffdf9a', ei: .9, glow: 1 }), led: mat('#ffffff', { em: '#fff2d8', ei: .85, glow: 1 }), screen: mat('#0d1620', { em: '#5ad1ff', ei: .55, glow: .5 }), onair: mat('#ff4a38', { em: '#ff3a28', ei: .9, glow: 1 })
  };

  /* ---------- 도형 (움직이지 않는 것은 재료별로 한 덩어리로 합침) ---------- */
  var batch = new Map(), root = new T.Group(); scene.add(root);
  var mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1);
  function put(geo, m, x, y, z, rx, ry, rz, par) {
    if (par) { var o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
    var g = geo.index ? geo.toNonIndexed() : geo.clone(); e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); mx.compose(new T.Vector3(x, y, z), q, one); g.applyMatrix4(mx);
    if (!batch.has(m)) batch.set(m, []); batch.get(m).push(g);
  }
  function box(w, h, d, x, y, z, m, o) { // y = 바닥
    o = o || {}; var g = new T.BoxGeometry(w, h, d), ts = m.userData.ts;
    if (ts) { var sx = ts.length ? ts[0] : ts, sy = ts.length ? ts[1] : ts, u = g.attributes.uv, dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (var i = 0; i < 24; i++) { var f = dim[i >> 2]; u.setXY(i, u.getX(i) * f[0] / sx, u.getY(i) * f[1] / sy); } }
    return put(g, m, x, y + h / 2, z, o.rx, o.ry, o.rz, o.p);
  }
  function rbox(w, h, d, x, y, z, m, r, o) { // 모서리가 둥근 상자
    o = o || {}; if (PX) return put(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z, o.rx, o.ry, o.rz, o.p); r = Math.min(r || .05, w / 2 - .001, h / 2 - .001); var b = Math.min(r * .6, d / 3), s = new T.Shape(), X = w / 2 - b, Y = h / 2 - b, k = Math.max(.001, r - b * .4); k = Math.min(k, X, Y);
    s.moveTo(-X + k, -Y); s.lineTo(X - k, -Y); s.quadraticCurveTo(X, -Y, X, -Y + k); s.lineTo(X, Y - k); s.quadraticCurveTo(X, Y, X - k, Y); s.lineTo(-X + k, Y); s.quadraticCurveTo(-X, Y, -X, Y - k); s.lineTo(-X, -Y + k); s.quadraticCurveTo(-X, -Y, -X + k, -Y);
    var g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2);
    return put(g, m, x, y + h / 2, z, o.rx, o.ry, o.rz, o.p);
  }
  function cyl(r1, r2, h, x, y, z, m, o) { o = o || {}; if (PX) { var R = Math.max(r1, r2); return put(R < .16 ? new T.BoxGeometry(R * 1.8, h, R * 1.8) : new T.CylinderGeometry(r1, r2, h, 8), m, x, y + h / 2, z, o.rx, o.ry, o.rz, o.p); } return put(new T.CylinderGeometry(r1, r2, h, o.s || 16), m, x, y + h / 2, z, o.rx, o.ry, o.rz, o.p); }
  function ball(r, x, y, z, m, o) { o = o || {}; if (PX) { var q3 = o.sc || [1, 1, 1], k = r > .3 ? 1.55 : 1.75; return put(new T.BoxGeometry(r * k * q3[0], r * k * q3[1], r * k * q3[2]), m, x, y, z, o.rx, o.ry, o.rz, o.p); } var g = new T.SphereGeometry(r, o.s || 18, o.s ? o.s - 4 : 14); if (o.sc) g.scale(o.sc[0], o.sc[1], o.sc[2]); return put(g, m, x, y, z, o.rx, o.ry, o.rz, o.p); }
  function stick(ax, ay, az, bx, by, bz, r, m, par) { var a = new T.Vector3(ax, ay, az), b = new T.Vector3(bx, by, bz), d = b.clone().sub(a), l = d.length(), g = new T.CylinderGeometry(r, r, l, PX ? 4 : 8); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()))); return put(g, m, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, 0, 0, 0, par); }
  function decal(t, w, h, x, y, z, o) { // 글씨 · 포스터
    o = o || {}; var m = o.lit ? new T.MeshBasicMaterial({ map: t, transparent: !!o.tr }) : new T.MeshStandardMaterial({ map: t, roughness: .7, transparent: !!o.tr, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 });
    if (o.tr) m.depthWrite = false; if (!o.lit && !o.out) indoor.push(m); var p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(o.rx || 0, o.ry || 0, 0); p.receiveShadow = !o.lit; (o.p || root).add(p); return p;
  }
  var glows = [];
  function glow(x, y, z, s, a) { var sp = new T.Sprite(new T.SpriteMaterial({ map: texGlow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.scale.set(s, s, 1); sp.position.set(x, y, z); sp.userData.a = a || 1; glows.push(sp); root.add(sp); }

  /* ---------- 사람 ---------- */
  var tickers = [], skins = ['#f3c7a2', '#eab98f', '#f7d3b4'].map(function (c) { return mat(c, { r: .7 }); }), hairs = ['#2a1d18', '#5a3823', '#151518', '#8a5a34'].map(function (c) { return mat(c, { r: .6 }); });
  var cloth = {}; function clo(c) { return cloth[c] || (cloth[c] = mat(c)); }
  function blockPerson(o) { // 픽셀판: 네모난 도트 사람 (움직이는 부분 이름은 person 과 같음)
    var g = new T.Group(), sk = skins[o.sk || 0], hr = hairs[o.hr || 0], top = clo(o.top), bot = clo(o.bot || '#2f3d57'), up = new T.Group(), hd = new T.Group(); g.add(up); up.add(hd);
    function b(w, h, d, x, y, z, m, p) { return put(new T.BoxGeometry(w, h, d), m, x, y, z, 0, 0, 0, p); }
    [-1, 1].forEach(function (s) { if (o.sit) { b(.13, .13, .32, s * .075, .04, .16, bot, g); b(.12, .3, .12, s * .075, -.17, .27, bot, g); b(.13, .08, .19, s * .075, -.34, .3, M.white, g); } else { b(.13, .32, .14, s * .075, .22, 0, bot, g); b(.14, .08, .2, s * .075, .04, .03, M.white, g); } });
    up.position.y = o.sit ? .06 : .36; b(.3, .34, .18, 0, .17, 0, top, up); hd.position.y = .36;
    b(.36, .31, .3, 0, .155, 0, sk, hd); b(.41, .13, .36, 0, .31, -.01, hr, hd); b(.41, .28, .1, 0, .2, -.14, hr, hd); b(.4, .07, .05, 0, .25, .155, hr, hd); [-1, 1].forEach(function (s) { b(.045, .17, .24, s * .185, .2, -.04, hr, hd); b(.05, .08, .02, s * .085, .14, .155, M.black, hd); b(.06, .035, .015, s * .135, .075, .153, M.pink, hd); });
    b(o.sing ? .08 : .07, o.sing ? .08 : .025, .015, 0, .05, .154, M.red, hd);
    if (o.long) b(.41, .36, .12, 0, -.04, -.15, hr, hd); if (o.bun) b(.17, .14, .17, 0, .44, -.06, hr, hd); if (o.pony) { b(.12, .3, .12, 0, .12, -.25, hr, hd); b(.14, .05, .14, 0, .26, -.24, M.yellow, hd); }
    if (o.phones) { b(.47, .05, .09, 0, .4, 0, M.dark, hd); [-1, 1].forEach(function (s) { b(.04, .26, .07, s * .225, .27, 0, M.dark, hd); b(.07, .16, .16, s * .22, .13, 0, M.red, hd); }); }
    var arms = [-1, 1].map(function (s) { var a = new T.Group(), f = new T.Group(); a.position.set(s * .2, .3, 0); up.add(a); f.position.y = -.17; a.add(f); b(.1, .2, .12, 0, -.08, 0, top, a); b(.09, .19, .1, 0, -.07, 0, sk, f); a.userData.f = f; return a; });
    var A = o.arms || [[0, .12, 0], [0, .12, 0]]; arms.forEach(function (a, i) { a.rotation.set(-(A[i][0] || 0), 0, (i ? 1 : -1) * A[i][1]); a.userData.f.rotation.x = -(A[i][2] || 0); });
    g.position.set(o.x, o.y, o.z); g.rotation.y = o.ry || 0; if (o.s) g.scale.setScalar(o.s); (o.p || root).add(g); g.userData = { up: up, hd: hd, arms: arms }; return g;
  }
  function person(o) {
    if (PX) return blockPerson(o);
    var g = new T.Group(), sk = skins[o.sk || 0], hr = hairs[o.hr || 0], top = clo(o.top), bot = clo(o.bot || '#2f3d57'), up = new T.Group(); g.add(up);
    var sit = o.sit;
    [-1, 1].forEach(function (s) { if (sit) { stick(s * .075, .02, 0, s * .085, 0, .27, .058, bot, g); stick(s * .085, 0, .27, s * .085, -.32, .27, .05, bot, g); ball(.065, s * .085, -.35, .31, M.white, { p: g, sc: [1, .7, 1.4], s: 10 }); } else { stick(s * .078, .46, 0, s * .085, .05, 0, .06, bot, g); ball(.068, s * .085, .045, .035, M.white, { p: g, sc: [1, .7, 1.5], s: 10 }); } });
    up.position.y = sit ? 0 : .44;
    put(new T.LatheGeometry([[0, 0], [.135, .01], [.145, .06], [.13, .2], [.15, .34], [.13, .4], [.05, .44], [0, .445]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 16), top, 0, 0, 0, 0, 0, 0, up);
    var hd = new T.Group(); hd.position.y = .43; up.add(hd);
    cyl(.045, .05, .08, 0, -.02, 0, sk, { p: hd }); ball(.155, 0, .19, 0, sk, { p: hd, sc: [1, 1.06, .97] }); ball(.17, 0, .225, -.03, hr, { p: hd, sc: [1, .98, .98] });
    if (o.long) rbox(.29, .32, .1, 0, -.06, -.11, hr, .06, { p: hd }); if (o.bun) ball(.07, 0, .4, -.07, hr, { p: hd, s: 12 }); if (o.pony) ball(.075, 0, .17, -.24, hr, { p: hd, sc: [.8, 1.7, .8], s: 12 });
    ball(.158, 0, .165, .022, sk, { p: hd, sc: [.93, .8, .93] });
    [-1, 1].forEach(function (s) { ball(.017, s * .055, .185, .152, M.black, { p: hd, s: 8 }); ball(.022, s * .09, .14, .138, M.pink, { p: hd, sc: [1, .6, .4], s: 8 }); });
    ball(o.sing ? .028 : .017, 0, .115, .155, M.red, { p: hd, sc: o.sing ? [.9, 1.2, .5] : [1.6, .5, .5], s: 8 });
    if (o.phones) { put(new T.TorusGeometry(.178, .018, 8, 20, PI), M.black, 0, .2, 0, 0, 0, 0, hd); [-1, 1].forEach(function (s) { cyl(.06, .06, .045, s * .17, .165, 0, M.black, { p: hd, rz: PI / 2 }); }); }
    var arms = [-1, 1].map(function (s) { var a = new T.Group(); a.position.set(s * .15, .34, 0); up.add(a); stick(0, 0, 0, 0, -.17, 0, .045, top, a); var f = new T.Group(); f.position.y = -.17; a.add(f); stick(0, 0, 0, 0, -.15, 0, .035, sk, f); ball(.045, 0, -.17, 0, sk, { p: f, s: 10 }); a.userData.f = f; return a; });
    var A = o.arms || [[0, .12, 0], [0, .12, 0]]; arms.forEach(function (a, i) { var s = i ? 1 : -1; a.rotation.set(-(A[i][0] || 0), 0, s * A[i][1]); a.userData.f.rotation.set(-(A[i][2] || 0), 0, 0); });
    g.position.set(o.x, o.y, o.z); g.rotation.y = o.ry || 0; if (o.s) g.scale.setScalar(o.s); (o.p || root).add(g);
    g.userData = { up: up, hd: hd, arms: arms }; return g;
  }

  /* ---------- 건물 뼈대 ---------- */
  var FH = 2.72, B = .3, CW = 4.3, D = 3.3, XL = -2.25, XR = 2.25, fy = function (f) { return B + (f - 1) * FH; }; // 층 바닥 높이
  var H3 = fy(4); // 옥상 바닥
  rbox(15.6, .5, 9.4, 0, -.5, .4, M.base, .25); box(15.2, .06, 5.6, 0, 0, -1.4, M.pave); box(15.2, .04, 3.1, 0, 0, 3.2, M.road); box(15.2, .1, .16, 0, 0, 1.52, M.trim);
  for (var i = -3; i <= 3; i++) box(1.1, .012, .1, i * 2.1, .04, 3.25, M.line);
  for (i = 0; i < 5; i++) box(.26, .012, 1.9, 2 + i * .46, .042, 2.72, M.line);
  box(9.5, B - .06, D + .5, 0, .06, -D / 2 + .05, M.stone);
  // 옆벽 · 뒷벽 · 가운데벽 · 층판
  box(.22, FH * 3 + .5, D + .3, -4.64, B, -D / 2, M.stone); box(.22, FH * 3 + .5, D + .3, 4.64, B, -D / 2, M.stone);
  box(9.5, FH * 3 + .5, .2, 0, B, -D - .24, M.stone); box(.2, FH * 3, D, 0, B, -D / 2 - .02, M.trim);
  [2, 3, 4].forEach(function (f) { box(9.3, .2, D + .2, 0, fy(f) - .2, -D / 2, M.trim); });
  [1, 2, 3].forEach(function (f) { box(9.62, .1, .14, 0, fy(f + 1) - .15, .12, M.trim); });
  // 옆벽 아치 창문
  var win = tex(256, 420, function (g, w, h) { function arch(p, x) { g.beginPath(); g.moveTo(p, h - p); g.lineTo(p, w / 2); g.arc(w / 2, w / 2, w / 2 - p, PI, 0); g.lineTo(w - p, h - p); g.closePath(); g.fillStyle = x; g.fill(); } arch(0, '#f7f3ea'); arch(20, '#c9c0ae'); arch(28, '#20393c'); g.save(); g.beginPath(); g.moveTo(28, h - 28); g.lineTo(28, w / 2); g.arc(w / 2, w / 2, w / 2 - 28, PI, 0); g.lineTo(w - 28, h - 28); g.clip(); var L = g.createLinearGradient(0, 0, w, h); L.addColorStop(0, '#8fd0d6'); L.addColorStop(.5, '#4a8f98'); L.addColorStop(1, '#2b5f67'); g.fillStyle = L; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(40, 300); g.lineTo(150, 40); g.lineTo(190, 40); g.lineTo(80, 300); g.fill(); g.restore(); g.fillStyle = '#f7f3ea'; g.fillRect(w / 2 - 5, 24, 10, h - 40); g.fillRect(24, 150, w - 48, 10); g.fillRect(0, h - 22, w, 22); });
  [-1, 1].forEach(function (s) { [1, 2, 3].forEach(function (f) { [-.85, -2.45].forEach(function (z) { decal(win, .86, 1.41, s * 4.76, fy(f) + 1.25, z, { ry: s * PI / 2, tr: true }); }); }); });

  function room(f, x, wallM, floorM, o) { // 방 하나의 속
    o = o || {}; var y = fy(f), d = o.d || D; box(CW, .03, D, x, y, -D / 2, floorM);
    box(CW, FH - .2, .05, x, y, -d + .02, wallM); box(.05, FH - .2, D, x - CW / 2 + .02, y, -D / 2, o.side || wallM); box(.05, FH - .2, D, x + CW / 2 - .02, y, -D / 2, o.side || wallM); box(CW, .03, D, x, y + FH - .23, -D / 2, o.ceil || M.wall);
    var ao = function (w, h, px, py, pz, rx, ry) { var p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texAO, transparent: true, depthWrite: false })); p.position.set(px, py, pz); p.rotation.set(rx, ry, 0); root.add(p); };
    ao(CW, D, x, y + .035, -D / 2, -PI / 2, 0); if (!o.d) ao(CW, FH - .2, x, y + FH / 2 - .1, -d + .05, 0, 0);
    return y;
  }

  /* ---------- 1층 왼쪽: 상담 데스크 · 내 폴더 ---------- */
  var y = room(1, XL, M.cream, M.floor);
  decal(label(1024, 220, null, [{ t: 'Leesonghee Vocallesson', s: 74, c: '#35413f', y: 80, b: 1 }, { t: '1:1 private lesson', s: 42, c: '#4c5957', y: 170 }]), 2.3, .5, XL - .35, y + 1.66, -D + .06, { tr: true });
  cyl(.09, .09, .3, XL - .35, y + 2.2, -D + .22, M.black); glow(XL - .35, y + 2.1, -D + .3, 1.7, .8);
  rbox(2.1, .86, .62, XL - .5, y, -1.75, M.green, .08); box(1.86, .02, .01, XL - .5, y + .7, -1.435, M.white); box(1.86, .02, .01, XL - .5, y + .13, -1.435, M.white); rbox(2.26, .08, .76, XL - .5, y + .86, -1.75, M.woodL, .03);
  decal(label(512, 160, null, [{ t: '상담 데스크', s: 84, c: '#ffffff', y: 84, b: 1 }]), .95, .3, XL - .5, y + .43, -1.43, { tr: true });
  rbox(.5, .34, .04, XL - 1.1, y + 1.02, -1.72, M.dark, .02, { ry: PI - .3 }); box(.06, .1, .06, XL - 1.1, y + .94, -1.75, M.dark); cyl(.07, .055, .13, XL + .3, y + .94, -1.62, M.yellow); [0, 1, 2].forEach(function (k) { ball(.06, XL + .26 + k * .05, y + 1.17 + (k % 2) * .06, -1.62, M.pink, { s: 10 }); });
  var desk = person({ x: XL - .42, y: y + (PX ? .2 : 0), z: -2.35, top: '#f6f3ec', bot: '#23282a', hr: 0, long: 1, sk: 2, s: 1.18, arms: [[.5, .1, .9], [.5, .1, .9]] });
  // 폴더 (지금 홈페이지의 파란 MY 폴더)
  var fx = XL + 1.42; rbox(.96, .42, .6, fx, y, -1.2, M.white, .05); var folder = new T.Group(); folder.position.set(fx, y + .47, -1.2); folder.rotation.y = -.18; root.add(folder);
  rbox(.92, .7, .06, 0, 0, -.07, M.blueD, .06, { p: folder }); rbox(.36, .12, .06, -.26, .64, -.07, M.blueD, .04, { p: folder }); rbox(.8, .62, .03, .02, .06, -.02, M.white, .02, { p: folder }); rbox(.94, .6, .06, 0, 0, .06, M.blue, .06, { p: folder, rx: .1 });
  decal(label(256, 160, null, [{ t: 'MY', s: 120, c: '#ffffff', y: 84, b: 1 }]), .5, .31, 0, .3, .125, { p: folder, tr: true, lit: true }); folder.children[folder.children.length - 1].rotation.x = .1;

  /* ---------- 1층 오른쪽: 책장(입시) · 오락기 ---------- */
  y = room(1, XR, M.wall, M.floor, { side: M.wall }); rbox(2.5, .02, 1.5, XR + .1, y + .03, -1.15, M.green, .3); 
  var bx = XR - 1.2; box(1.5, 2.1, .36, bx, y, -D + .24, M.woodL); [0, 1, 2, 3].forEach(function (r) { var sy = y + .1 + r * .5; box(1.38, .42, .03, bx, sy, -D + .43, M.wood); for (var k = 0, x0 = bx - .64; x0 < bx + .58 && k < 14; k++) { var bw = .06 + rnd() * .055, bh = .25 + rnd() * .13; if (r === 2 && k > 4 && k < 8) { x0 += .1; continue; } box(bw, bh, .2, x0 + bw / 2, sy + .01, -D + .5, [M.red, M.yellow, M.green, M.white, M.blue, M.pink, M.dark][Math.floor(rnd() * 7)]); x0 += bw + .008; } });
  box(1.5, .05, .4, bx, y + 2.1, -D + .26, M.wood); decal(label(512, 120, '#ffcb2e', [{ t: '입시 학교 자료', s: 66, c: '#17302f', y: 63, b: 1 }]), .98, .23, bx - .2, y + 2.27, -D + .4, {});
  // 학사모
  box(.44, .03, .44, bx + .56, y + 2.27, -D + .28, M.dark, { ry: .6 }); cyl(.13, .14, .12, bx + .56, y + 2.15, -D + .28, M.dark);
  // 소파
  var sx = XR - .5; rbox(1.35, .3, .62, sx, y + .08, -1.32, M.yellow, .1); rbox(1.35, .5, .2, sx, y + .26, -1.6, M.yellow, .1); [-1, 1].forEach(function (s) { rbox(.18, .42, .66, sx + s * .68, y + .08, -1.32, M.yellow, .08); });
  person({ x: sx + .18, y: y + .42, z: -1.2, sit: 1, top: '#e2483a', bot: '#38507a', hr: 3, sk: 0, pony: 1, s: 1.1, arms: [[.7, .1, 1], [.7, .1, 1]] }); rbox(.34, .24, .03, sx + .18, y + .78, -.84, M.white, .02, { rx: -.6 });
  // 오락기
  var ax = XR + 1.42, arc = new T.Group(); arc.position.set(ax, y + .03, -2.35); arc.rotation.y = -.42; root.add(arc);
  rbox(.92, .86, .7, 0, 0, 0, M.red, .06, { p: arc }); rbox(.92, 1.05, .5, 0, .84, -.1, M.red, .06, { p: arc }); rbox(.98, .3, .62, 0, 1.76, -.02, M.yellow, .05, { p: arc }); rbox(.92, .1, .42, 0, .84, .26, M.dark, .04, { p: arc, rx: .2 });
  stick(-.2, .94, .3, -.2, 1.08, .32, .018, M.metal, arc); ball(.05, -.2, 1.1, .32, M.red, { p: arc, s: 10 }); [0, 1, 2].forEach(function (k) { cyl(.035, .035, .03, .06 + k * .11, .93, .3, [M.yellow, M.blue, M.white][k], { p: arc }); });
  var gc = canvas(192, 160, function () { }), gg = gc.getContext('2d'), gt = new T.CanvasTexture(gc); gt.encoding = T.sRGBEncoding; decal(gt, .74, .62, 0, 1.32, .157, { p: arc, lit: true }); decal(label(400, 110, '#ffcb2e', [{ t: '보컬 오락실', s: 66, c: '#7a1f17', y: 58, b: 1 }]), .84, .23, 0, 1.91, .295, { p: arc });
  var gamer = person({ x: ax - .28, y: y, z: -1.68, ry: PI - .42, top: '#38a7ef', bot: '#23282a', hr: 2, sk: 1, s: 1.12, arms: [[1, .1, .5], [1, .1, .5]] });

  /* ---------- 2층 왼쪽: 연습실 복도 ---------- */
  y = room(2, XL, M.teal, M.floor, { ceil: M.dark });
  [-1.42, 0, 1.42].forEach(function (dx, k) { var X = XL + dx, open = k === 1; box(1.02, 2.12, .06, X, y, -D + .06, M.dark); if (!open) { box(.88, 2.02, .06, X, y, -D + .1, M.black); decal(label(160, 120, null, [{ t: 'B' + (k + 1), s: 92, c: '#eef2ee', y: 62, b: 1 }]), .34, .26, X - .14, y + 1.62, -D + .14, { tr: true, lit: true }); rbox(.16, .035, .05, X + .3, y + .98, -D + .17, M.metal, .015); }
    else { decal(tex(128, 256, function (g, w, h) { var L = g.createLinearGradient(0, 0, 0, h); L.addColorStop(0, '#fff3d6'); L.addColorStop(1, '#e9b777'); g.fillStyle = L; g.fillRect(0, 0, w, h); g.fillStyle = '#d29b5a'; for (var a = 0; a < 9; a++) g.fillRect(a * 15, 120, 3, 90); g.fillStyle = '#b57f45'; g.fillRect(0, 210, w, 46); g.fillStyle = '#23282a'; g.fillRect(24, 150, 80, 12); g.fillRect(34, 162, 5, 56); g.fillRect(90, 162, 5, 56); g.fillStyle = '#fff'; g.fillRect(28, 146, 72, 6); g.fillStyle = '#23282a'; g.fillRect(38, 92, 52, 36); }), .88, 2.02, X, y + 1.01, -D + .1, { lit: true }); box(.86, 2, .05, X + .82, y, -D + .42, M.black, { ry: -PI / 2 + .42 }); decal(label(160, 120, null, [{ t: 'B2', s: 92, c: '#eef2ee', y: 62, b: 1 }]), .3, .24, X, y + 2.27, -D + .11, { tr: true, lit: true }); glow(X, y + 1, -D + .3, 2, .55); } });
  [-.71, .71].forEach(function (dx) { cyl(.02, .02, .14, XL + dx, y + 1.62, -D + .12, M.gold, { rx: PI / 2 }); cyl(.075, .12, .17, XL + dx, y + 1.62, -D + .2, M.lamp); glow(XL + dx, y + 1.7, -D + .3, 1.25, 1); });
  box(CW - .1, .05, .06, XL, y + FH - .33, -D + .12, M.led); box(.06, .05, D - .1, XL - CW / 2 + .09, y + FH - .33, -D / 2, M.led);
  rbox(1.2, .03, 2.2, XL, y + .025, -1.3, M.dark, .05); 
  person({ x: XL - 1.05, y: y, z: -1.35, ry: .9, top: '#f08fa8', bot: '#f6f3ec', hr: 1, long: 1, sk: 2, s: 1.15, arms: [[.3, .12, .3], [1.2, .1, 1.3]] }); rbox(.12, .2, .03, XL - .72, y + 1, -1.26, M.black, .02, { ry: .9 });
  var walker = person({ x: XL + .5, y: y, z: -1.05, ry: -1.2, top: '#ffcb2e', bot: '#38507a', hr: 2, sk: 0, s: 1.15, arms: [[.4, .1, .6], [-.3, .1, .3]] }); rbox(.26, .34, .14, 0, .02, -.2, M.green, .06, { p: walker.userData.up });

  /* ---------- 2층 오른쪽: 레슨실 ---------- */
  y = room(2, XR, M.wall, M.floor); box(CW, 1.12, .05, XR, y, -D + .07, M.oak); box(CW, .06, .08, XR, y + 1.12, -D + .08, M.woodL); [-1, 1].forEach(function (s) { box(.05, 1.12, D, XR + s * (CW / 2 - .06), y, -D / 2, M.oak); });
  // 전자 피아노
  var px = XR - .95, pz = -1.65; rbox(1.7, .14, .46, px, y + .7, pz, M.black, .03, { ry: .12 }); var keys = new T.Group(); keys.position.set(px, y + .845, pz + .06); keys.rotation.y = .12; root.add(keys); box(1.56, .015, .22, 0, 0, 0, M.white, { p: keys }); var kt = tex(1024, 128, function (g, w, h) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (var k = 0; k < 36; k++) { g.fillStyle = '#c9c9c5'; g.fillRect(k * w / 36, 0, 2, h); if ([0, 1, 3, 4, 5].indexOf(k % 7) >= 0) { g.fillStyle = '#15181a'; g.fillRect((k + .68) * w / 36, 0, 17, 78); } } }); decal(kt, 1.56, .22, 0, .018, 0, { p: keys, rx: -PI / 2 });
  rbox(.7, .3, .03, px, y + .86, pz - .17, M.dark, .02, { rx: -.25, ry: .12 }); [-.5, .5].forEach(function (s) { stick(px + s - .2, y, pz, px + s + .2, y + .7, pz, .022, M.dark); stick(px + s + .2, y, pz, px + s - .2, y + .7, pz, .022, M.dark); });
  cyl(.2, .2, .07, px - .1, y + .42, -.98, M.dark); cyl(.03, .03, .4, px - .1, y + .03, -.98, M.metal); var teacher = person({ x: px - .1, y: y + .5, z: -1, sit: 1, ry: PI + .35, top: '#1d4948', bot: '#e9dfc8', hr: 1, long: 1, sk: 2, s: 1.15, arms: [[.95, .1, .55], [.95, .1, .55]] });
  var pupil = person({ x: XR + .42, y: y, z: -1.15, ry: -.35, top: '#ffffff', bot: '#4f78b5', hr: 0, pony: 1, sk: 0, s: 1.15, sing: 1, arms: [[.2, .35, .2], [1.25, .1, 1.2]] }); (function () { var f = pupil.userData.arms[1].userData.f; cyl(.018, .022, .15, 0, -.24, .02, M.dark, { p: f, rx: .5 }); ball(.036, 0, -.1, .05, M.metal, { p: f, s: 10 }); })();
  // 책상 · 모니터 · 스피커
  var dx = XR + 1.4; rbox(1.2, .06, .55, dx, y + .72, -D + .42, M.woodL, .02); [-.52, .52].forEach(function (s) { box(.05, .72, .5, dx + s, y, -D + .42, M.white); }); rbox(.72, .44, .04, dx, y + .92, -D + .34, M.black, .02); decal(tex(256, 150, function (g, w, h) { g.fillStyle = '#10242b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ee0c8'; g.lineWidth = 3; g.beginPath(); for (var a = 0; a < w; a++) { var v = Math.sin(a * .16) * Math.sin(a * .021) * 42; g.moveTo(a, 78 - v); g.lineTo(a, 78 + v); } g.stroke(); }), .66, .38, dx, y + 1.14, -D + .37, { lit: true }); box(.08, .14, .08, dx, y + .78, -D + .33, M.dark);
  [-.48, .48].forEach(function (s) { rbox(.2, .32, .2, dx + s, y + .78, -D + .36, M.black, .02); cyl(.065, .065, .02, dx + s, y + .87, -D + .465, M.metal, { rx: PI / 2 }); ball(.03, dx + s, y + 1.03, -D + .46, M.metal, { s: 8 }); });
  decal(tex(300, 400, function (g, w, h) { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d4948'; g.font = '700 38px ' + FONT; g.textAlign = 'center'; ['노래 진단', '실전 수업', '디테일 레슨', '디테일 플래닝'].forEach(function (t, k) { g.fillStyle = ['#1d4948', '#e2483a', '#1c7fc4', '#a87200'][k]; g.fillRect(20, 22 + k * 92, 260, 78); g.fillStyle = '#fff'; g.fillText(t, 150, 74 + k * 92); }); }), .82, 1.09, XR - .5, y + 1.8, -D + .06, {});
  stick(XR + .8, y, -1.75, XR + .8, y + 1, -1.75, .018, M.dark); rbox(.42, .3, .02, XR + .8, y + .98, -1.72, M.dark, .02, { rx: -.35, ry: -.3 }); box(.3, .22, .006, XR + .8, y + 1.03, -1.7, M.white, { rx: -.35, ry: -.3 });
  cyl(.02, .02, .3, XR, y + FH - .5, -1.6, M.dark); ball(.17, XR, y + FH - .62, -1.6, M.lamp, { sc: [1, .8, 1] }); glow(XR, y + FH - .62, -1.6, 2.2, .8);

  /* ---------- 3층 왼쪽: 녹음 부스 ---------- */
  y = room(3, XL, M.oak, M.floor, { ceil: M.dark }); rbox(3.2, .02, 2, XL, y + .03, -1.4, M.red, .3);
  [[-1.55, .55], [-1.55, 1.4], [1.55, .55], [1.55, 1.4]].forEach(function (p) { rbox(.72, .74, .08, XL + p[0], y + p[1], -D + .1, M.foam, .03); });
  rbox(1.35, .5, .16, XL, y + 1.72, -D + .13, M.dark, .05); decal(label(512, 170, '#3a0f0b', [{ t: '녹음 중', s: 112, c: '#ff6a55', y: 90, b: 1 }]), 1.2, .38, XL, y + 1.97, -D + .22, { lit: true }); glow(XL, y + 1.97, -D + .3, 2.2, .5);
  var mxx = XL + .32, mz = -1.35; cyl(.24, .26, .04, mxx, y + .03, mz, M.black); stick(mxx, y, mz, mxx, y + 1.18, mz, .02, M.metal); cyl(.055, .055, .24, mxx - .08, y + 1.12, mz, M.metal); ball(.057, mxx - .08, y + 1.36, mz, M.metal, { s: 12 }); put(new T.TorusGeometry(.13, .012, 8, 24), M.black, mxx - .24, y + 1.26, mz + .02, 0, PI / 2 - .2, 0); put(new T.CircleGeometry(.125, 24), mat('#23282a', { r: .9 }), mxx - .24, y + 1.26, mz + .02, 0, PI / 2 - .2, 0);
  put(new T.CylinderGeometry(.34, .34, .5, 20, 1, true, .35, PI - .7), (function () { var m = mat('#ffffff', { map: texFoam }); m.side = T.DoubleSide; texFoam.repeat.set(1, 1); return m; })(), mxx - .02, y + 1.25, mz);
  var singer = person({ x: XL - .5, y: y, z: -1.3, ry: 1.05, top: '#7c5cc4', bot: '#23282a', hr: 0, long: 1, sk: 2, s: 1.22, sing: 1, phones: 1, arms: [[1.5, .35, 1.6], [.5, .3, .9]] });
  // 믹싱 데스크
  rbox(1.25, .7, .55, XL + 1.35, y, -1.75, M.dark, .05, { ry: -.35 }); rbox(1.2, .06, .5, XL + 1.35, y + .72, -1.75, M.black, .02, { ry: -.35, rx: .1 }); for (i = 0; i < 9; i++) { var kx = XL + .9 + i * .105, kz = -1.92 + i * .038; box(.025, .03, .07, kx, y + .8, kz + .1 + (i * 7 % 5) * .02, [M.yellow, M.white, M.red][i % 3], { ry: -.35 }); }
  // 음표
  var noteT = ['#ffcb2e', '#ffffff', '#ff8fa8'].map(function (c, k) { return tex(96, 96, function (g) { g.fillStyle = c; if (PX) { [[6, 0, 2, 9], [2, 8, 6, 3], [1, 9, 6, 2]].concat(k % 2 ? [[12, 0, 2, 8], [6, 0, 8, 3], [8, 7, 6, 3]] : [[8, 1, 2, 2], [10, 2, 2, 4]]).forEach(function (b) { g.fillRect(b[0] * 6, 10 + b[1] * 6, b[2] * 6, b[3] * 6); }); return; } g.font = '700 86px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.beginPath(); g.ellipse(34, 72, 17, 12, -.35, 0, 7); g.fill(); g.fillRect(45, 14, 7, 58); if (k % 2) { g.beginPath(); g.ellipse(78, 64, 14, 10, -.35, 0, 7); g.fill(); g.fillRect(85, 10, 6, 54); g.fillRect(45, 8, 46, 14); } else { g.beginPath(); g.moveTo(50, 12); g.quadraticCurveTo(84, 26, 72, 54); g.quadraticCurveTo(72, 34, 50, 32); g.fill(); } }); }), notes = [];
  for (i = 0; i < 7; i++) { var ns = new T.Sprite(new T.SpriteMaterial({ map: noteT[i % 3], transparent: true, depthWrite: false })); root.add(ns); notes.push(ns); }

  /* ---------- 3층 오른쪽: 댄스홀 (거울 속은 뒤쪽 공간에 뒤집은 복사본) ---------- */
  var MZ = -2.05; y = room(3, XR, M.wall, M.hall, { side: M.wall }); [-1, 1].forEach(function (s) { box(.07, FH - .24, .12, XR + s * 2.06, y, MZ, M.woodL); }); box(CW, .1, .1, XR, y, MZ, M.woodL); box(CW, .34, .1, XR, y + FH - .56, MZ, M.oak); box(CW - .3, .04, .05, XR, y + FH - .6, MZ + .06, M.led); glow(XR, y + FH - .6, MZ + .1, 3.2, .35);
  var mir = new T.Mesh(new T.PlaneGeometry(CW - .1, FH - .5), new T.MeshStandardMaterial({ color: '#bfe3e6', roughness: .08, metalness: .2, transparent: true, opacity: .26, depthWrite: false })); mir.position.set(XR, y + (FH - .5) / 2, MZ + .02); root.add(mir);
  var dancers = []; [[-.95, -1, '#e2483a', 2, 'pony'], [.1, -.72, '#ffcb2e', 0, 'bun'], [1.12, -1, '#38a7ef', 1, 'long']].forEach(function (d) { [0, 1].forEach(function (m) { var o = { x: XR + d[0], y: y, z: m ? 2 * MZ - d[1] : d[1], top: d[2], bot: '#23282a', hr: d[3], sk: d[3] % 3, s: 1.16 }; o[d[4]] = 1; var p = person(o); if (m) p.scale.z *= -1; dancers.push(p); }); });
  // 벽 TV · 스피커
  rbox(.95, .56, .05, XR + 1.55, y + 1.5, MZ + .1, M.black, .02, { ry: -.35 }); decal(tex(256, 150, function (g, w, h) { var L = g.createLinearGradient(0, 0, w, h); L.addColorStop(0, '#7c5cc4'); L.addColorStop(1, '#38a7ef'); g.fillStyle = L; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; [40, 85, 128, 171, 216].forEach(function (x, k) { g.beginPath(); g.arc(x, 62 + k % 2 * 8, 9, 0, 7); g.fill(); g.fillRect(x - 7, 72 + k % 2 * 8, 14, 46); }); }), .87, .49, XR + 1.54, y + 1.78, MZ + .137, { ry: -.35, lit: true });
  rbox(.34, .7, .3, XR - 1.85, y, MZ + .3, M.black, .03); cyl(.11, .11, .02, XR - 1.85, y + .16, MZ + .46, M.metal, { rx: PI / 2 }); cyl(.07, .07, .02, XR - 1.85, y + .47, MZ + .46, M.metal, { rx: PI / 2 });
  [-1.3, 0, 1.3].forEach(function (k) { cyl(.06, .08, .16, XR + k, y + FH - .42, -.75, M.black, { rx: -.35 }); glow(XR + k, y + FH - .46, -.68, .8, .9); });

  /* ---------- 옥상: 합격 트로피 · 간판 ---------- */
  y = H3; box(9.1, .04, D, 0, y, -D / 2, M.roof); box(9.5, .42, .2, 0, y, -D - .24, M.stone); [-1, 1].forEach(function (s) { box(.22, .42, D + .3, s * 4.64, y, -D / 2, M.stone); });
  // 간판
  var sg = label(1536, 420, '#1d4948', [{ t: '이송희보컬레슨', s: 190, c: '#ffffff', y: 185, b: 1 }, { t: '1:1 개인레슨전문', s: 62, c: '#e8f2ef', y: 335 }], function (g, w, h) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(24, 24, w - 48, h - 48); g.fillStyle = '#ffffff99'; g.fillRect(380, 290, w - 760, 3); });
  rbox(5.1, 1.42, .16, -1.55, y + .3, -.32, M.greenO, .05); var sign = decal(sg, 4.96, 1.356, -1.55, y + 1.01, -.232, { out: true }); [-3.6, -.1].forEach(function (x) { box(.1, 1.5, .1, x, y, -.55, M.metal); stick(x, y + 1.4, -.5, x, y + .1, -1.3, .035, M.metal); });
  [-3.2, -1.55, .1].forEach(function (x) { stick(x, y + 1.72, -.3, x, y + 1.9, .06, .02, M.black); cyl(.05, .1, .16, x, y + 1.78, .1, M.black, { rx: .5 }); glow(x, y + 1.72, .06, 1.6, .9); });
  // 트로피
  var tx = 2.85, tz = -1.25; cyl(.86, .95, .24, tx, y + .04, tz, M.white, { s: 32 }); cyl(.62, .68, .26, tx, y + .28, tz, M.greenO, { s: 32 }); var cup = new T.Group(); cup.position.set(tx, y + .54, tz); root.add(cup);
  put(new T.LatheGeometry([[0, 0], [.34, 0], [.34, .09], [.13, .17], [.075, .34], [.1, .44], [.3, .56], [.45, .86], [.49, 1.2], [.45, 1.2], [.4, .9], [.2, .66], [0, .62]].map(function (p) { return new T.Vector2(p[0], p[1]); }), PX ? 8 : 32), M.gold, 0, 0, 0, 0, 0, 0, cup); [-1, 1].forEach(function (s) { put(new T.TorusGeometry(.22, PX ? .05 : .035, PX ? 4 : 10, PX ? 5 : 20, PI * 1.15), M.gold, s * .46, .92, 0, 0, 0, s > 0 ? -PI * .58 : PI * .42, cup); });
  var star = new T.Shape(); for (i = 0; i < 10; i++) { var a = i * PI / 5 + PI / 2, r = i % 2 ? .13 : .3; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } var starM = put(new T.ExtrudeGeometry(star, { depth: .07, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), M.gold, 0, 1.62, 0, 0, 0, 0, cup); glow(tx, y + 1.6, tz, 3, .55);
  person({ x: tx + 1.02, y: y + .04, z: tz + .55, ry: -.5, top: '#ffffff', bot: '#1d4948', hr: 0, pony: 1, sk: 0, s: 1.1, arms: [[2.7, .35, .2], [2.7, .35, .2]] }); person({ x: tx - 1.12, y: y + .04, z: tz + .5, ry: .5, top: '#f08fa8', bot: '#23282a', hr: 2, sk: 1, s: 1.1, arms: [[2.7, .35, .2], [.2, .2, .2]] });
  // 화분 · 전구줄
  [[-4.2, -1.9], [-3.1, -2.6], [1.35, -2.7]].forEach(function (p, k) { rbox(.5, .34, .5, p[0], y + .04, p[1], M.white, .05); ball(.36, p[0], y + .66, p[1], k % 2 ? M.leaf2 : M.leaf, { s: 12 }); });
  var bulbs = []; [[-4.5, 1.5, -2.9, 4.5, 1.9, -2.9], [4.5, 1.9, -2.9, 4.5, 1.5, -.1]].forEach(function (L) { stick(L[0], y, L[2], L[0], y + L[1], L[2], .03, M.metal); stick(L[3], y, L[5], L[3], y + L[4], L[5], .03, M.metal); var n = Math.abs(L[3] - L[0]) > 1 ? 15 : 6, P = null; for (var k = 0; k <= n; k++) { var u = k / n, X = L[0] + (L[3] - L[0]) * u, Y = y + L[1] + (L[4] - L[1]) * u - Math.sin(u * PI) * .45, Z = L[2] + (L[5] - L[2]) * u; if (P) stick(P[0], P[1], P[2], X, Y, Z, .009, M.black); P = [X, Y, Z]; if (k % 1 === 0 && k && k < n) { ball(.052, X, Y - .06, Z, M.lamp, { s: 8 }); glow(X, Y - .06, Z, .55, .8); } } });

  /* ---------- 길가: 선릉역 표지 · 나무 · 가로등 ---------- */
  function tree(x, z, s) { cyl(.07 * s, .1 * s, .9 * s, x, .05, z, M.trunk, { s: 8 }); var g = new T.Group(); g.position.set(x, .9 * s, z); root.add(g); [[0, .5, 0, .62], [-.34, .22, .1, .44], [.36, .28, -.06, .46], [.05, .2, .32, .42]].forEach(function (b, k) { ball(b[3] * s, b[0] * s, b[1] * s, b[2] * s, k % 2 ? M.leaf2 : M.leaf, { p: g, s: 12 }); }); tickers.push(function (t) { g.rotation.z = Math.sin(t * .8 + x) * .02; }); }
  tree(-6.5, -.3, 1.25); tree(-5.9, -3.2, 1.6); tree(6.6, -3, 1.5); tree(6.9, .3, 1.05);
  [[-5.3, 1.05], [5.35, .9]].forEach(function (p) { cyl(.035, .05, 2.5, p[0], .05, p[1], M.dark, { s: 10 }); ball(.17, p[0], 2.66, p[1], M.lamp); glow(p[0], 2.66, p[1], 2.6, 1); });
  cyl(.05, .05, 2.3, 5.95, .05, -.55, M.metal); rbox(1.36, .84, .12, 5.95, 2.1, -.55, M.greenO, .06); decal(label(512, 310, '#1d4948', [{ t: '선릉역', s: 130, c: '#ffffff', y: 110, b: 1 }, { t: '걸어서 2~3분', s: 56, c: '#ffcb2e', y: 230 }]), 1.26, .76, 5.95, 2.52, -.48, { out: true });
  rbox(1.1, .08, .36, -6.3, .42, .95, M.wood, .03); [-.42, .42].forEach(function (s) { box(.06, .38, .3, -6.3 + s, .05, .95, M.dark); });
  var street = person({ x: 6.1, y: .06, z: .75, ry: -1.3, top: '#38a7ef', bot: '#e9dfc8', hr: 3, sk: 0, s: 1.15, arms: [[.3, .1, .2], [-.3, .1, .4]] });
  var car = new T.Group(); root.add(car); rbox(1.9, .5, .86, 0, .2, 0, M.yellow, .14, { p: car }); rbox(1.12, .42, .76, -.08, .62, 0, M.dark, .14, { p: car }); [-.58, .58].forEach(function (x) { [-.4, .4].forEach(function (z) { cyl(.19, .19, .12, x, .13, z, M.black, { p: car, rx: PI / 2 }); }); }); [-.24, .24].forEach(function (z) { ball(.07, .95, .44, z, M.lamp, { p: car, s: 8 }); });

  if (PX) { // 픽셀판에만: 떠다니는 구름
    var cm = mat('#ffffff', OUT); [[-7.5, 9.4, -8, 1], [6.5, 7.6, -9, 1.25], [-1, 13, -10, .9], [11, 11.6, -9, .8]].forEach(function (p, n) { var cg = new T.Group(); root.add(cg); [[0, 0, 3, .6], [-.4, .5, 1.6, .6], [.5, .4, 1.3, .5], [0, -.45, 2.2, .4]].forEach(function (b) { var o = put(new T.BoxGeometry(b[2] * p[3], b[3] * p[3], .8), cm, b[0] * p[3], b[1] * p[3], 0, 0, 0, 0, cg); o.castShadow = o.receiveShadow = false; }); tickers.push(function (t) { cg.position.set(((p[0] + t * (.12 + n * .03) + 14) % 28) - 14, p[1], p[2]); }); });
  }

  /* ---------- 합치기 ---------- */
  batch.forEach(function (L, m) { var n = 0; L.forEach(function (g) { n += g.attributes.position.count; }); var P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), o = 0; L.forEach(function (g) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }); var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('uv', new T.BufferAttribute(U, 2)); var me = new T.Mesh(G, m); me.castShadow = me.receiveShadow = true; root.add(me); });

  /* ---------- 빛 ---------- */
  var hemi = new T.HemisphereLight('#f2faf8', '#c9a57c', .95), sun = new T.DirectionalLight('#fff1d6', 1.7), fill = new T.DirectionalLight('#cfeeff', .42), spot = new T.PointLight('#ffe2b0', 0, 5.5, 1.6); sun.position.set(5.5, 14, 11); sun.target.position.set(0, 3, -1.5); fill.position.set(-9, 5, 8); scene.add(hemi, sun, sun.target, fill, spot);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -8; sc.near = 2; sc.far = 34; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  var dayC = new T.Color('#fff1d6'), nightC = new T.Color('#7fa6e8');
  function night(k) { hemi.intensity = .95 - .68 * k; sun.intensity = (PX ? 1.18 : 1.7) - (PX ? .86 : 1.38) * k; fill.intensity = .42 - .26 * k; sun.color.copy(dayC).lerp(nightC, k); indoor.forEach(function (m) { m.emissiveIntensity = .2 + .5 * k; }); mats.forEach(function (m) { if (m.userData.glow) m.emissiveIntensity = .75 + 1.1 * k * m.userData.glow; }); glows.forEach(function (s) { s.material.opacity = s.userData.a * (.1 + .62 * k); }); sign.material.emissiveIntensity = (PX ? .45 : 0) + .6 * k; }
  night(0);

  /* ---------- 움직임 ---------- */
  function arm(p, i, up, out, el) { var a = p.userData.arms[i]; a.rotation.x = -up; a.rotation.z = (i ? 1 : -1) * out; a.userData.f.rotation.x = -el; }
  function tick(t) {
    tickers.forEach(function (f) { f(t); });
    singer.userData.up.rotation.z = Math.sin(t * 1.5) * .06; singer.userData.hd.rotation.x = -.1 + Math.sin(t * 1.5) * .09; arm(singer, 1, .7 + Math.sin(t * 1.5) * .35, .35, .8);
    notes.forEach(function (n, k) { var u = (t * .16 + k / 7) % 1; n.position.set(XL - .1 + Math.sin(k * 2.3 + t * .6) * .5 + u * .7, fy(3) + 1.35 + u * 1.15, -1.05 + (k % 3) * .25); var s = .14 + .2 * Math.sin(Math.min(1, u * 3) * PI / 2); n.scale.set(s, s, 1); n.material.opacity = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4); });
    var b = t * 3.6; dancers.forEach(function (d) { var s = Math.sin(b), c = Math.sin(b / 2); d.userData.up.rotation.z = s * .14; d.userData.up.rotation.y = c * .3; d.userData.up.position.x = s * .05; d.userData.hd.rotation.z = -s * .12; arm(d, 0, 1.4 + 1.25 * c, .35 + .25 * s, .5); arm(d, 1, 1.4 - 1.25 * c, .35 - .25 * s, .5); });
    arm(teacher, 0, .95 + Math.max(0, Math.sin(t * 5)) * .1, .1 + Math.sin(t * 1.3) * .15, .55); arm(teacher, 1, .95 + Math.max(0, Math.sin(t * 5 + 2)) * .1, .1 - Math.sin(t * 1.1) * .15, .55); teacher.userData.hd.rotation.y = .3 + Math.sin(t * .7) * .3;
    pupil.userData.up.rotation.z = Math.sin(t * 1.2) * .05; arm(pupil, 0, .5 + Math.sin(t * 1.2) * .4, .4, .4); desk.userData.hd.rotation.y = Math.sin(t * .6) * .3; desk.userData.hd.rotation.x = Math.sin(t * 1.4) * .05;
    arm(gamer, 0, 1 + Math.sin(t * 9) * .06, .1, .5); arm(gamer, 1, 1 + Math.sin(t * 11) * .08, .1, .5); walker.userData.hd.rotation.y = Math.sin(t * .8) * .35;
    folder.position.y = fy(1) + .5 + Math.sin(t * 1.8) * .035; folder.rotation.y = -.18 + Math.sin(t * .9) * .12; starM.rotation.y = t * 1.1; starM.position.y = 1.62 + Math.sin(t * 1.6) * .05;
    var cx = ((t * 1.5 + 3) % 26) - 13; car.position.set(Math.max(-6.6, Math.min(6.6, cx)), .04, 3.95); var cs = Math.min(1, Math.max(0, (7.4 - Math.abs(cx)) * 1.2)); car.scale.setScalar(Math.max(.001, cs)); street.userData.hd.rotation.y = Math.sin(t * .5) * .5;
    if (tick.n++ % 6 === 0) { gg.fillStyle = '#101b3a'; gg.fillRect(0, 0, 192, 160); for (var i = 0; i < 12; i++) { var h = 18 + 58 * Math.abs(Math.sin(t * 2.2 + i * .9)); gg.fillStyle = ['#ffcb2e', '#5ee0c8', '#ff7f96'][i % 3]; gg.fillRect(8 + i * 15, 150 - h, 11, h); } gg.fillStyle = '#fff'; gg.font = '700 30px ' + FONT; gg.textAlign = 'center'; gg.fillText('도레미', 96, 42 + Math.sin(t * 3) * 5); gt.needsUpdate = true; }
  }
  tick.n = 0;

  /* ---------- 누르는 곳: c = 이름표 자리, f = 카메라가 볼 곳, r = 보이는 폭 ---------- */
  function S(id, lx, ly, lz, fx_, fy_, fz, r, bx0, by0, bz0, w, h, d, az) { var p = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); p.position.set(bx0, by0, bz0); p.userData.id = id; scene.add(p); return { id: id, pin: new T.Vector3(lx, ly, lz), at: new T.Vector3(fx_, fy_, fz), r: r, hit: p, az: az || 0 }; }
  var f1 = fy(1), f2 = fy(2), f3 = fy(3), spots = [
    S('about', -1.55, H3 + 2.0, -.1, -1.55, H3 + 1, -.3, 6, -1.55, H3 + 1, -.35, 5.2, 1.7, .5, .12),
    S('results', tx, H3 + 2.55, tz, tx, H3 + 1.15, tz, 4, tx, H3 + 1.2, tz, 3, 2.4, 1.8, .15),
    S('tips', XL, f3 + 2.2, -.35, XL, f3 + 1.15, -1.5, 4.3, XL, f3 + 1.2, -D / 2, CW, 2.5, D, .1),
    S('audition', XR, f3 + 2.2, -.35, XR, f3 + 1.15, -1.3, 4.3, XR, f3 + 1.2, -D / 2, CW, 2.5, D, -.1),
    S('booking', XL, f2 + 2.2, -.35, XL, f2 + 1.15, -1.8, 4.3, XL, f2 + 1.2, -D / 2, CW, 2.5, D, .1),
    S('lesson', XR, f2 + 2.2, -.35, XR, f2 + 1.15, -1.6, 4.3, XR, f2 + 1.2, -D / 2, CW, 2.5, D, -.1),
    S('consult', XL - .75, f1 + 2.0, -.6, XL - .45, f1 + 1.05, -1.8, 3.3, XL - .7, f1 + 1.2, -D / 2, 2.8, 2.5, D, .12),
    S('folder', fx - .05, f1 + 1.62, -.7, fx - .1, f1 + .75, -1.2, 2.3, fx + .05, f1 + 1.2, -D / 2, 1.35, 2.5, D, -.12),
    S('school', XR - 1.0, f1 + 2.0, -.6, XR - .95, f1 + 1.15, -2.2, 3.1, XR - .95, f1 + 1.2, -D / 2, 2.3, 2.5, D, .1),
    S('games', XR + 1.25, f1 + 2.3, -1.4, XR + .85, f1 + 1.05, -2, 2.7, XR + 1.25, f1 + 1.2, -D / 2, 1.9, 2.5, D, -.1),
    S('contact', 5.95, 3.15, -.5, 5.7, 1.5, -.2, 4.6, 5.95, 1.6, -.2, 1.7, 3.2, 2, -.12)
  ];
  return { scene: scene, tick: tick, night: night, spots: spots, sun: sun, spot: spot, top: H3 + 2.6 };
}
