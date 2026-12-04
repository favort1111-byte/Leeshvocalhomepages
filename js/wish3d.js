/* 연말 소원나무 마을 (3D 미리보기)
   홈페이지 트리를 누르면 화면이 나무 쪽으로 열리며(줌인) 8비트 블록(복셀) 눈 마을로 들어감.
   땅을 누르면 걸어가고, 끌면 둘러보기 → 나무 앞에서 "소원 빌기" → 나무에 쪽지가 걸리고 "모두의 소원"에 익명으로.
   소원은 서버(js/wishdata.js · public.wishes)에 · 보기는 누구나, 쓰기 · ♡는 로그인한 학원생 · 선생님. three.js r128 (cdnjs). WebGL이 안 되면 2D 소원나무로. */
(function () {
  if (Date.now() >= Date.parse('2026-12-26T00:00:00+09:00')) return; // 크리스마스까지만
  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var D = window.LeeshWishData;
  function all() { return D.items(); }
  function likes(w) { return w.likes || 0; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전'; }
  var touch = matchMedia('(hover:none)').matches;

  // ---------- 화면 틀 (HTML) ----------
  var root = document.createElement('div'); root.id = 'w3'; root.hidden = true;
  root.innerHTML =
    '<canvas class="w3__cv"></canvas>' +
    '<div class="w3__top"><div class="w3__title"><span class="w3__bow2" aria-hidden="true"></span><b>연말 소원나무</b>' +
      '<p class="w3__rib">올해의 소원을 익명으로 남겨보세요 ♡</p>' +
      '<p class="w3__msg">한 해를 마무리하며,<br>다가오는 새해에 이루고 싶은 소원을<br>소원나무에 걸어보세요.<br>여러분의 꿈과 응원을<br>쌤들이 함께 응원할게요!🫶🏻</p>' +
      '<span class="w3__how">' + (touch ? '땅을 누르면 걸어가요 · 끌어서 둘러보기 · 🎅 산타에게 가면 선물!' : '땅을 클릭하면 걸어가요 · 끌어서 둘러보기 · 방향키도 돼요 · 🎅 산타에게 가면 선물을 줘요') + '</span>' +
      '<button type="button" class="w3__fold" aria-label="안내 접기">▴</button></div>' +
      '<button type="button" class="w3__x">✕ 나가기</button></div>' +
    '<button type="button" class="w3__go"></button>' +
    '<div class="w3__mapw"><span class="w3__mapbow" aria-hidden="true"></span><canvas class="w3__map" width="240" height="240" aria-label="마을 지도 · 누르면 그곳으로 걸어가요"></canvas><p class="w3__maplab">✦ 마을 지도 ✦</p></div>' +
    '<button type="button" class="w3__lb">💌 모두의 소원 <b></b></button>' +
    '<aside class="w3__panel" hidden><div class="w3__ph"><b>💌 모두의 소원</b><span>작성자는 익명으로 보여요</span><button type="button" class="w3__pc" aria-label="닫기">✕</button></div><ul class="w3__list"></ul>' +
      '<p class="w3__demo"></p></aside>' +
    '<div class="w3__pop" hidden></div><div class="w3__toast" hidden></div>' +
    '<div class="w3__load"><span>❄</span> 소원나무 마을로 가는 중…</div>' +
    '<div class="w3__modal" hidden><div class="w3__duo"><div class="w3__box" role="dialog" aria-modal="true" aria-labelledby="w3T">' +
      '<div class="w3__bow" aria-hidden="true"></div><p class="w3__mt" id="w3T">✏️ 소원 남기기</p>' +
      '<p class="w3__note"><b>익명</b>으로 남겨지는 연말 소원 메모 ♡<br><span>✓ 작성자 정보는 공개되지 않아요!</span></p>' +
      '<div class="w3__paper"><textarea maxlength="100" rows="4" placeholder="올해의 소원을 남겨 주세요. ♡"></textarea><span class="w3__cnt">0 / 100</span></div>' +
      '<p class="w3__lock">🔒 소원 메모는 모두에게 공개되지만 작성자는 <b>익명</b>으로 표시돼요. (12월 25일까지)</p>' +
      '<p class="w3__err" hidden></p><button type="button" class="w3__login" hidden>💛 카카오로 로그인하러 가기</button>' +
      '<div class="w3__row"><button type="button" class="w3__no">취소</button><button type="button" class="w3__ok">✦ 남기기 ♡ ✦</button></div></div>' +
      // 소원 쓰는 창 옆: 다른 친구들이 남긴 익명 소원
      '<aside class="w3__side"><div class="w3__sh"><b>💌 모두의 소원 <i></i></b><span>작성자는 익명으로 보여요 · ♡로 응원해 주세요</span></div><ul class="w3__list w3__list--side"></ul></aside>' +
    '</div></div>';
  document.body.appendChild(root);
  function q(s) { return root.querySelector(s); }
  var sideList = q('.w3__list--side'), cv = q('.w3__cv'), goBtn = q('.w3__go'), lb = q('.w3__lb'), panel = q('.w3__panel'), list = q('.w3__list'), pop = q('.w3__pop');
  var modal = q('.w3__modal'), ta = modal.querySelector('textarea'), cnt = q('.w3__cnt'), loadEl = q('.w3__load');

  // ---------- three.js 불러오기 ----------
  function hasGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function loadThree(ok, fail) {
    if (window.THREE) return ok();
    var s = document.createElement('script'); s.src = THREE_URL; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
  }

  var T, R, scene, cam, built = false, raf = 0, last = 0, tOpen = 0;
  var me, legL, legR, armL, armR, tagGroup, tagMeshes = [], treeHit = [], snow, bulbsA, bulbsB, starGlow, sparks = [];
  var obstacles = [], TREE = { x: 0, z: 0 };
  var pos = { x: 0, z: 28 }, face = Math.PI, goal = null, autoWish = false, yaw = 0, pitch = 0.36, dist = 15, keys = {};
  var near = false, popId = null, popObj = null;

  function rnd(seed) { return function () { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }; }
  function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; return t; }
  function glowTex(rgb) { return canvasTex(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(' + rgb + ',1)'); r.addColorStop(0.35, 'rgba(' + rgb + ',.45)'); r.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); }
  function box(w, h, d, color, x, y, z, basic) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), basic ? new T.MeshBasicMaterial({ color: color }) : new T.MeshLambertMaterial({ color: color }));
    m.position.set(x || 0, y || 0, z || 0); return m;
  }
  // 같은 크기 블록 여러 개 = InstancedMesh 하나
  function voxels(list, size, basic) {
    var geo = new T.BoxGeometry(size, size, size), mat = basic ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial();
    var im = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
    list.forEach(function (v, i) { o.position.set(v[0], v[1], v[2]); o.scale.set(v[4] || 1, v[5] || 1, v[6] || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(v[3])); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  }

  // 크리스마스 전구 (색 돌아가며, 두 묶음이 번갈아 깜빡임)
  var BULB = [0xFF4D5E, 0xFFD23F, 0x3DDC84, 0x5EC8FF, 0xFF8AD8, 0xFFFFFF], blinkA = [], blinkB = [];
  function bulbLine(a, b, sag, step, outA, outB, k0) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / step));
    for (var i = 0; i <= n; i++) { var t = i / n, k = (k0 || 0) + i; (k % 2 ? outB : outA).push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t, BULB[k % BULB.length]]); }
  }
  function addBulbs(parent, A, B, size) { if (A.length) { var m = voxels(A, size, true); parent.add(m); blinkA.push(m); } if (B.length) { var m2 = voxels(B, size, true); parent.add(m2); blinkB.push(m2); } }
  // 기획사 로고 간판 (홈페이지에 있는 로고 그림을 흰 판에)
  function logoTex(file, dark) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 200; var g = c.getContext('2d');
    function frame() { g.fillStyle = dark ? '#1E2530' : '#FFFFFF'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#FFD23F'; g.lineWidth = 12; g.strokeRect(6, 6, 500, 188); }
    frame();
    var t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter;
    var img = new Image(); img.onload = function () { frame(); var sc = Math.min(430 / img.width, 130 / img.height), w = img.width * sc, h = img.height * sc; g.drawImage(img, (512 - w) / 2, (200 - h) / 2, w, h); t.needsUpdate = true; };
    img.src = 'assets/img/logos/' + file + '.webp';
    return t;
  }

  // 창문 무늬 벽 (낮 색 map + 밤 불빛 emissiveMap)
  function facade(width, floors, o, seed) {
    var cols = Math.max(2, Math.round(width / (o.cw || 1.25))), CW = 8, CH = 10, W = cols * CW, H = floors * CH, rr = rnd(seed || 1);
    var c1 = document.createElement('canvas'), c2 = document.createElement('canvas'); c1.width = c2.width = W; c1.height = c2.height = H;
    var g1 = c1.getContext('2d'), g2 = c2.getContext('2d');
    g1.fillStyle = o.wall; g1.fillRect(0, 0, W, H); g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H);
    for (var f = 0; f < floors; f++) for (var c = 0; c < cols; c++) {
      var x = c * CW, y = f * CH, lit = rr() < (o.lit || 0.5), gl = o.glass;
      if (o.cube) gl = ((c >> 1) + (f >> 1)) % 2 ? o.glass : o.glass2;
      var rx = o.band ? x : x + 1, rw = o.band ? CW : CW - 2, ry = y + (o.band ? 2 : 2), rh = CH - (o.band ? 3 : 4);
      g1.fillStyle = gl; g1.fillRect(rx, ry, rw, rh);
      if (o.band) { g1.fillStyle = o.frame || o.wall; g1.fillRect(x, ry, 1, rh); }
      if (lit) { g1.fillStyle = o.litDay || '#E9B877'; g1.fillRect(rx + 1, ry + 1, rw - 2, rh - 2); g2.fillStyle = o.litColor || '#FFD39A'; g2.fillRect(rx + 1, ry + 1, rw - 2, rh - 2); }
    }
    var t1 = new T.CanvasTexture(c1), t2 = new T.CanvasTexture(c2); t1.magFilter = t2.magFilter = T.NearestFilter; t1.minFilter = t2.minFilter = T.NearestFilter;
    return new T.MeshLambertMaterial({ map: t1, emissive: 0xE0A868, emissiveMap: t2 });
  }
  function tower(w, h, d, floors, o, roof, seed) {
    var fw = facade(w, floors, o, seed), fd = facade(d, floors, o, (seed || 1) + 7), top = new T.MeshLambertMaterial({ color: roof || 0x8A8F99 });
    return new T.Mesh(new T.BoxGeometry(w, h, d), [fd, fd, top, top, fw, fw]);
  }
  function logoBoard(g, file, sgw, baseY, z, legs) {
    var sgh = sgw / 2.56, cy = baseY + sgh / 2 + (legs ? 0.6 : 0);
    if (legs) { g.add(box(0.25, 1.2, 0.25, 0x3E2C2E, -sgw * 0.32, baseY + 0.3, z)); g.add(box(0.25, 1.2, 0.25, 0x3E2C2E, sgw * 0.32, baseY + 0.3, z)); }
    g.add(box(sgw + 0.3, sgh + 0.3, 0.25, 0xFFD23F, 0, cy, z - 0.02));
    var lg = new T.Mesh(new T.PlaneGeometry(sgw, sgh), new T.MeshBasicMaterial({ map: logoTex(file) })); lg.position.set(0, cy, z + 0.12); g.add(lg);
    if (legs) { var lb2 = lg.clone(); lb2.rotation.y = Math.PI; lb2.position.z = z - 0.16; g.add(lb2); }
    var fa = [], fb = [], x0 = -sgw / 2 - 0.2, x1 = sgw / 2 + 0.2, y0 = cy - sgh / 2 - 0.2, y1 = cy + sgh / 2 + 0.2;
    bulbLine([x0, y0, z + 0.2], [x1, y0, z + 0.2], 0, 0.42, fa, fb); bulbLine([x0, y1, z + 0.2], [x1, y1, z + 0.2], 0, 0.42, fa, fb, 1);
    bulbLine([x0, y0, z + 0.2], [x0, y1, z + 0.2], 0, 0.42, fa, fb); bulbLine([x1, y0, z + 0.2], [x1, y1, z + 0.2], 0, 0.42, fa, fb, 1);
    addBulbs(g, fa, fb, 0.2);
  }
  function roofLights(g, w, d, y, step) {
    var a = [], b = [], hw = w / 2 + 0.1, hd = d / 2 + 0.1;
    bulbLine([-hw, y, hd], [hw, y, hd], 0, step || 0.6, a, b); bulbLine([hw, y, hd], [hw, y, -hd], 0, step || 0.6, a, b, 1);
    bulbLine([hw, y, -hd], [-hw, y, -hd], 0, step || 0.6, a, b); bulbLine([-hw, y, -hd], [-hw, y, hd], 0, step || 0.6, a, b, 1);
    addBulbs(g, a, b, 0.28);
  }
  function placeGroup(deg, r) { var a = deg * Math.PI / 180, x = Math.cos(a) * r, z = Math.sin(a) * r, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); return g; }
  function plant(g, x, y, z, s) { g.add(box(0.5 * s, 0.4 * s, 0.5 * s, 0x6B4A48, x, y + 0.2 * s, z)); g.add(box(0.7 * s, 0.7 * s, 0.7 * s, 0x3A8D5C, x, y + 0.75 * s, z)); }
  function buildCompanies() {
    var g;
    // HYBE · 빅히트 뮤직: 용산 19층 유리 타워 (반짝이는 큐브를 쌓은 듯한 유리 외벽) · 빅히트 뮤직도 이 건물 안에
    g = placeGroup(0, 42);
    g.add(box(15, 0.6, 12, 0x9AA3AE, 0, 0.3, 0));
    var pod = tower(14, 4.4, 11, 2, { wall: '#3E4A5A', glass: '#6E8FB0', glass2: '#8FB2D2', cube: 1, lit: 0.7 }, 0xC9CED6, 31); pod.position.y = 2.8; g.add(pod);
    var tw = tower(9, 22, 8, 19, { wall: '#2E3A4C', glass: '#5C7FA6', glass2: '#89A9CC', cube: 1, lit: 0.45 }, 0xC9CED6, 32); tw.position.set(0, 16, -0.6); g.add(tw);
    g.add(box(9.4, 0.5, 8.4, 0xF7F3F7, 0, 27.25, -0.6));
    logoBoard(g, 'hybe', 9.4, 22.6, 3.55);
    logoBoard(g, 'bighit', 8.4, 0.9, 5.65);
    roofLights(g, 9, 8, 27.6, 0.7); g.children[g.children.length - 1].position.z = -0.6; g.children[g.children.length - 2].position.z = -0.6;
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 9.6 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 14, c: '#6E8FB0', t: 'HYBE' });
    // SM: 성수동 유리 오피스 (가로 띠 커튼월)
    g = placeGroup(215, 34);
    var sm = tower(11, 14, 8, 11, { wall: '#DDE3EA', glass: '#2F4566', band: 1, frame: '#9FB0C4', lit: 0.5 }, 0xB8C2CE, 41); sm.position.y = 7; g.add(sm);
    var smb = tower(13, 3, 10, 2, { wall: '#E9EEF3', glass: '#3C567A', band: 1, frame: '#C9D3DE', lit: 0.75 }, 0xD6DDE5, 42); smb.position.y = 1.5; g.add(smb);
    g.add(box(11.4, 0.4, 8.4, 0xF7F3F7, 0, 14.2, 0));
    logoBoard(g, 'sm', 9.6, 14.4, 2.4, true);
    roofLights(g, 13, 10, 3.15);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 8.6 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 12, c: '#3C567A', t: 'SM' });
    // YG: 합정 "어반 스피커" (둥그스름한 금속 껍데기 · 공원 쪽 유리와 발코니 · 식물) + 옆에 예전 노출 콘크리트 사옥
    g = placeGroup(325, 34);
    var metal = { wall: '#B9BFC8', glass: '#C9CED6', lit: 0.15, litDay: '#DCE0E6' }, gls = { wall: '#2B3038', glass: '#3E4C5E', band: 1, frame: '#9098A4', lit: 0.6 };
    [[10, 7.5], [11, 6.5], [12, 5]].forEach(function (L, i) { var m = tower(L[0], 10, L[1], 8, i === 0 ? gls : metal, 0xA9B0BA, 51 + i); m.position.y = 5; m.position.z = i === 0 ? 0.4 : 0; g.add(m); });
    [[11, 8], [12, 7], [13, 5.6]].forEach(function (L, i) { g.add(box(L[0] - 0.6, 0.4, L[1] - 0.2, i ? 0xA9B0BA : 0xF7F3F7, 0, 10.2 + i * 0.4, 0)); });
    [2.6, 5.2, 7.8].forEach(function (y, i) { g.add(box(9.2, 0.25, 1.2, 0x9098A4, 0, y, 4.5)); for (var k = -3; k <= 3; k += 2) plant(g, k + (i % 2), y + 0.12, 4.6, 0.9); });
    logoBoard(g, 'yg', 9.6, 11.2, 0.6, true);
    var old = tower(6, 8, 6, 6, { wall: '#A7A7A2', glass: '#2C2C30', lit: 0.4 }, 0x8E8E8A, 55); old.position.set(-9.5, 4, -2); g.add(old);
    roofLights(g, 12, 7.5, 10.5, 0.7);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 9.4 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 12, c: '#B9BFC8', t: 'YG' }); obstacles.push({ x: g.position.x + Math.cos(325 * Math.PI / 180 + Math.PI / 2) * 9, z: g.position.z + Math.sin(325 * Math.PI / 180 + Math.PI / 2) * 9, r: 4.5 });
    // JYP: 성내동 사옥 (밝은 건물 · 큰 유리 앞면 · 초록 식물 벽 · 옥상 정원)
    g = placeGroup(165, 33);
    var jy = tower(10, 10, 8, 8, { wall: '#F4F1EA', glass: '#4E6A86', lit: 0.55 }, 0xE0DDD5, 61); jy.position.y = 5; g.add(jy);
    for (var vy = 0.6; vy < 9.6; vy += 0.6) { g.add(box(0.5, 0.6, 0.3, vy % 1.2 < 0.6 ? 0x3A8D5C : 0x2E7D4F, -4.6, vy, 4.1)); g.add(box(0.5, 0.6, 0.3, vy % 1.2 < 0.6 ? 0x2E7D4F : 0x3A8D5C, 4.6, vy, 4.1)); }
    g.add(box(10.3, 0.4, 8.3, 0xF7F3F7, 0, 10.2, 0));
    [[-3.5, -2.5], [3.5, -2.5], [-3.5, 1], [0, -2.8]].forEach(function (pp) { g.add(box(0.4, 1.2, 0.4, 0x5A3A2E, pp[0], 10.9, pp[1])); g.add(box(1.6, 1.4, 1.6, 0x3A8D5C, pp[0], 12, pp[1])); g.add(box(1.7, 0.3, 1.7, 0xF7F3F7, pp[0], 12.8, pp[1])); });
    logoBoard(g, 'jyp', 8.6, 10.4, 2.6, true);
    roofLights(g, 10, 8, 10.5);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 7.4 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 10, c: '#F4F1EA', t: 'JYP' });
    // 스타쉽: 청담 MW 빌딩 (층마다 어긋난 덩어리 + 테라스 · 세로 틈)
    g = placeGroup(130, 34);
    [[0, 0], [0.8, 3.2], [-0.6, 6.4], [0.5, 9.6]].forEach(function (L, i) {
      var m = tower(7.5, 3.2, 6.5, 2, { wall: '#F2F2F0', glass: '#4A5562', lit: 0.55 }, 0xDCDCD8, 71 + i); m.position.set(L[0], L[1] + 1.6, -0.4 * (i % 2)); g.add(m);
      g.add(box(7.7, 0.2, 1.4, 0xE0E0DC, L[0], L[1] + 3.2, 3.5)); g.add(box(7.7, 0.6, 0.1, 0xFFFFFF, L[0], L[1] + 3.6, 4.15));
      plant(g, L[0] - 2.6, L[1] + 3.3, 3.5, 0.7); plant(g, L[0] + 2.6, L[1] + 3.3, 3.5, 0.7);
    });
    g.add(box(0.6, 12.8, 6.7, 0x2A2E36, -1.2, 6.4, -0.3));
    logoBoard(g, 'starship', 8, 12.8, 1.4, true);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 6.4 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 8, c: '#F2F2F0', t: '★' });
  }

  // ---------- 마을 사람들 · 산타 · 고양이 · 상점 · 작은 트리 ----------
  var mapMarks = [], life = [], cats = [], sleigh = null, santaL = null, santaSay = null, flying = [], gotGifts = 0, toastT = 0;
  // 산타 선물 = 마을 안에서만 쓰는 장식 (진짜 선물 아님)
  var GIFTS = [
    { name: '🎅 산타 모자', put: function () { var h = new T.Group(); h.add(box(1.0, 0.2, 1.0, 0xFFFFFF, 0, 2.86, 0)); h.add(box(0.9, 0.34, 0.9, 0xD62B35, 0, 3.1, 0)); h.add(box(0.52, 0.3, 0.52, 0xD62B35, 0.14, 3.38, -0.05)); h.add(box(0.3, 0.3, 0.3, 0xFFFFFF, 0.36, 3.5, -0.08)); me.add(h); } },
    { name: '🎤 반짝 마이크', put: function () { var m = new T.Group(); m.position.set(0, -0.78, 0.2); m.add(box(0.14, 0.5, 0.14, 0x3A3A44, 0, 0, 0)); m.add(box(0.3, 0.3, 0.3, 0xFFD23F, 0, 0.32, 0, true)); armR.add(m); armR.rotation.x = -0.9; micUp = true; } },
    { name: '🦌 루돌프 뿔', put: function () { [-1, 1].forEach(function (s2) { me.add(box(0.12, 0.6, 0.12, 0x8A5A3A, s2 * 0.34, 3.1, 0)); me.add(box(0.36, 0.12, 0.12, 0x8A5A3A, s2 * 0.46, 3.25, 0)); me.add(box(0.12, 0.3, 0.12, 0x8A5A3A, s2 * 0.58, 3.4, 0)); }); me.add(box(0.16, 0.16, 0.1, 0xFF3344, 0, 2.22, 0.44, true)); } },
    { name: '⭐ 반짝이 망토', put: function () { me.add(box(1.0, 1.2, 0.12, 0xD62B35, 0, 1.25, -0.4)); me.add(box(0.3, 0.3, 0.06, 0xFFD23F, 0, 1.5, -0.48, true)); } }
  ], micUp = false;
  function giftMesh() {
    var g = new T.Group(), c = [0xE8303F, 0x2E8B57, 0x5E7CE2, 0xFFD23F, 0xFF8AD8][Math.floor(Math.random() * 5)], rc = c === 0xFFD23F ? 0xE8303F : 0xFFD23F;
    g.add(box(0.7, 0.7, 0.7, c)); g.add(box(0.74, 0.74, 0.14, rc)); g.add(box(0.14, 0.74, 0.74, rc)); g.add(box(0.4, 0.16, 0.16, rc, 0, 0.42, 0));
    scene.add(g); return g;
  }
  function throwGift(from, to, onLand) { var g = giftMesh(); g.position.copy(from); flying.push({ g: g, a: from.clone(), b: to, t: 0, done: onLand }); }
  function toast(html) { var el = q('.w3__toast'); el.innerHTML = html; el.hidden = false; el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); toastT = 4.2; }
  function santaUpdate(dt, tt) {
    if (!santaL) return;
    var S = santaL.P.g, d = Math.hypot(S.position.x - pos.x, S.position.z - pos.z);
    santaSay.visible = d < 14 && santaL.cool <= 0; santaSay.position.set(S.position.x, 5.6 + Math.sin(tt * 3) * 0.15, S.position.z);
    santaL.cool -= dt; santaL.toss -= dt; if (santaL.stop > 0) santaL.stop -= dt;
    if (d < 4.6 && santaL.cool <= 0) {
      // 나에게 선물
      santaL.stop = 2.2; santaL.cool = 7;
      S.rotation.y = Math.atan2(pos.x - S.position.x, pos.z - S.position.z);
      var gi = gotGifts++;
      throwGift(new T.Vector3(S.position.x, 3, S.position.z), new T.Vector3(pos.x, 2.6, pos.z), function (g) {
        scene.remove(g); burst(new T.Vector3(pos.x, 2.6, pos.z));
        if (gi < GIFTS.length) { GIFTS[gi].put(); toast('🎅 <b>산타 선물!</b> ' + GIFTS[gi].name + ' 받았어요<span>마을 안에서만 쓰는 장식이에요 · 산타에게 또 가 보세요</span>'); }
        else toast('🎅 <b>산타 선물!</b> 🍬 사탕 하나 더! (지금까지 ' + (gi + 1) + '개)<span>마을 안에서만 쓰는 장식이에요</span>');
      });
    } else if (santaL.toss <= 0) {
      // 근처 마을 사람에게 선물 던져 주기
      santaL.toss = 6 + Math.random() * 4;
      var best = null, bd = 13;
      life.forEach(function (L) { if (L === santaL || L.hasGift) return; var gp = L.P.g.getWorldPosition(new T.Vector3()), dd = Math.hypot(gp.x - S.position.x, gp.z - S.position.z); if (dd < bd) { bd = dd; best = L; } });
      if (best) {
        santaL.stop = 1.6; best.hasGift = true; var tp = best.P.g.getWorldPosition(new T.Vector3());
        S.rotation.y = Math.atan2(tp.x - S.position.x, tp.z - S.position.z);
        throwGift(new T.Vector3(S.position.x, 3, S.position.z), new T.Vector3(tp.x, 2, tp.z), function (g) {
          scene.remove(g); var h = giftMesh(); scene.remove(h); h.scale.setScalar(0.7); h.position.set(0, -0.7, 0.35); best.P.armL.add(h); best.P.armL.rotation.x = -1.1; best.holding = true;
        });
      }
    }
    for (var i = flying.length - 1; i >= 0; i--) {
      var F = flying[i]; F.t += dt / 0.9; var k = Math.min(1, F.t);
      F.g.position.lerpVectors(F.a, F.b, k); F.g.position.y += Math.sin(k * Math.PI) * 3; F.g.rotation.y += dt * 8;
      if (k >= 1) { flying.splice(i, 1); F.done(F.g); }
    }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) q('.w3__toast').hidden = true; }
  }

  function person(o) {
    var g = new T.Group(), P = { g: g };
    function limb(w, h, d, col, x, y) { var pv = new T.Group(); pv.position.set(x, y, 0); pv.add(box(w, h, d, col, 0, -h / 2, 0)); g.add(pv); return pv; }
    P.legL = limb(0.36, 0.8, 0.38, o.pants || 0x2A1C1E, -0.2, 0.8); P.legR = limb(0.36, 0.8, 0.38, o.pants || 0x2A1C1E, 0.2, 0.8);
    g.add(box(0.95, 0.95, 0.62, o.coat, 0, 1.27, 0));
    P.armL = limb(0.26, 0.85, 0.3, o.coat, -0.6, 1.68); P.armR = limb(0.26, 0.85, 0.3, o.coat, 0.6, 1.68);
    if (o.scarf) g.add(box(1.0, 0.26, 0.68, o.scarf, 0, 1.78, 0));
    g.add(box(0.82, 0.8, 0.8, o.skin || 0xF3D2B5, 0, 2.3, 0));
    g.add(box(0.12, 0.14, 0.05, 0x2A1C1E, -0.18, 2.32, 0.41)); g.add(box(0.12, 0.14, 0.05, 0x2A1C1E, 0.18, 2.32, 0.41));
    if (o.santa) {
      g.add(box(1.0, 0.16, 0.66, 0x222222, 0, 1.05, 0)); g.add(box(0.22, 0.2, 0.05, 0xFFD23F, 0, 1.05, 0.34));
      g.add(box(0.2, 0.95, 0.05, 0xFFFFFF, 0, 1.27, 0.32));
      g.add(box(0.86, 0.5, 0.14, 0xFFFFFF, 0, 2.02, 0.42)); g.add(box(0.5, 0.12, 0.12, 0xFFFFFF, 0, 2.2, 0.46));
      g.add(box(1.0, 0.2, 1.0, 0xFFFFFF, 0, 2.74, 0)); g.add(box(0.92, 0.32, 0.92, 0xD62B35, 0, 2.98, 0)); g.add(box(0.56, 0.3, 0.56, 0xD62B35, 0.12, 3.25, -0.05)); g.add(box(0.3, 0.3, 0.3, 0xFFFFFF, 0.34, 3.36, -0.1));
      g.add(box(0.95, 1.05, 0.7, 0x9A6A44, 0, 1.55, -0.7)); g.add(box(0.5, 0.25, 0.5, 0x7A4E30, 0, 2.15, -0.7));
    } else {
      g.add(box(0.14, 0.08, 0.05, 0xE79A9A, -0.3, 2.14, 0.41)); g.add(box(0.14, 0.08, 0.05, 0xE79A9A, 0.3, 2.14, 0.41));
      g.add(box(0.9, 0.3, 0.9, o.hair, 0, 2.68, 0)); g.add(box(0.9, 0.62, 0.3, o.hair, 0, 2.34, -0.32));
      if (o.longHair) g.add(box(0.92, 0.9, 0.32, o.hair, 0, 1.98, -0.36));
      if (o.hat) { g.add(box(0.96, 0.34, 0.96, o.hat, 0, 2.88, 0)); g.add(box(0.3, 0.3, 0.3, o.pom || 0xFFFFFF, 0, 3.16, 0)); }
      if (o.muff) { g.add(box(0.22, 0.4, 0.4, o.muff, -0.48, 2.3, 0)); g.add(box(0.22, 0.4, 0.4, o.muff, 0.48, 2.3, 0)); }
    }
    var sh = new T.Mesh(new T.CircleGeometry(0.72, 10), new T.MeshBasicMaterial({ color: 0x2A1C2E, transparent: true, opacity: 0.25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh); P.sh = sh;
    g.scale.setScalar(o.s || 1.1); return P;
  }
  function catMesh(col, col2) {
    var g = new T.Group(), C = { g: g, legs: [] };
    g.add(box(0.46, 0.42, 0.95, col, 0, 0.5, 0)); g.add(box(0.48, 0.12, 0.5, col2, 0, 0.72, 0.05));
    g.add(box(0.52, 0.46, 0.46, col, 0, 0.78, 0.6)); g.add(box(0.14, 0.18, 0.1, col, -0.17, 1.08, 0.62)); g.add(box(0.14, 0.18, 0.1, col, 0.17, 1.08, 0.62));
    g.add(box(0.08, 0.08, 0.04, 0x1E2A1E, -0.12, 0.82, 0.84)); g.add(box(0.08, 0.08, 0.04, 0x1E2A1E, 0.12, 0.82, 0.84)); g.add(box(0.08, 0.06, 0.04, 0xE79A9A, 0, 0.72, 0.84));
    [[-0.15, 0.32], [0.15, 0.32], [-0.15, -0.32], [0.15, -0.32]].forEach(function (q) { var pv = new T.Group(); pv.position.set(q[0], 0.32, q[1]); pv.add(box(0.13, 0.32, 0.13, col, 0, -0.16, 0)); g.add(pv); C.legs.push(pv); });
    var tl = new T.Group(); tl.position.set(0, 0.62, -0.46); tl.add(box(0.11, 0.11, 0.6, col, 0, 0.1, -0.28)); tl.rotation.x = -0.7; g.add(tl); C.tail = tl;
    g.scale.setScalar(1.05); return C;
  }
  function smallTree(x, z, sc, seed) {
    var g = new T.Group(); g.position.set(x, 0, z); var rr = rnd(seed), a = [], b = [];
    g.add(box(0.5 * sc, 0.8 * sc, 0.5 * sc, 0x5A3A2E, 0, 0.4 * sc, 0));
    [[2.6, 1.2], [2.0, 2.2], [1.3, 3.1], [0.7, 3.8]].forEach(function (L, i) {
      g.add(box(L[0] * sc, 0.9 * sc, L[0] * sc, i % 2 ? 0x2E7D4F : 0x24683F, 0, L[1] * sc, 0));
      g.add(box(L[0] * sc * 0.85, 0.16 * sc, L[0] * sc * 0.85, 0xF7F3F7, 0, (L[1] + 0.5) * sc, 0));
      for (var k = 0; k < 4 + i; k++) { var an = rr() * 6.28, h = L[0] * sc / 2 + 0.06; ((k + i) % 2 ? b : a).push([Math.cos(an) * h * (Math.abs(Math.cos(an)) > 0.7 ? 1 : 0.75), (L[1] - 0.2 + rr() * 0.4) * sc, Math.sin(an) * h * (Math.abs(Math.sin(an)) > 0.7 ? 1 : 0.75), BULB[(k + seed) % BULB.length]]); }
    });
    g.add(box(0.45 * sc, 0.45 * sc, 0.45 * sc, 0xFFD23F, 0, 4.45 * sc, 0, true));
    addBulbs(g, a, b, 0.22 * sc); scene.add(g); obstacles.push({ x: x, z: z, r: 1.4 * sc });
  }
  function stall(x, z, rotY, c1, name, goods, seed) {
    var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    g.add(box(4.2, 1.2, 1.5, 0x9A6A44, 0, 0.6, 0.4)); g.add(box(4.4, 0.18, 1.7, 0xC9935F, 0, 1.25, 0.4)); g.add(box(4.2, 3, 0.2, 0x7A4E30, 0, 1.5, -1.6));
    [[-2, 1.1], [2, 1.1], [-2, -1.5], [2, -1.5]].forEach(function (q) { g.add(box(0.22, 3.3, 0.22, 0x6B4A2E, q[0], 1.65, q[1])); });
    for (var k = 0; k < 7; k++) { var aw = box(0.66, 0.16, 3.4, k % 2 ? 0xFFFFFF : c1, -2 + k * 0.666, 3.45, -0.15); aw.rotation.x = 0.28; g.add(aw); }
    var snowTop = box(4.8, 0.18, 3.3, 0xF7F3F7, 0, 3.78, -0.3); snowTop.rotation.x = 0.28; g.add(snowTop);
    var sg = new T.Mesh(new T.PlaneGeometry(3.4, 0.9), new T.MeshBasicMaterial({ map: canvasTex(340, 90, function (c, W, H) {
      c.fillStyle = '#FFF4DC'; c.fillRect(0, 0, W, H); c.strokeStyle = '#' + c1.toString(16).padStart(6, '0'); c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
      c.fillStyle = '#3E2C2E'; c.font = 'bold 46px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, W / 2, H / 2 + 3);
    }) })); sg.material.map.minFilter = T.LinearFilter; sg.position.set(0, 4.25, 1.15); sg.rotation.x = -0.15; g.add(sg);
    goods.forEach(function (gd, i) { g.add(box(0.42, 0.3, 0.42, gd, -1.5 + i * 0.6, 1.5, 0.5)); });
    var lamp = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,200,120'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); lamp.position.set(0, 2.9, 0.6); lamp.scale.set(4, 4, 1); g.add(lamp);
    g.add(box(0.4, 0.4, 0.4, 0xFFD08A, 0, 2.95, 0.6, true));
    var a = [], b = []; bulbLine([-2.3, 2.85, 1.62], [2.3, 2.85, 1.62], 0.18, 0.42, a, b, seed); addBulbs(g, a, b, 0.2);
    var keeper = person({ coat: 0xFFFFFF, hair: 0x2A1C1E, hat: c1, pom: 0xFFFFFF, s: 1.0 }); keeper.g.position.set(0, 0, -0.75); g.add(keeper.g); keeper.armL.rotation.x = keeper.armR.rotation.x = -0.6;
    life.push({ kind: 'idle', P: keeper, ph: seed });
    scene.add(g); obstacles.push({ x: x, z: z, r: 2.7 }); mapMarks.push({ x: x, z: z, s: 3.6, c: '#' + c1.toString(16).padStart(6, '0'), t: '' });
  }
  function buildLife() {
    // 상점 (입구 길 양옆)
    stall(-6.6, 27.5, Math.PI / 2, 0xD62B35, '붕어빵', [0xC98A3E, 0xC98A3E, 0xB87A30, 0xC98A3E], 1);
    stall(6.6, 27.5, -Math.PI / 2, 0x2E7D5B, '핫초코 ☕', [0x6B3A2A, 0xFFFFFF, 0x6B3A2A, 0xFFFFFF], 2);
    stall(-6.6, 34, Math.PI / 2, 0xE8902A, '군고구마', [0x8A3A5A, 0x8A3A5A, 0x9A4A62], 3);
    stall(6.6, 34, -Math.PI / 2, 0x5E7CE2, '호떡', [0xC9935F, 0xC9935F, 0xB98050], 4);
    // 가게 앞 손님
    [[-4.4, 26.6, -Math.PI / 2, { coat: 0xF2A65A, hair: 0x3A2A22, longHair: 1, scarf: 0xFFFFFF }], [4.4, 28.4, Math.PI / 2, { coat: 0x4A6FA5, hair: 0x2A1C1E, hat: 0xD62B35 }]].forEach(function (c, i) {
      var P = person(c[3]); P.g.position.set(c[0], 0, c[1]); P.g.rotation.y = c[2]; scene.add(P.g); P.armR.rotation.x = -0.9; life.push({ kind: 'idle', P: P, ph: i * 2 });
    });
    // 작은 트리
    [[60, 25], [120, 25], [190, 25], [240, 25], [300, 25], [350, 25]].forEach(function (t, i) { var a = t[0] * Math.PI / 180; smallTree(Math.cos(a) * t[1], Math.sin(a) * t[1], 0.9 + (i % 3) * 0.12, 30 + i); });
    smallTree(-3.6, 40, 0.85, 40); smallTree(3.6, 40, 0.85, 41);
    // 벤치에 앉은 사람들
    var SIT = [{ coat: 0xE87C8A, hair: 0x5A3A2E, longHair: 1, muff: 0xFFFFFF }, { coat: 0x3E6FB0, hair: 0x2A1C1E, hat: 0x2E7D5B }, { coat: 0xF2C94C, hair: 0x6B4A3A }, { coat: 0x8E6CC8, hair: 0x2A1C1E, longHair: 1, scarf: 0xFF8AD8 },
      { coat: 0x2E7D5B, hair: 0x3A2A22, hat: 0xD62B35 }, { coat: 0xFFFFFF, hair: 0x5A3A2E, longHair: 1, scarf: 0xD62B35 }, { coat: 0xC0393B, hair: 0x2A1C1E }, { coat: 0x5EC8C8, hair: 0x6B4A3A, muff: 0xFF8AD8 }];
    [[-7, 15], [7, 15], [-15.6, -5.7], [15.6, -5.7]].forEach(function (bp, bi) {
      [-0.7, 0.7].forEach(function (off, k) {
        var P = person(SIT[bi * 2 + k]), ry = Math.atan2(-bp[0], -bp[1]), cs = Math.cos(ry), sn = Math.sin(ry);
        P.g.position.set(bp[0] + off * cs, 0.05, bp[1] - off * sn); P.g.rotation.y = ry;
        P.legL.rotation.x = P.legR.rotation.x = -1.45; P.armL.rotation.x = P.armR.rotation.x = -0.5; P.sh.visible = false;
        scene.add(P.g); life.push({ kind: 'sit', P: P, ph: bi * 2 + k });
      });
    });
    // 걸어 다니는 사람들 (광장 둘레 두 바퀴 길)
    var WALK = [{ coat: 0xD62B35, hair: 0x2A1C1E, scarf: 0xFFFFFF }, { coat: 0x5E7CE2, hair: 0x5A3A2E, longHair: 1, hat: 0xFFFFFF, pom: 0xFF8AD8 }, { coat: 0xF2A65A, hair: 0x2A1C1E, muff: 0xFFFFFF },
      { coat: 0x2E7D5B, hair: 0x6B4A3A, longHair: 1, scarf: 0xFFD23F }, { coat: 0x8E6CC8, hair: 0x2A1C1E, hat: 0x2E7D5B }, { coat: 0xFF8AD8, hair: 0x3A2A22, longHair: 1, muff: 0xFFFFFF }];
    WALK.forEach(function (o, i) { var P = person(o); scene.add(P.g); life.push({ kind: 'walk', P: P, r: i < 3 ? 19 : 22.2, ang: i * 2.1 + (i < 3 ? 0 : 1), dir: i < 3 ? 1 : -1, spd: 2.4 + (i % 3) * 0.3, ph: i }); });
    // 산타 (선물 자루 메고 손 흔들며)
    var santa = person({ coat: 0xD62B35, santa: 1, s: 1.35 }); scene.add(santa.g); santaL = { kind: 'walk', P: santa, r: 20.6, ang: 2.6, dir: -1, spd: 1.9, ph: 9, wave: 1, cool: 0, toss: 6, stop: 0 }; life.push(santaL);
    santaSay = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 80, function (c, W, H) { c.fillStyle = '#FFFFFF'; c.fillRect(4, 4, W - 8, H - 20); c.fillRect(W / 2 - 8, H - 18, 16, 10); c.strokeStyle = '#D62B35'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 20); c.fillStyle = '#D62B35'; c.font = 'bold 30px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('선물 줄게요! 🎁', W / 2, (H - 16) / 2 + 2); }), transparent: true, depthWrite: false }));
    santaSay.material.map.minFilter = T.LinearFilter; santaSay.scale.set(4.6, 1.45, 1); santaSay.visible = false; scene.add(santaSay);
    // 고양이
    [[0xF2A65A, 0xFFFFFF], [0x9A9AA6, 0x6E6E78], [0x2A2A2E, 0xFFFFFF], [0xF6E6C8, 0xE0C9A0]].forEach(function (c, i) {
      var C = catMesh(c[0], c[1]); scene.add(C.g); cats.push({ C: C, r: 10 + i * 0.7, rt: 11, ang: i * 1.6, dir: i % 2 ? 1 : -1, spd: 4 + i * 0.6, tm: 1 + i });
    });
    // 하늘을 나는 산타 썰매
    var sl = new T.Group();
    sl.add(box(2.4, 1.0, 1.4, 0xD62B35, 0, 0.6, 0)); sl.add(box(2.6, 0.2, 1.5, 0xFFD23F, 0, 1.15, 0)); sl.add(box(0.5, 1.4, 1.4, 0xD62B35, -1.2, 1.1, 0));
    sl.add(box(3, 0.14, 0.14, 0xFFD23F, 0.2, 0, -0.55)); sl.add(box(3, 0.14, 0.14, 0xFFD23F, 0.2, 0, 0.55));
    sl.add(box(1.0, 0.9, 1.0, 0x9A6A44, -0.5, 1.5, 0)); sl.add(box(0.5, 0.5, 0.5, 0xFFFFFF, 0.5, 1.6, 0)); sl.add(box(0.6, 0.3, 0.6, 0xD62B35, 0.5, 2.0, 0));
    [3.2, 5.4].forEach(function (rx, i) {
      sl.add(box(1.5, 0.8, 0.7, 0x8A5A3A, rx, 0.9, 0)); sl.add(box(0.6, 0.7, 0.6, 0x8A5A3A, rx + 0.9, 1.5, 0));
      sl.add(box(0.1, 0.6, 0.6, 0x5A3A2E, rx + 0.8, 2.1, 0)); [-0.5, 0.5].forEach(function (lz) { sl.add(box(0.14, 0.6, 0.14, 0x5A3A2E, rx - 0.5, 0.3, lz * 0.5)); sl.add(box(0.14, 0.6, 0.14, 0x5A3A2E, rx + 0.5, 0.3, lz * 0.5)); });
      if (i === 1) sl.add(box(0.22, 0.22, 0.22, 0xFF3344, rx + 1.25, 1.45, 0, true));
    });
    sl.scale.setScalar(1.3); scene.add(sl); sleigh = sl;
  }
  function updateLife(dt, tt) {
    life.forEach(function (L) {
      var P = L.P;
      if (L.kind === 'walk') {
        if (L.stop > 0) { P.legL.rotation.x = P.legR.rotation.x = 0; P.armR.rotation.z = 0; P.armR.rotation.x = -1.4; P.armL.rotation.x = -1.4; return; }
        L.ang += L.spd * L.dir * dt / L.r;
        var x = Math.cos(L.ang) * L.r, z = Math.sin(L.ang) * L.r;
        P.g.position.set(x, Math.abs(Math.sin(tt * 9 + L.ph)) * 0.1, z);
        P.g.rotation.y = Math.atan2(-Math.sin(L.ang) * L.dir, Math.cos(L.ang) * L.dir);
        var sw = Math.sin(tt * 9 + L.ph) * 0.6; P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.armL.rotation.x = -sw * 0.7;
        if (L.wave) { P.armL.rotation.x = 0; P.armR.rotation.x = 0; P.armR.rotation.z = 2.5 + Math.sin(tt * 7) * 0.35; } else P.armR.rotation.x = sw * 0.7;
        if (L.holding) P.armL.rotation.x = -1.1;
      } else if (L.kind === 'sit') {
        P.armL.rotation.x = L.holding ? -1.1 : -0.5 + Math.sin(tt * 1.3 + L.ph) * 0.12; P.armR.rotation.x = -0.5 - Math.sin(tt * 1.7 + L.ph) * 0.12;
        P.g.children[0] && (P.g.rotation.z = Math.sin(tt * 0.9 + L.ph) * 0.025);
      } else {
        P.armR.rotation.x = -0.7 + Math.sin(tt * 2 + L.ph) * 0.25;
      }
    });
    cats.forEach(function (c) {
      c.tm -= dt; if (c.tm < 0) { c.tm = 1.5 + Math.random() * 3; c.rt = 9.6 + Math.random() * 2.8; if (Math.random() < 0.35) c.dir *= -1; c.spd = 3 + Math.random() * 3.5; }
      c.r += (c.rt - c.r) * Math.min(1, dt * 1.5); c.ang += c.spd * c.dir * dt / c.r;
      var x = Math.cos(c.ang) * c.r, z = Math.sin(c.ang) * c.r, g = c.C.g;
      g.position.set(x, Math.abs(Math.sin(tt * 14 + c.ang)) * 0.22, z);
      g.rotation.y = Math.atan2(-Math.sin(c.ang) * c.dir, Math.cos(c.ang) * c.dir);
      var sw = Math.sin(tt * 14 + c.ang) * 0.8; c.C.legs[0].rotation.x = sw; c.C.legs[1].rotation.x = -sw; c.C.legs[2].rotation.x = -sw; c.C.legs[3].rotation.x = sw;
      c.C.tail.rotation.x = -0.7 + Math.sin(tt * 6 + c.ang) * 0.3;
    });
    santaUpdate(dt, tt);
    if (sleigh) { var a = tt * 0.18; sleigh.position.set(Math.cos(a) * 58, 32 + Math.sin(tt * 1.3) * 1.5, Math.sin(a) * 58); sleigh.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) - Math.PI / 2; }
  }

  // ---------- 작은 지도 (위가 학원 쪽 · 내 위치 · 보는 방향 · 산타) ----------
  var mapCv, mapCx, mapBase, MK = 2.25;
  function mxy(x, z) { return [120 + x * MK, 120 + z * MK]; }
  function hexOf(c) { return typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c; }
  function pxTree(g, cx, cy, u) {
    // 8비트 크리스마스트리 (u = 한 칸 크기)
    var rows = [[0, 1], [-1, 3], [-1, 3], [-2, 5], [-2, 5], [-3, 7], [-3, 7], [-4, 9]];
    rows.forEach(function (r, i) { g.fillStyle = i % 2 ? '#24683F' : '#2E7D4F'; g.fillRect(cx + r[0] * u - u / 2, cy + (i - 4) * u, r[1] * u, u); if (i % 2 === 0 && i) { g.fillStyle = '#F7F3F7'; g.fillRect(cx + r[0] * u - u / 2, cy + (i - 4) * u, r[1] * u, u * 0.35); } });
    g.fillStyle = '#6B3E2E'; g.fillRect(cx - u / 2, cy + 4 * u, u, u);
    g.fillStyle = '#FFD23F'; g.fillRect(cx - u / 2, cy - 5.2 * u, u, u); g.fillRect(cx - u * 1.1, cy - 4.8 * u, u * 2.2, u * 0.4);
  }
  function pxHouse(g, cx, cy, h, body, roof, tall) {
    if (tall) {
      g.fillStyle = body; g.fillRect(cx - h * 0.7, cy - h * 1.15, h * 1.4, h * 2.1); g.fillStyle = '#FFE2A8';
      for (var yy = 0; yy < 4; yy++) for (var xx = 0; xx < 3; xx++) if ((xx + yy) % 2 === 0) g.fillRect(cx - h * 0.5 + xx * h * 0.38, cy - h * 0.95 + yy * h * 0.45, h * 0.2, h * 0.22);
      g.fillStyle = '#F7F3F7'; g.fillRect(cx - h * 0.75, cy - h * 1.22, h * 1.5, h * 0.18);
      g.strokeStyle = 'rgba(90,50,80,.7)'; g.lineWidth = 2; g.strokeRect(cx - h * 0.7, cy - h * 1.15, h * 1.4, h * 2.1); return;
    }
    g.fillStyle = body; g.fillRect(cx - h * 0.8, cy - h * 0.2, h * 1.6, h * 1.1);
    for (var k = 0; k < 4; k++) { g.fillStyle = roof; g.fillRect(cx - h * (0.95 - k * 0.24), cy - h * (0.2 + k * 0.24), h * (1.9 - k * 0.48), h * 0.24); }
    g.fillStyle = '#F7F3F7'; for (var k2 = 0; k2 < 4; k2++) g.fillRect(cx - h * (0.95 - k2 * 0.24), cy - h * (0.2 + k2 * 0.24), h * 0.2, h * 0.12);
    g.fillStyle = '#FFE2A8'; g.fillRect(cx - h * 0.45, cy + h * 0.15, h * 0.3, h * 0.3); g.fillRect(cx + h * 0.15, cy + h * 0.15, h * 0.3, h * 0.3);
    g.strokeStyle = 'rgba(90,50,80,.6)'; g.lineWidth = 2; g.strokeRect(cx - h * 0.8, cy - h * 0.2, h * 1.6, h * 1.1);
  }
  function drawMapBase() {
    mapBase = document.createElement('canvas'); mapBase.width = mapBase.height = 240; var g = mapBase.getContext('2d');
    var bg = g.createRadialGradient(120, 120, 20, 120, 120, 170); bg.addColorStop(0, '#FFF7FB'); bg.addColorStop(1, '#E9D9EC'); g.fillStyle = bg; g.fillRect(0, 0, 240, 240);
    // 눈 쌓인 바닥 무늬
    var rr = rnd(77); g.fillStyle = 'rgba(205,180,210,.35)'; for (var i = 0; i < 60; i++) g.fillRect(Math.floor(rr() * 60) * 4, Math.floor(rr() * 60) * 4, 4, 4);
    // 바깥 전나무
    g.fillStyle = 'rgba(46,125,79,.55)'; for (var j = 0; j < 22; j++) { var an = j / 22 * 6.283 + rr() * 0.2, rd = 92 + rr() * 22; var px2 = 120 + Math.cos(an) * rd, py2 = 120 + Math.sin(an) * rd; g.fillRect(px2 - 3, py2 - 6, 6, 4); g.fillRect(px2 - 5, py2 - 2, 10, 5); }
    g.fillStyle = '#EAD2DE'; [[0, 30, 4, 34], [30, 0, 34, 4], [-30, 0, 34, 4], [0, -30, 4, 34]].forEach(function (q2) { var a = mxy(q2[0] - q2[2] / 2, q2[1] - q2[3] / 2); g.fillRect(a[0], a[1], q2[2] * MK, q2[3] * MK); });
    var c0 = mxy(0, 0); g.fillStyle = '#F5D6E2'; g.beginPath(); g.arc(c0[0], c0[1], 13.5 * MK, 0, 7); g.fill();
    g.strokeStyle = '#E8A9C2'; g.lineWidth = 3; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
    mapMarks.forEach(function (m) {
      var a = mxy(m.x, m.z), h = Math.max(6, m.s * MK * 0.42), tall = m.t && m.t !== '학원';
      pxHouse(g, a[0], a[1], h, hexOf(m.c), m.t === '학원' ? '#C0393B' : tall ? '#888' : '#C0393B', tall);
      if (m.t) { g.font = 'bold 14px "Gmarket Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var ty = a[1] + h * (tall ? 1.35 : 1.3); g.lineWidth = 4; g.strokeStyle = '#B54E7A'; g.strokeText(m.t, a[0], ty); g.fillStyle = '#FFFFFF'; g.fillText(m.t, a[0], ty); }
    });
    pxTree(g, c0[0], c0[1] + 2, 3.6);
  }
  var mapSnow = [];
  function drawMap(tt) {
    if (!mapBase) return;
    var g = mapCx; g.drawImage(mapBase, 0, 0);
    // 광장 둘레 반짝이 전구
    var c0 = mxy(0, 0), on = Math.floor(tt * 2) % 2, BC = ['#FF4D5E', '#FFD23F', '#3DDC84', '#5EC8FF', '#FF8AD8'];
    for (var i = 0; i < 24; i++) { if ((i + on) % 2) continue; var an = i / 24 * 6.283; g.fillStyle = BC[i % 5]; g.fillRect(c0[0] + Math.cos(an) * 13.5 * MK - 2, c0[1] + Math.sin(an) * 13.5 * MK - 2, 4, 4); }
    // 나무 전구
    for (var k = 0; k < 6; k++) { if ((k + on) % 2) continue; g.fillStyle = BC[k % 5]; g.fillRect(c0[0] - 10 + (k * 7) % 20, c0[1] - 8 + (k * 5) % 16, 3, 3); }
    // 내리는 눈
    if (!mapSnow.length) for (var s2 = 0; s2 < 26; s2++) mapSnow.push([Math.random() * 240, Math.random() * 240, 8 + Math.random() * 10]);
    g.fillStyle = '#FFFFFF'; mapSnow.forEach(function (f2) { f2[1] = (f2[1] + f2[2] * 0.03) % 240; g.fillRect(Math.round(f2[0] / 3) * 3, Math.round(f2[1] / 3) * 3, 3, 3); });
    // 산타 (빨간 모자)
    if (santaL) { var sp = santaL.P.g.position, a = mxy(sp.x, sp.z); g.fillStyle = '#FFFFFF'; g.fillRect(a[0] - 7, a[1] + 1, 14, 4); g.fillStyle = '#D62B35'; g.fillRect(a[0] - 6, a[1] - 3, 12, 4); g.fillRect(a[0] - 4, a[1] - 7, 8, 4); g.fillRect(a[0] - 1, a[1] - 10, 5, 3); g.fillStyle = '#FFFFFF'; g.fillRect(a[0] + 3, a[1] - 12, 4, 4); }
    // 나 (분홍 하트 + 보는 방향)
    var m = mxy(pos.x, pos.z), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    g.fillStyle = 'rgba(232,119,138,.25)'; g.beginPath(); g.moveTo(m[0], m[1]);
    g.lineTo(m[0] + (fx * 36 - fz * 18), m[1] + (fz * 36 + fx * 18)); g.lineTo(m[0] + (fx * 36 + fz * 18), m[1] + (fz * 36 - fx * 18)); g.closePath(); g.fill();
    var u = 2.4 + (Math.floor(tt * 2.5) % 2) * 0.5, HT = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    g.fillStyle = '#FFFFFF'; HT.forEach(function (row, y) { for (var x = 0; x < 7; x++) if (row[x] === 'X') g.fillRect(m[0] + (x - 3.5) * u - 1.5, m[1] + (y - 3) * u - 1.5, u + 3, u + 3); });
    g.fillStyle = '#E8546E'; HT.forEach(function (row, y) { for (var x = 0; x < 7; x++) if (row[x] === 'X') g.fillRect(m[0] + (x - 3.5) * u, m[1] + (y - 3) * u, u, u); });
    // 범례 띠
    g.fillStyle = 'rgba(255,240,247,.92)'; g.fillRect(0, 216, 240, 24); g.fillStyle = '#E8A9C2'; g.fillRect(0, 216, 240, 2);
    g.font = 'bold 13px "Gmarket Sans", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#E8546E'; g.fillText('♥ 나', 10, 233); g.fillStyle = '#D62B35'; g.fillText('🎅 산타', 62, 233); g.fillStyle = '#2E7D4F'; g.fillText('🎄 소원나무', 136, 233);
  }

  // ---------- 마을 만들기 ----------
  var TIERS = [[3, 5, 7.6, 4.6], [7.5, 4.5, 6.2, 3.4], [11.5, 4, 4.8, 2.2], [15, 3.5, 3.2, 0.9]];
  function treeR(y) { for (var i = TIERS.length - 1; i >= 0; i--) { var t = TIERS[i]; if (y >= t[0] && y < t[0] + t[1]) return t[2] + (t[3] - t[2]) * (y - t[0]) / t[1]; } return 0; }
  function build() {
    T = window.THREE;
    R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    scene = new T.Scene();
    scene.background = canvasTex(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#24306A'); gr.addColorStop(0.5, '#6E5C9E'); gr.addColorStop(1, '#F0B4BE'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.background.magFilter = T.LinearFilter;
    scene.fog = new T.Fog(0xD6A9BD, 55, 150);
    cam = new T.PerspectiveCamera(50, 1, 0.5, 400);
    scene.add(new T.HemisphereLight(0xE6E8FF, 0xA07E96, 0.95)); scene.add(new T.AmbientLight(0xFFE0EA, 0.1));
    var moonL = new T.DirectionalLight(0xC9D0FF, 0.45); moonL.position.set(-40, 60, -30); scene.add(moonL);

    // 땅 · 광장 · 길
    var ground = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshLambertMaterial({ color: 0xE9E2EE })); ground.rotation.x = -Math.PI / 2; ground.name = 'ground'; scene.add(ground);
    var plaza = new T.Mesh(new T.CylinderGeometry(12.5, 12.5, 0.12, 28), new T.MeshLambertMaterial({ color: 0xCDB6B8 })); plaza.position.y = 0.06; scene.add(plaza);
    var ring = new T.Mesh(new T.CylinderGeometry(13.1, 13.1, 0.1, 28), new T.MeshLambertMaterial({ color: 0xB39A9F })); ring.position.y = 0.05; scene.add(ring);
    [[0, 30, 4, 34], [30, 0, 34, 4], [-30, 0, 34, 4], [0, -30, 4, 34]].forEach(function (p) { var m = box(p[2], 0.1, p[3], 0xD3C2C6, p[0], 0.05, p[1]); scene.add(m); });
    // 쌓인 눈 더미 (울퉁불퉁)
    var rr = rnd(7), lumps = [];
    for (var i = 0; i < 140; i++) { var a = rr() * Math.PI * 2, d = 15 + rr() * 60, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 3 || Math.abs(z) < 3) continue; lumps.push([x, 0.25, z, rr() < 0.5 ? 0xF4EEF4 : 0xEDE5EE, 1 + rr() * 2.5, 0.5 + rr() * 0.6, 1 + rr() * 2.5]); }
    scene.add(voxels(lumps, 1));

    // 소원나무 (블록 껍데기만)
    var rt = rnd(3), leaves = [], bA = [], bB = [], GREENS = [0x2E6B4F, 0x25583F, 0x3A7D58, 0x1F4A36, 0x2A6347];
    for (var y = 3; y < 19; y++) {
      var r = treeR(y + 0.01); if (!r) continue;
      var rn = treeR(y + 1.01), R0 = Math.ceil(r);
      for (var xi = -R0; xi <= R0; xi++) for (var zi = -R0; zi <= R0; zi++) {
        var dd = Math.hypot(xi, zi); if (dd > r || dd < r - 1.7) continue;
        // 눈은 층마다 맨 아래 넓은 처마 바깥쪽에만 (나머지는 초록)
        var shelf = TIERS.some(function (tt) { return Math.floor(tt[0]) === y; }) && dd > r - 1.1;
        var top = dd > rn - 0.2;
        var col = (shelf && rt() < 0.85) || (y >= 17 && rt() < 0.5) ? (rt() < 0.5 ? 0xF7F3F7 : 0xECE6EE) : GREENS[Math.floor(rt() * GREENS.length)];
        leaves.push([xi, y + 0.5, zi, col]);
        if (!top && rt() < 0.1) (rt() < 0.5 ? bA : bB).push([xi * (dd + 0.45) / dd, y + 0.5, zi * (dd + 0.45) / dd, [0xFF5A5A, 0xFFD23F, 0x7FD6FF, 0xFF9AD5, 0xFFFFFF][Math.floor(rt() * 5)]]);
      }
      if (r < 1.7) for (var x2 = -1; x2 <= 1; x2++) for (var z2 = -1; z2 <= 1; z2++) if (Math.hypot(x2, z2) <= r) leaves.push([x2, y + 0.5, z2, y > 16 ? 0xF7F3F7 : GREENS[0]]);
    }
    var trunk = []; for (var ty = 0; ty < 3; ty++) for (var tx = -1; tx <= 1; tx++) for (var tz = -1; tz <= 1; tz++) if (Math.abs(tx) + Math.abs(tz) < 2) trunk.push([tx, ty + 0.5, tz, ty === 0 ? 0x4A2E24 : 0x5E3B2C]);
    var treeMesh = voxels(leaves, 1); scene.add(treeMesh); treeHit.push(treeMesh);
    var trunkMesh = voxels(trunk, 1); scene.add(trunkMesh); treeHit.push(trunkMesh);
    bulbsA = voxels(bA, 0.38, true); bulbsB = voxels(bB, 0.38, true); scene.add(bulbsA); scene.add(bulbsB); blinkA.push(bulbsA); blinkB.push(bulbsB);
    // 꼭대기 별
    var star = [[0, 0], [0, 1], [0, 2], [-1, 1], [1, 1], [-2, 1], [2, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]].map(function (p) { return [p[0] * 0.5, 19.6 + p[1] * 0.5, 0, 0xFFD23F]; });
    scene.add(voxels(star, 0.5, true));
    var back = star.map(function (v) { return [v[0], v[1], -0.01, v[3]]; }); var bs = voxels(back, 0.5, true); bs.rotation.y = Math.PI / 2; scene.add(bs);
    starGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,214,110'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    starGlow.position.set(0, 20, 0); starGlow.scale.set(9, 9, 1); scene.add(starGlow);
    var tl = new T.PointLight(0xFFC98A, 0.9, 26); tl.position.set(0, 9, 6); scene.add(tl);
    obstacles.push({ x: 0, z: 0, r: 8.1 });

    // 소원 쪽지 자리 (나무 겉, 여러 높이 · 각도)
    SLOTS = [];
    var ga = 2.399963, n = 0;
    [[4.3, 9], [6.0, 8], [8.4, 8], [10.2, 6], [12.6, 6], [14.2, 4], [16.2, 3]].forEach(function (row) {
      for (var k = 0; k < row[1]; k++) { var ang = (n++) * ga, rr2 = treeR(row[0]) + 0.35; SLOTS.push({ a: ang, y: row[0] - 0.6, r: rr2 }); }
    });
    tagGroup = new T.Group(); scene.add(tagGroup);

    // 집 (광장 둘레, 가운데를 봄) · 큰 집은 학원
    // [각도, 거리, 너비, 높이, 깊이, 벽색, 지붕색, 간판(1 = 학원 / 로고 파일 이름)]
    // [각도, 거리, 너비, 높이, 깊이, 벽색, 지붕색, 간판(1 = 학원)]
    var HOUSES = [[270, 30, 12, 8, 9, 0xFFF1DC, 0xC0393B, 1], [50, 32, 7, 5.5, 6.5, 0xFFC2C8, 0x2E7D5B], [95, 46, 6.5, 5, 6, 0xC9E3FF, 0xC0393B], [235, 46, 6.5, 5, 6, 0xFFE2A0, 0x2E5E9E]];
    HOUSES.forEach(function (H) {
      var ang = H[0] * Math.PI / 180, x = Math.cos(ang) * H[1], z = Math.sin(ang) * H[1], w = H[2], h = H[3], d = H[4];
      var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z);
      g.add(box(w, h, d, H[5], 0, h / 2, 0));
      g.add(box(w + 0.4, 0.5, d + 0.4, 0x8A6E6B, 0, 0.25, 0));
      var pitch2 = 0.62, half = d / 2 + 0.5, len = half / Math.cos(pitch2);
      [-1, 1].forEach(function (s) {
        var rf = box(w + 0.8, 0.45, len, H[6], 0, h + Math.sin(pitch2) * len / 2, s * half / 2); rf.rotation.x = s * pitch2; g.add(rf);
        var sn = box(w + 0.9, 0.3, len * 0.95, 0xF7F3F7, 0, h + Math.sin(pitch2) * len / 2 + 0.33, s * half / 2 * 0.98); sn.rotation.x = s * pitch2; g.add(sn);
      });
      var shp = new T.Shape(); shp.moveTo(-half, 0); shp.lineTo(half, 0); shp.lineTo(0, Math.tan(pitch2) * half); shp.lineTo(-half, 0);
      var gab = new T.Mesh(new T.ExtrudeGeometry(shp, { depth: w, bevelEnabled: false }), new T.MeshLambertMaterial({ color: H[5] }));
      gab.rotation.y = Math.PI / 2; gab.position.set(-w / 2, h, 0); g.add(gab); // 박공 (지붕 안쪽 메움)
      g.add(box(0.9, 2, 0.9, 0x6B4A48, w * 0.28, h + 1.6, -d * 0.15));
      g.add(box(1, 0.35, 1, 0xF7F3F7, w * 0.28, h + 2.7, -d * 0.15));
      // 앞 창문 (불빛) · 문
      var win = 0xFFD38A, fz = d / 2 + 0.03;
      [-1, 1].forEach(function (s) { g.add(box(1.3, 1.3, 0.1, win, s * w * 0.28, h * 0.42, fz, true)); g.add(box(1.5, 0.2, 0.15, 0xF7F3F7, s * w * 0.28, h * 0.42 - 0.8, fz + 0.05)); });
      // 문 화환
      var wr = new T.Mesh(new T.TorusGeometry(0.42, 0.14, 6, 14), new T.MeshLambertMaterial({ color: 0x2E8B57 })); wr.position.set(0, 1.75, fz + 0.14); g.add(wr);
      g.add(box(0.36, 0.24, 0.1, 0xE8303F, 0, 2.17, fz + 0.2)); g.add(box(0.12, 0.12, 0.1, 0xE8303F, -0.2, 1.4, fz + 0.2)); g.add(box(0.12, 0.12, 0.1, 0xFFD23F, 0.22, 1.5, fz + 0.2));
      // 지붕 처마 · 박공 따라 전구
      var hA = [], hB = [], tn = Math.tan(pitch2);
      [-1, 1].forEach(function (sz) { bulbLine([-w / 2 - 0.4, h - 0.12, sz * (half + 0.05)], [w / 2 + 0.4, h - 0.12, sz * (half + 0.05)], 0.25, 0.55, hA, hB); });
      [-1, 1].forEach(function (sx) { bulbLine([sx * (w / 2 + 0.45), h + 0.15, -half], [sx * (w / 2 + 0.45), h + 0.15 + tn * half, 0], 0, 0.55, hA, hB, 1); bulbLine([sx * (w / 2 + 0.45), h + 0.15 + tn * half, 0], [sx * (w / 2 + 0.45), h + 0.15, half], 0, 0.55, hA, hB); });
      addBulbs(g, hA, hB, 0.26);
      if (H[7] === 1) {
        var sign = new T.Mesh(new T.PlaneGeometry(7, 1.6), new T.MeshBasicMaterial({ map: canvasTex(448, 104, function (c2, W2, H2) {
          c2.fillStyle = '#1D4948'; c2.fillRect(0, 0, W2, H2); c2.strokeStyle = '#FBF8F3'; c2.lineWidth = 6; c2.strokeRect(8, 8, W2 - 16, H2 - 16);
          c2.fillStyle = '#FBF8F3'; c2.font = 'bold 44px "Gmarket Sans", sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('이송희보컬레슨 ♪', W2 / 2, H2 / 2 + 2);
        }) }));
        sign.position.set(0, h + 0.2 - 1.0, fz + 0.1); sign.material.map.minFilter = T.LinearFilter; g.add(sign);
        var wl = new T.PointLight(0xFFC27A, 0.8, 16); wl.position.set(0, 3, fz + 3); g.add(wl);
      }
      scene.add(g);
      obstacles.push({ x: x, z: z, r: Math.max(w, d) * 0.62 + 0.6 });
      mapMarks.push({ x: x, z: z, s: Math.max(w, d), c: H[5], t: H[7] === 1 ? '학원' : '' });
    });

    // 기획사 사옥 (실제 건물 특징을 단순하게 살린 8비트 블록 건물)
    buildCompanies();

    // 가로등 4개
    var lampTex = glowTex('255,200,120');
    [45, 135, 225, 315].forEach(function (deg) {
      var a2 = deg * Math.PI / 180, x = Math.cos(a2) * 13.8, z = Math.sin(a2) * 13.8;
      scene.add(box(0.35, 4.4, 0.35, 0x3E2C2E, x, 2.2, z));
      scene.add(box(0.9, 0.9, 0.9, 0xFFD08A, x, 4.7, z, true));
      scene.add(box(1.2, 0.25, 1.2, 0xF7F3F7, x, 5.25, z));
      var gl = new T.Sprite(new T.SpriteMaterial({ map: lampTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl.position.set(x, 4.7, z); gl.scale.set(5, 5, 1); scene.add(gl);
      var pl = new T.PointLight(0xFFC27A, 0.75, 15); pl.position.set(x, 4.2, z); scene.add(pl);
      obstacles.push({ x: x, z: z, r: 0.7 });
    });
    // 별에서 광장 둘레로 내려오는 전구 줄 + 광장 둘레 전구 + 사탕 기둥
    var gA = [], gB = [], anchors = [];
    [0, 45, 135, 180, 225, 270, 315].forEach(function (deg) {
      var a4 = deg * Math.PI / 180, x = Math.cos(a4) * 13.8, z = Math.sin(a4) * 13.8, top = deg % 90 ? 4.6 : 4.2;
      if (deg % 90 === 0) { for (var k = 0; k < 8; k++) scene.add(box(0.42, 0.5, 0.42, k % 2 ? 0xFFFFFF : 0xE8303F, x, 0.25 + k * 0.5, z)); scene.add(box(0.7, 0.4, 0.7, 0xFFD23F, x, 4.2, z, true)); obstacles.push({ x: x, z: z, r: 0.6 }); }
      anchors.push([x, top, z]);
      bulbLine([0, 19.2, 0], [x, top, z], 1.2, 0.75, gA, gB);
    });
    var ring2 = anchors.slice().sort(function (a, b) { return Math.atan2(a[2], a[0]) - Math.atan2(b[2], b[0]); });
    ring2.forEach(function (a, i) { var b = ring2[(i + 1) % ring2.length]; bulbLine(a, b, 1.1, 0.7, gA, gB, i); });
    addBulbs(scene, gA, gB, 0.3);
    // 나무 밑 선물 상자
    var rg = rnd(21);
    for (var gi = 0; gi < 11; gi++) {
      var ga2 = gi / 11 * Math.PI * 2 + 0.3, gr2 = 7.4 + rg() * 0.8, gs = 0.8 + rg() * 0.7, gx = Math.cos(ga2) * gr2, gz = Math.sin(ga2) * gr2;
      var gc = [0xE8303F, 0x2E8B57, 0x5E7CE2, 0xFFD23F, 0xFF8AD8, 0xFFFFFF][gi % 6], rc = gc === 0xFFD23F || gc === 0xFFFFFF ? 0xE8303F : 0xFFD23F;
      var gg = new T.Group(); gg.position.set(gx, gs / 2, gz); gg.rotation.y = rg() * 3;
      gg.add(box(gs, gs, gs, gc)); gg.add(box(gs + 0.04, gs + 0.04, gs * 0.18, rc)); gg.add(box(gs * 0.18, gs + 0.04, gs + 0.04, rc)); gg.add(box(gs * 0.5, gs * 0.2, gs * 0.2, rc, 0, gs / 2 + 0.1, 0));
      scene.add(gg);
    }
    // 눈사람 2개
    [[-24.6, 6.6], [24.6, 6.6]].forEach(function (sm) {
      var g3 = new T.Group(); g3.position.set(sm[0], 0, sm[1]); g3.rotation.y = Math.atan2(-sm[0], 26 - sm[1]);
      var wm = new T.MeshLambertMaterial({ color: 0xFFFFFF, flatShading: true });
      [[1.3, 1.2], [0.95, 3.0], [0.7, 4.4]].forEach(function (b2) { var sp = new T.Mesh(new T.IcosahedronGeometry(b2[0], 1), wm); sp.position.y = b2[1]; g3.add(sp); });
      g3.add(box(0.16, 0.16, 0.1, 0x222222, -0.24, 4.55, 0.62)); g3.add(box(0.16, 0.16, 0.1, 0x222222, 0.24, 4.55, 0.62));
      var nose = new T.Mesh(new T.ConeGeometry(0.13, 0.6, 5), new T.MeshLambertMaterial({ color: 0xFF8A2A })); nose.rotation.x = Math.PI / 2; nose.position.set(0, 4.35, 0.85); g3.add(nose);
      g3.add(box(1.5, 0.28, 1.5, 0xE8303F, 0, 3.75, 0)); g3.add(box(0.3, 0.8, 0.12, 0xE8303F, 0.45, 3.35, 0.72));
      var hat = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.7, 8), new T.MeshLambertMaterial({ color: 0x2A1C1E })); hat.position.y = 5.3; g3.add(hat);
      g3.add(new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.1, 10), hat.material)); g3.children[g3.children.length - 1].position.y = 4.98;
      [-1, 1].forEach(function (s2) { var arm = box(1.4, 0.12, 0.12, 0x5A3A2E, s2 * 1.4, 3.2, 0); arm.rotation.z = s2 * 0.5; g3.add(arm); });
      scene.add(g3); obstacles.push({ x: sm[0], z: sm[1], r: 1.6 });
    });
    // 벤치 2개
    [[-7, 15], [7, 15], [-15.6, -5.7], [15.6, -5.7]].forEach(function (b) {
      var g2 = new T.Group(); g2.position.set(b[0], 0, b[1]); g2.rotation.y = Math.atan2(-b[0], -b[1]);
      g2.add(box(3, 0.25, 0.9, 0x7A4E3A, 0, 0.75, 0)); g2.add(box(3, 0.8, 0.2, 0x7A4E3A, 0, 1.25, -0.4)); g2.add(box(3.1, 0.15, 0.95, 0xF7F3F7, 0, 0.92, 0));
      g2.add(box(0.2, 0.75, 0.8, 0x3E2C2E, -1.3, 0.37, 0)); g2.add(box(0.2, 0.75, 0.8, 0x3E2C2E, 1.3, 0.37, 0)); scene.add(g2);
      obstacles.push({ x: b[0], z: b[1], r: 1.6 });
    });
    // 바깥 전나무 (블록 3단 + 눈)
    var rp = rnd(11), pines = [], pA = [], pB = [];
    for (var p = 0; p < 46; p++) {
      var a3 = rp() * Math.PI * 2, d3 = 40 + rp() * 40, px = Math.cos(a3) * d3, pz = Math.sin(a3) * d3, s3 = 0.8 + rp() * 0.7;
      if (Math.abs(px) < 4 && pz > 0) continue;
      pines.push([px, 1 * s3, pz, 0x4A2E24, 0.8 * s3, 2 * s3, 0.8 * s3]);
      [[3.6, 2], [2.7, 3.6], [1.7, 5]].forEach(function (L, j) {
        pines.push([px, L[1] * s3 + 0.6 * s3, pz, j % 2 ? 0x2E6B4F : 0x25583F, L[0] * s3, 1.4 * s3, L[0] * s3]);
        pines.push([px, L[1] * s3 + 1.35 * s3, pz, 0xF7F3F7, L[0] * s3 * 0.8, 0.25 * s3, L[0] * s3 * 0.8]);
        var hw = L[0] * s3 / 2 + 0.1, by = L[1] * s3 + 0.2 * s3;
        [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (c4, ci) { ((ci + j + p) % 2 ? pB : pA).push([px + c4[0] * hw, by, pz + c4[1] * hw, BULB[(ci + p) % BULB.length]]); });
      });
      obstacles.push({ x: px, z: pz, r: 2 * s3 });
    }
    scene.add(voxels(pines, 1)); addBulbs(scene, pA, pB, 0.3);
    // 별 · 달
    var sv = [], rs = rnd(5);
    for (var k2 = 0; k2 < 260; k2++) { var th = rs() * Math.PI * 2, ph = 0.12 + rs() * 1.2; sv.push(Math.cos(th) * Math.cos(ph) * 180, Math.sin(ph) * 180, Math.sin(th) * Math.cos(ph) * 180); }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sv, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xFFF6E0, size: 2, sizeAttenuation: false, fog: false })));
    var moon = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(32, 32, function (g) { g.fillStyle = '#FFF4D6'; for (var yy = 0; yy < 32; yy++) for (var xx = 0; xx < 32; xx++) { var dx = xx - 15.5, dy = yy - 15.5; if (dx * dx + dy * dy < 150 && (dx - 6) * (dx - 6) + (dy + 4) * (dy + 4) > 110) g.fillRect(xx, yy, 1, 1); } }), fog: false, transparent: true }));
    moon.position.set(-70, 90, -150); moon.scale.set(22, 22, 1); scene.add(moon);
    // 내리는 눈
    var sn2 = [], rq = rnd(9); for (var k3 = 0; k3 < 1400; k3++) sn2.push((rq() - 0.5) * 120, rq() * 45, (rq() - 0.5) * 120);
    var sgeo = new T.BufferGeometry(); sgeo.setAttribute('position', new T.Float32BufferAttribute(sn2, 3));
    snow = new T.Points(sgeo, new T.PointsMaterial({ color: 0xFFFFFF, size: 0.28, transparent: true, opacity: 0.9 })); scene.add(snow);

    // 캐릭터 (블록 여학생: 긴 머리 · 리본 · 분홍 귀마개 · 목도리 · 코트 + 치마)
    me = new T.Group();
    function limb(w, h, d, col, x, y) { var pv = new T.Group(); pv.position.set(x, y, 0); var m = box(w, h, d, col, 0, -h / 2, 0); pv.add(m); me.add(pv); return pv; }
    legL = limb(0.3, 0.78, 0.32, 0xFBF0F4, -0.19, 0.8); legR = limb(0.3, 0.78, 0.32, 0xFBF0F4, 0.19, 0.8);
    legL.add(box(0.36, 0.26, 0.42, 0x8A4E5E, 0, -0.68, 0.03)); legR.add(box(0.36, 0.26, 0.42, 0x8A4E5E, 0, -0.68, 0.03));
    me.add(box(1.08, 0.38, 0.74, 0xC9566E, 0, 0.92, 0));
    [-0.36, 0, 0.36].forEach(function (sx) { me.add(box(0.1, 0.36, 0.76, 0xA9445A, sx, 0.92, 0)); });
    me.add(box(0.95, 0.66, 0.62, 0xFFF1F4, 0, 1.42, 0)); me.add(box(0.12, 0.12, 0.05, 0xE8546E, 0, 1.45, 0.32)); me.add(box(0.12, 0.12, 0.05, 0xE8546E, 0, 1.22, 0.32));
    armL = limb(0.26, 0.85, 0.3, 0xFFF1F4, -0.6, 1.72); armR = limb(0.26, 0.85, 0.3, 0xFFF1F4, 0.6, 1.72);
    armL.add(box(0.27, 0.16, 0.31, 0xF3D2B5, 0, -0.85, 0)); armR.add(box(0.27, 0.16, 0.31, 0xF3D2B5, 0, -0.85, 0));
    me.add(box(1.0, 0.26, 0.68, 0xE8546E, 0, 1.8, 0)); me.add(box(0.26, 0.5, 0.12, 0xE8546E, 0.25, 1.52, 0.36));
    me.add(box(0.82, 0.8, 0.8, 0xF3D2B5, 0, 2.3, 0));
    // 긴 머리 · 앞머리 · 옆머리
    me.add(box(0.9, 0.34, 0.9, 0x5A3A2E, 0, 2.68, 0)); me.add(box(0.94, 1.3, 0.32, 0x5A3A2E, 0, 2.05, -0.34));
    me.add(box(0.84, 0.2, 0.1, 0x5A3A2E, 0, 2.6, 0.41)); me.add(box(0.2, 0.2, 0.1, 0x5A3A2E, -0.32, 2.47, 0.41));
    me.add(box(0.18, 1.0, 0.5, 0x5A3A2E, -0.47, 2.0, -0.05)); me.add(box(0.18, 1.0, 0.5, 0x5A3A2E, 0.47, 2.0, -0.05));
    // 분홍 귀마개 · 머리 리본
    me.add(box(0.2, 0.4, 0.4, 0xFF9EC1, -0.58, 2.3, 0)); me.add(box(0.2, 0.4, 0.4, 0xFF9EC1, 0.58, 2.3, 0)); me.add(box(1.2, 0.12, 0.12, 0xFF9EC1, 0, 2.88, 0));
    me.add(box(0.22, 0.24, 0.12, 0xE8546E, -0.4, 2.86, -0.2)); me.add(box(0.22, 0.24, 0.12, 0xE8546E, -0.12, 2.86, -0.2)); me.add(box(0.12, 0.14, 0.14, 0xC2385A, -0.26, 2.86, -0.2));
    // 얼굴
    me.add(box(0.13, 0.18, 0.05, 0x2A1C1E, -0.18, 2.3, 0.41)); me.add(box(0.13, 0.18, 0.05, 0x2A1C1E, 0.18, 2.3, 0.41));
    me.add(box(0.05, 0.05, 0.04, 0xFFFFFF, -0.15, 2.35, 0.44)); me.add(box(0.05, 0.05, 0.04, 0xFFFFFF, 0.21, 2.35, 0.44));
    me.add(box(0.16, 0.08, 0.05, 0xF29AAE, -0.3, 2.12, 0.41)); me.add(box(0.16, 0.08, 0.05, 0xF29AAE, 0.3, 2.12, 0.41)); me.add(box(0.12, 0.05, 0.05, 0xC2385A, 0, 2.05, 0.41));
    var sh = new T.Mesh(new T.CircleGeometry(0.75, 12), new T.MeshBasicMaterial({ color: 0x2A1C2E, transparent: true, opacity: 0.28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; me.add(sh);
    me.scale.set(1.15, 1.15, 1.15); scene.add(me);
    buildLife();
    mapCv = q('.w3__map'); mapCx = mapCv.getContext('2d'); drawMapBase();
    built = true;
  }

  // ---------- 쪽지 (소원) ----------
  var SLOTS = [], tagTex = {};
  function tagTexture(kind) {
    if (tagTex[kind]) return tagTex[kind];
    var C = { 0: ['#C9787A', '#E8778A'], 1: ['#3F7C77', '#1D4948'], 2: ['#D8A84A', '#B8862B'], mine: ['#FFD23F', '#E8546E'] }[kind];
    return (tagTex[kind] = canvasTex(12, 15, function (g) {
      g.fillStyle = kind === 'mine' ? '#FFF1A8' : '#FFF4DC'; g.fillRect(0, 0, 12, 15);
      g.fillStyle = C[0]; g.fillRect(0, 0, 12, 1); g.fillRect(0, 14, 12, 1); g.fillRect(0, 0, 1, 15); g.fillRect(11, 0, 1, 15);
      g.fillStyle = C[1]; [[3, 5], [4, 5], [7, 5], [8, 5], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [4, 8], [5, 8], [6, 8], [7, 8], [5, 9], [6, 9]].forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); });
    }));
  }
  function drawTags() {
    tagMeshes.forEach(function (m) { tagGroup.remove(m); }); tagMeshes = [];
    var ws = all();
    // 내가 지금 서 있는 쪽에서 가까운 자리부터 새 소원 (방금 쓴 소원이 눈앞에 걸리게)
    var order = SLOTS.map(function (s, i) { return i; }).sort(function (a, b) {
      var sa = SLOTS[a], sb = SLOTS[b];
      return Math.hypot(Math.cos(sa.a) * sa.r - pos.x, Math.sin(sa.a) * sa.r - pos.z) + sa.y * 0.15 - (Math.hypot(Math.cos(sb.a) * sb.r - pos.x, Math.sin(sb.a) * sb.r - pos.z) + sb.y * 0.15);
    });
    ws.slice(0, SLOTS.length).forEach(function (w, i) {
      var s = SLOTS[order[i]], x = Math.cos(s.a) * s.r, z = Math.sin(s.a) * s.r;
      var g = new T.Group(); g.position.set(x, s.y, z); g.lookAt(x * 2, s.y, z * 2);
      var card = new T.Mesh(new T.PlaneGeometry(0.9, 1.12), new T.MeshBasicMaterial({ map: tagTexture(w.mine ? 'mine' : String(i % 3)), side: T.DoubleSide }));
      card.position.y = -0.56; card.userData.id = w.id; g.add(card);
      g.add(box(0.04, 0.55, 0.04, 0xF1DFB8, 0, 0.27, 0, true));
      g.userData.sway = i * 0.7; g.userData.id = w.id;
      if (w.mine) { var gl2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,226,120'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl2.position.y = -0.56; gl2.scale.set(2.4, 2.4, 1); g.add(gl2); }
      tagGroup.add(g); tagMeshes.push(g);
    });
  }
  function tagById(id) { for (var i = 0; i < tagMeshes.length; i++) if (tagMeshes[i].userData.id === id) return tagMeshes[i]; return null; }
  function burst(at) {
    for (var i = 0; i < 18; i++) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(i % 2 ? '255,214,110' : '255,150,180'), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      sp.position.copy(at); sp.scale.set(0.6, 0.6, 1); scene.add(sp);
      var a = Math.random() * Math.PI * 2, b = Math.random() * 1.2;
      sparks.push({ s: sp, v: new T.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) + 0.4, Math.sin(a) * Math.cos(b)).multiplyScalar(3 + Math.random() * 3), life: 1 });
    }
  }

  // ---------- 목록 · 말풍선 ----------
  function drawList() {
    var ws = all();
    lb.querySelector('b').textContent = ws.length; q('.w3__sh i').textContent = ws.length + '개';
    list.innerHTML = sideList.innerHTML = ws.map(function (w, i) {
      return '<li data-id="' + w.id + '"><span class="w3__ic w3__ic--' + (i % 3) + '">♥</span><div><p class="w3__who">익명' + (w.mine ? ' <em>내 소원</em>' : '') + ' · ' + ago(w.at) + '</p><p class="w3__txt">' + esc(w.text) + '</p></div>' +
        (w.mine ? '<button type="button" class="w3__del" aria-label="내 소원 지우기">지우기</button>' : '') +
        '<button type="button" class="w3__like' + (w.liked ? ' is-on' : '') + '" aria-label="응원하기">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button></li>';
    }).join('') || '<li class="w3__empty">아직 걸린 소원이 없어요. 첫 소원을 걸어 주세요 ♡</li>';
    var inf = D.info();
    q('.w3__demo').textContent = inf.can_write ? '내 소원은 노란 쪽지로 걸려요 · 하루 3개까지 · 12월 25일까지' : (inf.open ? '✏️ 소원 쓰기 · ♡ 응원은 학원생이 카카오로 로그인하면 할 수 있어요' : '소원나무는 크리스마스까지만 열려 있었어요 ♡');
  }
  function find(id) { return D.find(id); }
  function toggle(id) {
    if (!D.info().can_write) { toast('💛 <b>응원(♡)은 학원생만</b> 할 수 있어요<span>내 폴더에서 카카오로 로그인하면 돼요</span>'); return; }
    D.like(id).then(function (r) { if (!r.ok) toast(r.error || '잠깐 연결이 안 됐어요'); drawList(); if (popId === id) showPop(id); });
  }
  function likeClick(e) {
    var d = e.target.closest('.w3__del');
    if (d) {
      if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = '정말 지울까요?'; return; }
      var id = d.closest('li').dataset.id;
      D.del(id).then(function (r) { if (!r.ok) { toast(r.error || '잠깐 연결이 안 됐어요'); return; } if (popId === id) hidePop(); drawTags(); drawList(); });
      return;
    }
    var b = e.target.closest('.w3__like'); if (b) toggle(b.closest('li').dataset.id);
  }
  list.addEventListener('click', likeClick); sideList.addEventListener('click', likeClick);
  function showPop(id) {
    var w = find(id); popObj = tagById(id); if (!w || !popObj) return;
    popId = id;
    pop.innerHTML = '<p class="w3__who">익명' + (w.mine ? ' <em>내 소원</em>' : '') + '</p><p class="w3__txt">' + esc(w.text) + '</p><button type="button" class="w3__like' + (w.liked ? ' is-on' : '') + '">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button>';
    pop.hidden = false; placePop();
  }
  function hidePop() { pop.hidden = true; popId = null; popObj = null; }
  pop.addEventListener('click', function (e) { if (e.target.closest('.w3__like')) toggle(popId); });
  var tmpV;
  function placePop() {
    if (!popObj || pop.hidden) return;
    tmpV = tmpV || new T.Vector3(); popObj.getWorldPosition(tmpV); tmpV.y -= 0.5; tmpV.project(cam);
    if (tmpV.z > 1) { pop.style.opacity = 0; return; }
    pop.style.opacity = 1;
    pop.style.left = Math.max(110, Math.min(root.clientWidth - 110, (tmpV.x + 1) / 2 * root.clientWidth)) + 'px';
    pop.style.top = ((1 - tmpV.y) / 2 * root.clientHeight) + 'px';
  }
  lb.addEventListener('click', function () { panel.hidden = !panel.hidden; if (!panel.hidden) drawList(); });
  q('.w3__pc').addEventListener('click', function () { panel.hidden = true; });

  // ---------- 소원 쓰기 ----------
  var errEl = q('.w3__err'), loginBtn = q('.w3__login'), okBtn = q('.w3__ok');
  function showErr(msg, needLogin) { errEl.textContent = msg || ''; errEl.hidden = !msg; loginBtn.hidden = !needLogin; }
  function openModal() {
    drawList(); sideList.scrollTop = 0; panel.hidden = true; modal.hidden = false; ta.value = ''; cnt.textContent = '0 / 100'; keys = {}; hidePop();
    var inf = D.info();
    ta.disabled = okBtn.disabled = !inf.can_write;
    if (!inf.open) showErr('소원나무는 크리스마스까지만 열려 있었어요. 고마워요 ♡', false);
    else if (!inf.can_write) showErr('소원은 학원생만 남길 수 있어요. 내 폴더에서 카카오로 로그인한 뒤 다시 와 주세요 ♡', true);
    else { showErr(''); setTimeout(function () { ta.focus(); }, 60); }
  }
  loginBtn.addEventListener('click', function () { D.login(); });
  function closeModal() { modal.hidden = true; }
  ta.addEventListener('input', function () { cnt.textContent = ta.value.length + ' / 100'; });
  q('.w3__no').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.classList.contains('w3__duo')) closeModal(); });
  okBtn.addEventListener('click', function () {
    var v = ta.value.trim();
    if (!v) { ta.focus(); ta.placeholder = '소원을 한 줄이라도 적어 주세요 ♡'; return; }
    okBtn.disabled = true; showErr('');
    D.add(v).then(function (r) {
      okBtn.disabled = false;
      if (!r.ok) { showErr(r.error || '잠깐 연결이 안 됐어요. 한 번 더 눌러 주세요.', /로그인/.test(r.error || '')); return; }
      var id = String(r.id);
      modal.hidden = true;
      drawTags(); drawList();
      var t = tagById(id);
      if (t) { var p = new T.Vector3(); t.getWorldPosition(p); p.y -= 0.5; burst(p); t.scale.set(0.01, 0.01, 0.01); t.userData.grow = 0; }
      setTimeout(function () { showPop(id); if (root.clientWidth >= 760) { panel.hidden = false; list.scrollTop = 0; } }, 700);
    });
  });

  // ---------- 걷기 · 시점 ----------
  function blocked(x, z) {
    for (var i = 0; i < obstacles.length; i++) { var o = obstacles[i], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < o.r + 0.55) return { o: o, dx: dx / (d || 1), dz: dz / (d || 1) }; }
    return null;
  }
  function stepMove(vx, vz, dt) {
    var nx = pos.x + vx * dt, nz = pos.z + vz * dt, hit = blocked(nx, nz);
    if (hit) { nx = hit.o.x + hit.dx * (hit.o.r + 0.56); nz = hit.o.z + hit.dz * (hit.o.r + 0.56); if (blocked(nx, nz)) return false; }
    var rr = Math.hypot(nx, nz); if (rr > 70) { nx *= 70 / rr; nz *= 70 / rr; }
    var moved = Math.hypot(nx - pos.x, nz - pos.z);
    pos.x = nx; pos.z = nz; return moved > 0.002;
  }
  function walkToTree(wish) {
    var dx = pos.x - TREE.x, dz = pos.z - TREE.z, d = Math.hypot(dx, dz) || 1;
    goal = { x: TREE.x + dx / d * 9.4, z: TREE.z + dz / d * 9.4 }; autoWish = !!wish;
  }
  function setNear(n) {
    near = n;
    goBtn.classList.toggle('is-near', n);
    goBtn.innerHTML = n ? '✏️ 소원 빌기 ♡' : '🎄 소원나무로 가기';
  }
  var ray, mouse, stuckT = 0, mapTick = 0;
  function loop(t) {
    if (root.hidden) { raf = 0; return; }
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    var tt = t / 1000;
    // 키보드 이동 (카메라 기준)
    var kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), kz = (keys.u ? 1 : 0) - (keys.d ? 1 : 0), vx = 0, vz = 0, SPEED = 7.5;
    if (kx || kz) {
      goal = null; autoWish = false;
      var fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), len = Math.hypot(kx, kz);
      vx = (fx * kz + rx * kx) / len * SPEED; vz = (fz * kz + rz * kx) / len * SPEED;
    } else if (goal) {
      var gx = goal.x - pos.x, gz = goal.z - pos.z, gd = Math.hypot(gx, gz);
      if (gd < 0.25) { goal = null; if (autoWish) { autoWish = false; if (near) setTimeout(openModal, 250); } }
      else { vx = gx / gd * SPEED; vz = gz / gd * SPEED; }
    }
    var walking = false;
    if (vx || vz) {
      face = Math.atan2(vx, vz);
      walking = stepMove(vx, vz, dt);
      if (!walking && goal) { stuckT += dt; if (stuckT > 0.4) { goal = null; autoWish = false; stuckT = 0; } } else stuckT = 0;
    }
    if (!walking && near && !goal) face = Math.atan2(TREE.x - pos.x, TREE.z - pos.z);
    me.position.set(pos.x, walking ? Math.abs(Math.sin(tt * 12)) * 0.12 : 0, pos.z);
    var dr = ((face - me.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; me.rotation.y += dr * Math.min(1, dt * 12);
    var sw = walking ? Math.sin(tt * 12) * 0.7 : 0;
    legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.8; armR.rotation.x = micUp ? -0.9 : sw * 0.8;
    var n2 = Math.hypot(pos.x - TREE.x, pos.z - TREE.z) < 11.2; if (n2 !== near) setNear(n2);
    // 카메라: 처음엔 하늘에서 내려옴 (줌인)
    var tgt = new T.Vector3(pos.x, 3.4, pos.z);
    if (near) tgt.lerp(new T.Vector3(TREE.x, 9, TREE.z), 0.4);
    var want = new T.Vector3(pos.x + Math.sin(yaw) * Math.cos(pitch) * dist, 1.5 + Math.sin(pitch) * dist, pos.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    var intro = Math.min(1, (t - tOpen) / 2600), e = intro < 1 ? 1 - Math.pow(1 - intro, 3) : 1;
    // 카메라가 나무 속으로 들어가지 않게
    var cdx = want.x - TREE.x, cdz = want.z - TREE.z, cd = Math.hypot(cdx, cdz), lim = (want.y < 20 ? treeR(Math.max(3, want.y)) || 3 : 0) + 1.5;
    if (want.y < 20 && cd < lim) { want.x = TREE.x + cdx / (cd || 1) * lim; want.z = TREE.z + cdz / (cd || 1) * lim; }
    // 카메라와 캐릭터 사이에 건물이 있으면 카메라를 앞으로 당김
    for (var ci = 1; ci <= 12; ci++) {
      var fr = ci / 12, px2 = pos.x + (want.x - pos.x) * fr, pz2 = pos.z + (want.z - pos.z) * fr, hitc = false;
      for (var oi = 0; oi < obstacles.length; oi++) { var ob = obstacles[oi]; if (ob.r > 1.5 && ob !== obstacles[0] && Math.hypot(px2 - ob.x, pz2 - ob.z) < ob.r) { hitc = true; break; } }
      if (hitc) { var keep = Math.max(0.25, (ci - 1) / 12); want.x = pos.x + (want.x - pos.x) * keep; want.z = pos.z + (want.z - pos.z) * keep; want.y = 1.5 + (want.y - 1.5) * Math.max(keep, 0.6); break; }
    }
    if (intro < 1) {
      var from = new T.Vector3(0, 46, 70), look0 = new T.Vector3(0, 14, 0);
      cam.position.copy(from).lerp(want, e); cam.lookAt(look0.lerp(tgt, e));
      cam.userData.look = tgt.clone();
    } else {
      cam.position.lerp(want, 1 - Math.exp(-dt * 5));
      cam.userData.look = (cam.userData.look || tgt.clone()).lerp(tgt, 1 - Math.exp(-dt * 5)); cam.lookAt(cam.userData.look);
    }
    // 눈 · 전구 · 별 · 쪽지 흔들림 · 불꽃
    var pa = snow.geometry.attributes.position, arr = pa.array;
    for (var i = 0; i < arr.length; i += 3) { arr[i + 1] -= dt * (2 + (i % 7) * 0.25); arr[i] += Math.sin(tt + i) * dt * 0.3; if (arr[i + 1] < 0) arr[i + 1] += 45; }
    pa.needsUpdate = true; snow.position.set(Math.round(pos.x / 20) * 20, 0, Math.round(pos.z / 20) * 20);
    var on = Math.floor(tt * 1.6) % 2; blinkA.forEach(function (m) { m.visible = !!on; }); blinkB.forEach(function (m) { m.visible = !on; });
    var sc = 8.5 + Math.sin(tt * 2.4) * 0.8; starGlow.scale.set(sc, sc, 1);
    tagMeshes.forEach(function (g) {
      g.rotation.z = Math.sin(tt * 1.4 + g.userData.sway) * 0.12;
      if (g.userData.grow !== undefined) { g.userData.grow = Math.min(1, g.userData.grow + dt * 1.6); var k = 1 + Math.sin(g.userData.grow * Math.PI) * 0.6; var s2 = g.userData.grow * k; g.scale.set(s2, s2, s2); if (g.userData.grow >= 1) delete g.userData.grow; }
    });
    for (var j = sparks.length - 1; j >= 0; j--) { var p = sparks[j]; p.life -= dt * 0.9; p.v.y -= dt * 4; p.s.position.addScaledVector(p.v, dt); p.s.material.opacity = Math.max(0, p.life); if (p.life <= 0) { scene.remove(p.s); sparks.splice(j, 1); } }
    updateLife(dt, tt);
    if ((mapTick = (mapTick + 1) % 2) === 0) drawMap(tt);
    placePop();
    R.render(scene, cam);
    raf = requestAnimationFrame(loop);
  }
  function resize() {
    if (!R) return;
    var w = root.clientWidth, h = root.clientHeight;
    var pr = Math.min(window.devicePixelRatio || 1, 2) * (w < 700 ? 0.7 : 0.62); // 일부러 낮은 해상도 = 8비트 느낌 + 가볍게
    R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 50; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  // 누르기 = 걷기 / 쪽지 · 나무 고르기, 끌기 = 둘러보기, 두 손가락 · 휠 = 가까이 · 멀리
  // 한 손가락: 누르기 = 걷기 · 끌기 = 둘러보기 / 두 손가락: 벌리면 가까이 · 오므리면 멀리 (사진처럼)
  var downs = {}, pinch = 0, pinched = false, DMIN = 5, DMAX = 46;
  function zoomTo(v) { dist = Math.max(DMIN, Math.min(DMAX, v)); }
  cv.addEventListener('pointerdown', function (e) {
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    downs[e.pointerId] = { x: e.clientX, y: e.clientY, moved: 0 };
    var ids = Object.keys(downs); if (ids.length >= 2) { pinched = true; var a = downs[ids[0]], b = downs[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  cv.addEventListener('pointermove', function (e) {
    var d = downs[e.pointerId]; if (!d) return;
    var ids = Object.keys(downs);
    if (ids.length >= 2) { d.x = e.clientX; d.y = e.clientY; var a = downs[ids[0]], b = downs[ids[1]], nd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 10 && nd > 10) zoomTo(dist * pinch / nd); pinch = nd; return; }
    if (pinched) return;
    var dx = e.clientX - d.x, dy = e.clientY - d.y; d.moved += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY;
    if (d.moved > 8) { yaw -= dx * 0.007; pitch = Math.max(0.12, Math.min(1.05, pitch + dy * 0.004)); }
  });
  function up(e) {
    var d = downs[e.pointerId]; delete downs[e.pointerId];
    var left = Object.keys(downs).length; if (left < 2) pinch = 0;
    if (pinched) { if (!left) pinched = false; return; }
    if (!d || d.moved > 8 || e.type === 'pointercancel') return;
    ray = ray || new T.Raycaster(); mouse = mouse || new T.Vector2();
    var b = cv.getBoundingClientRect(); mouse.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    ray.setFromCamera(mouse, cam);
    var hit = ray.intersectObjects(tagMeshes, true)[0];
    if (hit) { var g = hit.object; while (g && !g.userData.id) g = g.parent; if (g) { showPop(g.userData.id); return; } }
    hidePop();
    if (ray.intersectObjects(treeHit, false)[0]) { if (near) openModal(); else walkToTree(true); return; }
    var gr = ray.intersectObject(scene.getObjectByName('ground'))[0];
    if (gr) { goal = { x: gr.point.x, z: gr.point.z }; autoWish = false; }
  }
  // iOS 사파리가 화면 전체를 확대하지 않게
  ['gesturestart', 'gesturechange'].forEach(function (ev) { root.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  root.addEventListener('touchmove', function (e) { if (e.touches.length > 1 && e.target === cv) e.preventDefault(); }, { passive: false });
  // 지도를 누르면 그곳으로 걸어감
  q('.w3__map').addEventListener('click', function (e) {
    var b = e.currentTarget.getBoundingClientRect(), mx = (e.clientX - b.left) / b.width * 240, my = (e.clientY - b.top) / b.height * 240;
    goal = { x: (mx - 120) / MK, z: (my - 120) / MK }; autoWish = false; hidePop();
  });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(dist * (e.deltaY > 0 ? 1.1 : 0.9)); }, { passive: false });
  var KM = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  addEventListener('keydown', function (e) {
    if (root.hidden) return;
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); else if (!panel.hidden) panel.hidden = true; else if (!pop.hidden) hidePop(); else close(); return; }
    if (!modal.hidden || e.target === ta) return;
    if ((e.key === 'Enter' || e.key === ' ') && near && document.activeElement !== goBtn) { openModal(); e.preventDefault(); return; }
    var k = KM[e.key]; if (k) { keys[k] = 1; e.preventDefault(); }
  });
  addEventListener('keyup', function (e) { var k = KM[e.key]; if (k) keys[k] = 0; });
  goBtn.addEventListener('click', function () { if (near) openModal(); else walkToTree(true); });

  // ---------- 열기 · 닫기 (나무 쪽으로 동그랗게 열림 = 줌인) ----------
  function open(fromRect) {
    if (!hasGL()) { if (window.LeeshWishTree) window.LeeshWishTree.open(); return; }
    var cx = fromRect ? fromRect.left + fromRect.width / 2 : innerWidth / 2, cy = fromRect ? fromRect.top + fromRect.height / 3 : innerHeight / 2;
    root.style.setProperty('--cx', cx + 'px'); root.style.setProperty('--cy', cy + 'px');
    root.hidden = false; root.classList.remove('is-open'); document.documentElement.style.overflow = 'hidden';
    loadEl.hidden = false; panel.hidden = true; hidePop(); modal.hidden = true;
    loadThree(function () {
      try { if (!built) build(); } catch (err) { console.error(err); close(); if (window.LeeshWishTree) window.LeeshWishTree.open(); return; }
      pos = { x: 0, z: 28 }; face = Math.PI; yaw = 0; pitch = 0.3; dist = 17; goal = null; keys = {}; setNear(false);
      drawTags(); drawList(); resize();
      D.refresh().then(function () { if (!root.hidden) { drawTags(); drawList(); } });
      requestAnimationFrame(function () {
        root.classList.add('is-open'); loadEl.hidden = true; titleEl.classList.remove('is-fold'); clearTimeout(foldT); if (root.clientWidth < 700) foldT = setTimeout(function () { titleEl.classList.add('is-fold'); }, 9000);
        tOpen = performance.now(); last = 0; if (!raf) raf = requestAnimationFrame(loop);
      });
    }, function () { close(); if (window.LeeshWishTree) window.LeeshWishTree.open(); });
  }
  function close() { root.hidden = true; root.classList.remove('is-open'); document.documentElement.style.overflow = ''; keys = {}; goal = null; }
  q('.w3__x').addEventListener('click', close);
  var titleEl = q('.w3__title'), foldT = 0;
  q('.w3__fold').addEventListener('click', function () { titleEl.classList.toggle('is-fold'); clearTimeout(foldT); });
  window.LeeshWish3D = { open: open, close: close, _santa: function () { var p2 = santaL.P.g.position; return [p2.x, p2.z]; }, _view: function (a, b, c, x, z) { yaw = a; pitch = b; dist = c; if (x != null) { pos.x = x; pos.z = z; } } };

  // ---------- 모양 ----------
  var css = document.createElement('style');
  var PX = function (c, w) { return '0 -' + w + 'px 0 ' + c + ',0 ' + w + 'px 0 ' + c + ',-' + w + 'px 0 0 ' + c + ',' + w + 'px 0 0 ' + c; };
  css.textContent =
    '#w3{position:fixed;inset:0;z-index:9060;background:#2A1C2E;font-family:"Gmarket Sans",sans-serif;color:#FBF8F3;clip-path:circle(0 at var(--cx) var(--cy));overflow:hidden}' +
    '#w3.is-open{clip-path:circle(150vmax at var(--cx) var(--cy));transition:clip-path 1.1s cubic-bezier(.6,0,.3,1)}' +
    '#w3[hidden],#w3 [hidden]{display:none!important}' +
    '.w3__cv{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none;cursor:pointer}' +
    '.w3__load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px;background:#2A1C2E}.w3__load span{animation:xbob 1s steps(2) infinite}' +
    '.w3__top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}' +
    '.w3__title{position:relative;margin-top:14px;pointer-events:auto;width:min(330px,calc(100vw - 110px));box-sizing:border-box;padding:22px 16px 12px;text-align:center;background:linear-gradient(180deg,rgba(122,86,138,.82),rgba(92,62,108,.82));box-shadow:' + PX('rgba(255,214,228,.9)', 3) + ',6px 6px 0 3px rgba(30,16,36,.3)}' +
    '.w3__bow2{position:absolute;left:50%;top:-16px;width:58px;height:27px;margin-left:-29px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#F6B8CC"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#FFE1EC"/><g fill="#E58FAE"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.w3__title b{display:block;font-size:clamp(24px,3.4vw,32px);letter-spacing:-.02em;color:#FFF4F8;text-shadow:0 0 10px rgba(255,170,205,.9),2px 2px 0 #7A3E62}' +
    '.w3__title b::before,.w3__title b::after{content:"✦";font-size:.55em;margin:0 8px;color:#FFE9A8;vertical-align:middle}' +
    '.w3__rib{position:relative;margin:10px -6px 0;padding:7px 10px;font-size:13px;font-weight:700;color:#7A3E62;background:#FFDCE8;box-shadow:' + PX('#F2AFC8', 2) + '}' +
    '.w3__msg{margin:12px 0 0;font-size:13px;line-height:1.65;color:#FFF6FA;text-shadow:1px 1px 0 rgba(60,30,60,.5)}' +
    '.w3__how{display:block;margin-top:10px;padding-top:8px;border-top:1px dashed rgba(255,220,235,.5);font-size:11px;color:#F6DCE8}' +
    '.w3__fold{position:absolute;right:4px;top:4px;width:30px;height:30px;border:0;background:none;color:#FFE1EC;font:700 14px sans-serif;cursor:pointer}' +
    '.w3__title.is-fold{margin-top:0;padding:10px 40px 10px 14px}.w3__title.is-fold .w3__bow2,.w3__title.is-fold .w3__rib,.w3__title.is-fold .w3__msg,.w3__title.is-fold .w3__how{display:none}' +
    '.w3__title.is-fold b{font-size:18px}.w3__title.is-fold b::before,.w3__title.is-fold b::after{display:none}.w3__title.is-fold .w3__fold{top:6px;transform:rotate(180deg)}' +
    '.w3__x{pointer-events:auto;flex:none;min-height:44px;padding:0 14px;border:0;background:#FBF8F3;color:#3E2C2E;font:700 15px "Gmarket Sans",sans-serif;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.4)}' +
    '.w3__go{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:54px;padding:0 26px;border:0;cursor:pointer;white-space:nowrap;' +
      'font:700 clamp(16px,2.4vw,20px) "Gmarket Sans",sans-serif;background:#FFF4DC;color:#5A3E3F;box-shadow:' + PX('#5A3E3F', 3) + ',6px 6px 0 3px rgba(0,0,0,.35)}' +
    '.w3__go.is-near{background:#E8778A;color:#fff;box-shadow:' + PX('#FFF4DC', 3) + ',0 0 24px 8px rgba(255,200,120,.6);animation:w3glow 1.2s steps(2) infinite}' +
    '@keyframes w3glow{50%{transform:translateX(-50%) translateY(-3px);box-shadow:' + PX('#FFF4DC', 3) + ',0 0 32px 12px rgba(255,220,140,.8)}}' +
    '.w3__mapw{position:absolute;right:12px;top:76px;width:132px;padding:8px 8px 6px;box-sizing:content-box;background:linear-gradient(180deg,rgba(122,86,138,.85),rgba(92,62,108,.85));box-shadow:' + PX('rgba(255,214,228,.9)', 3) + ',5px 5px 0 3px rgba(30,16,36,.3)}' +
    '.w3__map{display:block;width:132px;height:132px;image-rendering:pixelated;cursor:pointer;box-shadow:' + PX('#FFDCE8', 2) + '}' +
    '.w3__mapbow{position:absolute;left:50%;top:-14px;width:44px;height:20px;margin-left:-22px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#F6B8CC"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#FFE1EC"/><g fill="#E58FAE"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.w3__maplab{margin:6px 0 0;text-align:center;font-size:11px;font-weight:700;color:#FFE9F2;letter-spacing:.02em;text-shadow:0 0 6px rgba(255,170,205,.8)}' +
    '.w3__lb{position:absolute;right:12px;bottom:max(22px,env(safe-area-inset-bottom));min-height:44px;padding:0 14px;border:0;cursor:pointer;font:700 14px "Gmarket Sans",sans-serif;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 3) + ',4px 4px 0 3px rgba(0,0,0,.3)}' +
    '.w3__lb b{color:#E8546E}' +
    '.w3__panel{position:absolute;right:12px;top:96px;bottom:90px;width:min(340px,calc(100% - 24px));display:flex;flex-direction:column;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 4) + ',8px 8px 0 4px rgba(0,0,0,.35)}' +
    '.w3__ph{position:relative;padding:14px 12px 8px;text-align:center}.w3__ph b{display:block;font-size:17px}.w3__ph span{font-size:12px;color:#8A6E6B}' +
    '.w3__pc{position:absolute;right:6px;top:6px;width:36px;height:36px;border:0;background:none;font:700 16px sans-serif;color:#8A6E6B;cursor:pointer}' +
    '.w3__list{flex:1;list-style:none;margin:0;padding:0 12px;overflow-y:auto}' +
    '.w3__list li{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;border-top:2px dashed #EAD9D2}.w3__list li>div{flex:1;min-width:0}' +
    '.w3__ic{flex:none;width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:#FFE9EC;color:#E8778A;font-size:14px;box-shadow:' + PX('#E8B4BC', 2) + '}' +
    '.w3__ic--1{background:#E3F0EE;color:#1D4948;box-shadow:' + PX('#9CC4BE', 2) + '}.w3__ic--2{background:#FFF2CC;color:#B8862B;box-shadow:' + PX('#E8CF8A', 2) + '}' +
    '.w3__who{margin:0 0 3px;font-size:12px;color:#8A6E6B}.w3__who em{font-style:normal;color:#fff;background:#E8778A;padding:1px 5px;margin-left:2px}' +
    '.w3__txt{margin:0;font-size:14px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}' +
    '.w3__like{flex:none;border:0;background:none;color:#C9787A;font:700 13px "Gmarket Sans",sans-serif;cursor:pointer;padding:4px 2px;min-height:32px}.w3__like.is-on{color:#E8546E}' +
    '.w3__demo{margin:0;padding:8px 12px 12px;font-size:11px;color:#A88E8A;text-align:center}' +
    '.w3__empty{display:block!important;padding:18px 12px;text-align:center;color:#8A6E6B;font-size:13px}' +
    '.w3__del{flex:none;align-self:center;margin-right:4px;padding:3px 7px;border:0;background:#F1E4DE;color:#8A5A55;font:inherit;font-size:11px;cursor:pointer}' +
    '.w3__ok:disabled,.w3__go:disabled{opacity:.45;cursor:default}.w3__paper textarea:disabled{background:#F4EEEC}' +
    '.w3__err{margin:10px 0 0;font-size:13px;line-height:1.5;text-align:center;color:#C0392B}' +
    '.w3__login{display:block;margin:8px auto 0;padding:9px 14px;border:0;background:#FEE500;color:#3A1D1D;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.w3__login[hidden]{display:none}' +
    '.w3__pop{position:absolute;z-index:2;width:min(240px,70vw);transform:translate(-50%,calc(-100% - 14px));padding:10px 12px;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#3E2C2E', 3) + ',6px 6px 0 3px rgba(0,0,0,.3)}' +
    '.w3__toast{position:absolute;left:50%;top:96px;transform:translateX(-50%);z-index:3;max-width:min(440px,calc(100% - 24px));padding:12px 16px;text-align:center;font-size:15px;line-height:1.45;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#D62B35', 3) + ',6px 6px 0 3px rgba(0,0,0,.3)}' +
    '.w3__toast b{color:#D62B35}.w3__toast span{display:block;margin-top:3px;font-size:11.5px;color:#8A6E6B}' +
    '.w3__toast.is-in{animation:w3toast .45s steps(4)}@keyframes w3toast{0%{transform:translate(-50%,-14px);opacity:0}100%{transform:translateX(-50%);opacity:1}}' +
    '.w3__pop .w3__like{margin-top:6px;padding:4px 8px;background:#FFE9EC}' +
    '.w3__modal{position:absolute;inset:0;z-index:5;overflow-y:auto;padding:16px;background:rgba(20,10,14,.55)}' +
    '.w3__duo{min-height:100%;display:flex;align-items:center;justify-content:center;gap:22px;box-sizing:border-box;padding:14px 0}' +
    '.w3__side{width:min(340px,100%);height:min(470px,calc(100vh - 64px));display:flex;flex-direction:column;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 4) + ',10px 10px 0 4px rgba(0,0,0,.35)}' +
    '.w3__sh{padding:14px 12px 8px;text-align:center;border-bottom:2px dashed #EAD9D2}.w3__sh b{display:block;font-size:17px}.w3__sh i{font-style:normal;font-size:13px;color:#C9787A}.w3__sh span{font-size:12px;color:#8A6E6B}' +
    '.w3__list--side li:first-child{border-top:0}' +
    '.w3__box{position:relative;width:min(440px,100%);background:#FFF4F2;color:#3E2C2E;padding:28px 20px 18px;box-sizing:border-box;box-shadow:' + PX('#E8B4BC', 4) + ',10px 10px 0 4px rgba(0,0,0,.35)}' +
    '.w3__bow{position:absolute;left:50%;top:-22px;width:64px;height:30px;margin-left:-32px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#E8778A"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#FFD23F"/><g fill="#C2566A"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.w3__mt{margin:0 0 10px;text-align:center;font-size:24px;font-weight:700}' +
    '.w3__note{margin:0 0 12px;padding:8px 10px;font-size:13px;line-height:1.5;background:#FFFBEA;box-shadow:' + PX('#F0D9A6', 2) + ';rotate:-1deg}.w3__note b{color:#E8546E}.w3__note span{font-size:12px;color:#6E5652}' +
    '.w3__paper{position:relative;background:#fff;padding:10px 10px 22px;box-shadow:' + PX('#E8C7C0', 3) + '}' +
    '.w3__paper textarea{width:100%;box-sizing:border-box;border:2px dashed #EAD0CC;background:#fff;color:#3E2C2E;font:16px/1.6 "Gmarket Sans",sans-serif;padding:8px;resize:none;outline:none}' +
    '.w3__paper textarea:focus{border-color:#E8778A}.w3__cnt{position:absolute;right:12px;bottom:5px;font-size:11px;color:#A88E8A}' +
    '.w3__lock{margin:12px 0 0;font-size:12.5px;line-height:1.5;text-align:center;color:#6E5652}.w3__lock b{color:#E8546E}' +
    '.w3__row{display:flex;gap:10px;margin-top:14px}.w3__row button{flex:1;min-height:48px;border:0;cursor:pointer;font:700 16px "Gmarket Sans",sans-serif}' +
    '.w3__no{flex:0 0 36%!important;background:#EFE3F0;color:#5A3E5A;box-shadow:3px 3px 0 #C9B4CC}.w3__ok{background:#E8778A;color:#fff;box-shadow:3px 3px 0 #B54E62}' +
    '@media (max-width:760px){.w3__duo{flex-direction:column;justify-content:flex-start;gap:18px}.w3__side{height:auto;max-height:none}.w3__list--side{overflow:visible}}' +
    '@media (max-width:600px){.w3__mapw{width:100px;top:72px;padding:6px 6px 4px}.w3__map{width:100px;height:100px}.w3__maplab{font-size:10px;margin-top:4px}.w3__title{width:calc(100vw - 140px)}.w3__msg{font-size:12px;line-height:1.55}.w3__rib{font-size:12px}.w3__title{padding:18px 12px 10px}.w3__go{bottom:84px}.w3__lb{left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom))}.w3__panel{left:8px;right:8px;width:auto;top:80px;bottom:76px}}' +
    '@media (prefers-reduced-motion:reduce){#w3.is-open{transition:none}}';
  document.head.appendChild(css);
})();
