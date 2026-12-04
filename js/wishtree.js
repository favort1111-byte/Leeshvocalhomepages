/* 연말 소원나무 (WebGL이 안 될 때 2D): 나무를 누르면 펼쳐지는 8비트 소원나무 화면
   캐릭터를 걸어서 나무 앞까지 → 소원 남기기 → 나무에 쪽지가 걸리고 "모두의 소원"에 익명으로 올라감
   소원은 서버(js/wishdata.js)에 · 쓰기 · ♡는 로그인한 학원생 · 선생님만 · 12/25까지 */
(function () {
  if (Date.now() >= Date.parse('2026-12-26T00:00:00+09:00')) return; // 크리스마스까지만
  var D = window.LeeshWishData;
  function all() { return D.items(); }
  function likes(w) { return w.likes || 0; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전'; }

  // 나무 안쪽 쪽지 자리 (그림 기준 %: 위로 갈수록 좁은 세모)
  var SLOTS = [];
  [[33, 1], [39, 2], [45, 3], [51, 3], [57, 4], [63, 5], [69, 5], [75, 6]].forEach(function (r) {
    var y = r[0], n = r[1], half = 3 + (y - 33) * 0.52;
    for (var i = 0; i < n; i++) SLOTS.push([n === 1 ? 50 : 50 - half + (2 * half) * i / (n - 1), y + (i % 2 ? 1.2 : 0)]);
  });
  // 섞어서 고르게 (가운데부터 채워지지 않게)
  SLOTS.sort(function (a, b) { return ((a[0] * 7 + a[1] * 13) % 11) - ((b[0] * 7 + b[1] * 13) % 11); });

  // 8비트 캐릭터 (12칸 × 14칸, 두 걸음)
  var BODY = ['...HHHHHH...', '..HHHHHHHH..', '.EHHHHHHHHE.', '.EHSSSSSSHE.', '..HSKSSKSH..', '..HSSPPSSH..', '...RRRRRR...', '..CRRRRRRC..', '.CCCCRRCCCC.', '.SCCCCCCCCS.', '..CCCCCCCC..', '..cCCCCCCc..'];
  var LEGS = [['...LL..LL...', '...BB..BB...'], ['....LLLL....', '....BBBB....']];
  var COL = { H: '#5A3A2E', E: '#FBF8F3', S: '#F3D2B5', K: '#2A1C1E', P: '#E79A9A', R: '#D9767A', C: '#1D4948', c: '#143534', L: '#2A1C1E', B: '#3E2C2E' };
  function sprite(f) {
    var rows = BODY.concat(LEGS[f]), r = '';
    rows.forEach(function (row, y) { for (var x = 0; x < 12; x++) if (COL[row[x]]) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + COL[row[x]] + '"/>'; });
    return '<svg viewBox="0 0 12 14" shape-rendering="crispEdges" class="wt__f' + f + '">' + r + '</svg>';
  }

  var touch = matchMedia('(hover:none)').matches;
  var root = document.createElement('div'); root.id = 'wt'; root.hidden = true;
  root.innerHTML =
    '<div class="wt__wrap">' +
      '<div class="wt__head"><div><p class="wt__tag">이송희보컬레슨 연말 이벤트 ♡</p><h2>🎄 연말 소원나무</h2>' +
      '<p class="wt__sub">올해의 소원을 <b>익명</b>으로 남겨 보세요 ♡</p></div>' +
      '<button type="button" class="wt__x" aria-label="닫기">✕</button></div>' +
      '<div class="wt__main">' +
        '<div class="wt__stage" tabindex="0" aria-label="소원나무 마당. 방향키로 걸어가요">' +
          // 층을 겹쳐 입체감: 뒤 배경(담 · 하늘 · 가로등 · 벤치) → 먼 눈 → 나무 → 캐릭터 → 가까운 큰 눈송이
          '<div class="wt__L wt__L--bg"><img src="assets/img/xmas/wish-bg.webp" alt="" draggable="false"><span class="wt__glow wt__glow--lamp"></span><span class="wt__tshadow"></span>' +
            '<button type="button" class="wt__bar"></button></div>' +
          '<div class="wt__L wt__L--far" aria-hidden="true"><div class="wt__flakes"></div></div>' +
          '<div class="wt__L wt__L--tree"><span class="wt__glow wt__glow--star"></span><img src="assets/img/xmas/wish-tree.webp" alt="눈 내리는 밤, 쪽지가 걸린 8비트 소원나무" draggable="false">' +
            '<span class="wt__mound"></span><div class="wt__tags"></div></div>' +
          '<div class="wt__L wt__L--me"><div class="wt__me"><span class="wt__shadow"></span><span class="wt__heart" hidden>♥</span>' + sprite(0) + sprite(1) + '</div></div>' +
          '<div class="wt__L wt__L--front" aria-hidden="true"><div class="wt__flakes wt__flakes--big"></div></div>' +
          '<div class="wt__pop" hidden></div>' +
        '</div>' +
        '<aside class="wt__side"><p class="wt__st">💌 모두의 소원 <span class="wt__n"></span></p>' +
          '<p class="wt__ss">작성자는 익명으로 보여요</p><ul class="wt__list"></ul></aside>' +
      '</div>' +
      '<div class="wt__info">' +
        '<div><b>🎄 연말 소원나무</b><span>소원을 익명으로 적어 소원나무에 걸어 보세요. 친구 소원에 ♡로 응원할 수 있어요.</span></div>' +
        '<div><b>🌱 기간</b><span>12월 25일(금) 크리스마스까지</span></div>' +
        '<div><b>💛 참여</b><span>학원생은 카카오로 로그인하면 소원을 쓰고 응원할 수 있어요 (하루 3개)</span></div>' +
      '</div>' +
      '<p class="wt__demo"></p>' +
    '</div>' +
    '<div class="wt__modal" hidden><div class="wt__box" role="dialog" aria-modal="true" aria-labelledby="wtT">' +
      '<div class="wt__bow" aria-hidden="true"></div>' +
      '<p class="wt__mt" id="wtT">✏️ 소원 남기기</p>' +
      '<p class="wt__note"><b>익명</b>으로 남겨지는 연말 소원 메모 ♡<br><span>✓ 작성자 정보는 공개되지 않아요!</span></p>' +
      '<div class="wt__paper"><textarea maxlength="100" rows="4" placeholder="올해의 소원을 남겨 주세요. ♡"></textarea><span class="wt__cnt">0 / 100</span></div>' +
      '<p class="wt__lock">🔒 소원 메모는 모두에게 공개되지만 작성자는 <b>익명</b>으로 표시돼요.</p>' +
      '<p class="wt__err" hidden></p><button type="button" class="wt__login" hidden>💛 카카오로 로그인하러 가기</button>' +
      '<div class="wt__row"><button type="button" class="wt__no">취소</button><button type="button" class="wt__go">✦ 남기기 ♡ ✦</button></div>' +
    '</div></div>';
  document.body.appendChild(root);
  function q(s) { return root.querySelector(s); }
  var stage = q('.wt__stage'), me = q('.wt__me'), bar = q('.wt__bar'), tags = q('.wt__tags'), list = q('.wt__list'), pop = q('.wt__pop');
  var modal = q('.wt__modal'), ta = modal.querySelector('textarea'), cnt = q('.wt__cnt'), heart = q('.wt__heart');

  // 그림 안에 내리는 네모 눈
  var fh = '', fb = '';
  for (var i = 0; i < 26; i++) fh += '<i style="left:' + (i * 37 % 100) + '%;animation-delay:-' + (i * 0.73 % 9).toFixed(2) + 's;animation-duration:' + (7 + i % 5) + 's;' + (i % 3 ? '' : 'width:4px;height:4px;') + '"></i>';
  for (i = 0; i < 9; i++) fb += '<i style="left:' + (5 + i * 41 % 92) + '%;animation-delay:-' + (i * 1.37 % 6).toFixed(2) + 's;animation-duration:' + (4.5 + i % 3) + 's"></i>';
  q('.wt__L--far .wt__flakes').innerHTML = fh; q('.wt__flakes--big').innerHTML = fb;
  var LAYERS = [['bg', 0.12], ['far', 0.28], ['tree', 0.5], ['me', 0.75], ['front', 1.35]].map(function (l) { return { el: q('.wt__L--' + l[0]), d: l[1] }; });
  var treeL = q('.wt__L--tree'), bgL = q('.wt__L--bg');

  // 걷기 (좌우 X % + 앞뒤 Z: 0 = 앞쪽 · 1 = 나무 밑) + 시점 움직임
  var X = 14, Z = 0.35, goal = null, dir = 0, dz = 0, face = 1, step = 0, last = 0, raf = 0, near = false, pending = false;
  var NEAR = [39, 61], keys = {};
  var pX = 0, pY = 0, tX = 0, tY = 0, camX = 0, lastIn = 0, t0 = 0;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place() {
    me.style.left = X + '%';
    me.style.bottom = (10.4 + Z * 5) + '%';
    me.style.width = (7.8 - Z * 2.6) + '%';
    me.classList.toggle('is-left', face < 0);
    var walking = dir !== 0 || dz !== 0 || goal !== null;
    me.classList.toggle('is-walk', walking);
    me.classList.toggle('is-step', walking && step % 2 === 1);
    var n = X >= NEAR[0] && X <= NEAR[1];
    if (n !== near) { near = n; drawBar(); heart.hidden = !n; }
  }
  function drawBar() {
    bar.classList.toggle('is-near', near);
    bar.innerHTML = near ? (touch ? '✏️ 소원 남기기' : '✏️ 소원 남기기 ♡') : (touch ? '👆 땅을 눌러 나무 앞으로!' : '⬅ ➡ 방향키로 소원나무 앞까지 가 보세요');
  }
  function loop(t) {
    if (root.hidden) { raf = 0; return; }
    if (!t0) t0 = t;
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    // 걷기
    var vx = 0, vz = 0;
    if (goal) {
      var ddx = goal.x - X, ddz = goal.z - Z;
      if (Math.abs(ddx) < 0.6 && Math.abs(ddz) < 0.03) { X = goal.x; Z = goal.z; goal = null; if (pending) { pending = false; setTimeout(openModal, 150); } }
      else { var len = Math.hypot(ddx / 26, ddz / 1.1) || 1; vx = ddx / 26 / len; vz = ddz / 1.1 / len; }
    } else { vx = dir; vz = dz; }
    if (vx || vz) {
      if (Math.abs(vx) > 0.15) face = vx > 0 ? 1 : -1;
      X = Math.max(4, Math.min(94, X + vx * 26 * dt)); Z = Math.max(0, Math.min(1, Z + vz * 1.1 * dt));
      step = Math.floor(t / 160);
    }
    place();
    // 시점: 마우스 · 휴대폰 기울기, 가만히 있으면 천천히 흔들림 + 캐릭터를 살짝 따라감
    if (!still) {
      if (t - lastIn > 2500) { tX = Math.sin(t / 2600) * 0.45; tY = Math.cos(t / 3400) * 0.25; }
      pX += (tX - pX) * 0.06; pY += (tY - pY) * 0.06;
      camX += (((X - 50) / 50) * 0.012 - camX) * 0.04;
      var W = stage.offsetWidth, intro = Math.min(1, (t - t0) / 900), ease = 1 - Math.pow(1 - intro, 3);
      var sx = (pX * 0.02 + camX) * W, sy = pY * 0.013 * W;
      LAYERS[3].d = 0.62 + (1 - Z) * 0.28;
      LAYERS.forEach(function (L, i) {
        var lift = (1 - ease) * (i === 2 ? 60 : i === 4 ? -40 : 0) * (W / 900);
        L.el.style.transform = 'translate3d(' + (-sx * L.d).toFixed(1) + 'px,' + (-sy * L.d + lift).toFixed(1) + 'px,0)' + (i === 0 ? ' scale(' + (1 + (1 - ease) * 0.06).toFixed(3) + ')' : '');
        if (i === 2) L.el.style.opacity = Math.min(1, ease * 1.4);
      });
      stage.style.transform = 'perspective(1400px) rotateY(' + (pX * 2.2).toFixed(2) + 'deg) rotateX(' + (-pY * 1.8).toFixed(2) + 'deg)';
    }
    raf = requestAnimationFrame(loop);
  }
  function run() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function walkTo(x, z) { goal = { x: Math.max(4, Math.min(94, x)), z: Math.max(0, Math.min(1, z)) }; }
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = stage.getBoundingClientRect();
    tX = ((e.clientX - b.left) / b.width - 0.5) * 2; tY = ((e.clientY - b.top) / b.height - 0.5) * 2; lastIn = performance.now();
  });
  stage.addEventListener('pointerleave', function () { tX = tY = 0; lastIn = performance.now(); });
  addEventListener('deviceorientation', function (e) {
    if (root.hidden || e.gamma == null) return;
    tX = Math.max(-1, Math.min(1, e.gamma / 25)); tY = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 25)); lastIn = performance.now();
  });
  var KL = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'n', s: 'n', S: 'n' };
  function keyDir() { dir = keys.r ? 1 : keys.l ? -1 : 0; dz = keys.u ? 1 : keys.n ? -1 : 0; }
  addEventListener('keydown', function (e) {
    if (root.hidden) return;
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); else if (!pop.hidden) pop.hidden = true; else close(); return; }
    if (!modal.hidden) return;
    if ((e.key === 'Enter' || e.key === ' ') && near && document.activeElement !== bar) { openModal(); e.preventDefault(); return; }
    var k = KL[e.key]; if (!k) return;
    keys[k] = 1; goal = null; keyDir(); e.preventDefault();
  });
  addEventListener('keyup', function (e) { var k = KL[e.key]; if (k) { keys[k] = 0; keyDir(); } });
  stage.addEventListener('click', function (e) {
    if (e.target.closest('.wt__t,.wt__pop,.wt__bar')) return;
    pop.hidden = true;
    var b = bgL.getBoundingClientRect(), xp = (e.clientX - b.left) / b.width * 100, yp = (e.clientY - b.top) / b.height * 100;
    walkTo(xp, yp < 83 ? 1 : (89.6 - yp) / 5);
  });
  bar.addEventListener('click', function () { if (near) openModal(); else { pending = true; walkTo(50, Math.max(Z, 0.6)); } });

  // 쪽지 · 목록
  function draw() {
    var ws = all();
    q('.wt__n').textContent = ws.length + '개';
    tags.innerHTML = ws.slice(0, SLOTS.length).map(function (w, i) {
      var s = SLOTS[i];
      return '<button type="button" class="wt__t wt__t--' + (i % 3) + (w.mine ? ' is-mine' : '') + '" data-id="' + w.id + '" style="left:' + s[0] + '%;top:' + s[1] + '%" aria-label="소원 쪽지 보기">♥</button>';
    }).join('');
    list.innerHTML = ws.map(function (w, i) {
      return '<li data-id="' + w.id + '"><span class="wt__ic wt__ic--' + (i % 3) + '">♥</span><div><p class="wt__who">익명' + (w.mine ? ' <em>내 소원</em>' : '') + ' · ' + ago(w.at) + '</p><p class="wt__txt">' + esc(w.text) + '</p></div>' +
        (w.mine ? '<button type="button" class="wt__del">지우기</button>' : '') +
        '<button type="button" class="wt__like' + (w.liked ? ' is-on' : '') + '" aria-label="응원하기">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button></li>';
    }).join('') || '<li class="wt__empty">아직 걸린 소원이 없어요. 첫 소원을 걸어 주세요 ♡</li>';
    var inf = D.info();
    q('.wt__demo').textContent = inf.can_write ? '내 소원은 노란 쪽지로 걸려요 · 하루 3개까지' : (inf.open ? '✏️ 소원 쓰기 · ♡ 응원은 학원생이 카카오로 로그인하면 할 수 있어요' : '소원나무는 크리스마스까지만 열려 있었어요 ♡');
  }
  function find(id) { return D.find(id); }
  function toggle(id) {
    if (!D.info().can_write) { alert('응원(♡)은 학원생만 할 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.'); return; }
    D.like(id).then(function (r) { if (!r.ok) alert(r.error || '잠깐 연결이 안 됐어요'); draw(); if (!pop.hidden && pop.dataset.id === id) showPop(id); });
  }
  list.addEventListener('click', function (e) {
    var d = e.target.closest('.wt__del');
    if (d) {
      if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = '정말 지울까요?'; return; }
      var id = d.closest('li').dataset.id;
      D.del(id).then(function (r) { if (!r.ok) { alert(r.error || '잠깐 연결이 안 됐어요'); return; } pop.hidden = true; draw(); });
      return;
    }
    var b = e.target.closest('.wt__like'); if (b) toggle(b.closest('li').dataset.id);
  });
  function showPop(id) {
    var w = find(id), t = tags.querySelector('[data-id="' + id + '"]'); if (!w || !t) return;
    pop.dataset.id = id;
    pop.innerHTML = '<p class="wt__who">익명' + (w.mine ? ' <em>내 소원</em>' : '') + '</p><p class="wt__txt">' + esc(w.text) + '</p>' +
      '<button type="button" class="wt__like' + (w.liked ? ' is-on' : '') + '">' + (w.liked ? '♥' : '♡') + ' ' + likes(w) + '</button>';
    var sb = stage.getBoundingClientRect(), tb = t.getBoundingClientRect();
    var x = (tb.left + tb.width / 2 - sb.left) / sb.width * 100, y = (tb.top + tb.height / 2 - sb.top) / sb.height * 100;
    pop.style.left = Math.max(16, Math.min(84, x)) + '%'; pop.style.top = y + '%';
    pop.classList.toggle('is-up', y > 55);
    pop.hidden = false;
  }
  tags.addEventListener('click', function (e) { var t = e.target.closest('.wt__t'); if (t) showPop(t.dataset.id); });
  pop.addEventListener('click', function (e) { if (e.target.closest('.wt__like')) toggle(pop.dataset.id); });

  // 소원 쓰기 창
  var errEl = q('.wt__err'), loginBtn = q('.wt__login'), goBtn = q('.wt__go');
  function showErr(msg, needLogin) { errEl.textContent = msg || ''; errEl.hidden = !msg; loginBtn.hidden = !needLogin; }
  function openModal() {
    modal.hidden = false; ta.value = ''; cnt.textContent = '0 / 100'; dir = 0; keys = {};
    var inf = D.info();
    ta.disabled = goBtn.disabled = !inf.can_write;
    if (!inf.open) showErr('소원나무는 크리스마스까지만 열려 있었어요. 고마워요 ♡', false);
    else if (!inf.can_write) showErr('소원은 학원생만 남길 수 있어요. 내 폴더에서 카카오로 로그인한 뒤 다시 와 주세요 ♡', true);
    else { showErr(''); setTimeout(function () { ta.focus(); }, 60); }
  }
  loginBtn.addEventListener('click', function () { D.login(); });
  function closeModal() { modal.hidden = true; stage.focus({ preventScroll: true }); }
  ta.addEventListener('input', function () { cnt.textContent = ta.value.length + ' / 100'; });
  q('.wt__no').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  goBtn.addEventListener('click', function () {
    var v = ta.value.trim();
    if (!v) { ta.focus(); ta.placeholder = '소원을 한 줄이라도 적어 주세요 ♡'; return; }
    var from = ta.getBoundingClientRect();
    goBtn.disabled = true; showErr('');
    D.add(v).then(function (r) {
      goBtn.disabled = false;
      if (!r.ok) { showErr(r.error || '잠깐 연결이 안 됐어요. 한 번 더 눌러 주세요.', /로그인/.test(r.error || '')); return; }
      var id = String(r.id);
      modal.hidden = true;
      // 별이 나무로 날아가서 쪽지가 됨
      var b = treeL.getBoundingClientRect(), s = SLOTS[0];
      var star = document.createElement('div'); star.className = 'wt__star';
      star.style.left = (from.left + from.width / 2) + 'px'; star.style.top = (from.top + from.height / 2) + 'px';
      document.body.appendChild(star);
      var tx = b.left + b.width * s[0] / 100, ty = b.top + b.height * s[1] / 100;
      requestAnimationFrame(function () { requestAnimationFrame(function () { star.style.transform = 'translate(' + (tx - parseFloat(star.style.left)) + 'px,' + (ty - parseFloat(star.style.top)) + 'px) scale(.7)'; }); });
      setTimeout(function () {
        star.remove(); draw();
        var t = tags.querySelector('[data-id="' + id + '"]'); if (t) t.classList.add('is-new');
        showPop(id);
        list.scrollTop = 0;
      }, 1250);
    });
  });

  function open() { root.hidden = false; document.documentElement.style.overflow = 'hidden'; draw(); drawBar(); place(); t0 = 0; run(); D.refresh().then(function () { if (!root.hidden) draw(); }); setTimeout(function () { stage.focus({ preventScroll: true }); }, 80); }
  function close() { root.hidden = true; modal.hidden = true; pop.hidden = true; document.documentElement.style.overflow = ''; dir = 0; dz = 0; keys = {}; goal = null; }
  q('.wt__x').addEventListener('click', close);
  root.addEventListener('click', function (e) { if (e.target === root) close(); });
  window.LeeshWishTree = { open: open, close: close };

  var css = document.createElement('style');
  var PX = function (c, w) { return '0 -' + w + 'px 0 ' + c + ',0 ' + w + 'px 0 ' + c + ',-' + w + 'px 0 0 ' + c + ',' + w + 'px 0 0 ' + c; };
  css.textContent =
    '#wt{position:fixed;inset:0;z-index:9050;overflow-y:auto;background:radial-gradient(120% 90% at 50% 0,#5A3E3F 0,#2A1C1E 70%);color:#FBF8F3;font-family:"Gmarket Sans",sans-serif;-webkit-overflow-scrolling:touch}' +
    '#wt[hidden],#wt [hidden]{display:none!important}' +
    '.wt__wrap{max-width:1240px;margin:0 auto;padding:16px 16px 32px;box-sizing:border-box}' +
    '.wt__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}' +
    '.wt__tag{display:inline-block;margin:0 0 6px;padding:5px 10px;font-size:12px;background:#6B4A48;color:#FFE7C2;box-shadow:' + PX('#6B4A48', 2) + '}' +
    '.wt__head h2{margin:0;font-size:clamp(26px,4vw,40px);font-weight:700;letter-spacing:-.02em;text-shadow:3px 3px 0 #1A1012}' +
    '.wt__sub{margin:6px 0 0;font-size:14px;color:#F2DCCB}.wt__sub b{color:#FFD23F}' +
    '.wt__x{flex:none;width:44px;height:44px;border:0;background:#FBF8F3;color:#3E2C2E;font:700 18px sans-serif;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.4)}' +
    '.wt__main{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;align-items:start}' +
    '.wt__stage{position:relative;transform-origin:50% 60%;aspect-ratio:1168/880;overflow:hidden;outline:none;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;box-shadow:' + PX('#FBF8F3', 4) + ',10px 10px 0 4px rgba(0,0,0,.35)}' +
    '.wt__stage:focus-visible{box-shadow:' + PX('#FFD23F', 4) + '}' +
    '.wt__L{position:absolute;inset:-3% -3% -1% -3%;pointer-events:none;will-change:transform}.wt__L>img{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}' +
    '.wt__L--front{inset:-8%}' +
    '.wt__glow{position:absolute;border-radius:50%;pointer-events:none;mix-blend-mode:screen}' +
    '.wt__glow--lamp{left:4%;top:33%;width:22%;height:30%;background:radial-gradient(closest-side,rgba(255,205,130,.55),rgba(255,180,110,.18) 55%,transparent);animation:wtlamp 3.2s ease-in-out infinite}' +
    '.wt__glow--star{left:40%;top:13%;width:20%;height:20%;background:radial-gradient(closest-side,rgba(255,230,140,.75),rgba(255,210,90,.2) 50%,transparent);animation:wtlamp 2.2s ease-in-out infinite}' +
    '@keyframes wtlamp{50%{opacity:.65;transform:scale(.94)}}' +
    '.wt__tshadow{position:absolute;left:30%;width:40%;top:82.5%;height:6%;border-radius:50%;background:radial-gradient(closest-side,rgba(40,18,28,.45),transparent)}' +
    '.wt__mound{position:absolute;left:39%;width:22%;top:83.4%;height:3.6%;background:radial-gradient(50% 100% at 50% 100%,#F3EBEF 0 96%,transparent 100%);box-shadow:none}' +
    '.wt__L .wt__flakes--big i{width:9px;height:9px;opacity:.55;filter:blur(1.5px)}' +
    '.wt__shadow{position:absolute;left:8%;right:8%;bottom:-5%;height:12%;border-radius:50%;background:rgba(40,18,28,.35)}' +
    '.wt__flakes{position:absolute;inset:0;pointer-events:none}.wt__flakes i{position:absolute;top:-4%;width:3px;height:3px;background:#fff;opacity:.85;animation:wtfall linear infinite}' +
    '@keyframes wtfall{to{transform:translate(18px,' + 'calc(var(--h,600px)))}}' +
    '.wt__tags{position:absolute;inset:0}.wt__bar,.wt__t{pointer-events:auto}' +
    '.wt__t{position:absolute;width:3.4%;aspect-ratio:3/4;margin:-1.4% 0 0 -1.7%;padding:0;border:0;background:#FFF4DC;color:#D9767A;font:700 clamp(7px,1vw,12px)/1 sans-serif;cursor:pointer;' +
      'box-shadow:' + PX('#C9787A', 2) + ',2px 3px 0 2px rgba(0,0,0,.25);transform-origin:50% -60%;animation:wtsway 3s ease-in-out infinite}' +
    '.wt__t::before{content:"";position:absolute;left:50%;top:-70%;width:1px;height:62%;background:#F1DFB8}' +
    '.wt__t--1{color:#1D4948;box-shadow:' + PX('#3F7C77', 2) + ',2px 3px 0 2px rgba(0,0,0,.25);animation-delay:-1s}' +
    '.wt__t--2{color:#B8862B;box-shadow:' + PX('#D8A84A', 2) + ',2px 3px 0 2px rgba(0,0,0,.25);animation-delay:-2s}' +
    '.wt__t.is-mine{background:#FFE98A;box-shadow:' + PX('#FFD23F', 2) + ',0 0 14px 4px rgba(255,226,120,.7)}' +
    '.wt__t:hover,.wt__t:focus-visible{z-index:2;transform:scale(1.25)}' +
    '.wt__t.is-new{animation:wtnew .6s steps(4),wtsway 3s ease-in-out .6s infinite}' +
    '@keyframes wtsway{0%,100%{rotate:-4deg}50%{rotate:4deg}}@keyframes wtnew{0%{transform:scale(.2)}70%{transform:scale(1.5)}100%{transform:none}}' +
    '.wt__me{position:absolute;bottom:12.5%;width:7.2%;aspect-ratio:12/14;transform:translateX(-50%);pointer-events:none}' +
    '.wt__me svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 2px 0 rgba(0,0,0,.2))}.wt__me .wt__f1{display:none}' +
    '.wt__me.is-walk.is-step .wt__f0{display:none}.wt__me.is-walk.is-step .wt__f1{display:block}.wt__me.is-left svg{transform:scaleX(-1)}' +
    '.wt__heart{position:absolute;left:50%;bottom:104%;transform:translateX(-50%);color:#FF8FA3;font-size:clamp(14px,2vw,22px);text-shadow:2px 2px 0 #3E2C2E;animation:xbob 1s steps(2) infinite}' +
    '.wt__bar{position:absolute;left:34.8%;width:30.4%;top:89.4%;height:8.4%;border:0;background:transparent;color:#5A3E3F;cursor:pointer;padding:0 2%;' +
      'font:700 clamp(9px,1.45vw,16px)/1.2 "Gmarket Sans",sans-serif;letter-spacing:-.02em}' +
    '.wt__bar.is-near{background:#E8778A;color:#fff;font-size:clamp(12px,2vw,21px);box-shadow:' + PX('#FFF4DC', 3) + ',0 0 18px 6px rgba(255,200,120,.65);animation:wtglow 1.2s steps(2) infinite}' +
    '@keyframes wtglow{50%{box-shadow:' + PX('#FFF4DC', 3) + ',0 0 26px 10px rgba(255,220,140,.85)}}' +
    '.wt__pop{position:absolute;z-index:3;width:min(240px,46%);transform:translate(-50%,14px);padding:10px 12px;background:#FFF8EE;color:#3E2C2E;box-shadow:' + PX('#3E2C2E', 3) + ',6px 6px 0 3px rgba(0,0,0,.3);cursor:default}' +
    '.wt__pop.is-up{transform:translate(-50%,calc(-100% - 22px))}' +
    '.wt__side{background:#FFF8EE;color:#3E2C2E;padding:14px 12px 10px;box-shadow:' + PX('#E8C7C0', 4) + ',8px 8px 0 4px rgba(0,0,0,.3)}' +
    '.wt__st{margin:0;font-size:17px;font-weight:700;text-align:center}.wt__n{font-size:13px;color:#C9787A}' +
    '.wt__ss{margin:4px 0 10px;font-size:12px;text-align:center;color:#8A6E6B}' +
    '.wt__list{list-style:none;margin:0;padding:0;max-height:min(520px,58vh);overflow-y:auto}' +
    '.wt__list li{display:flex;gap:10px;align-items:flex-start;padding:10px 4px;border-top:2px dashed #EAD9D2}' +
    '.wt__list li>div{flex:1;min-width:0}' +
    '.wt__ic{flex:none;width:30px;height:30px;display:flex;align-items:center;justify-content:center;background:#FFE9EC;color:#E8778A;font-size:15px;box-shadow:' + PX('#E8B4BC', 2) + '}' +
    '.wt__ic--1{background:#E3F0EE;color:#1D4948;box-shadow:' + PX('#9CC4BE', 2) + '}.wt__ic--2{background:#FFF2CC;color:#B8862B;box-shadow:' + PX('#E8CF8A', 2) + '}' +
    '.wt__who{margin:0 0 3px;font-size:12px;color:#8A6E6B}.wt__who em{font-style:normal;color:#fff;background:#E8778A;padding:1px 5px;margin-left:2px}' +
    '.wt__txt{margin:0;font-size:14px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}' +
    '.wt__like{flex:none;border:0;background:none;color:#C9787A;font:700 13px "Gmarket Sans",sans-serif;cursor:pointer;padding:4px 2px;min-height:32px}.wt__like.is-on{color:#E8546E}' +
    '.wt__pop .wt__like{margin-top:6px;padding:4px 8px;background:#FFE9EC}' +
    '.wt__info{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px}' +
    '.wt__info>div{background:#FFF8EE;color:#3E2C2E;padding:12px 14px;box-shadow:' + PX('#E8C7C0', 3) + '}' +
    '.wt__info b{display:block;font-size:15px;margin-bottom:5px}.wt__info span{font-size:13px;line-height:1.5}.wt__info i{font-style:normal;color:#C9787A}' +
    '.wt__demo{margin:14px 0 0;font-size:12px;color:#D9C2B8;text-align:center}' +
    '.wt__empty{display:block!important;padding:16px 10px;text-align:center;color:#8A6E6B;font-size:13px}' +
    '.wt__del{flex:none;align-self:center;margin-right:4px;padding:3px 7px;border:0;background:#F1E4DE;color:#8A5A55;font:inherit;font-size:11px;cursor:pointer}' +
    '.wt__ok:disabled,.wt__go:disabled{opacity:.45;cursor:default}.wt__paper textarea:disabled{background:#F4EEEC}' +
    '.wt__err{margin:10px 0 0;font-size:13px;line-height:1.5;text-align:center;color:#C0392B}' +
    '.wt__login{display:block;margin:8px auto 0;padding:9px 14px;border:0;background:#FEE500;color:#3A1D1D;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.wt__login[hidden]{display:none}' +
    '.wt__modal{position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,10,14,.6)}' +
    '.wt__box{position:relative;width:min(440px,100%);background:#FFF4F2;color:#3E2C2E;padding:28px 20px 18px;box-sizing:border-box;box-shadow:' + PX('#E8B4BC', 4) + ',10px 10px 0 4px rgba(0,0,0,.35);animation:xpop .3s steps(3)}' +
    '.wt__bow{position:absolute;left:50%;top:-22px;width:64px;height:30px;margin-left:-32px;background:' +
      'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 8" shape-rendering="crispEdges"><g fill="#E8778A"><rect x="0" y="1" width="2" height="5"/><rect x="2" y="0" width="2" height="7"/><rect x="4" y="1" width="2" height="5"/><rect x="10" y="1" width="2" height="5"/><rect x="12" y="0" width="2" height="7"/><rect x="14" y="1" width="2" height="5"/></g><rect x="6" y="2" width="4" height="4" fill="#FFD23F"/><g fill="#C2566A"><rect x="5" y="6" width="2" height="2"/><rect x="9" y="6" width="2" height="2"/></g></svg>') + '") center/contain no-repeat;image-rendering:pixelated}' +
    '.wt__mt{margin:0 0 10px;text-align:center;font-size:24px;font-weight:700}' +
    '.wt__note{margin:0 0 12px;padding:8px 10px;font-size:13px;line-height:1.5;background:#FFFBEA;box-shadow:' + PX('#F0D9A6', 2) + ';rotate:-1deg}.wt__note b{color:#E8546E}.wt__note span{font-size:12px;color:#6E5652}' +
    '.wt__paper{position:relative;background:#fff;padding:10px 10px 22px;box-shadow:' + PX('#E8C7C0', 3) + '}' +
    '.wt__paper textarea{width:100%;box-sizing:border-box;border:2px dashed #EAD0CC;background:#fff;color:#3E2C2E;font:16px/1.6 "Gmarket Sans",sans-serif;padding:8px;resize:none;outline:none}' +
    '.wt__paper textarea:focus{border-color:#E8778A}.wt__cnt{position:absolute;right:12px;bottom:5px;font-size:11px;color:#A88E8A}' +
    '.wt__lock{margin:12px 0 0;font-size:12.5px;line-height:1.5;text-align:center;color:#6E5652}.wt__lock b{color:#E8546E}' +
    '.wt__row{display:flex;gap:10px;margin-top:14px}.wt__row button{flex:1;min-height:48px;border:0;cursor:pointer;font:700 16px "Gmarket Sans",sans-serif}' +
    '.wt__no{flex:0 0 36%!important;background:#EFE3F0;color:#5A3E5A;box-shadow:3px 3px 0 #C9B4CC}.wt__go{background:#E8778A;color:#fff;box-shadow:3px 3px 0 #B54E62}' +
    '.wt__star{position:fixed;z-index:9200;width:18px;height:18px;margin:-9px 0 0 -9px;background:#FFD23F;box-shadow:0 0 14px #FFE98A;pointer-events:none;' +
      'clip-path:polygon(50% 0,62% 38%,100% 38%,69% 60%,80% 100%,50% 76%,20% 100%,31% 60%,0 38%,38% 38%);transition:transform 1.2s cubic-bezier(.3,.7,.4,1)}' +
    '@media (max-width:960px){.wt__main{grid-template-columns:1fr}.wt__list{max-height:360px}}' +
    '@media (max-width:600px){.wt__wrap{padding:12px 10px 24px}.wt__info{grid-template-columns:1fr}.wt__pop{width:62%}.wt__t{width:4.4%;margin:-1.8% 0 0 -2.2%}}' +
    '@media (prefers-reduced-motion:reduce){#wt *{animation:none!important;transition:none!important}}';
  document.head.appendChild(css);
  // 눈 떨어지는 길이 = 그림 높이
  function fh2() { stage.style.setProperty('--h', (stage.offsetHeight + 30) + 'px'); }
  addEventListener('resize', fh2); new ResizeObserver(fh2).observe(stage);
})();
