/* 2027 설날 마을 (3D, 정미년 새해 화면의 "해돋이 언덕" 해를 누르면 열림 · 크리스마스 소원나무 마을 후속편, 원장님 2026-12-08 "크리스마스 컨셉이 호평이야 그것처럼 뭔가 좀 달라야돼")
   해 뜨는 아침의 8비트 블록 마을: 한옥 · 청사초롱 · 뛰어다니는 아기 양 · 세배하는 양 · 윷놀이 · 떡국 가게 · 큰 양이 주는 복 선물.
   가운데 "연 날리는 언덕"에서 2027 목표를 연에 적어 날리면 모두의 연이 하늘에 떠 있음 (목표 = 서버 goal_* · 보기는 누구나, 쓰기 · ♡는 로그인한 학원생 · 선생님).
   1월 한 달만 (미리보기는 window.LEESH_NY_PREVIEW). three.js r128 (cdnjs). WebGL이 안 되면 새해 창의 "내 목표"로. */
(function () {
  var now0 = Date.now();
  if (!((now0 >= Date.parse('2027-01-01T00:00:00+09:00') && now0 < Date.parse('2027-02-01T00:00:00+09:00')) || window.LEESH_NY_PREVIEW)) return;
  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var SELF = (document.currentScript && document.currentScript.src) || '', GAMES_URL = SELF ? SELF.replace(/newyear3d\.js(\?.*)?$/, 'nygames.js') : 'js/nygames.js';
  // 목표 연 (goal_list · goal_add · goal_like · goal_delete)
  var TAGS = [['보컬', '🎤', 0xE5484D, '#E5484D'], ['오디션', '🎬', 0x4F86D9, '#4F86D9'], ['입시', '🎓', 0x3FA66B, '#3FA66B'], ['생활', '🌱', 0xF2B33D, '#E2A12A']];
  function tagIdx(t) { for (var i = 0; i < TAGS.length; i++) if (TAGS[i][0] === t) return i; return 0; }
  var D = (function () {
    var items = [], info = { can_write: false, open: true, login: false }, busy = null;
    function api() { return window.LeeshAPI; }
    function norm(x) { return { id: String(x.id), tag: x.tag || '보컬', text: x.text, at: Date.parse(x.at) || Date.now(), likes: +x.likes || 0, mine: !!x.mine, liked: !!x.liked, sheep: !!x.sheep }; }
    function find(id) { for (var i = 0; i < items.length; i++) if (items[i].id === String(id)) return items[i]; return null; }
    function refresh() {
      if (!api()) return Promise.resolve({ ok: false });
      if (busy) return busy;
      busy = api().rpc('goal_list', {}, undefined, { retry: 1 }).then(function (r) {
        busy = null;
        if (r && r.ok) { items = (r.items || []).map(norm); info = { can_write: !!r.can_write, open: r.open !== false, login: !!r.login }; }
        return r;
      }, function () { busy = null; return { ok: false }; });
      return busy;
    }
    function add(text, tag) {
      return api().rpc('goal_add', { p_text: text, p_tag: tag }).then(function (r) {
        if (r && r.ok) items.unshift({ id: String(r.id), tag: tag, text: String(text).trim().replace(/\s+/g, ' '), at: Date.now(), likes: 0, mine: true, liked: false });
        return r;
      });
    }
    function like(id) {
      var w = find(id);
      return api().rpc('goal_like', { p_id: +id }).then(function (r) { if (r && r.ok && w) { w.liked = !!r.liked; w.likes = +r.likes || 0; } return r; });
    }
    function del(id) {
      return api().rpc('goal_delete', { p_id: +id }).then(function (r) { if (r && r.ok) items = items.filter(function (w) { return w.id !== String(id); }); return r; });
    }
    function login() {
      if (window.LeeshNewYear3D) window.LeeshNewYear3D.close();
      var a = document.querySelector('[data-scene="scene-me"]');
      if (a) a.click(); else location.href = 'index.html#scene-me';
    }
    return { items: function () { return items; }, info: function () { return info; }, find: find, refresh: refresh, add: add, like: like, del: del, login: login };
  })();
  function all() { return D.items(); }
  function likes(w) { return w.likes || 0; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전'; }
  var touch = matchMedia('(hover:none)').matches;

  // ---------- 화면 틀 (HTML) ----------
  var root = document.createElement('div'); root.id = 'n3'; root.hidden = true;
  root.innerHTML =
    '<canvas class="n3__cv"></canvas>' +
    '<div class="n3__top"><div class="n3__title"><span class="n3__bow2" aria-hidden="true"></span><b>2027 설날 마을</b>' +
      '<p class="n3__rib">올해 목표를 연에 적어 날려 보세요 🪁</p>' +
      '<p class="n3__msg">새해 첫 달, 이루고 싶은 목표를<br>연에 적어 하늘 높이 날려 보세요.<br>모두의 연이 하늘에 함께 떠 있어요.<br>한 해 내내 쌤들이 응원할게요!🫶🏻</p>' +
      '<span class="n3__how">' + (touch ? '땅을 누르면 걸어가요 · 끌어서 둘러보기 · 🐑 큰 양에게 가면 복 선물!' : '땅을 클릭하면 걸어가요 · 끌어서 둘러보기 · 방향키도 돼요 · 🐑 큰 양에게 가면 복 선물을 줘요') + '<br>🎮 떡메치기 · 윷놀이 · 투호 · 제기차기 자리에 가면 직접 해 볼 수 있어요!<br>🏮 장터 거리 · ⛸ 얼음 썰매장 · 📸 기념사진 · 👛 숨은 복주머니 12개도 찾아보세요<br>🏡 동쪽 한옥 동네: 🥁 장구 · 🥟 만두 · 🐑 숨바꼭질 · 🪨 돌탑<br>🎮 동네마다 딱지치기 · 줄다리기 · 눈썰매 · 연날리기 · 팽이치기 · 널뛰기 · 🍡 장터 간식 · 🙇 세배(세뱃돈!)</span>' +
      '<button type="button" class="n3__fold" aria-label="안내 접기">▴</button></div>' +
      '<button type="button" class="n3__x">✕ 나가기</button></div>' +
    '<button type="button" class="n3__go"></button><button type="button" class="n3__play" hidden></button>' +
    '<p class="n3__seek" role="status" hidden></p>' +
    '<div class="n3__mapw"><span class="n3__mapbow" aria-hidden="true"></span><canvas class="n3__map" width="240" height="240" aria-label="마을 지도 · 누르면 그곳으로 걸어가요"></canvas><p class="n3__maplab">✦ 설날 마을 지도 ✦</p><p class="n3__hunt">👛 숨은 복주머니 <b>0</b> / 12</p><p class="n3__hunt n3__coll" style="white-space:normal;line-height:1.35"></p></div>' +
    '<button type="button" class="n3__lb">🪁 모두의 목표 <b></b></button>' +
    '<aside class="n3__panel" hidden><div class="n3__ph"><b>🪁 모두의 목표</b><span>작성자는 익명으로 보여요</span><button type="button" class="n3__pc" aria-label="닫기">✕</button></div><ul class="n3__list"></ul>' +
      '<p class="n3__demo"></p></aside>' +
    '<div class="n3__shot" hidden><div class="n3__shotin"><img alt="새해 기념사진"><p>📸 찰칵! 2027 설날 마을 기념사진</p><div class="n3__row"><button type="button" class="n3__no">닫기</button><a class="n3__ok n3__save" download="2027_설날마을.png" style="display:flex;align-items:center;justify-content:center;text-decoration:none">💾 사진 저장</a></div></div></div><div class="n3__pop" hidden></div><div class="n3__toast" hidden></div>' +
    '<div class="n3__load"><span>🐑</span> 설날 마을로 가는 중…</div>' +
    '<div class="n3__modal" hidden><div class="n3__duo"><div class="n3__box" role="dialog" aria-modal="true" aria-labelledby="n3T">' +
      '<div class="n3__bow" aria-hidden="true"></div><p class="n3__mt" id="n3T">🪁 2027 목표 연 날리기</p>' +
      '<p class="n3__note"><b>익명</b>으로 하늘에 뜨는 올해의 목표 연 ✦<br><span>✓ 작성자 정보는 공개되지 않아요!</span></p>' +
      '<div class="n3__tags">' + TAGS.map(function (t, i) { return '<button type="button" class="n3__tag' + (i ? '' : ' is-on') + '" data-tag="' + t[0] + '" style="--c:' + t[3] + '">' + t[1] + ' ' + t[0] + '</button>'; }).join('') + '</div>' +
      '<div class="n3__paper"><textarea maxlength="60" rows="3" placeholder="예) 고음 안정적으로 내기 · 오디션 1차 합격!"></textarea><span class="n3__cnt">0 / 60</span></div>' +
      '<p class="n3__lock">🔒 목표는 모두에게 보이지만 작성자는 <b>익명</b>으로 표시돼요. (1월 한 달 · 하루 3개까지)</p>' +
      '<p class="n3__err" hidden></p><button type="button" class="n3__login" hidden>💛 카카오로 로그인하러 가기</button>' +
      '<div class="n3__row"><button type="button" class="n3__no">취소</button><button type="button" class="n3__ok">🪁 연 날리기 ✦</button></div></div>' +
      '<aside class="n3__side"><div class="n3__sh"><b>🪁 모두의 목표 <i></i></b><span>작성자는 익명으로 보여요 · ♡로 응원해 주세요</span></div><ul class="n3__list n3__list--side"></ul></aside>' +
    '</div></div>';
  document.body.appendChild(root);
  function q(s) { return root.querySelector(s); }
  var sideList = q('.n3__list--side'), cv = q('.n3__cv'), goBtn = q('.n3__go'), playBtn = q('.n3__play'), lb = q('.n3__lb'), panel = q('.n3__panel'), list = q('.n3__list'), pop = q('.n3__pop');
  var modal = q('.n3__modal'), ta = modal.querySelector('textarea'), cnt = q('.n3__cnt'), loadEl = q('.n3__load'), curTag = TAGS[0][0];
  modal.querySelectorAll('.n3__tag').forEach(function (b) { b.addEventListener('click', function () { curTag = b.dataset.tag; modal.querySelectorAll('.n3__tag').forEach(function (x) { x.classList.toggle('is-on', x === b); }); }); });

  // ---------- three.js 불러오기 ----------
  function hasGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function loadThree(ok, fail) {
    if (window.THREE) return ok();
    var s = document.createElement('script'); s.src = THREE_URL; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
  }

  var T, R, scene, cam, built = false, raf = 0, last = 0, tOpen = 0;
  var me, legL, legR, armL, armR, tagGroup, tagMeshes = [], treeHit = [], snow, bulbsA, bulbsB, starGlow, sparks = [], strings = null, yuts = [], sebae = null, sunDisc = null, ANCHOR = { x: 0, y: 12.6, z: -25 };
  var obstacles = [], TREE = { x: 0, z: -25 }; // TREE = 꼭대기 연 날리는 곳 (깃대)
  var pos = { x: 0, z: 44 }, face = Math.PI, goal = null, autoWish = false, autoGame = null, glide = { x: 0, z: 0 }, iceSeen = false, ICE = { x: 58, z: 24, r: 12 }, POUCH = [], huntDone = {}, gameOn = false, GSPOTS = [], nearGame = null, yaw = 0, pitch = 0.36, dist = 15, keys = {};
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

  // 색동 등 (빨강 · 노랑 · 초록 · 파랑 · 분홍 · 흰색, 두 묶음이 번갈아 깜빡임)
  var BULB = [0xE5484D, 0xF7C948, 0x3FA66B, 0x4F86D9, 0xF48FB1, 0xFFF6E0], blinkA = [], blinkB = [];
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
  function placeGroup(deg, r) { var a = deg * Math.PI / 180, x = Math.cos(a) * r, z = Math.sin(a) * r, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); g.userData.far = true; return g; }
  function plant(g, x, y, z, s) { g.add(box(0.5 * s, 0.4 * s, 0.5 * s, 0x6B4A48, x, y + 0.2 * s, z)); g.add(box(0.7 * s, 0.7 * s, 0.7 * s, 0x3A8D5C, x, y + 0.75 * s, z)); }
  function buildCompanies() {
    var g;
    // HYBE · 빅히트 뮤직: 용산 19층 유리 타워 (반짝이는 큐브를 쌓은 듯한 유리 외벽) · 빅히트 뮤직도 이 건물 안에
    g = placeGroup(0, 100);
    g.add(box(15, 0.6, 12, 0x9AA3AE, 0, 0.3, 0));
    var pod = tower(14, 4.4, 11, 2, { wall: '#3E4A5A', glass: '#6E8FB0', glass2: '#8FB2D2', cube: 1, lit: 0.7 }, 0xC9CED6, 31); pod.position.y = 2.8; g.add(pod);
    var tw = tower(9, 22, 8, 19, { wall: '#2E3A4C', glass: '#5C7FA6', glass2: '#89A9CC', cube: 1, lit: 0.45 }, 0xC9CED6, 32); tw.position.set(0, 16, -0.6); g.add(tw);
    g.add(box(9.4, 0.5, 8.4, 0xF7F3F7, 0, 27.25, -0.6));
    logoBoard(g, 'hybe', 9.4, 22.6, 3.55);
    logoBoard(g, 'bighit', 8.4, 0.9, 5.65);
    roofLights(g, 9, 8, 27.6, 0.7); g.children[g.children.length - 1].position.z = -0.6; g.children[g.children.length - 2].position.z = -0.6;
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 9.6 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 14, c: '#6E8FB0', t: 'HYBE' });
    // SM: 성수동 유리 오피스 (가로 띠 커튼월)
    g = placeGroup(215, 100);
    var sm = tower(11, 14, 8, 11, { wall: '#DDE3EA', glass: '#2F4566', band: 1, frame: '#9FB0C4', lit: 0.5 }, 0xB8C2CE, 41); sm.position.y = 7; g.add(sm);
    var smb = tower(13, 3, 10, 2, { wall: '#E9EEF3', glass: '#3C567A', band: 1, frame: '#C9D3DE', lit: 0.75 }, 0xD6DDE5, 42); smb.position.y = 1.5; g.add(smb);
    g.add(box(11.4, 0.4, 8.4, 0xF7F3F7, 0, 14.2, 0));
    logoBoard(g, 'sm', 9.6, 14.4, 2.4, true);
    roofLights(g, 13, 10, 3.15);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 8.6 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 12, c: '#3C567A', t: 'SM' });
    // YG: 합정 "어반 스피커" (둥그스름한 금속 껍데기 · 공원 쪽 유리와 발코니 · 식물) + 옆에 예전 노출 콘크리트 사옥
    g = placeGroup(325, 100);
    var metal = { wall: '#B9BFC8', glass: '#C9CED6', lit: 0.15, litDay: '#DCE0E6' }, gls = { wall: '#2B3038', glass: '#3E4C5E', band: 1, frame: '#9098A4', lit: 0.6 };
    [[10, 7.5], [11, 6.5], [12, 5]].forEach(function (L, i) { var m = tower(L[0], 10, L[1], 8, i === 0 ? gls : metal, 0xA9B0BA, 51 + i); m.position.y = 5; m.position.z = i === 0 ? 0.4 : 0; g.add(m); });
    [[11, 8], [12, 7], [13, 5.6]].forEach(function (L, i) { g.add(box(L[0] - 0.6, 0.4, L[1] - 0.2, i ? 0xA9B0BA : 0xF7F3F7, 0, 10.2 + i * 0.4, 0)); });
    [2.6, 5.2, 7.8].forEach(function (y, i) { g.add(box(9.2, 0.25, 1.2, 0x9098A4, 0, y, 4.5)); for (var k = -3; k <= 3; k += 2) plant(g, k + (i % 2), y + 0.12, 4.6, 0.9); });
    logoBoard(g, 'yg', 9.6, 11.2, 0.6, true);
    var old = tower(6, 8, 6, 6, { wall: '#A7A7A2', glass: '#2C2C30', lit: 0.4 }, 0x8E8E8A, 55); old.position.set(-9.5, 4, -2); g.add(old);
    roofLights(g, 12, 7.5, 10.5, 0.7);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 9.4 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 12, c: '#B9BFC8', t: 'YG' }); obstacles.push({ x: g.position.x + Math.cos(325 * Math.PI / 180 + Math.PI / 2) * 9, z: g.position.z + Math.sin(325 * Math.PI / 180 + Math.PI / 2) * 9, r: 4.5 });
    // JYP: 성내동 사옥 (밝은 건물 · 큰 유리 앞면 · 초록 식물 벽 · 옥상 정원)
    g = placeGroup(165, 98);
    var jy = tower(10, 10, 8, 8, { wall: '#F4F1EA', glass: '#4E6A86', lit: 0.55 }, 0xE0DDD5, 61); jy.position.y = 5; g.add(jy);
    for (var vy = 0.6; vy < 9.6; vy += 0.6) { g.add(box(0.5, 0.6, 0.3, vy % 1.2 < 0.6 ? 0x3A8D5C : 0x2E7D4F, -4.6, vy, 4.1)); g.add(box(0.5, 0.6, 0.3, vy % 1.2 < 0.6 ? 0x2E7D4F : 0x3A8D5C, 4.6, vy, 4.1)); }
    g.add(box(10.3, 0.4, 8.3, 0xF7F3F7, 0, 10.2, 0));
    [[-3.5, -2.5], [3.5, -2.5], [-3.5, 1], [0, -2.8]].forEach(function (pp) { g.add(box(0.4, 1.2, 0.4, 0x5A3A2E, pp[0], 10.9, pp[1])); g.add(box(1.6, 1.4, 1.6, 0x3A8D5C, pp[0], 12, pp[1])); g.add(box(1.7, 0.3, 1.7, 0xF7F3F7, pp[0], 12.8, pp[1])); });
    logoBoard(g, 'jyp', 8.6, 10.4, 2.6, true);
    roofLights(g, 10, 8, 10.5);
    scene.add(g); obstacles.push({ x: g.position.x, z: g.position.z, r: 7.4 }); mapMarks.push({ x: g.position.x, z: g.position.z, s: 10, c: '#F4F1EA', t: 'JYP' });
    // 스타쉽: 청담 MW 빌딩 (층마다 어긋난 덩어리 + 테라스 · 세로 틈)
    g = placeGroup(130, 100);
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
  // 큰 양의 복 선물 = 마을 안에서만 쓰는 장식 (진짜 선물 아님)
  var GIFTS = [
    { name: '🎩 복건', put: function () { var h = new T.Group(); h.add(box(0.98, 0.34, 0.98, 0x22222E, 0, 2.86, 0)); h.add(box(0.8, 0.36, 0.8, 0x22222E, 0, 3.15, -0.05)); h.add(box(0.5, 0.26, 0.5, 0x22222E, 0, 3.42, -0.12)); h.add(box(1.0, 0.1, 1.0, 0xE8B23A, 0, 2.72, 0)); h.add(box(0.6, 0.7, 0.12, 0x22222E, 0, 2.5, -0.5)); me.add(h); } },
    { name: '🎤 반짝 마이크', put: function () { var m = new T.Group(); m.position.set(0, -0.78, 0.2); m.add(box(0.14, 0.5, 0.14, 0x3A3A44, 0, 0, 0)); m.add(box(0.3, 0.3, 0.3, 0xF7C948, 0, 0.32, 0, true)); armR.add(m); armR.rotation.x = -0.9; micUp = true; } },
    { name: '🌈 색동 소매', put: function () { [armL, armR].forEach(function (ar) { [0xE5484D, 0xF7C948, 0x3FA66B, 0x4F86D9, 0xF48FB1].forEach(function (c, k) { ar.add(box(0.3, 0.13, 0.34, c, 0, -0.12 - k * 0.14, 0)); }); }); } },
    { name: '👛 복주머니', put: function () { var p = pouchMesh(0.6); scene.remove(p); p.position.set(0.62, 0.95, 0.2); me.add(p); } }
  ], micUp = false;
  // 복주머니 (몸통 · 오므린 윗부분 · 금색 끈)
  function pouchMesh(sz, col) {
    var g = new T.Group(), c = col || [0xE5484D, 0x4F86D9, 0x3FA66B, 0xF48FB1, 0x8E5CC8][Math.floor(Math.random() * 5)], s2 = sz || 0.7;
    g.add(box(s2, s2 * 0.85, s2 * 0.8, c, 0, 0, 0)); g.add(box(s2 * 0.82, s2 * 0.2, s2 * 0.66, c, 0, s2 * 0.5, 0));
    g.add(box(s2 * 0.5, s2 * 0.12, s2 * 0.5, 0xE8B23A, 0, s2 * 0.64, 0)); g.add(box(s2 * 0.12, s2 * 0.34, s2 * 0.12, 0xE8B23A, -s2 * 0.18, s2 * 0.8, 0)); g.add(box(s2 * 0.12, s2 * 0.34, s2 * 0.12, 0xE8B23A, s2 * 0.18, s2 * 0.8, 0));
    g.add(box(s2 * 0.34, s2 * 0.34, 0.04, 0xF7C948, 0, 0, s2 * 0.41));
    scene.add(g); return g;
  }
  function giftMesh() { return pouchMesh(0.7); }
  function throwGift(from, to, onLand) { var g = giftMesh(); g.position.copy(from); flying.push({ g: g, a: from.clone(), b: to, t: 0, done: onLand }); }
  function toast(html) { var el = q('.n3__toast'); el.innerHTML = html; el.hidden = false; el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); toastT = 4.2; }
  function santaUpdate(dt, tt) {
    if (!santaL) return;
    var S = santaL.P.g, d = Math.hypot(S.position.x - pos.x, S.position.z - pos.z);
    santaSay.visible = d < 14 && santaL.cool <= 0; santaSay.position.set(S.position.x, S.position.y + 5.6 + Math.sin(tt * 3) * 0.15, S.position.z);
    santaL.cool -= dt; santaL.toss -= dt; if (santaL.stop > 0) santaL.stop -= dt;
    if (d < 4.6 && santaL.cool <= 0) {
      // 나에게 선물
      santaL.stop = 2.2; santaL.cool = 7;
      S.rotation.y = Math.atan2(pos.x - S.position.x, pos.z - S.position.z);
      var gi = gotGifts++;
      var py0 = groundY(pos.x, pos.z);
      throwGift(new T.Vector3(S.position.x, S.position.y + 3, S.position.z), new T.Vector3(pos.x, py0 + 2.6, pos.z), function (g) {
        scene.remove(g); burst(new T.Vector3(pos.x, py0 + 2.6, pos.z));
        if (gi < GIFTS.length) { GIFTS[gi].put(); toast('🐑 <b>큰 양의 복 선물!</b> ' + GIFTS[gi].name + ' 받았어요<span>마을 안에서만 쓰는 장식이에요 · 큰 양에게 또 가 보세요</span>'); }
        else toast('🐑 <b>복 많이 받으세요!</b> 🍡 약과 하나 더! (지금까지 ' + (gi + 1) + '개)<span>마을 안에서만 쓰는 장식이에요</span>');
      });
    } else if (santaL.toss <= 0) {
      // 근처 마을 사람에게 선물 던져 주기
      santaL.toss = 6 + Math.random() * 4;
      var best = null, bd = 13;
      life.forEach(function (L) { if (L === santaL || L.hasGift) return; var gp = L.P.g.getWorldPosition(new T.Vector3()), dd = Math.hypot(gp.x - S.position.x, gp.z - S.position.z); if (dd < bd) { bd = dd; best = L; } });
      if (best) {
        santaL.stop = 1.6; best.hasGift = true; var tp = best.P.g.getWorldPosition(new T.Vector3());
        S.rotation.y = Math.atan2(tp.x - S.position.x, tp.z - S.position.z);
        throwGift(new T.Vector3(S.position.x, S.position.y + 3, S.position.z), new T.Vector3(tp.x, tp.y + 2, tp.z), function (g) {
          scene.remove(g); var h = giftMesh(); scene.remove(h); h.scale.setScalar(0.7); h.position.set(0, -0.7, 0.35); best.P.armL.add(h); best.P.armL.rotation.x = -1.1; best.holding = true;
        });
      }
    }
    for (var i = flying.length - 1; i >= 0; i--) {
      var F = flying[i]; F.t += dt / 0.9; var k = Math.min(1, F.t);
      F.g.position.lerpVectors(F.a, F.b, k); F.g.position.y += Math.sin(k * Math.PI) * 3; F.g.rotation.y += dt * 8;
      if (k >= 1) { flying.splice(i, 1); F.done(F.g); }
    }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) q('.n3__toast').hidden = true; }
  }

  function person(o) {
    var g = new T.Group(), P = { g: g };
    function limb(w, h, d, col, x, y) { var pv = new T.Group(); pv.position.set(x, y, 0); pv.add(box(w, h, d, col, 0, -h / 2, 0)); g.add(pv); return pv; }
    P.legL = limb(0.36, 0.8, 0.38, o.pants || 0x2A1C1E, -0.2, 0.8); P.legR = limb(0.36, 0.8, 0.38, o.pants || 0x2A1C1E, 0.2, 0.8);
    g.add(box(0.95, 0.95, 0.62, o.coat, 0, 1.27, 0));
    P.armL = limb(0.26, 0.85, 0.3, o.coat, -0.6, 1.68); P.armR = limb(0.26, 0.85, 0.3, o.coat, 0.6, 1.68);
    if (o.saek) [P.armL, P.armR].forEach(function (ar) { [0xE5484D, 0xF7C948, 0x3FA66B, 0x4F86D9, 0xF48FB1].forEach(function (c, k) { ar.add(box(0.28, 0.14, 0.32, c, 0, -0.1 - k * 0.14, 0)); }); });
    if (o.skirt) g.add(box(1.1, 0.8, 0.78, o.skirt, 0, 0.62, 0));
    if (o.scarf) g.add(box(1.0, 0.26, 0.68, o.scarf, 0, 1.78, 0));
    g.add(box(0.82, 0.8, 0.8, o.skin || 0xF3D2B5, 0, 2.3, 0));
    g.add(box(0.12, 0.14, 0.05, 0x2A1C1E, -0.18, 2.32, 0.41)); g.add(box(0.12, 0.14, 0.05, 0x2A1C1E, 0.18, 2.32, 0.41));
    if (o.santa) {
      g.add(box(1.0, 0.95, 0.66, 0xFFFFFF, 0, 1.27, 0)); [[-0.36, 1.6], [0.36, 1.0], [0, 1.3]].forEach(function (w2) { g.add(box(0.3, 0.3, 0.1, 0xEDE3D6, w2[0], w2[1], 0.33)); });
      g.add(box(0.16, 0.1, 0.05, 0xFF9FAE, -0.3, 2.14, 0.41)); g.add(box(0.16, 0.1, 0.05, 0xFF9FAE, 0.3, 2.14, 0.41)); g.add(box(0.14, 0.06, 0.05, 0xD0545A, 0, 2.06, 0.41));
      g.add(box(1.0, 0.36, 0.96, 0xFFFFFF, 0, 2.78, 0)); [[-0.32, 0.36], [0.32, 0.36], [0, 0.4]].forEach(function (w2) { g.add(box(0.34, 0.26, 0.34, 0xF6F0E8, w2[0], 2.98, w2[1] - 0.4)); });
      [-1, 1].forEach(function (s2) { g.add(box(0.24, 0.5, 0.26, 0xC9A27A, s2 * 0.52, 2.62, -0.12)); g.add(box(0.24, 0.24, 0.42, 0x9C7653, s2 * 0.56, 2.34, 0.06)); g.add(box(0.32, 0.14, 0.2, 0xF4C9B2, s2 * 0.6, 2.46, 0.2)); });
      g.add(box(1.04, 0.26, 0.7, 0xE5484D, 0, 1.8, 0)); g.add(box(0.28, 0.5, 0.12, 0xC7353A, 0.26, 1.5, 0.37));
      g.add(box(0.95, 1.0, 0.7, 0xE5484D, 0, 1.5, -0.72)); g.add(box(0.6, 0.18, 0.5, 0xE8B23A, 0, 2.08, -0.72)); g.add(box(0.36, 0.36, 0.05, 0xF7C948, 0, 1.45, -1.08));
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
    g.add(box(0.72, 0.6, 1.0, col, 0, 0.62, 0)); g.add(box(0.6, 0.14, 0.84, col2, 0, 0.96, 0)); g.add(box(0.78, 0.3, 0.4, col2, 0, 0.66, -0.12));
    g.add(box(0.46, 0.46, 0.44, 0xFFE9D6, 0, 0.86, 0.62)); g.add(box(0.5, 0.18, 0.4, col, 0, 1.14, 0.58));
    g.add(box(0.26, 0.12, 0.16, 0xF7A6A0, -0.34, 0.94, 0.6)); g.add(box(0.26, 0.12, 0.16, 0xF7A6A0, 0.34, 0.94, 0.6));
    g.add(box(0.08, 0.1, 0.04, 0x2A1C1E, -0.11, 0.9, 0.85)); g.add(box(0.08, 0.1, 0.04, 0x2A1C1E, 0.11, 0.9, 0.85)); g.add(box(0.1, 0.06, 0.04, 0xFF9AA2, -0.17, 0.8, 0.85)); g.add(box(0.1, 0.06, 0.04, 0xFF9AA2, 0.17, 0.8, 0.85));
    g.add(box(0.5, 0.12, 0.12, 0xE0483B, 0, 0.62, 0.48));
    [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]].forEach(function (q) { var pv = new T.Group(); pv.position.set(q[0], 0.36, q[1]); pv.add(box(0.15, 0.36, 0.15, 0x5A2E29, 0, -0.18, 0)); g.add(pv); C.legs.push(pv); });
    var tl = new T.Group(); tl.position.set(0, 0.78, -0.5); tl.add(box(0.22, 0.22, 0.2, col, 0, 0, -0.06)); g.add(tl); C.tail = tl;
    g.scale.setScalar(1.05); return C;
  }
  function smallTree(x, z, sc, seed) {
    var g = new T.Group(); g.position.set(x, groundY(x, z) + 0.15, z); var rr = rnd(seed), a = [], b = [];
    g.add(box(0.5 * sc, 0.8 * sc, 0.5 * sc, 0x5A3A2E, 0, 0.4 * sc, 0));
    [[2.6, 1.2], [2.0, 2.2], [1.3, 3.1], [0.7, 3.8]].forEach(function (L, i) {
      g.add(box(L[0] * sc, 0.9 * sc, L[0] * sc, i % 2 ? 0x3B6E4A : 0x2E5C3E, 0, L[1] * sc, 0));
      g.add(box(L[0] * sc * 0.85, 0.16 * sc, L[0] * sc * 0.85, 0xF7F3F7, 0, (L[1] + 0.5) * sc, 0));
      for (var k = 0; k < 4 + i; k++) { var an = rr() * 6.28, h = L[0] * sc / 2 + 0.06; ((k + i) % 2 ? b : a).push([Math.cos(an) * h * (Math.abs(Math.cos(an)) > 0.7 ? 1 : 0.75), (L[1] - 0.2 + rr() * 0.4) * sc, Math.sin(an) * h * (Math.abs(Math.sin(an)) > 0.7 ? 1 : 0.75), BULB[(k + seed) % BULB.length]]); }
    });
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
  // ---------- 넓어진 마을 (원장님 2026-12-19 "마을을 2배는 더 크게, 여러 가지 돌아다니면서 즐길 수 있도록") ----------
  // 서쪽 설날 장터 거리 · 동쪽 얼음 썰매장 · 남쪽 큰 대문 · 풍물놀이 행렬 · 기념사진 자리 · 마을 곳곳 숨은 복주머니 12개
  function inZone(x, z, pad) {
    if ((Math.abs(Math.abs(x) - 34) < 3 + pad && z > -52 && z < 50) || (Math.abs(z - 47) < 2.5 + pad && Math.abs(x) < 85) || (Math.abs(z + 49) < 2.5 + pad && Math.abs(x) < 40)) return true; // 언덕을 도는 길
    for (var zi = 0; zi < ZONES.length; zi++) if (Math.hypot(x - ZONES[zi][0], z - ZONES[zi][1]) < ZONES[zi][2] + pad) return true;
    return (x > -68 - pad && x < -48 + pad && z > -10 - pad && z < 50 + pad) || Math.hypot(x - ICE.x, z - ICE.z) < ICE.r + 4 + pad || (Math.abs(x) < 9 + pad && z > 60 && z < 104) || Math.hypot(x - 14, z - 82) < 4 + pad;
  }
  // 넓어진 땅을 채우는 동네 (원장님 2026-12-19 "넓어진 만큼 다 채워져야 되는데 다 맨땅이야") [x, z, 반지름]
  var ZONES = [[-54, -27, 17], [54, -27, 17], [0, -80, 15], [-28, 82, 14], [-52, 100, 11], [42, 86, 12], [26, 102, 5], [62, 70, 8], [86, 42, 10], [-86, 48, 10], [0, -100, 8], [0, -50, 6], [54, -4, 8], [68, -7, 5], [41, -8, 5]];
  function onIce() { return Math.hypot(pos.x - ICE.x, pos.z - ICE.z) < ICE.r - 0.4; }
  function zoneSign(text, col, x, z, h) { var sg = sign2(text, col, 5.6); sg.position.set(x, (h || 0) + 6.2, z); scene.add(sg); }
  function snowman(x, z, s) {
    var g = new T.Group(); g.position.set(x, 0, z);
    g.add(box(1.8 * s, 1.6 * s, 1.8 * s, 0xFFFFFF, 0, 0.8 * s, 0)); g.add(box(1.3 * s, 1.2 * s, 1.3 * s, 0xFFFFFF, 0, 2.2 * s, 0));
    g.add(box(0.18 * s, 0.18 * s, 0.1, 0x2A1C1E, -0.28 * s, 2.4 * s, 0.66 * s)); g.add(box(0.18 * s, 0.18 * s, 0.1, 0x2A1C1E, 0.28 * s, 2.4 * s, 0.66 * s)); g.add(box(0.16 * s, 0.16 * s, 0.5 * s, 0xF28C28, 0, 2.15 * s, 0.85 * s));
    g.add(box(1.4 * s, 0.3 * s, 1.4 * s, 0xC8473B, 0, 1.62 * s, 0)); g.add(box(1.1 * s, 0.7 * s, 1.1 * s, 0x22222E, 0, 3.15 * s, 0)); g.add(box(1.5 * s, 0.12 * s, 1.5 * s, 0x22222E, 0, 2.82 * s, 0));
    scene.add(g); obstacles.push({ x: x, z: z, r: 1.3 * s }); return g;
  }
  function buildExpand() {
    // 남쪽 입구 길을 더 길게 + 큰 대문 (솟을대문)
    scene.add(box(PATH * 2 + 1, 0.1, 40, 0xD9C8AE, 0, 0.05, 84));
    var gt = new T.Group(); gt.position.set(0, 0, 70);
    [-1, 1].forEach(function (sx) { gt.add(box(0.9, 6.6, 0.9, 0xA8322C, sx * 4.6, 3.3, 0)); gt.add(box(1.3, 0.5, 1.3, 0x5A3E3F, sx * 4.6, 0.25, 0)); obstacles.push({ x: sx * 4.6, z: 70, r: 0.8 }); });
    gt.add(box(10.6, 0.7, 1.1, 0x7A2E26, 0, 6.3, 0)); gt.add(box(12.4, 0.5, 3, 0x2E3742, 0, 7.2, 0)); gt.add(box(11.2, 0.5, 2.4, 0x3E4A56, 0, 7.65, 0)); gt.add(box(13.2, 0.3, 0.5, 0x2E3742, 0, 7.05, 1.5)); gt.add(box(13.2, 0.3, 0.5, 0x2E3742, 0, 7.05, -1.5));
    for (var k = 0; k < 6; k++) gt.add(box(1.4, 0.5, 0.2, BULB[k % 5], -4.2 + k * 1.68, 5.6, 0.6, true));
    var gs = new T.Mesh(new T.PlaneGeometry(5.4, 1.4), new T.MeshBasicMaterial({ map: canvasTex(400, 104, function (c, W, H) { c.fillStyle = '#FFF4DC'; c.fillRect(0, 0, W, H); c.strokeStyle = '#C8473B'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#3E2C2E'; c.font = 'bold 50px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐑 설날 마을', W / 2, H / 2 + 3); }), side: T.DoubleSide }));
    gs.material.map.minFilter = T.LinearFilter; gs.position.set(0, 6.3, 0.62); gt.add(gs); scene.add(gt);
    // 입구 길 청사초롱
    var lt = glowTex('255,200,120'), la = [], lb2 = [];
    [62, 76, 90].forEach(function (lz) { [-1, 1].forEach(function (sg) { var x = sg * (PATH + 1.2); scene.add(box(0.35, 4.4, 0.35, 0x3E2C2E, x, 2.2, lz)); scene.add(box(0.9, 0.5, 0.9, 0xE5484D, x, 4.9, lz, true)); scene.add(box(0.9, 0.45, 0.9, 0x3F6FC0, x, 4.42, lz, true)); var gl = new T.Sprite(new T.SpriteMaterial({ map: lt, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl.position.set(x, 4.7, lz); gl.scale.set(5, 5, 1); scene.add(gl); obstacles.push({ x: x, z: lz, r: 0.6 }); lampSpots.push([x, lz]); }); bulbLine([-(PATH + 1.2), 5.3, lz], [PATH + 1.2, 5.3, lz], 0.7, 0.55, la, lb2, lz); });
    addBulbs(scene, la, lb2, 0.3);
    mapMarks.push({ x: 0, z: 70, s: 5, c: '#A8322C', t: '대문' });
    // 풍물놀이 행렬 (꽹과리 · 장구 · 북 · 징 · 소고, 입구 길을 오르내림)
    var BAND = [[0xFFFFFF, 0xC8473B, 'kk'], [0xFFFFFF, 0x3F6FC0, 'jg'], [0xFFFFFF, 0xF7C948, 'buk'], [0xFFFFFF, 0x3FA66B, 'jing'], [0xFFFFFF, 0xF48FB1, 'sogo']], hats = [];
    BAND.forEach(function (b, i) {
      var P = person({ coat: b[0], hair: 0x2A1C1E, scarf: b[1], s: 0.95 }); scene.add(P.g);
      var hat = new T.Group(); hat.position.set(0, 3.2, 0); hat.add(box(0.9, 0.36, 0.9, 0x22222E)); var rib = new T.Group(); rib.position.y = 0.4; rib.add(box(0.08, 0.08, 2.4, 0xFFFFFF, 0, 0, 1.2)); hat.add(rib); P.g.add(hat); hats.push(rib);
      if (b[2] === 'jg') { P.g.add(box(0.9, 0.5, 0.5, 0xC8473B, 0, 1.6, 0.6)); P.g.add(box(0.3, 0.3, 0.3, 0xF7C948, 0, 1.6, 0.6)); }
      else if (b[2] === 'buk') { var dr = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.6, 12), new T.MeshLambertMaterial({ color: 0xC8473B })); dr.rotation.x = Math.PI / 2; dr.position.set(0, 1.6, 0.7); P.g.add(dr); }
      else if (b[2] === 'jing' || b[2] === 'kk') { var ds = new T.Mesh(new T.CylinderGeometry(b[2] === 'jing' ? 0.6 : 0.36, b[2] === 'jing' ? 0.6 : 0.36, 0.08, 14), new T.MeshLambertMaterial({ color: 0xE8B23A })); ds.rotation.x = Math.PI / 2; ds.position.set(0.3, 1.9, 0.55); P.g.add(ds); }
      else P.g.add(box(0.5, 0.5, 0.2, 0xF7C948, 0.3, 1.8, 0.55));
      life.push({ kind: 'line', P: P, a: [-1.6, 98 - i * 2.2], b: [-1.6, 50 - i * 2.2], u: 0, dir: 1, spd: 1.8, ph: i * 0.9, holding: 1 });
    });
    funs.push(function (dt, tt) { hats.forEach(function (r, i) { r.rotation.y = tt * 6 + i; }); });
    // 기념사진 자리 (포토존)
    var ph = new T.Group(); ph.position.set(14, 0, 82);
    [-1, 1].forEach(function (sx) { ph.add(box(0.5, 4.8, 0.5, 0xC8473B, sx * 2.3, 2.4, 0)); obstacles.push({ x: 14 + sx * 2.3, z: 82, r: 0.5 }); });
    ph.add(box(5.2, 0.5, 0.5, 0xC8473B, 0, 4.9, 0)); for (var f = 0; f < 5; f++) ph.add(box(0.6, 0.6, 0.6, BULB[f], -2 + f, 5.4, 0, true));
    var phs = new T.Mesh(new T.PlaneGeometry(4.6, 1.1), new T.MeshBasicMaterial({ map: canvasTex(400, 96, function (c, W, H) { c.fillStyle = '#F7C948'; c.fillRect(0, 0, W, H); c.fillStyle = '#3E2C2E'; c.font = 'bold 44px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2027 정미년 📸', W / 2, H / 2 + 3); }), side: T.DoubleSide }));
    phs.material.map.minFilter = T.LinearFilter; phs.position.set(0, 4.25, 0.3); ph.add(phs); scene.add(ph);
    mapMarks.push({ x: 14, z: 82, s: 3, c: '#F7C948', t: '놀이' });
    // 서쪽 설날 장터 거리
    scene.add(box(10, 0.1, 58, 0xD9C8AE, -58, 0.05, 20));
    var SH = [['호떡', 0xE8902A, [0xC98A3E, 0x8A5A3A, 0xC98A3E]], ['붕어빵 🐟', 0xC8473B, [0xD9A35A, 0xD9A35A, 0xD9A35A]], ['엿 · 강정', 0xF7C948, [0xFFF4DC, 0xE8B23A, 0xFFF4DC]], ['연 가게 🪁', 0x4F86D9, [0xE5484D, 0x4F86D9, 0x3FA66B]],
      ['복조리', 0x3FA66B, [0xC9A24A, 0xC9A24A, 0xC9A24A]], ['한복 대여', 0xF48FB1, [0xE5484D, 0xF48FB1, 0x8E5CC8]], ['수정과', 0x8A5A3A, [0x8A3A2A, 0xC98A3E, 0x8A3A2A]], ['어묵 · 떡볶이', 0xE5484D, [0xE5484D, 0xF3E2C0, 0xE5484D]]];
    SH.forEach(function (S2, i) { var west = i % 2 === 0, z = 2 + Math.floor(i / 2) * 11; stall(west ? -63.6 : -52.4, z, west ? Math.PI / 2 : -Math.PI / 2, S2[1], S2[0], S2[2], 20 + i); });
    var ma = [], mb = []; [-3, 8, 19, 30, 41].forEach(function (z, i) { [-1, 1].forEach(function (sg) { scene.add(box(0.3, 5, 0.3, 0x3E2C2E, -58 + sg * 4.2, 2.5, z)); obstacles.push({ x: -58 + sg * 4.2, z: z, r: 0.5 }); }); bulbLine([-62.2, 5, z], [-53.8, 5, z], 0.8, 0.55, ma, mb, i); }); addBulbs(scene, ma, mb, 0.3);
    zoneSign('🏮 설날 장터 거리', '#C8473B', -58, 46); zoneSign('🏮 설날 장터 거리', '#C8473B', -58, -6);
    var SHOP = [{ coat: 0xE87C8A, hair: 0x5A3A2E, longHair: 1, muff: 0xFFFFFF }, { coat: 0x3E6FB0, hair: 0x2A1C1E, hat: 0x2E7D5B }, { coat: 0xF2C94C, hair: 0x6B4A3A, saek: 1 }, { coat: 0x8E6CC8, hair: 0x2A1C1E, longHair: 1, scarf: 0xFF8AD8 }, { coat: 0x2E7D5B, hair: 0x3A2A22, hat: 0xD62B35 }, { coat: 0xFFFFFF, hair: 0x5A3A2E, longHair: 1, scarf: 0xD62B35, skirt: 0xE5484D }];
    SHOP.forEach(function (o, i) { var P = person(o); scene.add(P.g); var xx = -59.6 + (i % 3) * 1.6; life.push({ kind: 'line', P: P, a: [xx, -2 + (i * 7) % 12], b: [xx, 44 - (i * 5) % 10], u: (i * 0.29) % 1, dir: i % 2 ? 1 : -1, spd: 1.6 + (i % 3) * 0.35, ph: i, holding: i % 2 }); });
    mapMarks.push({ x: -58, z: 20, s: 6, c: '#C8473B', t: '장터' });
    // 동쪽 얼음 썰매장 (밟으면 미끄러져요)
    var ice = new T.Mesh(new T.CylinderGeometry(ICE.r, ICE.r, 0.1, 40), new T.MeshLambertMaterial({ color: 0x9FD3EE })); ice.position.set(ICE.x, 0.06, ICE.z); scene.add(ice);
    var shine = []; for (var sh2 = 0; sh2 < 26; sh2++) { var sa = sh2 * 2.4, sr = 2 + (sh2 * 37 % 9); shine.push([ICE.x + Math.cos(sa) * sr, 0.13, ICE.z + Math.sin(sa) * sr, 0xFFFFFF, 1.4, 0.04, 0.3]); } scene.add(voxels(shine, 1, true));
    var bank = []; for (var bk = 0; bk < 48; bk++) { var ba = bk / 48 * Math.PI * 2; if (Math.abs(ba - Math.PI * 0.8) < 0.25) continue; bank.push([ICE.x + Math.cos(ba) * (ICE.r + 0.8), 0.35, ICE.z + Math.sin(ba) * (ICE.r + 0.8), bk % 2 ? 0xFFFFFF : 0xF1ECE4, 1.6, 0.7, 1.6]); } scene.add(voxels(bank, 1));
    var pond = new T.Group(); pond.position.set(ICE.x, 0.1, ICE.z); scene.add(pond);
    [[5, 0.2, 1], [8, 1.9, -1], [3.4, 3.6, 1], [9.4, 4.8, -1]].forEach(function (sk, i) { var P = person(hb(i, i % 2 ? 1 : 0.85)); pond.add(P.g); P.g.rotation.z = 0.1; life.push({ kind: 'walk', P: P, r: sk[0], ang: sk[1], dir: sk[2], spd: 3.2 + i * 0.4, ph: i * 1.3, wave: i === 2 }); });
    snowman(ICE.x + 15.5, ICE.z - 6, 1); snowman(ICE.x + 14, ICE.z + 8, 0.8); snowman(ICE.x - 15, ICE.z + 10, 0.9);
    zoneSign('⛸ 얼음 썰매장', '#4F86D9', ICE.x - 15, ICE.z + 4);
    mapMarks.push({ x: ICE.x, z: ICE.z, s: 4, c: '#9FD0EA', t: '썰매장' });
    buildFill();
    // 마을 곳곳 숨은 복주머니 (12개 · 다 찾으면 축하)
    try { huntDone = JSON.parse(localStorage.getItem('leesh_ny_pouch') || '{}') || {}; } catch (e) { huntDone = {}; }
    [[-58, 40], [58, 40], [0, 96], [20, 88], [72, 8], [-74, -2], [42, 62], [-42, 62], [-36, -52], [36, -52], [-14, 17], [8, -27]].forEach(function (pp, i) {
      for (var tr = 0; tr < 40 && blocked(pp[0], pp[1]); tr++) { var ta = tr * 2.4, td = 1 + tr * 0.35, h1 = groundY(pp[0], pp[1]), nx = pp[0] + Math.cos(ta) * td, nz = pp[1] + Math.sin(ta) * td; if (Math.abs(groundY(nx, nz) - h1) < 0.3 && !blocked(nx, nz)) { pp = [nx, nz]; break; } } // 물건 안에 숨지 않게
      var g3 = new T.Group(), y = groundY(pp[0], pp[1]); g3.position.set(pp[0], y + 1.3, pp[1]);
      var pc = pouchMesh(0.9, [0xE5484D, 0xF7C948, 0x8E5CC8, 0x3F6FC0][i % 4]); scene.remove(pc); pc.position.set(0, 0, 0); g3.add(pc);
      var gl2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,214,110'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl2.scale.set(3.6, 3.6, 1); g3.add(gl2);
      g3.visible = !huntDone[i]; g3.userData.far = true; scene.add(g3); POUCH.push({ g: g3, x: pp[0], z: pp[1], y: y, i: i });
    });
  }
  function hanokTown(cx, cz, cols, rows, gx, gz, seed, face) {
    var r = rnd(seed), WALL = [0xF6EEDF, 0xF4EADB, 0xF2E7D5, 0xF8F1E4], ROOF = [0x3E4A56, 0x46525E, 0x3A4552, 0x4A4E5A];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = cx + (i - (cols - 1) / 2) * gx + (r() - 0.5) * 1.5, z = cz + (j - (rows - 1) / 2) * gz + (r() - 0.5) * 1.2, w = 5.5 + r() * 2.5, d = 4.6 + r() * 1.6;
      houseOf([x, z, w, 4.4 + r() * 1.2, d, WALL[(i + j) % 4], ROOF[(i * 3 + j) % 4], 0, face || 0]);
      if (r() < 0.6) { var jx = x + (r() < 0.5 ? -1 : 1) * (w / 2 + 1.6), jz = z + d / 2 + 0.5; for (var k = 0; k < 3; k++) { var jar = box(0.7, 0.8, 0.7, [0x6B3A22, 0x7A4228, 0x5E321E][k], jx + (k - 1) * 0.8, 0.4, jz); scene.add(jar); scene.add(box(0.5, 0.15, 0.5, 0xF7F3F7, jx + (k - 1) * 0.8, 0.88, jz)); } }
    }
    // 동네 가운데 우물
    var wg = new T.Group(); wg.position.set(cx, 0, cz + (rows > 1 ? 0 : gz * 0.7));
    wg.add(box(2.2, 1.0, 2.2, 0x8C8274, 0, 0.5, 0)); wg.add(box(1.6, 0.1, 1.6, 0x3A5A7A, 0, 1.0, 0)); [-1, 1].forEach(function (sx) { wg.add(box(0.2, 2.4, 0.2, 0x7A4E30, sx * 1.0, 1.2, 0)); }); wg.add(box(2.4, 0.5, 1.4, 0x3E4A56, 0, 2.6, 0)); wg.add(box(2.6, 0.2, 1.5, 0xF7F3F7, 0, 2.9, 0));
    scene.add(wg); obstacles.push({ x: wg.position.x, z: wg.position.z, r: 1.4 });
  }
  // 한옥 동네 안 풍경 (원장님 2026-12-19 "동네 안에 왜 집밖에 없어"): 화로 · 딱지치기 · 술래잡기 · 빨랫줄 · 평상 · 감나무 · 장작 · 굴뚝 연기 · 오가는 사람
  function townLife(cx, cz, sd) {
    function at(dx, dz) { return [cx + dx, cz + dz]; }
    // 마당 흙바닥
    scene.add(box(34, 0.08, 7, 0xD8C3A0, cx, 0.04, cz));
    // 화로 + 손 녹이는 사람들
    var b0 = at(-6, 0), fire = new T.Group(); fire.position.set(b0[0], 0, b0[1]);
    fire.add(box(1.2, 0.8, 1.2, 0x4A4E5A, 0, 0.4, 0)); fire.add(box(0.9, 0.2, 0.9, 0xF28C28, 0, 0.85, 0, true)); fire.add(box(0.5, 0.25, 0.5, 0xFFD23F, 0, 1.0, 0, true));
    var fg = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,150,60'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); fg.position.y = 1.2; fg.scale.set(3.4, 3.4, 1); fire.add(fg);
    [[0, 1.5, Math.PI], [1.4, -0.6, -Math.PI * 0.6], [-1.4, -0.6, Math.PI * 0.6]].forEach(function (pp, i) { var P = person(hb(i + sd, i === 2 ? 0.8 : 1)); P.g.position.set(pp[0], 0, pp[1]); P.g.rotation.y = pp[2]; P.armL.rotation.x = P.armR.rotation.x = -1.2; fire.add(P.g); life.push({ kind: 'idle', P: P, ph: i + sd }); });
    scene.add(fire); obstacles.push({ x: b0[0], z: b0[1], r: 2.1 });
    funs.push(function (dt, tt) { fg.scale.setScalar(3.2 + Math.sin(tt * 9 + sd) * 0.4); });
    if (sd) manduTable(at(6, 0)); else {
    // 딱지치기 (한 아이가 내려치면 딱지가 뒤집힘)
    var b1 = at(6, 0), dk = new T.Group(); dk.position.set(b1[0], 0, b1[1]);
    var k1 = person(hb(sd + 3, 0.75)), k2 = person(hb(sd + 4, 0.75)); k1.g.position.set(-1, 0, 0); k1.g.rotation.y = Math.PI / 2; k2.g.position.set(1.1, 0, 0); k2.g.rotation.y = -Math.PI / 2; dk.add(k1.g); dk.add(k2.g);
    var dd = new T.Group(); dd.position.set(0, 0.08, 0); dd.add(box(0.6, 0.06, 0.6, 0x4F86D9)); dd.add(box(0.6, 0.06, 0.6, 0xE5484D, 0, -0.06, 0)); dk.add(dd); scene.add(dk); obstacles.push({ x: b1[0], z: b1[1], r: 1.8 });
    funs.push(function (dt, tt) { var u = (tt * 0.8 + sd) % 2, who = u < 1 ? k1 : k2, other = u < 1 ? k2 : k1, f = u % 1; who.armR.rotation.x = f < 0.4 ? -2.6 + f * 6 : -0.2; other.armR.rotation.x = 0; who.legL.rotation.x = who.legR.rotation.x = -0.8; other.legL.rotation.x = other.legR.rotation.x = -0.8; dd.rotation.z = f > 0.4 && f < 0.6 ? (f - 0.4) * Math.PI * 5 : (f >= 0.6 ? Math.PI * (Math.floor(u) % 2 ? 0 : 1) : dd.rotation.z); dd.position.y = f > 0.4 && f < 0.6 ? 0.08 + Math.sin((f - 0.4) * Math.PI * 5) * 0.6 : 0.08; });
    var ds2 = sign2('🎴 딱지치기', '#4F86D9'); ds2.position.set(b1[0], 4.4, b1[1]); scene.add(ds2); }
    // 우물 둘레 술래잡기 (아이 둘이 빙글빙글)
    var tg = new T.Group(); tg.position.set(cx, 0, cz); scene.add(tg);
    [0, 1].forEach(function (i) { var P = person(hb(sd + 5 + i, 0.72)); tg.add(P.g); life.push({ kind: 'walk', P: P, r: 2.7, ang: i * 2.4, dir: 1, spd: 3.4 + i * 0.3, ph: i, wave: i === 0 }); });
    // 빨랫줄 (색동 옷이 바람에 흔들)
    var cl = new T.Group(), c0 = at(-18.5, 0); cl.position.set(c0[0], 0, c0[1]);
    [-4, 4].forEach(function (zz) { cl.add(box(0.2, 3.2, 0.2, 0x7A4E30, 0, 1.6, zz)); obstacles.push({ x: c0[0], z: c0[1] + zz, r: 0.4 }); }); cl.add(box(0.05, 0.05, 8, 0xEDE3D6, 0, 3.0, 0));
    var cloths = [];
    [0xE5484D, 0xF7C948, 0x3FA66B, 0x4F86D9, 0xFFFFFF, 0xF48FB1].forEach(function (c, i) { var w = new T.Group(); w.position.set(0, 3.0, -3 + i * 1.2); w.add(box(0.12, 1.0, 0.9, c, 0, -0.5, 0)); cl.add(w); cloths.push(w); });
    scene.add(cl); funs.push(function (dt, tt) { cloths.forEach(function (w, i) { w.rotation.z = Math.sin(tt * 2.2 + i * 0.7 + sd) * 0.25; }); });
    // 평상 + 이야기 나누는 할머니 · 할아버지
    var pb = at(19.5, 2), ps = new T.Group(); ps.position.set(pb[0], 0, pb[1]);
    ps.add(box(3.4, 0.25, 2.4, 0xA8784E, 0, 0.75, 0)); [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]].forEach(function (q) { ps.add(box(0.2, 0.75, 0.2, 0x7A4E30, q[0], 0.37, q[1])); }); ps.add(box(0.8, 0.1, 0.8, 0xC8473B, 0, 0.92, 0)); ps.add(box(0.3, 0.25, 0.3, 0xFFF4DC, 0, 1.08, 0));
    [[-0.9, 0, Math.PI / 2, { coat: 0x8E5CC8, hair: 0xD9D4CC, skin: 0xF0CDB0, s: 0.95 }], [0.9, 0, -Math.PI / 2, { coat: 0x2E7D5B, hair: 0xD9D4CC, hat: 0x22222E, s: 0.95 }]].forEach(function (c, i) { var P = person(c[3]); P.g.position.set(c[0], 0.85, c[1]); P.g.rotation.y = c[2]; sitP(P); ps.add(P.g); life.push({ kind: 'sit', P: P, ph: i + sd }); });
    scene.add(ps); obstacles.push({ x: pb[0], z: pb[1], r: 2.1 });
    var ss2 = sign2('🙇 세배하기', '#8E5CC8'); ss2.position.set(pb[0], 4.6, pb[1]); scene.add(ss2);
    // 감나무 (까치밥 감이 주렁주렁)
    [at(-19, 11), at(19, -11.5)].forEach(function (tp, i) {
      var t = new T.Group(); t.position.set(tp[0], 0, tp[1]); t.add(box(0.6, 3, 0.6, 0x5A3A2E, 0, 1.5, 0));
      [[-1, 3.2, 0, 2.6], [1, 3.4, 0.5, 2.4], [0, 4.2, -0.4, 2.8]].forEach(function (b) { var br = box(0.25, b[3], 0.25, 0x5A3A2E, b[0] * 0.6, b[1], b[2]); br.rotation.z = -b[0] * 0.5; t.add(br); });
      for (var k = 0; k < 9; k++) t.add(box(0.32, 0.32, 0.32, 0xF28C28, Math.cos(k * 2.1) * (1 + (k % 3) * 0.5), 4 + (k % 3) * 0.6, Math.sin(k * 2.1) * (0.8 + (k % 2) * 0.5), true));
      t.add(box(2.6, 0.2, 1.6, 0xF7F3F7, 0, 5.1, 0)); scene.add(t); obstacles.push({ x: tp[0], z: tp[1], r: 1 });
    });
    // 장작더미
    var wp = at(16, -12), wg = new T.Group(); wg.position.set(wp[0], 0, wp[1]); for (var y = 0; y < 3; y++) for (var x = 0; x < 4 - y; x++) { var lg = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 2, 6), new T.MeshLambertMaterial({ color: y % 2 ? 0x8A5A3A : 0x9C6A44 })); lg.rotation.x = Math.PI / 2; lg.position.set(-0.75 + x * 0.5 + y * 0.25, 0.25 + y * 0.45, 0); wg.add(lg); } wg.add(box(2.2, 0.15, 2.2, 0xF7F3F7, 0, 1.45, 0)); scene.add(wg); obstacles.push({ x: wp[0], z: wp[1], r: 1.4 });
    // 굴뚝 연기
    var smokes = [[-11, -9], [0, 3.5], [11, -9]].map(function (o, i) { var sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex('245,240,235'), transparent: true, depthWrite: false, opacity: 0.5 })); sp.position.set(cx + o[0] + 2, 7, cz + o[1]); sp.scale.set(2, 2, 1); scene.add(sp); return sp; });
    funs.push(function (dt, tt) { smokes.forEach(function (sp, i) { var u = (tt * 0.35 + i * 0.33) % 1; sp.position.y = 7 + u * 4; sp.material.opacity = 0.55 * (1 - u); sp.scale.setScalar(1.6 + u * 2.4); }); });
    // 동네를 오가는 사람 (마당 · 앞길)
    [[[cx - 15, cz + 1.8], [cx + 15, cz + 1.8]], [[cx - 16, cz + 13.5], [cx + 16, cz + 13.5]], [[cx - 16, cz - 13.5], [cx + 14, cz - 13.5]]].forEach(function (L, i) { var P = person(hb(sd + i + 9, i ? 1 : 0.9)); scene.add(P.g); life.push({ kind: 'line', P: P, a: L[0], b: L[1], u: (i * 0.37 + sd * 0.1) % 1, dir: i % 2 ? -1 : 1, spd: 1.6 + i * 0.3, ph: i + sd, holding: i === 1 }); });
  }
  // 동쪽 한옥 동네만의 놀이 (사용자 2026-12-29 "동쪽 한옥마을은 사람이랑 집만 있고 컨텐츠가 없네"): 만두 빚기 · 장구 장단 · 아기 양 숨바꼭질 · 소원 돌탑
  function manduTable(p) {
    var g = new T.Group(); g.position.set(p[0], 0, p[1]); scene.add(g); obstacles.push({ x: p[0], z: p[1], r: 2 }); mapMarks.push({ x: p[0], z: p[1], s: 3, c: '#E8902A', t: '놀이' });
    g.add(box(3, 0.2, 1.7, 0xA8784E, 0, 0.95, 0)); [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]].forEach(function (q) { g.add(box(0.18, 0.9, 0.18, 0x7A4E30, q[0], 0.45, q[1])); });
    g.add(box(1.1, 0.08, 1.0, 0xE9C98F, -0.8, 1.09, 0)); for (var i = 0; i < 6; i++) { g.add(box(0.26, 0.14, 0.2, 0xFFFFFF, -1.1 + (i % 3) * 0.32, 1.2, i < 3 ? -0.2 : 0.2)); }
    g.add(box(0.5, 0.22, 0.5, 0x3F6FC0, 0.1, 1.16, 0.3)); g.add(box(0.4, 0.1, 0.4, 0x8FBF6A, 0.1, 1.3, 0.3)); // 만두 속
    [0, 1].forEach(function (k) { var st = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.32, 14), new T.MeshLambertMaterial({ color: k ? 0xD9A35A : 0xC98A3E })); st.position.set(0.95, 1.22 + k * 0.34, -0.1); g.add(st); });
    var sm = [0, 1].map(function () { var sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,250,245'), transparent: true, depthWrite: false, opacity: 0.5 })); g.add(sp); return sp; });
    var mk = [[-0.9, -1.55, 0, 4, 1], [0.7, -1.55, 0, 1, 0.8]].map(function (c) { var P = person(hb(c[3], c[4])); P.g.position.set(c[0], 0, c[1]); P.g.rotation.y = c[2]; g.add(P.g); return P; });
    funs.push(function (dt, tt) {
      sm.forEach(function (sp, k) { var u = (tt * 0.45 + k * 0.5) % 1; sp.position.set(0.95, 1.9 + u * 1.8, -0.1); sp.scale.setScalar(0.8 + u * 1.4); sp.material.opacity = 0.55 * (1 - u); });
      mk.forEach(function (P, k) { P.armL.rotation.x = -1.1 + Math.sin(tt * 6 + k) * 0.18; P.armR.rotation.x = -1.1 - Math.sin(tt * 6 + k) * 0.18; });
    });
    var sg = sign2('🥟 만두 빚기', '#E8902A'); sg.position.set(0, 4.4, 0); g.add(sg);
  }
  function janggu() { // 장구 (양쪽 북통 + 가는 허리)
    var g = new T.Group(), red = new T.MeshLambertMaterial({ color: 0xB8332C }), skin = new T.MeshLambertMaterial({ color: 0xFFF4DC });
    [-1, 1].forEach(function (sx) { var c = new T.Mesh(new T.CylinderGeometry(sx < 0 ? 0.5 : 0.18, sx < 0 ? 0.18 : 0.5, 0.7, 14), red); c.rotation.z = -Math.PI / 2; c.position.x = sx * 0.42; g.add(c); var h = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 0.08, 14), skin); h.rotation.z = Math.PI / 2; h.position.x = sx * 0.8; g.add(h); });
    g.add(box(0.3, 0.3, 0.3, 0xF7C948)); return g;
  }
  var SEEK = null, TOWER = null;
  function buildEast() {
    // 장구 마당 (셋이 앉아 장단을 침)
    var g = spot(54, -4, '🥁 장구 장단 치기', '#B8332C', 3.4);
    g.add(box(7, 0.1, 5.4, 0xB8433A, 0, 0.02, 0)); g.add(box(6.5, 0.11, 4.9, 0xE9C98F, 0, 0.03, 0));
    var pl = [-2, 0, 2].map(function (x, i) { var P = person(hb(i + 2, 0.95)); P.g.position.set(x, 0.1, -0.5); sitP(P); g.add(P.g); var j = janggu(); j.position.set(x, 0.75, 0.55); j.scale.setScalar(0.95); g.add(j); return P; });
    funs.push(function (dt, tt) { var u = (tt * 1.5) % 4, hits = [0, 1, 1.5, 2, 2.5, 3]; pl.forEach(function (P, i) { var k = 0; hits.forEach(function (h, n) { var d = u - h; if (d >= 0 && d < 0.22) k = 1 - d / 0.22; }); P.armL.rotation.x = -1.0 - (Math.floor(u) % 2 ? 0.2 : k * 0.7); P.armR.rotation.x = -1.0 - (Math.floor(u) % 2 ? k * 0.7 : 0.2); }); });
    // 소원 돌탑 (누를 때마다 돌 하나)
    g = spot(68, -7, '🪨 소원 돌탑', '#5A6A72', 1.7);
    [[-1.5, 0.6, 3], [1.5, 0.3, 4]].forEach(function (q, qi) { for (var k = 0; k < q[2]; k++) { var w = 1.1 - k * 0.24; g.add(box(w, 0.34, w, [0x9A928A, 0xB5AA9B, 0x857D74][(k + qi) % 3], q[0], 0.17 + k * 0.34, q[1])); } });
    var pile = new T.Group(); g.add(pile); TOWER = { g: pile, n: 0 }; try { TOWER.n = Math.min(9, +localStorage.getItem('leesh_ny_tower') || 0); } catch (e) {} for (var i = 0; i < TOWER.n; i++) towerStone(i);
    // 아기 양 숨바꼭질 (술래 표지판 앞에서 시작 → 동네에 숨은 아기 양 5마리 찾기)
    g = spot(41, -8, '🐑 아기 양 숨바꼭질', '#3FA66B', 1.6);
    var kid = person(hb(1, 0.8)); g.add(kid.g); kid.armL.rotation.x = kid.armR.rotation.x = -2.3; funs.push(function (dt, tt) { kid.g.rotation.y = Math.sin(tt * 0.8) * 0.5; });
    var hide = [[36.5, -38], [43, -39.5], [59.5, -38.5], [70.5, -37], [76.5, -31], [70.5, -20], [59.5, -20], [48.5, -20], [38, -25], [48.5, -33.5], [77, -20], [64, -9]], lambs = [];
    for (var L = 0; L < 5; L++) { var C = catMesh(0xFFFFFF, 0xF6EEE2); C.g.scale.setScalar(1.25); var w2 = new T.Group(); w2.add(C.g); w2.userData.far = true; w2.visible = false; scene.add(w2); lambs.push({ g: w2, C: C, on: false }); }
    SEEK = { hide: hide, lambs: lambs, on: false, t: 0, n: 0 };
  }
  function towerStone(i) { var w = 1.5 - i * 0.13, b = box(w, 0.32, w * 0.9, [0x9A928A, 0xB5AA9B, 0x857D74, 0xA89E92][i % 4], (i % 2 ? 1 : -1) * 0.05, 0.16 + i * 0.32, 0); b.rotation.y = i * 0.7; b.userData.keep = true; TOWER.g.add(b); return b; }
  function doTower() {
    if (TOWER.n >= 9) { while (TOWER.g.children.length) TOWER.g.remove(TOWER.g.children[0]); TOWER.n = 0; }
    towerStone(TOWER.n); TOWER.n++; try { localStorage.setItem('leesh_ny_tower', TOWER.n); } catch (e) {}
    hop(); burst(new T.Vector3(68, 0.6 + TOWER.n * 0.32, -7));
    toast(TOWER.n >= 9 ? '🎉 소원 돌탑 9층 완성!<br>마음속 소원이 꼭 이뤄질 거예요 🙏' : '🪨 돌 하나를 올렸어요 <b>' + TOWER.n + ' / 9층</b><br>마음속으로 소원을 빌어 보세요');
  }
  function seekStart() {
    var S = SEEK, L = S.hide.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; }
    S.lambs.forEach(function (m, k) {
      var p = L[k], q2 = p; for (var tr = 0; tr < 40 && blocked(q2[0], q2[1]); tr++) q2 = [p[0] + Math.cos(tr * 2.4) * (0.6 + tr * 0.12), p[1] + Math.sin(tr * 2.4) * (0.6 + tr * 0.12)]; // 물건 안에 숨지 않게
      m.x = q2[0]; m.z = q2[1]; m.on = true; m.g.position.set(m.x, 0.1, m.z); m.g.rotation.y = Math.random() * 6; m.g.visible = true;
    });
    S.on = true; S.t = 60; S.n = 0; S.shown = ''; q('.n3__seek').hidden = false; q('.n3__title').classList.add('is-fold');
    toast('🐑 "꼭꼭 숨어라~ 머리카락 보일라!"<br>한옥 동네에 숨은 아기 양 <b>5마리</b>를 60초 안에 찾아요');
  }
  function seekEnd(msg) { var S = SEEK; if (!S || !S.on) return; S.on = false; S.lambs.forEach(function (m) { m.on = false; m.g.visible = false; }); q('.n3__seek').hidden = true; if (msg) toast(msg); }
  function seekTick(dt, tt) {
    var S = SEEK; if (!S || !S.on) return;
    S.t -= dt; var near2 = 1e9;
    S.lambs.forEach(function (m, i) {
      if (!m.on) return;
      m.g.position.y = 0.1 + Math.abs(Math.sin(tt * 3 + i)) * 0.18; m.C.tail.rotation.y = Math.sin(tt * 12 + i) * 0.5;
      var d = Math.hypot(pos.x - m.x, pos.z - m.z);
      if (d < 2.6) { m.on = false; m.g.visible = false; S.n++; burst(new T.Vector3(m.x, 1.6, m.z)); if (S.n < 5) toast('🐑 "메에~ 들켰다!" <b>' + S.n + ' / 5</b>'); } else near2 = Math.min(near2, d);
    });
    if (S.n >= 5) { var used = Math.round((60 - S.t) * 10) / 10, best = 0; try { best = +localStorage.getItem('leesh_ny_seek') || 0; if (!best || used < best) localStorage.setItem('leesh_ny_seek', used); } catch (e) {} return seekEnd('🎉 아기 양 5마리를 <b>' + used + '초</b> 만에 다 찾았어요!' + (!best || used < best ? '<br>🏆 새 최고 기록!' : '<br>최고 기록 ' + best + '초')); }
    if (S.t <= 0) return seekEnd('⏰ 시간 끝! 아기 양 <b>' + S.n + ' / 5</b>마리를 찾았어요<br>한 번 더 해 볼까요?');
    var txt = '🐑 ' + S.n + ' / 5 · ⏱ ' + Math.ceil(S.t) + '초 · ' + (near2 < 7 ? '🔥 아주 가까워요' : near2 < 15 ? '🙂 가까워요' : '❄️ 멀어요'); if (txt !== S.shown) { S.shown = txt; q('.n3__seek').textContent = txt; }
  }
  // 한옥 동네에 처음 들어오면 무엇을 할 수 있는지 알려 줌
  var townSeen = {};
  function townTick() {
    if (Math.abs(pos.z + 24) > 20) return; var k = Math.abs(pos.x - 56) < 22 ? 'e' : Math.abs(pos.x + 54) < 22 ? 'w' : ''; if (!k || townSeen[k] || toastT > 0) return; townSeen[k] = 1;
    toast(k === 'e' ? '🏡 <b>동쪽 한옥 동네</b><br>🥁 장구 · 🥟 만두 · 🐑 숨바꼭질 · 🪨 돌탑 · 🙇 세배' : '🏡 <b>서쪽 한옥 동네</b><br>🎴 딱지치기 · 🙇 세배');
  }
  function kiteSprite(i) { var k = new T.Sprite(new T.SpriteMaterial({ map: kiteTex(i % 4, false), transparent: true, fog: false })); k.scale.set(1.6, 2.1, 1); scene.add(k); return k; }
  function buildFill() {
    // 서쪽 · 동쪽 한옥 동네 (언덕 뒤쪽 양옆)
    hanokTown(-54, -27, 3, 2, 11, 13, 301); hanokTown(54, -27, 3, 2, 11, 13, 302); townLife(-54, -27, 0); townLife(54, -27, 7);
    zoneSign('🏡 서쪽 한옥 동네', '#7A4A2A', -54, -14); zoneSign('🏡 동쪽 한옥 동네', '#7A4A2A', 54, -14);
    mapMarks.push({ x: -54, z: -40, s: 4, c: '#F6EEDF', t: '' }); mapMarks.push({ x: 54, z: -40, s: 4, c: '#F6EEDF', t: '' });
    // 북쪽: 제야의 종 (누르면 직접 칠 수 있어요) · 해맞이 전망대
    var bg = new T.Group(); bg.position.set(0, 0, -80);
    bg.add(box(9, 0.6, 9, 0x9A928A, 0, 0.3, 0)); bg.add(box(8, 0.4, 8, 0xB5AA9B, 0, 0.8, 0));
    [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]].forEach(function (q) { bg.add(box(0.6, 6, 0.6, 0xA8322C, q[0], 4, q[1])); });
    bg.add(box(8.4, 0.6, 8.4, 0x7A2E26, 0, 7.2, 0)); bg.add(box(10, 0.6, 10, 0x2E3742, 0, 7.8, 0)); bg.add(box(8, 0.6, 8, 0x3E4A56, 0, 8.4, 0)); bg.add(box(5.6, 0.6, 5.6, 0x2E3742, 0, 9.0, 0)); bg.add(box(8.6, 0.25, 8.6, 0xF7F3F7, 0, 8.75, 0));
    for (var k = 0; k < 8; k++) bg.add(box(0.8, 0.4, 0.2, BULB[k % 5], -3.2 + k * 0.9, 6.7, 3.6, true));
    var bell = new T.Group(); bell.position.set(0, 6.9, 0); bg.add(bell);
    var bm = new T.Mesh(new T.CylinderGeometry(1.1, 1.6, 3.2, 12), new T.MeshLambertMaterial({ color: 0x5E7A5A })); bm.position.y = -1.9; bell.add(bm);
    bell.add(box(0.5, 0.5, 0.5, 0x3E4A3A, 0, -0.15, 0)); bell.add(box(3.4, 0.16, 3.4, 0x8FA88A, 0, -3.5, 0));
    var striker = new T.Group(); striker.position.set(2.6, 4.4, 0); striker.add(box(2.6, 0.5, 0.5, 0x8A5A3A, 1.0, 0, 0)); [-0.3, 0.3].forEach(function (zz) { striker.add(box(0.06, 2.4, 0.06, 0xD9C8AE, 1.6, 1.2, zz)); }); bg.add(striker);
    scene.add(bg); obstacles.push({ x: 0, z: -80, r: 4.2 });
    bellRig = { bell: bell, striker: striker, t: 0 };
    funs.push(function (dt) { if (!bellRig) return; var b = bellRig; if (b.t > 0) { b.t = Math.max(0, b.t - dt); var k2 = b.t / 1.6; b.striker.position.x = 2.6 + Math.sin(k2 * Math.PI) * 1.2 - (k2 > 0.85 ? (1 - k2) * 8 : 0); b.bell.rotation.z = Math.sin(b.t * 18) * 0.05 * k2; } else { b.striker.position.x = 2.6; b.bell.rotation.z = 0; } });
    zoneSign('🔔 제야의 종', '#A8322C', 0, -73, 3);
    mapMarks.push({ x: 0, z: -80, s: 3, c: '#A8322C', t: '놀이' });
    // 해맞이 전망대 (종 뒤 · 사람들이 해를 봄)
    var dk = new T.Group(); dk.position.set(0, 0, -98); dk.add(box(14, 1.4, 6, 0x8A5A3A, 0, 0.7, 0)); dk.add(box(14.4, 0.2, 6.4, 0xF7F3F7, 0, 1.5, 0)); for (var r2 = -6; r2 <= 6; r2 += 2) dk.add(box(0.2, 1.2, 0.2, 0x5A3A2E, r2, 2.1, -3)); dk.add(box(14, 0.2, 0.2, 0x5A3A2E, 0, 2.7, -3)); scene.add(dk);
    for (var pi = 0; pi < 5; pi++) { var P = person(hb(pi, pi % 2 ? 1 : 0.85)); P.g.position.set(-5 + pi * 2.5, 1.55, -99); P.g.rotation.y = Math.PI; scene.add(P.g); life.push({ kind: 'sit', P: P, ph: pi, holding: 0 }); P.legL.rotation.x = P.legR.rotation.x = 0; }
    obstacles.push({ x: -4, z: -98, r: 3.6 }); obstacles.push({ x: 4, z: -98, r: 3.6 });
    // 남서쪽: 연날리기 들판 (아이들이 연을 날림)
    var kids = [];
    [[-34, 76], [-27, 86], [-20, 78], [-31, 92], [-22, 70]].forEach(function (kp, i) {
      var P = person(hb(i + 2, 0.82)); P.g.position.set(kp[0], 0, kp[1]); P.g.rotation.y = Math.PI * 0.85; P.armR.rotation.x = -2.2; P.armL.rotation.x = -1.2; scene.add(P.g); obstacles.push({ x: kp[0], z: kp[1], r: 0.7 });
      kids.push({ P: P, x: kp[0], z: kp[1], k: kiteSprite(i), ph: i * 1.7 });
    });
    var kl = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0x5A3E3F, transparent: true, opacity: 0.6 })); scene.add(kl);
    funs.push(function (dt, tt) {
      var v = [];
      kids.forEach(function (K) { var kx = K.x - 6 + Math.sin(tt * 0.7 + K.ph) * 2.5, ky = 15 + Math.sin(tt * 1.1 + K.ph) * 2, kz = K.z - 9 + Math.cos(tt * 0.5 + K.ph) * 2; K.k.position.set(kx, ky, kz); K.k.material.rotation = Math.sin(tt * 2 + K.ph) * 0.25; K.P.armR.rotation.x = -2.2 + Math.sin(tt * 2.4 + K.ph) * 0.25; v.push(K.x + 0.3, 2.4, K.z - 0.2, kx, ky - 0.8, kz); });
      kl.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    });
    zoneSign('🪁 연날리기 들판', '#2E7D4F', -27, 66);
    mapMarks.push({ x: -27, z: 80, s: 3, c: '#9FD08A', t: '연' });
    // 남서쪽 끝: 눈썰매 언덕 (아이들이 미끄러져 내려옴)
    var HX = -52, HZ = 100, hill = [];
    for (var lv = 0; lv < 6; lv++) { var hr = 9 - lv * 1.4; for (var a5 = 0; a5 < 360; a5 += 15) { var ar = a5 * Math.PI / 180; for (var rr5 = 0; rr5 <= hr; rr5 += 1.6) hill.push([HX + Math.cos(ar) * rr5, lv * 0.9 + 0.45, HZ + Math.sin(ar) * rr5, lv % 2 ? 0xFFFFFF : 0xF4EFE7, 1.8, 0.9, 1.8]); } }
    scene.add(voxels(hill, 1)); obstacles.push({ x: HX, z: HZ, r: 9.5 });
    var sleds = [0, 1, 2].map(function (i) { var g = new T.Group(); var P = person(hb(i + 4, 0.8)); P.legL.rotation.x = P.legR.rotation.x = -1.45; P.armL.rotation.x = P.armR.rotation.x = -0.9; P.sh.visible = false; g.add(P.g); g.add(box(1.2, 0.2, 2.0, 0xC8473B, 0, 0.1, 0.1)); scene.add(g); return { g: g, ph: i / 3 }; });
    funs.push(function (dt, tt) { sleds.forEach(function (S2, i) { var u = (tt * 0.18 + S2.ph) % 1, ang = 0.9 + i * 1.1, rr6 = 1 + u * 11, x = HX + Math.cos(ang) * rr6, z = HZ + Math.sin(ang) * rr6; S2.g.position.set(x, Math.max(0.05, 5.4 * (1 - rr6 / 10)), z); S2.g.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang)); S2.g.rotation.x = rr6 < 10 ? 0.35 : 0; }); });
    zoneSign('🛷 눈썰매 언덕', '#4F86D9', HX + 11, HZ - 6);
    mapMarks.push({ x: HX, z: HZ, s: 4, c: '#FFFFFF', t: '썰매' });
    // 남동쪽: 정자 (쉬어 가는 곳) · 장승 · 눈사람 가족 · 군고구마
    var jg = new T.Group(); jg.position.set(42, 0, 86);
    jg.add(box(8, 1.2, 8, 0x8A5A3A, 0, 0.6, 0)); [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]].forEach(function (q) { jg.add(box(0.5, 4.6, 0.5, 0x7A4E30, q[0], 3.4, q[1])); });
    jg.add(box(9.6, 0.5, 9.6, 0x3E4A56, 0, 5.8, 0)); jg.add(box(7.4, 0.5, 7.4, 0x2E3742, 0, 6.3, 0)); jg.add(box(4.6, 0.6, 4.6, 0x3E4A56, 0, 6.8, 0)); jg.add(box(7.8, 0.2, 7.8, 0xF7F3F7, 0, 6.6, 0)); scene.add(jg); obstacles.push({ x: 42, z: 86, r: 5 });
    [[-2, 1], [1.5, -1.5], [2, 2]].forEach(function (sp2, i) { var P = person(hb(i + 1, 0.9)); P.g.position.set(42 + sp2[0], 1.25, 86 + sp2[1]); sitP(P); P.g.rotation.y = i * 2; scene.add(P.g); life.push({ kind: 'sit', P: P, ph: i }); });
    zoneSign('🍵 정자', '#7A4A2A', 42, 92.5, 1);
    [[23.5, 102], [28.5, 102]].forEach(function (q, i) { var g = new T.Group(); g.position.set(q[0], 0, q[1]); g.add(box(1, 5, 1, 0xB89060, 0, 2.5, 0)); g.add(box(1.3, 1.5, 1.3, 0xC9A27A, 0, 5.4, 0)); g.add(box(1.4, 0.5, 1.4, i ? 0x3F6FC0 : 0xC8473B, 0, 6.3, 0)); g.add(box(0.8, 0.12, 0.1, 0x2A1C1E, 0, 5.6, 0.66)); g.add(box(0.5, 0.12, 0.1, 0xC8473B, 0, 5.0, 0.66)); scene.add(g); obstacles.push({ x: q[0], z: q[1], r: 0.9 }); });
    snowman(60, 68, 1.2); snowman(63.5, 70, 0.9); snowman(61, 73, 0.6);
    var gp = new T.Group(); gp.position.set(66, 0, 64); gp.add(box(1.4, 1.8, 1.4, 0x4A4E5A, 0, 0.9, 0)); gp.add(box(0.3, 2, 0.3, 0x4A4E5A, 0.4, 2.6, 0)); var smoke = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,240,230'), transparent: true, depthWrite: false, opacity: 0.6 })); smoke.scale.set(2.4, 2.4, 1); smoke.position.set(0.4, 4.2, 0); gp.add(smoke); scene.add(gp); obstacles.push({ x: 66, z: 64, r: 1.2 });
    funs.push(function (dt, tt) { smoke.position.y = 4 + (tt * 0.8) % 2; smoke.material.opacity = 0.6 * (1 - (tt * 0.4) % 1); });
    [[64, 61.5, 0], [68.5, 64, -Math.PI / 2]].forEach(function (c, i) { var P = person(hb(i + 3)); P.g.position.set(c[0], 0, c[1]); P.g.rotation.y = c[2]; P.armR.rotation.x = -0.9; scene.add(P.g); life.push({ kind: 'idle', P: P, ph: i }); });
    zoneSign('🍠 군고구마', '#8A3A2A', 66, 60);
    mapMarks.push({ x: 42, z: 86, s: 4, c: '#8A5A3A', t: '정자' });
    // 동쪽 · 서쪽 바깥: 줄다리기 마당 · 팽이 · 강아지와 노는 아이들
    function tug(cx, cz, seed) {
      var team = [], g = new T.Group(); g.position.set(cx, 0, cz); scene.add(g);
      var rope = box(16, 0.12, 0.12, 0xD9C8AE, 0, 1.4, 0); rope.userData.keep = true; g.add(rope);
      var flag = box(0.3, 1.0, 0.3, 0xC8473B, 0, 1.0, 0); flag.userData.keep = true; g.add(flag);
      for (var i = 0; i < 8; i++) { var side = i < 4 ? -1 : 1, P = person(hb(i + seed, 0.85)), bx = side * (2 + (i % 4) * 1.7); P.g.position.set(bx, 0, 0); P.g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; P.armL.rotation.x = P.armR.rotation.x = -1.5; g.add(P.g); team.push({ P: P, bx: bx }); }
      funs.push(function (dt, tt) { var sh = Math.sin(tt * 0.9 + seed) * 0.8; rope.position.x = sh; flag.position.x = sh; team.forEach(function (T2, i) { T2.P.g.position.x = T2.bx + sh; T2.P.legL.rotation.x = Math.sin(tt * 6 + i) * 0.3; T2.P.legR.rotation.x = -Math.sin(tt * 6 + i) * 0.3; }); });
      obstacles.push({ x: cx - 5, z: cz, r: 3.4 }); obstacles.push({ x: cx + 5, z: cz, r: 3.4 });
    }
    tug(86, 42, 1); zoneSign('💪 줄다리기 마당', '#E8902A', 86, 47);
    tug(-86, 48, 5); zoneSign('💪 줄다리기 마당', '#E8902A', -86, 53);
    mapMarks.push({ x: 86, z: 42, s: 3, c: '#E8902A', t: '놀이' }); mapMarks.push({ x: -86, z: 48, s: 3, c: '#E8902A', t: '놀이' });
    // 동네와 동네 사이 오가는 사람들
    var WALK2 = [[[-34, -44], [-34, 44]], [[34, 44], [34, -44]], [[-80, 47], [80, 47]], [[-30, -58], [30, -58]], [[0, 64], [0, 100]], [[-90, 20], [-70, -10]], [[70, 10], [92, 26]], [[20, 70], [56, 84]]];
    WALK2.forEach(function (L, i) { var P = person(hb(i + 6, i % 3 ? 1 : 0.85)); scene.add(P.g); life.push({ kind: 'line', P: P, a: L[0], b: L[1], u: (i * 0.41) % 1, dir: i % 2 ? 1 : -1, spd: 2 + (i % 3) * 0.3, ph: i * 1.1, holding: i % 2 }); });
    // 아기 양 몇 마리 더 (동네마다)
    [[-54, -27], [54, -27], [-28, 82], [42, 74], [0, -88]].forEach(function (c, i) { var C = catMesh(0xFFF8EE, 0xFFFFFF); scene.add(C.g); cats.push({ C: C, cx: c[0], cz: c[1], cy: 0, r: 4, rt: 5, ang: i * 1.3, dir: i % 2 ? 1 : -1, spd: 3, tm: 2 + i, rmin: 3, rmax: 6 }); });
  }
  var bellRig = null, bellN = 0, bellAc = null;
  function ringBell() {
    if (!bellRig || bellRig.t > 0.4) return;
    bellRig.t = 1.6; bellN++;
    try {
      bellAc = bellAc || new (window.AudioContext || window.webkitAudioContext)(); if (bellAc.state !== 'running') bellAc.resume();
      var c = bellAc, t0 = c.currentTime + 0.25;
      [[110, 0.5, 6], [220, 0.28, 4.5], [264, 0.16, 3.5], [330, 0.12, 3], [440, 0.08, 2.2]].forEach(function (pt) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = pt[0]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(pt[1], t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + pt[2]); o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + pt[2] + 0.1); });
    } catch (e) {}
    setTimeout(function () { toast(bellN === 1 ? '🔔 뎅~ 제야의 종이 울려요! 2027년 복이 멀리 퍼져요' : '🔔 뎅~ ' + bellN + '번째 종소리!'); }, 300);
  }
  // 지나가며 하는 체험 (원장님 2026-12-19 "사람들이 이동하면서 뭔가를 보고 체험하게끔"): 장터 간식 사 먹기 · 세배하고 덕담 · 세뱃돈 받기
  var SNACK = { '떡국': ['🍲 떡국 한 그릇 먹기', '🍲 따끈한 떡국 한 그릇! 이제 한 살 더 먹었어요'], '식혜': ['🥤 식혜 마시기', '🥤 시원달콤한 식혜 꿀꺽!'], '약과': ['🍪 약과 사 먹기', '🍪 쫀득 달달한 약과 냠냠'], '군밤': ['🌰 군밤 사 먹기', '🌰 호호 불어 먹는 군밤!'],
    '군고구마': ['🍠 군고구마 사 먹기', '🍠 김이 모락모락 군고구마!'], '호떡': ['🥞 호떡 사 먹기', '🥞 꿀이 주르륵 호떡! 앗 뜨거'], '붕어빵': ['🐟 붕어빵 사 먹기', '🐟 팥 가득 붕어빵 냠냠'], '엿': ['🍬 엿 · 강정 사 먹기', '🍬 쫀득한 엿! 올해 시험 딱 붙어라'],
    '연': ['🪁 연 구경하기', '🪁 알록달록 방패연 구경! 연날리기 들판에서 직접 날려 봐요'], '복조리': ['🧺 복조리 사기', '🧺 복조리 걸어 두면 한 해 복이 가득!'], '한복': ['👘 한복 입어 보기', '👘 한복 입고 한 바퀴! 정말 잘 어울려요'], '수정과': ['🍵 수정과 마시기', '🍵 계피 향 솔솔 수정과'], '떡볶이': ['🍢 어묵 · 떡볶이 먹기', '🍢 매콤달콤 떡볶이에 따끈한 어묵 국물!'] };
  var DUK = ['올해는 바라는 일 모두 이루거라', '노래 실력이 쑥쑥 느는 한 해가 되길 바란다', '건강하고 씩씩하게 지내렴', '오디션에 꼭 붙을 거야, 힘내라!', '착하게 열심히 하니 복이 가득하겠구나', '목소리처럼 마음도 늘 밝게!'];
  var coll = { snack: {}, money: {}, total: 0 };
  try { var cs = JSON.parse(localStorage.getItem('leesh_ny_coll') || 'null'); if (cs) coll = cs; } catch (e) {}
  function collSave() { try { localStorage.setItem('leesh_ny_coll', JSON.stringify(coll)); } catch (e) {} collShow(); }
  function collShow() { var el = q('.n3__coll'); if (!el) return; var n = Object.keys(coll.snack).length; el.innerHTML = '🍡 간식 <b>' + n + '</b>/' + Object.keys(SNACK).length + ' · 💰 세뱃돈 <b>' + (coll.total || 0).toLocaleString() + '</b>원'; }
  function doSnack(sp) {
    var S4 = SNACK[sp.n]; if (!S4) return; var first = !coll.snack[sp.n]; coll.snack[sp.n] = 1; collSave();
    burst(new T.Vector3(sp.x, groundY(sp.x, sp.z) + 3, sp.z)); hop();
    var n = Object.keys(coll.snack).length;
    toast(S4[1] + (first ? '<br><b>간식 ' + n + ' / ' + Object.keys(SNACK).length + '</b>' + (n === Object.keys(SNACK).length ? ' · 🎉 장터 간식 다 먹어 봤어요!' : '') : ''));
  }
  var bowT = 0;
  function hop() { bowT = 0.6; }
  function doSebae(sp) {
    bowT = 1.2; var d = DUK[Math.floor(Math.random() * DUK.length)], got = 0;
    if (!coll.money[sp.id]) { got = [5000, 10000, 10000, 20000][Math.floor(Math.random() * 4)]; coll.money[sp.id] = got; coll.total = (coll.total || 0) + got; collSave(); }
    setTimeout(function () { toast('🙇 "새해 복 많이 받으세요!"<br>👵 "' + d + '"' + (got ? '<br>💰 세뱃돈 <b>' + got.toLocaleString() + '원</b>을 받았어요!' : '')); burst(new T.Vector3(sp.x, groundY(sp.x, sp.z) + 2.5, sp.z)); }, 700);
  }
  function huntCount() { var n = 0; for (var k in huntDone) if (huntDone[k]) n++; return n; }
  function huntShow() { var el = q('.n3__hunt'), n = huntCount(); el.querySelector('b').textContent = n; el.classList.toggle('is-all', n >= POUCH.length && POUCH.length > 0); }
  function huntTick(tt) {
    var gy = groundY(pos.x, pos.z);
    for (var i = 0; i < POUCH.length; i++) {
      var P2 = POUCH[i]; if (huntDone[P2.i]) continue;
      P2.g.rotation.y = tt * 1.6 + i; P2.g.position.y = P2.y + 1.3 + Math.sin(tt * 2.4 + i) * 0.25;
      if (Math.hypot(pos.x - P2.x, pos.z - P2.z) < 2.6 && Math.abs(gy - P2.y) < 1.5) {
        huntDone[P2.i] = 1; P2.g.visible = false; try { localStorage.setItem('leesh_ny_pouch', JSON.stringify(huntDone)); } catch (e) {}
        burst(new T.Vector3(P2.x, P2.y + 1.5, P2.z)); var n = huntCount(); huntShow();
        toast(n >= POUCH.length ? '🎉 숨은 복주머니 12개를 다 찾았어요!<br>2027년 복이 가득할 거예요 🐑' : '👛 복주머니를 찾았어요! <b>' + n + ' / ' + POUCH.length + '</b>');
      }
    }
  }
  function takePhoto() {
    var fl = document.createElement('div'); fl.className = 'n3__flash'; root.appendChild(fl); setTimeout(function () { fl.remove(); }, 600);
    var url = '';
    try {
      R.render(scene, cam); var src = R.domElement, w = Math.min(960, src.width), h = Math.round(w * src.height / src.width), c = document.createElement('canvas'); c.width = w; c.height = h + 70;
      var g = c.getContext('2d'); g.fillStyle = '#FFF8EE'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h);
      g.fillStyle = '#C8473B'; g.fillRect(0, h, w, 6); g.fillStyle = '#3E2C2E'; g.font = 'bold 30px "Gmarket Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐑 2027 정미년 · 설날 마을에서 · 이송희보컬레슨', w / 2, h + 38);
      url = c.toDataURL('image/png');
    } catch (e) { url = ''; }
    if (!url) { toast('📸 찰칵! 새해 복 많이 받으세요'); return; }
    var sh = q('.n3__shot'); sh.querySelector('img').src = url; sh.querySelector('.n3__save').href = url; sh.hidden = false;
  }
  // 한옥 한 채 [x, z, 너비, 높이, 깊이, 벽색, 지붕색, 간판(1 = 학원), 돌린 각도]
  function houseOf(H) {
    var x = H[0], z = H[1], w = H[2], h = H[3], d = H[4];
    var g = new T.Group(); g.position.set(x, groundY(x, z) + 0.15, z); g.rotation.y = H[8] || 0;
    g.add(box(w, h, d, H[5], 0, h / 2, 0));
    g.add(box(w + 0.6, 0.7, d + 0.6, 0x9A928A, 0, 0.35, 0));
    // 한옥: 나무 기둥 · 보 · 아래 벽
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { g.add(box(0.45, h, 0.45, 0x7A4E30, sx * (w / 2 - 0.1), h / 2, sz * (d / 2 - 0.1))); }); g.add(box(0.35, h, 0.3, 0x7A4E30, sx * w * 0.14, h / 2, d / 2 + 0.02)); });
    g.add(box(w + 0.2, 0.45, d + 0.2, 0x7A4E30, 0, h - 0.25, 0)); g.add(box(w + 0.1, 1.0, d + 0.1, 0xD9C8AE, 0, 1.2, 0));
    var pitch2 = 0.62, half = d / 2 + 0.5, len = half / Math.cos(pitch2);
    [-1, 1].forEach(function (s) {
      var rf = box(w + 1.6, 0.45, len + 0.6, H[6], 0, h + Math.sin(pitch2) * len / 2 - 0.15, s * (half / 2 + 0.3)); rf.rotation.x = s * pitch2; g.add(rf);
      var sn = box(w + 0.9, 0.3, len * 0.95, 0xF7F3F7, 0, h + Math.sin(pitch2) * len / 2 + 0.33, s * half / 2 * 0.98); sn.rotation.x = s * pitch2; g.add(sn);
    });
    var shp = new T.Shape(); shp.moveTo(-half, 0); shp.lineTo(half, 0); shp.lineTo(0, Math.tan(pitch2) * half); shp.lineTo(-half, 0);
    var gab = new T.Mesh(new T.ExtrudeGeometry(shp, { depth: w, bevelEnabled: false }), new T.MeshLambertMaterial({ color: H[5] }));
    gab.rotation.y = Math.PI / 2; gab.position.set(-w / 2, h, 0); g.add(gab);
    var rh2 = h + Math.tan(pitch2) * half + 0.2; g.add(box(w + 1.2, 0.5, 0.6, 0x2E3742, 0, rh2, 0)); [-1, 1].forEach(function (sx) { g.add(box(0.6, 0.6, 0.7, 0x2E3742, sx * (w / 2 + 0.6), rh2 + 0.35, 0)); g.add(box(0.5, 0.4, 0.6, 0x2E3742, sx * (w / 2 + 0.9), h + 0.15, half + 0.6)); g.add(box(0.5, 0.4, 0.6, 0x2E3742, sx * (w / 2 + 0.9), h + 0.15, -half - 0.6)); });
    var fz = d / 2 + 0.03;
    [-1, 1].forEach(function (s) { g.add(box(1.5, 1.4, 0.1, 0xFFF0CC, s * w * 0.3, h * 0.5, fz, true)); for (var li = -1; li <= 1; li++) { g.add(box(0.07, 1.4, 0.14, 0x7A4E30, s * w * 0.3 + li * 0.38, h * 0.5, fz + 0.03)); g.add(box(1.5, 0.07, 0.14, 0x7A4E30, s * w * 0.3, h * 0.5 + li * 0.36, fz + 0.03)); } });
    g.add(box(1.6, 2.6, 0.12, 0x8A5A3A, 0, 1.3, fz + 0.04)); g.add(box(0.06, 2.6, 0.16, 0x5A3A2E, 0, 1.3, fz + 0.08));
    [-1, 1].forEach(function (sx) { var jo = new T.Group(); jo.position.set(sx * 0.45, 2.9, fz + 0.2); jo.rotation.z = sx * 0.4; jo.add(box(0.36, 0.5, 0.2, 0xC9935F, 0, 0, 0)); jo.add(box(0.08, 0.5, 0.08, 0x8A5A3A, 0, 0.45, 0)); jo.add(box(0.4, 0.08, 0.22, 0xE5484D, 0, 0.2, 0)); g.add(jo); });
    var hA = [], hB = [];
    [-1, 1].forEach(function (sz) { bulbLine([-w / 2 - 0.4, h - 0.12, sz * (half + 0.05)], [w / 2 + 0.4, h - 0.12, sz * (half + 0.05)], 0.25, 0.55, hA, hB); });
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
  }
  function buildLife() {
    // 상점 (입구 길 양옆)
    stall(-6.6, 27.5, Math.PI / 2, 0xE5484D, '떡국 🍲', [0xFFFFFF, 0xF4EEE2, 0xFFFFFF, 0xF4EEE2], 1);
    stall(6.6, 27.5, -Math.PI / 2, 0x3FA66B, '식혜', [0xF3E6C4, 0xC98A3E, 0xF3E6C4, 0xC98A3E], 2);
    stall(-6.6, 34, Math.PI / 2, 0xE8902A, '약과 · 한과', [0xB8702E, 0xF48FB1, 0xB8702E], 3);
    stall(6.6, 34, -Math.PI / 2, 0x4F86D9, '군밤 🌰', [0x7A4A2A, 0x7A4A2A, 0x8A5A3A], 4);
    // 가게 앞 손님
    [[-4.4, 26.6, -Math.PI / 2, { coat: 0xF2A65A, hair: 0x3A2A22, longHair: 1, scarf: 0xFFFFFF }], [4.4, 28.4, Math.PI / 2, { coat: 0x4A6FA5, hair: 0x2A1C1E, hat: 0xD62B35 }]].forEach(function (c, i) {
      var P = person(c[3]); P.g.position.set(c[0], 0, c[1]); P.g.rotation.y = c[2]; scene.add(P.g); P.armR.rotation.x = -0.9; life.push({ kind: 'idle', P: P, ph: i * 2 });
    });
    // 눈 덮인 소나무 (층마다 가장자리)
    [[-27, 0], [27, 0], [-27, -34], [27, -34], [-18, -14], [18, -14], [-12, -40], [12, -40], [-9, 52], [9, 52], [-24, 17], [24, 17]].forEach(function (t, i) { smallTree(t[0], t[1], 0.85 + (i % 3) * 0.12, 30 + i); });
    // 꼭대기 벤치에 앉아 연 구경하는 사람들
    var SIT = [{ coat: 0xE87C8A, hair: 0x5A3A2E, longHair: 1, muff: 0xFFFFFF }, { coat: 0x3E6FB0, hair: 0x2A1C1E, hat: 0x2E7D5B }, { coat: 0xF2C94C, hair: 0x6B4A3A }, { coat: 0x8E6CC8, hair: 0x2A1C1E, longHair: 1, scarf: 0xFF8AD8 },
      { coat: 0x2E7D5B, hair: 0x3A2A22, hat: 0xD62B35 }, { coat: 0xFFFFFF, hair: 0x5A3A2E, longHair: 1, scarf: 0xD62B35 }, { coat: 0xC0393B, hair: 0x2A1C1E }, { coat: 0x5EC8C8, hair: 0x6B4A3A, muff: 0xFF8AD8 }];
    [[-6.5, -20], [6.5, -20], [-6.5, -30], [6.5, -30]].forEach(function (bp, bi) {
      [-0.7, 0.7].forEach(function (off, k) {
        var P = person(SIT[bi * 2 + k]), ry = Math.atan2(TREE.x - bp[0], TREE.z - bp[1]), cs = Math.cos(ry), sn = Math.sin(ry);
        P.g.position.set(bp[0] + off * cs, TER[2][3] + 0.2, bp[1] - off * sn); P.g.rotation.y = ry;
        P.legL.rotation.x = P.legR.rotation.x = -1.45; P.armL.rotation.x = P.armR.rotation.x = -0.5; P.sh.visible = false;
        scene.add(P.g); life.push({ kind: 'sit', P: P, ph: bi * 2 + k });
      });
    });
    // 걸어 다니는 사람들 (계단길을 오르내리고, 층마다 옆으로 산책)
    var WALK = [{ coat: 0xD62B35, hair: 0x2A1C1E, scarf: 0xFFFFFF }, { coat: 0x5E7CE2, hair: 0x5A3A2E, longHair: 1, hat: 0xFFFFFF, pom: 0xFF8AD8 }, { coat: 0xF2A65A, hair: 0x2A1C1E, muff: 0xFFFFFF },
      { coat: 0x2E7D5B, hair: 0x6B4A3A, longHair: 1, scarf: 0xFFD23F }, { coat: 0x8E6CC8, hair: 0x2A1C1E, hat: 0x2E7D5B }, { coat: 0xFF8AD8, hair: 0x3A2A22, longHair: 1, muff: 0xFFFFFF }];
    var LINES = [[[-1.1, 46], [-1.1, -17]], [[1.1, -17], [1.1, 46]], [[-1.1, 30], [-1.1, -5]], [[-28.6, 8], [-28.6, -38]], [[16, 1], [5, 1]], [[-9, -14.5], [9, -14.5]]];
    WALK.forEach(function (o, i) { var P = person(o); scene.add(P.g); life.push({ kind: 'line', P: P, a: LINES[i][0], b: LINES[i][1], u: (i * 0.37) % 1, dir: 1, spd: 2.2 + (i % 3) * 0.3, ph: i }); });
    // 큰 양 (복주머니 메고 손 흔들며, 1층을 오가며)
    var santa = person({ coat: 0xFFFFFF, santa: 1, s: 1.35, skin: 0xFFE7D2, pants: 0x5A4A44 }); scene.add(santa.g); santaL = { kind: 'line', P: santa, a: [-25, 18.3], b: [25, 18.3], u: 0.45, dir: 1, spd: 1.8, ph: 9, wave: 1, cool: 0, toss: 6, stop: 0 }; life.push(santaL);
    santaSay = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 80, function (c, W, H) { c.fillStyle = '#FFFFFF'; c.fillRect(4, 4, W - 8, H - 20); c.fillRect(W / 2 - 8, H - 18, 16, 10); c.strokeStyle = '#C8473B'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 20); c.fillStyle = '#C8473B'; c.font = 'bold 30px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('복 받으세요! 🐑', W / 2, (H - 16) / 2 + 2); }), transparent: true, depthWrite: false }));
    santaSay.material.map.minFilter = T.LinearFilter; santaSay.scale.set(3.6, 1.13, 1); santaSay.visible = false; scene.add(santaSay);
    // 뛰어다니는 아기 양 (입구 장터 앞 · 1층 마당)
    [[0xFFF8EE, 0xFFFFFF, 0, 11, 3], [0xF6EEE2, 0xFFFFFF, 0, 11, 3], [0xFFF8EE, 0xEFE4D4, 0, 11, 3], [0xF1E6D6, 0xFFFFFF, 23, 40, 0], [0xFFFFFF, 0xF1E6D6, -23, 40, 0], [0xFFF8EE, 0xFFFFFF, 0, -27, 9]].forEach(function (c, i) {
      var C = catMesh(c[0], c[1]); scene.add(C.g); cats.push({ C: C, cx: c[2], cz: c[3], cy: c[4], r: 4 + (i % 3) * 0.7, rt: 5, ang: i * 1.6, dir: i % 2 ? 1 : -1, spd: 3 + (i % 3) * 0.6, tm: 1 + i, rmin: c[4] === 9 ? 4.2 : 3.2, rmax: c[4] === 9 ? 6 : 6.5 });
    });
    buildFun();
    buildExpand();
    buildEast();
    // 직접 해 보는 설날 놀이 자리 (js/nygames.js)
    GSPOTS = [{ k: 'tteok', x: -16, z: 31, r: 2.8, t: '🍡 떡메치기' }, { k: 'yut', x: -11, z: 12, r: 3.3, t: '🎲 윷놀이' }, { k: 'yut', x: 11, z: 12, r: 3.3, t: '🎲 윷놀이' }, { k: 'tuho', x: 16, z: 42.5, r: 2.6, t: '🏺 투호' }, { k: 'jegi', x: 14, z: 6.6, r: 2.6, t: '🪶 제기차기' }, { k: 'photo', x: 14, z: 82, r: 1.6, t: '📸 기념사진' }, { k: 'bell', x: 0, z: -80, r: 4.2, t: '🔔 제야의 종 치기' },
      { k: 'ddakji', x: -48, z: -27, r: 1.8, t: '🎴 딱지치기' }, { k: 'mandu', x: 60, z: -27, r: 2, t: '🥟 만두 빚기' }, { k: 'janggu', x: 54, z: -4, r: 3.4, t: '🥁 장구 장단 치기' }, { k: 'tower', x: 68, z: -7, r: 1.7, t: '🪨 소원 돌 올리기' }, { k: 'seek', x: 41, z: -8, r: 1.6, t: '🐑 아기 양 숨바꼭질 시작' }, { k: 'tug', x: 86, z: 42, r: 6, t: '💪 줄다리기' }, { k: 'tug', x: -86, z: 48, r: 6, t: '💪 줄다리기' },
      { k: 'sled', x: -52, z: 100, r: 9.5, t: '🛷 눈썰매' }, { k: 'kite', x: -27, z: 80, r: 6, t: '🪁 연날리기' }, { k: 'paengi', x: 16, z: 31, r: 3.6, t: '🌀 팽이치기' }, { k: 'neol', x: -13, z: 6.8, r: 3.4, t: '🤸 널뛰기' },
      { k: 'sebae', x: -34.5, z: -25, r: 2.1, t: '🙇 할머니 할아버지께 세배하기', id: 'w' }, { k: 'sebae', x: 73.5, z: -25, r: 2.1, t: '🙇 할머니 할아버지께 세배하기', id: 'e' }, { k: 'sebae', x: 6.6, z: -9, r: 1.6, t: '🙇 할머니께 세배하기', id: 'c' }];
    [[-6.6, 27.5, '떡국'], [6.6, 27.5, '식혜'], [-6.6, 34, '약과'], [6.6, 34, '군밤'], [66, 64, '군고구마']].concat(['호떡', '붕어빵', '엿', '연', '복조리', '한복', '수정과', '떡볶이'].map(function (n, i) { return [i % 2 === 0 ? -63.6 : -52.4, 2 + Math.floor(i / 2) * 11, n]; })).forEach(function (S3) { GSPOTS.push({ k: 'snack', x: S3[0], z: S3[1], r: 2.7, n: S3[2], t: SNACK[S3[2]][0] }); });
    // 하늘을 도는 큰 방패연
    var sl = new T.Group(), kt = new T.Mesh(new T.PlaneGeometry(4.2, 5.4), new T.MeshBasicMaterial({ map: kiteTex(0, false), transparent: true, side: T.DoubleSide, fog: false }));
    kt.position.y = 1; sl.add(kt); sl.scale.setScalar(1.4); sl.userData.far = true; scene.add(sl); sleigh = sl;
    // 세배하는 양 (2층 마당, 할머니 앞에서 꾸벅)
    var gx = 6.6, gz = -9, gy0 = groundY(gx, gz);
    var elder = person({ coat: 0x8E5CC8, hair: 0xD9D4CC, skin: 0xF0CDB0, pants: 0x5E3F8A, s: 1.05 }); elder.g.position.set(gx, gy0 + 0.2, gz); elder.g.rotation.y = 0;
    elder.legL.rotation.x = elder.legR.rotation.x = -1.45; elder.armL.rotation.x = elder.armR.rotation.x = -0.6; elder.sh.visible = false; scene.add(elder.g);
    elder.g.add(box(1.6, 0.12, 1.4, 0xC8473B, 0, -0.02, 0.1)); elder.g.add(box(1.4, 0.14, 1.2, 0xF3E2C0, 0, 0.02, 0.1));
    var lb3 = catMesh(0xFFFFFF, 0xF6EEE2); var pivot = new T.Group(); pivot.position.set(gx, gy0 + 0.15, gz + 2.1); pivot.rotation.y = Math.PI; lb3.g.scale.setScalar(1.4); pivot.add(lb3.g); scene.add(pivot);
    var say2 = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(320, 80, function (c, W, H) { c.fillStyle = '#FFFFFF'; c.fillRect(4, 4, W - 8, H - 20); c.fillRect(W / 2 - 8, H - 18, 16, 10); c.strokeStyle = '#3FA66B'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 20); c.fillStyle = '#2E7D4F'; c.font = 'bold 28px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('새해 복 많이 받으세요!', W / 2, (H - 16) / 2 + 2); }), transparent: true, depthWrite: false }));
    say2.material.map.minFilter = T.LinearFilter; say2.scale.set(4.4, 1.1, 1); say2.position.set(gx, gy0 + 4.2, gz + 1.1); scene.add(say2);
    sebae = { lamb: lb3, say: say2 }; obstacles.push({ x: gx, z: gz, r: 1.3 }); obstacles.push({ x: gx, z: gz + 2.1, r: 1.1 }); mapMarks.push({ x: gx, z: gz + 1, s: 3, c: '#8E5CC8', t: '세배' });
    // 윷놀이 (돗자리 + 윷 4개 + 둘러앉은 사람들)
    [[-11, 12, 0], [11, 12, 1]].forEach(function (yp) {
      var g4 = new T.Group(); g4.position.set(yp[0], groundY(yp[0], yp[1]) + 0.15, yp[1]); scene.add(g4);
      g4.add(box(4.4, 0.1, 4.4, 0xB8433A, 0, 0.05, 0)); g4.add(box(3.9, 0.11, 3.9, 0xE9C98F, 0, 0.06, 0));
      for (var mk = -1; mk <= 1; mk++) { g4.add(box(3.6, 0.02, 0.08, 0xB8702E, 0, 0.12, mk * 1.2)); g4.add(box(0.08, 0.02, 3.6, 0xB8702E, mk * 1.2, 0.12, 0)); }
      var sticks = [];
      for (var k5 = 0; k5 < 4; k5++) { var st = new T.Group(); st.add(box(0.26, 0.07, 1.2, 0xF6E9CE, 0, 0.04, 0)); st.add(box(0.26, 0.07, 1.2, 0x8A5A3A, 0, -0.03, 0)); st.add(box(0.06, 0.02, 0.9, 0x2A1C1E, 0, 0.085, 0)); st.position.set(-0.6 + k5 * 0.4, 0.2, 0); g4.add(st); sticks.push(st); }
      var ppl = [];
      [[0, 2.6, Math.PI, { coat: 0xE5484D, hair: 0x2A1C1E, longHair: 1 }], [2.6, 0, -Math.PI / 2, { coat: 0x4F86D9, hair: 0x3A2A22, hat: 0x22222E, pom: 0x22222E }], [-2.6, 0, Math.PI / 2, { coat: 0x3FA66B, hair: 0x5A3A2E, scarf: 0xF7C948 }]].forEach(function (pp, i) {
        var P = person(pp[3]); P.g.position.set(pp[0], 0.05, pp[1]); P.g.rotation.y = pp[2]; P.legL.rotation.x = P.legR.rotation.x = -1.45; P.armL.rotation.x = P.armR.rotation.x = -0.5; P.sh.visible = false; g4.add(P.g); ppl.push(P);
      });
      yuts.push({ g: g4, sticks: sticks, ppl: ppl, t: yp[2] * 1.4, who: 0, land: [] });
      obstacles.push({ x: yp[0], z: yp[1], r: 3.3 }); mapMarks.push({ x: yp[0], z: yp[1], s: 4, c: '#E9C98F', t: '윷' });
    });
  }
  // 움직이지 않는 블록들을 한 덩어리로 (그리기 횟수를 줄여 휴대폰에서 가볍게)
  function mergeIn(obj, skip) {
    var buckets = {}, rm = [];
    obj.children.forEach(function (c) {
      if (!c.isMesh || c.isInstancedMesh || Array.isArray(c.material) || c.material.map || c.material.transparent || c.userData.keep || skip.indexOf(c) >= 0 || !c.geometry.attributes.normal) return;
      var kind = c.material.type; if (kind !== 'MeshLambertMaterial' && kind !== 'MeshBasicMaterial') return;
      c.updateMatrix();
      var gg = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); gg.applyMatrix4(c.matrix);
      var n = gg.attributes.position.count, col = new Float32Array(n * 3), cc = c.material.color;
      for (var i = 0; i < n; i++) { col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
      (buckets[kind] = buckets[kind] || []).push({ g: gg, col: col }); rm.push(c);
    });
    if (rm.length < 2) return;
    rm.forEach(function (c) { obj.remove(c); });
    Object.keys(buckets).forEach(function (kind) {
      var L = buckets[kind], tot = 0; L.forEach(function (x) { tot += x.g.attributes.position.count; });
      var P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), C = new Float32Array(tot * 3), o = 0;
      L.forEach(function (x) { P.set(x.g.attributes.position.array, o * 3); N.set(x.g.attributes.normal.array, o * 3); C.set(x.col, o * 3); o += x.g.attributes.position.count; x.g.dispose(); });
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 3));
      obj.add(new T.Mesh(geo, kind === 'MeshBasicMaterial' ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshLambertMaterial({ vertexColors: true })));
    });
  }
  // ---------- 설날 놀이 (원장님 2026-12-08 "사람을 더 넣고 더 다양한 설날 활동") ----------
  var funs = [];
  var HB = [ // 한복 색 (저고리 · 치마/바지)
    { coat: 0xF7C948, skirt: 0xE5484D, saek: 1, hair: 0x2A1C1E, longHair: 1 }, { coat: 0x7FC8A9, skirt: 0xF48FB1, saek: 1, hair: 0x3A2A22, longHair: 1 },
    { coat: 0xFFF6E0, pants: 0x4F86D9, saek: 1, hair: 0x2A1C1E }, { coat: 0x4F86D9, pants: 0x3A3A5A, hair: 0x3A2A22, hat: 0x22222E, pom: 0x22222E },
    { coat: 0xF48FB1, skirt: 0x8E5CC8, saek: 1, hair: 0x5A3A2E, longHair: 1 }, { coat: 0x3FA66B, pants: 0x7A4E30, saek: 1, hair: 0x2A1C1E }];
  function hb(i, sc) { var o = {}, b = HB[i % HB.length]; for (var k in b) o[k] = b[k]; o.s = sc || 1.0; return o; }
  function sitP(P) { P.legL.rotation.x = P.legR.rotation.x = -1.45; P.armL.rotation.x = P.armR.rotation.x = -0.5; P.sh.visible = false; }
  function sign2(text, col, w) { var sp = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(320, 72, function (c, W, H) { c.fillStyle = '#FFF8EC'; c.fillRect(4, 4, W - 8, H - 8); c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = col; c.font = 'bold 30px "Gmarket Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 2); }), transparent: true, depthWrite: false })); sp.material.map.minFilter = T.LinearFilter; sp.scale.set(w || 3.4, (w || 3.4) * 72 / 320, 1); return sp; }
  function spot(x, z, label, col, r) { var g = new T.Group(); g.position.set(x, groundY(x, z) + 0.15, z); scene.add(g); obstacles.push({ x: x, z: z, r: r || 2.6 }); mapMarks.push({ x: x, z: z, s: 3, c: col, t: '놀이' }); if (label) { var sg = sign2(label, col); sg.position.set(0, 4.6, 0); g.add(sg); } return g; }
  function buildFun() {
    // 떡메치기 (장터 · 두 사람이 번갈아 떡메로 쿵)
    var g = spot(-16, 31, '🍡 떡메치기', '#C8473B', 2.8);
    g.add(box(2.6, 0.7, 1.6, 0x8A5A3A, 0, 0.35, 0)); var dough = box(1.3, 0.35, 0.9, 0xFFFFFF, 0, 0.88, 0); dough.userData.keep = true; g.add(dough);
    var pounders = [-1, 1].map(function (sx, i) {
      var P = person(hb(i ? 3 : 5)); P.g.position.set(sx * 2.0, 0, 0); P.g.rotation.y = -sx * Math.PI / 2; g.add(P.g);
      var m = new T.Group(); m.position.set(0, -0.8, 0.1); m.add(box(0.14, 1.4, 0.14, 0x7A4E30, 0, 0.5, 0)); m.add(box(0.5, 0.5, 0.9, 0x9A6A44, 0, 1.25, 0)); P.armR.add(m); return P;
    });
    funs.push(function (dt, tt) { pounders.forEach(function (P, i) { var k = (tt * 1.6 + i * 0.5) % 1, a = k < 0.6 ? -2.6 * (k / 0.6) : -2.6 + 2.6 * Math.min(1, (k - 0.6) / 0.12); P.armR.rotation.x = P.armL.rotation.x = a - 0.2; }); var hit = Math.min((tt * 1.6) % 0.5, 0.5 - (tt * 1.6) % 0.5); dough.scale.set(1 + (hit < 0.05 ? 0.15 : 0), hit < 0.05 ? 0.7 : 1, 1); });
    // 팽이치기 (얼음판 · 팽이 세 개가 돌고, 아이들이 채찍질)
    g = spot(16, 31, '🌀 팽이치기', '#4F86D9', 3.6);
    g.add(box(6, 0.06, 6, 0xCFE6F2, 0, 0.0, 0)); g.add(box(5.6, 0.07, 5.6, 0xE4F2F8, 0, 0.0, 0));
    var tops = [0, 1, 2].map(function (i) { var t2 = new T.Group(); t2.add(new T.Mesh(new T.CylinderGeometry(0.42, 0.05, 0.6, 8), new T.MeshLambertMaterial({ color: [0xE5484D, 0xF7C948, 0x3FA66B][i] }))); t2.children[0].position.y = 0.32; t2.add(box(0.5, 0.08, 0.5, 0xFFFFFF, 0, 0.6, 0)); g.add(t2); return t2; });
    var whippers = [[-2.4, 1.2], [2.2, -1.8]].map(function (pp, i) { var P = person(hb(i ? 1 : 2, 0.82)); P.g.position.set(pp[0], 0, pp[1]); P.g.rotation.y = Math.atan2(-pp[0], -pp[1]); P.armR.add(box(0.08, 0.08, 1.4, 0x5A3A2E, 0, -0.8, 0.6)); g.add(P.g); return P; });
    funs.push(function (dt, tt) { tops.forEach(function (t2, i) { var a = tt * (0.7 + i * 0.2) + i * 2.1, r = 1.1 + Math.sin(tt * 0.5 + i) * 0.4; t2.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); t2.rotation.y += dt * 22; t2.rotation.z = Math.sin(tt * 9 + i) * 0.08; }); whippers.forEach(function (P, i) { P.armR.rotation.x = -1.0 + Math.sin(tt * 5 + i * 2) * 0.7; }); });
    // 투호 (장터 · 항아리에 화살 던지기)
    g = spot(16, 42.5, '🏺 투호', '#2E7D4F', 2.6);
    var pot = new T.Group(); pot.position.set(0, 0, -1.6); pot.add(box(0.9, 0.9, 0.9, 0x3F6FC0, 0, 0.45, 0)); pot.add(box(0.6, 0.4, 0.6, 0x2F5DA8, 0, 1.1, 0)); pot.add(box(0.7, 0.1, 0.7, 0xF7C948, 0, 0.6, 0)); g.add(pot);
    var thrower = person(hb(0)); thrower.g.position.set(0, 0, 1.8); thrower.g.rotation.y = Math.PI; g.add(thrower.g);
    var watcher = person(hb(3)); watcher.g.position.set(1.8, 0, 0.4); watcher.g.rotation.y = -Math.PI * 0.6; g.add(watcher.g);
    var arrow = new T.Group(); arrow.add(box(0.07, 0.07, 1.3, 0xC9935F)); arrow.add(box(0.2, 0.2, 0.18, 0xE5484D, 0, 0, -0.6)); g.add(arrow); var stuck = [];
    funs.push(function (dt, tt) {
      var k = (tt % 2.6) / 2.6; thrower.armR.rotation.x = k < 0.25 ? -0.6 - k * 6 : -2.1 + Math.min(1, (k - 0.25) * 6) * 1.6;
      if (k > 0.3 && k < 0.7) { var u = (k - 0.3) / 0.4; arrow.visible = true; arrow.position.set(0, 2.6 + Math.sin(u * Math.PI) * 1.6 - u * 1.2, 1.4 - u * 3.0); arrow.rotation.x = -0.6 + u * 1.6; }
      else arrow.visible = false;
      var n3 = Math.floor(tt / 2.6) % 4; while (stuck.length > n3) pot.remove(stuck.pop()); while (stuck.length < n3) { var a2 = box(0.07, 1.0, 0.07, 0xC9935F, -0.2 + stuck.length * 0.2, 1.6, 0.05 * stuck.length); a2.rotation.z = (stuck.length - 1) * 0.15; pot.add(a2); stuck.push(a2); }
      watcher.armL.rotation.x = watcher.armR.rotation.x = k > 0.7 && k < 0.85 ? -2.6 : -0.4;
    });
    // 널뛰기 (1층 · 널판이 오르내리며 한 사람씩 높이 뜀)
    g = spot(-13, 6.8, '🤸 널뛰기', '#E5484D', 3.4);
    g.add(box(0.8, 0.5, 1.2, 0xF3E2C0, 0, 0.25, 0));
    var plank = new T.Group(); plank.position.y = 0.55; plank.add(box(5.4, 0.16, 0.9, 0xB8702E)); g.add(plank);
    var jumpers = [-1, 1].map(function (sx, i) { var P = person(hb(i ? 4 : 0)); g.add(P.g); return { P: P, sx: sx }; });
    funs.push(function (dt, tt) {
      var ph = tt * 2.4, ang = Math.sin(ph) * 0.22; plank.rotation.z = ang;
      jumpers.forEach(function (J) { var air = Math.max(0, J.sx * Math.cos(ph)) * 1.7, yy = Math.max(0.66, 0.66 + J.sx * Math.sin(ang) * 2.35) + air; J.P.g.position.set(J.sx * 2.35, yy, 0); J.P.armL.rotation.z = -0.8 - air * 0.3; J.P.armR.rotation.z = 0.8 + air * 0.3; J.P.legL.rotation.x = J.P.legR.rotation.x = air > 0.3 ? -0.4 : 0; });
    });
    // 제기차기 (1층 · 아이들이 둘러서서 차례로)
    g = spot(14, 6.6, '🪶 제기차기', '#8E5CC8', 2.6);
    var kickers = [0, 1, 2].map(function (i) { var a = i / 3 * Math.PI * 2 + 0.4, P = person(hb(i + 1, 0.82)); P.g.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5); P.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); g.add(P.g); return { P: P, a: a }; });
    var jegi = new T.Group(); jegi.add(box(0.26, 0.12, 0.26, 0xF7C948)); [0xE5484D, 0x4F86D9, 0x3FA66B, 0xF48FB1].forEach(function (c, k) { var f = box(0.08, 0.5, 0.08, c, Math.cos(k * 1.57) * 0.08, 0.28, Math.sin(k * 1.57) * 0.08); f.rotation.z = Math.cos(k * 1.57) * 0.4; f.rotation.x = Math.sin(k * 1.57) * 0.4; jegi.add(f); }); g.add(jegi);
    funs.push(function (dt, tt) {
      var k = tt * 1.4, who = Math.floor(k) % 3, u = k % 1, K = kickers[who], kx = Math.cos(K.a) * 0.9, kz = Math.sin(K.a) * 0.9;
      jegi.position.set(kx, 0.5 + Math.sin(u * Math.PI) * 2.4, kz); jegi.rotation.y += dt * 3;
      kickers.forEach(function (Q, i) { Q.P.legR.rotation.x = i === who && (u < 0.12 || u > 0.92) ? -1.2 : 0; Q.P.armL.rotation.z = i === who ? -0.6 : 0; });
    });
    // 강강술래 (2층 옆마당 · 손잡고 빙글빙글)
    g = spot(17.5, -33, '💃 강강술래', '#E8902A', 3.2);
    var ring = new T.Group(); g.add(ring);
    var dancers = [0, 1, 2, 3, 4, 5].map(function (i) { var a = i / 6 * Math.PI * 2, P = person(hb(i)); P.g.position.set(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4); P.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)); P.armL.rotation.z = -1.1; P.armR.rotation.z = 1.1; ring.add(P.g); return P; });
    funs.push(function (dt, tt) { ring.rotation.y = -tt * 0.6; dancers.forEach(function (P, i) { var sw = Math.sin(tt * 7 + i) * 0.5; P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.g.position.y = Math.abs(Math.sin(tt * 7 + i)) * 0.08; }); });
    // 떡국 먹는 가족 (2층 옆마당 · 상에 둘러앉음)
    g = spot(-17.5, -33, '🍲 떡국 한 그릇', '#7A4A2A', 2.8);
    g.add(box(2.6, 0.12, 2.6, 0xC8473B, 0, 0.06, 0)); g.add(box(1.6, 0.14, 1.2, 0x7A4E30, 0, 0.75, 0)); [-0.6, 0.6].forEach(function (x2) { g.add(box(0.14, 0.6, 1.0, 0x5A3A2E, x2, 0.35, 0)); });
    [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]].forEach(function (b2) { g.add(box(0.36, 0.18, 0.36, 0xFFFFFF, b2[0], 0.92, b2[1])); g.add(box(0.28, 0.05, 0.28, 0xF4EEE2, b2[0], 1.02, b2[1])); g.add(box(0.08, 0.05, 0.08, 0xF7C948, b2[0] + 0.05, 1.05, b2[1])); });
    var eaters = [[0, 1.5, Math.PI, hb(3)], [0, -1.5, 0, hb(1)], [1.5, 0, -Math.PI / 2, hb(2, 0.8)], [-1.5, 0, Math.PI / 2, hb(4, 0.8)]].map(function (e) { var P = person(e[3]); P.g.position.set(e[0], 0.05, e[1]); P.g.rotation.y = e[2]; sitP(P); g.add(P.g); return P; });
    funs.push(function (dt, tt) { eaters.forEach(function (P, i) { P.armR.rotation.x = -0.9 - Math.max(0, Math.sin(tt * 2.2 + i * 1.3)) * 0.7; }); });
    // 꼭대기에서 작은 연 날리는 아이들
    [[-10, -24], [10, -22], [-4, -17]].forEach(function (kp, i) {
      var gy = groundY(kp[0], kp[1]) + 0.15, P = person(hb(i + 2, 0.82)); P.g.position.set(kp[0], gy, kp[1]); P.g.rotation.y = Math.PI; P.armR.rotation.x = P.armL.rotation.x = -2.0; scene.add(P.g); obstacles.push({ x: kp[0], z: kp[1], r: 0.7 });
      var kt2 = new T.Sprite(new T.SpriteMaterial({ map: kiteTex(i % 4, false), transparent: true, fog: false })); kt2.scale.set(1.4, 1.8, 1); scene.add(kt2);
      var ln = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3)), new T.LineBasicMaterial({ color: 0xFFF6E0 })); scene.add(ln);
      funs.push(function (dt, tt) { var kx = kp[0] + Math.sin(tt * 0.8 + i) * 1.5, ky = gy + 9 + Math.sin(tt * 1.3 + i) * 0.8, kz = kp[1] - 7 + Math.cos(tt * 0.6 + i) * 1.2; kt2.position.set(kx, ky, kz); kt2.material.rotation = Math.sin(tt * 1.5 + i) * 0.2; var a3 = ln.geometry.attributes.position.array; a3[0] = kp[0]; a3[1] = gy + 2.6; a3[2] = kp[1] - 0.4; a3[3] = kx; a3[4] = ky - 0.8; a3[5] = kz; ln.geometry.attributes.position.needsUpdate = true; P.armR.rotation.x = -2.0 + Math.sin(tt * 1.3 + i) * 0.15; });
    });
    // 한복 입은 가족들 (계단길을 오르내림)
    [[[1.7, 46], [1.7, -16], 0.1], [[-1.7, -16], [-1.7, 46], 0.6]].forEach(function (F, fi) {
      [0, 1, 2].forEach(function (k) { var P = person(hb(fi * 3 + k, k ? 0.8 : 1.05)); scene.add(P.g); life.push({ kind: 'line', P: P, a: [F[0][0] + (k - 1) * 0.5, F[0][1]], b: [F[1][0] + (k - 1) * 0.5, F[1][1]], u: F[2] - k * 0.012, dir: 1, spd: 1.8, ph: k * 1.7 + fi }); });
    });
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
      } else if (L.kind === 'line') {
        if (L.stop > 0) { P.legL.rotation.x = P.legR.rotation.x = 0; P.armR.rotation.z = 0; P.armR.rotation.x = -1.4; P.armL.rotation.x = -1.4; return; }
        var lx = L.b[0] - L.a[0], lz = L.b[1] - L.a[1], ll = Math.hypot(lx, lz) || 1;
        L.u += L.dir * L.spd * dt / ll; if (L.u > 1) { L.u = 1; L.dir = -1; } if (L.u < 0) { L.u = 0; L.dir = 1; }
        var x2 = L.a[0] + lx * L.u, z2 = L.a[1] + lz * L.u;
        P.g.position.set(x2, groundY(x2, z2) + 0.15 + Math.abs(Math.sin(tt * 9 + L.ph)) * 0.1, z2);
        P.g.rotation.y = Math.atan2(lx * L.dir, lz * L.dir);
        var sw2 = Math.sin(tt * 9 + L.ph) * 0.6; P.legL.rotation.x = sw2; P.legR.rotation.x = -sw2; P.armL.rotation.x = -sw2 * 0.7;
        if (L.wave) { P.armL.rotation.x = 0; P.armR.rotation.x = 0; P.armR.rotation.z = 2.5 + Math.sin(tt * 7) * 0.35; } else P.armR.rotation.x = sw2 * 0.7;
        if (L.holding) P.armL.rotation.x = -1.1;
      } else if (L.kind === 'sit') {
        P.armL.rotation.x = L.holding ? -1.1 : -0.5 + Math.sin(tt * 1.3 + L.ph) * 0.12; P.armR.rotation.x = -0.5 - Math.sin(tt * 1.7 + L.ph) * 0.12;
        P.g.children[0] && (P.g.rotation.z = Math.sin(tt * 0.9 + L.ph) * 0.025);
      } else {
        P.armR.rotation.x = -0.7 + Math.sin(tt * 2 + L.ph) * 0.25;
      }
    });
    cats.forEach(function (c) {
      c.tm -= dt; if (c.tm < 0) { c.tm = 1.5 + Math.random() * 3; c.rt = c.rmin + Math.random() * (c.rmax - c.rmin); if (Math.random() < 0.35) c.dir *= -1; c.spd = 2.5 + Math.random() * 3; }
      c.r += (c.rt - c.r) * Math.min(1, dt * 1.5); c.ang += c.spd * c.dir * dt / c.r;
      var x = c.cx + Math.cos(c.ang) * c.r, z = c.cz + Math.sin(c.ang) * c.r, g = c.C.g;
      g.position.set(x, c.cy + 0.15 + Math.abs(Math.sin(tt * 14 + c.ang)) * 0.22, z);
      g.rotation.y = Math.atan2(-Math.sin(c.ang) * c.dir, Math.cos(c.ang) * c.dir);
      var sw = Math.sin(tt * 14 + c.ang) * 0.8; c.C.legs[0].rotation.x = sw; c.C.legs[1].rotation.x = -sw; c.C.legs[2].rotation.x = -sw; c.C.legs[3].rotation.x = sw;
      c.C.tail.rotation.x = -0.7 + Math.sin(tt * 6 + c.ang) * 0.3;
    });
    santaUpdate(dt, tt);
    funs.forEach(function (f) { f(dt, tt); });
    if (sleigh) { var a = tt * 0.09; sleigh.position.set(TREE.x + Math.cos(a) * 46, 48 + Math.sin(tt * 0.9) * 2, TREE.z + Math.sin(a) * 46); sleigh.rotation.y = Math.atan2(TREE.x - sleigh.position.x, TREE.z - sleigh.position.z); sleigh.rotation.z = Math.sin(tt * 1.1) * 0.18; }
    yuts.forEach(function (Y) {
      Y.t += dt;
      var cyc = 3.2, k = Y.t % cyc, thrower = Y.ppl[Math.floor(Y.t / cyc) % Y.ppl.length];
      Y.ppl.forEach(function (P, i) { P.armR.rotation.x = P === thrower && k < 0.5 ? -2.6 : -0.5 + Math.sin(tt * 2 + i) * 0.08; P.armL.rotation.x = k > 1.5 && k < 2.1 && P !== thrower ? -2.4 : -0.5; });
      if (k < 1.1) {
        if (!Y.land.length || Y.t % cyc < dt * 1.5) Y.land = Y.sticks.map(function () { return Math.random() < 0.5 ? 0 : Math.PI; });
        var h = Math.sin(k / 1.1 * Math.PI) * 2.6;
        Y.sticks.forEach(function (st, i) { st.position.y = 0.2 + h + i * 0.05; st.rotation.x = k * (9 + i * 2); st.rotation.y = k * (1.5 + i * 0.4); });
      } else Y.sticks.forEach(function (st, i) { st.position.y = 0.2; st.rotation.x = Y.land[i] || 0; st.rotation.y = i * 0.35 - 0.5; });
    });
    if (sebae) { var bw = (tt % 3.4) < 1.6 ? Math.sin(Math.min(1, (tt % 3.4) / 1.6) * Math.PI) : 0; sebae.lamb.g.rotation.x = bw * 0.55; sebae.lamb.g.position.y = -bw * 0.05; sebae.say.visible = (tt % 6.8) < 3.4; }
  }

  // ---------- 작은 지도 (위가 학원 쪽 · 내 위치 · 보는 방향 · 산타) ----------
  var mapCv, mapCx, mapBase, MK = 1.0;
  function mxy(x, z) { return [120 + x * MK, 112 + z * MK]; }
  function hexOf(c) { return typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c; }
  function pxTree(g, cx, cy, u) {
    // 8비트 연 날리는 언덕 + 언덕 위 방패연 (u = 한 칸 크기)
    var rows = [[-1, 3], [-2, 5], [-3, 7], [-4, 9], [-5, 11]];
    rows.forEach(function (r, i) { g.fillStyle = i % 2 ? '#4E8A56' : '#5E9C62'; g.fillRect(cx + r[0] * u - u / 2, cy + (i - 1) * u, r[1] * u, u); });
    g.fillStyle = '#F7F3F7'; g.fillRect(cx - u * 1.5, cy - u, u * 3, u * 0.4);
    g.fillStyle = '#5A3A2E'; g.fillRect(cx - 1, cy - 5 * u, 2, 4 * u);
    g.fillStyle = '#FFF6E6'; g.fillRect(cx - u * 1.2, cy - 7.6 * u, u * 2.4, u * 2.8);
    g.fillStyle = '#E5484D'; g.fillRect(cx - u * 1.2, cy - 7.6 * u, u * 2.4, u * 0.6); g.fillStyle = '#4F86D9'; g.fillRect(cx - u * 0.4, cy - 6.6 * u, u * 0.8, u * 0.8);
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
    var bg = g.createRadialGradient(120, 120, 20, 120, 120, 170); bg.addColorStop(0, '#FFF9EE'); bg.addColorStop(1, '#EFE2CC'); g.fillStyle = bg; g.fillRect(0, 0, 240, 240);
    // 눈 쌓인 바닥 무늬
    var rr = rnd(77); g.fillStyle = 'rgba(210,190,160,.35)'; for (var i = 0; i < 60; i++) g.fillRect(Math.floor(rr() * 60) * 4, Math.floor(rr() * 60) * 4, 4, 4);
    // 바깥 전나무
    g.fillStyle = 'rgba(46,125,79,.5)'; for (var j = 0; j < 26; j++) { var an = j / 26 * 6.283 + rr() * 0.2, rd = 108 + rr() * 10; var px2 = 120 + Math.cos(an) * rd, py2 = 112 + Math.sin(an) * rd; g.fillRect(px2 - 3, py2 - 6, 6, 4); g.fillRect(px2 - 5, py2 - 2, 10, 5); }
    // 입구 길 · 층층 언덕 (위로 갈수록 진하게)
    g.fillStyle = '#E6D3B4'; var e0 = mxy(-PATH, 20), e1 = mxy(PATH, 100); g.fillRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]);
    ['#E8DCC6', '#DCCAA8', '#CDB58A'].forEach(function (col, i) { var t = TER[i], a0 = mxy(-t[0], t[2]), a1 = mxy(t[0], t[1]); g.fillStyle = col; g.fillRect(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1]); g.strokeStyle = '#9C8A6A'; g.lineWidth = 2; g.strokeRect(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1]); });
    var p0 = mxy(-PATH, -42 - BACK), p1 = mxy(PATH, 24); g.fillStyle = '#F6E9D0'; g.fillRect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]);
    g.fillStyle = '#9C8A6A'; TER.forEach(function (t) { for (var k = 0; k < 4; k++) { var s0 = mxy(-PATH, t[1] + k); g.fillRect(s0[0], s0[1], PATH * 2 * MK, 1); } });
    var c0 = mxy(TREE.x, TREE.z);
    mapMarks.forEach(function (m) {
      var a = mxy(m.x, m.z), h = Math.max(6, m.s * MK * 0.42), tall = m.t && m.t !== '학원';
      if (m.t === '놀이') { g.fillStyle = '#FFFFFF'; g.fillRect(a[0] - 5, a[1] - 5, 10, 10); g.fillStyle = m.c; g.fillRect(a[0] - 4, a[1] - 4, 8, 8); g.fillStyle = '#F7C948'; g.fillRect(a[0] - 1, a[1] - 1, 2, 2); return; }
      if (m.t === '세배') { g.fillStyle = '#8E5CC8'; g.fillRect(a[0] - 4, a[1] - 6, 8, 8); g.fillStyle = '#FFFFFF'; g.fillRect(a[0] - 4, a[1] + 3, 8, 6); return; }
      if (m.t === '윷') { g.fillStyle = '#B8433A'; g.fillRect(a[0] - 8, a[1] - 8, 16, 16); g.fillStyle = '#E9C98F'; g.fillRect(a[0] - 6, a[1] - 6, 12, 12); g.fillStyle = '#8A5A3A'; [-4, -1, 2].forEach(function (o2) { g.fillRect(a[0] + o2, a[1] - 4, 2, 8); }); return; }
      pxHouse(g, a[0], a[1], h, hexOf(m.c), m.t === '학원' ? '#3E4A56' : tall ? '#888' : '#3E4A56', tall);
      if (m.t) { g.font = 'bold 14px "Gmarket Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var ty = a[1] + h * (tall ? 1.35 : 1.3); g.lineWidth = 4; g.strokeStyle = '#7A4A2A'; g.strokeText(m.t, a[0], ty); g.fillStyle = '#FFFFFF'; g.fillText(m.t, a[0], ty); }
    });
    pxTree(g, c0[0], c0[1] + 6, 2.6);
  }
  var mapSnow = [];
  function drawMap(tt) {
    if (!mapBase) return;
    var g = mapCx; g.drawImage(mapBase, 0, 0);
    // 청사초롱 반짝
    var on = Math.floor(tt * 2) % 2;
    lampSpots.forEach(function (L, i) { var a = mxy(L[0], L[1]); g.fillStyle = (i + on) % 2 ? '#E5484D' : '#3F6FC0'; g.fillRect(a[0] - 2, a[1] - 2, 4, 4); });
    // 내리는 눈 (조금)
    if (!mapSnow.length) for (var s2 = 0; s2 < 26; s2++) mapSnow.push([Math.random() * 240, Math.random() * 240, 8 + Math.random() * 10]);
    g.fillStyle = '#FFFFFF'; mapSnow.forEach(function (f2) { f2[1] = (f2[1] + f2[2] * 0.03) % 240; g.fillRect(Math.round(f2[0] / 3) * 3, Math.round(f2[1] / 3) * 3, 3, 3); });
    // 큰 양 (하얀 털 · 갈색 뿔)
    if (santaL) { var sp = santaL.P.g.position, a = mxy(sp.x, sp.z); g.fillStyle = '#4A3A36'; g.fillRect(a[0] - 8, a[1] - 7, 16, 14); g.fillStyle = '#FFFFFF'; g.fillRect(a[0] - 7, a[1] - 6, 14, 12); g.fillStyle = '#FFE1CF'; g.fillRect(a[0] - 4, a[1] - 2, 8, 6); g.fillStyle = '#2A1C1E'; g.fillRect(a[0] - 3, a[1], 2, 2); g.fillRect(a[0] + 1, a[1], 2, 2); g.fillStyle = '#C9A27A'; g.fillRect(a[0] - 10, a[1] - 5, 3, 4); g.fillRect(a[0] + 7, a[1] - 5, 3, 4); }
    // 나 (분홍 하트 + 보는 방향)
    var m = mxy(pos.x, pos.z), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    g.fillStyle = 'rgba(200,71,59,.22)'; g.beginPath(); g.moveTo(m[0], m[1]);
    g.lineTo(m[0] + (fx * 36 - fz * 18), m[1] + (fz * 36 + fx * 18)); g.lineTo(m[0] + (fx * 36 + fz * 18), m[1] + (fz * 36 - fx * 18)); g.closePath(); g.fill();
    var u = 2.4 + (Math.floor(tt * 2.5) % 2) * 0.5, HT = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    g.fillStyle = '#FFFFFF'; HT.forEach(function (row, y) { for (var x = 0; x < 7; x++) if (row[x] === 'X') g.fillRect(m[0] + (x - 3.5) * u - 1.5, m[1] + (y - 3) * u - 1.5, u + 3, u + 3); });
    g.fillStyle = '#C8473B'; HT.forEach(function (row, y) { for (var x = 0; x < 7; x++) if (row[x] === 'X') g.fillRect(m[0] + (x - 3.5) * u, m[1] + (y - 3) * u, u, u); });
    // 범례 띠
    g.fillStyle = 'rgba(255,248,236,.94)'; g.fillRect(0, 216, 240, 24); g.fillStyle = '#D9A35A'; g.fillRect(0, 216, 240, 2);
    g.font = 'bold 13px "Gmarket Sans", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#C8473B'; g.fillText('♥ 나', 10, 233); g.fillStyle = '#7A4A2A'; g.fillText('🐑 큰 양', 62, 233); g.fillStyle = '#2E7D4F'; g.fillText('🪁 꼭대기', 140, 233);
  }

  // ---------- 마을 만들기 ----------
  // 오르막 해돋이 마을 (원장님 2026-12-08 "크리스마스처럼 둥근 광장 말고 다른 모양" → 고름 "오르막 해돋이 마을")
  // 아래 입구 장터(높이 0) → 1층 한옥 · 윷놀이(3) → 2층 학원 · 세배(6) → 꼭대기 연 날리는 곳(9). 가운데 돌계단으로만 오르내림
  // [x 반너비, 앞(남쪽) z, 뒤(북쪽) z, 높이]
  var TER = [[30, 20, -42, 3], [21, 4, -42, 6], [14, -12, -42, 9]], PATH = 2.6, STEP = 4, BACK = 12;
  function groundY(x, z) {
    var y = 0, i, t;
    for (i = 0; i < TER.length; i++) { t = TER[i]; if (Math.abs(x) <= t[0] && z <= t[1] && z >= t[2]) y = t[3]; }
    if (Math.abs(x) <= PATH) for (i = 0; i < TER.length; i++) { t = TER[i]; var lo = i ? TER[i - 1][3] : 0; if (z > t[1] && z <= t[1] + STEP) y = Math.max(y, lo + (t[3] - lo) * (1 - (z - t[1]) / STEP)); }
    // 뒤쪽 돌계단 (꼭대기 → 언덕 뒤 평지 · 원장님 2026-12-20)
    var tb = TER[TER.length - 1]; if (Math.abs(x) <= PATH && z < tb[2] && z >= tb[2] - BACK) y = Math.max(y, tb[3] * (1 - (tb[2] - z) / BACK));
    return y;
  }
  var groundHits = [], lampSpots = [];
  function build() {
    T = window.THREE;
    R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    scene = new T.Scene();
    scene.background = canvasTex(4, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E5C9A'); gr.addColorStop(0.42, '#8FA3CF'); gr.addColorStop(0.72, '#F6C9A0'); gr.addColorStop(1, '#FFB27A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.background.magFilter = T.LinearFilter;
    scene.fog = new T.Fog(0xF3C9A6, 90, 240);
    cam = new T.PerspectiveCamera(50, 1, 0.5, 500);
    scene.add(new T.HemisphereLight(0xFFF1E0, 0x9C8A7A, 1.0)); scene.add(new T.AmbientLight(0xFFE6CC, 0.12));
    var moonL = new T.DirectionalLight(0xFFD2A0, 0.55); moonL.position.set(10, 30, -80); scene.add(moonL);

    // 땅 (아래 평지) · 입구 길
    var ground = new T.Mesh(new T.PlaneGeometry(420, 420), new T.MeshLambertMaterial({ color: 0xEEE7DC })); ground.rotation.x = -Math.PI / 2; ground.name = 'ground'; scene.add(ground); groundHits.push(ground);
    scene.add(box(PATH * 2 + 1, 0.1, 40, 0xD9C8AE, 0, 0.05, 44));
    // 쌓인 눈 더미 (평지에만)
    var rr = rnd(7), lumps = [];
    for (var i = 0; i < 300; i++) { var a = rr() * Math.PI * 2, d = 20 + rr() * 100, x = Math.cos(a) * d, z = Math.sin(a) * d; if ((Math.abs(x) < 34 && z < 24 && z > -46) || (Math.abs(x) < 10 && z > 20) || inZone(x, z, 2)) continue; lumps.push([x, 0.25, z, rr() < 0.5 ? 0xF7F2EA : 0xEEE7DC, 1 + rr() * 2.5, 0.5 + rr() * 0.6, 1 + rr() * 2.5]); }
    scene.add(voxels(lumps, 1));

    // 층층 언덕 (돌 축대 + 위는 눈) · 가운데 돌계단
    var stones = [], rst = rnd(17), STONE = [0xA79C8E, 0x978C7E, 0xB5AA9B, 0x8C8274];
    TER.forEach(function (t, i) {
      var lo = i ? TER[i - 1][3] : 0, w = t[0] * 2, dpt = t[1] - t[2], cz = (t[1] + t[2]) / 2;
      var body = box(w, t[3], dpt, 0x9C9284, 0, t[3] / 2, cz); scene.add(body);
      var top = box(w + 0.2, 0.3, dpt + 0.2, 0xF1EBE1, 0, t[3] + 0.0, cz); scene.add(top); groundHits.push(top);
      // 앞 축대 돌 (아래층 위로 보이는 부분만)
      for (var sx = -t[0] + 0.5; sx < t[0]; sx += 1) { if (Math.abs(sx) <= PATH) continue; for (var sy = lo; sy < t[3]; sy += 1) stones.push([sx, sy + 0.5, t[1] + 0.08, STONE[Math.floor(rst() * 4)], 0.96, 0.96, 0.3]); }
      // 옆 축대 돌
      [-1, 1].forEach(function (sg) { for (var sz = t[2] + 0.5; sz < t[1]; sz += 1) for (var sy2 = (i ? (Math.abs(sg * t[0]) <= TER[i - 1][0] ? lo : 0) : 0); sy2 < t[3]; sy2 += 1) stones.push([sg * (t[0] + 0.08), sy2 + 0.5, sz, STONE[Math.floor(rst() * 4)], 0.3, 0.96, 0.96]); });
      // 앞 가장자리 눈 · 풀
      for (var ex = -t[0]; ex < t[0]; ex += 1.5) if (Math.abs(ex) > PATH + 0.5 && rst() < 0.5) stones.push([ex + 0.7, t[3] + 0.25, t[1] - 0.5, rst() < 0.6 ? 0xFFFFFF : 0x5E9C62, 1.2, 0.4, 0.8]);
      // 길 (계단 위부터 다음 층 계단까지)
      var nz = i < TER.length - 1 ? TER[i + 1][1] + STEP : t[2];
      scene.add(box(PATH * 2, 0.06, t[1] - nz, 0xD9C8AE, 0, t[3] + 0.17, (t[1] + nz) / 2));
      // 돌계단 (이 층 앞, 아래층 위)
      var n = 8;
      for (var k = 0; k < n; k++) { var hgt = (t[3] - lo) * (k + 1) / n, dz2 = STEP / n; var st = box(PATH * 2, hgt, dz2, k % 2 ? 0xB8AFA2 : 0xC4BCB0, 0, lo + hgt / 2, t[1] + STEP - (k + 0.5) * dz2); scene.add(st); groundHits.push(st); }
      [-1, 1].forEach(function (sg) { scene.add(box(0.5, (t[3] - lo) + 0.6, STEP, 0x8C8274, sg * (PATH + 0.25), lo + (t[3] - lo) / 2 + 0.3, t[1] + STEP / 2)); });
    });
    // 뒤쪽 돌계단: 꼭대기 뒤 가장자리에서 언덕 뒤 평지로 내려감
    (function () {
      var tb = TER[TER.length - 1], n = 16, dz = BACK / n;
      for (var k = 0; k < n; k++) { var hgt = tb[3] * (n - k) / n; var st = box(PATH * 2, hgt, dz, k % 2 ? 0xB8AFA2 : 0xC4BCB0, 0, hgt / 2, tb[2] - (k + 0.5) * dz); scene.add(st); groundHits.push(st); stones.push([0, hgt + 0.08, tb[2] - (k + 0.5) * dz, 0xF7F3F7, PATH * 2 - 0.4, 0.12, dz * 0.55]); }
      [-1, 1].forEach(function (sg) { for (var k2 = 0; k2 < n; k2++) { var h2 = tb[3] * (n - k2) / n; stones.push([sg * (PATH + 0.25), h2 / 2 + 0.3, tb[2] - (k2 + 0.5) * dz, STONE[k2 % 4], 0.5, h2 + 0.6, dz]); } });
      scene.add(box(PATH * 2, 0.06, 8, 0xD9C8AE, 0, 0.05, tb[2] - BACK - 4));
      [-1, 1].forEach(function (sg) { var x = sg * (PATH + 1.2), z = tb[2] - BACK - 1.5; scene.add(box(0.35, 4.4, 0.35, 0x3E2C2E, x, 2.2, z)); scene.add(box(0.9, 0.5, 0.9, 0xE5484D, x, 4.9, z, true)); scene.add(box(0.9, 0.45, 0.9, 0x3F6FC0, x, 4.42, z, true)); obstacles.push({ x: x, z: z, r: 0.6 }); lampSpots.push([x, z]); });
    })();
    scene.add(voxels(stones, 1));

    // 꼭대기: 깃대 (연 줄이 모이는 곳) + 얼레 든 아이 + 연 받침대
    var TY = TER[2][3];
    var pole = box(0.36, 3.6, 0.36, 0x6B4A2E, TREE.x, TY + 1.8, TREE.z); scene.add(pole); treeHit.push(pole);
    scene.add(box(0.9, 0.5, 0.9, 0xC8473B, TREE.x, TY + 3.7, TREE.z, true));
    var plinth = box(3.2, 0.5, 3.2, 0xB8AFA2, TREE.x, TY + 0.25, TREE.z); scene.add(plinth); treeHit.push(plinth);
    [-1, 1].forEach(function (s3) { scene.add(box(0.12, 0.9, 0.9, 0x8A5A3A, TREE.x + s3 * 0.55, TY + 0.95, TREE.z + 2.0)); }); scene.add(box(1.2, 0.18, 0.18, 0x8A5A3A, TREE.x, TY + 0.95, TREE.z + 2.0));
    var kid = person({ coat: 0xF48FB1, hair: 0x2A1C1E, longHair: 1, scarf: 0xF7C948, s: 1.0 }); kid.g.position.set(TREE.x + 2.2, TY, TREE.z + 1.2); kid.g.rotation.y = 0.6; kid.armL.rotation.x = kid.armR.rotation.x = -2.2; scene.add(kid.g); life.push({ kind: 'idle', P: kid, ph: 5 });
    bulbsA = voxels([[0, -5, 0, 0xFFFFFF]], 0.1, true); bulbsB = voxels([[0, -5, 0, 0xFFFFFF]], 0.1, true);
    obstacles.push({ x: TREE.x, z: TREE.z, r: 1.9 });
    // 해 (꼭대기 뒤에서 떠오름)
    starGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,170,90'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    starGlow.position.set(0, 26, -190); starGlow.scale.set(90, 90, 1); scene.add(starGlow);
    sunDisc = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(32, 32, function (g) { for (var yy = 0; yy < 32; yy++) for (var xx = 0; xx < 32; xx++) { var dx = xx - 15.5, dy = yy - 15.5, d2 = dx * dx + dy * dy; if (d2 < 225) { g.fillStyle = d2 < 120 ? '#FFE9A8' : d2 < 180 ? '#FFC870' : '#FF9F55'; g.fillRect(xx, yy, 1, 1); } } }), fog: false, transparent: true }));
    sunDisc.position.set(0, 26, -189); sunDisc.scale.set(30, 30, 1); scene.add(sunDisc);
    var tl = new T.PointLight(0xFFC98A, 0.6, 26); tl.position.set(TREE.x, TY + 6, TREE.z + 6); scene.add(tl);

    // 목표 연 자리 (꼭대기 위 하늘, 여러 높이 · 각도)
    SLOTS = [];
    var ga = 2.399963, n2 = 0;
    [[TY + 9, 7, 7], [TY + 12, 9, 10], [TY + 15, 11, 13], [TY + 18, 13, 16], [TY + 21, 15, 19]].forEach(function (row) {
      for (var k = 0; k < row[1]; k++) { var ang = (n2++) * ga; SLOTS.push({ a: ang, y: row[0] + (k % 3) * 0.9, r: row[2] + (k % 2) * 1.5 }); }
    });
    tagGroup = new T.Group(); scene.add(tagGroup);
    strings = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xFFF6E0, transparent: true, opacity: 0.7 })); scene.add(strings);

    // 한옥 (층마다 남쪽 = 아래를 봄) · 큰 집은 학원
    // [x, z, 너비, 높이, 깊이, 벽색, 지붕색, 간판(1 = 학원)]
    var HOUSES = [[-13, -3, 12, 8, 9, 0xF6EEDF, 0x3E4A56, 1], [13, -4, 7, 5.5, 6.5, 0xF4EADB, 0x46525E], [-20, 12, 6.5, 5, 6, 0xF6EEDF, 0x3A4552], [20, 12, 6.5, 5, 6, 0xF2E7D5, 0x46525E],
      [-9.5, -36, 6.5, 5, 5.5, 0xF4EADB, 0x3A4552], [9.5, -36, 6.5, 5, 5.5, 0xF6EEDF, 0x46525E], [-25, -20, 6, 4.6, 6, 0xF2E7D5, 0x3E4A56], [25, -20, 6, 4.6, 6, 0xF4EADB, 0x3A4552]];
    HOUSES.forEach(function (H) { houseOf(H); });

    // 기획사 사옥 (아래 평지에 둘러서서 언덕을 봄)
    buildCompanies();

    // 청사초롱 가로등 (길 양옆, 층마다) + 길을 가로지르는 색동 등 줄
    var lampTex = glowTex('255,200,120'), gA = [], gB = [];
    [38, 26, 16, 0, -6, -16].forEach(function (lz, li) {
      var gy = groundY(PATH + 1.2, lz);
      [-1, 1].forEach(function (sg) {
        var x = sg * (PATH + 1.2), z = lz, y0 = groundY(x, z) + 0.15;
        scene.add(box(0.35, 4.4, 0.35, 0x3E2C2E, x, y0 + 2.2, z));
        scene.add(box(0.9, 0.5, 0.9, 0xE5484D, x, y0 + 4.9, z, true)); scene.add(box(0.9, 0.45, 0.9, 0x3F6FC0, x, y0 + 4.42, z, true)); scene.add(box(1.0, 0.12, 1.0, 0xE8B23A, x, y0 + 5.2, z)); scene.add(box(1.0, 0.12, 1.0, 0xE8B23A, x, y0 + 4.18, z)); scene.add(box(0.12, 0.5, 0.12, 0xE5484D, x, y0 + 3.9, z));
        var gl = new T.Sprite(new T.SpriteMaterial({ map: lampTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl.position.set(x, y0 + 4.7, z); gl.scale.set(5, 5, 1); scene.add(gl);
        if (li % 2 === 0) { var pl = new T.PointLight(0xFFC27A, 0.6, 14); pl.position.set(x, y0 + 4.2, z); scene.add(pl); }
        obstacles.push({ x: x, z: z, r: 0.6 }); lampSpots.push([x, z]);
      });
      bulbLine([-(PATH + 1.2), gy + 5.3, lz], [PATH + 1.2, gy + 5.3, lz], 0.7, 0.55, gA, gB, li);
    });
    // 깃대에서 꼭대기 네 귀퉁이로 내려오는 색동 등 줄 + 색동 기둥
    [[-11, -15], [11, -15], [-11, -39], [11, -39]].forEach(function (c4, i) {
      for (var k = 0; k < 8; k++) scene.add(box(0.42, 0.5, 0.42, BULB[(k + i) % 5], c4[0], TY + 0.25 + k * 0.5, c4[1]));
      scene.add(box(0.7, 0.4, 0.7, 0xF7C948, c4[0], TY + 4.2, c4[1], true)); obstacles.push({ x: c4[0], z: c4[1], r: 0.6 });
      bulbLine([TREE.x, TY + 3.6, TREE.z], [c4[0], TY + 4.2, c4[1]], 0.9, 0.75, gA, gB, i);
    });
    addBulbs(scene, gA, gB, 0.3);
    // 꼭대기 복주머니
    var rg = rnd(21);
    for (var gi = 0; gi < 7; gi++) { var ga2 = gi / 7 * Math.PI * 2 + 0.3, gr2 = 3.2 + rg() * 0.5, pc = pouchMesh(0.6 + rg() * 0.4, BULB[gi % 5]); pc.position.set(TREE.x + Math.cos(ga2) * gr2, TY + 0.3, TREE.z + Math.sin(ga2) * gr2); pc.rotation.y = rg() * 3; }
    // 꼭대기 벤치 (깃대를 보며 연 구경)
    [[-6.5, -20], [6.5, -20], [-6.5, -30], [6.5, -30]].forEach(function (b) {
      var g2 = new T.Group(); g2.position.set(b[0], TY + 0.15, b[1]); g2.rotation.y = Math.atan2(TREE.x - b[0], TREE.z - b[1]);
      g2.add(box(3, 0.25, 0.9, 0x7A4E3A, 0, 0.75, 0)); g2.add(box(3, 0.8, 0.2, 0x7A4E3A, 0, 1.25, -0.4)); g2.add(box(3.1, 0.15, 0.95, 0xF7F3F7, 0, 0.92, 0));
      g2.add(box(0.2, 0.75, 0.8, 0x3E2C2E, -1.3, 0.37, 0)); g2.add(box(0.2, 0.75, 0.8, 0x3E2C2E, 1.3, 0.37, 0)); scene.add(g2);
      obstacles.push({ x: b[0], z: b[1], r: 1.6 });
    });
    // 바깥 전나무 (평지 · 언덕과 기획사 자리는 비움)
    var rp = rnd(11), pines = [], CO = [[100, 0], [-82, -57], [82, -57], [-95, 25], [-64, 77]];
    for (var p = 0; p < 170; p++) {
      var a3 = rp() * Math.PI * 2, d3 = 36 + rp() * 84, px = Math.cos(a3) * d3, pz = Math.sin(a3) * d3, s3 = 0.8 + rp() * 0.7;
      if ((Math.abs(px) < 35 && pz < 26 && pz > -47) || (Math.abs(px) < 12 && pz > 20) || inZone(px, pz, 4)) continue;
      if (CO.some(function (c5) { return Math.hypot(px - c5[0], pz - c5[1]) < 15; })) continue;
      pines.push([px, 1 * s3, pz, 0x4A2E24, 0.8 * s3, 2 * s3, 0.8 * s3]);
      [[3.6, 2], [2.7, 3.6], [1.7, 5]].forEach(function (L, j) {
        pines.push([px, L[1] * s3 + 0.6 * s3, pz, j % 2 ? 0x3B6E4A : 0x2E5C3E, L[0] * s3, 1.4 * s3, L[0] * s3]);
        pines.push([px, L[1] * s3 + 1.35 * s3, pz, 0xF7F3F7, L[0] * s3 * 0.8, 0.25 * s3, L[0] * s3 * 0.8]);
      });
      obstacles.push({ x: px, z: pz, r: 2 * s3 });
    }
    scene.add(voxels(pines, 1));
    // 별 (옅게)
    var sv = [], rs = rnd(5);
    for (var k2 = 0; k2 < 40; k2++) { var th = rs() * Math.PI * 2, ph = 0.9 + rs() * 0.6; sv.push(Math.cos(th) * Math.cos(ph) * 180, Math.sin(ph) * 180, Math.sin(th) * Math.cos(ph) * 180); }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sv, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xFFF6E0, size: 2, sizeAttenuation: false, fog: false })));
    // 구름 몇 점 (8비트)
    var cl = [], rc2 = rnd(13); for (var c6 = 0; c6 < 9; c6++) { var ca = rc2() * Math.PI * 2, cd = 90 + rc2() * 40, cy2 = 42 + rc2() * 22; for (var c7 = 0; c7 < 4; c7++) cl.push([Math.cos(ca) * cd + c7 * 4 - 6, cy2 + (c7 % 2) * 1.6, Math.sin(ca) * cd, 0xFFF4EA, 6, 2.4 + (c7 % 2), 5]); }
    var clouds = voxels(cl, 1, true); clouds.material.fog = false; scene.add(clouds);
    // 내리는 눈
    var sn2 = [], rq = rnd(9); for (var k3 = 0; k3 < 500; k3++) sn2.push((rq() - 0.5) * 120, rq() * 45, (rq() - 0.5) * 120);
    var sgeo = new T.BufferGeometry(); sgeo.setAttribute('position', new T.Float32BufferAttribute(sn2, 3));
    snow = new T.Points(sgeo, new T.PointsMaterial({ color: 0xFFFFFF, size: 0.24, transparent: true, opacity: 0.8 })); scene.add(snow);

    // 캐릭터 (블록 여학생: 긴 머리 · 리본 · 분홍 귀마개 · 목도리 · 코트 + 치마)
    me = new T.Group();
    function limb(w, h, d, col, x, y) { var pv = new T.Group(); pv.position.set(x, y, 0); var m = box(w, h, d, col, 0, -h / 2, 0); pv.add(m); me.add(pv); return pv; }
    legL = limb(0.3, 0.78, 0.32, 0xFBF0F4, -0.19, 0.8); legR = limb(0.3, 0.78, 0.32, 0xFBF0F4, 0.19, 0.8);
    legL.add(box(0.36, 0.26, 0.42, 0x8A4E5E, 0, -0.68, 0.03)); legR.add(box(0.36, 0.26, 0.42, 0x8A4E5E, 0, -0.68, 0.03));
    me.add(box(1.08, 0.38, 0.74, 0x4F86D9, 0, 0.92, 0));
    [-0.36, 0, 0.36].forEach(function (sx) { me.add(box(0.1, 0.36, 0.76, 0x3F6FC0, sx, 0.92, 0)); });
    me.add(box(0.95, 0.66, 0.62, 0xFFF1F4, 0, 1.42, 0)); me.add(box(0.12, 0.12, 0.05, 0xE8546E, 0, 1.45, 0.32)); me.add(box(0.12, 0.12, 0.05, 0xE8546E, 0, 1.22, 0.32));
    armL = limb(0.26, 0.85, 0.3, 0xFFF1F4, -0.6, 1.72); armR = limb(0.26, 0.85, 0.3, 0xFFF1F4, 0.6, 1.72);
    armL.add(box(0.27, 0.16, 0.31, 0xF3D2B5, 0, -0.85, 0)); armR.add(box(0.27, 0.16, 0.31, 0xF3D2B5, 0, -0.85, 0));
    me.add(box(1.0, 0.26, 0.68, 0xE5484D, 0, 1.8, 0)); me.add(box(0.26, 0.5, 0.12, 0xE5484D, 0.25, 1.52, 0.36));
    me.add(box(0.82, 0.8, 0.8, 0xF3D2B5, 0, 2.3, 0));
    // 긴 머리 · 앞머리 · 옆머리
    me.add(box(0.9, 0.34, 0.9, 0x5A3A2E, 0, 2.68, 0)); me.add(box(0.94, 1.3, 0.32, 0x5A3A2E, 0, 2.05, -0.34));
    me.add(box(0.84, 0.2, 0.1, 0x5A3A2E, 0, 2.6, 0.41)); me.add(box(0.2, 0.2, 0.1, 0x5A3A2E, -0.32, 2.47, 0.41));
    me.add(box(0.18, 1.0, 0.5, 0x5A3A2E, -0.47, 2.0, -0.05)); me.add(box(0.18, 1.0, 0.5, 0x5A3A2E, 0.47, 2.0, -0.05));
    // 분홍 귀마개 · 머리 리본
    me.add(box(0.14, 0.7, 0.12, 0xE5484D, 0.12, 1.5, -0.52)); me.add(box(0.14, 0.6, 0.12, 0xE5484D, -0.08, 1.55, -0.52));
    me.add(box(0.22, 0.24, 0.12, 0xE8546E, -0.4, 2.86, -0.2)); me.add(box(0.22, 0.24, 0.12, 0xE8546E, -0.12, 2.86, -0.2)); me.add(box(0.12, 0.14, 0.14, 0xC2385A, -0.26, 2.86, -0.2));
    // 얼굴
    me.add(box(0.13, 0.18, 0.05, 0x2A1C1E, -0.18, 2.3, 0.41)); me.add(box(0.13, 0.18, 0.05, 0x2A1C1E, 0.18, 2.3, 0.41));
    me.add(box(0.05, 0.05, 0.04, 0xFFFFFF, -0.15, 2.35, 0.44)); me.add(box(0.05, 0.05, 0.04, 0xFFFFFF, 0.21, 2.35, 0.44));
    me.add(box(0.16, 0.08, 0.05, 0xF29AAE, -0.3, 2.12, 0.41)); me.add(box(0.16, 0.08, 0.05, 0xF29AAE, 0.3, 2.12, 0.41)); me.add(box(0.12, 0.05, 0.05, 0xC2385A, 0, 2.05, 0.41));
    var sh = new T.Mesh(new T.CircleGeometry(0.75, 12), new T.MeshBasicMaterial({ color: 0x2A1C2E, transparent: true, opacity: 0.28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; me.add(sh);
    me.scale.set(1.15, 1.15, 1.15); scene.add(me);
    buildLife();
    var mg = [], skip = groundHits.concat(treeHit); scene.traverse(function (o) { if (!o.isMesh && o.children && o.children.length) mg.push(o); }); mg.forEach(function (o) { mergeIn(o, skip); });
    mapCv = q('.n3__map'); mapCx = mapCv.getContext('2d'); drawMapBase();
    built = true;
  }

  // ---------- 쪽지 (소원) ----------
  var SLOTS = [], tagTex = {};
  // 방패연 (한지 · 위 꼭지 색 = 분야 · 가운데 방구멍 · 대나무 살 · 아래 꼬리 두 줄)
  function kiteTex(ti, mine) {
    var key = ti + (mine ? 'm' : '');
    if (tagTex[key]) return tagTex[key];
    var col = TAGS[ti][3];
    return (tagTex[key] = canvasTex(20, 26, function (g) {
      g.fillStyle = mine ? '#FFF1A8' : '#FFF8EC'; g.fillRect(1, 1, 18, 16);
      g.fillStyle = col; g.fillRect(1, 1, 18, 3); g.fillRect(1, 1, 3, 16); g.fillRect(16, 1, 3, 16); g.fillRect(1, 14, 18, 3);
      g.fillStyle = mine ? '#E8B23A' : '#3E2C2E'; g.fillRect(0, 0, 20, 1); g.fillRect(0, 17, 20, 1); g.fillRect(0, 0, 1, 18); g.fillRect(19, 0, 1, 18);
      g.fillStyle = 'rgba(122,78,48,.55)'; for (var i = 2; i < 17; i++) { g.fillRect(i + 1, i, 1, 1); g.fillRect(18 - i, i, 1, 1); } g.fillRect(9, 1, 2, 16);
      g.clearRect(7, 6, 6, 6); g.fillStyle = col; g.fillRect(7, 6, 6, 1); g.fillRect(7, 11, 6, 1); g.fillRect(7, 6, 1, 6); g.fillRect(12, 6, 1, 6);
      g.fillStyle = col; [[4, 18], [5, 19], [4, 20], [3, 21], [4, 22], [5, 23], [4, 24], [15, 18], [14, 19], [15, 20], [16, 21], [15, 22], [14, 23], [15, 24]].forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); });
    }));
  }
  function slotPos(s2) { return { x: TREE.x + Math.cos(s2.a) * s2.r, y: s2.y, z: TREE.z + Math.sin(s2.a) * s2.r }; }
  function drawTags() {
    tagMeshes.forEach(function (m) { tagGroup.remove(m); }); tagMeshes = [];
    var ws = all();
    // 내가 서 있는 쪽 · 낮은 자리부터 새 목표 (방금 날린 연이 눈앞에 뜨게)
    var order = SLOTS.map(function (s2, i) { return i; }).sort(function (a, b) {
      var sa = slotPos(SLOTS[a]), sb = slotPos(SLOTS[b]);
      return Math.hypot(sa.x - pos.x, sa.z - pos.z) * 0.5 + sa.y - (Math.hypot(sb.x - pos.x, sb.z - pos.z) * 0.5 + sb.y);
    });
    ws.slice(0, SLOTS.length).forEach(function (w, i) {
      var p = slotPos(SLOTS[order[i]]), ti = tagIdx(w.tag);
      var g = new T.Group(); g.position.set(p.x, p.y, p.z);
      var sp = new T.Sprite(new T.SpriteMaterial({ map: kiteTex(ti, w.mine), transparent: true, fog: false }));
      sp.scale.set(2.3, 3.0, 1); sp.userData.id = w.id; g.add(sp);
      if (w.mine) { var gl2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex('255,226,120'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); gl2.scale.set(5, 5, 1); g.add(gl2); }
      g.userData = { id: w.id, sway: i * 0.7, base: p, sp: sp };
      tagGroup.add(g); tagMeshes.push(g);
    });
    strings.geometry.dispose(); strings.geometry = new T.BufferGeometry();
    strings.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(Math.max(1, tagMeshes.length) * 6), 3));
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
    lb.querySelector('b').textContent = ws.length; q('.n3__sh i').textContent = ws.length + '개';
    list.innerHTML = sideList.innerHTML = ws.map(function (w, i) {
      var ti = tagIdx(w.tag);
      return '<li data-id="' + w.id + '"><span class="n3__ic" style="--c:' + TAGS[ti][3] + '" title="' + TAGS[ti][0] + '">' + TAGS[ti][1] + '</span><div><p class="n3__who">' + (w.sheep ? '🐑 새해 양' : '익명') + ' · ' + TAGS[ti][0] + (w.mine ? ' <em>내 목표</em>' : '') + ' · ' + ago(w.at) + '</p><p class="n3__txt">' + esc(w.text) + '</p></div>' +
        (w.mine ? '<button type="button" class="n3__del" aria-label="내 목표 지우기">지우기</button>' : '') +
        '<button type="button" class="n3__like' + (w.liked ? ' is-on' : '') + '" aria-label="응원하기">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button></li>';
    }).join('') || '<li class="n3__empty">아직 하늘에 뜬 연이 없어요. 첫 목표 연을 날려 주세요 🪁</li>';
    var inf = D.info();
    q('.n3__demo').textContent = inf.can_write ? '내 목표 연은 노랗게 반짝여요 · 하루 3개까지 · 1월 한 달' : (inf.open ? '✏️ 목표 쓰기 · ♡ 응원은 학원생이 카카오로 로그인하면 할 수 있어요' : '설날 마을은 1월 한 달만 열려 있었어요 ♡');
  }
  function find(id) { return D.find(id); }
  function toggle(id) {
    if (!D.info().can_write) { toast('💛 <b>응원(♡)은 학원생만</b> 할 수 있어요<span>내 폴더에서 카카오로 로그인하면 돼요</span>'); return; }
    D.like(id).then(function (r) { if (!r.ok) toast(r.error || '잠깐 연결이 안 됐어요'); drawList(); if (popId === id) showPop(id); });
  }
  function likeClick(e) {
    var d = e.target.closest('.n3__del');
    if (d) {
      if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = '정말 지울까요?'; return; }
      var id = d.closest('li').dataset.id;
      D.del(id).then(function (r) { if (!r.ok) { toast(r.error || '잠깐 연결이 안 됐어요'); return; } if (popId === id) hidePop(); drawTags(); drawList(); });
      return;
    }
    var b = e.target.closest('.n3__like'); if (b) toggle(b.closest('li').dataset.id);
  }
  list.addEventListener('click', likeClick); sideList.addEventListener('click', likeClick);
  function showPop(id) {
    var w = find(id); popObj = tagById(id); if (!w || !popObj) return;
    popId = id;
    var tj = tagIdx(w.tag); pop.innerHTML = '<p class="n3__who">' + TAGS[tj][1] + ' ' + TAGS[tj][0] + ' · ' + (w.sheep ? '🐑 새해 양' : '익명') + (w.mine ? ' <em>내 목표</em>' : '') + '</p><p class="n3__txt">' + esc(w.text) + '</p><button type="button" class="n3__like' + (w.liked ? ' is-on' : '') + '">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button>';
    pop.hidden = false; placePop();
  }
  function hidePop() { pop.hidden = true; popId = null; popObj = null; }
  pop.addEventListener('click', function (e) { if (e.target.closest('.n3__like')) toggle(popId); });
  var tmpV;
  function placePop() {
    if (!popObj || pop.hidden) return;
    tmpV = tmpV || new T.Vector3(); popObj.getWorldPosition(tmpV); tmpV.y += 1.4; tmpV.project(cam);
    if (tmpV.z > 1) { pop.style.opacity = 0; return; }
    pop.style.opacity = 1;
    pop.style.left = Math.max(110, Math.min(root.clientWidth - 110, (tmpV.x + 1) / 2 * root.clientWidth)) + 'px';
    pop.style.top = ((1 - tmpV.y) / 2 * root.clientHeight) + 'px';
  }
  lb.addEventListener('click', function () { panel.hidden = !panel.hidden; if (!panel.hidden) drawList(); });
  q('.n3__pc').addEventListener('click', function () { panel.hidden = true; });

  // ---------- 소원 쓰기 ----------
  var errEl = q('.n3__err'), loginBtn = q('.n3__login'), okBtn = q('.n3__ok');
  function showErr(msg, needLogin) { errEl.textContent = msg || ''; errEl.hidden = !msg; loginBtn.hidden = !needLogin; }
  function openModal() {
    drawList(); sideList.scrollTop = 0; panel.hidden = true; modal.hidden = false; ta.value = ''; cnt.textContent = '0 / 60'; keys = {}; hidePop();
    var inf = D.info();
    ta.disabled = okBtn.disabled = !inf.can_write;
    if (!inf.open) showErr('설날 마을은 1월 한 달만 열려 있었어요. 고마워요 ♡', false);
    else if (!inf.can_write) showErr('목표 연은 학원생 · 선생님만 날릴 수 있어요. 내 폴더에서 카카오로 로그인한 뒤 다시 와 주세요 ♡', true);
    else { showErr(''); setTimeout(function () { ta.focus(); }, 60); }
  }
  loginBtn.addEventListener('click', function () { D.login(); });
  function closeModal() { modal.hidden = true; }
  ta.addEventListener('input', function () { cnt.textContent = ta.value.length + ' / 60'; });
  q('.n3__no').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.classList.contains('n3__duo')) closeModal(); });
  okBtn.addEventListener('click', function () {
    var v = ta.value.trim();
    if (!v) { ta.focus(); ta.placeholder = '목표를 한 줄이라도 적어 주세요 🪁'; return; }
    okBtn.disabled = true; showErr('');
    D.add(v, curTag).then(function (r) {
      okBtn.disabled = false;
      if (!r.ok) { showErr(r.error || '잠깐 연결이 안 됐어요. 한 번 더 눌러 주세요.', /로그인/.test(r.error || '')); return; }
      var id = String(r.id);
      modal.hidden = true;
      drawTags(); drawList();
      var t = tagById(id);
      if (t) { t.userData.fly = 0; burst(new T.Vector3(ANCHOR.x, ANCHOR.y + 1, ANCHOR.z)); }
      toast('🪁 <b>목표 연이 하늘로 날아올라요!</b><span>올해 꼭 이뤄지길 응원할게요</span>');
      setTimeout(function () { burst(new T.Vector3(t ? t.userData.base.x : 0, t ? t.userData.base.y : 20, t ? t.userData.base.z : 0)); showPop(id); if (root.clientWidth >= 760) { panel.hidden = false; list.scrollTop = 0; } }, 2300);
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
    nx = Math.max(-118, Math.min(118, nx)); nz = Math.max(-118, Math.min(118, nz));
    if (Math.abs(groundY(nx, nz) - groundY(pos.x, pos.z)) > 1.2) return false; // 축대는 못 오름 (가운데 계단으로)
    var moved = Math.hypot(nx - pos.x, nz - pos.z);
    pos.x = nx; pos.z = nz; return moved > 0.002;
  }
  // 다른 층으로 갈 땐 가운데 계단길로 돌아감
  var route = [];
  // 길찾기: 마을이 넓어져서 (2026-12-19) 1칸 격자 A* — 물건 · 축대를 피하고 계단으로 오르내림
  var GN = 240, G0 = -120, gridB = null, gridH = null;
  function gridBuild() {
    gridB = new Uint8Array(GN * GN); gridH = new Float32Array(GN * GN);
    for (var j = 0; j < GN; j++) for (var i = 0; i < GN; i++) {
      var x = G0 + i + 0.5, z = G0 + j + 0.5, h0 = groundY(x, z), lo = h0, hi = h0;
      [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]].forEach(function (d) { var h2 = groundY(x + d[0], z + d[1]); if (h2 < lo) lo = h2; if (h2 > hi) hi = h2; });
      gridH[j * GN + i] = h0; if (hi - lo > 1.2) gridB[j * GN + i] = 1; // 축대 가장자리
    }
    obstacles.forEach(function (o) {
      var rr = o.r + 0.45, i0 = Math.max(0, Math.floor(o.x - rr - G0)), i1 = Math.min(GN - 1, Math.floor(o.x + rr - G0)), j0 = Math.max(0, Math.floor(o.z - rr - G0)), j1 = Math.min(GN - 1, Math.floor(o.z + rr - G0));
      for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) if (Math.hypot(G0 + i + 0.5 - o.x, G0 + j + 0.5 - o.z) < rr) gridB[j * GN + i] = 1;
    });
  }
  function cellOf(x, z) { return [Math.max(0, Math.min(GN - 1, Math.floor(x - G0))), Math.max(0, Math.min(GN - 1, Math.floor(z - G0)))]; }
  function freeList(c, n) { // 가까운 빈칸부터 n개
    var out = [];
    for (var r = 0; r < 12 && out.length < n; r++) {
      var ring = [];
      for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; var i = c[0] + di, j = c[1] + dj; if (i >= 0 && j >= 0 && i < GN && j < GN && !gridB[j * GN + i]) ring.push([i, j, di * di + dj * dj]); }
      ring.sort(function (a, b) { return a[2] - b[2]; }); ring.forEach(function (q) { if (out.length < n) out.push([q[0], q[1]]); });
    }
    return out.length ? out : [c];
  }
  function freeNear(c) { return freeList(c, 1)[0]; }
  function aStar(a, b) {
    var N = GN * GN, gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N), heap = [], s0 = a[1] * GN + a[0], t0 = b[1] * GN + b[0], it = 0;
    function h(k) { var dx = Math.abs(k % GN - b[0]), dz = Math.abs((k / GN | 0) - b[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); }
    function push(k, f) { heap.push([f, k]); var n = heap.length - 1; while (n > 0) { var pi = (n - 1) >> 1; if (heap[pi][0] <= heap[n][0]) break; var t = heap[pi]; heap[pi] = heap[n]; heap[n] = t; n = pi; } }
    function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var n = 0; for (;;) { var l = 2 * n + 1, r = l + 1, m = n; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === n) break; var t = heap[m]; heap[m] = heap[n]; heap[n] = t; n = m; } } return top; }
    gs[s0] = 0; push(s0, h(s0));
    while (heap.length && it++ < 400000) {
      var k = pop()[1]; if (shut[k]) continue; shut[k] = 1; if (k === t0) break;
      var ci = k % GN, cj = k / GN | 0;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
        if (!di && !dj) continue; var ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GN || nj >= GN) continue;
        var nk = nj * GN + ni; if (shut[nk] || gridB[nk] || Math.abs(gridH[nk] - gridH[k]) > 1.2) continue;
        if (di && dj && (gridB[cj * GN + ni] || gridB[nj * GN + ci])) continue;
        var g2 = gs[k] + (di && dj ? 1.414 : 1); if (g2 < gs[nk]) { gs[nk] = g2; from[nk] = k; push(nk, g2 + h(nk)); }
      }
    }
    if (from[t0] < 0 && t0 !== s0) return null;
    var path = [], k2 = t0; while (k2 !== s0 && k2 >= 0) { path.push(k2); k2 = from[k2]; } return path.reverse();
  }
  function clearLine(x0, z0, x1, z1) {
    var d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / 0.5)), py = groundY(x0, z0);
    for (var i = 1; i <= n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, c = cellOf(x, z), y = groundY(x, z); if (gridB[c[1] * GN + c[0]] || Math.abs(y - py) > 1.2) return false; py = y; }
    return true;
  }
  function routeTo(x, z) {
    route = []; goal = null;
    if (!gridB) gridBuild();
    var a = freeNear(cellOf(pos.x, pos.z)), cands = freeList(cellOf(x, z), 6), path = null, b = null;
    for (var ci = 0; ci < cands.length && !path; ci++) { b = cands[ci]; path = aStar(a, b); if (path && !path.length && (a[0] !== b[0] || a[1] !== b[1])) path = null; }
    if (!path) { oldRoute(x, z); return; }
    if (!path.length) { route.push({ x: x, z: z }); goal = route.shift(); return; }
    if (b !== cands[0] || gridB[cellOf(x, z)[1] * GN + cellOf(x, z)[0]]) { x = G0 + b[0] + 0.5; z = G0 + b[1] + 0.5; }
    var pts = path.map(function (k) { return { x: G0 + k % GN + 0.5, z: G0 + (k / GN | 0) + 0.5 }; });
    pts[pts.length - 1] = { x: x, z: z };
    var cur = { x: pos.x, z: pos.z }, i = 0;
    while (i < pts.length) { var j = pts.length - 1; while (j > i && !clearLine(cur.x, cur.z, pts[j].x, pts[j].z)) j--; route.push(pts[j]); cur = pts[j]; i = j + 1; }
    goal = route.shift();
  }
  function oldRoute(x, z) { // 길찾기가 안 되면 예전처럼 가운데 계단길로
    route = [];
    if (Math.abs(groundY(x, z) - groundY(pos.x, pos.z)) > 0.5) { if (Math.abs(pos.x) > 0.8) route.push({ x: 0, z: pos.z }); route.push({ x: 0, z: z }); if (Math.abs(x) > 0.8) route.push({ x: x, z: z }); }
    else route.push({ x: x, z: z });
    goal = route.shift();
  }
  function walkToTree(wish) { routeTo(0, TREE.z + 9); autoWish = !!wish; autoGame = null; }
  function setNear(n) {
    near = n;
    goBtn.classList.toggle('is-near', n);
    goBtn.innerHTML = n ? '✏️ 목표 연 날리기 🪁' : '🪁 연 날리는 언덕으로 가기';
  }
  // ---------- 설날 놀이 (떡메치기 · 윷놀이 · 투호 · 제기차기 = js/nygames.js) ----------
  function nearSpot() {
    var gy = groundY(pos.x, pos.z), best = null, bd = 1e9;
    for (var i = 0; i < GSPOTS.length; i++) { var sp = GSPOTS[i], d = Math.hypot(pos.x - sp.x, pos.z - sp.z); if (sp.k === 'seek' && SEEK.on) continue; if (d < sp.r + 3.2 && Math.abs(groundY(sp.x, sp.z) - gy) < 1 && d < bd) { bd = d; best = sp; } }
    return best;
  }
  function walkToSpot(sp) {
    // 놀이 자리 둘레에서 다른 물건에 안 걸리고 나와 가장 가까운 곳으로 (다른 층에서 오면 앞쪽(아래)을 먼저)
    var k = sp.r + 1.6, gy = groundY(sp.x, sp.z), same = Math.abs(groundY(pos.x, pos.z) - gy) < 0.5, best = null, bd = 1e9;
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, ax = sp.x + Math.sin(a) * k, az = sp.z + Math.cos(a) * k, bad = Math.abs(groundY(ax, az) - gy) > 0.3;
      for (var j = 0; j < obstacles.length && !bad; j++) { var ob = obstacles[j]; if (Math.hypot(ax - ob.x, az - ob.z) < ob.r + 0.6) bad = true; }
      if (bad) continue;
      var dd = same ? Math.hypot(ax - pos.x, az - pos.z) : Math.abs(a) + Math.abs(ax - sp.x) * 0.1;
      if (dd < bd) { bd = dd; best = [ax, az]; }
    }
    if (!best) best = [sp.x, sp.z + k];
    routeTo(best[0], best[1]); autoWish = false; autoGame = sp;
  }
  function openGame(sp) {
    if (gameOn || root.hidden) return;
    if (sp.k === 'photo') return takePhoto();
    if (sp.k === 'bell') return ringBell();
    if (sp.k === 'snack') return doSnack(sp);
    if (sp.k === 'sebae') return doSebae(sp);
    if (sp.k === 'tower') return doTower();
    if (sp.k === 'seek') return SEEK.on ? null : seekStart();
    function go() {
      if (!window.LeeshNYGames || root.hidden) return;
      gameOn = true; keys = {}; goal = null; route = []; cancelAnimationFrame(raf); raf = 0; hidePop();
      if (!window.LeeshNYGames.open(sp.k, root, function () { gameOn = false; keys = {}; if (!root.hidden) { last = 0; if (!raf) raf = requestAnimationFrame(loop); } })) { gameOn = false; last = 0; if (!raf) raf = requestAnimationFrame(loop); }
    }
    if (window.LeeshNYGames) return go();
    playBtn.disabled = true;
    var s2 = document.createElement('script'); s2.src = GAMES_URL; s2.onload = function () { playBtn.disabled = false; go(); }; s2.onerror = function () { playBtn.disabled = false; }; document.head.appendChild(s2);
  }
  function spotAt(e) { // 누른 곳 가까이의 놀이 자리 (화면 위치로)
    var b = cv.getBoundingClientRect(), best = null, bd = 1e9, v = new T.Vector3();
    for (var i = 0; i < GSPOTS.length; i++) {
      var sp = GSPOTS[i]; v.set(sp.x, groundY(sp.x, sp.z) + 1.2, sp.z).project(cam);
      if (v.z > 1) continue;
      var sx = (v.x + 1) / 2 * b.width + b.left, sy = (1 - v.y) / 2 * b.height + b.top, dd = Math.hypot(e.clientX - sx, e.clientY - sy);
      var lim = Math.max(22, Math.min(56, 620 / (cam.position.distanceTo(new T.Vector3(sp.x, 0, sp.z)) || 1) * sp.r / 2.6));
      if (dd < lim && dd < bd) { bd = dd; best = sp; }
    }
    return best;
  }
  playBtn.addEventListener('click', function () { if (nearGame) openGame(nearGame); });
  var ray, mouse, stuckT = 0, mapTick = 0, cullTick = 0;
  function loop(t) {
    if (root.hidden) { raf = 0; return; }
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    var tt = t / 1000;
    // 키보드 이동 (카메라 기준)
    var kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), kz = (keys.u ? 1 : 0) - (keys.d ? 1 : 0), vx = 0, vz = 0, SPEED = onIce() ? 12 : 9;
    if (kx || kz) {
      goal = null; route = []; autoWish = false; autoGame = null;
      var fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), len = Math.hypot(kx, kz);
      vx = (fx * kz + rx * kx) / len * SPEED; vz = (fz * kz + rz * kx) / len * SPEED;
    } else if (goal) {
      var gx = goal.x - pos.x, gz = goal.z - pos.z, gd = Math.hypot(gx, gz);
      if (gd < 0.25) { goal = route.length ? route.shift() : null; if (!goal && autoWish) { autoWish = false; if (near) setTimeout(openModal, 250); } if (!goal && autoGame) { var ag = autoGame; autoGame = null; if (nearSpot() === ag) setTimeout(function () { openGame(ag); }, 200); } }
      else { var sp2 = Math.min(SPEED, gd / Math.max(dt, 0.001)); vx = gx / gd * sp2; vz = gz / gd * sp2; }
    }
    var walking = false, ice = onIce();
    // 얼음 위에서는 미끄러짐 (속도가 천천히 바뀜)
    var kv = Math.min(1, dt * (ice && !goal ? 1.8 : 60)); glide.x += (vx - glide.x) * kv; glide.z += (vz - glide.z) * kv;
    if (ice && !iceSeen) { iceSeen = true; toast('⛸ 얼음판이에요! 미끄러지듯 달려 봐요'); }
    if (ice && !goal && (Math.abs(glide.x) + Math.abs(glide.z) > 0.3)) { vx = glide.x; vz = glide.z; } // 길 따라갈 땐 미끄러지지 않게 (엉뚱한 데로 안 가게)
    if (vx || vz) {
      face = Math.atan2(vx, vz);
      walking = stepMove(vx, vz, dt);
      if (!walking && goal) { stuckT += dt; if (stuckT > 0.4) { var ag2 = autoGame; goal = null; route = []; autoWish = false; autoGame = null; stuckT = 0; if (ag2 && nearSpot() === ag2) setTimeout(function () { openGame(ag2); }, 200); } } else stuckT = 0;
    }
    if (!walking && near && !goal) face = Math.atan2(TREE.x - pos.x, TREE.z - pos.z);
    var gyMe = groundY(pos.x, pos.z) + 0.15; me.position.set(pos.x, gyMe + (walking && !ice ? Math.abs(Math.sin(tt * 12)) * 0.12 : 0), pos.z); huntTick(tt); seekTick(dt, tt); townTick();
    var dr = ((face - me.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; me.rotation.y += dr * Math.min(1, dt * 12);
    if (bowT > 0) { bowT = Math.max(0, bowT - dt); me.rotation.x = Math.sin(Math.min(1, bowT / 0.6) * Math.PI) * (bowT > 0.6 ? 0.6 : 0.25); } else me.rotation.x = 0;
    var sw = walking && !ice ? Math.sin(tt * 12) * 0.7 : 0; if (ice && walking) { me.rotation.z = Math.sin(tt * 3) * 0.08; } else me.rotation.z = 0;
    legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.8; armR.rotation.x = micUp ? -0.9 : sw * 0.8;
    var n2 = Math.hypot(pos.x - TREE.x, pos.z - TREE.z) < 11 && gyMe > TER[2][3] - 0.5; if (n2 !== near) setNear(n2);
    var ns = nearSpot(); if (ns !== nearGame) { nearGame = ns; playBtn.hidden = !ns; if (ns) playBtn.textContent = ns.k === 'bell' ? '🔔 종 치기' : ns.k === 'photo' ? '📸 기념사진 찍기' : /^(snack|sebae|tower|seek)$/.test(ns.k) ? ns.t : '▶ ' + ns.t + ' 해 보기'; }
    // 카메라: 처음엔 하늘에서 내려옴 (줌인)
    var tgt = new T.Vector3(pos.x, gyMe + 5.2, pos.z);
    if (near) tgt.lerp(new T.Vector3(TREE.x, TER[2][3] + 9, TREE.z), 0.45);
    var want = new T.Vector3(pos.x + Math.sin(yaw) * Math.cos(pitch) * dist, gyMe + 1.5 + Math.sin(pitch) * dist, pos.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    var intro = Math.min(1, (t - tOpen) / 2600), e = intro < 1 ? 1 - Math.pow(1 - intro, 3) : 1;
    // 카메라가 나무 속으로 들어가지 않게
    var gyC = groundY(want.x, want.z); if (want.y < gyC + 1.6) want.y = gyC + 1.6;
    // 카메라와 캐릭터 사이에 건물이 있으면 카메라를 앞으로 당김
    for (var ci = 1; ci <= 12; ci++) {
      var fr = ci / 12, px2 = pos.x + (want.x - pos.x) * fr, pz2 = pos.z + (want.z - pos.z) * fr, hitc = false;
      for (var oi = 0; oi < obstacles.length; oi++) { var ob = obstacles[oi]; if (ob.r > 1.5 && ob !== obstacles[0] && Math.hypot(px2 - ob.x, pz2 - ob.z) < ob.r) { hitc = true; break; } }
      if (hitc) { var keep = Math.max(0.25, (ci - 1) / 12); want.x = pos.x + (want.x - pos.x) * keep; want.z = pos.z + (want.z - pos.z) * keep; want.y = gyMe + 1.5 + (want.y - gyMe - 1.5) * Math.max(keep, 0.6); break; }
    }
    if (intro < 1) {
      var from = new T.Vector3(0, 46, 100), look0 = new T.Vector3(0, 14, -22);
      cam.position.copy(from).lerp(want, e); cam.lookAt(look0.lerp(tgt, e));
      cam.userData.look = tgt.clone();
    } else {
      cam.position.lerp(want, 1 - Math.exp(-dt * 5));
      cam.userData.look = (cam.userData.look || tgt.clone()).lerp(tgt, 1 - Math.exp(-dt * 5)); cam.lookAt(cam.userData.look);
    }
    // 눈 · 전구 · 별 · 쪽지 흔들림 · 불꽃
    var pa = snow.geometry.attributes.position, arr = pa.array;
    for (var i = 0; i < arr.length; i += 3) { arr[i + 1] -= dt * (2 + (i % 7) * 0.25); arr[i] += Math.sin(tt + i) * dt * 0.3; if (arr[i + 1] < 0) arr[i + 1] += 45; }
    pa.needsUpdate = true; snow.position.set(Math.round(pos.x / 20) * 20, gyMe, Math.round(pos.z / 20) * 20);
    var on = Math.floor(tt * 1.6) % 2; blinkA.forEach(function (m) { m.visible = !!on; }); blinkB.forEach(function (m) { m.visible = !on; });
    var sc = 90 + Math.sin(tt * 0.8) * 6; starGlow.scale.set(sc, sc, 1);
    var sy = 22 + Math.min(1, (t - tOpen) / 9000) * 6; sunDisc.position.y = sy; starGlow.position.y = sy;
    var sa2 = strings.geometry.attributes.position, sarr = sa2 && sa2.array, si = 0;
    tagMeshes.forEach(function (g) {
      var u = g.userData, b0 = u.base, ph = u.sway;
      var px3 = b0.x + Math.sin(tt * 0.7 + ph) * 0.8, py3 = b0.y + Math.sin(tt * 1.1 + ph * 1.3) * 0.5, pz3 = b0.z + Math.cos(tt * 0.6 + ph) * 0.8;
      if (u.fly !== undefined) {
        u.fly = Math.min(1, u.fly + dt * 0.45); var e2 = 1 - Math.pow(1 - u.fly, 3);
        px3 = ANCHOR.x + (px3 - ANCHOR.x) * e2; py3 = ANCHOR.y + 1 + (py3 - ANCHOR.y - 1) * e2 + Math.sin(u.fly * Math.PI) * 3; pz3 = ANCHOR.z + (pz3 - ANCHOR.z) * e2;
        if (u.fly >= 1) delete u.fly;
      }
      g.position.set(px3, py3, pz3); u.sp.material.rotation = Math.sin(tt * 1.4 + ph) * 0.16;
      if (sarr) { sarr[si++] = ANCHOR.x; sarr[si++] = ANCHOR.y; sarr[si++] = ANCHOR.z; sarr[si++] = px3; sarr[si++] = py3 - 1.4; sarr[si++] = pz3; }
    });
    if (sa2) sa2.needsUpdate = true;
    for (var j = sparks.length - 1; j >= 0; j--) { var p = sparks[j]; p.life -= dt * 0.9; p.v.y -= dt * 4; p.s.position.addScaledVector(p.v, dt); p.s.material.opacity = Math.max(0, p.life); if (p.life <= 0) { scene.remove(p.s); sparks.splice(j, 1); } }
    updateLife(dt, tt);
    if ((mapTick = (mapTick + 1) % 2) === 0) drawMap(tt);
    // 멀리 있는 사람 · 집은 안 그림 (넓어진 마을에서 휴대폰이 가볍게)
    if ((cullTick = (cullTick + 1) % 12) === 0) { var CR = 100 * 100; scene.children.forEach(function (o) { if (!o.isGroup || o.userData.far || o === me) return; var ox = o.position.x, oz = o.position.z; if (ox * ox + oz * oz < 1) return; o.visible = (ox - pos.x) * (ox - pos.x) + (oz - pos.z) * (oz - pos.z) < CR; }); }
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
    if (hit && hit.object.userData.id) { showPop(hit.object.userData.id); return; }
    hidePop();
    if (ray.intersectObjects(treeHit, false)[0]) { if (near) openModal(); else walkToTree(true); return; }
    var gsp = spotAt(e); if (gsp) { if (nearSpot() === gsp) openGame(gsp); else walkToSpot(gsp); return; }
    var gr = ray.intersectObjects(groundHits, false)[0];
    if (gr) { routeTo(gr.point.x, gr.point.z); autoWish = false; autoGame = null; }
  }
  // iOS 사파리가 화면 전체를 확대하지 않게
  ['gesturestart', 'gesturechange'].forEach(function (ev) { root.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  root.addEventListener('touchmove', function (e) { if (e.touches.length > 1 && e.target === cv) e.preventDefault(); }, { passive: false });
  // 지도를 누르면 그곳으로 걸어감
  q('.n3__map').addEventListener('click', function (e) {
    var b = e.currentTarget.getBoundingClientRect(), mx = (e.clientX - b.left) / b.width * 240, my = (e.clientY - b.top) / b.height * 240;
    routeTo((mx - 120) / MK, (my - 112) / MK); autoWish = false; autoGame = null; hidePop();
  });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(dist * (e.deltaY > 0 ? 1.1 : 0.9)); }, { passive: false });
  var KM = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  addEventListener('keydown', function (e) {
    if (root.hidden || gameOn) return;
    if (e.key === 'Escape') { if (!q('.n3__shot').hidden) { q('.n3__shot').hidden = true; return; } if (!modal.hidden) closeModal(); else if (!panel.hidden) panel.hidden = true; else if (!pop.hidden) hidePop(); else close(); return; }
    if (!modal.hidden || e.target === ta) return;
    if ((e.key === 'Enter' || e.key === ' ') && near && document.activeElement !== goBtn) { openModal(); e.preventDefault(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && nearGame && !near && document.activeElement !== playBtn) { openGame(nearGame); e.preventDefault(); return; }
    var k = KM[e.key]; if (k) { keys[k] = 1; e.preventDefault(); }
  });
  addEventListener('keyup', function (e) { var k = KM[e.key]; if (k) keys[k] = 0; });
  goBtn.addEventListener('click', function () { if (near) openModal(); else walkToTree(true); });

  // ---------- 열기 · 닫기 (나무 쪽으로 동그랗게 열림 = 줌인) ----------
  function open(fromRect) {
    if (!hasGL()) { if (window.LeeshNewYear) window.LeeshNewYear.open('g'); return; }
    var cx = fromRect ? fromRect.left + fromRect.width / 2 : innerWidth / 2, cy = fromRect ? fromRect.top + fromRect.height / 3 : innerHeight / 2;
    root.style.setProperty('--cx', cx + 'px'); root.style.setProperty('--cy', cy + 'px');
    root.hidden = false; root.classList.remove('is-open'); document.documentElement.style.overflow = 'hidden';
    loadEl.hidden = false; panel.hidden = true; hidePop(); modal.hidden = true;
    loadThree(function () {
      try { if (!built) build(); } catch (err) { console.error(err); close(); if (window.LeeshNewYear) window.LeeshNewYear.open('g'); return; }
      pos = { x: 0, z: 44 }; face = Math.PI; route = []; yaw = 0; pitch = 0.22; dist = 18; goal = null; keys = {}; setNear(false); nearGame = null; playBtn.hidden = true; autoGame = null;
      drawTags(); drawList(); resize(); huntShow(); collShow();
      D.refresh().then(function () { if (!root.hidden) { drawTags(); drawList(); } });
      requestAnimationFrame(function () {
        root.classList.add('is-open'); loadEl.hidden = true; titleEl.classList.remove('is-fold'); clearTimeout(foldT); if (root.clientWidth < 700) foldT = setTimeout(function () { titleEl.classList.add('is-fold'); }, 9000);
        tOpen = performance.now(); last = 0; if (!raf) raf = requestAnimationFrame(loop);
      });
    }, function () { close(); if (window.LeeshNewYear) window.LeeshNewYear.open('g'); });
  }
  function close() { if (R) seekEnd(''); if (gameOn && window.LeeshNYGames) window.LeeshNYGames.close(); gameOn = false; autoGame = null; root.hidden = true; root.classList.remove('is-open'); document.documentElement.style.overflow = ''; keys = {}; goal = null; }
  q('.n3__x').addEventListener('click', close);
  q('.n3__shot .n3__no').addEventListener('click', function () { q('.n3__shot').hidden = true; });
  var titleEl = q('.n3__title'), foldT = 0;
  q('.n3__fold').addEventListener('click', function () { titleEl.classList.toggle('is-fold'); clearTimeout(foldT); });
  window.LeeshNewYear3D = { open: open, close: close, _info: function () { return R && R.info.render; }, _santa: function () { var p2 = santaL.P.g.position; return [p2.x, p2.z]; }, _spots: function () { var v = new T.Vector3(), b = cv.getBoundingClientRect(); return GSPOTS.map(function (sp) { v.set(sp.x, groundY(sp.x, sp.z) + 1.2, sp.z).project(cam); return { k: sp.k, x: (v.x + 1) / 2 * b.width + b.left, y: (1 - v.y) / 2 * b.height + b.top, z: v.z }; }); }, _seek: function () { return SEEK.lambs.filter(function (m) { return m.on; }).map(function (m) { return [m.x, m.z, blocked(m.x, m.z)]; }); }, _pos: function () { return [pos.x, pos.z, gameOn]; }, _view: function (a, b, c, x, z) { yaw = a; pitch = b; dist = c; if (x != null) { pos.x = x; pos.z = z; } } };

  // ---------- 모양 ----------
  var css = document.createElement('style');
  var PX = function (c, w) { return '0 -' + w + 'px 0 ' + c + ',0 ' + w + 'px 0 ' + c + ',-' + w + 'px 0 0 ' + c + ',' + w + 'px 0 0 ' + c; };
  css.textContent =
    '#n3{position:fixed;inset:0;z-index:9060;background:#1B2540;font-family:"Gmarket Sans",sans-serif;color:#FBF8F3;clip-path:circle(0 at var(--cx) var(--cy));overflow:hidden}' +
    '#n3.is-open{clip-path:circle(150vmax at var(--cx) var(--cy));transition:clip-path 1.1s cubic-bezier(.6,0,.3,1)}' +
    '#n3[hidden],#n3 [hidden]{display:none!important}' +
    '.n3__cv{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none;cursor:pointer}' +
    '.n3__load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px;background:#1B2540}.n3__load span{animation:xbob 1s steps(2) infinite}' +
    '.n3__top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}' +
    '.n3__title{position:relative;margin-top:14px;pointer-events:auto;width:min(330px,calc(100vw - 110px));box-sizing:border-box;padding:22px 16px 12px;text-align:center;background:linear-gradient(180deg,rgba(38,58,102,.9),rgba(26,40,74,.9));box-shadow:' + PX('rgba(246,231,200,.95)', 3) + ',6px 6px 0 3px rgba(14,20,40,.35)}' +
    '.n3__bow2{position:absolute;left:50%;top:-16px;width:58px;height:27px;margin-left:-29px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#E5484D"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#F7C948"/><g fill="#4F86D9"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.n3__title b{display:block;font-size:clamp(24px,3.4vw,32px);letter-spacing:-.02em;color:#FFF6E2;text-shadow:0 0 10px rgba(255,176,110,.9),2px 2px 0 #7A2E26}' +
    '.n3__title b::before,.n3__title b::after{content:"✦";font-size:.55em;margin:0 8px;color:#F7C948;vertical-align:middle}' +
    '.n3__rib{position:relative;margin:10px -6px 0;padding:7px 10px;font-size:13px;font-weight:700;color:#7A2E26;background:#FFF3DA;box-shadow:' + PX('#E8B04A', 2) + '}' +
    '.n3__msg{margin:12px 0 0;font-size:13px;line-height:1.65;color:#FFF8EE;text-shadow:1px 1px 0 rgba(14,20,40,.55)}' +
    '.n3__how{display:block;margin-top:10px;padding-top:8px;border-top:1px dashed rgba(246,231,200,.5);font-size:11px;color:#F3E4C4}' +
    '.n3__fold{position:absolute;right:4px;top:4px;width:30px;height:30px;border:0;background:none;color:#F7C948;font:700 14px sans-serif;cursor:pointer}' +
    '.n3__title.is-fold{margin-top:0;padding:10px 40px 10px 14px}.n3__title.is-fold .n3__bow2,.n3__title.is-fold .n3__rib,.n3__title.is-fold .n3__msg,.n3__title.is-fold .n3__how{display:none}' +
    '.n3__title.is-fold b{font-size:18px}.n3__title.is-fold b::before,.n3__title.is-fold b::after{display:none}.n3__title.is-fold .n3__fold{top:6px;transform:rotate(180deg)}' +
    '.n3__x{pointer-events:auto;flex:none;min-height:44px;padding:0 14px;border:0;background:#FBF8F3;color:#3E2C2E;font:700 15px "Gmarket Sans",sans-serif;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.4)}' +
    '.n3__go{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:54px;padding:0 26px;border:0;cursor:pointer;white-space:nowrap;' +
      'font:700 clamp(16px,2.4vw,20px) "Gmarket Sans",sans-serif;background:#FFF4DC;color:#5A3E3F;box-shadow:' + PX('#5A3E3F', 3) + ',6px 6px 0 3px rgba(0,0,0,.35)}' +
    '.n3__go.is-near{background:#C8473B;color:#fff;box-shadow:' + PX('#FFF4DC', 3) + ',0 0 24px 8px rgba(255,190,110,.6);animation:n3glow 1.2s steps(2) infinite}' +
    '@keyframes n3glow{50%{transform:translateX(-50%) translateY(-3px);box-shadow:' + PX('#FFF4DC', 3) + ',0 0 32px 12px rgba(255,220,140,.8)}}' +
    '.n3__mapw{position:absolute;right:12px;top:76px;width:132px;padding:8px 8px 6px;box-sizing:content-box;background:linear-gradient(180deg,rgba(38,58,102,.92),rgba(26,40,74,.92));box-shadow:' + PX('rgba(246,231,200,.95)', 3) + ',5px 5px 0 3px rgba(14,20,40,.35)}' +
    '.n3__map{display:block;width:132px;height:132px;image-rendering:pixelated;cursor:pointer;box-shadow:' + PX('#FFF3DA', 2) + '}' +
    '.n3__mapbow{position:absolute;left:50%;top:-14px;width:44px;height:20px;margin-left:-22px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#E5484D"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#F7C948"/><g fill="#4F86D9"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.n3__maplab{margin:6px 0 0;text-align:center;font-size:11px;font-weight:700;color:#FFF3DA;letter-spacing:.02em;text-shadow:0 0 6px rgba(255,176,110,.8)}' +
    '.n3__lb{position:absolute;right:12px;bottom:max(22px,env(safe-area-inset-bottom));min-height:44px;padding:0 14px;border:0;cursor:pointer;font:700 14px "Gmarket Sans",sans-serif;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 3) + ',4px 4px 0 3px rgba(0,0,0,.3)}' +
    '.n3__lb b{color:#C8473B}' +
    '.n3__panel{position:absolute;right:12px;top:96px;bottom:90px;width:min(340px,calc(100% - 24px));display:flex;flex-direction:column;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 4) + ',8px 8px 0 4px rgba(0,0,0,.35)}' +
    '.n3__ph{position:relative;padding:14px 12px 8px;text-align:center}.n3__ph b{display:block;font-size:17px}.n3__ph span{font-size:12px;color:#8A6E6B}' +
    '.n3__pc{position:absolute;right:6px;top:6px;width:36px;height:36px;border:0;background:none;font:700 16px sans-serif;color:#8A6E6B;cursor:pointer}' +
    '.n3__list{flex:1;list-style:none;margin:0;padding:0 12px;overflow-y:auto}' +
    '.n3__list li{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;border-top:2px dashed #EAD9D2}.n3__list li>div{flex:1;min-width:0}' +
    '.n3__ic{flex:none;width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:#FFF0D8;color:#C8473B;font-size:14px;box-shadow:' + PX('#E2C79A', 2) + '}' +
    '.n3__ic{background:#FFF8EC;box-shadow:' + PX('var(--c)', 2) + '}' +
    '.n3__tags{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 10px}.n3__tag{min-height:36px;padding:0 12px;border:0;cursor:pointer;font:700 14px "Gmarket Sans",sans-serif;background:#FFF;color:#4A3A2E;box-shadow:' + PX('#E2CFA8', 2) + '}.n3__tag.is-on{background:var(--c);color:#fff;box-shadow:' + PX('#3E2C2E', 2) + '}' +
    '.n3__who{margin:0 0 3px;font-size:12px;color:#8A6E6B}.n3__who em{font-style:normal;color:#fff;background:#C8473B;padding:1px 5px;margin-left:2px}' +
    '.n3__txt{margin:0;font-size:14px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}' +
    '.n3__like{flex:none;border:0;background:none;color:#9A6A4A;font:700 13px "Gmarket Sans",sans-serif;cursor:pointer;padding:4px 2px;min-height:32px}.n3__like.is-on{color:#C8473B}' +
    '.n3__demo{margin:0;padding:8px 12px 12px;font-size:11px;color:#A88E8A;text-align:center}' +
    '.n3__empty{display:block!important;padding:18px 12px;text-align:center;color:#8A6E6B;font-size:13px}' +
    '.n3__del{flex:none;align-self:center;margin-right:4px;padding:3px 7px;border:0;background:#F1E4DE;color:#8A5A55;font:inherit;font-size:11px;cursor:pointer}' +
    '.n3__ok:disabled,.n3__go:disabled{opacity:.45;cursor:default}.n3__paper textarea:disabled{background:#F4EEEC}' +
    '.n3__err{margin:10px 0 0;font-size:13px;line-height:1.5;text-align:center;color:#C0392B}' +
    '.n3__login{display:block;margin:8px auto 0;padding:9px 14px;border:0;background:#FEE500;color:#3A1D1D;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.n3__login[hidden]{display:none}' +
    '.n3__pop{position:absolute;z-index:2;width:min(240px,70vw);transform:translate(-50%,calc(-100% - 14px));padding:10px 12px;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#3E2C2E', 3) + ',6px 6px 0 3px rgba(0,0,0,.3)}' +
    '.n3__toast{position:absolute;left:50%;top:96px;transform:translateX(-50%);z-index:3;max-width:min(440px,calc(100% - 24px));padding:12px 16px;text-align:center;font-size:15px;line-height:1.45;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#D62B35', 3) + ',6px 6px 0 3px rgba(0,0,0,.3)}' +
    '.n3__toast b{color:#D62B35}.n3__toast span{display:block;margin-top:3px;font-size:11.5px;color:#8A6E6B}' +
    '.n3__toast.is-in{animation:n3toast .45s steps(4)}@keyframes n3toast{0%{transform:translate(-50%,-14px);opacity:0}100%{transform:translateX(-50%);opacity:1}}' +
    '.n3__pop .n3__like{margin-top:6px;padding:4px 8px;background:#FFF0D8}' +
    '.n3__modal{position:absolute;inset:0;z-index:5;overflow-y:auto;padding:16px;background:rgba(20,10,14,.55)}' +
    '.n3__duo{min-height:100%;display:flex;align-items:center;justify-content:center;gap:22px;box-sizing:border-box;padding:14px 0}' +
    '.n3__side{width:min(340px,100%);height:min(470px,calc(100vh - 64px));display:flex;flex-direction:column;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#E8C7C0', 4) + ',10px 10px 0 4px rgba(0,0,0,.35)}' +
    '.n3__sh{padding:14px 12px 8px;text-align:center;border-bottom:2px dashed #EAD9D2}.n3__sh b{display:block;font-size:17px}.n3__sh i{font-style:normal;font-size:13px;color:#9A6A4A}.n3__sh span{font-size:12px;color:#8A6E6B}' +
    '.n3__list--side li:first-child{border-top:0}' +
    '.n3__box{position:relative;width:min(440px,100%);background:#FFF8EC;color:#3E2C2E;padding:28px 20px 18px;box-sizing:border-box;box-shadow:' + PX('#E2C79A', 4) + ',10px 10px 0 4px rgba(0,0,0,.35)}' +
    '.n3__bow{position:absolute;left:50%;top:-22px;width:64px;height:30px;margin-left:-32px;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#C8473B"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#F7C948"/><g fill="#8E2A22"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat}' +
    '.n3__mt{margin:0 0 10px;text-align:center;font-size:24px;font-weight:700}' +
    '.n3__note{margin:0 0 12px;padding:8px 10px;font-size:13px;line-height:1.5;background:#FFFBEA;box-shadow:' + PX('#E2C79A', 2) + ';rotate:-1deg}.n3__note b{color:#C8473B}.n3__note span{font-size:12px;color:#6E5652}' +
    '.n3__paper{position:relative;background:#fff;padding:10px 10px 22px;box-shadow:' + PX('#E8C7C0', 3) + '}' +
    '.n3__paper textarea{width:100%;box-sizing:border-box;border:2px dashed #E2CFA8;background:#fff;color:#3E2C2E;font:16px/1.6 "Gmarket Sans",sans-serif;padding:8px;resize:none;outline:none}' +
    '.n3__paper textarea:focus{border-color:#C8473B}.n3__cnt{position:absolute;right:12px;bottom:5px;font-size:11px;color:#A88E8A}' +
    '.n3__play{position:absolute;left:50%;bottom:calc(max(22px,env(safe-area-inset-bottom)) + 66px);transform:translateX(-50%);min-height:50px;padding:0 22px;border:0;cursor:pointer;white-space:nowrap;font:700 clamp(15px,2.2vw,18px) "Gmarket Sans",sans-serif;background:#F7C948;color:#3E2C2E;box-shadow:'+PX('#5A3E3F',3)+',5px 5px 0 3px rgba(0,0,0,.3);animation:n3glow 1.2s steps(2) infinite}.n3__play[hidden]{display:none}.n3__play:disabled{opacity:.6}' +
    '.n3__seek{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 186px);transform:translateX(-50%);z-index:4;margin:0;padding:8px 14px;white-space:nowrap;font-size:15px;font-weight:700;color:#2E5C3E;background:#FFFDF6;pointer-events:none;box-shadow:' + PX('#3FA66B', 3) + '}.n3__seek[hidden]{display:none}' +
    '.n3__hunt{margin:6px 0 0;padding:4px 4px;font-size:11px;white-space:nowrap;font-weight:700;text-align:center;color:#7A2E26;background:#FFF3DA;box-shadow:' + PX('#E8B04A', 2) + '}.n3__hunt b{color:#C8473B}.n3__hunt.is-all{background:#F7C948}' +
    '.n3__shot{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,10,14,.6)}.n3__shot[hidden]{display:none}.n3__shotin{max-width:min(560px,100%);padding:12px 12px 14px;background:#FFF8EE;box-shadow:' + PX('#5A3E3F', 3) + ',8px 8px 0 4px rgba(0,0,0,.35);text-align:center;color:#3E2C2E}.n3__shotin img{display:block;width:100%;border:6px solid #FFFFFF;box-shadow:0 0 0 2px #E8B04A}.n3__shotin p{margin:10px 0 0;font-size:14px;font-weight:700}.n3__shotin .n3__row{margin-top:10px}.n3__flash{position:absolute;inset:0;z-index:19;background:#FFFFFF;pointer-events:none;animation:n3flash .5s ease-out forwards}@keyframes n3flash{to{opacity:0}}' +
    '.n3__lock{margin:12px 0 0;font-size:12.5px;line-height:1.5;text-align:center;color:#6E5652}.n3__lock b{color:#C8473B}' +
    '.n3__row{display:flex;gap:10px;margin-top:14px}.n3__row button{flex:1;min-height:48px;border:0;cursor:pointer;font:700 16px "Gmarket Sans",sans-serif}' +
    '.n3__no{flex:0 0 36%!important;background:#EEE6D6;color:#4A3A2E;box-shadow:3px 3px 0 #CDBFA6}.n3__ok{background:#C8473B;color:#fff;box-shadow:3px 3px 0 #8E2A22}' +
    '@media (max-width:760px){.n3__duo{flex-direction:column;justify-content:flex-start;gap:18px}.n3__side{height:auto;max-height:none}.n3__list--side{overflow:visible}}' +
    '@media (max-width:600px){.n3__tags{gap:4px;flex-wrap:nowrap}.n3__tag{padding:0 7px;font-size:12.5px;min-height:34px}.n3__mapw{width:100px;top:72px;padding:6px 6px 4px}.n3__map{width:100px;height:100px}.n3__maplab{font-size:10px;margin-top:4px}.n3__title{width:calc(100vw - 140px)}.n3__msg{font-size:12px;line-height:1.55}.n3__rib{font-size:12px}.n3__title{padding:18px 12px 10px}.n3__go{bottom:84px}.n3__play{bottom:146px}.n3__hunt{font-size:10px;white-space:normal;line-height:1.3}.n3__lb{left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom))}.n3__panel{left:8px;right:8px;width:auto;top:80px;bottom:76px}}' +
    '@media (prefers-reduced-motion:reduce){#n3.is-open{transition:none}}';
  document.head.appendChild(css);
})();
