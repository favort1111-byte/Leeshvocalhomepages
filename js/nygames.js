/* 설날 마을 놀이 (정미년 새해 3D 마을 안에서 직접 해 보는 설날 게임 · 원장님 2026-12-19 "떡방아찍기, 윷놀이 이런 거를 실제로 게임을 할 수 있게, 설날게임을 안에서 해 보는 거지")
   🍡 떡메치기 · 🎲 윷놀이 · 🏺 투호 · 🪶 제기차기 …, 동쪽 한옥 동네 🥁 장구 장단 · 🥟 만두 빚기. 마을의 놀이 자리에 가면 js/newyear3d.js가 LeeshNYGames.open(게임, 마을 칸, 닫을 때)을 부름.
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
    kung: function () { tone(98, 0.32, { to: 62, vol: 0.5 }); noise(0.05, { f: 420, vol: 0.2 }); },
    deok: function () { noise(0.05, { ft: 'bandpass', f: 1900, vol: 0.4 }); tone(420, 0.09, { type: 'triangle', to: 300, vol: 0.2 }); },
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
      '.nyg__cv{display:block;width:100%;height:auto;cursor:pointer;margin:0 auto}' +
      '.nyg__ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
      '.nyg__btn{flex:1 1 0;min-width:64px;min-height:56px;padding:0 10px;border:0;cursor:pointer;font:700 17px ' + FONT + ';background:' + RED + ';color:#fff;box-shadow:0 4px 0 #7E2A22;touch-action:manipulation}' +
      '.nyg__btn--sub{background:#F3E4C4;color:#5A3E3F;box-shadow:0 4px 0 #CDB487}' +
      '.nyg__btn--on{background:' + GOLD + ';color:' + DARK + ';box-shadow:0 4px 0 #B8902A}' +
      '@media (max-height:480px) and (orientation:landscape){.nyg__how{display:none}.nyg__lv{margin:4px 0 6px}.nyg__lv button{min-height:30px}.nyg__btn{min-height:44px}.nyg__x{height:36px}}' +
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
    // 화면 높이에 맞춰 판 크기 조절 (세로로 긴 게임도 버튼까지 한 화면에)
    S.fit = function () {
      var box2 = q('.nyg__box'), stage = q('.nyg__stage'); cv.style.width = '100%';
      var other = box2.scrollHeight - cv.offsetHeight, avail = (window.innerHeight || 700) - 20 - other, wmax = stage.clientWidth;
      var w2 = Math.max(200, Math.min(wmax, avail * G.W / G.H)); cv.style.width = w2 + 'px'; cv.style.margin = '0 auto';
    };
    window.addEventListener('resize', S.fit);
    lvBtns(); showBest(); idle(); S.fit();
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
    window.removeEventListener('resize', S.fit); window.removeEventListener('keydown', S.key, true); window.removeEventListener('keyup', S.keyUp, true);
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

  /* ═════════ 🎴 딱지치기 (원장님 2026-12-19 "한옥 동네에서도 게임") ═════════ */
  function ddakji(c, x, y, w, col, col2, flip) {
    var h = w * 0.32 * Math.abs(Math.cos(flip || 0)) + 3, up = Math.cos(flip || 0) >= 0;
    c.fillStyle = 'rgba(62,44,46,.25)'; c.fillRect(Math.round(x - w / 2 + 4), Math.round(y + 4), w, 6);
    box(c, x - w / 2, y - h, w, h, up ? col : col2); box(c, x - w / 2, y - h, w, 3, '#FFFFFF');
    if (up && h > 8) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x + w / 2, y); c.moveTo(x + w / 2, y - h); c.lineTo(x - w / 2, y); c.stroke(); }
  }
  GAMES.ddakji = {
    title: '🎴 딱지치기', W: 480, H: 360,
    how: '내 딱지로 상대 딱지를 쳐서 <b>뒤집으면</b> 내 것! ① 움직이는 과녁이 딱지 <b>가장자리</b>에 올 때 꾹 ② 힘 막대가 <b>노란 칸</b>일 때 꾹 (화면 · 버튼 · 스페이스). 다섯 판 중 더 많이 뒤집은 쪽이 이겨요.',
    bestLabel: function (b) { return b + '장'; }, scoreLabel: function (s) { return s + '장 땄어요'; },
    idle: function (c, W, H) { sky(c, W, H, '#FBE3B8', '#F3D29A'); wall(c, W, 120); box(c, 0, 154, W, H - 154, '#D8C3A0'); ddakji(c, 240, 250, 120, '#4F86D9', '#E5484D'); kid(c, 90, 320, {}); kid(c, 390, 320, { coat: '#3F6FC0', skirt: '#E5484D' }); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { sp: 1.3, zone: 0.3, ai: 0.3 }, normal: { sp: 1.8, zone: 0.22, ai: 0.42 }, hard: { sp: 2.4, zone: 0.15, ai: 0.55 } }[A.lv];
      var round = 1, me = 0, cpu = 0, phase = 'aim', t = 0, aim = 0, pow = 0, anim = 0, flip = 0, result = '', msg = '', turn = 'me', done = false, target = { col: '#E5484D', col2: '#3FA66B' };
      function press() {
        if (done || turn !== 'me') return;
        if (phase === 'aim') { phase = 'pow'; t = 0; A.sfx.tink(); }
        else if (phase === 'pow') {
          phase = 'hit'; anim = 0; A.sfx.thud();
          var edge = Math.min(Math.abs(aim - 0.75), Math.abs(aim + 0.75)), good = edge < P.zone && pow > 0.62 && pow < 0.9;
          var near = edge < P.zone * 1.8 && pow > 0.5 && pow < 0.96;
          result = good ? 'flip' : near && Math.random() < 0.35 ? 'flip' : 'no';
        }
      }
      A.btns([{ label: '🎴 꾹! (과녁 → 힘)', fn: press }]);
      function next() {
        if (turn === 'me') { turn = 'cpu'; phase = 'cpu'; anim = 0; flip = 0; result = Math.random() < P.ai ? 'flip' : 'no'; msg = '친구 차례…'; }
        else { round++; if (round > 5) { done = true; var w = me > cpu; if (w) A.sfx.win(); else A.sfx.lose(); setTimeout(function () { A.end(me, w ? '딱지왕! 🎴' : me === cpu ? '비겼어요!' : '친구가 이겼어요', '나 ' + me + ' : 친구 ' + cpu); }, 400); return; } turn = 'me'; phase = 'aim'; t = 0; flip = 0; msg = ''; }
      }
      return {
        down: function () { press(); }, key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) press(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(me, '여기까지 했어요', '멈춰서 여기까지 기록했어요'); } }, stop: function () { done = true; },
        frame: function (dt) {
          t += dt;
          if (phase === 'aim') aim = Math.sin(t * P.sp * 2) * 1.0;
          if (phase === 'pow') pow = 0.5 - 0.5 * Math.cos(t * P.sp * 2.6);
          sky(c, W, H, '#FBE3B8', '#F3D29A'); wall(c, W, 120); box(c, 0, 154, W, H - 154, '#D8C3A0');
          var tx = 240, ty = 250, tw = 120;
          if (phase === 'hit' || phase === 'cpu') {
            anim += dt; var k = Math.min(1, anim / 0.35);
            if (phase === 'hit' || phase === 'cpu') { ddakji(c, tx, ty - 150 * (1 - k), 90, phase === 'hit' ? '#4F86D9' : '#E5484D', phase === 'hit' ? '#4F86D9' : '#E5484D'); }
            if (k >= 1) { if (result === 'flip') flip = Math.min(Math.PI, flip + dt * 9); else flip = 0; }
            if (anim > 1.4) { if (result === 'flip') { if (turn === 'me') { me++; A.sfx.ding(); msg = '뒤집었다! +1'; } else { cpu++; A.sfx.boo(); msg = '앗, 친구가 내 딱지를 뒤집었어요'; } } else msg = turn === 'me' ? '꿈쩍도 안 해요…' : '친구 실패!'; result = ''; next(); }
          }
          var tc = turn === 'me' || phase === 'aim' ? target : { col: '#4F86D9', col2: '#F7C948' };
          ddakji(c, tx, ty, tw, tc.col, tc.col2, flip);
          kid(c, 90, 330, {}); kid(c, 390, 330, { coat: '#3F6FC0', skirt: '#E5484D' });
          if (phase === 'aim') { var mx = tx + aim * tw / 2 * 1.25; c.strokeStyle = RED; c.lineWidth = 3; ring(c, mx, ty - 18, 14, RED, 3); box(c, mx - 1, ty - 40, 2, 44, RED); [-0.75, 0.75].forEach(function (e) { box(c, tx + e * tw / 2 * 1.25 - P.zone * tw / 2 * 1.25, ty + 14, P.zone * tw * 1.25, 5, GOLD); }); txt(c, '① 가장자리(노란 줄)를 노려요 — 꾹!', W / 2, 60, 17, '#fff', 'center', DARK); }
          if (phase === 'pow') { box(c, 30, 170, 22, 150, DARK); box(c, 33, 170 + 150 * (1 - 0.9) + 3, 16, (0.9 - 0.62) * 150, 'rgba(247,201,72,.55)'); box(c, 33, 317 - pow * 144, 16, pow * 144, pow > 0.62 && pow < 0.9 ? GOLD : RED); txt(c, '② 힘 — 노란 칸에서 꾹!', W / 2, 60, 17, '#fff', 'center', DARK); }
          if (msg) txt(c, msg, W / 2, 110, 19, GOLD, 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, round + ' / 5 판', 8, 12, 14, '#fff', 'left'); txt(c, '나 ' + me + ' : ' + cpu + ' 친구', W - 8, 12, 14, GOLD, 'right');
        }
      };
    }
  };

  /* ═════════ 💪 줄다리기 ═════════ */
  GAMES.tug = {
    title: '💪 줄다리기', W: 480, H: 360,
    how: '버튼(또는 스페이스 · 화면)을 <b>빠르게 연타</b>해서 줄을 당겨요! 머리 위에 <b>"영차!"</b>가 뜰 때 누르면 두 배로 당겨져요. 가운데 깃발이 우리 쪽 선을 넘으면 이겨요.',
    bestLabel: function (b) { return b.toFixed(1) + '초'; }, scoreLabel: function (s) { return s ? s.toFixed(1) + '초 만에 이겼어요' : '졌어요'; },
    idle: function (c, W, H) { sky(c, W, H, '#CFE6F5', '#F6E7C8'); box(c, 0, 220, W, H - 220, '#E8DCC6'); box(c, 40, 232, 400, 4, '#8A5A3A'); for (var i = 0; i < 4; i++) { kid(c, 70 + i * 34, 300, {}); kid(c, 300 + i * 34, 300, { coat: '#3F6FC0' }); } },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { cpu: 4.2 }, normal: { cpu: 6 }, hard: { cpu: 7.6 } }[A.lv];
      var pos = 0, t = 0, pulse = 0, yeong = 0, yeongT = 2, done = false, taps = 0;
      function tap() { if (done || t < 1.2) return; taps++; var boost = yeong > 0 ? 2 : 1; pos -= 2.5 * boost; pulse = 0.12; A.sfx.kick(); }
      A.btns([{ label: '💪 영차! (연타)', fn: tap }]);
      return {
        down: function () { tap(); }, key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) tap(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(0, '여기까지 당겼어요', ''); } }, stop: function () { done = true; },
        frame: function (dt) {
          t += dt; pulse = Math.max(0, pulse - dt); yeong = Math.max(0, yeong - dt);
          if (t > 1.2 && !done) {
            pos += P.cpu * 1.25 * dt * (0.75 + 0.5 * Math.abs(Math.sin(t * 1.7)));
            yeongT -= dt; if (yeongT <= 0) { yeong = 0.7; yeongT = 2 + Math.random() * 2; A.sfx.tink(); }
            if (pos <= -100) { done = true; A.sfx.win(); A.end(+t.toFixed(1), '우리 팀 승리! 💪', taps + '번 당겼어요'); }
            else if (pos >= 100) { done = true; A.sfx.lose(); A.end(0, '상대 팀이 이겼어요', '다시 힘내 봐요!'); }
            else if (t > 31.2) { done = true; var w = pos < 0; if (w) A.sfx.win(); else A.sfx.lose(); A.end(w ? 30 : 0, w ? '시간 끝! 우리 팀이 조금 더 당겼어요' : '시간 끝! 상대 팀이 조금 더 당겼어요', ''); }
          }
          sky(c, W, H, '#CFE6F5', '#F6E7C8'); box(c, 0, 220, W, H - 220, '#E8DCC6');
          box(c, 140, 220, 4, 120, RED); box(c, 336, 220, 4, 120, '#3F6FC0'); txt(c, '우리 선', 142, 350, 11, RED); txt(c, '상대 선', 338, 350, 11, '#3F6FC0');
          var sh = pos * 0.96;
          box(c, 20 + sh, 262, 440, 5, '#8A5A3A'); box(c, 236 + sh, 248, 8, 32, RED); box(c, 238 + sh, 240, 14, 10, GOLD);
          for (var i = 0; i < 4; i++) { var lean = pulse > 0 ? 6 : 0; kid(c, 60 + i * 34 + sh - lean, 320, {}); kid(c, 310 + i * 34 + sh, 320, { coat: '#3F6FC0', skirt: '#E5484D' }); }
          if (yeong > 0) txt(c, '영차!', 110, 200, 30, GOLD, 'center', DARK);
          if (t < 1.2) txt(c, t < 0.6 ? '준비~' : '시작!', W / 2, 120, 32, '#fff', 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, Math.max(0, 31.2 - t).toFixed(0) + '초', 8, 12, 14, '#fff', 'left'); txt(c, '연타 ' + taps, W - 8, 12, 14, GOLD, 'right');
        }
      };
    }
  };

  /* ═════════ 🛷 눈썰매 ═════════ */
  GAMES.sled = {
    title: '🛷 눈썰매', W: 360, H: 480,
    how: '언덕을 신나게 내려가요! ◀ ▶ (방향키 · 화면 끌기)로 <b>눈사람 · 나무 · 돌</b>을 피하고 <b>👛 복주머니</b>를 모아요. 갈수록 빨라져요. 세 번 부딪히면 끝!',
    bestLabel: function (b) { return b + '점'; }, scoreLabel: function (s) { return s + '점'; },
    idle: function (c, W, H) { sky(c, W, H, '#FFFFFF', '#E8F0F6'); for (var i = 0; i < 6; i++) { var x = 40 + i * 55, y = 80 + (i % 2) * 120; c.fillStyle = '#2E5C3E'; c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 18, y + 8); c.lineTo(x - 18, y + 8); c.closePath(); c.fill(); } kid(c, W / 2, H - 82, {}); box(c, W / 2 - 18, H - 80, 36, 8, '#C8473B'); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { v: 150, acc: 4, n: 0.8 }, normal: { v: 190, acc: 6, n: 1.1 }, hard: { v: 230, acc: 8, n: 1.4 } }[A.lv];
      var x = W / 2, target = W / 2, keys = {}, objs = [], spawn = 0, dist = 0, bags = 0, lives = 3, inv = 0, done = false, t = 0, flakes = [];
      for (var f = 0; f < 30; f++) flakes.push([Math.random() * W, Math.random() * H]);
      A.btns([{ label: '◀', cls: 'sub', hold: function (on) { keys.l = on; } }, { label: '▶', cls: 'sub', hold: function (on) { keys.r = on; } }]);
      function finish() { done = true; var sc = Math.round(dist / 40) + bags * 20; A.sfx.lose(); A.end(sc, sc > 400 ? '썰매 달인! 🛷' : sc > 150 ? '신나게 내려왔어요!' : '꽈당! 다시 타 봐요', Math.round(dist / 40) + 'm · 복주머니 ' + bags + '개'); }
      return {
        down: function (px) { target = px; }, move: function (px, py, e) { if (e.pointerType === 'mouse' || e.buttons) target = px; },
        key: function (e, dn) { if (e.key === 'ArrowLeft' || e.key === 'a') { keys.l = dn; return true; } if (e.key === 'ArrowRight' || e.key === 'd') { keys.r = dn; return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(Math.round(dist / 40) + bags * 20, '여기까지 내려왔어요', ''); } }, stop: function () { done = true; },
        frame: function (dt) {
          t += dt; var v = P.v + t * P.acc * 10;
          if (keys.l) target = x - 120; if (keys.r) target = x + 120; target = clamp(target, 24, W - 24);
          x += clamp(target - x, -300 * dt, 300 * dt);
          if (!done) {
            dist += v * dt; spawn -= dt * P.n * (1 + t / 40);
            if (spawn <= 0) { spawn = 0.55 + Math.random() * 0.5; var kind = Math.random() < 0.28 ? 'bag' : ['tree', 'man', 'rock'][Math.floor(Math.random() * 3)]; objs.push({ x: 20 + Math.random() * (W - 40), y: -30, k: kind }); }
            objs.forEach(function (o) { o.y += v * dt; });
            objs = objs.filter(function (o) {
              if (o.y > H + 40) return false;
              if (Math.abs(o.y - (H - 90)) < 24 && Math.abs(o.x - x) < 26) {
                if (o.k === 'bag') { bags++; A.sfx.ding(); return false; }
                if (inv <= 0) { lives--; inv = 1.2; A.sfx.boo(); if (lives <= 0) finish(); }
              }
              return true;
            });
            inv = Math.max(0, inv - dt);
          }
          sky(c, W, H, '#FFFFFF', '#E8F0F6');
          c.fillStyle = 'rgba(160,190,210,.35)'; for (var i = 0; i < 8; i++) { var ly = (i * 70 + dist * 0.6) % (H + 70) - 35; c.fillRect(0, ly, W, 2); }
          objs.forEach(function (o) {
            if (o.k === 'tree') { c.fillStyle = '#2E5C3E'; c.beginPath(); c.moveTo(o.x, o.y - 26); c.lineTo(o.x + 18, o.y + 8); c.lineTo(o.x - 18, o.y + 8); c.closePath(); c.fill(); box(c, o.x - 12, o.y - 4, 24, 3, '#FFFFFF'); box(c, o.x - 3, o.y + 8, 6, 8, '#5A3A2E'); }
            else if (o.k === 'man') { circ(c, o.x, o.y + 4, 13, '#FFFFFF'); ring(c, o.x, o.y + 4, 13, '#B8C8D6', 2); circ(c, o.x, o.y - 14, 9, '#FFFFFF'); ring(c, o.x, o.y - 14, 9, '#B8C8D6', 2); box(c, o.x - 8, o.y - 25, 16, 5, '#22222E'); box(c, o.x - 1, o.y - 15, 6, 3, '#F28C28'); box(c, o.x - 9, o.y - 6, 18, 3, RED); }
            else if (o.k === 'rock') { box(c, o.x - 15, o.y - 8, 30, 16, '#8C8274'); box(c, o.x - 11, o.y - 12, 20, 6, '#A79C8E'); box(c, o.x - 13, o.y - 10, 24, 3, '#FFFFFF'); }
            else { box(c, o.x - 9, o.y - 6, 18, 16, RED); box(c, o.x - 7, o.y - 10, 14, 5, RED); box(c, o.x - 5, o.y - 7, 10, 3, GOLD); circ(c, o.x, o.y + 3, 3, GOLD); }
          });
          if (!(inv > 0 && Math.floor(t * 12) % 2)) { kid(c, x, H - 82, { coat: RED }); box(c, x - 18, H - 80, 36, 8, '#C8473B'); box(c, x - 20, H - 72, 40, 3, '#5A3E3F'); }
          c.fillStyle = '#FFFFFF'; flakes.forEach(function (fl) { fl[1] = (fl[1] + v * dt * 0.3) % H; c.fillRect(fl[0], fl[1], 3, 3); });
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, Math.round(dist / 40) + 'm · 👛' + bags, 8, 12, 14, '#fff', 'left');
          for (var h = 0; h < 3; h++) heart(c, W - 78 + h * 24, 5, 2, h < lives ? '#FF5A5A' : 'rgba(255,255,255,.25)');
        }
      };
    }
  };

  /* ═════════ 🪁 연날리기 ═════════ */
  GAMES.kite = {
    title: '🪁 연날리기', W: 480, H: 360,
    how: '버튼을 <b>누르고 있으면 줄을 당겨</b> 연이 올라가고, 떼면 내려와요. 바람이 세게 불 때 조심! 연을 <b>노란 하늘 띠</b> 안에 오래 두고 ✨ 바람 리본을 잡으면 점수가 쌓여요. (30초)',
    bestLabel: function (b) { return b + '점'; }, scoreLabel: function (s) { return s + '점'; },
    idle: function (c, W, H) { sky(c, W, H, '#8FB7E8', '#FBE3B8'); box(c, 0, 300, W, 60, '#F4EFE7'); kid(c, 80, 340, {}); box(c, 284, 90, 32, 34, '#FFF8EE'); box(c, 284, 90, 32, 8, RED); circ(c, 300, 108, 6, '#8FB7E8'); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { band: 70, gust: 0.6 }, normal: { band: 54, gust: 1 }, hard: { band: 40, gust: 1.4 } }[A.lv];
      var ky = 230, vy = 0, kx = 300, pull = false, t = 0, score = 0, gust = 0, gustT = 2, wind = 0, rib = null, done = false, bandY = 130, inT = 0;
      A.btns([{ label: '🪁 꾹 누르고 있기 (당기기)', hold: function (on) { pull = on; } }]);
      return {
        down: function () { pull = true; }, key: function (e, dn) { if (e.key === ' ' || e.key === 'ArrowUp') { pull = dn; return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(Math.round(score), '여기까지 날렸어요', ''); } }, stop: function () { done = true; },
        frame: function (dt) {
          t += dt; if (!done && t > 30) { done = true; var s = Math.round(score); if (s > 150) A.sfx.win(); A.end(s, s > 220 ? '연날리기 장인! 🪁' : s > 120 ? '하늘 높이 잘 날렸어요' : '바람이 셌나 봐요', '하늘 띠 안에 ' + inT.toFixed(1) + '초'); }
          gustT -= dt; if (gustT <= 0) { gust = (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 90) * P.gust; gustT = 1.5 + Math.random() * 2; }
          gust *= Math.pow(0.6, dt); bandY = 130 + Math.sin(t * 0.4) * 40;
          vy += ((pull ? -260 : 160) + gust) * dt; vy *= Math.pow(0.25, dt); ky = clamp(ky + vy * dt, 40, 290); kx = 300 + Math.sin(t * 0.9) * 50 + gust * 0.2;
          if (Math.abs(ky - bandY) < P.band / 2) { score += dt * 8; inT += dt; }
          if (!rib || rib.x < -20) rib = { x: W + 20, y: 60 + Math.random() * 180 }; rib.x -= 70 * dt;
          if (Math.hypot(rib.x - kx, rib.y - ky) < 26) { score += 15; A.sfx.ding(); rib = null; }
          sky(c, W, H, '#8FB7E8', '#FBE3B8');
          box(c, 0, bandY - P.band / 2, W, P.band, 'rgba(247,201,72,.28)'); box(c, 0, bandY - P.band / 2, W, 2, 'rgba(247,201,72,.8)'); box(c, 0, bandY + P.band / 2 - 2, W, 2, 'rgba(247,201,72,.8)');
          if (rib) emoji(c, '✨', rib.x, rib.y, 22);
          if (Math.abs(gust) > 50) txt(c, gust > 0 ? '바람이 아래로 ↓' : '바람이 위로 ↑', W / 2, 44, 15, '#fff', 'center', DARK);
          box(c, 0, 300, W, 60, '#F4EFE7'); kid(c, 80, 340, {});
          c.strokeStyle = 'rgba(62,44,46,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(92, 300); c.quadraticCurveTo((92 + kx) / 2, Math.max(ky, 300) - (pull ? 10 : -20), kx, ky + 14); c.stroke();
          c.save(); c.translate(kx, ky); c.rotate(Math.sin(t * 3) * 0.15 + gust * 0.002); box(c, -16, -20, 32, 34, '#FFF8EE'); box(c, -16, -20, 32, 8, RED); circ(c, 0, -2, 6, '#8FB7E8'); box(c, -16, -20, 2, 34, '#8A5A3A'); box(c, 14, -20, 2, 34, '#8A5A3A'); box(c, -2, 14, 3, 18, RED); box(c, 2, 26, 3, 14, '#3F6FC0'); c.restore();
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, Math.round(score) + '점', 8, 12, 14, '#fff', 'left'); txt(c, Math.max(0, 30 - t).toFixed(0) + '초', W - 8, 12, 14, GOLD, 'right');
        }
      };
    }
  };

  /* ═════════ 🌀 팽이치기 ═════════ */
  GAMES.paengi = {
    title: '🌀 팽이치기', W: 480, H: 360,
    how: '팽이가 쓰러지지 않게 채찍질! 팽이 둘레를 도는 <b>빨간 점</b>이 <b>노란 표시</b>에 올 때 꾹 누르면 힘이 쑥 붙어요 (화면 · 버튼 · 스페이스). 오래 돌릴수록 점수!',
    bestLabel: function (b) { return b.toFixed(1) + '초'; }, scoreLabel: function (s) { return s.toFixed(1) + '초 돌렸어요'; },
    idle: function (c, W, H) { sky(c, W, H, '#DDEBF5', '#C7DDEB'); box(c, 0, 200, W, H - 200, '#CFE6F2'); c.beginPath(); c.moveTo(206, 220); c.lineTo(274, 220); c.lineTo(240, 264); c.closePath(); c.fillStyle = '#C98A3E'; c.fill(); [RED, GOLD, '#3FA66B', '#4F86D9'].forEach(function (col, k) { box(c, 206 + k * 17, 212, 17, 9, col); }); kid(c, 50, 320, {}); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { dec: 0.07, zone: 0.55 }, normal: { dec: 0.1, zone: 0.42 }, hard: { dec: 0.13, zone: 0.32 } }[A.lv];
      var spin = 1, ang = 0, dot = 0, t = 0, done = false, whip = 0, msg = '', mT = 0, tx = 240;
      function hit() {
        if (done || whip > 0.05) return; whip = 0.35; A.sfx.whoosh();
        var d = Math.abs(((dot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI * 1.5);
        if (d < P.zone) { spin = Math.min(1, spin + 0.32); msg = '찰싹! 딱 좋아'; A.sfx.ding(); } else { spin = Math.max(0.02, spin - 0.06); msg = '빗맞아서 비틀!'; }
        mT = 0.8;
      }
      A.btns([{ label: '🌀 찰싹!', fn: hit }]);
      return {
        down: function () { hit(); }, key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) hit(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(+t.toFixed(1), '여기까지 돌렸어요', ''); } }, stop: function () { done = true; },
        frame: function (dt) {
          if (!done) { t += dt; spin -= dt * P.dec * (1 + t / 30); if (spin <= 0) { spin = 0; done = true; A.sfx.lose(); setTimeout(function () { A.end(+t.toFixed(1), t > 40 ? '팽이 장인! 🌀' : t > 20 ? '오래 돌렸어요!' : '팽이가 쓰러졌어요', ''); }, 500); } }
          ang += dt * (4 + spin * 26); dot += dt * (2.2 + (1 - spin) * 2.5); whip = Math.max(0, whip - dt); mT = Math.max(0, mT - dt);
          tx = 240 + Math.sin(t * 0.9) * 30 * (1.2 - spin);
          sky(c, W, H, '#DDEBF5', '#C7DDEB'); box(c, 0, 200, W, H - 200, '#CFE6F2'); for (var i = 0; i < 6; i++) box(c, i * 90 + 10, 230 + (i % 2) * 40, 50, 2, 'rgba(255,255,255,.7)');
          var cx = tx, cy = 250, R = 70;
          ring(c, cx, cy, R, 'rgba(62,44,46,.25)', 2);
          c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, R, Math.PI * 1.5 - P.zone, Math.PI * 1.5 + P.zone); c.stroke();
          circ(c, cx + Math.cos(dot) * R, cy + Math.sin(dot) * R, 9, RED);
          var tilt = (1 - spin) * 0.6 * Math.sin(t * 5);
          c.save(); c.translate(cx, cy); c.rotate(tilt);
          c.beginPath(); c.moveTo(-34, -10); c.lineTo(34, -10); c.lineTo(0, 34); c.closePath(); c.fillStyle = '#C98A3E'; c.fill();
          var cols = [RED, GOLD, '#3FA66B', '#4F86D9'];
          for (var k = 0; k < 4; k++) { box(c, -34 + ((k * 17 + ang * 20) % 68), -18, 17, 9, cols[k]); }
          box(c, -34, -20, 68, 3, '#FFF'); box(c, -2, 30, 4, 8, '#5A3E3F'); c.restore();
          if (whip > 0) { c.strokeStyle = '#8A5A3A'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 140); c.quadraticCurveTo(140, 120, cx - 30, cy - 10); c.stroke(); }
          kid(c, 50, 320, {});
          if (mT > 0) txt(c, msg, W / 2, 110, 20, GOLD, 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, t.toFixed(1) + '초', 8, 12, 14, '#fff', 'left');
          box(c, W - 130, 7, 120, 10, 'rgba(255,255,255,.25)'); box(c, W - 130, 7, 120 * spin, 10, spin > 0.4 ? '#9FE0A8' : '#FF8A80'); txt(c, '힘', W - 140, 12, 12, '#fff', 'right');
        }
      };
    }
  };

  /* ═════════ 🤸 널뛰기 ═════════ */
  GAMES.neol = {
    title: '🤸 널뛰기', W: 360, H: 480,
    how: '내가 <b>내려와 널에 닿는 순간</b> 꾹! (화면 · 버튼 · 스페이스) 타이밍이 맞을수록 친구가 높이 올라가고, 다음엔 나도 더 높이 올라가요. 담장 너머 구경까지 가 봐요! 세 번 놓치면 끝.',
    bestLabel: function (b) { return b.toFixed(1) + 'm'; }, scoreLabel: function (s) { return '최고 ' + s.toFixed(1) + 'm'; },
    idle: function (c, W, H) { sky(c, W, H, '#8FB7E8', '#FBE3B8'); box(c, 0, 400, W, 80, '#D8C3A0'); box(c, 60, 390, 240, 8, '#8A5A3A'); kid(c, 80, 390, {}); kid(c, 280, 300, { coat: '#3F6FC0' }); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { w: 0.16 }, normal: { w: 0.11 }, hard: { w: 0.075 } }[A.lv];
      var grace = 0, lastH = 1.2, h = 1.2, y = 0, vy = 0, who = 0, best = 0, miss = 0, done = false, landT = 0, pressed = false, msg = '', mT = 0, G = 9.8, cam = 0, inAir = true, wait = 0;
      // who = 0 → 내가 공중, 1 → 친구가 공중 (내가 밟을 차례 · 친구가 내려옴)
      vy = Math.sqrt(2 * G * h);
      function press() {
        if (done || pressed) return; pressed = true;
        if (grace > 0) { grace = 0; h = Math.min(30, lastH * 1.25 + 0.3); vy = Math.sqrt(2 * G * h); msg = '아슬아슬 좋아요!'; mT = 0.8; A.sfx.ding(); return; }
        var tl = timeToLand();
        if (tl >= 0 && tl < P.w) { h = Math.min(30, h * 1.32 + 0.4); msg = tl < P.w / 2 ? '딱 맞았어요!' : '좋아요!'; A.sfx.ding(); }
        else { miss++; h = Math.max(1, h * 0.6); msg = '앗, 타이밍!'; A.sfx.boo(); if (miss >= 3) { done = true; setTimeout(function () { A.end(+best.toFixed(1), best > 8 ? '담장 너머까지! 🤸' : best > 4 ? '높이 뛰었어요!' : '조금만 더!', '최고 ' + best.toFixed(1) + 'm'); }, 500); } }
        mT = 0.8;
      }
      function timeToLand() { if (vy > 0) return 99; var a = 0.5 * G, b = -vy; return y <= 0 ? 0 : (-b + Math.sqrt(b * b + 4 * a * y)) / (2 * a) / 1.6; }
      A.btns([{ label: '🤸 꾹! (닿는 순간)', fn: press }]);
      return {
        down: function () { press(); }, key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) press(); return true; } return false; },
        quit: function () { if (!done) { done = true; A.end(+best.toFixed(1), '여기까지 뛰었어요', ''); } }, stop: function () { done = true; },
        frame: function (dt) {
          mT = Math.max(0, mT - dt);
          if (!done) {
            vy -= G * dt * 1.6; y += vy * dt * 1.6;
            if (grace > 0) { grace -= dt; if (grace <= 0) { miss++; msg = '놓쳤어요!'; mT = 0.8; A.sfx.boo(); if (miss >= 3) { done = true; setTimeout(function () { A.end(+best.toFixed(1), best > 8 ? '담장 너머까지! 🤸' : best > 4 ? '높이 뛰었어요!' : '조금만 더!', '최고 ' + best.toFixed(1) + 'm'); }, 500); } } }
            if (y <= 0) { y = 0; lastH = h; if (!pressed) { grace = P.w * 0.7; h = Math.max(1, h * 0.6); }
              A.sfx.thud(); who = 1 - who; pressed = false; vy = Math.sqrt(2 * G * h); best = Math.max(best, h); }
          }
          var hy = y, tgt = Math.max(0, hy * 24 - 200); cam += (tgt - cam) * Math.min(1, dt * 4);
          sky(c, W, H, '#8FB7E8', '#FBE3B8');
          c.save(); c.translate(0, cam);
          for (var m = 2; m < 32; m += 2) { var my = 400 - m * 24; box(c, 0, my, 14, 1, 'rgba(255,255,255,.6)'); txt(c, m + 'm', 18, my, 10, '#fff', 'left'); }
          box(c, 0, 400 - 8 * 24, W, 4, 'rgba(232,215,181,.9)'); txt(c, '— 담장 높이 —', W - 70, 400 - 8 * 24 - 10, 11, '#fff', 'center', DARK);
          wall(c, W, 320); box(c, 0, 400, W, 200, '#D8C3A0');
          box(c, 170, 386, 20, 14, '#5A3E3F'); var tiltS = who ? -1 : 1; c.save(); c.translate(180, 386); c.rotate(0.08 * tiltS * (y > 0.2 ? 1 : 0)); box(c, -130, -6, 260, 8, '#8A5A3A'); c.restore();
          var airX = who ? 290 : 70, groundX = who ? 70 : 290;
          kid(c, groundX, 386, who ? {} : { coat: '#3F6FC0', skirt: '#E5484D' });
          kid(c, airX, 386 - y * 24, who ? { coat: '#3F6FC0', skirt: '#E5484D' } : {});
          if (who === 0) { txt(c, '나', airX, 330 - y * 24, 12, '#fff', 'center', DARK); } else txt(c, '나', groundX, 330, 12, '#fff', 'center', DARK);
          c.restore();
          if (mT > 0) txt(c, msg, W / 2, 90, 20, GOLD, 'center', DARK);
          if (who === 1 && !done) txt(c, '친구가 내려오면 꾹!', W / 2, 60, 14, '#fff', 'center', DARK); else if (!done) txt(c, '내가 내려와 닿으면 꾹!', W / 2, 60, 14, '#fff', 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, '지금 ' + h.toFixed(1) + 'm · 최고 ' + best.toFixed(1) + 'm', 8, 12, 13, '#fff', 'left');
          for (var k = 0; k < 3; k++) heart(c, W - 78 + k * 24, 5, 2, k < 3 - miss ? '#FF5A5A' : 'rgba(255,255,255,.25)');
        }
      };
    }
  };

  /* ═════════ 🥁 장구 장단 (동쪽 한옥 동네) ═════════ */
  // 장단: D 덩(양손) · K 쿵(왼손) · T 덕(오른손) · . 쉼
  var JD = { easy: { name: '세마치장단', p: 'D..D.TKT.', cell: 0.27, bars: 5, win: 0.2 }, normal: { name: '자진모리장단', p: 'D..D..D.TKT.', cell: 0.2, bars: 6, win: 0.15 }, hard: { name: '휘모리장단', p: 'D.TTKTK.', cell: 0.17, bars: 12, win: 0.11 } };
  var JN = { D: ['덩', '#8E5CC8'], K: ['쿵', '#C8473B'], T: ['덕', '#3F6FC0'] };
  function jangguPic(c, x, y, l, r) {
    c.fillStyle = 'rgba(62,44,46,.2)'; c.fillRect(x - 120, y + 52, 240, 8);
    c.fillStyle = '#B8332C'; c.beginPath(); c.moveTo(x - 96, y - 48); c.quadraticCurveTo(x, y + 2, x + 96, y - 48); c.lineTo(x + 96, y + 48); c.quadraticCurveTo(x, y - 2, x - 96, y + 48); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2; for (var i = -4; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 24, y + (i % 2 ? 1 : -1) * (10 + Math.abs(i + 0.5) * 7)); c.lineTo(x + (i + 1) * 24, y + (i % 2 ? -1 : 1) * (10 + Math.abs(i + 0.5) * 7)); c.stroke(); }
    box(c, x - 10, y - 10, 20, 20, GOLD);
    [[-1, l, '#C8473B'], [1, r, '#3F6FC0']].forEach(function (q) { c.save(); c.translate(x + q[0] * (104 + q[1] * 6), y); c.scale(0.34, 1); circ(c, 0, 0, 62, DARK); circ(c, 0, 0, 57, q[1] > 0 ? '#FFE7A8' : '#FFF8EE'); c.restore(); });
  }
  function jangguBg(c, W, H) { sky(c, W, H, '#FBE3B8', '#F3D29A'); wall(c, W, 120); box(c, 0, 154, W, H - 154, '#C98A5E'); box(c, 20, 196, W - 40, H - 206, '#E9C98F'); }
  GAMES.janggu = {
    title: '🥁 장구 장단 치기', W: 480, H: 360,
    how: '동그라미가 <b>둥근 테두리</b>에 딱 들어올 때 같은 글자를 쳐요. <b>쿵</b>은 왼쪽, <b>덕</b>은 오른쪽, <b>덩</b>은 양쪽을 한꺼번에! (키보드 ← 쿵 · ↑ 덩 · → 덕) 쉬움 세마치 · 보통 자진모리 · 어려움 휘모리.',
    bestLabel: function (b) { return b + '점'; }, scoreLabel: function (s) { return s + '점'; },
    idle: function (c, W, H, lv) { jangguBg(c, W, H); jangguPic(c, W / 2, 285, 0, 0); txt(c, JD[lv].name, W / 2, 80, 24, '#fff', 'center', DARK); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, J = JD[A.lv], HX = 96, LY = 84, SPD = 47 / J.cell, notes = [], t = -2.2, l = 0, r = 0, msg = '', mT = 0, mc = GOLD, combo = 0, top = 0, sum = 0, done = false, beat = -1;
      for (var b = 0; b < J.bars; b++) for (var i = 0; i < J.p.length; i++) if (J.p[i] !== '.') notes.push({ t: (b * J.p.length + i) * J.cell, k: J.p[i], s: null });
      var endT = notes[notes.length - 1].t + 1;
      function say(m, col) { msg = m; mc = col; mT = 0.6; }
      function hit(k) {
        if (done) return;
        if (k !== 'T') { l = 1; A.sfx.kung(); } if (k !== 'K') { r = 1; A.sfx.deok(); }
        var best = null; for (var i = 0; i < notes.length; i++) { var n = notes[i]; if (n.s === null && Math.abs(n.t - t) < J.win && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n; }
        if (!best) return; // 칠 때가 아닌데 치면 소리만
        if (best.k !== k) { best.s = 0; combo = 0; say('앗, ' + JN[best.k][0] + '!', '#FFB3A8'); return; }
        var good = Math.abs(best.t - t) < J.win * 0.5; best.s = good ? 1 : 0.6; sum += best.s; combo++; top = Math.max(top, combo); say(good ? '얼쑤! ' + (combo > 2 ? combo : '') : '좋다!', good ? GOLD : '#fff');
      }
      function fin(title) { if (done) return; done = true; var s = Math.round(sum / notes.length * 100); if (s >= 60) A.sfx.win(); else A.sfx.lose(); A.end(s, title || (s >= 90 ? '장단의 달인! 🥁' : s >= 60 ? '얼쑤, 신난다!' : '조금만 더!'), J.name + ' · 가장 길게 이어 친 것 ' + top + '번'); }
      A.btns([{ label: '쿵<br><small>왼쪽</small>', fn: function () { } }, { label: '덩<br><small>양쪽</small>', cls: 'on', fn: function () { } }, { label: '덕<br><small>오른쪽</small>', fn: function () { } }]);
      // 누르는 순간 바로 소리 나게 (손을 뗄 때까지 기다리지 않음)
      var bs = c.canvas.closest('.nyg').querySelectorAll('.nyg__ctl button'); ['K', 'D', 'T'].forEach(function (k, i) { bs[i].style.background = JN[k][1]; bs[i].style.color = '#fff'; bs[i].style.lineHeight = '1.1'; bs[i].addEventListener('pointerdown', function (e) { e.preventDefault(); hit(k); }); });
      var KEY = { ArrowLeft: 'K', ArrowUp: 'D', ArrowDown: 'D', ArrowRight: 'T', f: 'K', j: 'T', ' ': 'D' };
      return {
        down: function (x) { hit(x < W * 0.36 ? 'K' : x > W * 0.64 ? 'T' : 'D'); },
        key: function (e, dn) { var k = KEY[e.key]; if (!k) return false; if (dn && !e.repeat) hit(k); return true; },
        quit: function () { fin('여기까지 쳤어요'); }, stop: function () { done = true; },
        frame: function (dt) {
          t += dt; l = Math.max(0, l - dt * 6); r = Math.max(0, r - dt * 6); mT = Math.max(0, mT - dt);
          notes.forEach(function (n) { if (n.s === null && t - n.t > J.win) { n.s = 0; combo = 0; } });
          if (t < -0.1) { var bb = Math.floor((t + 2.2) / 0.55); if (bb !== beat && bb < 4) { beat = bb; A.sfx.tink(); } }
          jangguBg(c, W, H);
          box(c, 0, LY - 34, W, 68, 'rgba(62,44,46,.72)');
          for (var g = 0; g <= J.bars; g++) { var gx = HX + (g * J.p.length * J.cell - t) * SPD; if (gx > 0 && gx < W) box(c, gx - 30, LY - 34, 2, 68, 'rgba(255,255,255,.35)'); }
          ring(c, HX, LY, 27, '#fff', 4);
          notes.forEach(function (n) { if (n.s) return; var x = HX + (n.t - t) * SPD; if (x < -30 || x > W + 30) return; c.globalAlpha = n.s === 0 ? 0.3 : 1; circ(c, x, LY, n.k === 'D' ? 24 : 20, JN[n.k][1]); txt(c, JN[n.k][0], x, LY + 1, 18, '#fff'); c.globalAlpha = 1; });
          jangguPic(c, W / 2, 280, l, r); txt(c, '쿵', 70, 280, 20, '#C8473B'); txt(c, '덕', W - 70, 280, 20, '#3F6FC0');
          if (t < 0) txt(c, J.name, W / 2, 170, 26, '#fff', 'center', DARK); else if (mT > 0) txt(c, msg, W / 2, 175, 26, mc, 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, J.name, 8, 12, 14, '#fff', 'left'); txt(c, '이어 치기 ' + combo, W - 8, 12, 14, GOLD, 'right');
          if (t > endT) fin();
        }
      };
    }
  };

  /* ═════════ 🥟 만두 빚기 (동쪽 한옥 동네) ═════════ */
  function mandu(c, x, y, s, pl, burst) { // 반달 만두 (pl = 잡은 주름 수)
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(62,44,46,.18)'; c.fillRect(-60, 6, 120, 8);
    c.beginPath(); c.moveTo(-62, 6); c.quadraticCurveTo(0, -92, 62, 6); c.quadraticCurveTo(0, 26, -62, 6); c.fillStyle = '#FFF6E4'; c.fill(); c.strokeStyle = '#D9BE94'; c.lineWidth = 3; c.stroke();
    for (var i = 0; i < pl; i++) { var u = (i + 1) / 6, px = -62 + 124 * u, py = 6 - 98 * u * (1 - u) * 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (0.5 - u) * 16, py + 20); c.strokeStyle = '#C9A36B'; c.lineWidth = 4; c.stroke(); }
    if (burst) { circ(c, 8, -10, 13, '#7FA65A'); circ(c, 18, -4, 7, '#C8473B'); }
    c.restore();
  }
  function manduBg(c, W, H) { sky(c, W, H, '#FBE3B8', '#F3D29A'); wall(c, W, 70); box(c, 0, 104, W, H - 104, '#B98A5C'); box(c, 0, 104, W, 8, '#8A5A3A'); box(c, 120, 132, 240, 200, '#E9C98F'); box(c, 126, 138, 228, 188, '#F3DDB0'); }
  GAMES.mandu = {
    title: '🥟 만두 빚기', W: 480, H: 360,
    how: '① 만두 속이 <b>노란 칸</b>만큼 찼을 때 꾹 ② 손가락이 지나가며 <b>동그라미</b>에 올 때마다 꾹 눌러 주름을 잡아요(5번 중 4번 이상). 45초 동안 예쁜 만두를 몇 개 빚을까요? (화면 · 버튼 · 스페이스)',
    bestLabel: function (b) { return b + '개'; }, scoreLabel: function (s) { return '예쁜 만두 ' + s + '개'; },
    idle: function (c, W, H) { manduBg(c, W, H); mandu(c, 240, 260, 1.5, 5); kid(c, 60, 330, {}); kid(c, 420, 330, { coat: '#3F6FC0', skirt: '#E5484D' }); },
    make: function (A) {
      var c = A.ctx, W = A.W, H = A.H, P = { easy: { f: 0.75, w: 1.9, win: 0.075 }, normal: { f: 1.05, w: 1.45, win: 0.06 }, hard: { f: 1.45, w: 1.05, win: 0.052 } }[A.lv];
      var left = 45, ph = 'fill', t = 0, fill = 0, okFill = false, marks = [0, 0, 0, 0, 0], n = 0, made = 0, msg = '', mT = 0, done = false, show = 0, pretty = false;
      function press() {
        if (done) return;
        if (ph === 'fill' && t > 0.12) { okFill = fill > 0.58 && fill < 0.86; ph = 'fold'; t = 0; n = 0; marks = [0, 0, 0, 0, 0]; A.sfx.step(); msg = okFill ? '속이 딱 좋아요!' : fill >= 0.86 ? '속이 너무 많아요…' : '속이 조금 적어요…'; mT = 0.8; }
        else if (ph === 'fold') { var u = t / P.w, hit = -1; for (var i = 0; i < 5; i++) if (!marks[i] && Math.abs(u - (i + 1) / 6) < P.win) hit = i; if (hit >= 0) { marks[hit] = 1; n++; A.sfx.tink(); } else { n = Math.max(0, n - 0.5); A.sfx.whiff(); } }
      }
      function fin(title) { if (done) return; done = true; if (made > 2) A.sfx.win(); else A.sfx.ding(); A.end(made, title || (made >= 9 ? '만두 장인! 🥟' : made >= 5 ? '손이 참 야무져요!' : made ? '만두 빚기 성공!' : '다음엔 더 잘될 거예요'), '모두 모여 만둣국을 끓여 먹어요'); }
      A.btns([{ label: '🥟 꾹!', fn: function () { } }]);
      c.canvas.closest('.nyg').querySelector('.nyg__ctl button').addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
      return {
        down: function () { press(); }, key: function (e, dn) { if (dn && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) press(); return true; } return false; },
        quit: function () { fin('여기까지 빚었어요'); }, stop: function () { done = true; },
        frame: function (dt) {
          left -= dt; t += dt; mT = Math.max(0, mT - dt);
          if (ph === 'fill') fill = 0.5 - 0.5 * Math.cos(t * P.f * 2.6);
          if (ph === 'fold' && t > P.w) { ph = 'done'; t = 0; pretty = okFill && n >= 3.5; if (pretty) { made++; A.sfx.ding(); msg = '예쁜 만두 완성! +1'; } else { A.sfx.boo(); msg = okFill ? '주름이 벌어졌어요' : '앗, 옆구리가 터졌어요'; } mT = 0.8; }
          if (ph === 'done' && t > 0.75) { ph = 'fill'; t = 0; }
          manduBg(c, W, H);
          if (ph === 'fill') { circ(c, 240, 238, 76, '#D9BE94'); circ(c, 240, 235, 74, '#FFF6E4'); circ(c, 240, 235, 8 + fill * 50, '#7FA65A'); circ(c, 240 - fill * 14, 235 - fill * 12, 3 + fill * 6, '#C8473B'); circ(c, 240 + fill * 18, 235 + fill * 10, 3 + fill * 5, '#F7C948'); }
          else {
            var pl = 0; marks.forEach(function (m) { pl += m; });
            mandu(c, 240, 280, 1.5, ph === 'done' && !pretty ? 1 : pl, ph === 'done' && !pretty);
            if (ph === 'fold') {
              for (var i = 0; i < 5; i++) { var u2 = (i + 1) / 6, mx = 240 + 1.5 * (-62 + 124 * u2), my = 280 + 1.5 * (6 - 98 * u2 * (1 - u2) * 2); ring(c, mx, my, 12, marks[i] ? GOLD : RED, 4); if (marks[i]) circ(c, mx, my, 7, GOLD); }
              var u = Math.min(1, t / P.w); emoji(c, '👆', 240 + 1.5 * (-62 + 124 * u), 280 + 1.5 * (6 - 98 * u * (1 - u) * 2) + 22, 30);
            }
          }
          if (ph === 'fill') { box(c, 382, 140, 26, 180, DARK); box(c, 386, 144, 18, 172, '#5A4648'); box(c, 386, 144 + 172 * (1 - 0.86), 18, 172 * 0.28, 'rgba(247,201,72,.75)'); box(c, 386, 316 - fill * 172, 18, 5, '#fff'); txt(c, '① 속 넣기 — 노란 칸에서 꾹!', W / 2, 52, 18, '#fff', 'center', DARK); }
          if (ph === 'fold') txt(c, '② 동그라미마다 꾹! 주름 잡기', W / 2, 52, 18, '#fff', 'center', DARK);
          // 찜기에 쌓이는 만두
          box(c, 14, 150, 92, 170, '#A8703E'); box(c, 20, 156, 80, 158, '#D9A35A'); for (var k = 0; k < Math.min(made, 15); k++) mandu(c, 34 + (k % 3) * 26, 176 + Math.floor(k / 3) * 28, 0.19, 5);
          if (mT > 0) txt(c, msg, W / 2, 118, 20, GOLD, 'center', DARK);
          box(c, 0, 0, W, 24, 'rgba(30,14,18,.55)'); txt(c, Math.max(0, Math.ceil(left)) + '초', 8, 12, 14, '#fff', 'left'); txt(c, '예쁜 만두 ' + made + '개', W - 8, 12, 14, GOLD, 'right');
          if (left <= 0) fin();
        }
      };
    }
  };

  window.LeeshNYGames = { open: open, close: function () { close(); }, isOpen: function () { return !!cur; }, list: Object.keys(GAMES) };
})();
