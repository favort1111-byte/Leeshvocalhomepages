/* 화면 조작: 돌리기 · 확대 · 방 누르기 · 층별 안내 · 낮과 밤 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, SITE = 'https://leeshlesson.com/';
  var ROOMS = {
    about: ['옥상', '학원 소개', '반 소개와 선생님, 커리큘럼, 학원의 특징을 볼 수 있습니다.', 'about.html', 'sign'],
    results: ['옥상', '합격 실적', '기획사 오디션과 입시 합격 결과를 모았습니다.', 'about-results.html', 'results-board-2026-11'],
    tips: ['3층', '원포인트 레슨', '노래할 때 막히는 곳을 짧은 영상으로 알려 드립니다.', 'about-tips.html', 'booth-1'],
    audition: ['3층', '오디션 소식', '이번 달 학원 내방 오디션과 기획사 오디션 일정입니다.', 'audition.html', 'chall'],
    booking: ['2층', '연습실 예약', '24시간 열려 있습니다. 오늘과 내일, 한 번에 2시간까지 예약합니다.', 'booking.html', 'hallway'],
    lesson: ['2층', '레슨 과정', '노래 진단부터 디테일 플래닝까지 1:1로 진행합니다.', 'about-lesson.html', 'room-2'],
    consult: ['1층', '상담 신청', '100% 예약제입니다. 카카오톡 채널로 신청합니다.', 'consult.html', 'entrance'],
    folder: ['1층', '내 폴더', '레슨 노트, 공지, 오디션과 월말평가 신청이 모두 여기 있습니다.', 'index.html#notes', ''],
    school: ['1층', '입시 학교 찾기', '실용음악과가 있는 학교와 입시 일정을 찾아봅니다.', 'schools.html', ''],
    games: ['1층', '보컬 오락실', '음정과 박자를 게임으로 연습합니다. 수강생만 쓸 수 있습니다.', 'games.html', ''],
    contact: ['길가', '오시는 길', '서울 강남구 테헤란로55길 21, 2층. 선릉역에서 걸어서 2~3분입니다.', 'contact.html', 'outside']
  }, ORDER = Object.keys(ROOMS), GO = { folder: '내 폴더 열기', school: '학교 찾아보기', games: '오락실 들어가기', booking: '연습실 예약하기', consult: '상담 신청하기', contact: '오시는 길 보기' };
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, body = document.body, load = $('#load');

  // 층별 안내판
  ['옥상', '3층', '2층', '1층', '길가'].forEach(function (f) { var d = document.createElement('div'); d.className = 'fl'; var a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = f; ORDER.forEach(function (id) { if (ROOMS[id][0] !== f) return; var k = document.createElement('button'); k.type = 'button'; k.dataset.id = id; k.textContent = ROOMS[id][1]; b.appendChild(k); }); d.appendChild(a); d.appendChild(b); $('#dir').appendChild(d); });

  function flat() { body.classList.add('flat'); load.classList.add('off'); $('#dir').addEventListener('click', function (e) { var id = e.target.dataset.id; if (id) location.href = SITE + ROOMS[id][3]; }); }
  function gl() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  if (!window.THREE || !gl()) return flat();
  load.querySelector('i').style.setProperty('--p', '45%');
  var ready = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 40px "Gmarket"', '이송희보컬레슨'), new Promise(function (r) { setTimeout(r, 3500); })]) : Promise.resolve();
  ready.catch(function () { }).then(function () { load.querySelector('i').style.setProperty('--p', '75%'); setTimeout(function () { try { start(); } catch (err) { console.error(err); flat(); } }, 40); });

  function start() {
    var T = THREE, PX = true, W = buildWorld(T, PX), cv = $('#gl'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }), phone = matchMedia('(pointer:coarse)').matches;
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.18; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false;
    var cam = new T.PerspectiveCamera(26, 1, .5, 90), w = 1, h = 1, wide = true, ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2);
    var HOME = { x: 0, y: 5.05, z: -1.2 }, cur = null, hot = null;
    // 지금 값 → 목표 값 (매 장면 조금씩 다가감)
    var g = { x: 0, y: 5.1, z: -1.2, az: .3, el: .15, dist: 30, ox: 0, oy: 0, n: 0 }, c = { x: 0, y: 8.5, z: -1.2, az: -.75, el: .5, dist: 52, ox: 0, oy: 0, n: 0 }, zoom = 1;
    if (still) Object.assign(c, g);
    function fit(bw, bh, pw, ph) { var t = Math.tan(cam.fov * Math.PI / 360) * 2; return Math.max(bh / t * h / ph, bw / (t * w / h) * w / pw); }
    function aim() {
      if (cur) { var s = cur, side = wide ? 430 : 0, low = wide ? 0 : Math.min(h * .5, ($('#card').offsetHeight || 330) + 12); g.x = s.at.x; g.y = s.at.y; g.z = s.at.z; g.dist = fit(s.r, s.r * .66, w - side, h - low - (wide ? 90 : 80)) + 1.2; g.ox = side / 2; g.oy = low / 2 - (wide ? 0 : 26); }
      else { var pad = wide ? 330 : 0; g.x = HOME.x; g.y = HOME.y; g.z = HOME.z; g.dist = fit(wide ? 15.4 : 9.7, wide ? 13.2 : 12.4, w - pad - 20, h - (wide ? 40 : 150)) * zoom + 2; g.x = wide ? 0 : .25; g.ox = -pad / 2; g.oy = wide ? 0 : -8; }
    }
    function mode() { document.body.classList.toggle('px', PX); $('#pxb').textContent = PX ? '둥글게' : '블록으로'; R.shadowMap.type = T.PCFSoftShadowMap; if (phone) W.sun.shadow.mapSize.set(1024, 1024); hits = W.spots.map(function (s) { return s.hit; }); ln = -1; fr = Math.min(fr, 2); size(); }
    $('#pxb').onclick = function () { PX = !PX; var old = W; W = buildWorld(T, PX); old.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); if (old.sun.shadow.map) old.sun.shadow.map.dispose(); if (cur) cur = W.spots.filter(function (s) { return s.id === cur.id; })[0]; mode(); wake(); };
    function size() { w = innerWidth; h = innerHeight; wide = w > 860;
      R.setPixelRatio(ratio); R.setSize(w, h, false);
      cam.aspect = w / h; aim(); }
    addEventListener('resize', size);

    // 이름표
    var pins = $('#pins'), P = W.spots.map(function (s) { var b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.textContent = ROOMS[s.id][1]; pins.appendChild(b); return { b: b, s: s }; }), v = new T.Vector3();
    function place() {
      if (cur) return; var L = P.map(function (p) { v.copy(p.s.pin).project(cam); var bw = p.b.offsetWidth || 80, bh = p.b.offsetHeight || 28, x = (v.x * .5 + .5) * w, y = (-v.y * .5 + .5) * h - bh - 7; return { b: p.b, w: bw, h: bh, x: Math.max(6, Math.min(w - bw - 6, x - bw / 2)), y: Math.max(8, y) }; });
      // 이름표끼리 겹치면 아래쪽 것을 조금 내림
      L.sort(function (p, q) { return p.y - q.y; }).forEach(function (p, i) { for (var n = 0; n < i; n++) { var o = L[n]; if (p.x < o.x + o.w + 3 && o.x < p.x + p.w + 3 && p.y < o.y + o.h + 6 && o.y < p.y + p.h) p.y = o.y + o.h + 7; } p.b.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)'; });
    }
    function mark(id) { if (hot === id) return; hot = id; document.querySelectorAll('[data-id]').forEach(function (b) { b.classList.toggle('is-hot', b.dataset.id === id); }); cv.classList.toggle('hot', !!id); }

    function open(id) {
      var s = W.spots.filter(function (x) { return x.id === id; })[0]; if (!s) return; cur = s; var r = ROOMS[id]; $('#cImg').hidden = !r[4]; if (r[4]) $('#cImg').src = 'img/' + r[4] + '.webp'; $('#cImg').style.objectPosition = id === 'results' ? '50% 12%' : '50% 50%'; $('#cT').textContent = r[1]; $('#cD').textContent = r[2]; $('#cGo').textContent = GO[id] || r[1] + ' 보기'; $('#cGo').href = SITE + r[3];
      body.classList.remove('menu'); body.classList.add('in'); $('#hint').classList.add('off'); g.az = s.az; g.el = .07; mark(null); aim(); wake();
    }
    function close() { cur = null; body.classList.remove('in'); g.az = .3; g.el = .15; aim(); wake(); }
    function step(d) { open(ORDER[(ORDER.indexOf(cur ? cur.id : ORDER[0]) + d + ORDER.length) % ORDER.length]); }
    $('#back').onclick = close; $('#prev').onclick = function () { step(-1); }; $('#next').onclick = function () { step(1); };
    addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (body.classList.contains('menu')) body.classList.remove('menu'); else if (cur) close(); } else if (cur && e.key === 'ArrowRight') step(1); else if (cur && e.key === 'ArrowLeft') step(-1); });
    [pins, $('#dir')].forEach(function (b) { b.addEventListener('click', function (e) { if (e.target.dataset.id) open(e.target.dataset.id); }); b.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') mark(e.target.dataset.id || null); }); b.addEventListener('pointerleave', function () { mark(null); }); });
    $('#menuBtn').onclick = function () { body.classList.add('menu'); }; $('#shut').onclick = function () { body.classList.remove('menu'); };
    var dark = false; $('#dn').onclick = function () { dark = !dark; g.n = dark ? 1 : 0; body.classList.toggle('night', dark); this.textContent = dark ? '낮으로' : '밤으로'; this.setAttribute('aria-pressed', dark); wake(); };

    // 돌리기 · 확대 · 누르기
    var ray = new T.Raycaster(), m2 = new T.Vector2(), hits = [], pt = {}, moved = 0, pinch = 0;
    function pick(x, y) { m2.set(x / w * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(m2, cam); var r = ray.intersectObjects(hits)[0]; return r ? r.object.userData.id : null; }
    cv.addEventListener('pointerdown', function (e) { pt[e.pointerId] = [e.clientX, e.clientY]; if (Object.keys(pt).length === 1) moved = 0; else moved = 99; pinch = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); body.classList.remove('menu'); });
    cv.addEventListener('pointermove', function (e) {
      var o = pt[e.pointerId]; if (!o) { if (!cur) mark(pick(e.clientX, e.clientY)); return; }
      var dx = e.clientX - o[0], dy = e.clientY - o[1], ids = Object.keys(pt); pt[e.pointerId] = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (ids.length > 1) { var a = pt[ids[0]], b = pt[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && !cur) { zoom = Math.max(.5, Math.min(1.25, zoom * pinch / d)); aim(); } pinch = d; }
      else { var lim = cur ? .5 : 1.15; g.az = Math.max(-lim, Math.min(lim, g.az - dx * .0052)); g.el = Math.max(-.02, Math.min(cur ? .35 : .85, g.el + dy * .004)); if (moved > 24) $('#hint').classList.add('off'); }
      wake();
    });
    function up(e) { var tap = pt[e.pointerId] && moved < 9; delete pt[e.pointerId]; pinch = 0; if (!Object.keys(pt).length) cv.classList.remove('drag'); if (tap && e.type === 'pointerup') { var id = pick(e.clientX, e.clientY); if (id && (!cur || cur.id !== id)) open(id); else if (cur && !id) close(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); if (cur) return; zoom = Math.max(.5, Math.min(1.25, zoom * (1 + Math.max(-.2, Math.min(.2, e.deltaY * .0012))))); aim(); wake(); }, { passive: false });

    var raf = 0, last = 0, time = 0, fr = 0, slow = 0, ln = -1;
    function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function loop(now) {
      raf = 0; var dt = Math.min(.05, (now - last) / 1000); last = now; time += dt; fr++;
      var k = still ? 1 : 1 - Math.exp(-dt * (time < 3 ? 2.1 : 4.2)), left = 0; for (var i in g) { var d = g[i] - c[i]; c[i] += d * k; left += Math.abs(d) * (i === 'ox' || i === 'oy' ? .01 : 1); }
      var sway = 0, az = c.az + sway, ce = Math.cos(c.el); cam.position.set(c.x + Math.sin(az) * ce * c.dist, c.y + Math.sin(c.el) * c.dist, c.z + Math.cos(az) * ce * c.dist); cam.lookAt(c.x, c.y, c.z); cam.setViewOffset(w, h, c.ox, c.oy, w, h);
      if (Math.abs(c.n - ln) > .002) { W.night(c.n); ln = c.n; }
      if (!still || fr < 3) W.tick(time); if (fr < 4 || (!still && fr % (phone ? 3 : 2) === 0)) R.shadowMap.needsUpdate = true;
      W.spot.intensity += ((cur ? .25 + .5 * c.n : 0) - W.spot.intensity) * k; if (cur) W.spot.position.set(cur.at.x, cur.at.y + .9, cur.at.z + 1.7);
      R.render(W.scene, cam); place();
      if (fr === 2) { cv.classList.add('on'); load.classList.add('off'); setTimeout(function () { pins.classList.add('on'); }, still ? 0 : 1500); }
      // 느린 폰이면 선명도를 낮춤
      if (fr > 40 && dt > .034) { if (++slow > 45 && ratio > 1) { ratio = Math.max(1, ratio - .35); slow = 0; R.setPixelRatio(ratio); R.setSize(w, h, false); } } else if (slow) slow--;
      if (!still || left > .002) raf = requestAnimationFrame(loop);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });
    mode(); c.ox = g.ox; c.oy = g.oy; wake();
    window.LV3D = { open: open, close: close, info: R.info, cam: c, goal: g, settle: function () { Object.assign(c, g); wake(); } };
  }
})();
