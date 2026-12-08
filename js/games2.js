// 보컬 오락실 2 (games.html): the rest of docs/menu-ideas.md "미니게임 아이디어" (원장님 2026-10-28 "게임을 다 넣어줘").
//   귀 게임:     simon 멜로디 따라치기 · solfa 계이름 맞히기 · mood 밝은 소리/슬픈 소리 · meter 몇 박자? (5단계)
//   목소리 게임: target 음 맞추기 과녁 · stairs 음계 계단 오르기 · siren 사이렌 따라 그리기 · cresc 작게→크게
//   리듬 게임:   echo 리듬 메아리 · lanes 4줄 리듬 게임
//   퀴즈·이야기: ox 보컬 OX 퀴즈 · sim 오디션 시뮬레이터
// Sound, microphone, records and the launcher come from js/games.js (window.LeeshArcade). No songs at all
// (원장님 2026-10-29: 동요가 들어간 틀린 음 찾기 · 노래방 음정 레인은 뺌) — only single notes, chords and beats made here.
(function () {
  var A = window.LeeshArcade;
  if (!A) return;
  var NAMES = ["도", "도#", "레", "레#", "미", "파", "파#", "솔", "솔#", "라", "라#", "시"];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls) { var b = el("button", "game__btn" + (cls ? " " + cls : ""), text); b.type = "button"; return b; }
  function row() { return el("div", "game__row"); }
  function name(m) { return NAMES[((Math.round(m) % 12) + 12) % 12]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function now() { return A.audio().currentTime; }
  // semitone distance folded into one octave (-6…6): a man singing a woman's note an octave down still counts
  function fold(d) { return ((d % 12) + 18) % 12 - 6; }
  function canvas(box, h) {
    var cv = el("canvas", "g2__cv");
    box.appendChild(cv);
    var g = cv.getContext("2d"), dims = { W: 0, H: 0 };
    dims.fit = function () {
      var w = box.clientWidth || 600, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      dims.W = w; dims.H = h;
    };
    return { cv: cv, g: g, d: dims };
  }
  /** One game: its window's body gets a fresh area; returns { panel, box, status, start, again }. */
  function frame(id, intro) {
    var panel = A.$('[data-panel="' + id + '"]'), box = panel.querySelector("[data-g2]");
    var status = el("p", "g2__status", intro);
    status.setAttribute("role", "status");
    box.appendChild(status);
    return { panel: panel, box: box, status: status, hideResult: function () { panel.querySelector(".game__result").hidden = true; } };
  }
  function record(key, v, higherIsBetter) {
    var b = A.best(key), better = higherIsBetter === false ? (!b || v < b) : v > b;
    if (better) A.setBest(key, v);
    return better;
  }
  // The voice games start from the student's own comfortable note ("아~"), kept for this visit.
  var voiceBase = null;
  function calibrate(status, done, isOn) {
    A.audio();
    status.textContent = "마이크를 켜는 중…";
    A.openMic().then(function () {
      if (voiceBase != null) return done(voiceBase);
      var got = [], t0 = performance.now();
      (function tick() {
        if (!isOn()) return;
        var r = A.listen();
        if (r.st != null && r.st > 36 && r.st < 90) got.push(r.st);
        status.textContent = got.length ? "좋아요! 그대로 '아~' … " + Math.min(100, Math.round(got.length / 40 * 100)) + "%" : "먼저 편한 소리로 '아~' 해 보세요 (내 목소리 높이를 잡아요)";
        if (got.length >= 40) { voiceBase = Math.round(A.median(got)); return done(voiceBase); }
        if (performance.now() - t0 > 12000) { status.textContent = "소리가 잘 안 들려요. 마이크 가까이에서 다시 해 보세요."; A.closeMic(); return; }
        requestAnimationFrame(tick);
      })();
    }, function () {
      status.textContent = LeeshArcade.micHelp();
    });
  }
  function micNote() { return el("p", "game__note", "목소리는 이 기기 안에서만 쓰이고, 녹음되거나 어디로 보내지지 않아요. 이어폰을 끼면 더 잘 돼요."); }

  /* ================================================================ 1. 멜로디 따라치기 (사이먼) */
  A.register("simon", (function () {
    var f = frame("simon", "건반이 들려주는 멜로디를 순서대로 눌러요. 맞힐 때마다 한 음씩 길어져요.");
    // 난이도: 쉬움 = 건반 3개(도 미 솔) · 천천히 / 보통 = 5개 / 어려움 = 7개(도~시) · 빠르게
    var KEYSET = { easy: [[60, "도"], [64, "미"], [67, "솔"]], normal: [[60, "도"], [62, "레"], [64, "미"], [67, "솔"], [69, "라"]],
      hard: [[60, "도"], [62, "레"], [64, "미"], [65, "파"], [67, "솔"], [69, "라"], [71, "시"]] };
    var KEYS = KEYSET.normal;
    var keys = el("div", "g2__keys"), seq = [], pos = 0, lock = true, timers = [];
    // 이벤트 점수 (원장님 2026-11-10 "동점 안 나오게"): 맞게 누를 때마다 100 + 빨리 누를수록 최대 50. 평소 화면엔 안 보임
    var pts = 0, lastT = 0;
    function buildKeys() {
      KEYS = A.lv(KEYSET, "simon");
      keys.textContent = "";
      KEYS.forEach(function (k, i) {
        var b = el("button", "g2__key g2__key--" + (i % 5), k[1]);
        b.type = "button";
        b.disabled = true;
        b.addEventListener("pointerdown", function (e) { e.preventDefault(); press(i); });
        b.addEventListener("click", function (e) { if (e.detail === 0) press(i); }); // 키보드(Tab → Enter/스페이스)로도
        keys.appendChild(b);
      });
    }
    buildKeys();
    f.box.appendChild(keys);
    var r = row(), go = btn("시작");
    r.appendChild(go);
    f.box.appendChild(r);
    function light(i, ms) { var b = keys.children[i]; b.classList.add("is-on"); timers.push(setTimeout(function () { b.classList.remove("is-on"); }, ms)); }
    function setLock(on) { lock = on; if (!on) lastT = performance.now(); Array.prototype.forEach.call(keys.children, function (b) { b.disabled = on; }); }
    function round() {
      seq.push(Math.floor(Math.random() * KEYS.length));
      pos = 0;
      setLock(true);
      f.status.textContent = seq.length + "음 · 잘 들어 보세요";
      var G = A.lv({ easy: [0.45, 0.8], normal: [0.32, 0.6], hard: [0.24, 0.48] }, "simon"), gap = Math.max(G[0], G[1] - seq.length * 0.02), t = now() + 0.5;
      seq.forEach(function (k, j) {
        A.tone(KEYS[k][0], t + j * gap, gap * 0.9);
        timers.push(setTimeout(function () { light(k, gap * 800); }, (0.5 + j * gap) * 1000));
      });
      timers.push(setTimeout(function () { setLock(false); f.status.textContent = "이제 따라 눌러 보세요!"; }, (0.5 + seq.length * gap) * 1000));
    }
    function press(i) {
      if (lock) return;
      A.tone(KEYS[i][0], now(), 0.35);
      light(i, 250);
      if (i !== seq[pos]) return end();
      var t = performance.now();
      pts += 100 + Math.max(0, 50 - Math.floor((t - lastT) / 20));
      lastT = t;
      pos++;
      if (pos === seq.length) { setLock(true); f.status.textContent = "정답!"; timers.push(setTimeout(round, 800)); }
    }
    function end(stopped) {
      setLock(true);
      var sc = seq.length - 1, nb = record("simon", sc);
      f.status.textContent = stopped ? "멈춰서 여기까지 기록했어요." : "틀렸어요! 정답은 " + seq.map(function (k) { return KEYS[k][1]; }).join(" ") + "였어요.";
      go.hidden = false;
      A.result(f.panel, [sc + "음까지 성공" + (nb && sc ? " · 새 기록!" : ""), sc >= 8 ? "기억력과 음감이 대단해요!" : "계이름을 속으로 따라 부르면 더 잘 외워져요."],
        "멜로디 따라치기 " + sc + "음 성공! 너도 해볼래?");
      if (window.LeeshGameEvent && A.level("simon") === "normal") LeeshGameEvent.submit("simon", pts, f.panel); // 보컬오락실 이벤트 (2026-11-10, 보통만)
    }
    go.addEventListener("click", function () { A.audio(); buildKeys(); go.hidden = true; f.hideResult(); seq = []; pts = 0; round(); });
    return {
      lvHint: function (v) { return { easy: "건반 3개 · 천천히", normal: "건반 5개", hard: "건반 7개 · 빠르게" }[v]; },
      level: function () { buildKeys(); },
      bestText: function (v) { return v + "음"; },
      // 게임 중에 창을 닫거나 다른 앱으로 넘어가면 (2026-11-14 점검): 그때까지 점수를 저장 · 이벤트에도 보냄
      stop: function () { var playing = go.hidden && seq.length > 0; timers.forEach(clearTimeout); timers = []; setLock(true); go.hidden = false; if (playing) end(true); }
    };
  })());

  /* ================================================================ 2. 계이름 맞히기 */
  A.register("solfa", (function () {
    var f = frame("solfa", "먼저 '도'를 들려주고, 다음 소리가 무슨 음인지 맞혀요. 처음엔 도·미·솔 세 개로 시작해요.");
    var EASY = [[60, "도"], [64, "미"], [67, "솔"], [62, "레"], [65, "파"], [69, "라"], [71, "시"], [72, "높은 도"]];
    // 🔥 어려움 (학생 의견 2026-11-24 "너무 쉬워요, 샵 · 플랫처럼"): 8음 전부에서 시작 → 3번 연속 맞히면 반음(검은 건반)이 하나씩
    var HARD = EASY.concat([[66, "파# · 솔♭"], [61, "도# · 레♭"], [68, "솔# · 라♭"], [63, "레# · 미♭"], [70, "라# · 시♭"]]);
    var POOL = EASY;
    var choices = el("div", "game__row g2__choices"), r = row(), go = btn("시작"), hard = btn("🔥 어려움 · 샵 · 플랫", "game__btn--hard"),
      again = btn("🔁 다시 듣기", "game__btn--ghost");
    f.box.appendChild(el("p", "g2__lives"));
    f.box.appendChild(choices);
    r.appendChild(go); r.appendChild(hard); r.appendChild(again);
    f.box.appendChild(r);
    hard.style.display = "none"; // 위 난이도 "어려움"으로 옮김 (2026-12-04)
    var hardNote = el("p", "g2__hardnote", "🔥 어려움: 도~높은 도 8음에서 시작해, 3번 연속 맞히면 반음(#·♭)이 하나씩 늘어요.");
    f.box.appendChild(hardNote);
    function noteCheck() { hardNote.hidden = A.level("solfa") !== "hard"; }
    noteCheck();
    // 이벤트 기간에만: 어려움 단계는 이벤트 점수에 안 들어간다는 안내 (원장님 2026-11-24 "제대로 된 문구")
    var evNote = el("p", "g2__evnote", "⚠️ 보컬오락실 이벤트 순위에는 난이도 '보통' 점수만 들어가요. 쉬움 · 어려움 점수는 포함되지 않아요.");
    evNote.hidden = true;
    f.box.appendChild(evNote);
    function evCheck() { evNote.hidden = !(window.LeeshGameEvent && LeeshGameEvent.on && LeeshGameEvent.on("solfa")) || A.level("solfa") === "normal"; }
    document.addEventListener("leesh:gameevent", evCheck);
    evCheck();
    var st = null, q = null, timers = [];
    function lives() { f.box.querySelector(".g2__lives").textContent = st ? "♥".repeat(st.lives) + "♡".repeat(Math.max(0, st.max - st.lives)) + " · 맞힌 개수 " + st.score : ""; }
    function build() {
      choices.textContent = "";
      POOL.slice(0, st.n).slice().sort(function (a, b) { return a[0] - b[0]; }).forEach(function (p) {
        var b = btn(p[1], "game__btn--ghost g2__pick" + (p[1].indexOf("#") >= 0 ? " g2__pick--sharp" : ""));
        b.disabled = true;
        b.setAttribute("data-m", p[0]);
        b.addEventListener("click", function () { answer(p[0], b); });
        choices.appendChild(b);
      });
    }
    function ask() {
      q = { m: POOL[Math.floor(Math.random() * st.n)][0], lock: true };
      play();
    }
    function play() {
      var t = now() + 0.15;
      A.tone(60, t, 0.7);
      A.tone(q.m, t + 1, 0.8);
      f.status.textContent = "기준 '도' … 그리고 이 소리는?";
      choices.querySelectorAll("button").forEach(function (b) { b.disabled = true; b.classList.remove("is-right", "is-wrong"); });
      timers.push(setTimeout(function () { q.lock = false; if (!q.t) q.t = performance.now(); choices.querySelectorAll("button").forEach(function (b) { b.disabled = false; }); }, 1900));
    }
    function answer(m, b) {
      if (!q || q.lock) return;
      q.lock = true;
      var ok = m === q.m;
      choices.querySelectorAll("button").forEach(function (x) { x.disabled = true; if (Number(x.getAttribute("data-m")) === q.m) x.classList.add("is-right"); });
      if (!ok) b.classList.add("is-wrong");
      // 이벤트 점수 (2026-11-10): 맞히면 100 + 음이 많을수록 10씩 + 빨리 답할수록 최대 100 (다시 듣기로 시간이 다시 가지 않음). 평소 화면엔 안 보임
      if (ok && !st.hard) st.pts += 100 + 10 * (st.n - 3) + Math.max(0, 100 - Math.floor((performance.now() - (q.t || performance.now())) / 30));
      if (ok) { st.score++; st.streak++; } else { st.lives--; st.streak = 0; }
      var qn = POOL.filter(function (p) { return p[0] === q.m; })[0][1]; // "높은 도"도 그대로
      f.status.textContent = ok ? "정답! " + qn + "였어요." : "아쉬워요. " + qn + "였어요.";
      if (ok && st.streak >= 3 && st.n < st.cap) { st.n++; st.streak = 0; f.status.textContent += " 새 음 '" + POOL[st.n - 1][1] + "'이 늘었어요!"; build(); }
      lives();
      if (st.lives <= 0) return timers.push(setTimeout(end, 900));
      timers.push(setTimeout(ask, 1300));
    }
    function end(stopped) {
      var nb = record("solfa", st.score); // 난이도마다 따로 (어려움 = 예전 🔥 어려움 기록을 이어받음)
      go.hidden = hard.hidden = false;
      f.status.textContent = stopped ? "멈춰서 여기까지 기록했어요." : "끝!";
      if (st.hard) {
        var bh = A.best("solfa");
        A.result(f.panel, ["🔥 어려움 " + st.score + "개 맞힘" + (nb && st.score ? " · 새 기록!" : ""),
          "반음 " + (st.n - EASY.length) + "개까지 왔어요" + (bh ? " · 어려움 최고 " + bh + "개" : "") + ". 반음은 바로 옆 음보다 살짝 높거나 낮은 소리예요."],
          "계이름 맞히기 🔥어려움(샵·플랫) " + st.score + "개! 너는 몇 개?");
        // 어려움 단계는 이벤트 점수에 안 보냄 (이벤트 도중 규칙이 바뀌지 않게)
        if (window.LeeshGameEvent && LeeshGameEvent.on && LeeshGameEvent.on("solfa"))
          LeeshGameEvent.notice(f.panel, "🎮 이 점수는 🔥 어려움 단계라 이벤트 점수에 포함되지 않아요. 이벤트에 참여하려면 난이도 '보통'으로 해 주세요.", "is-off");
        return;
      }
      A.result(f.panel, [st.score + "개 맞힘" + (nb && st.score ? " · 새 기록!" : ""), "음 " + st.n + "개까지 왔어요. 도에서 몇 칸 떨어졌는지 느껴 보는 게 비결이에요."],
        "계이름 맞히기 " + st.score + "개! 너는 몇 개?");
      if (window.LeeshGameEvent && A.level("solfa") === "normal") LeeshGameEvent.submit("solfa", st.pts, f.panel); // 보컬오락실 이벤트 (2026-11-10, 보통만)
    }
    function start(isHard) {
      A.audio(); go.hidden = hard.hidden = true; f.hideResult();
      // 난이도 (2026-12-04): 쉬움 = 도·미·솔에서 시작해 5음(도~솔)까지 · 기회 5번 / 보통 = 예전 그대로(8음까지) / 어려움 = 예전 🔥 어려움(8음 + 반음)
      var L = A.level("solfa");
      isHard = L === "hard";
      POOL = isHard ? HARD : EASY;
      st = { n: isHard ? EASY.length : 3, cap: L === "easy" ? 5 : POOL.length, lives: L === "easy" ? 5 : 3, max: L === "easy" ? 5 : 3, score: 0, streak: 0, pts: 0, hard: isHard };
      build(); lives(); ask();
    }
    go.addEventListener("click", function () { start(false); });
    hard.addEventListener("click", function () { start(true); });
    again.addEventListener("click", function () { if (q && !q.lock) { q.lock = true; play(); } });
    return {
      lvHint: function (v) { return { easy: "도~솔 5음까지 · 기회 5번", normal: "도~높은 도 8음까지", hard: "8음 + 샵 · 플랫(반음)" }[v]; },
      level: function () { noteCheck(); evCheck(); },
      bestText: function (v) { return v + "개"; },
      stop: function () { var playing = st && go.hidden; timers.forEach(clearTimeout); timers = []; if (q) q.lock = true; go.hidden = hard.hidden = false; if (playing) end(true); }
    };
  })());

  /* ================================================================ 3. 밝은 소리 / 슬픈 소리 (장조·단조) */
  A.register("mood", (function () {
    var f = frame("mood", "화음을 듣고 밝은 소리(장조)인지 슬픈 소리(단조)인지 골라요. 10문제!");
    var r1 = row(), bright = btn("☀️ 밝은 소리"), sad = btn("🌧 슬픈 소리"), r2 = row(), go = btn("시작"), again = btn("🔁 다시 듣기", "game__btn--ghost");
    r1.appendChild(bright); r1.appendChild(sad);
    r2.appendChild(go); r2.appendChild(again);
    f.box.appendChild(r1); f.box.appendChild(r2);
    bright.disabled = sad.disabled = true;
    var st = null, q = null, timers = [];
    // 난이도: 쉬움 = 한 음씩 천천히 + 화음 / 보통 = 예전 그대로 / 어려움 = 한 번에 짧은 화음만 · 자리바꿈(전위)도 섞임
    function play() {
      var t = now() + 0.15, tri = [0, q.minor ? 3 : 4, 7], L = A.level("mood");
      if (L === "hard") {
        if (q.inv === 1) tri = [tri[1], tri[2], 12]; else if (q.inv === 2) tri = [tri[2], 12, 12 + tri[1]];
        tri.forEach(function (d) { A.tone(q.root + d, t, 0.9, 0.18); });
      } else {
        var gap = L === "easy" ? 0.55 : 0.35, at = L === "easy" ? 1.8 : 1.2;
        tri.forEach(function (d, i) { A.tone(q.root + d, t + i * gap, L === "easy" ? 0.8 : 0.6, 0.22); });
        tri.forEach(function (d) { A.tone(q.root + d, t + at, L === "easy" ? 1.6 : 1.3, 0.16); });
      }
      bright.disabled = sad.disabled = true;
      timers.push(setTimeout(function () { q.lock = false; bright.disabled = sad.disabled = false; }, L === "hard" ? 700 : L === "easy" ? 2100 : 1500));
    }
    function ask() {
      st.n++;
      q = { root: 55 + Math.floor(Math.random() * 12), minor: Math.random() < 0.5, inv: Math.floor(Math.random() * 3), lock: true };
      f.status.textContent = st.n + " / 10 · 잘 들어 보세요";
      [bright, sad].forEach(function (b) { b.classList.remove("is-right", "is-wrong"); });
      play();
    }
    function answer(minor, b) {
      if (!q || q.lock) return;
      q.lock = true;
      bright.disabled = sad.disabled = true;
      var ok = minor === q.minor;
      (q.minor ? sad : bright).classList.add("is-right");
      if (!ok) b.classList.add("is-wrong");
      if (ok) st.score++;
      f.status.textContent = (ok ? "정답! " : "아쉬워요. ") + (q.minor ? "가운데 음이 반음 낮은 단조라 슬프게 들려요." : "가운데 음이 높은 장조라 밝게 들려요.");
      timers.push(setTimeout(st.n >= 10 ? end : ask, 1500));
    }
    function end() {
      var nb = record("mood", st.score);
      go.hidden = false;
      A.result(f.panel, ["10문제 중 " + st.score + "개" + (nb && st.score ? " · 새 기록!" : ""), "노래의 분위기를 느끼는 귀예요. 감정 표현의 시작이에요."],
        "밝은 소리·슬픈 소리 " + st.score + "/10! 너도 맞혀 볼래?");
    }
    bright.addEventListener("click", function () { answer(false, bright); });
    sad.addEventListener("click", function () { answer(true, sad); });
    go.addEventListener("click", function () { A.audio(); go.hidden = true; f.hideResult(); st = { n: 0, score: 0 }; ask(); });
    again.addEventListener("click", function () { if (q && !q.lock) { q.lock = true; play(); } });
    return {
      lvHint: function (v) { return { easy: "한 음씩 천천히 들려줘요", normal: "보통", hard: "짧은 화음 한 번 · 자리바꿈" }[v]; },
      bestText: function (v) { return v + "/10"; },
      stop: function () { timers.forEach(clearTimeout); timers = []; if (q) q.lock = true; go.hidden = false; }
    };
  })());

  /* ================================================================ 5. 몇 박자? — 5단계 (원장님 2026-11-06 "3박 4박 둘뿐이라 재미없음")
     레벨 1 3박 · 4박 / 2 6/8박 / 3 셔플 · 스윙 / 4 엇박 / 5 변박(보스). 소리는 여기서 만든 비트뿐 (노래 없음, 예시곡은 글로만). */
  A.register("meter", (function () {
    var f = frame("meter", "레벨을 고르고 반주를 들어 보세요. 레벨마다 8문제!");
    function bass(t, v) { A.tone(45, t, 0.35, v || 0.45); }
    function chord(root, t, d, v) { A.tone(root + 4, t, d, v || 0.1); A.tone(root + 7, t, d, v || 0.1); }
    // 레벨마다: 고를 답(k · 버튼 글) + 소리 (play(k, t0, q) → 길이 초) + 안내
    var LEVELS = [
      { name: "레벨 1 · 3박 · 4박", opts: [["3", "3박 쿵짝짝"], ["4", "4박 쿵짝짝짝"]],
        tips: [["세는 법", "쿵이 몇 번마다 오나 세어 보세요. 3박은 왈츠, 4박은 행진곡 느낌"]],
        play: function (k, t, q) {
          var m = Number(k), beat = 60 / q.bpm, n = m * 3;
          for (var i = 0; i < n; i++) { if (i % m === 0) bass(t + i * beat); else chord(q.root, t + i * beat, beat * 0.4, 0.12); }
          return n * beat;
        } },
      { name: "레벨 2 · 6/8박", opts: [["3", "3박 쿵짝짝"], ["68", "6/8박 쿵따따 쿵따따"]],
        tips: [["세는 법", "\"하나둘셋 넷다섯여섯\" (1이랑 4를 세게)"], ["박수", "6개를 다 치되, 1과 4만 크게"],
               ["느낌", "\"쿵따따 쿵따따\" → 크게 2박으로 흔들리는 느낌"],
               ["예시곡", "Ed Sheeran 「Perfect」, Alicia Keys 「Fallin'」, The Weeknd 「Earned It」, Queen 「We Are the Champions」"],
               ["포인트", "3박(쿵짝짝)이랑 헷갈리지 않게 — 아래 \"비교해서 들어 보기\"로 둘을 번갈아 들어 보세요"]],
        play: function (k, t, q) {
          var bar = 1.9 + Math.random() * 0.3, i;
          if (k === "3") { var b3 = bar / 3; for (i = 0; i < 9; i++) { if (i % 3 === 0) bass(t + i * b3); else chord(q.root, t + i * b3, b3 * 0.45, 0.12); } }
          else { var e = bar / 6; for (i = 0; i < 18; i++) { var p = i % 6; if (p === 0) { bass(t + i * e); A.click(t + i * e, true); } else if (p === 3) { A.tone(52, t + i * e, 0.25, 0.3); A.click(t + i * e, true); } else A.click(t + i * e, false); } }
          return bar * 3;
        } },
      { name: "레벨 3 · 셔플 · 스윙", opts: [["s", "정박 똑-똑-똑-똑"], ["w", "스윙 따-안따 따-안따"]],
        tips: [["느낌", "4박인데 리듬이 튀는 박자"], ["박수", "\"따-안따 따-안따\"처럼 길게-짧게"],
               ["포인트", "똑같은 4박을 정박으로 한 번, 스윙으로 한 번 — 아래에서 비교해서 들어 보고, 내 노래도 두 가지로 불러 보세요"]],
        play: function (k, t, q) {
          var beat = 60 / q.bpm, off = k === "w" ? beat * 2 / 3 : beat / 2;
          for (var i = 0; i < 12; i++) {
            var at = t + i * beat;
            if (i % 2 === 0) bass(at, 0.4); else A.click(at, true);
            A.tone(q.root + 19, at, 0.08, 0.05);
            A.tone(q.root + 19, at + off, 0.06, k === "w" ? 0.07 : 0.05);
          }
          return 12 * beat;
        } },
      { name: "레벨 4 · 엇박 (당김음)", opts: [["on", "정박 (하나 · 둘 · 셋 · 넷)"], ["off", "엇박 (앤에서만)"]],
        tips: [["세는 법", "\"하나 앤 둘 앤 셋 앤 넷 앤\" → '앤'에서만 치기"], ["박수", "4박 노래에서 정박이 아니라 박 사이(앤)에만 박수"],
               ["예시곡", "요즘 K-pop 아이돌 곡 (엇박 가사가 많은 곡)"],
               ["포인트", "오디션곡에서 제일 많이 틀리는 부분이라 제일 중요해요! 낮은 쿵이 박, 짝(박수)이 어디 오나 들어 보세요"]],
        play: function (k, t, q) {
          var beat = 60 / q.bpm;
          for (var i = 0; i < 12; i++) {
            var at = t + i * beat;
            bass(at, i % 4 === 0 ? 0.4 : 0.25);
            A.click(k === "off" ? at + beat / 2 : at, true);
          }
          return 12 * beat;
        } },
      { name: "레벨 5 · 변박 (보스 스테이지)", opts: [["4", "4박"], ["5", "5박"], ["7", "7박"]],
        tips: [["5박", "「Take Five」, 「미션 임파서블」 테마 / \"하나둘셋 하나둘\"로 쪼개서 세기"],
               ["7박", "\"하나둘 하나둘 하나둘셋\"으로 쪼개서 세기"], ["포인트", "재미용 · 집중력용! 큰 쿵(마디 처음)부터 다음 큰 쿵까지 세어 보세요"]],
        play: function (k, t, q) {
          var m = Number(k), beat = 60 / q.bpm, groups = { 4: [0, 2], 5: [0, 3], 7: [0, 2, 4] }[m], n = m * 3;
          for (var i = 0; i < n; i++) {
            var p = i % m, at = t + i * beat;
            if (p === 0) { bass(at, 0.5); A.click(at, true); }
            else if (groups.indexOf(p) >= 0) { A.tone(52, at, 0.25, 0.28); A.click(at, false); }
            else chord(q.root, at, beat * 0.4, 0.1);
          }
          return n * beat;
        } }
    ];
    var lvRow = row(), tipBox = el("div", "g2__tips"), cmpRow = row(), ansRow = row(), r2 = row();
    var go = btn("시작"), again = btn("🔁 다시 듣기", "game__btn--ghost");
    r2.appendChild(go); r2.appendChild(again);
    [lvRow, tipBox, cmpRow, ansRow, r2].forEach(function (x) { f.box.appendChild(x); });
    lvRow.classList.add("g2__levels");
    var lv = 0, st = null, q = null, timers = [], ansBtns = [], lvBtns = [];
    LEVELS.forEach(function (L, i) {
      var b = btn(L.name, "game__btn--ghost g2__lv");
      b.addEventListener("click", function () { if (st && q && !q.done) stopAll(); choose(i); });
      lvRow.appendChild(b);
      lvBtns.push(b);
    });
    // 난이도: 빠르기 (쉬움 76~95 · 보통 92~127 · 어려움 116~145) · 어려움은 "다시 듣기" 없이 한 번만
    function mkQ(k) { var B = A.lv({ easy: [76, 20], normal: [92, 36], hard: [116, 30] }, "meter"); return { k: k, bpm: B[0] + Math.floor(Math.random() * B[1]), root: 57 + Math.floor(Math.random() * 6), lock: true }; }
    function choose(i) {
      lv = i;
      var L = LEVELS[i];
      lvBtns.forEach(function (b, j) { b.classList.toggle("is-on", j === i); var best = A.best("meter_l" + (j + 1)); b.title = best ? "최고 " + best + "/8" : ""; });
      tipBox.textContent = "";
      L.tips.forEach(function (t) { var p = el("p"); p.appendChild(el("b", null, t[0] + " ")); p.appendChild(document.createTextNode(t[1])); tipBox.appendChild(p); });
      cmpRow.textContent = "";
      cmpRow.appendChild(el("span", "g2__cmp", "비교해서 들어 보기:"));
      L.opts.forEach(function (o) {
        var b = btn("▶ " + o[1], "game__btn--ghost");
        b.addEventListener("click", function () { A.audio(); if (st && q && !q.lock) return; L.play(o[0], now() + 0.15, mkQ(o[0])); });
        cmpRow.appendChild(b);
      });
      ansRow.textContent = "";
      ansBtns = L.opts.map(function (o) {
        var b = btn(o[1]);
        b.disabled = true;
        b.addEventListener("click", function () { answer(o[0], b); });
        ansRow.appendChild(b);
        return b;
      });
      f.status.textContent = L.name + " · \"시작\"을 누르면 8문제가 나와요. 먼저 위에서 비교해서 들어 봐도 좋아요.";
      go.hidden = false;
      st = null; q = null;
    }
    function play() {
      var L = LEVELS[lv], len = L.play(q.k, now() + 0.2, q);
      ansBtns.forEach(function (b) { b.disabled = true; });
      timers.push(setTimeout(function () { q.lock = false; ansBtns.forEach(function (b) { b.disabled = false; }); f.status.textContent = st.n + " / 8 · 어느 박자였나요?"; }, Math.min(len, 4) * 1000 + 300));
    }
    function ask() {
      st.n++;
      var L = LEVELS[lv];
      q = mkQ(pick(L.opts)[0]);
      ansBtns.forEach(function (b) { b.classList.remove("is-right", "is-wrong"); });
      f.status.textContent = st.n + " / 8 · 잘 들어 보세요";
      play();
    }
    function answer(k, b) {
      if (!q || q.lock) return;
      q.lock = true;
      var L = LEVELS[lv];
      ansBtns.forEach(function (x) { x.disabled = true; });
      L.opts.forEach(function (o, i) { if (o[0] === q.k) ansBtns[i].classList.add("is-right"); });
      var right = L.opts.filter(function (o) { return o[0] === q.k; })[0][1];
      if (k !== q.k) b.classList.add("is-wrong"); else st.score++;
      f.status.textContent = (k === q.k ? "정답! " : "아쉬워요. ") + "정답은 " + right;
      timers.push(setTimeout(st.n >= 8 ? end : ask, 1400));
    }
    function end() {
      timers.forEach(clearTimeout);
      q.done = true;
      var nbL = record("meter_l" + (lv + 1), st.score);
      record("meter", st.score);
      go.hidden = false;
      var next = st.score >= 6 && lv < LEVELS.length - 1 ? "다음 레벨 도전! → " + LEVELS[lv + 1].name : st.score < 6 ? "6개 넘게 맞히면 다음 레벨로 가 보세요." : "보스 스테이지 클리어! 🎉";
      A.result(f.panel, [LEVELS[lv].name + " · 8문제 중 " + st.score + "개" + (nbL && st.score ? " · 새 기록!" : ""), next], "몇 박자? " + LEVELS[lv].name + " " + st.score + "/8!");
      choose(lv);
    }
    function stopAll() { timers.forEach(clearTimeout); timers = []; if (q) q.lock = true; }
    go.addEventListener("click", function () { A.audio(); go.hidden = true; f.hideResult(); st = { n: 0, score: 0 }; ask(); });
    again.addEventListener("click", function () {
      if (A.level("meter") === "hard") { f.status.textContent = "어려움은 한 번만 들려줘요. 집중해서 들어 보세요!"; return; }
      if (q && !q.lock) { q.lock = true; play(); }
    });
    choose(0);
    return {
      lvHint: function (v) { return { easy: "느린 빠르기", normal: "보통 빠르기", hard: "빠른 빠르기 · 다시 듣기 없음" }[v]; },
      bestText: function (v) { return v + "/8"; },
      stop: function () { stopAll(); go.hidden = false; }
    };
  })());

  /* ================================================================ 6. 음 맞추기 과녁 */
  A.register("target", (function () {
    var f = frame("target", "피아노가 음 하나를 치면 따라 불러서 과녁 가운데에 2초 머물러요. 5개 음, 가운데에 가까울수록 점수가 높아요.");
    var c = canvas(f.box, 240), r = row(), go = btn("🎤 시작"), again = btn("🔁 다시 듣기", "game__btn--ghost");
    r.appendChild(go); r.appendChild(again);
    f.box.appendChild(r);
    f.box.appendChild(micNote());
    var s = null, raf = 0, on = false;
    function draw(cents, hold) {
      var g = c.g, W = c.d.W, H = c.d.H, cx = W / 2, cy = H / 2;
      g.clearRect(0, 0, W, H);
      [100, 70, 40, 15].forEach(function (rr, i) {
        g.fillStyle = ["#F3D9C9", "#E7B9A7", "#D8957E", "#6E3B28"][i];
        g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      });
      g.fillStyle = "#2B2522"; g.font = "bold 15px \'Gmarket Sans\', sans-serif"; g.textAlign = "left";
      if (s && s.target != null) g.fillText((s.i + 1) + " / 5 · 목표 " + name(s.target), 12, 22);
      g.textAlign = "right"; g.fillText(s ? s.total + "점" : "", W - 12, 22);
      if (cents != null) {
        var y = cy + Math.max(-110, Math.min(110, -cents * 1.1));
        g.fillStyle = Math.abs(cents) < (s && s.tol || 35) ? "#2E6B45" : "#F2C14E";
        g.beginPath(); g.arc(cx, y, 11, 0, 7); g.fill();
        g.fillStyle = "#2B2522"; g.textAlign = "center"; g.font = "13px \'Gmarket Sans\', sans-serif";
        g.fillText(cents > 0 ? "조금 높아요 ↓" : cents < 0 ? "조금 낮아요 ↑" : "", cx, H - 10);
      }
      if (hold) { g.strokeStyle = "#2E6B45"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 108, -Math.PI / 2, -Math.PI / 2 + Math.min(1, hold / (s && s.need || 2)) * Math.PI * 2); g.stroke(); }
    }
    function playTarget() { var t = now() + 0.1; A.tone(s.target, t, 1.0, 0.3); s.listenFrom = performance.now() + 1200; }
    function next() {
      if (s.i >= 5) return end();
      s.target = s.base + pick([0, 2, 4, 5, 7, 9]);
      s.hold = 0; s.sum = 0; s.n = 0; s.t0 = performance.now(); s.out = 0; s.wait = false;
      f.status.textContent = "잘 듣고, 소리가 끝나면 따라 '아~'";
      playTarget();
    }
    function tick() {
      if (!on) return;
      var t = performance.now(), r = A.listen(), cents = null, dt = Math.min(0.1, (t - (s.last || t)) / 1000);
      s.last = t;
      if (t > s.listenFrom && r.st != null) {
        cents = Math.round(fold(r.st - s.target) * 100);
        if (Math.abs(cents) < s.tol) { s.hold += dt; s.sum += Math.abs(cents); s.n++; s.out = 0; }
        else { s.out += dt; if (s.out > 0.3) s.hold = Math.max(0, s.hold - dt * 2); }
      }
      draw(cents, s.hold);
      if (s.wait) { raf = requestAnimationFrame(tick); return; } // between notes: count each note once
      if (s.hold >= s.need) {
        s.wait = true;
        var pts = Math.max(30, 100 - Math.round(s.sum / Math.max(1, s.n)));
        s.total += pts; s.i++;
        f.status.textContent = "명중! " + pts + "점";
        s.listenFrom = Infinity;
        setTimeout(function () { if (on) next(); }, 900);
      } else if (t - s.t0 > 11000) {
        s.wait = true;
        s.i++;
        f.status.textContent = "시간이 지났어요. 다음 음!";
        s.listenFrom = Infinity;
        setTimeout(function () { if (on) next(); }, 900);
      }
      raf = requestAnimationFrame(tick);
    }
    function end() {
      on = false; cancelAnimationFrame(raf); A.closeMic();
      var nb = record("target", s.total);
      go.hidden = false;
      draw(null, 0);
      A.result(f.panel, [s.total + "점 / 500" + (nb && s.total ? " · 새 기록!" : ""), s.total >= 400 ? "음정이 아주 정확해요! 🎯" : "음을 듣고 속으로 먼저 불러 본 뒤 소리를 내면 더 정확해져요."],
        "음 맞추기 과녁 " + s.total + "점! 🎯");
    }
    go.addEventListener("click", function () {
      go.hidden = true; f.hideResult(); on = true;
      calibrate(f.status, function (base) {
        // 난이도: 과녁 넓이 · 버티는 시간 (쉬움 ±50센트 1.5초 / 보통 ±35센트 2초 / 어려움 ±20센트 2.5초)
        var T = A.lv({ easy: [50, 1.5], normal: [35, 2], hard: [20, 2.5] }, "target");
        s = { base: base - 2, i: 0, total: 0, tol: T[0], need: T[1] };
        next();
        raf = requestAnimationFrame(tick);
      }, function () { return on; });
    });
    again.addEventListener("click", function () { if (s && on && s.target != null) playTarget(); });
    return {
      show: function () { c.d.fit(); draw(null, 0); },
      lvHint: function (v) { return { easy: "과녁 넓게 · 1.5초", normal: "보통", hard: "과녁 좁게 · 2.5초" }[v]; },
      bestText: function (v) { return v + "점"; },
      stop: function () { on = false; cancelAnimationFrame(raf); A.closeMic(); go.hidden = false; }
    };
  })());

  /* ================================================================ 7. 음계 계단 오르기 (내 음역대) */
  A.register("stairs", (function () {
    var f = frame("stairs", "편한 음에서 시작해서 도레미파솔라시도로 한 칸씩 불러요. 어디까지 가는지가 내 음역대예요.");
    var steps = el("div", "g2__stairs"), r = row(), up = btn("⬆ 위로 오르기"), down = btn("⬇ 아래로 내려가기", "game__btn--ghost");
    f.box.appendChild(steps);
    r.appendChild(up); r.appendChild(down);
    f.box.appendChild(r);
    f.box.appendChild(micNote());
    var UP = [2, 2, 1, 2, 2, 2, 1], DOWN = [1, 2, 2, 2, 1, 2, 2], s = null, raf = 0, on = false, MAX = 15;
    function build(dir) {
      steps.textContent = "";
      for (var i = 0; i <= MAX; i++) {
        var b = el("span", "g2__step");
        b.style.height = (14 + (dir < 0 ? MAX - i : i) * 6) + "px";
        steps.appendChild(b);
      }
    }
    function mark() {
      Array.prototype.forEach.call(steps.children, function (b, i) {
        b.className = "g2__step" + (i < s.k ? " is-done" : i === s.k ? " is-now" : "");
        b.textContent = i === s.k ? "🙂" : i <= s.k ? name(s.notes[i]) : "";
      });
    }
    function target() { return s.notes[s.k]; }
    function playStep() { A.tone(target(), now() + 0.1, 0.9, 0.3); s.from = performance.now() + 1100; s.hold = 0; s.t0 = performance.now(); s.wait = false; }
    function tick() {
      if (!on) return;
      var r = A.listen(), t = performance.now(), cents = null, dt = Math.min(0.1, (t - (s.last || t)) / 1000);
      s.last = t;
      if (t > s.from && r.st != null) {
        cents = (r.st - target()) * 100;
        if (Math.abs(cents) < s.tol) s.hold += dt;
      }
      f.status.textContent = name(target()) + " 을(를) 불러요 · " + (cents == null ? "…" : Math.abs(cents) < s.tol ? "좋아요!" : cents > 0 ? "조금 높아요" : "조금 낮아요");
      if (s.wait) { raf = requestAnimationFrame(tick); return; } // the next step's note is about to play
      if (s.hold >= s.need) {
        if (s.k >= MAX) return end();
        s.k++;
        s.wait = true;
        mark();
        s.from = Infinity;
        setTimeout(function () { if (on) playStep(); }, 300);
      } else if (t - s.t0 > 7500) return end();
      raf = requestAnimationFrame(tick);
    }
    function start(dir) {
      up.hidden = down.hidden = true; f.hideResult(); on = true;
      calibrate(f.status, function (base) {
        // 난이도: 맞았다고 보는 넓이 · 버티는 시간 (쉬움 ±90센트 0.5초 / 보통 ±60센트 0.7초 / 어려움 ±35센트 1초)
        var T = A.lv({ easy: [90, 0.5], normal: [60, 0.7], hard: [35, 1] }, "stairs");
        s = { dir: dir, k: 0, notes: [base], tol: T[0], need: T[1] };
        for (var i = 0; i < MAX; i++) s.notes.push(s.notes[i] + dir * (dir > 0 ? UP : DOWN)[i % 7]);
        build(dir); mark(); playStep();
        raf = requestAnimationFrame(tick);
      }, function () { return on; });
    }
    function end() {
      on = false; cancelAnimationFrame(raf); A.closeMic();
      up.hidden = down.hidden = false;
      var reached = s.notes[s.k > 0 && s.hold < s.need ? s.k - 1 : s.k], key = s.dir > 0 ? "stairs" : "stairsdown";
      var climbed = s.hold >= s.need ? s.k : Math.max(0, s.k - 1), nb = record(key, climbed);
      A.result(f.panel, [climbed + "칸 " + (s.dir > 0 ? "올라갔어요" : "내려갔어요") + (nb && climbed ? " · 새 기록!" : ""),
        "편한 음 " + A.noteName(s.notes[0]) + "에서 " + (s.dir > 0 ? "위로 " : "아래로 ") + A.noteName(reached) + "까지 깨끗하게 냈어요.",
        "억지로 밀어 올리지 말고, 편하게 나는 곳까지가 지금의 음역대예요. 레슨에서 넓혀 가요."],
        "음계 계단 " + climbed + "칸! 내 음역대는 " + A.noteName(reached) + "까지 🎵");
    }
    up.addEventListener("click", function () { start(1); });
    down.addEventListener("click", function () { start(-1); });
    return {
      show: function () { if (!s) build(1); },
      lvHint: function (v) { return { easy: "넉넉하게 · 0.5초", normal: "보통", hard: "정확하게 · 1초" }[v]; },
      bestText: function (v) { return "위로 " + v + "칸"; },
      stop: function () { on = false; cancelAnimationFrame(raf); A.closeMic(); up.hidden = down.hidden = false; }
    };
  })());

  /* ================================================================ 8. 사이렌 따라 그리기 */
  A.register("siren", (function () {
    var f = frame("siren", "낮게→높게→낮게 그려진 선을 목소리로 따라 그려요. 레슨 워밍업 '사이렌' 연습이에요.");
    var c = canvas(f.box, 260), opts = el("div", "game__row g2__opts"), r = row(), go = btn("🎤 시작");
    opts.innerHTML = '<label><input type="radio" name="sirenh" value="7" checked> 5도 (쉬움)</label><label><input type="radio" name="sirenh" value="12"> 1옥타브</label><label><input type="radio" name="sirenh" value="15"> 1옥타브 반</label>';
    f.box.appendChild(opts);
    r.appendChild(go);
    f.box.appendChild(r);
    f.box.appendChild(micNote());
    var s = null, raf = 0, on = false, DUR = 8;
    function curve(t) { return s.low + s.h * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t / DUR))), 1.4); }
    function y(st) { return c.d.H - 20 - (st - (s.low - 2)) / (s.h + 4) * (c.d.H - 40); }
    function draw(t) {
      var g = c.g, W = c.d.W, H = c.d.H;
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#FBF3E4"; g.fillRect(0, 0, W, H);
      if (!s) return;
      g.strokeStyle = "rgba(110,59,40,.25)"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath();
      for (var x = 0; x <= W; x += 4) { var st = curve(x / W * DUR); if (x) g.lineTo(x, y(st)); else g.moveTo(x, y(st)); }
      g.stroke();
      g.strokeStyle = "#6E3B28"; g.lineWidth = 3; g.beginPath();
      var started = false;
      s.trace.forEach(function (p) { if (p.st == null) { started = false; return; } var px = p.t / DUR * W, py = y(p.st); if (started) g.lineTo(px, py); else { g.moveTo(px, py); started = true; } });
      g.stroke();
      if (t != null) { g.strokeStyle = "#F2C14E"; g.lineWidth = 2; g.beginPath(); g.moveTo(t / DUR * W, 0); g.lineTo(t / DUR * W, H); g.stroke(); }
      g.fillStyle = "#2B2522"; g.font = "bold 14px \'Gmarket Sans\', sans-serif"; g.textAlign = "left";
      g.fillText(s.count != null ? s.count : t != null ? Math.round(100 * s.hit / Math.max(1, s.n)) + "%" : "", 12, 22);
    }
    function tick() {
      if (!on) return;
      var t = (performance.now() - s.t0) / 1000;
      if (t < 0) { s.count = String(Math.ceil(-t)); draw(null); raf = requestAnimationFrame(tick); return; }
      s.count = null;
      var r = A.listen(), st = r.st == null ? null : curve(t) + fold(r.st - curve(t));
      s.trace.push({ t: t, st: st });
      s.n++;
      if (st != null && Math.abs(st - curve(t)) < s.tol) s.hit++;
      draw(t);
      if (t >= DUR) return end();
      raf = requestAnimationFrame(tick);
    }
    function end() {
      on = false; cancelAnimationFrame(raf); A.closeMic();
      go.hidden = false;
      var pct = Math.round(100 * s.hit / Math.max(1, s.n)), nb = record("siren", pct);
      A.result(f.panel, ["따라 그리기 " + pct + "%" + (nb && pct ? " · 새 기록!" : ""), pct >= 70 ? "부드럽게 잘 이어졌어요! 높이를 올려서 도전해 보세요." : "끊기지 않게, 미끄럼틀 타듯 '우~' 소리로 해 보세요."],
        "사이렌 따라 그리기 " + pct + "%!");
    }
    go.addEventListener("click", function () {
      go.hidden = true; f.hideResult(); on = true;
      calibrate(f.status, function (base) {
        c.d.fit();
        // 난이도: 선에서 벗어나도 되는 넓이 (쉬움 ±2.5반음 / 보통 ±1.5반음 / 어려움 ±0.9반음)
        s = { low: base - 3, h: Number(f.box.querySelector("[name=sirenh]:checked").value), trace: [], n: 0, hit: 0, t0: performance.now() + 3000, count: "3", tol: A.lv({ easy: 2.5, normal: 1.5, hard: 0.9 }, "siren") };
        A.tone(s.low, now() + 0.1, 1.2, 0.3);
        f.status.textContent = "첫 음 " + name(s.low) + "에서 시작! 노란 선을 따라 '우~'";
        raf = requestAnimationFrame(tick);
      }, function () { return on; });
    });
    return {
      show: function () { c.d.fit(); draw(null); },
      lvHint: function (v) { return { easy: "선 넓게", normal: "보통", hard: "선 좁게" }[v]; },
      bestText: function (v) { return v + "%"; },
      stop: function () { on = false; cancelAnimationFrame(raf); A.closeMic(); go.hidden = false; }
    };
  })());

  /* ================================================================ 9. 작게→크게 (크레셴도) */
  A.register("cresc", (function () {
    var f = frame("cresc", "선을 따라 소리를 점점 크게, 다시 점점 작게 내요. 강약 조절 연습이에요.");
    var c = canvas(f.box, 220), r = row(), go = btn("🎤 시작");
    r.appendChild(go);
    f.box.appendChild(r);
    f.box.appendChild(micNote());
    var s = null, raf = 0, on = false, DUR = 8;
    function guide(t) { var x = t / DUR; return x < 0.5 ? 0.1 + 1.6 * x : 0.9 - 1.6 * (x - 0.5); }
    function level(rms) { var db = 20 * Math.log10(Math.max(1e-5, rms)); return Math.max(0, Math.min(1, (db - (s.top - 30)) / 30)); }
    function draw(t) {
      var g = c.g, W = c.d.W, H = c.d.H;
      g.fillStyle = "#FBF3E4"; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(110,59,40,.18)"; g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= W; x += 4) g.lineTo(x, H - guide(x / W * DUR) * (H - 20));
      g.lineTo(W, H); g.fill();
      if (!s) return;
      g.strokeStyle = "#6E3B28"; g.lineWidth = 3; g.beginPath();
      s.trace.forEach(function (p, i) { var px = p.t / DUR * W, py = H - p.v * (H - 20); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
      g.stroke();
      g.fillStyle = "#2B2522"; g.font = "bold 14px \'Gmarket Sans\', sans-serif";
      g.fillText(s.phase === "max" ? "제일 큰 소리로 '아!'" : t != null ? (t < DUR / 2 ? "점점 크게 ↗" : "점점 작게 ↘") : "", 12, 22);
    }
    function tick() {
      if (!on) return;
      var r = A.listen(), t = (performance.now() - s.t0) / 1000;
      if (s.phase === "max") {
        if (r.rms > 0.02) s.peak = Math.max(s.peak, 20 * Math.log10(r.rms));
        if (t > 2) { s.top = s.peak > -60 ? s.peak : -15; s.phase = "go"; s.t0 = performance.now() + 1500; f.status.textContent = "좋아요! 이제 아주 작게 시작해서 선을 따라가요."; }
        draw(null);
      } else if (t >= 0) {
        s.v = s.v * 0.8 + level(r.rms) * 0.2;
        s.trace.push({ t: t, v: s.v });
        s.n++;
        if (Math.abs(s.v - guide(t)) < s.tol) s.hit++;
        draw(t);
        if (t >= DUR) return end();
      }
      raf = requestAnimationFrame(tick);
    }
    function end() {
      on = false; cancelAnimationFrame(raf); A.closeMic();
      go.hidden = false;
      var pct = Math.round(100 * s.hit / Math.max(1, s.n)), nb = record("cresc", pct);
      A.result(f.panel, ["강약 조절 " + pct + "%" + (nb && pct ? " · 새 기록!" : ""), "크게 할 때도 목이 아니라 호흡으로! 작게 할 때도 소리가 끊기지 않게."], "작게→크게 " + pct + "%!");
    }
    go.addEventListener("click", function () {
      go.hidden = true; f.hideResult(); on = true;
      A.audio();
      f.status.textContent = "마이크를 켜는 중…";
      A.openMic().then(function () {
        c.d.fit();
        // 난이도: 선에서 벗어나도 되는 넓이 (쉬움 0.25 / 보통 0.15 / 어려움 0.09)
        s = { phase: "max", peak: -100, t0: performance.now(), trace: [], n: 0, hit: 0, v: 0, tol: A.lv({ easy: 0.25, normal: 0.15, hard: 0.09 }, "cresc") };
        f.status.textContent = "먼저 2초 동안 제일 큰 소리로 '아!' (크기를 맞춰요)";
        raf = requestAnimationFrame(tick);
      }, function () { go.hidden = false; f.status.textContent = LeeshArcade.micHelp(); });
    });
    return {
      show: function () { c.d.fit(); draw(null); },
      lvHint: function (v) { return { easy: "선 넓게", normal: "보통", hard: "선 좁게" }[v]; },
      bestText: function (v) { return v + "%"; },
      stop: function () { on = false; cancelAnimationFrame(raf); A.closeMic(); go.hidden = false; }
    };
  })());

  /* ================================================================ 11. 리듬 메아리 */
  A.register("echo", (function () {
    var f = frame("echo", "리듬을 한 마디 들려줘요. 다음 마디에 똑같이 두드려요. 맞힐수록 리듬이 복잡해져요.");
    var pad = el("button", "rhythm__pad g2__pad", "TAP"), r = row(), go = btn("시작");
    pad.type = "button";
    f.box.appendChild(el("p", "g2__lives"));
    f.box.appendChild(pad);
    r.appendChild(go);
    f.box.appendChild(r);
    f.box.appendChild(el("p", "game__note", "PC는 스페이스바로도 돼요."));
    var st = null, run = null, raf = 0, BPM = 90, Q = 60 / BPM, E = Q / 2, TOL = 0.13;
    function lives() { f.box.querySelector(".g2__lives").textContent = st ? "♥".repeat(st.lives) + "♡".repeat(Math.max(0, st.max - st.lives)) + " · " + st.level + "단계" : ""; }
    function pattern(level) {
      var hits = Math.min(7, 3 + Math.floor(level / 2)), slots = level < 3 ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
      var p = [0], rest = shuffle(slots.filter(function (x) { return x; }));
      while (p.length < Math.min(hits, slots.length) && rest.length) p.push(rest.pop());
      return p.sort(function (a, b) { return a - b; });
    }
    function round() {
      var a = A.audio(), t0 = a.currentTime + 0.3, pat = pattern(st.level);
      for (var i = 0; i < 12; i++) A.click(t0 + i * Q, i % 4 === 0 && i < 4);
      pat.forEach(function (k) { A.tone(84, t0 + 4 * Q + k * E, 0.12, 0.35); });
      run = { pat: pat, t0: t0, user: t0 + 8 * Q, taps: [], lat: a.outputLatency || a.baseLatency || 0 };
      (function tick() {
        if (!run) return;
        var tt = A.audio().currentTime - run.lat;
        f.status.textContent = tt < run.t0 + 4 * Q ? "준비… " + (4 - Math.floor((tt - run.t0) / Q)) : tt < run.user ? "👂 들어요" : "👆 따라 해요!";
        if (tt > run.user + 8 * E + 0.25) return check();
        raf = requestAnimationFrame(tick);
      })();
    }
    function tap() {
      if (!run) return;
      var tt = A.audio().currentTime - run.lat;
      A.tone(84, A.audio().currentTime, 0.08, 0.2);
      pad.classList.remove("is-hit"); void pad.offsetWidth; pad.classList.add("is-hit");
      if (tt > run.user - 0.2) run.taps.push((tt - run.user) / E);
    }
    function check() {
      var pat = run.pat, taps = run.taps.slice(), ok = 0;
      pat.forEach(function (k) {
        var i = taps.findIndex(function (x) { return Math.abs(x - k) * E < TOL; });
        if (i >= 0) { ok++; taps.splice(i, 1); }
      });
      run = null;
      var pass = ok === pat.length && !taps.length;
      if (pass) { st.level++; f.status.textContent = "완벽해요! 다음 단계"; }
      else { st.lives--; f.status.textContent = "아쉬워요. " + pat.length + "번 중 " + ok + "번 맞았어요" + (taps.length ? " (더 누른 것 " + taps.length + "번)" : ""); }
      lives();
      if (st.lives <= 0) return setTimeout(end, 900);
      setTimeout(function () { if (st) round(); }, 1400);
    }
    function end() {
      if (!st) return; // 창을 닫은 뒤에 남은 타이머
      var lv = st.level - 1, nb = record("echo", lv);
      go.hidden = false;
      A.result(f.panel, [lv + "단계 통과" + (nb && lv ? " · 새 기록!" : ""), "리듬을 속으로 '쿵 따 쿵'처럼 소리 내어 외우면 쉬워져요."], "리듬 메아리 " + lv + "단계! 🥁");
      st = null;
    }
    // 난이도: 빠르기 · 판정 · 기회 (쉬움 80 · ±0.18초 · 5번 / 보통 90 · ±0.13초 · 3번 / 어려움 104 · ±0.09초 · 3번, 3단계부터)
    go.addEventListener("click", function () {
      var P = A.lv({ easy: [80, 0.18, 5, 1], normal: [90, 0.13, 3, 1], hard: [104, 0.09, 3, 3] }, "echo");
      BPM = P[0]; Q = 60 / BPM; E = Q / 2; TOL = P[1];
      A.audio(); go.hidden = true; f.hideResult(); st = { level: P[3], start: P[3], lives: P[2], max: P[2] }; lives(); round();
    });
    pad.addEventListener("pointerdown", function (e) { e.preventDefault(); tap(); });
    window.addEventListener("keydown", function (e) { if (A.current() === "echo" && e.code === "Space" && run) { e.preventDefault(); if (!e.repeat) tap(); } });
    return {
      lvHint: function (v) { return { easy: "느리게 · 판정 넉넉 · 기회 5번", normal: "보통", hard: "빠르게 · 판정 엄격 · 3단계부터" }[v]; },
      bestText: function (v) { return v + "단계"; },
      stop: function () { cancelAnimationFrame(raf); run = null; st = null; go.hidden = false; }
    };
  })());

  /* ================================================================ 12. 4줄 리듬 게임 (펌프처럼: 곡 11개(장르 11가지, 2026-12-08) · 난이도 4단계 · 롱노트, 원장님 2026-12-01) */
  // 곡은 모두 이 파일에서 직접 만든 연주(코드 진행 · 베이스 · 멜로디 · 드럼)예요. 남의 노래는 안 씀.
  var TRACKS = [
    { id: "sunny", name: "Sunny Step", genre: "팝", bpm: 112, seed: 11, key: 60, bars: 32,
      prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], lead: "triangle", color: "#F2C14E" },
    { id: "funk", name: "Midnight Funk", genre: "펑크", bpm: 118, seed: 23, key: 57, bars: 32,
      prog: [[0, 3, 7, 10], [5, 9, 12, 15], [3, 7, 10, 14], [7, 11, 14, 17]], lead: "square", color: "#9CC5A1" },
    { id: "neon", name: "Neon Rush", genre: "EDM", bpm: 128, seed: 37, key: 53, bars: 36,
      prog: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], lead: "sawtooth", color: "#7FB7E6" },
    { id: "boss", name: "Final Stage", genre: "보스", bpm: 150, seed: 53, key: 62, bars: 40,
      prog: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [7, 11, 14]], lead: "square", color: "#E7867A" },
    // 장르 더하기 (학생 의견 2026-12-08): 아래 곡은 style 규칙(styleStep)으로 드럼 · 베이스 · 반주를 만듦. 모두 직접 만든 연주.
    { id: "ballad", name: "Winter Letter", genre: "발라드", bpm: 76, seed: 71, key: 60, bars: 22, intro: 2, style: "ballad", dense: 0.8,
      scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], lead: "triangle", pad: ["sine", 0.07, 12, 12], color: "#C9B6E4" },
    { id: "rock", name: "Garage Shout", genre: "록", bpm: 144, seed: 83, key: 52, bars: 38, style: "rock",
      scale: [0, 3, 5, 7, 10, 12, 15, 17, 19], prog: [[0, 7, 12], [8, 15, 20], [3, 10, 15], [10, 17, 22]], lead: "sawtooth", pad: ["sawtooth", 0.045, 1.6, 1.3], color: "#D96C5F" },
    { id: "hiphop", name: "Boom Bap Alley", genre: "힙합", bpm: 92, seed: 97, key: 57, bars: 24, intro: 2, style: "hiphop", swing: [2, 1, 0.3],
      prog: [[0, 3, 7, 10], [8, 12, 15, 19], [5, 8, 12, 15], [7, 10, 14, 17]], lead: "square", pad: ["triangle", 0.07, 13, 6], color: "#8E9AAF" },
    { id: "trot", name: "Ppongjjak Express", genre: "트로트", bpm: 136, seed: 101, key: 57, bars: 36, style: "trot",
      scale: [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19], prog: [[0, 3, 7], [5, 8, 12], [7, 11, 14], [0, 3, 7]], lead: "square", pad: ["square", 0.03, 1.1, 1.1], color: "#E58FB1" },
    { id: "latin", name: "Tropical Fiesta", genre: "라틴", bpm: 104, seed: 113, key: 59, bars: 28, intro: 2, style: "latin",
      prog: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], lead: "triangle", pad: ["triangle", 0.06, 1.3, 1.3], color: "#F29E4C" },
    { id: "swing", name: "Swing Cat", genre: "재즈 스윙", bpm: 138, seed: 127, key: 58, bars: 36, style: "swing", swing: [4, 2, 0.67], grid: 2, dense: 1.25,
      scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], prog: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 13, 16, 19]], lead: "triangle", pad: ["sine", 0.07, 2.2, 2.2], color: "#B9A27A" },
    { id: "city", name: "City Lights", genre: "시티팝 · 디스코", bpm: 120, seed: 131, key: 60, bars: 32, style: "disco",
      scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], prog: [[5, 9, 12, 16], [7, 11, 14, 17], [4, 7, 11, 14], [9, 12, 16, 19]], lead: "triangle", pad: ["sine", 0.06, 3, 1.4], color: "#6EC6C0" }
  ];
  var LEVELS = [
    { id: "easy", name: "쉬움", lv: 3, travel: 1.8, step: 4, double: 0, hold: false, trill: false },
    { id: "normal", name: "보통", lv: 6, travel: 1.45, step: 2, double: 0.12, hold: false, trill: false },
    { id: "hard", name: "어려움", lv: 10, travel: 1.15, step: 1, double: 0.25, hold: true, trill: false },
    { id: "crazy", name: "지옥", lv: 14, travel: 0.95, step: 1, double: 0.4, hold: true, trill: true }
  ];
  /** 새 장르의 한 칸(16분음표): 드럼(k 킥 · s 스네어 · h 하이햇 · o 열린 하이햇 · r 림 · c 박수) · 베이스 · 반주. */
  function styleStep(tr, i, b, p, ch, light, last, nextRoot) {
    var d = [], bass = null, bl = 0, chord = null, arp = null, cho = p.indexOf("chorus") === 0, root = tr.key - 24 + ch[0];
    function on() { for (var k = 0; k < arguments.length; k++) if (arguments[k] === i) return true; return false; }
    switch (tr.style) {
      case "ballad": // 느린 8비트 + 피아노처럼 코드 음을 하나씩
        if (on(0, 8) || (cho && i === 7)) d.push("k");
        if (on(4, 12)) d.push(cho ? "s" : "r");
        if (i % 2 === 0) d.push("h");
        if (on(0, 8)) { bass = root; bl = 6; }
        if (cho && i === 14) { bass = root + 7; bl = 1.8; }
        if (i === 0) chord = ch;
        if (i % 2 === 0) arp = tr.key + ch[[0, 1, 2, 1, 0, 2, 1, 2][i / 2] % ch.length] + (i === 8 ? 12 : 0);
        break;
      case "rock": // 8비트 록: 파워 코드 + 8분음표 베이스
        if (on(0, 8, 10) || (cho && i === 6)) d.push("k");
        if (on(4, 12)) d.push("s");
        if (i % 2 === 0) d.push(cho && i === 0 ? "o" : "h");
        if (i % 2 === 0) { bass = root; bl = 1.6; }
        if (cho ? on(0, 3, 6, 8, 11, 14) : on(0, 8)) chord = ch;
        break;
      case "hiphop": // 붐뱁: 느긋한 킥 + 박수 섞인 스네어
        if (b % 2 === 0 ? on(0, 7, 10) : on(0, 3, 10, 11)) { d.push("k"); bass = root; bl = 3; }
        if (on(4, 12)) { d.push("s"); d.push("c"); }
        if (i % 2 === 0 || (i === 15 && b % 2 === 1)) d.push("h");
        if (cho && i === 14) d.push("o");
        if (i === 0 || (cho && i === 8)) chord = ch;
        break;
      case "trot": // 뽕짝: 쿵(베이스) 짝(코드) 쿵 짝
        if (i % 8 === 0) { d.push("k"); bass = root; bl = 3; }
        if (i % 8 === 4) { d.push("s"); bass = root - 5; bl = 3; }
        if (i % 4 === 2) { d.push("h"); chord = ch; }
        if (cho && i % 4 === 0) d.push("h");
        if (cho && i === 15) d.push("s");
        break;
      case "latin": // 뎀보우 리듬 (쿵 . . 따 쿵 . 따 .)
        if (i % 4 === 0) d.push("k");
        if (on(3, 6, 11, 14)) d.push("s");
        if (i % 2 === 0 || cho) d.push("h");
        if (on(0, 8)) { bass = root; bl = 2.5; }
        if (on(3, 11)) { bass = root + 7; bl = 2.5; }
        if (on(6, 14)) { bass = root + 12; bl = 1.8; }
        if (cho ? on(2, 6, 10, 14) : on(0, 6)) chord = ch;
        break;
      case "swing": // 스윙: 라이드 심벌 + 걸어가는 베이스
        if (i % 4 === 0 || i % 8 === 6) d.push("h");
        if (i % 8 === 4) d.push("r");
        if (i === 0) d.push("k");
        if ((b % 4 === 3 && i === 14) || (cho && b % 2 === 1 && i === 6)) d.push("s");
        if (i % 4 === 0) { bass = [root, root + ch[1] - ch[0], root + ch[2] - ch[0], nextRoot - 1][i / 4]; bl = 3.4; }
        if (i === 6 || (cho && i === 14)) chord = ch;
        break;
      case "disco": // 네 박 킥 + 엇박 열린 하이햇 + 옥타브 베이스
        if (i % 4 === 0) d.push("k");
        if (on(4, 12)) { d.push("s"); d.push("c"); }
        if (i % 4 === 2) d.push("o");
        if (cho && i % 2 === 1) d.push("h");
        if (i % 2 === 0) { bass = root + (i % 4 === 2 ? 12 : 0); bl = 1.6; }
        if (i === 0 || (cho ? on(3, 6, 11, 14) : on(6, 14))) chord = ch;
        break;
    }
    if (light) { // 인트로 앞쪽: 드럼은 가볍게, 베이스는 첫 박만
      d = d.filter(function (k) { return k === "h" || k === "r" || k === "o"; });
      if (i !== 0) bass = null; else bl = Math.max(bl, 6);
    }
    if (p === "break") { if (i >= 8) d = []; bass = null; chord = null; arp = null; }
    if (last && i > 0) { d = []; bass = null; chord = null; arp = null; }
    return { d: d, bass: bass, bl: bl, chord: chord, arp: arp };
  }
  /** 곡 하나의 악보: 16분음표 칸마다 드럼 · 베이스 · 코드 · 멜로디. 같은 씨앗이면 늘 같은 곡. */
  function compose(tr) {
    var seed = tr.seed;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var bars = tr.bars, steps = bars * 16, ev = [], mel = [], IN = tr.intro || 4, dn = tr.dense || 1;
    // 구간: 인트로 4 · 벌스 · 후렴 · 쉬는 2마디 · 후렴 · 끝 2마디
    function part(b) {
      if (b < IN) return "intro";
      if (b >= bars - 2) return "outro";
      var mid = Math.floor((bars - IN - 2) / 2) + IN;
      if (b < mid - 4) return "verse";
      if (b < mid) return "chorus";
      if (b < mid + 2) return "break";
      return "chorus2";
    }
    // 2마디 리듬 모티프(16칸 × 2) — 구간마다 하나씩 만들어 되풀이 (+ 살짝 바꾸기)
    function motif(dense) {
      var m = [];
      for (var i = 0; i < 32; i++) {
        var strong = i % 4 === 0 ? 0.85 : i % 2 === 0 ? 0.45 : 0.15;
        m.push(rnd() < strong * dense ? (rnd() < 0.25 && i % 2 === 0 ? 2 : 1) : 0);
      }
      m[0] = 1;
      return m;
    }
    var motifs = { verse: motif(0.75 * dn), chorus: motif(1.15 * dn), chorus2: motif(1.3 * dn) };
    var scale = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19]; // 자연단음계 기준 (밝은 곡은 아래서 바꿈)
    if (tr.id === "sunny") scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
    if (tr.scale) scale = tr.scale;
    var prevNote = 7;
    for (var b = 0; b < bars; b++) {
      var p = part(b), ch = tr.prog[b % tr.prog.length];
      for (var i = 0; i < 16; i++) {
        var s = b * 16 + i, d = [], st = null;
        if (tr.style) {
          st = styleStep(tr, i, b, p, ch, p === "intro" && b < IN / 2, p === "outro" && b === bars - 1, tr.key - 24 + tr.prog[(b + 1) % tr.prog.length][0]);
          d = st.d;
        }
        // 드럼
        if (!st && (p !== "break" || i < 8)) {
          if (i % 4 === 0 && (p !== "intro" || i === 0 || b >= 2)) d.push("k");
          if (tr.id === "funk" && (i === 10 || i === 3)) d.push("k");
          if (tr.id === "neon" && p.indexOf("chorus") === 0 && i % 4 === 0) d.push("k");
          if (i % 8 === 4 && p !== "intro") d.push("s");
          if (p !== "intro" || b >= 2) d.push(i % 2 === 0 || tr.bpm >= 128 || p.indexOf("chorus") === 0 ? "h" : "");
          if (p === "outro" && b === bars - 1 && i > 0) d = [];
        }
        if (p === "break" && b % 2 === 1 && i >= 8 && i % 2 === 0) d.push("s"); // 쉬는 구간 끝 스네어 몰아치기
        // 베이스 · 코드
        var bass = null, chord = null;
        if (st) { bass = st.bass; chord = st.chord; }
        else if (p !== "break" && !(p === "outro" && b === bars - 1 && i > 0)) {
          if (tr.id === "funk" ? [0, 3, 6, 10, 12, 14].indexOf(i) >= 0 : i % 4 === 0 || (tr.bpm >= 128 && i % 2 === 0)) bass = tr.key - 24 + ch[0] + (i === 14 && tr.id === "funk" ? 12 : 0);
          if (i === 0 || (p.indexOf("chorus") === 0 && (i === 6 || i === 10)) || (tr.id === "funk" && (i === 4 || i === 12))) chord = ch;
        }
        // 멜로디 (벌스 · 후렴에서만)
        var note = null, len = 1;
        if (motifs[p]) {
          var hit = motifs[p][s % 32];
          if (b % 4 === 3 && i >= 12) hit = i === 12 ? 2 : 0; // 4마디마다 숨 쉬기
          if (tr.grid && i % tr.grid) hit = 0; // 스윙: 8분음표 자리만
          if (hit) {
            var tones = ch.map(function (x) { return x % 12; });
            var target = prevNote + Math.round((rnd() - 0.5) * 6);
            target = Math.max(0, Math.min(scale.length - 1, target));
            if (i % 4 === 0) { // 센박은 코드 음으로
              var bestI = target, bd = 99;
              scale.forEach(function (v, k) { if (tones.indexOf(v % 12) >= 0 && Math.abs(k - target) < bd) { bd = Math.abs(k - target); bestI = k; } });
              target = bestI;
            }
            prevNote = target;
            note = tr.key + 12 + scale[target];
            len = hit === 2 ? 4 : 1;
          }
        }
        var one = { s: s, drum: d.filter(Boolean), bass: bass, chord: chord, note: note, len: len, part: p };
        if (st && st.bl) one.bl = st.bl;
        if (st && st.arp != null) one.arp = st.arp;
        if (tr.swing && i % tr.swing[0] === tr.swing[1]) one.o = tr.swing[2]; // 스윙: 엇박을 조금 늦게
        ev.push(one);
        if (note != null) mel.push({ s: s, note: note, len: len, part: p });
      }
    }
    return { ev: ev, mel: mel, steps: steps };
  }
  /** 난이도별 노트: 멜로디 · 드럼에서 고르고, 음 높이로 줄을 정함 (높으면 오른쪽). */
  function makeChart(tr, lvIdx) {
    var L = LEVELS[lvIdx], song = compose(tr), sp = 60 / tr.bpm / 4, notes = [], lastT = [-9, -9, -9, -9], holdTill = [-9, -9, -9, -9];
    var seed = tr.seed * 7 + lvIdx;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var lo = tr.key + 12, prevLane = 1, prevPitch = null;
    function laneOf(pitch) {
      var l = Math.max(0, Math.min(3, Math.floor((pitch - lo) / 5)));
      if (prevPitch != null && pitch !== prevPitch && l === prevLane) l = pitch > prevPitch ? Math.min(3, l + 1) : Math.max(0, l - 1);
      if (prevPitch != null && pitch === prevPitch && L.step === 1 && rnd() < 0.5) l = (prevLane + 2) % 4;
      prevPitch = pitch; prevLane = l;
      return l;
    }
    function add(t, lane, len) {
      if (t - lastT[lane] < 0.11 || t < holdTill[lane] + 0.08) return false;
      notes.push({ t: t, lane: lane, len: len || 0 });
      lastT[lane] = t; holdTill[lane] = t + (len || 0);
      return true;
    }
    song.ev.forEach(function (e) {
      var t = (e.s + (e.o || 0)) * sp, onGrid = e.s % L.step === 0, chorus = e.part.indexOf("chorus") === 0;
      if (e.note != null && onGrid) {
        var lane = laneOf(e.note), hold = L.hold && e.len >= 4 ? e.len * sp * 0.9 : 0;
        if (add(t, lane, hold) && chorus && e.s % 16 === 0 && rnd() < L.double * 2) add(t, (lane + 2) % 4, 0);
        else if (chorus && e.s % 8 === 0 && rnd() < L.double) add(t, 3 - lane === lane ? (lane + 1) % 4 : 3 - lane, 0);
      } else if (e.note == null && e.drum.indexOf("s") >= 0 && onGrid && e.part !== "intro") {
        add(t, e.s % 32 < 16 ? 1 : 2, 0);
      } else if (e.note == null && e.drum.indexOf("k") >= 0 && e.s % (L.step * 4) === 0 && e.part !== "outro") {
        add(t, e.s % 32 < 16 ? 0 : 3, 0);
      }
      // 지옥: 후렴 마지막 마디는 16분음표 연타(트릴)
      if (L.trill && chorus && e.s % 64 >= 56 && e.s % 2 === 0) add(t, (e.s / 2) % 2 ? 1 : 2, 0);
      // 쉬는 구간 스네어 몰아치기 → 어려움부터
      if (e.part === "break" && L.step === 1 && e.drum.indexOf("s") >= 0) add(t, [0, 1, 2, 3][(e.s / 2) % 4], 0);
    });
    notes.sort(function (a, b) { return a.t - b.t || a.lane - b.lane; });
    return { song: song, notes: notes, sp: sp, end: song.steps * sp };
  }

  A.register("lanes", (function () {
    var f = frame("lanes", "곡과 난이도를 고르고 시작! 노트가 선에 닿을 때 눌러요. 롱노트는 끝까지 꾹. PC는 D · F · J · K 또는 ← ↓ ↑ →, 휴대폰은 줄을 톡!");
    var pickT = el("div", "g2__lpick"), pickL = el("div", "g2__lpick"), info = el("p", "g2__linfo");
    f.box.appendChild(pickT); f.box.appendChild(pickL); f.box.appendChild(info);
    var c = canvas(f.box, 440), r = row(), go = btn("시작"), quit = btn("그만하기", "game__btn--ghost");
    quit.hidden = true;
    r.appendChild(go); r.appendChild(quit);
    f.box.appendChild(r);
    c.cv.style.touchAction = "none";
    var ti = 0, li = 1, s = null, raf = 0, noiseBuf = null, KEYS = [["KeyD", "ArrowLeft"], ["KeyF", "ArrowDown"], ["KeyJ", "ArrowUp"], ["KeyK", "ArrowRight"]];
    var ARROW = ["◀", "▼", "▲", "▶"], LANE_COL = ["#E7867A", "#7FB7E6", "#9CC5A1", "#F2C14E"];
    function bestKey() { return "lanes_" + TRACKS[ti].id + "_" + LEVELS[li].id; }
    function drawPick() {
      pickT.textContent = ""; pickL.textContent = "";
      pickT.className = "g2__lpick g2__lpick--tracks";
      TRACKS.forEach(function (tr, i) {
        var b = btn("", "game__btn--ghost g2__lbtn g2__ltrack" + (i === ti ? " is-on" : ""));
        b.appendChild(el("b", "g2__lgenre", tr.genre));
        b.appendChild(el("span", "g2__lname", tr.name + " · " + tr.bpm));
        b.style.setProperty("--tc", tr.color);
        b.setAttribute("aria-pressed", String(i === ti));
        b.addEventListener("click", function () { if (s) return; ti = i; drawPick(); draw(0); });
        pickT.appendChild(b);
      });
      pickL.appendChild(el("span", "g2__llab", "난이도"));
      LEVELS.forEach(function (L, i) {
        var b = btn(L.name + " Lv." + L.lv, "game__btn--ghost g2__lbtn g2__lbtn--" + L.id + (i === li ? " is-on" : ""));
        b.setAttribute("aria-pressed", String(i === li));
        b.addEventListener("click", function () { if (s) return; li = i; drawPick(); });
        pickL.appendChild(b);
      });
      var ch = makeChart(TRACKS[ti], li), bst = A.best(bestKey());
      info.textContent = "노트 " + ch.notes.length + "개" + (LEVELS[li].hold ? " (롱노트 " + ch.notes.filter(function (n) { return n.len; }).length + ")" : "") +
        " · " + Math.round(ch.end) + "초 · " + (bst ? "이 곡 · 난이도 최고 " + bst + "%" : "아직 기록 없음");
    }
    function noise() {
      if (noiseBuf) return noiseBuf;
      var a = A.audio(), b = a.createBuffer(1, a.sampleRate * 0.4, a.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return (noiseBuf = b);
    }
    function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function drum(out, kind, at) {
      var a = A.audio(), g = a.createGain();
      g.connect(out);
      if (kind === "k") {
        var o = a.createOscillator();
        o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(45, at + 0.15);
        g.gain.setValueAtTime(0.8, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
        o.connect(g); o.start(at); o.stop(at + 0.25);
      } else {
        var src = a.createBufferSource(), fl = a.createBiquadFilter();
        src.buffer = noise();
        // h 하이햇 · s 스네어 + (새 장르) o 열린 하이햇 · r 림 · c 박수 = [필터, 주파수, 크기, 길이]
        var K = { h: ["highpass", 7000, 0.14, 0.05], o: ["highpass", 6200, 0.13, 0.2], r: ["bandpass", 2700, 0.22, 0.04], c: ["bandpass", 1250, 0.3, 0.11] }[kind] || ["bandpass", 1800, 0.45, 0.16];
        fl.type = K[0];
        fl.frequency.value = K[1];
        g.gain.setValueAtTime(K[2], at); g.gain.exponentialRampToValueAtTime(0.001, at + K[3]);
        src.connect(fl).connect(g); src.start(at); src.stop(at + 0.2);
      }
    }
    function voice(out, type, midi, at, dur, vol, cut) {
      var a = A.audio(), o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter();
      o.type = type; o.frequency.setValueAtTime(hz(midi), at);
      fl.type = "lowpass"; fl.frequency.value = cut || 2400;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
      g.gain.setValueAtTime(vol, at + Math.max(0.02, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(fl).connect(g).connect(out); o.start(at); o.stop(at + dur + 0.02);
    }
    /** 앞으로 0.3초 안에 칠 소리만 그때그때 예약 (휴대폰이 한꺼번에 수천 개를 들고 있지 않게). */
    function schedule() {
      var a = A.audio(), tr = TRACKS[s.ti], song = s.chart.song, sp = s.chart.sp;
      while (s.next < song.ev.length) {
        var e = song.ev[s.next], at = s.t0 + (e.s + (e.o || 0)) * sp, pad = tr.pad || ["sine", 0.06, 3.5, 1.6];
        if (at > a.currentTime + 0.3) break;
        if (at > a.currentTime - 0.02) {
          e.drum.forEach(function (k) { drum(s.out, k, at); });
          if (e.bass != null) voice(s.out, "triangle", e.bass, at, sp * (e.bl || 1.8), 0.32, 900);
          if (e.chord) e.chord.forEach(function (x) { voice(s.out, pad[0], tr.key + x, at, sp * (e.part.indexOf("chorus") === 0 ? pad[3] : pad[2]), pad[1], 1800); });
          if (e.arp != null) voice(s.out, "triangle", e.arp, at, sp * 2.6, 0.09, 2200);
          if (e.note != null) voice(s.out, tr.lead, e.note, at, sp * e.len * 0.92, tr.lead === "sawtooth" || tr.lead === "square" ? 0.07 : 0.14, 3200);
        }
        s.next++;
      }
    }
    function arrow(g, x, y, w, h, lane, col, glow) {
      g.save();
      g.translate(x + w / 2, y);
      g.rotate([-Math.PI / 2, Math.PI, 0, Math.PI / 2][lane]);
      var s2 = Math.min(w, h) / 2;
      g.beginPath();
      g.moveTo(0, -s2); g.lineTo(s2, 0); g.lineTo(s2 * 0.45, 0); g.lineTo(s2 * 0.45, s2); g.lineTo(-s2 * 0.45, s2); g.lineTo(-s2 * 0.45, 0); g.lineTo(-s2, 0); g.closePath();
      g.fillStyle = col; g.fill();
      if (glow) { g.lineWidth = 2; g.strokeStyle = "#FFF6E0"; g.stroke(); }
      g.restore();
    }
    function draw(t) {
      var g = c.g, W = c.d.W, H = c.d.H, lw = W / 4, hitY = H - 64, tr = TRACKS[s ? s.ti : ti];
      g.fillStyle = "#1F1A17"; g.fillRect(0, 0, W, H);
      for (var l = 0; l < 4; l++) {
        var held = s && s.down[l];
        g.fillStyle = s && s.flash[l] > t ? "rgba(232,194,122,.22)" : held ? "rgba(232,194,122,.12)" : l % 2 ? "#2A221D" : "#251E1A";
        g.fillRect(l * lw, 0, lw, H);
        g.globalAlpha = held ? 0.95 : 0.35;
        arrow(g, l * lw, hitY, lw, 44, l, LANE_COL[l], held);
        g.globalAlpha = 1;
        g.fillStyle = "rgba(246,235,221,.45)"; g.font = "12px 'Gmarket Sans', sans-serif"; g.textAlign = "center";
        g.fillText("DFJK"[l] + " " + ARROW[l], l * lw + lw / 2, H - 10);
      }
      g.fillStyle = tr.color; g.fillRect(0, hitY - 1, W, 2);
      if (!s) {
        g.fillStyle = "#F6EBDD"; g.textAlign = "center"; g.font = "bold 18px 'Gmarket Sans', sans-serif";
        g.fillText(tr.name + " · " + LEVELS[li].name, W / 2, H / 2 - 10);
        g.font = "13px 'Gmarket Sans', sans-serif"; g.fillStyle = "rgba(246,235,221,.7)";
        g.fillText("시작을 누르면 2초 뒤에 노트가 내려와요", W / 2, H / 2 + 16);
        return;
      }
      var TR = s.travel, nh = 30;
      s.notes.forEach(function (n) {
        if (n.gone) return;
        var y = hitY - (n.t - t) / TR * hitY, x = n.lane * lw;
        if (n.len) {
          var y2 = hitY - (n.t + n.len - t) / TR * hitY, top = Math.max(-10, y2), bot = n.holding ? hitY : y;
          if (bot > -10 && top < H) {
            g.fillStyle = n.broken ? "rgba(120,110,100,.5)" : LANE_COL[n.lane] + (n.holding ? "CC" : "88");
            g.fillRect(x + lw * 0.3, top, lw * 0.4, Math.max(0, bot - top));
          }
          if (n.holding) return;
        }
        if (n.hit || y < -40 || y > H + 20) return;
        arrow(g, x + 6, y, lw - 12, nh + 8, n.lane, LANE_COL[n.lane], true);
      });
      // 위: 진행 막대 · 점수 · 콤보
      g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, 0, W, 5);
      g.fillStyle = tr.color; g.fillRect(0, 0, W * Math.min(1, Math.max(0, t / s.chart.end)), 5);
      g.fillStyle = "#F6EBDD"; g.textAlign = "left"; g.font = "bold 14px 'Gmarket Sans', sans-serif";
      g.fillText(s.score.toLocaleString() + "점", 10, 24);
      g.textAlign = "right"; g.fillText(LEVELS[s.li].name + " Lv." + LEVELS[s.li].lv, W - 10, 24);
      g.textAlign = "center";
      if (s.combo > 4) { g.font = "bold 30px 'Gmarket Sans', sans-serif"; g.fillStyle = "rgba(246,235,221,.9)"; g.fillText(s.combo, W / 2, H * 0.36); g.font = "12px 'Gmarket Sans', sans-serif"; g.fillText("COMBO", W / 2, H * 0.36 + 18); }
      if (s.label && s.labelT > t - 0.45) {
        g.font = "bold 22px 'Gmarket Sans', sans-serif";
        g.fillStyle = { Perfect: "#F2C14E", Great: "#9CC5A1", Good: "#7FB7E6", Miss: "#E7867A" }[s.label] || "#F6EBDD";
        g.fillText(s.label, W / 2, H * 0.5);
      }
      if (t < 0) { g.font = "bold 40px 'Gmarket Sans', sans-serif"; g.fillStyle = "#F6EBDD"; g.fillText(String(Math.ceil(-t)), W / 2, H * 0.62); }
    }
    function grade(gr, t) {
      s.count[gr]++;
      if (gr === "Miss") { s.combo = 0; } else { s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo); s.score += { Perfect: 1000, Great: 700, Good: 400 }[gr] + Math.min(500, s.combo * 5); }
      s.label = gr; s.labelT = t;
    }
    function nowT() { return A.audio().currentTime - s.lat - s.t0; }
    function press(lane) {
      if (!s) return;
      var t = nowT(), best = null;
      s.down[lane] = true; s.flash[lane] = t + 0.08;
      s.notes.forEach(function (n) { if (!n.hit && !n.gone && n.lane === lane && Math.abs(n.t - t) < 0.15 && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n; });
      if (!best) return;
      best.hit = true;
      var ms = Math.abs(best.t - t) * 1000;
      grade(ms <= 45 ? "Perfect" : ms <= 90 ? "Great" : "Good", t);
      if (best.len) best.holding = true; else best.gone = true;
    }
    function release(lane) {
      if (!s) return;
      s.down[lane] = false;
      var t = nowT();
      s.notes.forEach(function (n) {
        if (n.holding && n.lane === lane) {
          n.holding = false; n.gone = true;
          if (t >= n.t + n.len - 0.12) grade("Perfect", t); else { n.broken = true; grade("Miss", t); }
        }
      });
    }
    function tick() {
      if (!s) return;
      schedule();
      var t = nowT();
      s.notes.forEach(function (n) {
        if (!n.hit && !n.gone && t - n.t > 0.15) { n.gone = true; grade("Miss", t); if (n.len) grade("Miss", t); }
        else if (n.holding && t >= n.t + n.len) { n.holding = false; n.gone = true; grade("Perfect", t); }
      });
      draw(t);
      if (t > s.chart.end + 0.6) return end(false);
      raf = requestAnimationFrame(tick);
    }
    function silence() {
      if (!s) return;
      try { var a = A.audio(); s.out.gain.setValueAtTime(0, a.currentTime); s.out.disconnect(); } catch (e) {}
    }
    function end(stopped) {
      cancelAnimationFrame(raf);
      silence();
      var k = s.count, judged = k.Perfect + k.Great + k.Good + k.Miss, total = s.total;
      var acc = Math.round((k.Perfect * 100 + k.Great * 80 + k.Good * 50) / Math.max(1, stopped ? judged : total));
      var rank = acc >= 95 && !k.Miss ? "SSS" : acc >= 95 ? "S" : acc >= 88 ? "A" : acc >= 78 ? "B" : acc >= 65 ? "C" : "D";
      var tr = TRACKS[s.ti], L = LEVELS[s.li], key = "lanes_" + tr.id + "_" + L.id, nb = false;
      if (!stopped || judged >= total * 0.9) { nb = record(key, acc); record("lanes", acc); }
      go.hidden = false; quit.hidden = true;
      pickT.hidden = pickL.hidden = info.hidden = false;
      A.result(f.panel, [
        (stopped ? "중간에 멈췄어요 · " : "") + tr.name + " " + L.name + " · 랭크 " + rank + " · 정확도 " + acc + "%" + (nb && acc ? " · 새 기록!" : ""),
        "점수 " + s.score.toLocaleString() + " · 최대 " + s.maxCombo + " 콤보",
        "Perfect " + k.Perfect + " · Great " + k.Great + " · Good " + k.Good + " · Miss " + k.Miss,
        acc >= 90 && s.li < 3 ? "이 정도면 다음 난이도(" + LEVELS[s.li + 1].name + ")도 도전해 봐요! 🔥" : ""
      ].filter(Boolean), "4줄 리듬 게임 " + tr.name + " " + L.name + " 랭크 " + rank + " (" + acc + "%)! 🎮");
      s = null;
      drawPick();
      draw(0);
    }
    go.addEventListener("click", function () {
      var a = A.audio(), tr = TRACKS[ti], L = LEVELS[li], ch = makeChart(tr, li), out = a.createGain();
      out.gain.value = 0.55; out.connect(a.destination);
      go.hidden = true; quit.hidden = false; f.hideResult(); c.d.fit();
      pickT.hidden = pickL.hidden = info.hidden = true;
      try { c.cv.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) {}
      var total = ch.notes.length + ch.notes.filter(function (n) { return n.len; }).length;
      s = { ti: ti, li: li, chart: ch, notes: ch.notes.map(function (n) { return { t: n.t, lane: n.lane, len: n.len }; }), total: total,
        t0: a.currentTime + 2.2, lat: a.outputLatency || a.baseLatency || 0, travel: L.travel, out: out, next: 0,
        count: { Perfect: 0, Great: 0, Good: 0, Miss: 0 }, combo: 0, maxCombo: 0, score: 0, flash: [0, 0, 0, 0], down: [false, false, false, false] };
      raf = requestAnimationFrame(tick);
    });
    quit.addEventListener("click", function () { if (s) end(true); });
    var ptr = {};
    function laneAt(e) { var rc = c.cv.getBoundingClientRect(); return Math.max(0, Math.min(3, Math.floor((e.clientX - rc.left) / rc.width * 4))); }
    c.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); var l = laneAt(e); ptr[e.pointerId] = l; try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} press(l); });
    function up(e) { if (ptr[e.pointerId] == null) return; var l = ptr[e.pointerId]; delete ptr[e.pointerId]; release(l); }
    c.cv.addEventListener("pointerup", up);
    c.cv.addEventListener("pointercancel", up);
    function laneOfKey(code) { for (var i = 0; i < 4; i++) if (KEYS[i].indexOf(code) >= 0) return i; return -1; }
    window.addEventListener("keydown", function (e) { var l = laneOfKey(e.code); if (A.current() === "lanes" && l >= 0 && s) { e.preventDefault(); if (!e.repeat) press(l); } });
    window.addEventListener("keyup", function (e) { var l = laneOfKey(e.code); if (A.current() === "lanes" && l >= 0 && s) { e.preventDefault(); release(l); } });
    drawPick();
    return {
      // 위 난이도(쉬움 · 보통 · 어려움)를 고르면 곡 난이도도 같이 바뀜. 지옥은 아래 난이도 버튼으로 (2026-12-04)
      lvHint: function () { return "아래에서 🔥 지옥도 고를 수 있어요"; },
      level: function (v) { if (!s) li = { easy: 0, normal: 1, hard: 2 }[v]; },
      show: function () { if (!s && li !== 3) li = { easy: 0, normal: 1, hard: 2 }[A.level("lanes")]; c.d.fit(); drawPick(); draw(0); },
      bestText: function (v) { return v + "%"; },
      stop: function (hidden) { if (s) { if (hidden) end(true); else { cancelAnimationFrame(raf); silence(); s = null; } } go.hidden = false; quit.hidden = true; pickT.hidden = pickL.hidden = info.hidden = false; }
    };
  })());

  /* ================================================================ 13. 보컬 OX 퀴즈 */
  var LESSON = function (id) { return "post.html?id=" + id; };
  var OX = [
    ["고음은 목에 힘을 꽉 줘야 올라간다.", false, "목에 힘을 주면 오히려 소리가 조여요. 호흡을 받치고 공명으로 올려요.", 223451491547, "고음이 안 됐던 이유"],
    ["노래할 때 숨은 배까지 깊게 채우는 게 좋다 (복식호흡).", true, "배까지 채운 숨이 소리를 오래, 안정적으로 받쳐줘요.", 223307654347, "노래에 바로 써먹는 복식호흡"],
    ["가성은 노래에서 쓰면 안 되는 소리다.", false, "진성과 가성을 자연스럽게 이으면 표현이 훨씬 넓어져요.", 223420864696, "진성에서 가성 연결하기"],
    ["연습은 큰 소리로, 오래 할수록 무조건 좋다.", false, "목이 지치면 역효과예요. 짧게 자주, 녹음해서 들어보며 연습해요.", 223451467840, "노래 연습 이렇게 하지 마세요"],
    ["목이 아플 땐 참고 계속 연습해야 실력이 는다.", false, "아프면 쉬는 게 먼저예요. 계속 아프면 레슨 때 선생님께 꼭 말해요.", 223451467840, "노래 연습 이렇게 하지 마세요"],
    ["오디션 곡은 요즘 제일 유행하는 어려운 곡이 무조건 유리하다.", false, "내 음역과 음색에 맞아서 제일 잘 부르는 곡이 유리해요.", 223552154653, "나에게 맞는 선곡 꿀팁"],
    ["노래할 때 표정과 시선도 오디션 심사에 들어간다.", true, "노래만큼 표정·시선·무대 매너도 봐요.", 223314503415, "오디션 잘 보는 법"],
    ["호흡이 딸리는 건 폐활량이 작아서만 그렇다.", false, "숨을 아껴 쓰는 법(호흡 조절)이 더 중요해요.", 223380536192, "호흡 딸리는 이유"],
    ["보컬 프라이(살짝 긁는 소리)를 쓰면 노래 디테일이 살아난다.", true, "살짝 쓰면 감성이 살아나요. 너무 많이 쓰면 목이 피곤해요.", 223367905734, "보컬프라이로 디테일 살리기"],
    ["영상 오디션은 휴대폰으로 찍어도 된다.", true, "밝은 곳에서, 소리가 깨끗하게 들리게 찍으면 휴대폰도 충분해요.", 223281073187, "영상 오디션 찍는 방법"],
    ["오디션 자기소개는 길고 자세할수록 좋다.", false, "짧고 또렷하게! 이름·나이·지원 분야부터요.", 223344382657, "오디션에서 받는 질문"],
    ["내 노래를 녹음해서 들어 보는 건 연습에 도움이 된다.", true, "부를 때와 들을 때는 달라요. 녹음해서 들으면 고칠 곳이 바로 보여요.", 223451467840, "노래 연습 이렇게 하지 마세요"],
    ["노래를 느낌 있게 부르려면 가사 뜻을 생각하며 불러야 한다.", true, "가사 속 이야기를 떠올리면 표현이 자연스러워져요.", 223451469104, "가수처럼 느낌 있게 부르기"],
    ["대형 기획사 오디션은 노래만 잘하면 붙는다.", false, "노래 실력에 더해 나만의 매력과 준비된 모습을 봐요.", 223376691449, "대형기획사 오디션 준비"]
  ];
  A.register("ox", (function () {
    var f = frame("ox", "보컬 상식 OX! 8문제, 답마다 원장님 원포인트 레슨으로 이어져요.");
    var qn = el("p", "g2__q"), r1 = row(), o = btn("⭕ O"), x = btn("❌ X"), why = el("div", "g2__why"), r2 = row(), go = btn("시작"), next = btn("다음 문제", "game__btn--ghost");
    r1.appendChild(o); r1.appendChild(x);
    r2.appendChild(go); r2.appendChild(next);
    [qn, r1, why, r2].forEach(function (n) { f.box.appendChild(n); });
    o.disabled = x.disabled = true; next.hidden = true;
    var st = null;
    // 난이도: 문제 수 · 제한 시간 (쉬움 6문제 / 보통 8문제 / 어려움 12문제 · 문제마다 10초)
    var oxT = 0;
    function ask() {
      var q = st.qs[st.i];
      clearTimeout(oxT);
      f.status.textContent = (st.i + 1) + " / " + st.qs.length + (st.hard ? " · 10초 안에!" : "");
      if (st.hard) oxT = setTimeout(function () { if (!o.disabled) answer(null, null); }, 10000);
      qn.textContent = q[0];
      why.textContent = "";
      o.disabled = x.disabled = false; next.hidden = true;
      [o, x].forEach(function (b) { b.classList.remove("is-right", "is-wrong"); });
    }
    function answer(v, b) {
      var q = st.qs[st.i], ok = v === q[1];
      clearTimeout(oxT);
      o.disabled = x.disabled = true;
      (q[1] ? o : x).classList.add("is-right");
      if (!ok) { if (b) b.classList.add("is-wrong"); } else st.score++;
      why.textContent = "";
      why.appendChild(el("b", null, (ok ? "정답! " : v === null ? "시간이 지났어요. " : "아쉬워요. ") + "답은 " + (q[1] ? "O" : "X")));
      why.appendChild(el("p", null, q[2]));
      var a = el("a", null, "▶ 원포인트 레슨: " + q[4]);
      a.href = LESSON(q[3]);
      a.target = "_blank";
      a.rel = "noopener";
      why.appendChild(a);
      st.i++;
      if (st.i >= st.qs.length) end(); else next.hidden = false;
    }
    function end() {
      var nb = record("ox", st.score);
      go.hidden = false;
      var N = st.qs.length;
      A.result(f.panel, [N + "문제 중 " + st.score + "개" + (nb && st.score ? " · 새 기록!" : ""), st.score >= N - 1 ? "보컬 박사예요! 🎓" : "틀린 문제의 원포인트 레슨 영상을 꼭 봐요."], "보컬 OX 퀴즈 " + st.score + "/" + N + "! 너도 풀어 볼래?");
    }
    o.addEventListener("click", function () { answer(true, o); });
    x.addEventListener("click", function () { answer(false, x); });
    next.addEventListener("click", ask);
    function oxN() { return Math.min(OX.length, A.lv({ easy: 6, normal: 8, hard: 12 }, "ox")); }
    go.addEventListener("click", function () { go.hidden = true; f.hideResult(); st = { qs: shuffle(OX).slice(0, oxN()), i: 0, score: 0, hard: A.level("ox") === "hard" }; ask(); });
    return {
      lvHint: function (v) { return { easy: "6문제", normal: "8문제", hard: "12문제 · 문제마다 10초" }[v]; },
      bestText: function (v) { return v + "/" + oxN(); },
      stop: function () { clearTimeout(oxT); if (st && st.i < st.qs.length) { o.disabled = x.disabled = true; next.hidden = true; go.hidden = false; st = null; } }
    };
  })());

  /* ================================================================ 14. 오디션 시뮬레이터 (기획사별 · 10문제 · 제한 시간, 원장님 2026-12-01 "더 많이 어렵게, JYP에 맞는 곡") */
  // [질문, [[고르는 것, 점수 0~3, 심사위원 반응] …4개], 💡 포인트]
  // 기획사 특징은 흔히 알려진 경향으로 학원이 만든 연습용 문제예요 (실제 심사 기준과 다를 수 있음).
  var SIM_AG = {
    JYP: { name: "JYP", emoji: "🟢", qs: [
      ["🎵 JYP 오디션 자유곡을 골라요", [
        ["R&B · 소울 느낌 곡을 말하듯 담백하게, 리듬(그루브)을 살려서", 3, "리듬을 타면서 편하게 부르네요. 본인 목소리가 잘 들려요."],
        ["고음이 계속 나오는 발라드로 가창력을 최대한", 1, "고음은 좋은데, 힘이 많이 들어가서 본인 목소리가 안 보였어요."],
        ["JYP 가수 곡을 원곡 창법 그대로 따라 하기", 1, "원곡이랑 너무 똑같아요. 본인만의 색이 궁금해요."],
        ["제일 편한 곡을 내 스타일로 살짝 편곡해서", 2, "편하게 잘 불렀어요. 리듬감이 조금 더 보였으면 해요."]],
        "JYP는 흔히 '말하듯 자연스러운 노래'와 리듬감을 중요하게 본다고 알려져 있어요. 힘 빼고, 내 목소리로!"],
      ["🗣 심사위원: \"공기 반 소리 반으로 다시 한 번 해 볼래요?\"", [
        ["숨을 섞어 힘을 빼고, 말하듯 편하게 다시", 3, "바로 바뀌네요! 지금 소리가 훨씬 좋아요."],
        ["더 크게 질러서 성량을 보여 주기", 0, "아까보다 더 힘이 들어갔어요. 반대로 해 볼까요?"],
        ["속삭이듯 아주 작게, 숨소리만 많이", 1, "숨은 늘었는데 소리가 너무 작아졌어요."],
        ["같은 방법으로 한 번 더, 실수만 줄여서", 1, "바뀐 게 잘 안 보여요."]],
        "디렉션을 받으면 '바로 바뀌는 모습'을 봐요. 질러서 보여 주는 것보다 힘을 빼고 편하게."],
      ["💃 보컬로 지원했는데 춤도 보여 달래요", [
        ["준비한 짧은 안무를 자신 있게, 표정까지 살려서", 3, "준비를 해 왔네요. 무대가 즐거워 보여요."],
        ["\"보컬 지원이라 춤은 못 해요\"라고 말하기", 0, "보컬이어도 무대에서 움직이는 모습은 필요해요."],
        ["음악에 맞춰 즉흥으로 리듬 타며 움직이기", 2, "준비는 안 됐지만 리듬감은 좋네요."],
        ["어려운 아이돌 안무를 하다가 중간에 틀리기", 1, "욕심은 좋은데, 할 수 있는 걸 깔끔하게 보여 줘요."]],
        "보컬 지원이어도 기본 리듬감 · 무대 표현은 같이 보는 경우가 많아요. 30초짜리 짧은 춤 하나는 늘 준비!"],
      ["🙂 \"노래 말고, 요즘 본인 이야기를 하나 해 볼래요?\"", [
        ["꾸미지 않고, 요즘 진짜 노력하는 것 한 가지를 짧게", 3, "솔직해서 좋네요. 어떤 사람인지 보여요."],
        ["멋있어 보이려고 외운 대본 그대로", 1, "외운 티가 나요. 본인 말로 편하게 해 봐요."],
        ["\"특별한 건 없어요\"", 0, "사소한 것도 괜찮아요. 본인이 궁금해서 물어본 거예요."],
        ["가족 이야기부터 꿈까지 길게", 1, "좋은 이야기지만 조금 길어요. 핵심만 해 볼까요?"]],
        "JYP는 흔히 진정성 · 인성을 자주 이야기한다고 알려져 있어요. 꾸민 말보다 솔직한 한 가지!"]
    ] },
    SM: { name: "SM", emoji: "🩷", qs: [
      ["🎵 SM 오디션 곡을 골라요", [
        ["음정이 정확하게 떨어지는 곡을 깔끔하게, 고음은 되는 만큼만", 3, "음정이 안정적이에요. 기본기가 좋네요."],
        ["음역보다 높은 곡에 도전해서 가성으로 버티기", 1, "높은 데서 많이 흔들렸어요. 편한 키가 더 좋아요."],
        ["랩이 대부분인 힙합 곡", 1, "보컬 지원인데 노래 부분이 너무 짧았어요."],
        ["콘셉트가 강한 곡을 표정 · 손동작까지 살려서", 2, "콘셉트 표현은 좋은데, 음정이 조금 흔들렸어요."]],
        "SM은 흔히 정확한 음정 · 안정감 · 콘셉트 표현을 본다고 알려져 있어요. 실수 없는 곡이 먼저!"],
      ["📸 카메라 테스트를 한대요", [
        ["카메라를 편하게 보고, 정면 · 옆 · 웃는 얼굴을 자연스럽게", 3, "카메라 앞에서 편안하네요. 좋아요."],
        ["긴장해서 바닥만 보기", 0, "고개 들고 카메라를 한 번 봐 줄래요?"],
        ["셀카 찍듯 각도를 계속 바꾸며 포즈", 1, "포즈가 너무 많아요. 자연스러운 얼굴이 궁금해요."],
        ["무표정하게 정면만", 1, "또렷한데, 웃는 얼굴도 보고 싶어요."]],
        "카메라 테스트는 '자연스러운 얼굴'을 봐요. 거울 앞에서 정면 · 옆 · 미소를 미리 연습!"],
      ["🎤 고음에서 음이 살짝 나갔어요", [
        ["표정 변화 없이 다음 소절부터 바로 안정적으로", 3, "흔들려도 바로 잡네요. 무대 경험이 느껴져요."],
        ["\"죄송합니다\" 하고 처음부터 다시", 1, "괜찮아요. 무대에선 멈추지 않는 게 더 중요해요."],
        ["다음 고음은 더 세게 질러서 만회", 0, "더 세게 하니까 더 흔들렸어요."],
        ["다음 고음은 가성으로 바꿔서 안전하게", 2, "판단이 빠르네요. 연결이 조금 더 자연스러우면 좋겠어요."]],
        "실수는 누구나 해요. 심사위원은 '실수 다음'을 봐요. 표정 지키고 이어서!"],
      ["✨ \"SM과 어울리는 본인 매력은 뭐예요?\"", [
        ["내 음색 특징 + 잘 어울리는 콘셉트를 구체적으로", 3, "자기를 잘 알고 있네요."],
        ["\"외모 칭찬을 자주 들어요\"", 1, "좋아요. 노래 쪽 매력도 듣고 싶어요."],
        ["좋아하는 SM 가수 이름만 말하기", 1, "그 가수 말고, 본인 이야기가 궁금해요."],
        ["\"잘 모르겠어요\"", 0, "장점은 미리 생각해 와야 해요."]],
        "'어느 회사에 어울리는지'는 내 음색 · 이미지로 설명해요. 한 문장으로 미리 준비!"]
    ] },
    YG: { name: "YG", emoji: "🖤", qs: [
      ["🎵 YG 오디션 곡을 골라요", [
        ["힙합 · R&B 곡을 내 스타일로, 자신감 있게 리듬 타며", 3, "자기 스타일이 확실하네요. 에너지 좋아요."],
        ["조용한 발라드를 차분하게", 1, "잘 불렀는데, 무대 에너지가 더 보고 싶어요."],
        ["인기 걸그룹 곡을 원곡 그대로", 1, "원곡 느낌이 너무 강해요. 본인 색이 궁금해요."],
        ["팝송을 개성 있게 바꿔서", 2, "개성은 좋은데, 리듬이 조금 더 살았으면 해요."]],
        "YG는 흔히 개성 · 자신감 · 힙합/R&B 감성을 본다고 알려져 있어요. '나만의 색'이 제일 중요!"],
      ["😎 \"본인만의 스타일이 뭐예요?\"", [
        ["즐겨 듣는 음악 · 좋아하는 스타일을 내 말로 짧게, 노래로도 살짝", 3, "말이랑 노래가 같은 사람이네요. 좋아요."],
        ["\"뭐든 다 할 수 있어요\"", 1, "다 잘하는 것보다 한 가지 색이 궁금해요."],
        ["좋아하는 가수 이름만 말하기", 1, "그 가수랑 본인이 어떻게 다른지 궁금해요."],
        ["말없이 웃기", 0, "긴장했죠? 한 단어라도 괜찮아요."]],
        "'스타일'은 옷만이 아니라 음악 취향 · 말투 · 노래 느낌까지예요."],
      ["🎧 비트를 틀어 줄 테니 즉흥으로 리듬을 타 보래요", [
        ["비트를 듣고 고개 · 어깨부터 자연스럽게, 허밍 애드리브도", 3, "리듬 감각이 좋네요!"],
        ["가만히 서서 박자만 세기", 0, "몸으로도 보여 줄래요?"],
        ["연습한 안무를 비트와 상관없이", 1, "준비한 건 좋은데, 지금 비트를 들어 봐요."],
        ["크게 박수 치며 분위기 띄우기", 1, "에너지는 좋은데 비트를 더 들어 봐요."]],
        "즉흥은 '잘 듣는 것'부터예요. 평소 노래 들을 때 몸으로 박자 타는 연습!"],
      ["👕 오디션 옷을 골라요", [
        ["내 스타일이 보이는 캐주얼 (몸선은 보이게)", 3, "스타일이 본인이랑 잘 어울려요."],
        ["흰 티 · 청바지 기본", 2, "깔끔해요. 본인 스타일이 조금 더 보였으면 해요."],
        ["반짝이는 무대 의상", 1, "옷이 먼저 보여요."],
        ["몸이 다 가려지는 큰 후드티", 1, "움직임이 잘 안 보여요."]],
        "기본은 '몸선이 보이는 깔끔한 옷', 거기에 내 색을 한 가지만 더해요."]
    ] },
    HYBE: { name: "하이브", emoji: "💜", qs: [
      ["🎵 하이브 계열 오디션 곡을 골라요", [
        ["가사 뜻을 잘 아는 곡을 내 이야기처럼 담아서", 3, "노래에 마음이 담겨 있어요."],
        ["기교를 최대한 많이 넣은 곡", 1, "기교보다 노래에 담긴 마음이 궁금해요."],
        ["유행하는 챌린지 곡 짧게", 1, "짧아서 실력을 보기 어려웠어요."],
        ["안정적인 발라드를 정확하게", 2, "안정적이에요. 감정이 조금 더 보였으면 해요."]],
        "하이브 계열은 흔히 자기 이야기 · 진정성 · 성장 가능성을 본다고 알려져 있어요."],
      ["📝 \"아티스트가 되면 어떤 이야기를 전하고 싶어요?\"", [
        ["내 경험에서 나온 메시지를 짧고 진심 있게", 3, "본인 이야기라서 와닿아요."],
        ["\"유명해지고 싶어요\"", 1, "솔직하네요. 그다음 이야기도 궁금해요."],
        ["\"아직 생각 안 해 봤어요\"", 0, "미리 한 번 생각해 오면 좋아요."],
        ["롤모델 이야기만 길게", 1, "롤모델 말고 본인 이야기가 궁금해요."]],
        "'왜 노래하는지'를 한두 문장으로 정리해 두면 어떤 질문에도 흔들리지 않아요."],
      ["🕺 처음 보는 안무를 10분 배우고 보여 달래요", [
        ["틀려도 끝까지, 배운 부분은 정확하게 + 표정까지", 3, "끝까지 하는 모습 좋아요. 습득이 빠르네요."],
        ["느리지만 동작 하나하나 정확하게", 2, "정확해요. 속도도 조금 더 따라와 볼까요?"],
        ["틀리자마자 멈추고 다시", 1, "멈추지 말고 끝까지 가 봐요."],
        ["\"완벽하지 않아서 못 하겠어요\"", 0, "완벽하지 않아도 괜찮아요. 배우는 모습을 보고 싶어요."]],
        "안무 습득 테스트는 '완벽함'보다 '배우는 속도와 태도'를 봐요."],
      ["💪 \"연습생 생활이 힘들 텐데 괜찮겠어요?\"", [
        ["지금 하는 연습 루틴을 예로 들며 담담하게", 3, "말에 근거가 있네요. 믿음이 가요."],
        ["\"무조건 다 할 수 있어요!\"만 크게", 2, "열정 좋아요. 근거가 있으면 더 좋아요."],
        ["\"솔직히 걱정돼요…\"", 1, "솔직한 건 좋아요. 그래도 해 보고 싶은 이유가 궁금해요."],
        ["\"잘 모르겠어요\"", 0, "한 번 생각해 보고 와요."]],
        "각오는 큰소리보다 '지금 하고 있는 것'으로 보여 주는 게 좋아요."]
    ] }
  };
  var SIM_COMMON = [
    ["👕 오디션 옷을 골라요", [
      ["깔끔한 기본 옷 (몸선이 보이게)", 3, "몸선과 움직임이 잘 보여서 좋아요."],
      ["반짝이는 화려한 무대 의상", 1, "옷이 먼저 보여서 본인이 덜 보였어요."],
      ["편한 트레이닝복", 1, "편해 보이지만 준비가 덜 된 느낌이에요."],
      ["좋아하는 가수가 입었던 옷 그대로", 2, "센스는 좋은데, 본인 느낌이 더 보였으면 해요."]],
      "옷은 '나를 가리지 않게'. 몸선 · 얼굴이 잘 보이는 깔끔한 옷이 기본이에요."],
    ["🙋 자기소개를 해요", [
      ["이름 · 나이 · 지원 분야를 짧고 또렷하게, 눈 맞추며", 3, "목소리도 또렷하고 자신감 있어요."],
      ["노래를 시작한 사연을 길게", 1, "이야기는 좋지만 길었어요. 짧게 해 볼까요?"],
      ["긴장해서 작은 목소리로", 1, "많이 떨었죠? 크게 한 번 더 해 볼래요?"],
      ["이름만 말하고 바로 노래 시작", 2, "시원시원하네요. 지원 분야도 말해 주면 좋아요."]],
      "자기소개는 5초 안에! 이름 · 나이 · 지원 분야 · 곡 제목 순서로 연습해요."],
    ["😱 노래하다 가사를 잊었어요!", [
      ["웃으며 허밍이나 '라라라'로 이어서 끝까지", 3, "실수를 잘 넘겼어요. 무대 매너 좋아요!"],
      ["멈추고 다시 해도 되는지 물어보기", 2, "다시 할 기회를 줄게요. 다음엔 이어서 해 봐요."],
      ["그대로 멈춰 버리기", 0, "괜찮아요. 멈추지 않는 연습이 필요해요."],
      ["다른 노래 가사로 바꿔서 이어 부르기", 1, "순발력은 좋은데 많이 어색했어요."]],
      "가사를 잊어도 '음악은 계속'. 허밍으로 이어 가는 연습을 미리 해 둬요."],
    ["🤔 \"본인의 장점은 뭐예요?\"", [
      ["\"중음이 따뜻해서 발라드에서 제일 잘 보여요\"처럼 구체적으로", 3, "자기를 잘 알고 있네요. 좋아요!"],
      ["\"잘 모르겠어요…\"", 0, "자기 장점은 미리 생각해 와야 해요."],
      ["\"다른 친구들보다 연습을 많이 해요\"", 2, "성실함 좋아요. 노래 쪽 장점도 말해 줘요."],
      ["\"다 잘해요!\"", 1, "자신감 좋아요. 그중 제일 자신 있는 하나는요?"]],
      "장점은 '어떤 소리 + 어떤 곡에서'처럼 구체적으로 말하면 기억에 남아요."],
    ["🎼 반주(MR) 키가 생각보다 높게 나와요!", [
      ["바로 말씀드리고 준비해 간 내 키 MR로 바꿔 달라고 하기", 3, "준비를 잘 해 왔네요."],
      ["그냥 가성으로 버티며 부르기", 1, "힘들어 보였어요. 키를 바꿔도 돼요."],
      ["무반주로 내 키로 부르겠다고 하기", 2, "좋은 판단이에요. 음정이 끝까지 버티네요."],
      ["당황해서 멈추기", 0, "괜찮아요. 다음엔 꼭 말해 줘요."]],
      "MR은 늘 내 키로 2개(원키 · 내 키) 준비해 가면 안전해요."],
    ["⏱ \"1분만 들을게요\" — 어디부터 부를까요?", [
      ["내 장점이 제일 잘 보이는 부분(후렴 등)부터 바로", 3, "짧은데 장점이 다 보였어요."],
      ["처음 전주부터", 1, "전주에서 시간이 많이 갔어요."],
      ["제일 높은 고음 부분만 10초", 1, "고음만 들어서 다른 소리가 궁금해요."],
      ["벌스로 감정을 쌓고 후렴까지", 2, "흐름은 좋은데, 1분 안에 조금 빠듯했어요."]],
      "오디션 곡은 '1분 버전'을 미리 잘라서 연습해 둬요."],
    ["😰 대기실에서 너무 떨려요", [
      ["천천히 숨 쉬고, 첫 소절만 작게 입 풀기", 3, "들어올 때부터 편안해 보여요."],
      ["목을 풀려고 대기실에서 크게 고음 연습", 1, "목이 조금 지친 것 같아요."],
      ["다른 지원자 노래를 계속 들으며 비교", 0, "많이 긴장한 게 보여요."],
      ["휴대폰으로 가사 다시 보기", 2, "가사는 정확한데, 표정이 조금 굳었어요."]],
      "대기실에선 '몸 풀기 + 숨 고르기'. 소리를 세게 쓰면 정작 무대에서 지쳐요."],
    ["🎤 마이크를 받았어요", [
      ["입에서 주먹 하나 거리, 고음에서 살짝 떼기", 3, "소리가 깨끗하게 들려요."],
      ["입에 딱 붙여서", 1, "소리가 너무 뭉개졌어요."],
      ["가슴 높이로 멀리", 0, "소리가 잘 안 들려요."],
      ["손으로 마이크 머리 부분을 감싸 쥐기", 1, "소리가 웅웅거려요. 손잡이를 잡아요."]],
      "마이크는 주먹 하나 거리! 고음 · 큰 소리에서는 살짝 떼요."],
    ["🙇 노래가 끝났어요", [
      ["잠깐 여운을 두고 인사, 심사위원 말을 기다리기", 3, "마무리까지 깔끔하네요."],
      ["끝나자마자 \"죄송해요, 실수했어요\"", 0, "실수를 먼저 말할 필요는 없어요."],
      ["바로 웃으며 \"감사합니다\"만", 2, "좋아요. 여운이 조금 더 있었으면 해요."],
      ["다음 곡도 준비했다며 바로 부르기", 1, "열정은 좋은데, 지시를 기다려 줘요."]],
      "끝난 뒤 2초, 노래의 여운을 지키는 것도 무대예요."],
    ["🧑‍⚖️ \"다른 곡 하나 더 있어요?\"", [
      ["분위기가 다른 두 번째 곡을 바로 (미리 준비)", 3, "다른 모습도 보여서 좋네요."],
      ["\"없어요\"", 0, "다음엔 두 곡 준비해 와요."],
      ["같은 곡을 한 번 더", 1, "다른 곡도 듣고 싶었어요."],
      ["\"조금만 생각해 볼게요…\" 한참 고민", 1, "시간이 많이 걸렸어요."]],
      "오디션엔 늘 분위기가 다른 곡 2개(예: 발라드 + 리듬 곡)를 준비해요."],
    ["📹 영상 오디션을 찍어요", [
      ["밝은 창가 · 조용한 방에서, 얼굴과 상반신이 보이게", 3, "얼굴도 소리도 잘 보여요."],
      ["노래방 에코를 크게 넣고", 1, "에코 때문에 진짜 목소리를 알기 어려워요."],
      ["필터 · 보정을 많이", 1, "본래 모습이 궁금해요."],
      ["어두운 방에서 분위기 있게", 1, "얼굴이 잘 안 보여요."]],
      "영상 오디션은 '밝게 · 조용히 · 꾸밈없이'. 에코 · 필터는 빼요."],
    ["🍯 오디션 전날 밤", [
      ["평소처럼 자고, 목 따뜻하게, 곡은 가볍게 한 번", 3, "컨디션이 좋아 보여요."],
      ["밤새 연습", 0, "목이 많이 지쳐 있어요."],
      ["노래는 전혀 안 하고 쉬기만", 2, "목은 편한데, 몸이 조금 덜 풀렸어요."],
      ["새 곡으로 바꾸기", 0, "곡이 아직 몸에 안 익었어요."]],
      "전날엔 새로운 걸 하지 말고, 잠 · 목 컨디션이 최우선이에요."],
    ["👀 노래 중간에 심사위원이 \"그만\"이라고 했어요", [
      ["웃으며 인사하고 다음 말을 기다리기", 3, "태도가 좋네요."],
      ["\"조금만 더 들어 주세요!\"", 1, "충분히 들었어요."],
      ["표정이 굳어서 대답 못 하기", 0, "괜찮아요, 끊는 건 흔한 일이에요."],
      ["왜 끊었는지 물어보기", 1, "시간 때문이에요. 다음 질문으로 갈게요."]],
      "중간에 끊는 건 '떨어져서'가 아니라 '충분히 들어서'인 경우가 많아요."],
    ["🎶 \"좋아하는 가수가 누구예요?\"", [
      ["가수 이름 + 그 가수에게 배우고 싶은 점을 구체적으로", 3, "보는 눈이 있네요."],
      ["지원한 회사 가수만 말하기", 1, "좋아요. 왜 좋은지가 궁금해요."],
      ["\"딱히 없어요\"", 0, "음악을 많이 들어 보면 좋겠어요."],
      ["가수 10명을 쭉", 1, "많이 듣네요. 한 명만 골라 볼까요?"]],
      "좋아하는 가수 질문은 '내가 어떤 음악을 하고 싶은지' 묻는 거예요."]
  ];
  // 난이도: 문제마다 제한 시간 (쉬움 25초 / 보통 15초 / 어려움 8초)
  var SIM_ROUNDS = 10;
  function simTime() { return A.lv({ easy: 25, normal: 15, hard: 8 }, "sim"); }
  A.register("sim", (function () {
    var f = frame("sim", "기획사를 고르고 오디션장에 들어가요! 10문제 · 문제마다 15초. 답이 다 그럴듯해서 어려워요.");
    var pickBox = el("div", "g2__lpick"), stage = el("div", "g2__sim"), r = row(), go = btn("오디션장 들어가기");
    f.box.appendChild(pickBox);
    f.box.appendChild(stage);
    r.appendChild(go);
    f.box.appendChild(r);
    f.box.appendChild(el("p", "game__note", "※ 기획사 문제는 흔히 알려진 특징을 바탕으로 학원이 만든 연습용이에요. 실제 심사 기준은 회사 · 해마다 다를 수 있어요."));
    var ag = "JYP", st = null, timer = 0;
    function drawPick() {
      pickBox.textContent = "";
      pickBox.appendChild(el("span", "g2__llab", "기획사"));
      Object.keys(SIM_AG).concat(["RANDOM"]).forEach(function (k) {
        var label = k === "RANDOM" ? "🎲 랜덤" : SIM_AG[k].emoji + " " + SIM_AG[k].name;
        var b = btn(label, "game__btn--ghost g2__lbtn" + (k === ag ? " is-on" : ""));
        b.setAttribute("aria-pressed", String(k === ag));
        b.addEventListener("click", function () { if (st) return; ag = k; drawPick(); });
        pickBox.appendChild(b);
      });
    }
    function clear() { clearInterval(timer); timer = 0; }
    function step() {
      clear();
      stage.textContent = "";
      if (st.i >= st.qs.length) return end();
      var T = simTime(), sc = st.qs[st.i], left = T, done = false;
      f.status.textContent = st.name + " 오디션 · " + (st.i + 1) + " / " + st.qs.length + " · 지금 " + st.score + "점";
      stage.appendChild(el("h3", "g2__q", sc[0]));
      var bar = el("div", "g2__timer"), fill = el("i");
      bar.appendChild(fill);
      stage.appendChild(bar);
      var list = el("div", "g2__opts2");
      function decide(op, b) {
        if (done) return;
        done = true; clear();
        var pts = op ? op[1] : 0;
        st.score += pts;
        if (pts === 3) st.best++;
        list.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        if (b) b.classList.add(pts >= 3 ? "is-right" : pts <= 1 ? "is-wrong" : "is-on");
        list.querySelectorAll("button").forEach(function (x) { if (x._pts === 3 && x !== b) x.classList.add("is-right"); });
        stage.appendChild(el("p", "g2__judge", "🧑‍⚖️ 심사위원: \"" + (op ? op[2] : "대답이 너무 늦었어요. 오디션에선 망설이는 것도 보여요.") + "\""));
        stage.appendChild(el("p", "g2__tip", "💡 " + sc[2]));
        var n = btn(st.i + 1 < st.qs.length ? "다음" : "결과 보기");
        n.addEventListener("click", function () { st.i++; step(); });
        var rr = row();
        rr.appendChild(n);
        stage.appendChild(rr);
      }
      shuffle(sc[1]).forEach(function (op) {
        var b = btn(op[0], "game__btn--ghost g2__opt");
        b._pts = op[1];
        b.addEventListener("click", function () { decide(op, b); });
        list.appendChild(b);
      });
      stage.appendChild(list);
      fill.style.width = "100%";
      timer = setInterval(function () {
        left -= 0.1;
        fill.style.width = Math.max(0, left / T * 100) + "%";
        fill.className = left < 5 ? "is-low" : "";
        if (left <= 0) decide(null, null);
      }, 100);
    }
    function end() {
      clear();
      var max = st.qs.length * 3, sc = st.score, nb = record("sim", sc);
      var verdict = sc >= 26 ? "🏆 최종 합격 후보!" : sc >= 22 ? "🎉 1차 합격!" : sc >= 17 ? "🤔 보류 (다음에 한 번 더!)" : "😢 이번엔 아쉬워요";
      stage.textContent = "";
      stage.appendChild(el("p", "g2__q", verdict));
      f.status.textContent = st.name + " 오디션 끝!";
      go.hidden = false; pickBox.hidden = false;
      go.textContent = "다시 도전하기";
      A.result(f.panel, [verdict + " · " + sc + "/" + max + "점" + (nb ? " · 새 기록!" : ""),
        "최고의 선택 " + st.best + " / " + st.qs.length + "개 · 22점부터 1차 합격, 26점부터 최종 합격 후보",
        "학원에서는 선곡 · 스타일링 · 자기소개 · 무대 매너까지 같이 준비해요."],
        st.name + " 오디션 시뮬레이터 결과: " + verdict + " 너도 도전해 볼래?");
      var a = el("a", "game__btn game__btn--ghost", "오디션 잘 보는 법 보기");
      a.href = LESSON(223314503415);
      f.panel.querySelector(".game__result").appendChild(a);
      st = null;
    }
    go.addEventListener("click", function () {
      var k = ag === "RANDOM" ? pick(Object.keys(SIM_AG)) : ag, A2 = SIM_AG[k];
      go.hidden = true; f.hideResult(); pickBox.hidden = true;
      var qs = shuffle(A2.qs).concat(shuffle(SIM_COMMON).slice(0, SIM_ROUNDS - A2.qs.length));
      st = { name: A2.name, qs: shuffle(qs), i: 0, score: 0, best: 0 };
      step();
    });
    drawPick();
    return {
      lvHint: function (v) { return { easy: "문제마다 25초", normal: "문제마다 15초", hard: "문제마다 8초" }[v]; },
      bestText: function (v) { return v + "점"; },
      stop: function () { clear(); st = null; stage.textContent = ""; go.hidden = false; pickBox.hidden = false; go.textContent = "오디션장 들어가기"; }
    };
  })());
})();
