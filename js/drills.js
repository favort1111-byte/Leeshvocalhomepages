// 기본기 연습 (원장님 2026-12-11 "롱톤 · 음정 맞히기 · 음 따라 부르기 · 리듬 연습을 학생 연습칸에, 똑같이 말고 우리식대로").
// 내 폴더 "기본기 연습" 탭 (js/mynotes.js → LeeshDrills.render(page)). 오락실(js/games.js)과 같은 음정 인식(YIN) · 소리 방식이지만
// 게임이 아니라 연습: 점수 대신 선생님이 보는 말(몇 초 · 몇 센트 · 몇 개 맞음)로 결과를 주고, 끝나면 "연습 일지에 넣기"로
// 오늘 연습 일지 칸에 결과 줄이 들어감(학생이 '일지 쓰기'를 눌러야 저장 → 담당 선생님도 봄, 서버는 바뀐 것 없음).
// 마이크 소리는 이 기기 안에서만 듣고 저장 · 전송하지 않음. 목소리 높낮이 · 지난 기록은 이 기기(localStorage)에만.
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var NOTE = ["도", "도#", "레", "레#", "미", "파", "파#", "솔", "솔#", "라", "라#", "시"];
  var ABC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var ctx = null, mic = null, micGen = 0, run = null, results = [], root = null;

  /* ---------------- 작은 도구 ---------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls) { var b = el("button", "sys-btn" + (cls ? " " + cls : ""), text); b.type = "button"; return b; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem("leesh_drill_" + k); localStorage.setItem("leesh_drill_" + k, String(v)); } catch (e) { return null; } }
  function nm(m) { m = Math.round(m); return NOTE[((m % 12) + 12) % 12] + "(" + ABC[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) + ")"; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
  function fix(n, d) { return Number(n).toFixed(d == null ? 1 : d).replace(/\.0$/, ""); }

  /* ---------------- 소리 ---------------- */
  function audio() {
    if (!ctx || ctx.state === "closed") ctx = new AC();
    if (ctx.state !== "running") { try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* 다음에 */ } }
    return ctx;
  }
  function tone(midi, at, dur, vol) {
    var a = audio(), f = 440 * Math.pow(2, (midi - 69) / 12);
    [[1, "triangle", 1], [2, "sine", 0.25], [3, "sine", 0.08]].forEach(function (h) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = h[1]; o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime((vol || 0.3) * h[2], at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
      o.connect(g).connect(a.destination);
      o.start(at); o.stop(at + dur + 0.05);
    });
  }
  function click(at, accent) {
    var a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = "square"; o.frequency.value = accent ? 1760 : 1175;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.2, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
    o.connect(g).connect(a.destination);
    o.start(at); o.stop(at + 0.08);
  }

  /* ---------------- 마이크 + 음정 (js/games.js와 같은 YIN) ---------------- */
  function openMic() {
    if (mic && mic.an) return Promise.resolve(mic);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("no mic"));
    audio();
    var gen = ++micGen;
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      if (gen !== micGen) { stream.getTracks().forEach(function (t) { t.stop(); }); return new Promise(function () {}); }
      var a = audio(), an = a.createAnalyser();
      an.fftSize = 2048;
      a.createMediaStreamSource(stream).connect(an);
      mic = { stream: stream, an: an, buf: new Float32Array(an.fftSize), hist: [] };
      return new Promise(function (done) { setTimeout(function () { done(mic); }, 250); });
    });
  }
  function closeMic() {
    micGen++;
    if (!mic) return;
    mic.stream.getTracks().forEach(function (t) { t.stop(); });
    mic = null;
  }
  function detect(buf, sr) {
    var n = buf.length, i, rms = 0;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return { st: null, rms: rms };
    var W = 1024, maxLag = Math.min(Math.floor(sr / 70), n - W - 1), minLag = Math.floor(sr / 1100);
    var d = new Float32Array(maxLag + 2), runSum = 0, lag, j, x;
    for (lag = 1; lag <= maxLag + 1; lag++) {
      var s = 0;
      for (j = 0; j < W; j++) { x = buf[j] - buf[j + lag]; s += x * x; }
      runSum += s;
      d[lag] = runSum ? s * lag / runSum : 1;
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
  function listen() {
    if (!mic || !mic.an) return { st: null, rms: 0 };
    mic.an.getFloatTimeDomainData(mic.buf);
    var r = detect(mic.buf, ctx.sampleRate);
    if (r.st == null) { mic.hist.length = 0; return r; }
    mic.hist.push(r.st);
    if (mic.hist.length > 5) mic.hist.shift();
    r.st = median(mic.hist);
    return r;
  }
  // 부른 음을 목표 음 쪽 옥타브로 옮긴 센트 차이 (남학생이 한 옥타브 아래로 불러도 맞게)
  function centsTo(st, target) {
    var c = (st - target) * 100;
    while (c > 600) c -= 1200;
    while (c < -600) c += 1200;
    return c;
  }

  /* ---------------- 내 목소리 높이 (이 기기에 기억) ---------------- */
  // 기준 = 도: 낮은 목소리 도3(C3) · 높은 목소리 도4(C4) → 롱톤 음 고르기가 도 · 레 · 미 · 파 · 솔
  var VOICES = { low: { name: "낮은 목소리", base: 48 }, high: { name: "높은 목소리", base: 60 } };
  function voice() { var v = store("voice"); return VOICES[v] ? v : "high"; }

  /* ---------------- 난이도 초급 · 중급 · 고급 (이 기기에 기억, 네 가지 연습 모두에 같이) ---------------- */
  var LV = {
    beg: { name: "초급", hint: "처음 해 봐요 · 음 3~5개, 넉넉한 기준, 느린 박자" },
    mid: { name: "중급", hint: "기본 · 도~라, 보통 기준" },
    adv: { name: "고급", hint: "반음 · 내려가는 음정 · 엇박, 아주 좁은 기준" }
  };
  function lv() { var v = store("lv"); return LV[v] ? v : "mid"; }
  function lvTag() { return "(" + LV[lv()].name + ")"; }
  // 롱톤: 고를 수 있는 음(도부터 반음 수) · 음 안 기준(±센트) · 목표 초 · 바늘 초록 기준
  var LONG = {
    beg: { deg: [0, 2, 4], tol: 40, goal: 5, green: 20 },
    mid: { deg: [0, 2, 4, 5, 7], tol: 30, goal: 8, green: 15 },
    adv: { deg: [0, 2, 4, 5, 7, 9, 12], tol: 20, goal: 12, green: 10 }
  };
  // 음 따라 부르기: 나오는 음 · 몇 음 · 맞음 기준(±센트) · 머물 시간(ms) · 한 음 기다리는 시간(ms)
  var FOLLOW = {
    beg: { deg: [0, 2, 4, 5, 7], n: 5, tol: 35, hold: 700, wait: 12000, green: 20, say: "도~솔 5음 · ±35센트 · 0.7초" },
    mid: { deg: [0, 2, 4, 5, 7, 9], n: 6, tol: 25, hold: 900, wait: 9000, green: 15, say: "도~라 6음 · ±25센트 · 1초" },
    adv: { deg: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n: 8, tol: 15, hold: 1200, wait: 8000, green: 10, say: "반음 포함 8음 · ±15센트 · 1.2초" }
  };
  // 리듬: 빠르기 · 음표 · 판정 넓이(한 음표 길이의 몇 배, 최대 초)
  var RH = {
    beg: { bpm: [60, 70, 80], pat: [4, 8], k: 0.45, max: 0.12 },
    mid: { bpm: [60, 80, 100, 120], pat: [4, 8, 3, 16], k: 0.35, max: 0.09 },
    adv: { bpm: [90, 110, 130, 150], pat: [8, 3, 16, 0], k: 0.25, max: 0.06 }
  };

  /* ---------------- 공통 화면 조각 ---------------- */
  // 바늘: -50 ~ +50센트, ±green센트 안이면 초록 (난이도마다 다름)
  function needle(green) {
    green = green || 15;
    var wrap = el("div", "dr__meter");
    var bar = el("div", "dr__bar"), mid = el("i", "dr__mid"), pin = el("b", "dr__pin");
    bar.appendChild(mid); bar.appendChild(pin);
    var read = el("p", "dr__read", "소리를 내 보세요");
    wrap.appendChild(bar); wrap.appendChild(read);
    return {
      node: wrap,
      set: function (c, text) {
        if (c == null) { pin.style.opacity = ".25"; pin.style.left = "50%"; read.textContent = text || "소리가 안 들려요"; wrap.classList.remove("is-ok"); return; }
        var cc = Math.max(-50, Math.min(50, c));
        pin.style.opacity = "1";
        pin.style.left = (50 + cc) + "%";
        var ok = Math.abs(c) <= green;
        wrap.classList.toggle("is-ok", ok);
        read.textContent = text || (ok ? "딱 좋아요!" : c > 0 ? "조금 높아요 ↓ (" + Math.round(c) + "센트)" : "조금 낮아요 ↑ (" + Math.round(c) + "센트)");
      }
    };
  }
  function stopAll() {
    if (run) { run.stop = true; if (run.raf) cancelAnimationFrame(run.raf); if (run.timer) clearTimeout(run.timer); if (run.off) run.off(); }
    run = null;
    closeMic();
  }
  function micFail(box) {
    box.textContent = "";
    box.appendChild(el("p", "sys-msg sys-msg--error", "마이크를 쓸 수 없어요. 브라우저 주소창의 🔒(또는 설정)에서 마이크를 허용한 뒤 다시 눌러 주세요. 카카오톡 안에서 열었다면 오른쪽 위 ⋯ → 다른 브라우저로 열기를 해 보세요."));
  }
  // 결과 상자: 한 줄 요약 + 선생님 말투 팁 + 일지에 넣기 · 다시
  function result(box, line, tips, again) {
    results.push(line);
    box.textContent = "";
    var card = el("div", "dr__result");
    card.appendChild(el("p", "dr__line", line));
    tips.forEach(function (t) { card.appendChild(el("p", "dr__tip", "💡 " + t)); });
    var row = el("div", "dr__btns");
    var put = btn("📝 연습 일지에 넣기");
    put.addEventListener("click", function () { toLog([line]); });
    var re = btn("한 번 더", "dr__ghost");
    re.addEventListener("click", again);
    row.appendChild(put); row.appendChild(re);
    card.appendChild(row);
    box.appendChild(card);
    paintToday();
  }
  function toLog(lines) {
    stopAll();
    if (window.LeeshLogDraft) window.LeeshLogDraft("[기본기 연습] " + lines.join(" / "));
  }

  /* ---------------- ① 롱톤: 한 음을 길게, 흔들림 없이 ---------------- */
  function longTone(box) {
    stopAll();
    box.textContent = "";
    var L = LONG[lv()], base = VOICES[voice()].base, picks = L.deg.map(function (k) { return base + k; });
    var target = Number(store("long_note")) || picks[1];
    if (picks.indexOf(target) < 0) target = picks[1];
    box.appendChild(el("p", "dr__how", "피아노 음을 듣고 같은 높이로 '아~' 하고 길게. 음 안에(±" + L.tol + "센트) 머문 시간과 흔들림을 재요. " + LV[lv()].name + " 목표 " + L.goal + "초."));
    var chips = el("div", "dr__chips");
    picks.forEach(function (m) {
      var c = btn(nm(m), "dr__chip"); c.setAttribute("aria-pressed", m === target ? "true" : "false");
      c.addEventListener("click", function () { target = m; store("long_note", m); chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === c ? "true" : "false"); }); tone(m, audio().currentTime + 0.05, 1.2); });
      chips.appendChild(c);
    });
    box.appendChild(chips);
    var go = btn("▶ 시작 (음 듣고 바로 '아~')", "sys-btn--block");
    box.appendChild(go);
    var stage = el("div", "dr__stage");
    box.appendChild(stage);
    go.addEventListener("click", function () {
      go.disabled = true;
      stage.textContent = "마이크를 켜는 중…";
      openMic().then(function () {
        var a = audio(), t0 = a.currentTime + 0.1;
        tone(target, t0, 1.6);
        stage.textContent = "";
        var timer = el("p", "dr__big", "0.0초"), n = needle(L.green);
        stage.appendChild(timer); stage.appendChild(n.node);
        var stop = btn("■ 그만", "dr__ghost"); stage.appendChild(stop);
        var r = run = { held: 0, cents: [], voiced: 0, silentSince: 0, started: 0 };
        var last = performance.now();
        function finish() {
          if (r.stop) return;
          r.stop = true; closeMic(); go.disabled = false;
          var held = r.held / 1000, sd = 0;
          if (r.cents.length) {
            var m = r.cents.reduce(function (s, c) { return s + c; }, 0) / r.cents.length;
            sd = Math.sqrt(r.cents.reduce(function (s, c) { return s + (c - m) * (c - m); }, 0) / r.cents.length);
          }
          var inTune = r.voiced ? Math.round(r.held / r.voiced * 100) : 0;
          var bk = "long_best_" + lv() + "_" + target, best = Number(store(bk)) || 0;
          if (held > best) store(bk, fix(held));
          var tips = [];
          if (held >= L.goal) tips.push(LV[lv()].name + " 목표 " + L.goal + "초 달성! 👏");
          if (held < L.goal) tips.push("숨을 아랫배까지 채우고, 내쉬는 속도를 일정하게 — '스~' 길게 내쉬기부터 해 보세요.");
          if (sd > L.tol * 0.8) tips.push("소리가 출렁여요. 턱 · 목에 힘을 빼고 배로 받쳐 주세요.");
          if (inTune < 70 && r.voiced > 1500) tips.push("음이 자꾸 벗어나요. 처음 1초 동안 피아노 음을 머릿속으로 한 번 더 들어 보고 시작하세요.");
          if (tips.length === 1 && held >= L.goal) tips.push(lv() === "adv" ? "다음엔 크레셴도(작게 → 크게 → 작게)로 같은 음을 지켜 보세요." : "안정적이에요! 난이도를 한 단계 올려 보세요.");
          result(stage, "롱톤" + lvTag() + " " + nm(target) + " " + fix(held) + "초 (음 정확 " + inTune + "% · 흔들림 ±" + Math.round(sd) + "센트" + (held > best && best ? " · 내 최고 기록!" : "") + ")", tips, function () { go.click(); });
        }
        stop.addEventListener("click", finish);
        r.off = function () {};
        (function loop() {
          if (r.stop) return;
          var now = performance.now(), dt = now - last; last = now;
          var s = listen();
          // 피아노 기준음(1.6초)이 끝난 뒤부터 잼 — 이어폰 없이 하면 피아노 소리가 마이크로 들어가 '부른 시간'으로 세지 않게
          if (audio().currentTime < t0 + 1.7) n.set(null, "피아노 음을 잘 듣고… 끝나면 바로 '아~'");
          else {
            if (s.st != null) {
              var c = centsTo(s.st, target);
              r.voiced += dt; r.silentSince = 0;
              if (!r.started) r.started = now;
              if (Math.abs(c) <= L.tol) { r.held += dt; r.cents.push(c); }
              n.set(c);
            } else {
              n.set(null, r.started ? "숨이 다 됐으면 끝나요…" : "'아~' 하고 소리를 내 보세요");
              if (r.started && !r.silentSince) r.silentSince = now;
              if (r.started && now - r.silentSince > 700) return finish();
            }
            timer.textContent = fix(r.held / 1000) + "초";
            if (r.voiced > 40000) return finish();
          }
          r.raf = requestAnimationFrame(loop);
        })();
      }).catch(function () { go.disabled = false; micFail(stage); });
    });
  }

  /* ---------------- ② 음 따라 부르기: 피아노 음을 듣고 같은 높이로 ---------------- */
  function followNote(box) {
    stopAll();
    box.textContent = "";
    var F = FOLLOW[lv()];
    box.appendChild(el("p", "dr__how", "피아노가 음을 하나 쳐 줘요. 같은 높이로 '아~' 해서 바늘을 가운데에 머물게 하면 다음 음. " + LV[lv()].name + ": " + F.say + "."));
    var go = btn("▶ 시작", "sys-btn--block");
    box.appendChild(go);
    var stage = el("div", "dr__stage");
    box.appendChild(stage);
    go.addEventListener("click", function () {
      go.disabled = true;
      stage.textContent = "마이크를 켜는 중…";
      openMic().then(function () {
        var base = VOICES[voice()].base, notes = [], i, prev = -1;
        var DEG = F.deg; // 초급 도~솔 · 중급 도~라 · 고급 반음 포함 높은 도까지
        for (i = 0; i < F.n; i++) { var m; do { m = base + DEG[rnd(0, DEG.length - 1)]; } while (m === prev); notes.push(m); prev = m; }
        var r = run = { i: 0, ok: 0, offs: [], misses: [] };
        stage.textContent = "";
        var head = el("p", "dr__big"), n = needle(F.green), again = btn("🔁 다시 듣기", "dr__ghost"), skip = btn("넘어가기", "dr__ghost");
        var row = el("div", "dr__btns"); row.appendChild(again); row.appendChild(skip);
        stage.appendChild(head); stage.appendChild(n.node); stage.appendChild(row);
        var hold = 0, startAt = 0, last = 0, samples = [];
        // 피아노 음(1.3초)이 끝난 뒤부터 들음 — 스피커 소리가 마이크로 들어가 저절로 맞았다고 하지 않게
        function play() { tone(notes[r.i], audio().currentTime + 0.05, 1.3); startAt = performance.now() + 1450; hold = 0; samples = []; }
        function next(ok) {
          if (ok) { r.ok++; r.offs.push(Math.abs(median(samples))); } else r.misses.push(nm(notes[r.i]));
          r.i++; hold = 0; samples = [];
          if (r.i >= notes.length) return finish();
          head.textContent = (r.i + 1) + " / " + notes.length + " — 잘 듣고…";
          r.timer = setTimeout(play, 600);
        }
        function finish() {
          r.stop = true; closeMic(); go.disabled = false;
          var avg = r.offs.length ? Math.round(r.offs.reduce(function (s, c) { return s + c; }, 0) / r.offs.length) : null;
          var tips = [];
          if (r.ok < notes.length * 0.65) tips.push("처음 음을 바로 따라가지 말고, 속으로 한 번 불러 본 뒤 소리 내 보세요.");
          if (avg != null && avg > F.tol / 2) tips.push("음은 맞는데 살짝 비껴가요(평균 " + avg + "센트). 소리를 내고 바로 멈추지 말고, 바늘을 보며 가운데로 천천히 맞춰 보세요.");
          if (!tips.length) tips.push(lv() === "adv" ? "귀 · 목소리 연결이 아주 좋아요! 다음엔 눈을 감고, 피아노 음을 한 번만 듣고 해 보세요." : "귀 · 목소리 연결이 좋아요! 난이도를 한 단계 올려 보세요.");
          result(stage, "음 따라 부르기" + lvTag() + " " + r.ok + "/" + notes.length + (avg != null ? " (맞힌 음 평균 ±" + avg + "센트)" : "") + (r.misses.length ? " · 어려웠던 음 " + r.misses.join(", ") : ""), tips, function () { go.click(); });
        }
        again.addEventListener("click", play);
        skip.addEventListener("click", function () { next(false); });
        head.textContent = "1 / " + notes.length + " — 잘 듣고…";
        play();
        last = performance.now();
        (function loop() {
          if (r.stop) return;
          var now = performance.now(), dt = now - last; last = now;
          if (now > startAt && r.i < notes.length) {
            head.textContent = (r.i + 1) + " / " + notes.length + " — " + nm(notes[r.i]) + " 불러 보세요";
            var s = listen();
            if (s.st != null) {
              var c = centsTo(s.st, notes[r.i]);
              n.set(c);
              if (Math.abs(c) <= F.tol) { hold += dt; samples.push(c); } else hold = Math.max(0, hold - dt);
              if (hold >= F.hold) { n.set(c, "맞았어요! 👍"); next(true); }
            } else n.set(null);
            if (now - startAt > F.wait && r.i < notes.length) next(false);
          }
          r.raf = requestAnimationFrame(loop);
        })();
      }).catch(function () { go.disabled = false; micFail(stage); });
    });
  }

  /* ---------------- ③ 음정 맞히기: 두 음 사이가 몇 도? ---------------- */
  var IV = [[1, "단2도"], [2, "장2도"], [3, "단3도"], [4, "장3도"], [5, "완전4도"], [6, "증4도"], [7, "완전5도"], [8, "단6도"], [9, "장6도"], [10, "단7도"], [11, "장7도"], [12, "옥타브"]];
  var IV_LV = { easy: [2, 4, 7, 12], normal: [2, 3, 4, 5, 7, 9, 12], hard: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
  // 오락실 규칙(원장님 2026-10-29 "노래가 들어간 건 삭제")대로 노래 이름은 안 씀 — 계이름 · 느낌만
  var IV_HINT = { 1: "미→파 · 아주 좁게 비비는 소리", 2: "도→레 · 한 걸음", 3: "라→도 · 어두운 3도", 4: "도→미 · 밝은 3도", 5: "도→파 · 탁 트인 소리", 6: "도→파# · 불안한 소리", 7: "도→솔 · 단단하고 넓게", 8: "미→높은 도", 9: "도→라", 10: "도→시♭", 11: "도→시 · 도에 닿기 직전", 12: "도→높은 도 · 같은 음 한 층 위" };
  function interval(box) {
    stopAll();
    box.textContent = "";
    var L = lv(), IVK = { beg: "easy", mid: "normal", adv: "hard" }[L];
    var say = { beg: "장2도 · 장3도 · 완전5도 · 옥타브 4가지, 올라가는 음정만", mid: "자주 쓰는 7가지, 올라가는 음정만", adv: "12가지 모두, 올라가거나 내려가는 음정" }[L];
    box.appendChild(el("p", "dr__how", "두 음을 차례로 들려줘요. 사이가 몇 도인지 골라요. 10문제, 마이크는 안 써요. " + LV[L].name + ": " + say + "."));
    var go = btn("▶ 시작", "sys-btn--block");
    box.appendChild(go);
    var stage = el("div", "dr__stage");
    box.appendChild(stage);
    go.addEventListener("click", function () {
      var pool = IV_LV[IVK], base = VOICES[voice()].base, r = run = { n: 0, ok: 0, wrong: {} }, q = null;
      stage.textContent = "";
      var head = el("p", "dr__big"), msg = el("p", "dr__read"), grid = el("div", "dr__answers"), again = btn("🔁 다시 듣기", "dr__ghost");
      stage.appendChild(head); stage.appendChild(again); stage.appendChild(grid); stage.appendChild(msg);
      pool.forEach(function (s) {
        var b = btn(IV[s - 1][1], "dr__ans");
        b.addEventListener("click", function () {
          if (!q || q.done) return;
          q.done = true;
          if (s === q.s) { r.ok++; msg.textContent = "정답! " + IV[s - 1][1] + (IV_HINT[s] ? " · " + IV_HINT[s] : ""); b.classList.add("is-ok"); }
          else {
            r.wrong[IV[q.s - 1][1]] = (r.wrong[IV[q.s - 1][1]] || 0) + 1;
            msg.textContent = "아쉬워요. 정답은 " + IV[q.s - 1][1] + (IV_HINT[q.s] ? " (" + IV_HINT[q.s] + ")" : "");
            b.classList.add("is-no");
            grid.querySelectorAll("button").forEach(function (x) { if (x.textContent === IV[q.s - 1][1]) x.classList.add("is-ok"); });
            play(true);
          }
          r.timer = setTimeout(ask, 1500);
        });
        grid.appendChild(b);
      });
      function play(together) {
        var t = audio().currentTime + 0.05;
        var a1 = q.down ? q.lo + q.s : q.lo, a2 = q.down ? q.lo : q.lo + q.s;
        tone(a1, t, 0.9); tone(a2, t + (together ? 0 : 0.75), 1.1);
      }
      function ask() {
        if (r.stop) return;
        if (r.n >= 10) return finish();
        r.n++;
        grid.querySelectorAll("button").forEach(function (x) { x.classList.remove("is-ok", "is-no"); });
        var s = pool[rnd(0, pool.length - 1)];
        q = { s: s, lo: base + rnd(0, 7), done: false, down: L === "adv" && Math.random() < 0.5 };
        head.textContent = r.n + " / 10" + (q.down ? " · ↘ 내려가는 음정" : L === "adv" ? " · ↗ 올라가는 음정" : "");
        msg.textContent = "잘 듣고 골라요";
        play(false);
      }
      function finish() {
        r.stop = true;
        var miss = Object.keys(r.wrong);
        result(stage, "음정 맞히기" + lvTag() + " " + r.ok + "/10" + (miss.length ? " · 헷갈린 음정 " + miss.join(", ") : ""),
          r.ok >= 8 ? ["귀가 좋아요! " + (L === "adv" ? "다음엔 '다시 듣기' 없이 한 번에 맞혀 보세요." : "난이도를 한 단계 올려 보세요.")] :
            ["헷갈린 음정은 '다시 듣기'로 여러 번 듣고, 두 음을 직접 소리 내 불러 보며 거리를 몸으로 외워요" + (miss.length ? " (" + miss[0] + ")" : "") + "."], function () { go.click(); });
      }
      again.addEventListener("click", function () { if (q) play(false); });
      ask();
    });
  }

  /* ---------------- ④ 리듬 연습: 박자에 맞춰 탭 ---------------- */
  // 0 = 엇박: 8분음표의 '앤'에만 톡 (고급)
  var PAT = { 4: ["4분음표", 1], 8: ["8분음표", 2], 3: ["셋잇단음표", 3], 16: ["16분음표", 4], 0: ["엇박 (앤에만)", 2] };
  function rhythm(box) {
    stopAll();
    box.textContent = "";
    var L = lv(), R = RH[L];
    var bpm = Number(store("rh_bpm_" + L)), pat = Number(store("rh_pat_" + L));
    if (R.bpm.indexOf(bpm) < 0) bpm = R.bpm[1];
    if (R.pat.indexOf(pat) < 0) pat = R.pat[0];
    box.appendChild(el("p", "dr__how", "메트로놈 한 마디를 듣고, 다음 두 마디 동안 음표마다 화면(또는 스페이스바)을 톡. 빠른지 늦은지 알려줘요. " + LV[L].name + ": 판정 " + (L === "beg" ? "넉넉하게" : L === "mid" ? "보통" : "아주 좁게") + (L === "adv" ? " · 엇박은 '하나-앤'의 앤에만 톡" : "") + "."));
    var chips = el("div", "dr__chips");
    R.bpm.forEach(function (b) {
      var c = btn(b + " BPM", "dr__chip"); c.setAttribute("aria-pressed", b === bpm ? "true" : "false");
      c.addEventListener("click", function () { bpm = b; store("rh_bpm_" + L, b); chips.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); }); });
      chips.appendChild(c);
    });
    var chips2 = el("div", "dr__chips");
    R.pat.forEach(function (p) {
      var c = btn(PAT[p][0], "dr__chip"); c.setAttribute("aria-pressed", p === pat ? "true" : "false");
      c.addEventListener("click", function () { pat = p; store("rh_pat_" + L, p); chips2.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); }); });
      chips2.appendChild(c);
    });
    box.appendChild(chips); box.appendChild(chips2);
    var go = btn("▶ 시작", "sys-btn--block");
    box.appendChild(go);
    var stage = el("div", "dr__stage");
    box.appendChild(stage);
    go.addEventListener("click", function () {
      go.disabled = true;
      var a = audio(), beat = 60 / bpm, sub = PAT[pat][1], t0 = a.currentTime + 0.3, i, expect = [];
      for (i = 0; i < 12; i++) click(t0 + i * beat, i % 4 === 0);
      for (i = 4 * sub; i < 12 * sub; i++) if (pat !== 0 || i % 2) expect.push(t0 + i * beat / sub);
      var tol = Math.min(R.max, beat / sub * R.k);
      stage.textContent = "";
      var head = el("p", "dr__big", "하나 · 둘 · 셋 · 넷 — 듣기만"), pad = btn("톡!", "dr__pad"), msg = el("p", "dr__read", "");
      stage.appendChild(head); stage.appendChild(pad); stage.appendChild(msg);
      var r = run = { taps: [] };
      function tap(e) {
        if (e) e.preventDefault();
        var t = audio().currentTime;
        if (t < expect[0] - tol * 2) { msg.textContent = "아직이에요, 첫 마디는 듣기만!"; return; }
        r.taps.push(t);
        pad.classList.remove("is-hit"); void pad.offsetWidth; pad.classList.add("is-hit");
      }
      function key(e) { if (e.code === "Space" || e.key === " ") tap(e); }
      pad.addEventListener("pointerdown", tap);
      document.addEventListener("keydown", key);
      r.off = function () { document.removeEventListener("keydown", key); };
      function tick() {
        if (r.stop) return;
        var t = audio().currentTime;
        if (t >= expect[0] - 0.05) head.textContent = "지금 톡톡! (" + PAT[pat][0] + ")";
        if (t > expect[expect.length - 1] + 0.6) return finish();
        r.timer = setTimeout(tick, 80);
      }
      function finish() {
        r.stop = true; r.off(); go.disabled = false;
        var used = {}, hit = 0, offs = [];
        expect.forEach(function (e) {
          var bestJ = -1, bestD = 9;
          r.taps.forEach(function (t, j) { if (!used[j] && Math.abs(t - e) < bestD) { bestD = Math.abs(t - e); bestJ = j; } });
          if (bestJ >= 0 && bestD <= tol) { used[bestJ] = 1; hit++; offs.push(r.taps[bestJ] - e); }
        });
        var extra = r.taps.length - hit, pct = Math.round(hit / expect.length * 100);
        var mean = offs.length ? offs.reduce(function (s, x) { return s + x; }, 0) / offs.length * 1000 : 0;
        var lean = Math.abs(mean) < 12 ? "딱 맞게" : mean < 0 ? "평균 " + Math.round(-mean) + "ms 빠르게" : "평균 " + Math.round(mean) + "ms 늦게";
        var tips = [];
        if (pct < 70) tips.push("박을 발로 같이 밟으면서 해 보세요. 몸이 박을 먼저 느끼면 손이 따라와요.");
        if (mean < -25) tips.push("앞으로 쏠려요(서두름). 메트로놈 소리 '뒤에 붙인다'는 느낌으로.");
        if (mean > 25) tips.push("뒤로 처져요. 박 '바로 위에' 떨어뜨린다는 느낌으로.");
        if (extra > 2) tips.push("음표보다 " + extra + "번 더 눌렀어요. 세면서(하나-앤-둘-앤) 해 보세요.");
        if (!tips.length) tips.push(bpm < R.bpm[R.bpm.length - 1] ? "안정적이에요! 빠르기를 한 칸 올려 보세요." : L !== "adv" ? "아주 좋아요! 난이도를 한 단계 올려 보세요." : "아주 좋아요! 다른 음표로 바꿔 보세요.");
        if (pat === 0 && pct < 70) tips.push("엇박은 '하나-앤-둘-앤' 소리 내 세면서, 메트로놈 소리 사이 한가운데에 톡.");
        result(stage, "리듬" + lvTag() + " " + PAT[pat][0] + " " + bpm + "BPM 정확도 " + pct + "% (" + lean + ")", tips, function () { go.click(); });
      }
      tick();
    });
  }

  /* ---------------- 탭 화면 ---------------- */
  var DRILLS = [
    ["long", "🎯", "롱톤", "한 음을 길게 · 흔들림 없이", longTone],
    ["follow", "🎹", "음 따라 부르기", "피아노 음을 같은 높이로", followNote],
    ["interval", "👂", "음정 맞히기", "두 음 사이가 몇 도?", interval],
    ["rhythm", "🥁", "리듬 연습", "박자에 딱 맞춰 톡", rhythm]
  ];
  function paintToday() {
    if (!root) return;
    var t = root.querySelector(".dr__today");
    t.textContent = "";
    if (!results.length) return;
    t.appendChild(el("p", "dr__todayh", "오늘 한 기본기 (" + results.length + ")"));
    var ul = el("ul");
    results.forEach(function (l) { ul.appendChild(el("li", null, l)); });
    t.appendChild(ul);
    var all = btn("📝 모두 연습 일지에 넣기");
    all.addEventListener("click", function () { toLog(results); });
    t.appendChild(all);
  }
  function render(page) {
    if (root && root.parentNode === page) return;
    root = page;
    page.textContent = "";
    page.classList.add("sys"); // --sys-* 색 · 선 토큰은 .sys 안에서만 정의됨 (css/system.css)
    var top = el("div", "dr__top");
    top.appendChild(el("p", "dr__lede", "레슨에서 배운 기본기를 매일 5분! 끝나면 결과를 연습 일지에 넣어 담당 선생님께 보여 주세요."));
    var vrow = el("div", "dr__chips dr__voice");
    vrow.appendChild(el("span", "dr__lbl", "내 목소리"));
    Object.keys(VOICES).forEach(function (k) {
      var c = btn(VOICES[k].name, "dr__chip"); c.setAttribute("aria-pressed", k === voice() ? "true" : "false");
      c.addEventListener("click", function () { store("voice", k); vrow.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === c ? "true" : "false"); }); });
      vrow.appendChild(c);
    });
    top.appendChild(vrow);
    var lrow = el("div", "dr__chips dr__level");
    lrow.appendChild(el("span", "dr__lbl", "난이도"));
    var lhint = el("p", "dr__lvhint", LV[lv()].hint);
    Object.keys(LV).forEach(function (k) {
      var c = btn(LV[k].name, "dr__chip dr__chip--" + k); c.setAttribute("aria-pressed", k === lv() ? "true" : "false");
      c.addEventListener("click", function () {
        store("lv", k);
        lrow.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === c ? "true" : "false"); });
        lhint.textContent = LV[k].hint;
        var open = cards.querySelector('.dr__card[aria-pressed="true"]');
        if (open) open.click(); // 열려 있던 연습을 새 난이도로 다시 엶
      });
      lrow.appendChild(c);
    });
    top.appendChild(lrow);
    top.appendChild(lhint);
    top.appendChild(el("p", "sys-note", "🎧 이어폰을 끼면 피아노 소리와 안 섞여서 더 정확해요. 🔒 마이크 소리는 이 기기 안에서만 듣고 저장하지 않아요."));
    var cards = el("div", "dr__cards"), panel = el("div", "dr__panel");
    page.appendChild(top);
    DRILLS.forEach(function (d) {
      var c = el("button", "dr__card");
      c.type = "button";
      c.appendChild(el("span", "dr__emoji", d[1]));
      c.appendChild(el("b", null, d[2]));
      c.appendChild(el("span", null, d[3]));
      c.addEventListener("click", function () {
        audio();
        cards.querySelectorAll(".dr__card").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
        panel.textContent = "";
        panel.appendChild(el("h3", "dr__h", d[1] + " " + d[2] + " · " + LV[lv()].name));
        var body = el("div");
        panel.appendChild(body);
        d[4](body);
        panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      cards.appendChild(c);
    });
    page.appendChild(cards);
    page.appendChild(panel);
    page.appendChild(el("div", "dr__today"));
    paintToday();
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopAll(); });
  window.LeeshDrills = { render: render, stop: stopAll, _cents: centsTo, _detect: detect };
})();
