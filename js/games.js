// 보컬 오락실 (games.html): small games that train the ear and the voice. This file has the shared parts
// (sound, microphone + pitch, records, the launcher) and the first four games; js/games2.js adds the rest
// (원장님 2026-10-28: docs/menu-ideas.md "미니게임 아이디어" 1~14 전부) through window.LeeshArcade.
//   fly    목소리로 날아라 — the pitch you sing moves the bird through gaps (touch to play without a mic)
//   pitch  음정 퀴즈 — which of two tones is higher; the gap shrinks as you get it right
//   rhythm 리듬 탭 — tap on the beat; timing graded against the audio clock
//   breath 숨 참기 챌린지 — hold one steady "아~" as long as you can
// The microphone is only read in this browser; nothing is recorded or sent. Best scores stay in localStorage.
(function () {
  var root = document.getElementById("arcade");
  if (!root) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  var NOTE = ["도", "도#", "레", "레#", "미", "파", "파#", "솔", "솔#", "라", "라#", "시"];
  var ctx = null;

  function $(sel, el) { return (el || root).querySelector(sel); }
  // 소리 장치(AudioContext). 휴대폰(특히 아이폰)은 다른 앱에 다녀오거나 · 공유 창을 열거나 · 마이크를 켜고 끌 때
  // 소리 장치를 "suspended"가 아니라 "interrupted"로 멈춰 둠 → 예전엔 "suspended"일 때만 깨워서, 게임은 가는데 소리가 안 났음
  // (원장님 2026-11-18 "계이름 맞히고 다음 게임으로 가면 소리가 바로 안 나서 나갔다 들어왔다를 여러 번").
  // 이제: 돌고 있지 않으면 늘 깨우고, 누를 때마다 다시 확인하고, 깨워도 안 깨어나면 새로 만듦.
  var wokeAt = 0, madeAt = 0, kickedAt = 0;
  function kick() {
    kickedAt = performance.now();
    try { var p = ctx.resume(); if (p && p.catch) p.catch(function () { /* 누른 뒤에 다시 */ }); } catch (e) { /* 닫힌 장치 */ }
  }
  function make() {
    var old = ctx;
    ctx = new AC();
    madeAt = performance.now();
    wokeAt = 0;
    ctx.onstatechange = function () {
      if (this === ctx && ctx.state !== "running" && ctx.state !== "closed" && !document.hidden && current && performance.now() - kickedAt > 300) kick();
    };
    if (mic && mic.stream) wire(); // 마이크를 쓰던 중이면 새 장치에 다시 이음
    if (old) { try { old.onstatechange = null; old.close(); } catch (e) { /* 이미 닫힘 */ } }
    return ctx;
  }
  function audio() {
    if (!ctx || ctx.state === "closed") make();
    if (ctx.state !== "running") kick();
    return ctx;
  }
  // 화면을 누를 때마다 (게임 카드 · 시작 · 다시 듣기 · 건반 …): 멈춰 있으면 깨움. 앞서 깨웠는데도(0.7초 넘게) 그대로면 새 장치로 바꿈
  function wake(e) {
    if (!ctx) return;
    if (ctx.state === "running") { wokeAt = 0; return; }
    var t = performance.now(), real = e && e.type !== "pointerdown";
    if (real && (ctx.state === "closed" || (wokeAt && t - wokeAt > 700 && t - madeAt > 3000))) { make(); if (ctx.state !== "running") kick(); return; }
    if (!wokeAt) wokeAt = t;
    kick();
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, wake, true); });
  function back() { if (ctx && !document.hidden && ctx.state !== "running" && ctx.state !== "closed") kick(); }
  document.addEventListener("visibilitychange", back);
  window.addEventListener("pageshow", back);
  window.addEventListener("focus", back);
  // 소리 장치가 돌 때까지 잠깐 기다림 (마이크를 켠 바로 뒤). 0.8초가 지나도 멈춰 있으면 새로 만들고 한 번 더 기다림
  function settle() {
    return new Promise(function (done) {
      var t0 = performance.now(), again = false;
      (function poll() {
        var a = audio(), t = performance.now() - t0;
        if (a.state === "running") return done(a);
        if (t > 800 && !again) { again = true; make(); kick(); }
        if (t > 1700) return done(ctx);
        setTimeout(poll, 50);
      })();
    });
  }
  // 난이도 쉬움 · 보통 · 어려움 (원장님 2026-12-04 "학생마다 실력 편차가 있어서 모든 게임을 3단계로"):
  // 게임마다 이 기기에 기억(leesh_lv_<게임>), 처음은 보통. 기록도 난이도마다 따로 (보통 = 예전 기록 그대로, 쉬움 · 어려움은 키 끝에 @easy · @hard)
  var LVS = ["easy", "normal", "hard"], LV_NAME = { easy: "쉬움", normal: "보통", hard: "어려움" };
  function level(g) {
    g = g || current;
    try { var v = localStorage.getItem("leesh_lv_" + g); return LVS.indexOf(v) >= 0 ? v : "normal"; } catch (e) { return "normal"; }
  }
  function setLevel(g, v) { try { localStorage.setItem("leesh_lv_" + g, v); } catch (e) { /* private mode */ } }
  function lv(o, g) { return o[level(g)]; } // lv({ easy: …, normal: …, hard: … })
  function lk(k) {
    var g = String(k).split("_")[0];
    if (g === "stairsdown") g = "stairs";
    if (g === "lanes") return k; // 4줄 리듬 게임은 기록 키에 난이도가 이미 들어 있음
    var v = level(g);
    return v === "normal" ? k : k + "@" + v;
  }
  function best(k) { try { return Number(localStorage.getItem("leesh_game_" + lk(k))) || 0; } catch (e) { return 0; } }
  function setBest(k, v) { try { localStorage.setItem("leesh_game_" + lk(k), String(v)); } catch (e) { /* private mode */ } }
  // 예전 계이름 🔥 어려움 기록(solfa_hard)을 새 "어려움" 기록으로 옮김 (한 번만)
  try { if (localStorage.getItem("leesh_game_solfa_hard") && !localStorage.getItem("leesh_game_solfa@hard")) localStorage.setItem("leesh_game_solfa@hard", localStorage.getItem("leesh_game_solfa_hard")); } catch (e) { /* private mode */ }
  function noteName(st) {
    var m = Math.round(st);
    return NOTE[((m % 12) + 12) % 12] + " (" + ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) + ")";
  }
  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }

  /* ---------------- microphone + pitch ---------------- */
  var mic = null, micGen = 0;
  function wire() {
    var an = ctx.createAnalyser();
    an.fftSize = 2048;
    ctx.createMediaStreamSource(mic.stream).connect(an);
    mic.an = an; mic.buf = new Float32Array(an.fftSize); mic.hist = [];
  }
  function openMic() {
    if (mic && mic.an) return Promise.resolve(mic);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("no mic"));
    audio();
    var gen = ++micGen;
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(function (stream) {
        // 허용 창이 떠 있는 동안 게임을 닫았으면 마이크를 바로 끔 (켜진 채로 남지 않게)
        if (gen !== micGen) { stream.getTracks().forEach(function (t) { t.stop(); }); return new Promise(function () {}); }
        mic = { stream: stream, an: null, buf: null, hist: [] };
        // 마이크가 켜지는 순간 휴대폰이 소리 장치를 잠깐 멈추기도 함 → 다시 돌 때까지 기다린 뒤 잇고, 첫 소리가 안 잘리게 조금 더
        return settle().then(function () {
          return new Promise(function (done) { setTimeout(done, 250); });
        }).then(function () {
          if (gen !== micGen || !mic) return new Promise(function () {});
          wire();
          return mic;
        });
      });
  }
  function closeMic() {
    micGen++;
    if (!mic) return;
    mic.stream.getTracks().forEach(function (t) { t.stop(); });
    mic = null;
  }
  // YIN-style pitch detection on one analyser frame. Returns { st: MIDI semitone or null, rms }.
  function detect(buf, sr) {
    var n = buf.length, i, rms = 0;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return { st: null, rms: rms };
    var W = 1024, maxLag = Math.min(Math.floor(sr / 70), n - W - 1), minLag = Math.floor(sr / 1100);
    var d = new Float32Array(maxLag + 2), run = 0, lag, j, x;
    for (lag = 1; lag <= maxLag + 1; lag++) {
      var s = 0;
      for (j = 0; j < W; j++) { x = buf[j] - buf[j + lag]; s += x * x; }
      run += s;
      d[lag] = run ? s * lag / run : 1;
    }
    for (lag = minLag; lag <= maxLag; lag++) {
      if (d[lag] < 0.15) {
        while (lag < maxLag && d[lag + 1] < d[lag]) lag++;
        var a0 = d[lag - 1], a1 = d[lag], a2 = d[lag + 1], den = a0 - 2 * a1 + a2;
        var t = lag + (den ? (a0 - a2) / (2 * den) : 0);
        return { st: 69 + 12 * Math.log(sr / t / 440) / Math.LN2, rms: rms };
      }
    }
    return { st: null, rms: rms };
  }
  // Smoothed reading: median of the last few voiced frames, null when silent.
  function listen() {
    // the game window was just closed (mic off) but its last frame still asks: answer "quiet"
    if (!mic || !mic.an) return { st: null, rms: 0 };
    if (ctx.state !== "running" && performance.now() - kickedAt > 500) kick(); // 듣는 중에 멈췄으면 다시 깨움
    mic.an.getFloatTimeDomainData(mic.buf);
    var r = detect(mic.buf, ctx.sampleRate);
    if (r.st == null) { mic.hist.length = 0; return r; }
    mic.hist.push(r.st);
    if (mic.hist.length > 5) mic.hist.shift();
    r.st = median(mic.hist);
    return r;
  }

  /* ---------------- tones ---------------- */
  function tone(midi, at, dur, vol) {
    var a = audio(), f = 440 * Math.pow(2, (midi - 69) / 12);
    [[1, "triangle", 1], [2, "sine", 0.25], [3, "sine", 0.08]].forEach(function (h) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = h[1];
      o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime((vol || 0.3) * h[2], at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
      o.connect(g).connect(a.destination);
      o.start(at);
      o.stop(at + dur + 0.05);
    });
  }
  function click(at, accent) {
    var a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = "square";
    o.frequency.value = accent ? 1760 : 1175;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.22, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
    o.connect(g).connect(a.destination);
    o.start(at);
    o.stop(at + 0.08);
  }

  /* ---------------- sharing ---------------- */
  function share(text, btn) {
    var url = new URL("games.html", location.href).href;
    var msg = "[이송희보컬레슨 보컬 오락실] " + text;
    if (navigator.share) {
      navigator.share({ title: "보컬 오락실", text: msg, url: url }).catch(function () { /* closed */ });
      return;
    }
    var done = function (ok) {
      var was = btn.textContent;
      btn.textContent = ok ? "복사했어요! 카톡에 붙여넣기" : msg + " " + url;
      setTimeout(function () { btn.textContent = was; }, 2500);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(msg + "\n" + url).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }
  function result(panel, lines, shareText) {
    var box = $(".game__result", panel);
    box.textContent = "";
    lines.forEach(function (l, i) {
      var p = document.createElement(i ? "p" : "strong");
      p.textContent = l;
      box.appendChild(p);
    });
    var b = document.createElement("button");
    b.type = "button";
    b.className = "game__btn game__btn--ghost";
    b.textContent = "카톡으로 자랑하기";
    b.addEventListener("click", function () { share(shareText, b); });
    box.appendChild(b);
    box.hidden = false;
  }

  /* ---------------- launcher ---------------- */
  var games = {}, current = null;
  function showBest() {
    root.querySelectorAll("[data-best]").forEach(function (el) {
      var k = el.getAttribute("data-best"), v = best(k), g = games[k], L = k === "lanes" ? "" : " (" + LV_NAME[level(k)] + ")";
      el.textContent = v ? "최고 기록" + L + " " + (g && g.bestText ? g.bestText(v) : k === "breath" ? v.toFixed(1) + "초" : k === "rhythm" ? v + "%" : v + (k === "pitch" ? "단계" : "점")) : "아직 기록 없음" + L;
    });
  }
  function open(name) {
    if (current && games[current].stop) games[current].stop();
    root.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== name; });
    root.querySelectorAll("[data-game]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-game") === name ? "true" : "false"); });
    current = name;
    if (name) lvBar(name);
    if (name && games[name].show) games[name].show();
    if (name) {
      var p = $('[data-panel="' + name + '"]');
      p.scrollIntoView({ block: "start", behavior: "smooth" });
      try { history.replaceState(null, "", "#" + name); } catch (e) { /* sandboxed */ }
    }
  }
  // 게임 창 맨 위 난이도 고르기. 바꾸면 하던 판은 멈추고 그 난이도로 새로 시작할 준비
  function lvBar(name) {
    var p = $('[data-panel="' + name + '"]'), body = p && p.querySelector(".game__body");
    if (!body) return;
    var bar = body.querySelector(".game__lv");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "game__lv";
      bar.setAttribute("role", "radiogroup");
      bar.setAttribute("aria-label", "난이도");
      var t = document.createElement("span"); t.className = "game__lvt"; t.textContent = "난이도";
      bar.appendChild(t);
      LVS.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "game__lvb game__lvb--" + v; b.textContent = LV_NAME[v];
        b.setAttribute("data-lv", v); b.setAttribute("role", "radio");
        b.addEventListener("click", function () {
          if (level(name) === v) return;
          if (games[name].stop) games[name].stop();
          setLevel(name, v);
          paint();
          var r = $(".game__result", p); if (r) r.hidden = true;
          if (games[name].level) games[name].level(v);
          if (games[name].show) games[name].show();
          showBest();
        });
        bar.appendChild(b);
      });
      var hint = document.createElement("small"); hint.className = "game__lvh";
      bar.appendChild(hint);
      body.insertBefore(bar, body.firstChild);
    }
    function paint() {
      var cur = level(name), g = games[name];
      bar.querySelectorAll("[data-lv]").forEach(function (b) { var on = b.getAttribute("data-lv") === cur; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on ? "true" : "false"); });
      var h = bar.querySelector(".game__lvh"), r = name === "lanes" ? 0 : best(name); // 리듬 게임은 곡 · 난이도마다 따로 보여줌
      h.textContent = (g && g.lvHint ? g.lvHint(cur) : "") + (r ? (g && g.lvHint ? " · " : "") + LV_NAME[cur] + " 최고 " + (g && g.bestText ? g.bestText(r) : r) : "");
    }
    paint();
  }
  root.querySelectorAll("[data-game]").forEach(function (b) {
    b.addEventListener("click", function () { if (games[b.getAttribute("data-game")]) open(b.getAttribute("data-game")); });
  });
  root.querySelectorAll("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (current && games[current].stop) games[current].stop();
      closeMic();
      root.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = true; });
      root.querySelectorAll("[data-game]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      current = null;
      showBest();
      $(".arcade__menu").scrollIntoView({ block: "center", behavior: "smooth" });
    });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && current && games[current].stop) games[current].stop(true);
  });

  /* ================================================================ 1. 목소리로 날아라 */
  games.fly = (function () {
    var panel = $('[data-panel="fly"]'), cv = $("canvas", panel), g2 = cv.getContext("2d");
    var over = $(".game__overlay", panel), msg = $(".game__msg", panel);
    var W = 0, H = 0, raf = 0, last = 0, s = null;
    var RANGE = 16, LOW = 7; // screen spans base-7 … base+9 semitones

    function size() {
      var w = cv.parentNode.clientWidth, h = Math.round(Math.min(440, Math.max(300, w * 0.62)));
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w; H = h;
    }
    function yOf(st) { return H * (1 - (st - (s.base - LOW)) / RANGE); }

    function draw() {
      var sky = g2.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#F3D9C9"); sky.addColorStop(1, "#E7B9A7");
      g2.fillStyle = sky; g2.fillRect(0, 0, W, H);
      // staff lines, like a music sheet
      g2.strokeStyle = "rgba(110,59,40,.13)"; g2.lineWidth = 1;
      for (var k = 1; k < RANGE; k += 2) { var y = H * k / RANGE; g2.beginPath(); g2.moveTo(0, y); g2.lineTo(W, y); g2.stroke(); }
      s.pipes.forEach(function (p) {
        g2.fillStyle = "#6E3B28";
        g2.fillRect(p.x, 0, p.w, p.top);
        g2.fillRect(p.x, p.bot, p.w, H - p.bot);
        g2.fillStyle = "#F6EBDD";
        g2.font = "bold 14px \'Gmarket Sans\', sans-serif"; g2.textAlign = "center";
        if (s.voice) g2.fillText(NOTE[((Math.round(p.st) % 12) + 12) % 12], p.x + p.w / 2, p.top - 8 > 14 ? p.top - 8 : p.bot + 18);
      });
      // the bird: a little round singer
      var bx = W * 0.25, by = s.y;
      g2.fillStyle = "#F2C14E"; g2.beginPath(); g2.arc(bx, by, 14, 0, 7); g2.fill();
      g2.fillStyle = "#2B2522"; g2.beginPath(); g2.arc(bx + 5, by - 4, 2.4, 0, 7); g2.fill();
      g2.fillStyle = "#E07A3F"; g2.beginPath();
      if (s.singing) { g2.ellipse(bx + 13, by + 3, 5, 4, 0, 0, 7); } else { g2.moveTo(bx + 11, by); g2.lineTo(bx + 20, by + 3); g2.lineTo(bx + 11, by + 6); }
      g2.fill();
      if (s.singing) { g2.fillStyle = "rgba(43,37,34,.6)"; g2.font = "16px \'Gmarket Sans\', sans-serif"; g2.fillText("♪", bx + 26, by - 12); }
      g2.fillStyle = "#2B2522"; g2.textAlign = "left"; g2.font = "bold 22px \'Gmarket Sans\', sans-serif";
      g2.fillText(String(s.score), 14, 32);
      if (s.voice) {
        g2.font = "13px \'Gmarket Sans\', sans-serif";
        g2.fillText(s.st != null ? "지금 음: " + noteName(s.st) : "소리를 내 보세요 ~", 14, H - 14);
      }
    }

    function step(t) {
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (s.voice) {
        var r = listen();
        s.st = r.st;
        s.singing = r.st != null;
        if (s.singing) {
          s.vy = 0;
          s.y += (Math.max(14, Math.min(H - 14, yOf(r.st))) - s.y) * Math.min(1, dt * 9);
        } else { // silence: drift down slowly
          s.vy = Math.min(s.vy + 260 * dt, 160);
          s.y += s.vy * dt;
        }
      } else {
        s.singing = s.hold;
        s.vy += (s.hold ? -620 : 520) * dt;
        s.vy = Math.max(-260, Math.min(300, s.vy));
        s.y += s.vy * dt;
      }
      s.y = Math.max(14, Math.min(H - 14, s.y));
      var P = s.P, speed = P.speed + s.score * P.accel;
      s.t += dt;
      if (s.t >= s.next) {
        s.t = 0; s.next = Math.max(P.minNext, P.next - s.score * 0.03);
        var gapSt = P.gap - Math.min(P.shrink, s.score * 0.08), st = s.base + Math.round(Math.random() * 10 - 4);
        var top = yOf(st + gapSt / 2), bot = yOf(st - gapSt / 2);
        if (top < 20) { bot += 20 - top; top = 20; }
        if (bot > H - 20) { top -= bot - (H - 20); bot = H - 20; }
        s.pipes.push({ x: W, w: 46, top: top, bot: bot, st: st, passed: false });
      }
      var bx = W * 0.25;
      for (var i = 0; i < s.pipes.length; i++) {
        var p = s.pipes[i];
        p.x -= speed * dt;
        if (!p.passed && p.x + p.w < bx - 14) {
          p.passed = true; s.score++;
          // 이벤트 점수 (2026-11-10): 기둥 하나에 100 + 틈 가운데로(정확한 음정으로) 지날수록 최대 50. 평소 화면엔 안 보임
          var mid = (p.top + p.bot) / 2, half = Math.max(1, (p.bot - p.top) / 2);
          s.pts += 100 + Math.round(50 * (1 - Math.min(1, Math.abs(s.y - mid) / half)));
        }
        if (bx + 12 > p.x && bx - 12 < p.x + p.w && (s.y - 12 < p.top || s.y + 12 > p.bot)) return end();
      }
      s.pipes = s.pipes.filter(function (p) { return p.x + p.w > 0; });
      draw();
      raf = requestAnimationFrame(step);
    }

    function play(base, voice) {
      over.hidden = true;
      $(".game__result", panel).hidden = true;
      // 난이도: 쉬움 = 틈 넓고(6반음) 느리게 · 보통 = 예전 그대로 · 어려움 = 틈 좁고(3.5반음) 빠르게
      var P = lv({ easy: { gap: 6, shrink: 1, speed: 95, accel: 2.5, next: 2.7, minNext: 1.9 },
        normal: { gap: 4.5, shrink: 1.5, speed: 120, accel: 4, next: 2.3, minNext: 1.5 },
        hard: { gap: 3.5, shrink: 1.2, speed: 145, accel: 5, next: 2.0, minNext: 1.25 } }, "fly");
      s = { base: base, voice: voice, y: H / 2, vy: 0, pipes: [], t: 1.2, next: P.next, score: 0, pts: 0, hold: false, st: null, P: P };
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
    function end() {
      cancelAnimationFrame(raf); raf = 0;
      draw();
      var b = best("fly"), sc = s.score;
      if (sc > b) setBest("fly", sc);
      over.hidden = false;
      msg.textContent = sc > b ? "새 기록! " + sc + "점" : sc + "점 · 최고 기록 " + Math.max(b, sc) + "점";
      result(panel, [sc + "점" + (sc > b ? " · 새 기록!" : ""),
        s.voice ? "목소리 음높이로 날았어요. 기둥 위 글자가 지나갈 음이에요." : "다음엔 🎤 목소리로 도전해 보세요!"],
        "목소리로 날아라 " + sc + "점! 너도 해볼래?");
      // 보컬오락실 이벤트 (2026-11-10): 목소리로 한 판만 점수에 들어감
      if (window.LeeshGameEvent && level("fly") === "normal") LeeshGameEvent.submit("fly", s.pts, panel, !s.voice);
    }

    function calibrate() {
      msg.textContent = "편한 소리로 '아~' 해 보세요";
      var got = [], t0 = performance.now();
      (function tick() {
        if (current !== "fly" || !mic) return;
        var r = listen();
        if (r.st != null && r.st > 36 && r.st < 90) got.push(r.st);
        msg.textContent = got.length ? "좋아요! 그대로 '아~' … " + Math.min(100, Math.round(got.length / 45 * 100)) + "%" : "편한 소리로 '아~' 해 보세요";
        if (got.length >= 45) return play(median(got), true);
        if (performance.now() - t0 > 12000) { closeMic(); raf = 0; msg.textContent = "소리가 잘 안 들려요. 마이크 가까이에서 다시 해 보거나 터치로 해 보세요."; return; }
        raf = requestAnimationFrame(tick);
      })();
    }

    $("[data-start=voice]", panel).addEventListener("click", function () {
      audio();
      msg.textContent = "마이크를 켜는 중…";
      openMic().then(calibrate, function () {
        msg.textContent = "" + LeeshArcade.micHelp() + " 👆 터치로 해 볼까요?";
      });
    });
    $("[data-start=tap]", panel).addEventListener("click", function () { closeMic(); play(60, false); });
    function hold(on) { if (s && !s.voice) s.hold = on; }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); hold(true); });
    window.addEventListener("pointerup", function () { hold(false); });
    window.addEventListener("keydown", function (e) { if (current === "fly" && e.code === "Space") { e.preventDefault(); hold(true); } });
    window.addEventListener("keyup", function (e) { if (e.code === "Space") hold(false); });
    window.addEventListener("resize", function () { if (current === "fly") { size(); if (s) draw(); } });

    return {
      show: function () {
        size();
        s = { base: 60, voice: false, y: H / 2, vy: 0, pipes: [], score: 0 };
        draw();
        over.hidden = false;
        msg.textContent = "🎤 목소리로: 높은 소리 = 위로, 낮은 소리 = 아래로 · 👆 터치로: 누르고 있으면 위로";
      },
      lvHint: function (v) { return { easy: "틈이 넓고 느려요", normal: "보통 속도", hard: "틈이 좁고 빨라요" }[v]; },
      // 날고 있는 중에 창을 닫거나 다른 앱으로 넘어가면 (2026-11-14 점검): 그때까지 점수를 저장 · 이벤트에도 보냄
      stop: function () {
        var flying = raf && s && s.pts !== undefined;
        if (flying) { end(); msg.textContent = "멈춰서 여기까지 기록했어요 · " + s.score + "점"; }
        cancelAnimationFrame(raf); raf = 0; closeMic();
      }
    };
  })();

  /* ================================================================ 2. 음정 퀴즈 */
  games.pitch = (function () {
    var panel = $('[data-panel="pitch"]');
    var status = $(".pitch__status", panel), lives = $(".pitch__lives", panel), choices = panel.querySelectorAll("[data-answer]");
    var q = null, st = null, timers = [];

    function render() {
      lives.textContent = "♥".repeat(st.lives) + "♡".repeat(Math.max(0, st.max - st.lives));
      $(".pitch__level", panel).textContent = st.level + "단계 · 차이 " + Math.round(st.diff * 100) + "센트";
    }
    function ask() {
      var base = 57 + Math.floor(Math.random() * 12), up = Math.random() < 0.5;
      q = { a: base, b: base + (up ? st.diff : -st.diff), answer: up ? 2 : 1, locked: true };
      choices.forEach(function (c) { c.disabled = true; c.className = "game__btn pitch__choice"; });
      status.textContent = "잘 들어 보세요…";
      play();
    }
    function play() {
      var a = audio(), t = a.currentTime + 0.15;
      tone(q.a, t, 0.7); tone(q.b, t + 0.95, 0.7);
      flash(0, 150); flash(1, 1100);
      timers.push(setTimeout(function () {
        q.locked = false;
        choices.forEach(function (c) { c.disabled = false; });
        status.textContent = "어느 소리가 더 높았나요?";
      }, 1900));
    }
    function flash(i, ms) {
      setTimeout(function () { choices[i].classList.add("is-on"); setTimeout(function () { choices[i].classList.remove("is-on"); }, 650); }, ms);
    }
    function answer(n) {
      if (!q || q.locked) return;
      q.locked = true;
      choices.forEach(function (c) { c.disabled = true; });
      var ok = n === q.answer;
      choices[q.answer - 1].classList.add("is-right");
      if (!ok) choices[n - 1].classList.add("is-wrong");
      if (ok) {
        st.level++;
        st.smallest = Math.min(st.smallest, st.diff);
        st.diff = Math.max(st.P.min, st.diff * st.P.shrink);
        status.textContent = "정답! " + (q.answer === 1 ? "첫 번째" : "두 번째") + " 소리가 더 높았어요.";
      } else {
        st.lives--;
        st.diff = Math.min(3, st.diff * 1.4);
        status.textContent = "아쉬워요. " + (q.answer === 1 ? "첫 번째" : "두 번째") + " 소리가 더 높았어요.";
      }
      render();
      if (st.lives <= 0) return timers.push(setTimeout(end, 900));
      timers.push(setTimeout(ask, 1300));
    }
    function end() {
      var lv = st.level - 1, b = best("pitch");
      if (lv > b) setBest("pitch", lv);
      var cents = Math.round(st.smallest * 100);
      status.textContent = "끝! " + lv + "단계까지 왔어요.";
      $("[data-start]", panel).hidden = false;
      result(panel, [lv + "단계" + (lv > b ? " · 새 기록!" : ""),
        st.smallest < 3 ? "가장 작은 차이 " + cents + "센트까지 구별했어요. (반음 = 100센트" + (cents <= 25 ? ", 반음의 1/4보다 작아요!" : "") + ")" : "처음엔 다 어려워요. 한 번 더!"],
        "음정 퀴즈 " + lv + "단계! " + (st.smallest < 3 ? cents + "센트 차이까지 들었어." : ""));
    }
    $("[data-start]", panel).addEventListener("click", function () {
      audio();
      this.hidden = true;
      $(".game__result", panel).hidden = true;
      // 난이도: 쉬움 = 3반음 차이부터 · 기회 5번 · 천천히 줄어듦 / 보통 = 예전 그대로 / 어려움 = 반음부터 · 기회 2번 · 빨리 줄어듦
      var P = lv({ easy: { diff: 3, lives: 5, shrink: 0.82, min: 0.15 }, normal: { diff: 2, lives: 3, shrink: 0.72, min: 0.05 }, hard: { diff: 1, lives: 2, shrink: 0.62, min: 0.02 } }, "pitch");
      st = { level: 1, diff: P.diff, lives: P.lives, max: P.lives, smallest: 3, P: P };
      render();
      ask();
    });
    $("[data-replay]", panel).addEventListener("click", function () { if (q && !q.locked) { q.locked = true; choices.forEach(function (c) { c.disabled = true; }); play(); } });
    choices.forEach(function (c) { c.addEventListener("click", function () { answer(Number(c.getAttribute("data-answer"))); }); });
    return {
      lvHint: function (v) { return { easy: "차이 큰 소리부터 · 기회 5번", normal: "기회 3번", hard: "반음 차이부터 · 기회 2번" }[v]; },
      show: function () { if (!st || !$("[data-start]", panel).hidden) { st = null; status.textContent = "소리 두 개를 들려줄게요. 더 높은 쪽을 고르세요. 맞힐수록 차이가 작아져요."; lives.textContent = "♥".repeat(lv({ easy: 5, normal: 3, hard: 2 }, "pitch")); $(".pitch__level", panel).textContent = ""; } },
      stop: function () { timers.forEach(clearTimeout); timers = []; if (q) q.locked = true; if (st && $("[data-start]", panel).hidden) { $("[data-start]", panel).hidden = false; status.textContent = "멈췄어요. 다시 시작해 볼까요?"; } }
    };
  })();

  /* ================================================================ 3. 리듬 탭 */
  games.rhythm = (function () {
    var panel = $('[data-panel="rhythm"]'), pad = $(".rhythm__pad", panel), dots = $(".rhythm__dots", panel);
    var label = $(".rhythm__grade", panel), BEATS = 16, COUNT = 4;
    var run = null, timer = 0;

    // 난이도: 판정 넓이 (쉬움 70 · 130 · 200ms / 보통 45 · 95 · 150ms / 어려움 30 · 65 · 110ms)
    var WIN = [45, 95, 150];
    function grade(ms) { var a = Math.abs(ms); return a <= WIN[0] ? "Perfect" : a <= WIN[1] ? "Great" : a <= WIN[2] ? "Good" : "Miss"; }
    function buildDots() {
      dots.textContent = "";
      for (var i = 0; i < BEATS; i++) dots.appendChild(document.createElement("i"));
    }
    function start() {
      var a = audio(), bpm = Number($("[name=bpm]:checked", panel).value), quiet = $("[name=quiet]", panel).checked;
      WIN = lv({ easy: [70, 130, 200], normal: [45, 95, 150], hard: [30, 65, 110] }, "rhythm");
      var iv = 60 / bpm, t0 = a.currentTime + 0.4;
      buildDots();
      $(".game__result", panel).hidden = true;
      run = { iv: iv, start: t0 + COUNT * iv, hits: new Array(BEATS), lat: a.outputLatency || a.baseLatency || 0, quiet: quiet };
      for (var i = 0; i < COUNT + BEATS; i++) {
        var silent = quiet && i >= COUNT + 8;
        if (!silent) click(t0 + i * iv, i % 4 === 0);
      }
      // visual beat + count-in
      (function tick() {
        if (!run) return;
        var now = a.currentTime - run.lat, k = Math.floor((now - t0) / iv);
        if (k >= 0 && k !== run.k) {
          run.k = k;
          if (k < COUNT) { label.textContent = String(COUNT - k); label.className = "rhythm__grade is-count"; }
          else if (k === COUNT) { label.textContent = "시작!"; label.className = "rhythm__grade"; }
          var beat = k - COUNT;
          if (beat >= 0 && beat < BEATS) {
            dots.children[beat].classList.add("is-now");
            if (beat > 0) dots.children[beat - 1].classList.remove("is-now");
            if (!(quiet && beat >= 8)) { pad.classList.remove("is-beat"); void pad.offsetWidth; pad.classList.add("is-beat"); }
          }
        }
        if (now > run.start + BEATS * iv + 0.3) return finish();
        timer = requestAnimationFrame(tick);
      })();
      $("[data-start]", panel).disabled = true;
    }
    function tap() {
      if (!run) return;
      var now = ctx.currentTime - run.lat, rel = (now - run.start) / run.iv, idx = Math.round(rel);
      if (idx < 0 || idx >= BEATS || Math.abs(rel - idx) > 0.4 || run.hits[idx] != null) return;
      var ms = (rel - idx) * run.iv * 1000;
      run.hits[idx] = ms;
      var gd = grade(ms);
      label.textContent = gd + (gd !== "Perfect" && gd !== "Miss" ? (ms < 0 ? " · 빨라요" : " · 늦어요") : "");
      label.className = "rhythm__grade is-" + gd.toLowerCase();
      dots.children[idx].className = "is-" + gd.toLowerCase();
      pad.classList.remove("is-hit"); void pad.offsetWidth; pad.classList.add("is-hit");
    }
    function finish() {
      cancelAnimationFrame(timer);
      var counts = { Perfect: 0, Great: 0, Good: 0, Miss: 0 }, sum = 0, n = 0;
      run.hits.forEach(function (ms) { if (ms == null) return; counts[grade(ms)]++; if (grade(ms) !== "Miss") { sum += ms; n++; } });
      counts.Miss += BEATS - run.hits.filter(function (x) { return x != null; }).length;
      var acc = Math.round((counts.Perfect * 100 + counts.Great * 80 + counts.Good * 50) / BEATS);
      var avg = n ? Math.round(sum / n) : 0, b = best("rhythm"), quiet = run.quiet;
      if (acc > b) setBest("rhythm", acc);
      run = null;
      label.textContent = acc + "%";
      label.className = "rhythm__grade";
      $("[data-start]", panel).disabled = false;
      result(panel, ["정확도 " + acc + "%" + (acc > b ? " · 새 기록!" : ""),
        "Perfect " + counts.Perfect + " · Great " + counts.Great + " · Good " + counts.Good + " · Miss " + counts.Miss,
        n ? (Math.abs(avg) < 15 ? "박자 딱 맞아요! 평균 " + Math.abs(avg) + "ms 차이" : "평균 " + Math.abs(avg) + "ms " + (avg < 0 ? "빨라요. 조금 기다렸다 눌러 보세요." : "늦어요. 박을 미리 느껴 보세요.")) : "탭이 하나도 없었어요.",
        quiet ? "소리 없는 8박까지 도전했어요 👏" : "잘 되면 '후반 8박 소리 끄기'에 도전해 보세요."],
        "리듬 탭 정확도 " + acc + "%! 너도 박자 맞춰 볼래?");
    }
    $("[data-start]", panel).addEventListener("click", start);
    pad.addEventListener("pointerdown", function (e) { e.preventDefault(); tap(); });
    window.addEventListener("keydown", function (e) { if (current === "rhythm" && (e.code === "Space" || e.code === "Enter") && run) { e.preventDefault(); if (!e.repeat) tap(); } });
    return {
      lvHint: function (v) { return { easy: "판정이 넉넉해요", normal: "보통 판정", hard: "판정이 아주 엄격해요" }[v]; },
      show: function () { if (!run) { buildDots(); label.textContent = "준비"; label.className = "rhythm__grade"; } },
      stop: function () { if (run) { cancelAnimationFrame(timer); run = null; $("[data-start]", panel).disabled = false; label.textContent = "멈췄어요"; } }
    };
  })();

  /* ================================================================ 4. 숨 참기 챌린지 */
  games.breath = (function () {
    var panel = $('[data-panel="breath"]'), cv = $("canvas", panel), g2 = cv.getContext("2d");
    var secs = $(".breath__secs", panel), status = $(".breath__status", panel), medal = $(".breath__medal", panel);
    var raf = 0, s = null, W = 0, H = 0;
    // 난이도: 메달 기준 (쉬움 5 · 8 · 12 · 15초 / 보통 10 · 15 · 20 · 25초 / 어려움 15 · 22 · 28 · 35초)
    var MEDALS = null;
    function medals() {
      var t = lv({ easy: [15, 12, 8, 5], normal: [25, 20, 15, 10], hard: [35, 28, 22, 15] }, "breath");
      MEDALS = [[t[0], "👑", "왕관"], [t[1], "🥇", "금메달"], [t[2], "🥈", "은메달"], [t[3], "🥉", "동메달"]];
      return MEDALS;
    }
    medals();

    function size() {
      var w = cv.parentNode.clientWidth, h = 120, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w; H = h;
    }
    function medalOf(t) { for (var i = 0; i < MEDALS.length; i++) if (t >= MEDALS[i][0]) return MEDALS[i]; return null; }
    function drawLine() {
      g2.clearRect(0, 0, W, H);
      g2.strokeStyle = "rgba(110,59,40,.15)"; g2.beginPath(); g2.moveTo(0, H / 2); g2.lineTo(W, H / 2); g2.stroke();
      if (!s || !s.trace.length) return;
      var mid = s.center != null ? s.center : s.trace[s.trace.length - 1];
      g2.strokeStyle = "#6E3B28"; g2.lineWidth = 2.5; g2.beginPath();
      var n = s.trace.length, from = Math.max(0, n - W / 2);
      for (var i = from; i < n; i++) {
        var v = s.trace[i], x = (i - from) * 2, y = v == null ? null : H / 2 - (v - mid) * 22;
        if (y == null) continue;
        y = Math.max(4, Math.min(H - 4, y));
        if (i === from || s.trace[i - 1] == null) g2.moveTo(x, y); else g2.lineTo(x, y);
      }
      g2.stroke();
    }
    function tick() {
      var r = listen(), now = performance.now();
      if (r.st != null && r.st > 36 && r.st < 90) {
        if (!s.on) { s.on = now; status.textContent = "좋아요! 같은 음으로 계속 ~"; }
        s.lastVoice = now;
        s.pitches.push(r.st);
        if (s.pitches.length === 12) s.center = median(s.pitches);
      }
      s.trace.push(r.st);
      if (s.on) {
        var t = (s.lastVoice - s.on) / 1000;
        secs.textContent = t.toFixed(1);
        var m = medalOf(t);
        medal.textContent = m ? m[1] + " " + m[2] : MEDALS[3][0] + "초면 동메달";
        if (now - s.lastVoice > 600) return finish(t);
      } else if (now - s.t0 > 15000) {
        status.textContent = "소리가 잘 안 들려요. 마이크 가까이에서 다시 해 보세요.";
        return stop();
      }
      drawLine();
      raf = requestAnimationFrame(tick);
    }
    function wobble(list) {
      if (list.length < 10) return null;
      var c = median(list), sum = 0;
      list.forEach(function (v) { sum += (v - c) * (v - c); });
      return Math.sqrt(sum / list.length) * 100; // cents
    }
    function finish(t) {
      cancelAnimationFrame(raf); raf = 0;
      closeMic();
      $("[data-start]", panel).disabled = false;
      if (t < 1) { status.textContent = "너무 짧았어요. 숨을 크게 들이쉬고 다시!"; return; }
      var b = best("breath"), w = wobble(s.pitches), m = medalOf(t);
      if (t > b) setBest("breath", Math.round(t * 10) / 10);
      status.textContent = "끝! 수고했어요.";
      result(panel, [t.toFixed(1) + "초" + (m ? " " + m[1] : "") + (t > b ? " · 새 기록!" : ""),
        w == null ? "" : "음 흔들림 " + (w < 25 ? "적음 👍 아주 안정적이에요." : w < 60 ? "보통. 배에 힘을 주고 일정하게!" : "많음. 처음엔 작은 소리로 길게 해 보세요."),
        "팁: 숨을 배까지 채우고, 소리를 아끼듯 조금씩 내보내면 길어져요."].filter(Boolean),
        "숨 참기 챌린지 " + t.toFixed(1) + "초" + (m ? " " + m[1] : "") + "! 넌 몇 초?");
    }
    function stop() {
      cancelAnimationFrame(raf); raf = 0;
      closeMic();
      $("[data-start]", panel).disabled = false;
    }
    $("[data-start]", panel).addEventListener("click", function () {
      var btn = this;
      audio();
      btn.disabled = true;
      $(".game__result", panel).hidden = true;
      status.textContent = "마이크를 켜는 중…";
      openMic().then(function () {
        size();
        medals();
        s = { t0: performance.now(), on: 0, lastVoice: 0, pitches: [], trace: [], center: null };
        secs.textContent = "0.0";
        medal.textContent = MEDALS[3][0] + "초면 동메달";
        status.textContent = "숨을 크게 들이쉬고, 편한 음으로 '아~' 길게!";
        raf = requestAnimationFrame(tick);
      }, function () {
        btn.disabled = false;
        status.textContent = LeeshArcade.micHelp();
      });
    });
    return {
      lvHint: function () { var m = medals(); return "동메달 " + m[3][0] + "초 · 금메달 " + m[1][0] + "초 · 왕관 " + m[0][0] + "초"; },
      show: function () { size(); drawLine(); medals(); if (!raf) medal.textContent = MEDALS[3][0] + "초면 동메달"; },
      stop: function () { if (raf) { stop(); status.textContent = "멈췄어요. 다시 해 볼까요?"; } }
    };
  })();

  // for js/games2.js
  // 마이크가 안 될 때 안내 (정밀 점검 2026-11-17): 카카오톡 · 인스타 안에서 연 화면은 마이크를 막는 일이 많아서 다른 브라우저로 열라고 알려줌
  function micHelp() {
    var ua = navigator.userAgent || "";
    if (/KAKAOTALK|Instagram|NAVER\(inapp|FBAN|FBAV|Line\//i.test(ua)) return "마이크를 쓸 수 없어요. 카카오톡 · 인스타 안에서 열면 마이크가 막혀요. 오른쪽 위 ⋮(또는 공유) → '다른 브라우저로 열기'로 크롬 · 사파리에서 열어 주세요.";
    return "마이크를 쓸 수 없어요. 주소창의 🔒를 눌러 마이크를 '허용'으로 바꾼 뒤 다시 눌러 주세요.";
  }
  window.LeeshArcade = {
    micHelp: micHelp, level: level, lv: lv, LV_NAME: LV_NAME,
    $: $, audio: audio, tone: tone, click: click, openMic: openMic, closeMic: closeMic, listen: listen, best: best, setBest: setBest,
    result: result, noteName: noteName, median: median, current: function () { return current; },
    register: function (name, g) { games[name] = g; }
  };
  // after every game file has registered (the scripts sit at the end of the page)
  function boot() {
    showBest();
    var first = location.hash.replace("#", "");
    if (games[first]) open(first);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);
})();
