/* 설날 마을 놀이 (정미년 새해 3D 마을 안에서 직접 해 보는 설날 게임 · 원장님 2026-12-19 "떡방아찍기, 윷놀이 이런 거를 실제로 게임을 할 수 있게, 설날게임을 안에서 해 보는 거지")
   🍡 떡메치기 · 🎲 윷놀이 · 🏺 투호 · 🪶 제기차기. 마을의 놀이 자리에 가면 js/newyear3d.js가 LeeshNYGames.open(게임, 마을 칸, 닫을 때)을 부름.
   소리는 이 파일에서 직접 만든 효과음뿐(노래 없음). 최고 기록 · 난이도는 이 기기에만(leesh_ny_game_<게임> · leesh_ny_game_lv_<게임>), 서버로 안 보냄. */
(function () {
  if (window.LeeshNYGames) return;
  var FONT = '"Gmarket Sans","Noto Sans KR",sans-serif';
  var RED = '#C8473B', CREAM = '#FFF8EE', DARK = '#3E2C2E', GOLD = '#F7C948';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ── 효과음 (직접 만든 소리만) ──
  var ac = null, nbuf = null;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state !== 'running') { try { ac.resume(); } catch (e) { } }
    return ac;
  }
  function env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f, d, o) {
    o = o || {}; var c = audio(); if (!c) return;
    var t = Math.max(c.currentTime, o.at || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    env(g, t, o.a || 0.005, d, o.vol || 0.2); os.connect(g); g.connect(c.destination); os.start(t); os.stop(t + d + 0.08);
  }
  function noise(d, o) {
    o = o || {}; var c = audio(); if (!c) return;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); var a = nbuf.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    var t = Math.max(c.currentTime, o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nbuf; f.type = o.ft || 'lowpass'; f.frequency.value = o.f || 800; env(g, t, 0.002, d, o.vol || 0.2);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + d + 0.08);
  }
  function later(s) { var c = audio(); return c ? c.currentTime + s : 0; }
  var SFX = {
    thud: function () { tone(120, 0.2, { to: 45, vol: 0.55 }); noise(0.09, { f: 600, vol: 0.3 }); },
    dung: function (at) { tone(150, 0.2, { to: 95, vol: 0.16, at: at }); },
    clap: function (at) { noise(0.06, { ft: 'highpass', f: 2000, vol: 0.16, at: at }); },
    whiff: function () { noise(0.08, { ft: 'bandpass', f: 1500, vol: 0.08 }); },
    clack: function () { noise(0.04, { ft: 'bandpass', f: 2600, vol: 0.3 }); tone(880, 0.05, { type: 'triangle', vol: 0.1 }); },
    step: function () { tone(520, 0.05, { type: 'square', vol: 0.05 }); },
    ding: function () { tone(988, 0.12, { type: 'triangle', vol: 0.18 }); tone(1319, 0.25, { type: 'triangle', vol: 0.15, at: later(0.09) }); },
    boo: function () { tone(220, 0.28, { type: 'square', to: 140, vol: 0.07 }); },
    whoosh: function () { noise(0.28, { ft: 'bandpass', f: 1300, vol: 0.12 }); },
    tink: function () { tone(1760, 0.08, { type: 'triangle', vol: 0.12 }); },
    kick: function () { tone(330, 0.07, { type: 'triangle', to: 520, vol: 0.18 }); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.2, { type: 'triangle', vol: 0.15, at: later(i * 0.11) }); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.24, { type: 'triangle', vol: 0.12, at: later(i * 0.15) }); }); }
  };

  // ── 그리기 도우미 ──
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function circ(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
  function ring(c, x, y, r, col, w) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = w || 2; c.stroke(); }
  function txt(c, s, x, y, size, col, align, stroke) {
    c.font = '700 ' + size + 'px ' + FONT; c.textAlign = align || 'center'; c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, size / 5); c.strokeStyle = stroke; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  }
  function emoji(c, s, x, y, size) { c.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(s, x, y); }
  function heart(c, x, y, s, col) { c.fillStyle = col; [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]].forEach(function (r) { c.fillRect(x + r[0] * s, y + r[1] * s, r[2] * s, s); }); }
  function sky(c, W, H, a, b) { var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // 한옥 담장 (배경)
  function wall(c, W, y) {
    box(c, 0, y, W, 34, '#E8D7B5'); for (var x = 0; x < W; x += 24) box(c, x + 2, y + 8, 20, 10, '#D8C29A');
    box(c, 0, y - 10, W, 12, '#4A4E5A'); for (var x2 = 0; x2 < W; x2 += 16) box(c, x2, y - 14, 12, 6, '#5C6170');
  }
  // 8비트 사람 (위에서 아래로 그림 · 발끝 y)
  function kid(c, x, y, o) {
    o = o || {};
    var coat = o.coat || RED, skirt = o.skirt || '#3F6FC0';
    box(c, x - 9, y - 54, 18, 16, '#F6D6B4'); box(c, x - 10, y - 58, 20, 7, o.hair || '#2A1C1E');
    box(c, x - 5, y - 49, 3, 3, DARK); box(c, x + 3, y - 49, 3, 3, DARK); box(c, x - 3, y - 43, 6, 2, '#D9867A');
    box(c, x - 11, y - 38, 22, 18, coat); box(c, x - 11, y - 38, 22, 4, '#FFF4DC');
    box(c, x - 15, y - 36, 4, 14, o.sleeve || '#F7C948'); box(c, x + 11, y - 36, 4, 14, o.sleeve || '#3FA66B');
    box(c, x - 10, y - 20, 20, 12, skirt);
    box(c, x - 8, y - 8, 6, 8, '#FFFFFF'); box(c, x + 2, y - 8, 6, 8, '#FFFFFF');
  }

  // ── 공통 CSS ──
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style');
    st.textContent =
      '.nyg{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;background:rgba(30,14,18,.62);font-family:' + FONT + ';-webkit-tap-highlight-color:transparent}' +
      '.nyg__box{position:relative;width:min(560px,100%);max-height:100%;overflow-y:auto;box-sizing:border-box;padding:12px 12px 14px;background:' + CREAM + ';color:' + DARK + ';box-shadow:0 0 0 3px ' + DARK + ',0 0 0 6px ' + GOLD + ',8px 8px 0 6px rgba(0,0,0,.35)}' +
      '.nyg__head{display:flex;align-items:center;gap:8px}' +
      '.nyg__t{flex:1;font-size:19px;font-weight:700}' +
      '.nyg__best{font-size:12px;color:#8A6A5A;white-space:nowrap}' +
      '.nyg__x{width:42px;height:42px;flex:none;border:0;cursor:pointer;background:' + DARK + ';color:#fff;font:700 18px ' + FONT + '}' +
      '.nyg__lv{display:flex;gap:6px;margin:10px 0 8px}' +
      '.nyg__lv button{flex:1;min-height:38px;border:0;cursor:pointer;background:#F3E4C4;color:#5A3E3F;font:700 13.5px ' + FONT + '}' +
      '.nyg__lv button.is-on{background:' + RED + ';color:#fff}.nyg__lv button:disabled{opacity:.55;cursor:default}' +
      '.nyg__how{margin:0 0 8px;font-size:12.5px;line-height:1.6;color:#5A3E3F}.nyg__how b{color:' + RED + '}' +
      '.nyg__stage{position:relative;line-height:0;background:#2A1C1E;touch-action:none;-webkit-user-select:none;user-select:none}' +
      '.nyg__cv{display:block;width:100%;height:auto;cursor:pointer}' +
      '.nyg__ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
      '.nyg__btn{flex:1 1 0;min-width:64px;min-height:56px;padding:0 10px;border:0;cursor:pointer;font:700 17px ' + FONT + ';background:' + RED + ';color:#fff;box-shadow:0 4px 0 #7E2A22;touch-action:manipulation}' +
      '.nyg__btn--sub{background:#F3E4C4;color:#5A3E3F;box-shadow:0 4px 0 #CDB487}' +
      '.nyg__btn--on{background:' + GOLD + ';color:' + DARK + ';box-shadow:0 4px 0 #B8902A}' +
      '.nyg__btn:active{transform:translateY(3px);box-shadow:none}.nyg__btn:disabled{opacity:.45;cursor:default;transform:none}' +
      '.nyg__res{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:14px;box-sizing:border-box;line-height:1.45;text-align:center;background:rgba(255,248,238,.95)}' +
      '.nyg__res[hidden]{display:none}.nyg__res .a{font-size:15px;color:#8A6A5A}.nyg__res .b{font-size:24px;font-weight:700;color:' + RED + '}.nyg__res .c{font-size:30px;font-weight:700}.nyg__res .d{font-size:13px;color:#5A3E3F}' +
      '.nyg__res .e{display:inline-block;margin-top:2px;padding:4px 10px;background:' + GOLD + ';font-size:13px;font-weight:700}' +
      '@media (max-width:420px){.nyg{padding:6px}.nyg__box{padding:10px 8px 12px}.nyg__t{font-size:17px}.nyg__btn{font-size:15.5px;min-width:52px}.nyg__res .c{font-size:26px}}';
    document.head.appendChild(st);
  }

  var LVN = { easy: '쉬움', normal: '보통', hard: '어려움' };
  var GAMES = {};
  var cur = null;

  function open(key, host, onClose) {
    var G = GAMES[key]; if (!G || !host) return false;
    if (cur) close(true);
    css(); audio();
    var lv = lsGet('leesh_ny_game_lv_' + key); if (!LVN[lv]) lv = 'normal';
    var el = document.createElement('div'); el.className = 'nyg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', G.title);
    el.innerHTML = '<div class="nyg__box"><div class="nyg__head"><b class="nyg__t"></b><span class="nyg__best"></span><button type="button" class="nyg__x" aria-label="마을로 돌아가기">✕</button></div>' +
      '<div class="nyg__lv"><button type="button" data-lv="easy">쉬움</button><button type="button" data-lv="normal">보통</button><button type="button" data-lv="hard">어려움</button></div>' +
      '<p class="nyg__how"></p><div class="nyg__stage"><canvas class="nyg__cv"></canvas><div class="nyg__res" hidden></div></div><div class="nyg__ctl"></div></div>';
    host.appendChild(el);
    var q = function (s) { return el.querySelector(s); };
    q('.nyg__t').textContent = G.title; q('.nyg__how').innerHTML = G.how;
    var cv = q('.nyg__cv'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = G.W * dpr; cv.height = G.H * dpr; cv.style.aspectRatio = G.W + ' / ' + G.H;
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = { key: key, G: G, el: el, ctx: ctx, cv: cv, lv: lv, game: null, raf: 0, last: 0, playing: false, onClose: onClose, ctl: q('.nyg__ctl'), res: q('.nyg__res') };
    cur = S;
    function bestKey() { return 'leesh_ny_game_' + key + (G.total ? '' : '@' + S.lv); }
    function showBest() { var b = +lsGet(bestKey()) || 0; q('.nyg__best').textContent = G.total ? G.bestLabel(b) : (LVN[S.lv] + ' 최고 ' + G.bestLabel(b)); }
    function lvBtns() { [].forEach.call(el.querySelectorAll('.nyg__lv button'), function (b) { b.classList.toggle('is-on', b.getAttribute('data-lv') === S.lv); b.disabled = S.playing; }); }
    el.querySelector('.nyg__lv').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || S.playing) return;
      S.lv = b.getAttribute('data-lv'); lsSet('leesh_ny_game_lv_' + key, S.lv); lvBtns(); showBest(); idle();
    });
    q('.nyg__x').addEventListener('click', function () { close(); });
    function btns(list) {
      S.ctl.innerHTML = '';
      list.forEach(function (b) {
        var x = document.createElement('button'); x.type = 'button'; x.className = 'nyg__btn' + (b.cls ? ' nyg__btn--' + b.cls : ''); x.innerHTML = b.label;
        if (b.disabled) x.disabled = true;
        if (b.hold) { x.addEventListener('pointerdown', function (e) { e.preventDefault(); b.hold(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { x.addEventListener(ev, function () { b.hold(false); }); }); }
        else x.addEventListener('click', function () { b.fn(); });
        S.ctl.appendChild(x);
      });
    }
    function idle() {
      S.res.hidden = true; ctx.save(); G.idle(ctx, G.W, G.H, S.lv); ctx.restore();
      ctx.fillStyle = 'rgba(30,14,18,.45)'; ctx.fillRect(0, G.H / 2 - 30, G.W, 60);
      txt(ctx, '▶ 시작하기를 누르세요', G.W / 2, G.H / 2, 22, '#fff', 'center', DARK);
      btns([{ label: '▶ 시작하기', fn: start }]);
    }
    function start() {
      audio(); S.res.hidden = true; S.playing = true; lvBtns();
      S.game = G.make(api(S));
      S.last = 0; cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(loop);
    }
    function loop(t) {
      if (cur !== S || !S.playing) return;
      var dt = S.last ? Math.min(0.05, (t - S.last) / 1000) : 0.016; S.last = t;
      ctx.save(); S.game.frame(dt); ctx.restore();
      if (S.playing) S.raf = requestAnimationFrame(loop);
    }
    S.finish = function (score, title, sub) {
      if (!S.playing) return;
      S.playing = false; cancelAnimationFrame(S.raf); lvBtns();
      var k = bestKey(), b = +lsGet(k) || 0, nb = false;
      if (G.total) { b += score; lsSet(k, b); }
      else if (score > b) { nb = b > 0 || score > 0; b = score; lsSet(k, b); }
      showBest();
      S.res.innerHTML = '<div class="a">' + LVN[S.lv] + '</div><div class="b">' + title + '</div><div class="c">' + G.scoreLabel(score) + '</div>' +
        (sub ? '<div class="d">' + sub + '</div>' : '') + (nb ? '<span class="e">🏆 새 최고 기록!</span>' : '') +
        '<div class="d">' + (G.total ? G.bestLabel(b) : '최고 기록 ' + G.bestLabel(b)) + '</div>';
      S.res.hidden = false;
      btns([{ label: '↻ 다시 하기', fn: start }, { label: '🏠 마을로', cls: 'sub', fn: function () { close(); } }]);
    };
    S.btns = btns;
    // 누르기 (캔버스 좌표로)
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * G.W, y: (e.clientY - r.top) / r.height * G.H }; }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); audio();
      if (!S.playing) { if (S.res.hidden) start(); return; }
      var p = pt(e); if (S.game.down) S.game.down(p.x, p.y, e);
    });
    cv.addEventListener('pointermove', function (e) { if (S.playing && S.game.move) { var p = pt(e); S.game.move(p.x, p.y, e); } });
    S.key = function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (S.playing && S.game.key && S.game.key(e, true)) { e.preventDefault(); return; }
      if (!S.playing && (e.key === ' ' || e.key === 'Enter') && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); start(); }
    };
    S.keyUp = function (e) { if (S.playing && S.game.key) S.game.key(e, false); };
    S.vis = function () { if (document.hidden && S.playing && S.game.quit) S.game.quit(); };
    window.addEventListener('keydown', S.key, true); window.addEventListener('keyup', S.keyUp, true);
    document.addEventListener('visibilitychange', S.vis);
    lvBtns(); showBest(); idle();
    setTimeout(function () { var b = S.ctl.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } }, 30);
    return true;
  }
  function api(S) {
    return { ctx: S.ctx, W: S.G.W, H: S.G.H, lv: S.lv, sfx: SFX, btns: S.btns, end: S.finish, live: function () { return cur === S && S.playing; } };
  }
  function close(quiet) {
    var S = cur; if (!S) return; cur = null;
    S.playing = false; cancelAnimationFrame(S.raf);
    if (S.game && S.game.stop) S.game.stop();
    window.removeEventListener('keydown', S.key, true); window.removeEventListener('keyup', S.keyUp, true);
    document.removeEventListener('visibilitychange', S.vis);
    if (S.el.parentNode) S.el.parentNode.removeChild(S.el);
    if (S.onClose) S.onClose(quiet);
  }

  /* ═════════ 🍡 떡메치기 ═════════ */
  function tteokScene(c, W, H, s) {
    s = s || {};
    sky(c, W, H, '#FBE3B8', '#F6C98A'); wall(c, W, 150);
    box(c, 0, 184, W, H - 184, '#C9A06A'); for (var y = 196; y < H; y += 22) box(c, 0, y, W, 2, '#B88C58');
    // 떡판
    box(c, 150, 278, 180, 26, '#8A5A3A'); box(c, 150, 278, 180, 6, '#A87048'); box(c, 160, 304, 16, 30, '#6E4630'); box(c, 304, 304, 16, 30, '#6E4630');
    // 떡 반죽 (찧을수록 매끈하고 크게)
    var k = clamp(s.dough || 0, 0, 1), dw = 70 + k * 40, dh = 22 + k * 8, bump = (1 - k) * 6;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(240, 276 - dh / 2, dw / 2, dh / 2 + (s.squash || 0), 0, 0, Math.PI * 2); c.fill();
    for (var i = 0; i < 5; i++) circ(c, 212 + i * 14, 270 - dh / 2 - bump * ((i % 2) ? 1 : 0.4), 6 + k * 2, '#FFFFFF');
    if (k > 0.5) { box(c, 222, 262 - dh / 2, 8, 4, '#F4E9DA'); }
    // 나 (왼쪽 · 떡메)
    kid(c, 110, 330, { coat: RED });
    var a = s.swing != null ? s.swing : -1.1; // -1.1 = 들어 올림, 0.35 = 내려침
    c.save(); c.translate(120, 282); c.rotate(a);
    box(c, -3, -4, 82, 7, '#8A5A3A'); box(c, 70, -16, 30, 30, '#A87048'); box(c, 70, -16, 30, 5, '#C48A5A');
    c.restore();
    // 짝꿍 (오른쪽 · 손으로 떡 뒤집기)
    kid(c, 370, 330, { coat: '#3F6FC0', skirt: '#E5484D', hair: '#3A2A22', sleeve: '#F7C948' });
    var h = s.hand || 0; box(c, 352 - h * 92, 262 + h * 8, 18, 12, '#F6D6B4');
    if (h > 0.3) emoji(c, '✋', 352 - h * 92, 250, 20);
  }
  GAMES.tteok = {
    title: '🍡 떡메치기', W: 480, H: 360,
    how: '🔨 빨간 떡메가 동그라미에 닿을 때 <b>쿵!</b> (화면 · 쿵 버튼 · 스페이스) — 딱 맞을수록 점수가 커요.<br>✋ 하얀 손이 오면 <b>누르지 마세요!</b> 짝꿍이 떡을 뒤집는 중이라 손을 치면 하트가 줄어요.',
    bestLabel: function (b) { return b.toLocaleString() + '점'; }, scoreLabel: function (s) { return s.toLocaleString() + '점'; },
    idle: function (c, W, H) { tteokScene(c, W, H, { dough: 0.2 }); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H;
      var P = { easy: { n: 28, b0: 80, b1: 108, sp: 190, w: [0.075, 0.13, 0.17], hand: 0.14, half: 0 }, normal: { n: 40, b0: 90, b1: 132, sp: 240, w: [0.06, 0.11, 0.15], hand: 0.22, half: 0.12 }, hard: { n: 52, b0: 100, b1: 156, sp: 300, w: [0.045, 0.09, 0.13], hand: 0.28, half: 0.26 } }[A.lv];
      var notes = [], t = 0;
      for (var i = 0; i < P.n; i++) {
        var beat = 60 / (P.b0 + (P.b1 - P.b0) * i / P.n), prev = notes[notes.length - 1];
        var type = i < 5 || (prev && prev.type === 'hand') ? 'hit' : (Math.random() < P.hand ? 'hand' : 'hit');
        notes.push({ t: t, type: type });
        if (type === 'hit' && i > 8 && Math.random() < P.half) notes.push({ t: t + beat / 2, type: 'hit' });
        t += beat;
      }
      var hits = notes.filter(function (n) { return n.type === 'hit'; }).length;
      var ax = audio(), clock = function () { return ax ? ax.currentTime : performance.now() / 1000; };
      var t0 = clock() + 1.8, score = 0, combo = 0, maxCombo = 0, lives = 3, cnt = { p: 0, g: 0, o: 0, m: 0 }, pops = [], swing = -1.1, swingT = 0, handT = 0, squash = 0, done = false, sched = 0;
      var TX = 78, LY = 90;
      function tap() {
        if (done) return;
        var st = clock() - t0, best = null, bd = 9;
        notes.forEach(function (n) { if (n.done) return; var d = Math.abs(n.t - st); if (d < bd) { bd = d; best = n; } });
        swingT = 0.16; A.sfx.thud(); squash = 4;
        if (!best || bd > P.w[2] || (best.type === 'hand' && bd > P.w[1])) { pops.push({ s: '헛방', c: '#F3E4C4', t: 0.6 }); return; }
        if (best.type === 'hand') {
          best.done = 'bad'; lives--; combo = 0; A.sfx.boo(); pops.push({ s: '앗! 손!', c: '#FF8A80', t: 0.9 }); handT = 0.5;
          if (lives <= 0) finish(); return;
        }
        var pts, lab, col;
        if (bd <= P.w[0]) { pts = 100; lab = '딱 좋아!'; col = GOLD; cnt.p++; } else if (bd <= P.w[1]) { pts = 60; lab = '좋아'; col = '#9FE0A8'; cnt.g++; } else { pts = 20; lab = '아슬'; col = '#F3E4C4'; cnt.o++; }
        best.done = 'hit'; combo++; maxCombo = Math.max(maxCombo, combo);
        score += Math.round(pts * (1 + Math.min(combo, 40) / 40));
        pops.push({ s: lab + (combo >= 5 ? ' · ' + combo + '콤보' : ''), c: col, t: 0.6 });
      }
      function finish() {
        if (done) return; done = true;
        var acc = (cnt.p + cnt.g * 0.6 + cnt.o * 0.2) / Math.max(1, hits), title;
        if (lives <= 0) title = '짝꿍 손이 아파요 😵';
        else if (acc >= 0.85) title = '쫀득쫀득 인절미 완성! 🍡'; else if (acc >= 0.65) title = '맛있는 가래떡 완성!'; else if (acc >= 0.4) title = '조금 덜 찧은 떡…'; else title = '아직 쌀알이에요 😅';
        if (lives > 0 && acc >= 0.65) A.sfx.win(); else A.sfx.lose();
        setTimeout(function () { A.end(score, title, '딱 좋아 ' + cnt.p + ' · 좋아 ' + cnt.g + ' · 놓침 ' + cnt.m + ' · 최고 ' + maxCombo + '콤보'); }, 350);
      }
      A.btns([{ label: '🔨 쿵!', fn: tap }]);
      return {
        down: function () { tap(); },
        key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter' || e.key === 'j' || e.key === 'f')) { if (!e.repeat) tap(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(score, '여기까지 찧었어요', '멈춰서 여기까지 기록했어요'); } },
        stop: function () { done = true; },
        frame: function (dt) {
          var st = clock() - t0;
          // 길잡이 장단 (직접 만든 북소리 · 박수)
          while (sched < notes.length && notes[sched].t + t0 < clock() + 0.2) { var n0 = notes[sched]; if (n0.t >= 0) { if (n0.type === 'hit') A.sfx.dung(n0.t + t0); else A.sfx.clap(n0.t + t0); } sched++; }
          notes.forEach(function (n) {
            if (n.done) return;
            if (n.type === 'hit' && st - n.t > P.w[2]) { n.done = 'miss'; combo = 0; cnt.m++; pops.push({ s: '놓침', c: '#BFA', t: 0.5 }); }
            if (n.type === 'hand' && st - n.t > P.w[1]) { n.done = 'safe'; score += 20; handT = 0.45; pops.push({ s: '잘 참았어요', c: '#BEE3FF', t: 0.6 }); }
          });
          if (!done && st > notes[notes.length - 1].t + 0.6) finish();
          swingT = Math.max(0, swingT - dt); handT = Math.max(0, handT - dt); squash = Math.max(0, squash - dt * 30);
          swing = swingT > 0 ? 0.35 : swing + (-1.1 - swing) * Math.min(1, dt * 12);
          var made = notes.filter(function (n) { return n.done === 'hit'; }).length;
          tteokScene(c, W, H, { dough: made / Math.max(1, hits), swing: swing, hand: handT > 0 ? Math.sin(handT / 0.45 * Math.PI) : 0, squash: squash });
          // 길 (나무 판)
          box(c, 0, LY - 34, W, 68, '#5A3A2E'); box(c, 0, LY - 34, W, 4, '#7A5040'); box(c, 0, LY + 30, W, 4, '#3A241C');
          ring(c, TX, LY, 27, GOLD, 4); ring(c, TX, LY, 20, 'rgba(255,244,220,.5)', 2);
          for (var k = notes.length - 1; k >= 0; k--) {
            var n = notes[k]; if (n.done && n.done !== 'miss') continue;
            var x = TX + (n.t - st) * P.sp; if (x > W + 30 || x < -30) continue;
            if (n.type === 'hit') { circ(c, x, LY, 22, n.done === 'miss' ? '#7A5A52' : RED); ring(c, x, LY, 22, '#FFF4DC', 3); emoji(c, '🔨', x, LY + 1, 22); }
            else { circ(c, x, LY, 22, '#FFF4DC'); ring(c, x, LY, 22, '#3F6FC0', 3); emoji(c, '✋', x, LY + 1, 22); }
          }
          if (st < 0) txt(c, st < -0.9 ? '준비…' : '찧어요!', W / 2, LY, 30, '#fff', 'center', DARK);
          // 판정 글
          pops = pops.filter(function (p) { p.t -= dt; return p.t > 0; });
          if (pops.length) { var p = pops[pops.length - 1]; txt(c, p.s, TX + 70, LY - 50 + p.t * 10, 20, p.c, 'left', DARK); }
          // 위 상태
          box(c, 0, 0, W, 22, 'rgba(30,14,18,.55)');
          txt(c, score.toLocaleString() + '점', 8, 12, 15, '#fff', 'left');
          if (combo >= 2) txt(c, combo + ' 콤보', W / 2, 12, 15, GOLD, 'center');
          for (var h = 0; h < 3; h++) heart(c, W - 78 + h * 24, 5, 2, h < lives ? '#FF5A5A' : 'rgba(255,255,255,.25)');
          var pr = clamp(st / (notes[notes.length - 1].t + 0.5), 0, 1); box(c, 0, 22, W * pr, 3, GOLD);
        }
      };
    }
  };

  /* ═════════ 🎲 윷놀이 (나 vs 컴퓨터 양) ═════════ */
  var YN = { '-1': '빽도', 1: '도', 2: '개', 3: '걸', 4: '윷', 5: '모' };
  var BX = 30, BY = 58, BS = 288;
  function node(n) {
    var S = BS, s5 = S / 5;
    if (n <= 5) return { x: BX + S, y: BY + S - n * s5 };
    if (n <= 10) return { x: BX + S - (n - 5) * s5, y: BY };
    if (n <= 15) return { x: BX, y: BY + (n - 10) * s5 };
    if (n <= 19) return { x: BX + (n - 15) * s5, y: BY + S };
    var A = { 20: 1, 21: 2, 22: 3, 23: 4, 24: 5 }, B = { 25: 1, 26: 2, 27: 4, 28: 5 };
    if (A[n]) return { x: BX + S - A[n] / 6 * S, y: BY + A[n] / 6 * S };
    return { x: BX + B[n] / 6 * S, y: BY + B[n] / 6 * S };
  }
  function step1(cur, first, lane) {
    if (cur === 5 && first) return 20;
    if (cur === 10 && first) return 25;
    if (cur === 22) return (first || lane === 'B') ? 27 : 23;
    if (cur >= 0 && cur <= 18) return cur + 1;
    if (cur === 19) return 0;
    return { 20: 21, 21: 22, 23: 24, 24: 15, 25: 26, 26: 22, 27: 28, 28: 0 }[cur];
  }
  var BACK = { 20: 5, 21: 20, 22: 21, 23: 22, 24: 23, 25: 10, 26: 25, 27: 22, 28: 27, 0: 19 };
  function backOf(n) { return BACK[n] != null ? BACK[n] : n - 1; }
  function route(pos, v, last) {
    if (v < 0) { if (pos === -1) return null; return [last != null && last !== pos ? last : backOf(pos)]; }
    if (pos === 0) return ['G'];
    var cur = pos === -1 ? 0 : pos, path = [], lane = (pos === 5 || pos === 20 || pos === 21) ? 'A' : (pos === 10 || pos === 25 || pos === 26) ? 'B' : null;
    for (var i = 0; i < v; i++) { var nx = step1(cur, i === 0, lane); if (nx === 0) { path.push('G'); break; } path.push(nx); cur = nx; }
    return path;
  }
  var DIST = (function () { var d = {}; for (var n = 0; n <= 28; n++) { var c = n, k = 0; if (n === 0) { d[0] = 1; continue; } while (c !== 0 && k < 40) { c = step1(c, true, null); k++; } d[n] = k; } d[-1] = 21; d.G = 0; return d; })();
  function yutBoard(c) {
    box(c, BX - 18, BY - 18, BS + 36, BS + 36, '#B8433A'); box(c, BX - 12, BY - 12, BS + 24, BS + 24, '#E9C98F');
    c.strokeStyle = '#8A5A3A'; c.lineWidth = 3; c.strokeRect(BX, BY, BS, BS);
    c.beginPath(); c.moveTo(BX + BS, BY); c.lineTo(BX, BY + BS); c.moveTo(BX, BY); c.lineTo(BX + BS, BY + BS); c.stroke();
    for (var n = 0; n <= 28; n++) {
      var p = node(n), big = n % 5 === 0 || n === 22;
      circ(c, p.x, p.y, big ? 13 : 9, '#FFF4DC'); ring(c, p.x, p.y, big ? 13 : 9, '#8A5A3A', 2.5); if (big) ring(c, p.x, p.y, 8, '#C8473B', 2);
    }
    txt(c, '출발 · 골인', BX + BS + 2, BY + BS + 26, 11, '#5A3E3F', 'right');
  }
  function piece(c, x, y, who, n, glow) {
    if (glow) { circ(c, x, y, 18, 'rgba(247,201,72,' + (0.45 + glow * 0.4) + ')'); }
    if (who === 0) { circ(c, x, y, 12, RED); ring(c, x, y, 12, '#5A1A14', 2.5); box(c, x - 4, y - 7, 3, 3, '#FFB4A8'); }
    else { circ(c, x, y, 12, '#FFFFFF'); ring(c, x, y, 12, DARK, 2.5); box(c, x - 5, y - 2, 3, 3, DARK); box(c, x + 2, y - 2, 3, 3, DARK); box(c, x - 9, y - 9, 4, 4, '#F6D6B4'); box(c, x + 5, y - 9, 4, 4, '#F6D6B4'); }
    if (n > 1) { circ(c, x + 11, y - 11, 8, GOLD); txt(c, '' + n, x + 11, y - 11, 11, DARK); }
  }
  function sticks(c, x, y, faces, spin) {
    for (var i = 0; i < 4; i++) {
      var sx = x + i * 26, a = spin ? Math.sin(spin * 9 + i * 1.7) * 0.6 : 0, flat = faces ? faces[i] : true;
      c.save(); c.translate(sx + 9, y + 40); c.rotate(a);
      box(c, -9, -40, 18, 80, flat ? '#F6E9CE' : '#8A5A3A'); box(c, -9, -40, 18, 4, flat ? '#FFFFFF' : '#A87048');
      if (flat) { c.strokeStyle = '#2A1C1E'; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -24); c.lineTo(5, -14); c.moveTo(5, -24); c.lineTo(-5, -14); c.moveTo(-5, 14); c.lineTo(5, 24); c.moveTo(5, 14); c.lineTo(-5, 24); c.stroke(); if (i === 0) box(c, -3, -4, 6, 8, RED); }
      c.restore();
    }
  }
  GAMES.yut = {
    title: '🎲 윷놀이', W: 480, H: 410,
    how: '<b>윷 던지기</b>(버튼 · 스페이스) → 나온 칸만큼 <b>반짝이는 내 말</b>(🔴)을 눌러 움직여요. 모서리에서 출발하면 지름길! 윷 · 모가 나오거나 상대 말을 잡으면 한 번 더, 내 말끼리 만나면 업고 가요. 말을 모두 먼저 골인시키면 이겨요. (상대: 컴퓨터 양 🐑 · 앞쪽 막대의 빨간 표시가 혼자 뒤집히면 빽도)',
    total: true, bestLabel: function (b) { return '양을 이긴 판 ' + b; }, scoreLabel: function (s) { return s ? '승리 🏆' : '패배'; },
    idle: function (c, W, H) { sky(c, W, H, '#FBE3B8', '#F3D29A'); yutBoard(c); sticks(c, 352, 170, [true, false, true, false]); piece(c, node(0).x, node(0).y, 0, 1); piece(c, node(7).x, node(7).y, 1, 2); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, N = { easy: 2, normal: 3, hard: 4 }[A.lv];
      var pl = [0, 1].map(function () { var a = []; for (var i = 0; i < N; i++) a.push({ pos: -1, last: null }); return a; });
      var turn = 0, phase = 'throw', results = [], sel = 0, bonus = 0, faces = [true, true, true, true], spin = 0, anim = null, msg = '내 차례 · 윷을 던지세요', big = null, done = false, wait = 0, tm = 0;
      function at(p, n) { return pl[p].filter(function (q) { return q.pos === n; }); }
      function units(p, v) {
        var out = [], seen = {};
        pl[p].forEach(function (q) { if (q.pos === 'G' || q.pos === -1 || seen[q.pos]) return; seen[q.pos] = 1; var r = route(q.pos, v, q.last); if (r) out.push({ pos: q.pos, path: r, n: at(p, q.pos).length }); });
        if (v > 0 && pl[p].some(function (q) { return q.pos === -1; })) out.push({ pos: -1, path: route(-1, v), n: 1 });
        return out;
      }
      function prune() { results = results.filter(function (v) { return units(turn, v).length > 0; }); if (sel >= results.length) sel = 0; }
      function ctl() {
        if (done) return;
        if (turn !== 0) { A.btns([{ label: '🐑 양 차례…', disabled: true, fn: function () { } }]); return; }
        if (phase === 'throw') { A.btns([{ label: '🎲 윷 던지기', fn: doThrow }]); return; }
        if (phase === 'move') { A.btns(results.map(function (v, i) { return { label: YN[v] + (v > 0 ? ' ' + v + '칸' : ' 1칸 뒤로'), cls: i === sel ? 'on' : 'sub', fn: function () { sel = i; ctl(); } }; })); return; }
        A.btns([{ label: '…', disabled: true, fn: function () { } }]);
      }
      function doThrow() {
        if (phase !== 'throw' || anim || done) return;
        var f = [0, 1, 2, 3].map(function () { return Math.random() < 0.6; }), k = f.filter(Boolean).length, v;
        if (k === 0) v = 5; else if (k === 4) v = 4; else if (k === 1) v = f[0] ? -1 : 1; else v = k;
        phase = 'rolling'; spin = 0.85; A.sfx.whoosh(); ctl();
        anim = { kind: 'roll', f: f, v: v };
      }
      function afterRoll(v) {
        A.sfx.clack(); results.push(v); big = { s: YN[v] + '!', t: 1.1 };
        if (v >= 4) { msg = (turn ? '양' : '나') + ' · ' + YN[v] + '! 한 번 더 던져요'; phase = 'throw'; if (turn) wait = 0.9; ctl(); return; }
        goMove();
      }
      function goMove() {
        prune();
        if (!results.length) { if (bonus > 0) { bonus--; phase = 'throw'; msg = (turn ? '양' : '나') + ' · 잡았으니 한 번 더!'; if (turn) wait = 0.9; ctl(); return; } msg = (turn ? '양' : '나') + ' · 움직일 말이 없어요'; nextTurn(1.0); return; }
        phase = 'move'; msg = turn ? '양이 생각하는 중…' : '반짝이는 내 말을 눌러요'; if (turn) wait = 0.8; ctl();
      }
      function nextTurn(d) { phase = 'wait'; results = []; bonus = 0; anim = { kind: 'pause', t: d || 0.6 }; ctl(); }
      function startTurn() { turn = 1 - turn; phase = 'throw'; msg = turn ? '양 차례 🐑' : '내 차례 · 윷을 던지세요'; if (turn) wait = 0.9; ctl(); }
      function doMove(u, ri) {
        var v = results[ri], movers = u.pos === -1 ? [pl[turn].filter(function (q) { return q.pos === -1; })[0]] : at(turn, u.pos);
        results.splice(ri, 1); sel = 0; phase = 'anim'; ctl();
        anim = { kind: 'move', movers: movers, from: u.pos, path: u.path.slice(), i: 0, t: 0, v: v };
      }
      function land(a) {
        var dest = a.path[a.path.length - 1], p = turn, o = 1 - p;
        a.movers.forEach(function (q, k) { q.last = dest === 'G' ? null : (a.v < 0 ? null : (a.path.length > 1 ? a.path[a.path.length - 2] : (a.from === -1 ? 0 : a.from))); q.pos = dest; });
        if (dest === 'G') { A.sfx.ding(); big = { s: '골인! ' + (p ? '🐑' : '🎉'), t: 1.1 }; }
        else {
          var caught = at(o, dest);
          if (caught.length) { caught.forEach(function (q) { q.pos = -1; q.last = null; }); bonus++; A.sfx.ding(); big = { s: (p ? '양이 잡았어요 😱' : '잡았다! 🎉'), t: 1.2 }; }
          else if (a.movers.length > 1 || at(p, dest).length > a.movers.length) big = { s: '업었다!', t: 0.8 };
        }
        if (pl[p].every(function (q) { return q.pos === 'G'; })) {
          done = true; msg = p ? '양이 이겼어요' : '내가 이겼어요!'; if (p) A.sfx.lose(); else A.sfx.win();
          setTimeout(function () { A.end(p ? 0 : 1, p ? '양이 먼저 골인했어요 🐑' : '내가 이겼어요! 🎉', '말 ' + N + '개 · ' + (p ? '다시 도전해 봐요' : '새해 복 많이 받으세요!')); }, 700);
          return;
        }
        goMove();
      }
      function aiMove() {
        var bestS = -1e9, best = null;
        results.forEach(function (v, ri) {
          units(1, v).forEach(function (u) {
            var d = u.path[u.path.length - 1], s = 0;
            if (d === 'G') s += 70 + u.n * 25;
            else {
              s += at(0, d).length * 110; if (pl[1].some(function (q) { return q.pos === d; }) && d !== u.pos) s += 14;
              s += (DIST[u.pos] - DIST[d]) * 3; if (d === 5 || d === 10 || d === 22) s += 12;
              if (A.lv === 'hard') { var risk = 0; for (var vv = 1; vv <= 5; vv++) units(0, vv).forEach(function (uu) { if (uu.path[uu.path.length - 1] === d) risk++; }); s -= Math.min(risk, 3) * 12 * u.n; }
            }
            s += A.lv === 'easy' ? rnd(0, 70) : A.lv === 'normal' ? rnd(0, 18) : 0;
            if (s > bestS) { bestS = s; best = [u, ri]; }
          });
        });
        if (best) doMove(best[0], best[1]); else goMove();
      }
      function waitPos(p, i) { return { x: 352 + i * 30, y: p ? 140 : 84 }; }
      function hitUnit(x, y) {
        var v = results[sel]; if (v == null) return null;
        var us = units(0, v), hit = null;
        us.forEach(function (u) {
          var p = u.pos === -1 ? null : node(u.pos), d = u.path[u.path.length - 1], dp = d === 'G' ? { x: BX + BS + 30, y: BY + BS + 6 } : node(d);
          if (p && Math.hypot(x - p.x, y - p.y) < 22) hit = u;
          if (u.pos === -1) { var wi = pl[0].filter(function (q) { return q.pos === -1; }).length; for (var i = 0; i < wi; i++) { var w = waitPos(0, i); if (Math.hypot(x - w.x, y - w.y) < 18) hit = u; } }
          if (!hit && Math.hypot(x - dp.x, y - dp.y) < 16) hit = u;
        });
        return hit;
      }
      ctl();
      return {
        down: function (x, y) {
          if (turn !== 0 || done) return;
          if (phase === 'throw') { doThrow(); return; }
          if (phase !== 'move') return;
          var u = hitUnit(x, y); if (u) doMove(u, sel);
        },
        key: function (e, dn) {
          if (!dn) return false;
          if ((e.key === ' ' || e.key === 'Enter') && turn === 0 && phase === 'throw') { if (!e.repeat) doThrow(); return true; }
          if (turn === 0 && phase === 'move' && /^[1-9]$/.test(e.key)) { var us = units(0, results[sel]), k = +e.key - 1; if (us[k]) doMove(us[k], sel); return true; }
          return false;
        },
        quit: function () { },
        stop: function () { done = true; },
        frame: function (dt) {
          tm += dt;
          if (anim) {
            if (anim.kind === 'roll') { spin -= dt; if (spin <= 0) { spin = 0; faces = anim.f; var v0 = anim.v; anim = null; afterRoll(v0); } }
            else if (anim.kind === 'pause') { anim.t -= dt; if (anim.t <= 0) { anim = null; startTurn(); } }
            else if (anim.kind === 'move') { anim.t += dt; if (anim.t >= 0.2) { anim.t = 0; anim.i++; A.sfx.step(); if (anim.i >= anim.path.length) { var a0 = anim; anim = null; land(a0); } } }
          } else if (turn === 1 && !done && wait > 0) {
            wait -= dt;
            if (wait <= 0) { if (phase === 'throw') doThrow(); else if (phase === 'move') aiMove(); }
          }
          // 그리기
          sky(c, W, H, '#FBE3B8', '#F3D29A'); yutBoard(c);
          box(c, 0, 0, W, 34, 'rgba(62,44,46,.88)'); txt(c, msg, W / 2, 17, 15, turn ? '#FFF4DC' : GOLD);
          // 오른쪽 판: 기다리는 말 · 골인
          [0, 1].forEach(function (p) {
            var y0 = p ? 112 : 56; txt(c, p ? '🐑 양' : '🔴 나', 340, y0, 13, DARK, 'left');
            var g = pl[p].filter(function (q) { return q.pos === 'G'; }).length; txt(c, '골인 ' + g + '/' + N, 474, y0, 12, '#8A5A3A', 'right');
            var mv = anim && anim.kind === 'move' && anim.from === -1 && turn === p ? 1 : 0, w = pl[p].filter(function (q) { return q.pos === -1; }).length - mv;
            var gl = !p && turn === 0 && phase === 'move' && results[sel] > 0 ? 0.5 + 0.5 * Math.sin(tm * 6) : 0;
            for (var i = 0; i < w; i++) { var wp = waitPos(p, i); piece(c, wp.x, wp.y, p, 1, gl); }
          });
          box(c, 340, 164, 136, 112, 'rgba(138,90,58,.18)');
          sticks(c, 348, 180, spin > 0 ? null : faces, spin);
          var rs = results.map(function (v) { return YN[v]; }).join(' · ');
          if (rs) txt(c, '나온 것: ' + rs, 408, 292, 13, DARK);
          // 말 (판 위)
          var drawn = {};
          [0, 1].forEach(function (p) {
            pl[p].forEach(function (q) {
              if (q.pos === -1 || q.pos === 'G') return;
              if (anim && anim.kind === 'move' && anim.movers.indexOf(q) >= 0 && turn === p) return;
              var k = p + ':' + q.pos; if (drawn[k]) return; drawn[k] = 1;
              var nd = node(q.pos), gl = 0;
              if (p === 0 && turn === 0 && phase === 'move' && results[sel] != null && units(0, results[sel]).some(function (u) { return u.pos === q.pos; })) gl = 0.5 + 0.5 * Math.sin(tm * 6);
              piece(c, nd.x, nd.y, p, at(p, q.pos).length, gl);
            });
          });
          // 갈 곳 미리 보기
          if (turn === 0 && phase === 'move' && results[sel] != null) {
            units(0, results[sel]).forEach(function (u) {
              var d = u.path[u.path.length - 1], dp = d === 'G' ? { x: BX + BS + 30, y: BY + BS + 6 } : node(d);
              c.setLineDash([4, 4]); ring(c, dp.x, dp.y, 15, '#C8473B', 2.5); c.setLineDash([]);
              if (d === 'G') txt(c, '골인', dp.x, dp.y, 11, RED);
            });
          }
          // 움직이는 말
          if (anim && anim.kind === 'move') {
            var prev = anim.i === 0 ? (anim.from === -1 ? waitPos(turn, 0) : node(anim.from)) : (anim.path[anim.i - 1] === 'G' ? { x: BX + BS + 30, y: BY + BS + 6 } : node(anim.path[anim.i - 1]));
            var nx = anim.path[anim.i], np = nx === 'G' ? { x: BX + BS + 30, y: BY + BS + 6 } : node(nx), f = anim.t / 0.2;
            piece(c, prev.x + (np.x - prev.x) * f, prev.y + (np.y - prev.y) * f - Math.sin(f * Math.PI) * 14, turn, anim.movers.length, 0);
          }
          if (big) { big.t -= dt; if (big.t <= 0) big = null; else txt(c, big.s, BX + BS / 2, BY + BS / 2, 34, turn ? '#FFFFFF' : GOLD, 'center', DARK); }
          if (turn === 0 && phase === 'move') txt(c, '숫자키 1~9로도 고를 수 있어요', 408, 392, 10, '#8A6A5A');
        }
      };
    }
  };

  /* ═════════ 🏺 투호 ═════════ */
  function tuhoScene(c, W, H, s) {
    sky(c, W, H, '#CFE6F5', '#F6E7C8'); wall(c, W, 214);
    box(c, 0, 248, W, H - 248, '#C9A06A'); for (var y = 260; y < H; y += 22) box(c, 0, y, W, 2, '#B88C58');
    var px = s.potX, top = 262;
    box(c, px - 26, top + 10, 52, 58, '#3F6FC0'); box(c, px - 20, top, 40, 14, '#2F5DA8'); box(c, px - (s.mouth / 2 + 4), top - 6, s.mouth + 8, 8, GOLD);
    box(c, px - 18, top + 26, 36, 6, '#FFFFFF'); box(c, px - 10, top + 40, 20, 14, '#E5484D');
    (s.stuck || []).forEach(function (a) { c.save(); c.translate(px + a, top - 2); c.rotate(a * 0.04); box(c, -1, -40, 3, 40, '#8A5A3A'); box(c, -4, -46, 9, 8, RED); c.restore(); });
    kid(c, 40, 318, { coat: '#3FA66B', skirt: '#8E5CC8' });
    if (s.wind) { // 바람 깃발 (바람 쪽으로 펄럭)
      var wx = 420, dir = s.wind > 0 ? 1 : -1, len = 16 + Math.min(1, Math.abs(s.wind) / 120) * 30, fl = Math.sin((s.t || 0) * 9) * 2;
      box(c, wx, 36, 3, 56, '#5A3E3F');
      for (var i = 0; i < 4; i++) box(c, dir > 0 ? wx + 3 + i * len / 4 : wx - (i + 1) * len / 4, 38 + (i % 2 ? fl : 0), len / 4 + 1, 14, i % 2 ? '#FFF4DC' : '#E5484D');
      txt(c, '바람 ' + (dir > 0 ? '→' : '←') + ' ' + Math.max(1, Math.round(Math.abs(s.wind) / 30)), wx + 2, 104, 12, '#3E2C2E');
    }
  }
  GAMES.tuho = {
    title: '🏺 투호', W: 480, H: 360,
    how: '화살을 <b>두 번</b> 눌러 던져요 — ① 각도 바늘이 좋은 곳에 올 때 꾹 ② 힘 막대가 알맞을 때 꾹 (화면 · 던지기 버튼 · 스페이스). 바람도 봐요! 화살 10개 중 항아리에 들어간 만큼 점수, 연속으로 넣으면 보너스.',
    bestLabel: function (b) { return b + '점'; }, scoreLabel: function (s) { return s + '점'; },
    idle: function (c, W, H, lv) { tuhoScene(c, W, H, { potX: 40 + { easy: 250, normal: 290, hard: 320 }[lv], mouth: 30, stuck: [-6, 5] }); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H;
      var P = { easy: { d: 250, m: 44, w: 0, ap: 2.2, pp: 2.6, guide: 1 }, normal: { d: 290, m: 36, w: 60, ap: 1.8, pp: 2.0, guide: 0.45 }, hard: { d: 320, m: 28, w: 120, ap: 1.4, pp: 1.6, guide: 0 } }[A.lv];
      var potX = 40 + P.d, top = 262, RX = 56, RY = 268, G = 620;
      var left = 10, score = 0, streak = 0, hitsN = 0, phase = 'aim', t = 0, ang = 0, pow = 0, arrow = null, wind = 0, stuck = [], pop = null, done = false, nextT = 0;
      function newWind() { wind = P.w ? Math.round(rnd(-P.w, P.w)) : 0; }
      newWind();
      function press() {
        if (done) return;
        if (phase === 'aim') { phase = 'power'; t = 0; A.sfx.tink(); }
        else if (phase === 'power') {
          var v = 250 + pow * 380; arrow = { x: RX, y: RY, vx: Math.cos(ang) * v, vy: -Math.sin(ang) * v }; phase = 'fly'; left--; A.sfx.whoosh();
        }
      }
      function resolve(hit, rim) {
        if (hit) { streak++; hitsN++; var add = 10 + (streak >= 3 ? 5 : 0); score += add; stuck.push(rnd(-P.m / 2 + 4, P.m / 2 - 4)); A.sfx.ding(); pop = { s: '쏙! +' + add + (streak >= 3 ? ' (연속!)' : ''), c: GOLD, t: 1 }; }
        else { streak = 0; if (rim) { A.sfx.tink(); pop = { s: '땡! 아깝다', c: '#FFF4DC', t: 1 }; } else { A.sfx.boo(); pop = { s: '휙… 빗나감', c: '#FFF4DC', t: 1 }; } }
        arrow = null; phase = 'next'; nextT = 0.9;
      }
      function finish() {
        done = true; var title = hitsN >= 8 ? '투호 명인! 🏹' : hitsN >= 5 ? '솜씨 좋아요!' : hitsN >= 2 ? '조금만 더!' : '항아리가 멀어요 😅';
        if (hitsN >= 5) A.sfx.win();
        A.end(score, title, '10개 중 ' + hitsN + '개 쏙');
      }
      A.btns([{ label: '🏹 꾹! (각도 → 힘)', fn: press }]);
      return {
        down: function () { press(); },
        key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) press(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(score, '여기까지 던졌어요', '멈춰서 여기까지 기록했어요'); } },
        stop: function () { done = true; },
        frame: function (dt) {
          t += dt;
          if (phase === 'aim') ang = (15 + 60 * (0.5 - 0.5 * Math.cos(t / P.ap * Math.PI * 2))) * Math.PI / 180;
          if (phase === 'power') pow = 0.5 - 0.5 * Math.cos(t / P.pp * Math.PI * 2);
          if (phase === 'fly' && arrow) {
            var steps = 4, h = dt / steps;
            for (var i = 0; i < steps && arrow; i++) {
              var py = arrow.y; arrow.vx += wind * h; arrow.vy += G * h; arrow.x += arrow.vx * h; arrow.y += arrow.vy * h;
              if (py < top - 4 && arrow.y >= top - 4 && arrow.vy > 0) {
                var dx = Math.abs(arrow.x - potX);
                if (dx <= P.m / 2) resolve(true); else if (dx <= P.m / 2 + 8) resolve(false, true);
              }
              if (arrow && (arrow.y > 330 || arrow.x > W + 40 || arrow.x < -40)) resolve(false, false);
            }
          }
          if (phase === 'next') { nextT -= dt; if (nextT <= 0) { if (left <= 0) { phase = 'end'; finish(); } else { phase = 'aim'; t = 0; newWind(); } } }
          tuhoScene(c, W, H, { potX: potX, mouth: P.m, stuck: stuck, wind: wind, t: t });
          if (phase === 'aim' || phase === 'power') {
            c.save(); c.translate(RX, RY); c.rotate(-ang); box(c, 0, -2, 70, 4, phase === 'aim' ? RED : '#8A5A3A'); box(c, 66, -6, 10, 12, phase === 'aim' ? RED : '#8A5A3A'); c.restore();
            c.setLineDash([3, 5]); c.strokeStyle = 'rgba(62,44,46,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(RX, RY, 80, -75 * Math.PI / 180, -15 * Math.PI / 180); c.stroke(); c.setLineDash([]);
            txt(c, phase === 'aim' ? '① 각도를 정해요 — 꾹!' : '② 힘을 정해요 — 꾹!', W / 2, 60, 18, '#FFFFFF', 'center', DARK);
          }
          if (phase === 'power' && P.guide) { // 날아갈 길 미리 보기 (쉬움 = 끝까지 · 보통 = 앞부분만)
            var gv = 250 + pow * 380, gx = RX, gy = RY, gvx = Math.cos(ang) * gv, gvy = -Math.sin(ang) * gv, gh = 1 / 60, ln = P.guide * 90;
            for (var gi = 0; gi < ln && gy < 300; gi++) { gvx += wind * gh; gvy += G * gh; gx += gvx * gh; gy += gvy * gh; if (gi % 3 === 0) box(c, gx - 2, gy - 2, 4, 4, 'rgba(200,71,59,' + (0.85 - gi / ln * 0.6) + ')'); }
          }
          if (phase === 'power' || phase === 'aim') {
            box(c, 18, 120, 18, 110, DARK); var ph = phase === 'power' ? pow : 0; box(c, 21, 227 - ph * 104, 12, ph * 104, ph > 0.8 ? RED : GOLD);
            txt(c, '힘', 27, 110, 12, DARK);
          }
          if (arrow) { var a2 = Math.atan2(arrow.vy, arrow.vx); c.save(); c.translate(arrow.x, arrow.y); c.rotate(a2); box(c, -36, -1.5, 36, 3, '#8A5A3A'); box(c, -4, -4, 8, 8, '#5A3E3F'); box(c, -42, -5, 9, 10, RED); c.restore(); }
          if (pop) { pop.t -= dt; if (pop.t <= 0) pop = null; else txt(c, pop.s, potX - 60, 200, 22, pop.c, 'center', DARK); }
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, score + '점', 8, 12, 15, '#fff', 'left');
          txt(c, '남은 화살 ' + left, W - 8, 12, 14, GOLD, 'right'); if (streak >= 2) txt(c, streak + '연속!', W / 2, 12, 14, GOLD);
        }
      };
    }
  };

  /* ═════════ 🪶 제기차기 ═════════ */
  function jegi(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(1.6, 1.6);
    box(c, -7, -2, 14, 6, '#C9A24A'); box(c, -2, -1, 4, 4, '#6E5420');
    var cols = ['#E5484D', '#F7C948', '#3FA66B', '#4F86D9', '#FFFFFF'];
    for (var i = 0; i < 5; i++) box(c, -6 + i * 3, -16 - (i % 2) * 4, 2, 14 + (i % 2) * 4, cols[i]);
    c.restore();
  }
  GAMES.jegi = {
    title: '🪶 제기차기', W: 480, H: 360,
    how: '발을 제기 아래로 옮기고(화면을 끌거나 누르기 · ← → 키) 제기가 발 가까이 내려올 때 <b>뻥!</b> (화면 누르기 · 차기 버튼 · 스페이스). 땅에 떨어지면 끝 — 몇 번 찰 수 있을까요? 찰수록 조금씩 빨라져요.',
    bestLabel: function (b) { return b + '번'; }, scoreLabel: function (s) { return s + '번 찼어요'; },
    idle: function (c, W, H) { sky(c, W, H, '#FFE9C2', '#F6D59C'); wall(c, W, 170); box(c, 0, 204, W, H - 204, '#D9B47E'); kid(c, 240, 334, {}); jegi(c, 250, 160, 0.2); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H;
      var P = { easy: { g: 430, gi: 7, zone: 50, sp: 640, vx: 70 }, normal: { g: 520, gi: 11, zone: 38, sp: 540, vx: 110 }, hard: { g: 600, gi: 16, zone: 28, sp: 480, vx: 150 } }[A.lv];
      var FY = 324, footX = 240, target = 240, jg = { x: 240, y: 40, vx: 0, vy: 0, a: 0 }, kicks = 0, kickT = 0, queued = 0, pop = null, done = false, keys = {}, ready = 1.2, fall = 0;
      function g() { return P.g + Math.min(kicks, 40) * P.gi; }
      function tryKick() {
        var dx = jg.x - footX;
        if (jg.y > FY - 78 && jg.y < FY + 8 && Math.abs(dx) < P.zone && jg.vy > -60) {
          var gg = g(), hgt = rnd(190, 240); jg.vy = -Math.sqrt(2 * gg * hgt); jg.vx = clamp(dx * 2.5 + rnd(-P.vx / 2, P.vx / 2), -P.vx, P.vx); jg.y = Math.min(jg.y, FY - 40);
          kicks++; A.sfx.kick(); queued = 0;
          if (kicks % 10 === 0) { pop = { s: kicks + '번 돌파! 🎉', t: 1.2 }; A.sfx.ding(); }
          return true;
        }
        return false;
      }
      function kick() { if (done) return; kickT = 0.18; if (!tryKick()) { queued = 0.14; } }
      function finish() { done = true; var title = kicks >= 30 ? '제기왕 👑' : kicks >= 15 ? '동네 제기 고수!' : kicks >= 5 ? '좋아요!' : '다시 도전!'; if (kicks >= 15) A.sfx.win(); else A.sfx.lose(); setTimeout(function () { A.end(kicks, title, '툭… 제기가 떨어졌어요'); }, 500); }
      A.btns([{ label: '◀', cls: 'sub', hold: function (on) { keys.ArrowLeft = on; } }, { label: '🦶 뻥!', fn: kick }, { label: '▶', cls: 'sub', hold: function (on) { keys.ArrowRight = on; } }]);
      return {
        down: function (x) { target = clamp(x, 30, W - 30); kick(); },
        move: function (x, y, e) { if (e.pointerType === 'mouse' || e.buttons) target = clamp(x, 30, W - 30); },
        key: function (e, dn) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') { keys[e.key] = dn; return true; }
          if (dn && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter')) { if (!e.repeat) kick(); return true; }
          return false;
        },
        quit: function () { if (!done) { done = true; A.end(kicks, '여기까지 찼어요', '멈춰서 여기까지 기록했어요'); } },
        stop: function () { done = true; },
        frame: function (dt) {
          if (keys.ArrowLeft || keys.a) target = clamp(footX - 60, 30, W - 30);
          if (keys.ArrowRight || keys.d) target = clamp(footX + 60, 30, W - 30);
          var d = target - footX; footX += clamp(d, -P.sp * dt, P.sp * dt);
          if (ready > 0) { ready -= dt; }
          else if (!done) {
            jg.vy += g() * dt; jg.x += jg.vx * dt; jg.y += jg.vy * dt; jg.a += jg.vx * dt * 0.01;
            if (jg.x < 16) { jg.x = 16; jg.vx = Math.abs(jg.vx) * 0.6; } if (jg.x > W - 16) { jg.x = W - 16; jg.vx = -Math.abs(jg.vx) * 0.6; }
            if (jg.y < 30 && jg.vy < 0) jg.vy *= 0.5;
            if (queued > 0) { queued -= dt; if (tryKick()) queued = 0; }
            if (jg.y >= 336) { jg.y = 336; fall = 1; A.sfx.boo(); finish(); }
          }
          kickT = Math.max(0, kickT - dt);
          sky(c, W, H, '#FFE9C2', '#F6D59C'); wall(c, W, 170); box(c, 0, 204, W, H - 204, '#D9B47E'); for (var y = 216; y < H; y += 22) box(c, 0, y, W, 2, '#C9A06A');
          // 그림자 · 차는 자리 표시
          c.fillStyle = 'rgba(62,44,46,.22)'; c.beginPath(); c.ellipse(jg.x, 338, 12, 4, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = 'rgba(247,201,72,.28)'; c.fillRect(footX - P.zone, FY - 78, P.zone * 2, 88);
          kid(c, footX - 14, 334, { coat: '#E5484D', skirt: '#3F6FC0' });
          // 차는 발
          var lift = kickT > 0 ? Math.sin(kickT / 0.18 * Math.PI) : 0;
          box(c, footX - 6, FY - 2 - lift * 24, 18, 8, '#FFFFFF'); box(c, footX - 6, FY + 6 - lift * 24, 18, 3, '#3E2C2E'); box(c, footX - 6, FY - 8 - lift * 24, 6, 8, '#3F6FC0');
          jegi(c, jg.x, jg.y, jg.a);
          if (ready > 0) txt(c, '제기가 내려와요!', W / 2, 120, 22, '#fff', 'center', DARK);
          box(c, 8, 8, 104, 40, 'rgba(30,14,18,.55)'); txt(c, kicks + '번', 60, 29, 26, '#FFFFFF', 'center');
          if (pop) { pop.t -= dt; if (pop.t <= 0) pop = null; else txt(c, pop.s, W / 2, 112, 22, GOLD, 'center', DARK); }
          if (fall) txt(c, '툭…', jg.x, 300, 20, '#fff', 'center', DARK);
        }
      };
    }
  };

  window.LeeshNYGames = { open: open, close: function () { close(); }, isOpen: function () { return !!cur; }, list: Object.keys(GAMES) };
})();
