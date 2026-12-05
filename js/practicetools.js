/* 연습 도구함 (원장님 2026-12-05 "관리자에 먼저 넣고 몇 번 연습해 보고"):
   🎵 MR 키 · 속도 바꾸기(구간 반복 · 목소리 줄이기 · WAV 내려받기) · 🎯 튜너 · 🥁 메트로놈.
   파일 · 마이크 소리는 이 기기 안에서만 다루고 서버로 보내지 않아요.
   키 · 속도는 js/vendor/soundtouch (SoundTouchJS, LGPL-2.1)를 처음 쓸 때 불러와요.
   LeeshPractice.render(box) */
(function () {
  "use strict";
  var ST_SRC = "js/vendor/soundtouch/soundtouch.js";
  var NAMES = ["도", "도#", "레", "레#", "미", "파", "파#", "솔", "솔#", "라", "라#", "시"];
  var LETTERS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var MAX_MB = 80;
  var ctx = null;

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx || ctx.state === "closed") ctx = new AC();
    if (ctx.state !== "running") { try { ctx.resume(); } catch (e) { /* 다음 누를 때 */ } }
    return ctx;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(text, cls) { var b = el("button", "sys-btn pt__btn" + (cls ? " " + cls : ""), text); b.type = "button"; return b; }
  function mmss(s) {
    s = Math.max(0, s || 0);
    var m = Math.floor(s / 60), x = Math.floor(s - m * 60);
    return m + ":" + (x < 10 ? "0" : "") + x;
  }
  var stLoading = null;
  function loadST() {
    if (window.SoundTouchJS) return Promise.resolve(window.SoundTouchJS);
    if (stLoading) return stLoading;
    stLoading = new Promise(function (ok, no) {
      var sc = document.createElement("script");
      sc.src = ST_SRC;
      sc.onload = function () { window.SoundTouchJS ? ok(window.SoundTouchJS) : no(new Error("load")); };
      sc.onerror = function () { stLoading = null; no(new Error("load")); };
      document.head.appendChild(sc);
    });
    return stLoading;
  }

  /* 원본 소리를 SoundTouch에 넣어 주는 곳. 끝을 지나도 잠깐 0을 넣어 줘야 마지막 0.4초가 안 잘림. */
  function makeSource(L, R) {
    var len = L.length, PAD = 32768;
    return {
      extract: function (target, n, pos) {
        if (pos >= len + PAD) return 0;
        for (var i = 0; i < n; i++) {
          var p = pos + i;
          if (p < len) { target[i * 2] = L[p]; target[i * 2 + 1] = R[p]; }
          else { target[i * 2] = 0; target[i * 2 + 1] = 0; }
        }
        return n;
      }
    };
  }
  /* 목소리 줄이기(실험): 가운데(보컬)를 빼고, 낮은 소리(베이스 · 킥)는 남김. */
  function voiceCut(sr) {
    var a = Math.exp(-2 * Math.PI * 160 / sr), low = 0;
    return function (buf, n) {
      for (var i = 0; i < n; i++) {
        var l = buf[i * 2], r = buf[i * 2 + 1];
        var mid = (l + r) * 0.5, side = (l - r) * 0.5;
        low = (1 - a) * mid + a * low;
        buf[i * 2] = side + low;
        buf[i * 2 + 1] = -side + low;
      }
    };
  }
  function wavBlob(L, R, n, sr) {
    var bytes = 44 + n * 4, ab = new ArrayBuffer(bytes), v = new DataView(ab), o = 0;
    function str(s) { for (var i = 0; i < s.length; i++) v.setUint8(o++, s.charCodeAt(i)); }
    function u32(x) { v.setUint32(o, x, true); o += 4; }
    function u16(x) { v.setUint16(o, x, true); o += 2; }
    str("RIFF"); u32(bytes - 8); str("WAVE"); str("fmt "); u32(16); u16(1); u16(2); u32(sr); u32(sr * 4); u16(4); u16(16);
    str("data"); u32(n * 4);
    for (var i = 0; i < n; i++) {
      var l = Math.max(-1, Math.min(1, L[i])), r = Math.max(-1, Math.min(1, R[i]));
      v.setInt16(o, l < 0 ? l * 0x8000 : l * 0x7fff, true); o += 2;
      v.setInt16(o, r < 0 ? r * 0x8000 : r * 0x7fff, true); o += 2;
    }
    return new Blob([ab], { type: "audio/wav" });
  }
  function keyWord(k) {
    if (!k) return "원래 키";
    return (k > 0 ? "+" : "") + k + " (반음 " + Math.abs(k) + "개 " + (k > 0 ? "올림" : "내림") + ")";
  }

  /* ───────── 🎵 MR 키 · 속도 ───────── */
  function mrPanel(root) {
    var s = { buf: null, L: null, R: null, len: 0, sr: 44100, name: "", key: 0, speed: 100, vol: 0.9, cut: false,
      playing: false, heard: 0, A: null, B: null, loop: false, st: null, filter: null, node: null, gain: null, cutFn: null, ending: false };
    var wrap = el("div", "pt__mr");
    var drop = el("label", "pt__drop");
    var file = document.createElement("input");
    file.type = "file"; file.accept = "audio/*,video/*,.mp3,.m4a,.wav,.aac,.ogg,.flac,.mp4";
    drop.appendChild(file);
    drop.appendChild(el("b", "", "🎵 MR · 노래 파일 고르기"));
    drop.appendChild(el("span", "", "mp3 · m4a · wav · 영상(mp4)도 돼요 · 여기로 끌어다 놓아도 돼요"));
    var info = el("p", "pt__info", "파일은 이 기기 안에서만 바뀌어요. 서버에 올라가지 않아요.");
    wrap.appendChild(drop); wrap.appendChild(info);

    var player = el("div", "pt__player"); player.hidden = true;
    var title = el("div", "pt__title");
    var bar = document.createElement("input"); bar.type = "range"; bar.min = 0; bar.max = 1000; bar.value = 0; bar.className = "pt__seek";
    var loopMark = el("div", "pt__loopmark"); loopMark.hidden = true;
    var seekWrap = el("div", "pt__seekwrap"); seekWrap.appendChild(loopMark); seekWrap.appendChild(bar);
    var time = el("div", "pt__time", "0:00 / 0:00");
    var row1 = el("div", "pt__row");
    var bPlay = btn("▶ 재생", "pt__play"), bBack = btn("⏮ 처음"), bM5 = btn("−5초"), bP5 = btn("+5초");
    row1.appendChild(bPlay); row1.appendChild(bBack); row1.appendChild(bM5); row1.appendChild(bP5);

    function ctl(label) {
      var box = el("div", "pt__ctl"); box.appendChild(el("div", "pt__lbl", label));
      var line = el("div", "pt__ctlrow"); box.appendChild(line); return { box: box, line: line };
    }
    var cKey = ctl("🎚 키");
    var kDown = btn("− 반음"), kVal = el("span", "pt__val", "원래 키"), kUp = btn("+ 반음"), kZero = btn("원키");
    [kDown, kVal, kUp, kZero].forEach(function (x) { cKey.line.appendChild(x); });
    var kHint = el("p", "pt__hint", "여자 키 ↔ 남자 키는 보통 반음 3~5개 차이예요.");
    cKey.box.appendChild(kHint);

    var cSpd = ctl("⏩ 속도 (키는 그대로)");
    var sDown = btn("− 5%"), sRange = document.createElement("input"), sVal = el("span", "pt__val", "100%"), sUp = btn("+ 5%"), sZero = btn("원래 속도");
    sRange.type = "range"; sRange.min = 50; sRange.max = 150; sRange.step = 5; sRange.value = 100; sRange.className = "pt__range";
    [sDown, sRange, sUp, sVal, sZero].forEach(function (x) { cSpd.line.appendChild(x); });

    var cLoop = ctl("🔁 구간 반복");
    var bA = btn("A 여기부터"), bB = btn("B 여기까지"), bLoop = btn("반복 켜기"), bClr = btn("지우기"), lVal = el("span", "pt__val pt__val--soft", "구간 없음");
    [bA, bB, bLoop, bClr, lVal].forEach(function (x) { cLoop.line.appendChild(x); });

    var cMore = ctl("🔊 소리");
    var vol = document.createElement("input"); vol.type = "range"; vol.min = 0; vol.max = 100; vol.value = 90; vol.className = "pt__range";
    var cutLbl = el("label", "pt__check"), cut = document.createElement("input"); cut.type = "checkbox";
    cutLbl.appendChild(cut); cutLbl.appendChild(document.createTextNode(" 🎤 원곡 목소리 줄이기 (실험)"));
    cMore.line.appendChild(el("span", "pt__val pt__val--soft", "크기")); cMore.line.appendChild(vol); cMore.line.appendChild(cutLbl);
    cMore.box.appendChild(el("p", "pt__hint", "가운데에서 나오는 목소리를 빼는 방식이라 곡마다 잘 되기도, 안 되기도 해요. MR에는 끄고 쓰세요."));

    var cSave = ctl("💾 바뀐 MR 내려받기");
    var bSave = btn("WAV로 내려받기", "pt__save"), saveOnlyLbl = el("label", "pt__check"), saveOnly = document.createElement("input");
    saveOnly.type = "checkbox"; saveOnlyLbl.appendChild(saveOnly); saveOnlyLbl.appendChild(document.createTextNode(" A~B 구간만"));
    var saveMsg = el("span", "pt__val pt__val--soft", "");
    [bSave, saveOnlyLbl, saveMsg].forEach(function (x) { cSave.line.appendChild(x); });
    cSave.box.appendChild(el("p", "pt__hint", "지금 고른 키 · 속도(· 목소리 줄이기)대로 새 파일을 만들어요. 4분 곡이면 40MB쯤이에요."));

    [title, seekWrap, time, row1, cKey.box, cSpd.box, cLoop.box, cMore.box, cSave.box].forEach(function (x) { player.appendChild(x); });
    wrap.appendChild(player);
    root.appendChild(wrap);

    function setParams() {
      if (s.st) { s.st.tempo = s.speed / 100; s.st.pitchSemitones = s.key; }
      kVal.textContent = keyWord(s.key);
      sVal.textContent = s.speed + "%";
      sRange.value = s.speed;
      if (s.gain) s.gain.gain.value = s.vol;
    }
    function seek(sec) {
      if (!s.filter) return;
      sec = Math.max(0, Math.min(s.len / s.sr, sec));
      s.filter.sourcePosition = Math.floor(sec * s.sr);
      s.heard = sec;
      s.ending = false;
      draw();
    }
    function draw() {
      var dur = s.len / s.sr;
      if (!bar.matches(":active")) bar.value = dur ? Math.round(s.heard / dur * 1000) : 0;
      var real = s.speed !== 100 ? " · 실제 " + mmss(dur * 100 / s.speed) : "";
      time.textContent = mmss(s.heard) + " / " + mmss(dur) + real;
      bPlay.textContent = s.playing ? "⏸ 멈춤" : "▶ 재생";
      if (s.A != null || s.B != null) {
        lVal.textContent = (s.A != null ? mmss(s.A) : "처음") + " ~ " + (s.B != null ? mmss(s.B) : "끝") + (s.loop ? " 반복 중" : "");
      } else lVal.textContent = "구간 없음";
      bLoop.textContent = s.loop ? "반복 끄기" : "반복 켜기";
      bLoop.setAttribute("aria-pressed", s.loop ? "true" : "false");
      if (dur && (s.A != null || s.B != null)) {
        var a = (s.A || 0) / dur, b = (s.B != null ? s.B : dur) / dur;
        loopMark.hidden = false; loopMark.style.left = (a * 100) + "%"; loopMark.style.width = Math.max(0.5, (b - a) * 100) + "%";
        loopMark.classList.toggle("is-on", s.loop);
      } else loopMark.hidden = true;
    }
    function stop() { s.playing = false; draw(); }
    function build(ST) {
      var c = audio();
      if (s.node) { try { s.node.disconnect(); } catch (e) { /* 이미 끊김 */ } }
      s.st = new ST.SoundTouch();
      s.filter = new ST.SimpleFilter(makeSource(s.L, s.R), s.st);
      s.cutFn = voiceCut(c.sampleRate);
      var size = 4096, tmp = new Float32Array(size * 2);
      s.node = c.createScriptProcessor(size, 2, 2);
      s.gain = s.gain || c.createGain();
      s.node.onaudioprocess = function (ev) {
        var oL = ev.outputBuffer.getChannelData(0), oR = ev.outputBuffer.getChannelData(1), i;
        if (!s.playing) { oL.fill(0); oR.fill(0); return; }
        var n = s.filter.extract(tmp, size);
        if (s.cut) s.cutFn(tmp, n);
        for (i = 0; i < n; i++) { oL[i] = tmp[i * 2]; oR[i] = tmp[i * 2 + 1]; }
        for (; i < size; i++) { oL[i] = 0; oR[i] = 0; }
        // 원곡 기준으로 지금 어디쯤인지 (나간 길이 × 속도). decodeAudioData가 소리 장치 표본 수로 맞춰 줘서 s.sr = 장치 값.
        s.heard += n * (s.speed / 100) / s.sr;
        var dur = s.len / s.sr;
        if (s.loop) {
          var A = s.A || 0, B = s.B != null ? s.B : dur;
          if (B > A + 0.3 && s.heard >= B) { seek(A); return; }
        }
        if (s.heard >= dur || n === 0) {
          s.heard = dur;
          if (s.loop) { seek(s.A || 0); return; }
          s.playing = false;
          setTimeout(function () { s.filter.sourcePosition = 0; s.heard = 0; draw(); }, 0);
        }
      };
      s.node.connect(s.gain);
      s.gain.connect(c.destination);
      setParams();
    }
    function load(f) {
      if (!f) return;
      if (f.size > MAX_MB * 1024 * 1024) { info.textContent = "파일이 너무 커요 (" + MAX_MB + "MB까지). 노래 파일만 골라 주세요."; return; }
      var c = audio();
      if (!c) { info.textContent = "이 브라우저는 소리 바꾸기를 못 해요. 크롬 · 사파리 최신판으로 열어 주세요."; return; }
      stop();
      info.textContent = "불러오는 중… (" + f.name + ")";
      Promise.all([loadST(), f.arrayBuffer()]).then(function (r) {
        var ST = r[0];
        return new Promise(function (ok, no) {
          var p = c.decodeAudioData(r[1], ok, no);
          if (p && p.then) p.then(ok, no);
        }).then(function (buf) {
          s.buf = buf; s.sr = buf.sampleRate; s.len = buf.length; s.name = f.name.replace(/\.[^.]+$/, "");
          s.L = buf.getChannelData(0); s.R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : s.L;
          s.A = null; s.B = null; s.loop = false; s.heard = 0; s.ending = false;
          build(ST);
          title.textContent = "🎵 " + f.name;
          info.textContent = "준비됐어요. 키 · 속도는 재생하면서 바꿔도 바로 들려요. 파일은 서버에 안 올라가요.";
          player.hidden = false;
          draw();
        });
      }).catch(function (e) {
        info.textContent = e && e.message === "load"
          ? "연습 도구를 불러오지 못했어요. 인터넷을 확인하고 다시 골라 주세요."
          : "이 파일은 열 수 없어요. mp3 · m4a · wav 파일로 다시 골라 주세요.";
      });
    }

    file.addEventListener("change", function () { load(file.files && file.files[0]); file.value = ""; });
    drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
    drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("is-over"); load(e.dataTransfer.files && e.dataTransfer.files[0]); });

    bPlay.addEventListener("click", function () {
      if (!s.filter) return;
      audio();
      s.playing = !s.playing;
      if (s.playing && s.heard >= s.len / s.sr - 0.05) seek(s.loop ? (s.A || 0) : 0);
      draw();
    });
    bBack.addEventListener("click", function () { seek(s.loop ? (s.A || 0) : 0); });
    bM5.addEventListener("click", function () { seek(s.heard - 5); });
    bP5.addEventListener("click", function () { seek(s.heard + 5); });
    bar.addEventListener("input", function () { time.textContent = mmss(bar.value / 1000 * s.len / s.sr) + " / " + mmss(s.len / s.sr); });
    bar.addEventListener("change", function () { seek(bar.value / 1000 * s.len / s.sr); });
    function setKey(k) { s.key = Math.max(-7, Math.min(7, k)); setParams(); }
    kDown.addEventListener("click", function () { setKey(s.key - 1); });
    kUp.addEventListener("click", function () { setKey(s.key + 1); });
    kZero.addEventListener("click", function () { setKey(0); });
    function setSpeed(v) { s.speed = Math.max(50, Math.min(150, v)); setParams(); draw(); }
    sDown.addEventListener("click", function () { setSpeed(s.speed - 5); });
    sUp.addEventListener("click", function () { setSpeed(s.speed + 5); });
    sZero.addEventListener("click", function () { setSpeed(100); });
    sRange.addEventListener("input", function () { setSpeed(+sRange.value); });
    bA.addEventListener("click", function () { s.A = s.heard; if (s.B != null && s.B <= s.A + 0.3) s.B = null; draw(); });
    bB.addEventListener("click", function () {
      var b = s.heard;
      if (b <= (s.A || 0) + 0.3) { lVal.textContent = "B는 A보다 뒤여야 해요"; return; }
      s.B = b; s.loop = true;
      seek(s.A || 0);
    });
    bLoop.addEventListener("click", function () {
      s.loop = !s.loop;
      if (s.loop && (s.heard < (s.A || 0) || (s.B != null && s.heard > s.B))) seek(s.A || 0);
      draw();
    });
    bClr.addEventListener("click", function () { s.A = null; s.B = null; s.loop = false; draw(); });
    vol.addEventListener("input", function () { s.vol = vol.value / 100; setParams(); });
    cut.addEventListener("change", function () { s.cut = cut.checked; });

    var saving = false;
    bSave.addEventListener("click", function () {
      if (!s.L || saving) return;
      var from = 0, to = s.len;
      if (saveOnly.checked) {
        if (s.A == null && s.B == null) { saveMsg.textContent = "먼저 A · B 구간을 정해 주세요."; return; }
        from = Math.floor((s.A || 0) * s.sr); to = Math.floor((s.B != null ? s.B : s.len / s.sr) * s.sr);
      }
      saving = true; bSave.disabled = true;
      loadST().then(function (ST) {
        var L = s.L.subarray(from, to), R = s.R.subarray(from, to), tempo = s.speed / 100;
        var st = new ST.SoundTouch(); st.tempo = tempo; st.pitchSemitones = s.key;
        var f = new ST.SimpleFilter(makeSource(L, R), st);
        var want = Math.ceil(L.length / tempo), oL = new Float32Array(want), oR = new Float32Array(want);
        var CH = 16384, tmp = new Float32Array(CH * 2), got = 0, cutFn = s.cut ? voiceCut(s.sr) : null;
        (function step() {
          var t0 = performance.now();
          while (got < want && performance.now() - t0 < 40) {
            var n = f.extract(tmp, CH);
            if (!n) break;
            if (cutFn) cutFn(tmp, n);
            var m = Math.min(n, want - got);
            for (var i = 0; i < m; i++) { oL[got + i] = tmp[i * 2]; oR[got + i] = tmp[i * 2 + 1]; }
            got += m;
          }
          saveMsg.textContent = "만드는 중… " + Math.min(99, Math.floor(got / want * 100)) + "%";
          if (got < want && n !== 0) { setTimeout(step, 0); return; }
          var name = s.name + " (키 " + (s.key > 0 ? "+" : "") + s.key + (s.speed !== 100 ? " 속도 " + s.speed + "%" : "") + (s.cut ? " 목소리 줄임" : "") + ").wav";
          var url = URL.createObjectURL(wavBlob(oL, oR, got, s.sr));
          var a = document.createElement("a"); a.href = url; a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000);
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
          saveMsg.textContent = "내려받았어요 · " + name;
          saving = false; bSave.disabled = false;
        })();
      }).catch(function () { saveMsg.textContent = "만들지 못했어요. 다시 눌러 주세요."; saving = false; bSave.disabled = false; });
    });

    var timer = setInterval(function () {
      if (!root.isConnected) { clearInterval(timer); s.playing = false; if (s.node) try { s.node.disconnect(); } catch (e) { /* 끝 */ } return; }
      if (s.playing) draw();
    }, 250);
    return { stop: stop };
  }

  /* ───────── 🎯 튜너 ───────── */
  function detect(buf, sr) {
    var n = buf.length, i, rms = 0;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return null;
    var W = 1024, maxLag = Math.min(Math.floor(sr / 60), n - W - 1), minLag = Math.floor(sr / 1200);
    var d = new Float32Array(maxLag + 2), run = 0, lag, j, x;
    for (lag = 1; lag <= maxLag + 1; lag++) {
      var sum = 0;
      for (j = 0; j < W; j++) { x = buf[j] - buf[j + lag]; sum += x * x; }
      run += sum;
      d[lag] = run ? sum * lag / run : 1;
    }
    for (lag = minLag; lag <= maxLag; lag++) {
      if (d[lag] < 0.15) {
        while (lag < maxLag && d[lag + 1] < d[lag]) lag++;
        var a0 = d[lag - 1], a1 = d[lag], a2 = d[lag + 1], den = a0 - 2 * a1 + a2;
        var t = lag + (den ? (a0 - a2) / (2 * den) : 0);
        return sr / t;
      }
    }
    return null;
  }
  function tunerPanel(root) {
    var t = { stream: null, an: null, buf: null, raf: 0, hist: [] };
    var box = el("div", "pt__tuner");
    var bOn = btn("🎤 튜너 켜기", "pt__play");
    var note = el("div", "pt__note", "—");
    var sub = el("div", "pt__notesub", "마이크를 켜고 한 음을 길게 불러 보세요");
    var meter = el("div", "pt__meter"), needle = el("div", "pt__needle");
    meter.appendChild(el("span", "pt__meter0")); meter.appendChild(needle);
    var scale = el("div", "pt__scale"); ["-50", "낮아요", "딱 맞아요", "높아요", "+50"].forEach(function (x) { scale.appendChild(el("span", "", x)); });
    var msg = el("p", "pt__hint", "마이크 소리는 이 기기 안에서만 듣고 녹음 · 저장하지 않아요.");
    var refRow = el("div", "pt__row"), refSel = document.createElement("select"), refBtn = btn("🔔 기준음 듣기");
    for (var o = 3; o <= 5; o++) NAMES.forEach(function (nm, i) {
      var op = document.createElement("option"); op.value = 12 * (o + 1) + i; op.textContent = nm + " (" + LETTERS[i] + o + ")";
      if (o === 4 && i === 9) op.selected = true;
      refSel.appendChild(op);
    });
    refRow.appendChild(refSel); refRow.appendChild(refBtn);
    [bOn, note, sub, meter, scale, refRow, msg].forEach(function (x) { box.appendChild(x); });
    root.appendChild(box);

    function off() {
      cancelAnimationFrame(t.raf);
      if (t.stream) t.stream.getTracks().forEach(function (k) { k.stop(); });
      t.stream = null; t.an = null; t.hist = [];
      bOn.textContent = "🎤 튜너 켜기";
    }
    function loop() {
      if (!root.isConnected) { off(); return; }
      t.raf = requestAnimationFrame(loop);
      t.an.getFloatTimeDomainData(t.buf);
      var hz = detect(t.buf, ctx.sampleRate);
      if (!hz) { t.hist = []; box.classList.remove("is-hit"); return; }
      t.hist.push(hz); if (t.hist.length > 5) t.hist.shift();
      var sorted = t.hist.slice().sort(function (a, b) { return a - b; }), f = sorted[sorted.length >> 1];
      var midi = 69 + 12 * Math.log(f / 440) / Math.LN2, near = Math.round(midi), cents = Math.round((midi - near) * 100);
      var oct = Math.floor(near / 12) - 1, pc = ((near % 12) + 12) % 12;
      note.textContent = NAMES[pc];
      sub.textContent = LETTERS[pc] + oct + " · " + f.toFixed(1) + "Hz · " + (cents > 0 ? "+" : "") + cents + "센트";
      needle.style.left = (50 + Math.max(-50, Math.min(50, cents))) + "%";
      box.classList.toggle("is-hit", Math.abs(cents) <= 10);
    }
    bOn.addEventListener("click", function () {
      if (t.stream) { off(); return; }
      var c = audio();
      if (!c || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = "이 브라우저에서는 마이크를 쓸 수 없어요."; return; }
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
        if (!root.isConnected) { stream.getTracks().forEach(function (k) { k.stop(); }); return; }
        t.stream = stream;
        var srcN = c.createMediaStreamSource(stream);
        t.an = c.createAnalyser(); t.an.fftSize = 4096; t.buf = new Float32Array(t.an.fftSize);
        srcN.connect(t.an);
        bOn.textContent = "■ 튜너 끄기";
        loop();
      }).catch(function () {
        msg.textContent = /KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent)
          ? "카카오톡 · 인스타 안에서는 마이크가 막혀요. 크롬 · 사파리로 열어 주세요."
          : "마이크를 허용해 주세요 (주소창 🔒 → 마이크 허용).";
      });
    });
    refBtn.addEventListener("click", function () {
      var c = audio(); if (!c) return;
      var f = 440 * Math.pow(2, (+refSel.value - 69) / 12), now = c.currentTime;
      var o = c.createOscillator(), g = c.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.35, now + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, now + 2);
      o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + 2.05);
    });
    return { stop: off };
  }

  /* ───────── 🥁 메트로놈 ───────── */
  function metroPanel(root) {
    var m = { bpm: 90, beats: 4, on: false, next: 0, beat: 0, timer: 0, taps: [] };
    var box = el("div", "pt__metro");
    var big = el("div", "pt__bpm", "90"), unit = el("div", "pt__notesub", "BPM (1분에 몇 박)");
    var dots = el("div", "pt__dots");
    var row = el("div", "pt__row");
    var b10 = btn("−10"), b1 = btn("−1"), p1 = btn("+1"), p10 = btn("+10"), tap = btn("👆 탭으로 맞추기");
    [b10, b1, p1, p10, tap].forEach(function (x) { row.appendChild(x); });
    var range = document.createElement("input"); range.type = "range"; range.min = 40; range.max = 220; range.value = 90; range.className = "pt__range pt__range--wide";
    var bRow = el("div", "pt__row");
    bRow.appendChild(el("span", "pt__val pt__val--soft", "박자"));
    var beatBtns = [2, 3, 4, 6].map(function (b) {
      var x = btn(b + "박", "sys-chip"); x.setAttribute("aria-pressed", b === 4 ? "true" : "false");
      x.addEventListener("click", function () { m.beats = b; beatBtns.forEach(function (y) { y.setAttribute("aria-pressed", y === x ? "true" : "false"); }); paintDots(-1); });
      bRow.appendChild(x); return x;
    });
    var go = btn("▶ 시작", "pt__play");
    [big, unit, range, row, bRow, dots, go].forEach(function (x) { box.appendChild(x); });
    box.appendChild(el("p", "pt__hint", "첫 박은 높은 소리, 나머지는 낮은 소리예요."));
    root.appendChild(box);

    function paintDots(cur) {
      dots.innerHTML = "";
      for (var i = 0; i < m.beats; i++) { var d = el("span", "pt__dot" + (i === 0 ? " pt__dot--one" : "") + (i === cur ? " is-on" : "")); dots.appendChild(d); }
    }
    function setBpm(v) { m.bpm = Math.max(40, Math.min(220, Math.round(v))); big.textContent = m.bpm; range.value = m.bpm; }
    function click(time, first) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = first ? 1500 : 1000;
      g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(first ? 0.6 : 0.35, time + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
      o.connect(g); g.connect(ctx.destination); o.start(time); o.stop(time + 0.07);
    }
    function tick() {
      if (!root.isConnected) { stop(); return; }
      while (m.next < ctx.currentTime + 0.12) {
        var b = m.beat, at = m.next;
        click(at, b === 0);
        setTimeout(function () { if (m.on) paintDots(b); }, Math.max(0, (at - ctx.currentTime) * 1000));
        m.beat = (m.beat + 1) % m.beats;
        m.next += 60 / m.bpm;
      }
    }
    function stop() { m.on = false; clearInterval(m.timer); go.textContent = "▶ 시작"; paintDots(-1); }
    go.addEventListener("click", function () {
      if (m.on) { stop(); return; }
      var c = audio(); if (!c) return;
      m.on = true; m.beat = 0; m.next = c.currentTime + 0.08; go.textContent = "■ 멈춤";
      tick(); m.timer = setInterval(tick, 25);
    });
    b10.addEventListener("click", function () { setBpm(m.bpm - 10); });
    b1.addEventListener("click", function () { setBpm(m.bpm - 1); });
    p1.addEventListener("click", function () { setBpm(m.bpm + 1); });
    p10.addEventListener("click", function () { setBpm(m.bpm + 10); });
    range.addEventListener("input", function () { setBpm(+range.value); });
    tap.addEventListener("click", function () {
      var now = performance.now();
      if (m.taps.length && now - m.taps[m.taps.length - 1] > 2000) m.taps = [];
      m.taps.push(now); if (m.taps.length > 6) m.taps.shift();
      if (m.taps.length >= 2) setBpm(60000 / ((m.taps[m.taps.length - 1] - m.taps[0]) / (m.taps.length - 1)));
    });
    paintDots(-1);
    return { stop: stop };
  }

  function render(box) {
    if (!box) return;
    if (box.dataset.ptReady) return; // 탭을 다시 눌러도 하던 것(불러온 MR · 구간)을 그대로
    box.dataset.ptReady = "1";
    box.innerHTML = "";
    var tabs = el("div", "sys-chips pt__tabs"), panes = [];
    var defs = [["🎵 MR 키 · 속도", mrPanel], ["🎯 튜너", tunerPanel], ["🥁 메트로놈", metroPanel]];
    var ctrls = [];
    defs.forEach(function (d, i) {
      var b = btn(d[0], "sys-chip"); b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      var pane = el("div", "pt__pane"); pane.hidden = i !== 0;
      tabs.appendChild(b); panes.push(pane);
      b.addEventListener("click", function () {
        panes.forEach(function (p, j) { p.hidden = j !== i; });
        Array.prototype.forEach.call(tabs.children, function (x, j) { x.setAttribute("aria-pressed", j === i ? "true" : "false"); });
        ctrls.forEach(function (c, j) { if (j !== i && j !== 0 && c) c.stop(); }); // 튜너 · 메트로놈은 다른 칸으로 가면 끔 (MR은 계속 들으며 튜너 볼 수 있게)
      });
    });
    box.appendChild(tabs);
    panes.forEach(function (p) { box.appendChild(p); });
    defs.forEach(function (d, i) { ctrls[i] = d[1](panes[i]); });
  }

  window.LeeshPractice = { render: render, _detect: detect, _source: makeSource, _wav: wavBlob };
})();
