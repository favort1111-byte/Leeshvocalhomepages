// 아이돌 연습생 키우기 — 화면 (원장님 2026-12-24 "아이돌 연습생 키우기 · 결말 없이 계속 가는 게임")
// 규칙 trainee-core.js · 글과 숫자 trainee-data.js · 그림 trainee-art.js + trainee-scenes.js. 기록은 이 기기(localStorage)에만.
(function () {
  "use strict";
  var root = document.getElementById("trainee");
  if (!root) return;
  var ST = window.TraineeStory, DL = window.TraineeDaily, D = window.TraineeData, C = window.TraineeCore, A = window.TraineeArt, Scene = window.TraineeScene;
  var KEY = "leesh_trainee_v1", S = null, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 도구 ---------- */
  function h(tag, attr) {
    var e = document.createElement(tag), k, i;
    for (k in attr || {}) { if (k === "on") e.addEventListener("click", attr[k]); else if (k === "class") e.className = attr[k]; else if (k === "text") e.textContent = attr[k]; else if (attr[k] !== null && attr[k] !== undefined && attr[k] !== false) e.setAttribute(k, attr[k] === true ? "" : attr[k]); }
    for (i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c === null || c === undefined || c === false) continue; if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(typeof x === "string" ? document.createTextNode(x) : x); }); else e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(c) : c); }
    return e;
  }
  function num(n) { n = Math.round(n); if (n < 10000) return n.toLocaleString("ko-KR"); var u = [["경", 1e16], ["조", 1e12], ["억", 1e8], ["만", 1e4]]; for (var i = 0; i < u.length; i++) if (n >= u[i][1]) { var v = n / u[i][1]; return (v >= 100 ? Math.floor(v).toLocaleString("ko-KR") : Math.floor(v * 10) / 10) + u[i][0]; } }
  function josa(w, a, b) { var z = w.replace(/[^가-힣0-9]+$/, "").slice(-1), c = z.charCodeAt(0) - 44032; return w + ((c >= 0 && c < 11172 && c % 28) || (z && "013678".indexOf(z) >= 0) ? a : b); }
  function T() { return S.cast[S.cur]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function realDay() { var d = new Date(Date.now() - 5 * 36e5); // 하루는 아침 5시에 시작 (자정에 켜려고 안 자는 일이 없게)
     return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  // 시계를 뒤로 돌려도 이미 받은 날은 다시 오지 않음 (일주일 넘게 차이 나면 시계가 잘못됐던 것으로 보고 진짜 날짜로)
  function today() { var n = realDay(), t = S && S.day && S.day.top; if (!t) return n; var g = dayGap(n, t); return g > 0 && g <= 7 ? t : n; }
  // 한 달 · 한 장면은 끝까지 간 뒤에 한 번에 저장 (중간에 새로고침하면 그 앞에서 다시, 보상만 두 번 받는 일 없게)
  var held = 0, away = false, noSave = null;
  function save() {
    if (held || away || !S) return true;
    try { localStorage.setItem(KEY, JSON.stringify(S)); if (noSave) { noSave.remove(); noSave = null; } return true; } catch (e) {
      if (!noSave) { noSave = h("p", { class: "tr__warn", role: "alert", text: "저장이 안 되고 있어요. 창을 닫으면 기록이 사라져요. 휴대폰 저장 공간을 비우거나, 크롬 · 사파리에서 열어 주세요." }); root.insertBefore(noSave, root.firstChild); }
      return false;
    }
  }
  async function whole(f) { held++; try { return await f(); } finally { held--; } }
  // 못 읽는 기록은 지우지 않고 따로 남겨 둠
  function load() {
    var raw = null, s; load.bad = false; try { raw = localStorage.getItem(KEY); if (!raw) return null; s = JSON.parse(raw); if (!s || s.v !== 1 || !s.cast || !s.cast.length) throw 0; s = C.fix(s); if (s.life) { DL.L.clean(s.life); } return s; }
    catch (e) { load.bad = !!raw; if (raw) try { localStorage.setItem(KEY + "_bad", raw); } catch (e2) { /* 꽉 참 */ } return null; }
  }
  function mission(k, n) { var d = S.day; if (d.d !== today()) newDay(); d.m[k] = (d.m[k] || 0) + (n || 1); }

  /* ---------- 소리 (직접 만든 짧은 소리 · 배경 멜로디) ---------- */
  var ac = null, bgm = null, snd = true; try { snd = localStorage.getItem("leesh_trainee_snd") !== "0"; } catch (e) { /* private */ }
  function actx() { if (!ac) { var X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ac = new X(); } if (ac.state !== "running") ac.resume(); return ac; }
  function tone(f, at, len, vol, type) { var a = ac; if (!a || !snd) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0); o.type = type || "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .12, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + (len || .2)); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + (len || .2) + .03); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var SFX = { tap: function () { tone(880, 0, .06, .05, "square"); }, ok: function () { tone(hz(76), 0, .1, .07); tone(hz(81), .07, .14, .07); }, no: function () { tone(hz(57), 0, .16, .06, "sawtooth"); }, up: function () { [72, 76, 79, 84].forEach(function (m, i) { tone(hz(m), i * .09, .22, .1); }); }, coin: function () { tone(hz(88), 0, .07, .06, "square"); tone(hz(93), .06, .16, .06, "square"); }, big: function () { [60, 64, 67, 72, 76, 79, 84].forEach(function (m, i) { tone(hz(m), i * .08, .5, .1); tone(hz(m - 12), i * .08, .5, .05, "square"); }); }, sad: function () { [69, 67, 64].forEach(function (m, i) { tone(hz(m), i * .18, .3, .08); }); } };
  function sfx(n) { if (ac && snd) SFX[n](); }
  // 배경: 네 마디 화음 위에 매번 조금씩 다른 멜로디
  var CH = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], PEN = [72, 74, 76, 79, 81, 84], st = 0, last = 2;
  function step() {
    if (!ac || !snd || document.hidden || ac.state !== "running") return;
    var c = CH[(st >> 3) % 4], b = st % 8;
    if (b === 0 || b === 4) tone(hz(c[0] - 24), 0, .42, .05, "square");
    if (b % 2 === 0) tone(hz(c[(b / 2) % 3]), 0, .3, .028);
    if (b !== 7 && Math.random() < .5) { last = C.clamp(last + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], 0, 5); tone(hz(PEN[last]), 0, .32, .03, "square"); }
    st++;
  }
  function music(on) { clearInterval(bgm); bgm = null; if (on && snd) bgm = setInterval(step, 230); }

  /* ---------- 화면 뼈대 ---------- */
  var cv = h("canvas", { width: A.W * A.RS, height: A.H * A.RS, role: "img", "aria-label": "연습생 방" }), cx = cv.getContext("2d");
  var pop = h("div", { class: "tr__pop", "aria-hidden": "true" });
  var top = h("header", { class: "tr__top" }), mini = h("div", { class: "tr__mini", "aria-hidden": "true" }), side = h("aside", { class: "tr__side", "aria-label": "연습생 상태" }), panel = h("section", { class: "tr__panel", "aria-live": "polite" });
  root.textContent = "";
  root.appendChild(top); root.appendChild(h("div", { class: "tr__left" }, h("div", { class: "tr__screen" }, cv, pop), mini, panel)); root.appendChild(side);
  var view = { sc: "title", who: {}, o: {} }, t0 = performance.now(), drawn = 0, slow = 0, shots = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - drawn < (calm ? 900 : 105) || document.hidden || !root.offsetParent) return; drawn = now;
    var t = (now - t0) / 1000, w = {}, k; for (k in view.who) w[k] = view.who[k];
    if (w.pose2 && !w.hold) { w.pose = Math.floor(t * 2.6) % 2 ? view.who.pose2 : view.who.pose; w.pose2 = null; }
    var c0 = performance.now(); try { Scene.draw(cx, view.sc, calm ? 1 : t, w, view.o); } catch (e) { if (!frame.err) { frame.err = 1; if (window.console) console.error(e); } }
    // 느린 휴대폰이면 그림을 조금 덜 촘촘하게
    slow += performance.now() - c0; if (++shots === 12) { if (slow / 12 > 34 && A.RS > 1.5) { A.RS = 1.5; cv.width = A.W * A.RS; cv.height = A.H * A.RS; drawn = 0; } slow = shots = 0; }
  }
  requestAnimationFrame(frame);
  function look(tr) { return { girl: tr.girl, hair: tr.hair, color: tr.color, eye: tr.eye, skin: tr.skin, make: tr.make, hl: tr.hl, wear: tr.wear, art: 1 }; }
  C.art = function (tr) { return A.pic && A.pic.on; };
  var NEAR = { room: 1.62, style: 1.3, clinic: 1.3 };
  function show(sc, extra, o) {
    var w = S && S.cast.length ? look(T()) : {}, k, q = { month: S ? S.month : 4, lv: S ? T().rank + 1 : 1, girl: w.girl, keep: S && S.story ? S.story.keep : null };
    for (k in extra || {}) if (extra[k] !== undefined) w[k] = extra[k];
    for (k in o || {}) q[k] = o[k];
    if (S && sc === "concert") q.group = S.cast.filter(function (x) { return x !== T(); }).map(function (x, i) { var l = look(x); l.pose = i % 2 ? "d2" : "d1"; l.pose2 = null; l.mic = 0; l.expr = "happy"; return l; });
    if (w.mic && quiet()) { w.mic = 0; w.pose = "d1"; w.pose2 = "d2"; w.expr = "happy"; }
    if (q.near === undefined) q.near = NEAR[sc] || 1; // 이야기 · 방에서는 얼굴이 잘 보이게 카메라를 당김
    view = { sc: sc, who: w, o: q }; cv.setAttribute("aria-label", "그림: " + sc);
  }
  // 이야기에서 목을 쉬는 동안(7장): 노래하는 활동은 잠기고, 무대는 춤과 표정으로 채움 (후배는 그대로)
  function zone() { return S && S.life && !S.cur ? DL.L.zone(S.life) : ""; }
  function quiet() { var z = zone(); return z === "mute" || z === "soft"; }
  var VOICE = { vocal: 1, tech: 1, prac: 1, busk: 1, cover: 1, tv: 1, record: 1, abroad: 1 };
  function can(tr, a) { return C.open(tr, a) && !(quiet() && VOICE[a]); }
  function mood(tr) { return tr.stress > 75 ? ["tired", "sad"] : tr.throat < 30 ? ["sad", "shy"] : tr.stress > 50 ? ["calm", "stand"] : tr.bond > 60 ? ["happy", "wave"] : ["smile", "stand"]; }
  function room() { var m = mood(T()); if (C.ill(S, T())) show("room", { expr: "tired", pose: "shy", outfit: "pajama" }); else show("room", { expr: m[0], pose: m[1] }); }
  function fly(txt, bad) { var e = h("b", { class: bad ? "is-bad" : "", text: txt }); e.style.left = 8 + Math.random() * Math.max(6, 70 - txt.length * 5) + "%"; pop.appendChild(e); setTimeout(function () { e.remove(); }, 1300); }
  function put() { var q = panel.dataset.v, v = arguments[0] && arguments[0].className === "tr__title" ? arguments[0].firstChild.textContent : ""; panel.dataset.v = v; root.classList.toggle("is-closet", v === "꾸미기방" || v === "포토카드 찍기"); root.classList.toggle("is-sheet", !!v && v !== "가게" && v !== "꾸미기방" && v !== "포토카드 찍기" && v !== "연습생 만들기" && v !== "새 후배 연습생" && v !== "포토카드" && v !== "이달의 코디 대결"); if ((!v || v !== q) && root.getBoundingClientRect().top < -20) root.scrollIntoView({ block: "start" }); panel.textContent = ""; for (var i = 0; i < arguments.length; i++) if (arguments[i]) panel.appendChild(arguments[i]); panel.scrollTop = 0; if (byKey) { var fb = panel.querySelector(".is-main:not([disabled]),.is-next,.is-choice:not([disabled])") || panel.querySelector("button:not([disabled])"); if (fb) fb.focus({ preventScroll: true }); } }
  var byKey = false; document.addEventListener("keydown", function () { byKey = true; }, true); document.addEventListener("pointerdown", function () { byKey = false; }, true);
  function btn(txt, on, cls, dis) { return h("button", { type: "button", class: "tr__btn " + (cls || ""), disabled: dis ? true : null, on: function (e) { actx(); sfx("tap"); on(e); } }, typeof txt === "string" ? txt : txt); }
  function title(t, sub, back) { return h("div", { class: "tr__title" }, h("h2", { text: t }), sub ? h("p", { text: sub }) : null, back === false ? null : btn("닫기", back || home, "is-ghost")); }

  function bar(k, v, max, cls, n) { return h("div", { class: "tr__bar " + (cls || "") }, h("span", { text: n }), h("i", {}, h("em", { style: "width:" + C.clamp(v / max * 100, 0, 100) + "%" })), h("b", { text: num(v) })); }
  function sound(on) { snd = on; try { localStorage.setItem("leesh_trainee_snd", snd ? "1" : "0"); } catch (e) { /* private */ } music(snd); }
  function soundBtn() { return h("button", { type: "button", class: "tr__snd", "aria-pressed": snd ? "true" : "false", "aria-label": snd ? "소리 끄기" : "소리 켜기", text: snd ? "소리" : "무음", on: function (e) { actx(); sound(!snd); e.currentTarget.replaceWith(soundBtn()); } }); }
  function hud() {
    top.textContent = ""; side.textContent = "";
    if (!S) { root.classList.add("is-title"); return; }
    root.classList.remove("is-title");
    var tr = T(), R = D.rank(tr.rank);
    top.appendChild(h("div", { class: "tr__date" }, h("b", { text: pro() ? ["첫째 날", "둘째 날", "셋째 날"][S.story.day - 1] : "시즌 " + S.year + " · " + S.month + "월" }), h("span", { text: pro() ? "연습생이 되기까지" : "Lv." + tr.lv + " " + R.n }), S.boost ? h("em", { text: "부스터 " + S.boost + "달" }) : null));
    top.appendChild(h("dl", {}, h("div", {}, h("dt", { text: "코인" }), h("dd", { text: num(S.coins) })), h("div", {}, h("dt", { text: "팬" }), h("dd", { text: num(tr.fan) })), soundBtn()));
    side.appendChild(h("div", { class: "tr__name" }, h("b", { text: tr.name }), h("span", { text: tr.team || (tr.nick && !tr.comp ? tr.nick : "") || (tr.comp ? D.COMP.filter(function (c) { return c.id === tr.comp; })[0].n : "이송희보컬레슨") })));
    side.appendChild(h("div", { class: "tr__state" }, bar("s", tr.stress, 100, tr.stress > 65 ? "is-red" : "is-pink", "스트레스"), bar("t", tr.throat, 100, tr.throat < 35 ? "is-red" : "is-blue", "목 상태"), bar("b", tr.bond, 100, "is-yellow", "믿음")));
    mini.textContent = ""; [["스트레스", tr.stress, tr.stress > 65 ? "is-red" : "is-pink"], ["목", tr.throat, tr.throat < 35 ? "is-red" : "is-blue"], ["믿음", tr.bond, "is-yellow"]].forEach(function (x) { mini.appendChild(bar("", x[1], 100, x[2], x[0])); });
    var cap = C.cap(tr);
    side.appendChild(h("div", { class: "tr__stats" }, D.STATS.map(function (x, i) { return bar(x[0], tr.st[x[0]], cap, i < 4 ? "is-main" : "", x[1]); })));
    side.appendChild(h("p", { class: "tr__cap", text: "진한 막대 4개가 월말평가 항목이에요. 지금 등급에서는 " + cap + "까지 자라요." }));
  }

  /* ---------- 말 상자 ---------- */
  function say(who, tx, o) {
    o = o || {}; hud();
    return new Promise(function (done) {
      var p = h("p", { class: "tr__say" }), full = tx, i = 0, tm, tq, foot = h("div", { class: "tr__foot" }), box;
      function end() { clearInterval(tm); p.textContent = full; if (foot.childNodes.length) return; if (o.fx && o.fx.length) foot.appendChild(chips(o.fx));
        if (o.ch) { o.ch.forEach(function (c, n) { foot.appendChild(btn(c, function () { clearTimeout(tq); done(n); }, "is-choice")); });
          if (o.sec) { var tb = h("i"); foot.insertBefore(h("div", { class: "tr__timer", role: "timer", "aria-label": o.sec + "초 안에 고르세요" }, tb), foot.firstChild); var run = function () { clearTimeout(tq); tb.style.animation = "none"; if (document.hidden) return; void tb.offsetWidth; tb.style.animation = ""; tb.style.animationDuration = o.sec + "s"; tq = setTimeout(function () { document.removeEventListener("visibilitychange", run); if (box.isConnected) done(o.mute || 0); }, o.sec * 1000); }; document.addEventListener("visibilitychange", run); setTimeout(run, 0); } }
        else { var nx = btn(o.next || "다음", function () { done(0); }, "is-next"); foot.appendChild(nx); try { nx.focus({ preventScroll: true }); } catch (e) { nx.focus(); } } }
      box = h("div", { class: "tr__talk" }, who ? h("strong", { text: who === "me" ? T().name : ST.CAST[who] ? ST.CAST[who].n : who }) : null, p, foot);
      p.addEventListener("click", end); put(box);
      if (calm) return end();
      tm = setInterval(function () { i += 2; p.textContent = full.slice(0, i); if (i >= full.length) end(); }, 26);
    });
  }
  function chips(L) { return h("div", { class: "tr__chips" }, L.map(function (x) { var good = x[2] ? x[1] < 0 : x[1] > 0; return h("span", { class: good ? "" : "is-bad", text: x[0] + " " + (x[1] > 0 ? "+" : "−") + num(Math.abs(x[1])) }); })); }

  /* ---------- 첫 화면 · 새 연습생 ---------- */
  function titleView() {
    S = S || null; var old = load(); hud(); root.classList.add("is-title"); top.textContent = ""; side.textContent = "";
    if (A.pic && A.pic.on) view = { sc: "title", who: { girl: true, art: 1, hair: "long", color: "brown", wear: { fit: ["stage", "sky"] }, pose: "stand", expr: "smile" }, o: {} };
    else view = { sc: "title", who: { girl: true, hair: "pony", color: "brown", outfit: "white", pose: "sing", expr: "sing", mic: 1, front: 1 }, o: { cast: [{ girl: false, hair: "comma", color: "black", outfit: "red", pose: "d2", mic: 0, front: 0, expr: "smile" }, { girl: false, hair: "wolf", color: "ash", outfit: "star", pose: "cheer", mic: 0, front: 0, expr: "happy" }, { girl: true, hair: "twin", color: "pink", outfit: "star", pose: "wave", mic: 0, front: 0, expr: "happy" }, { girl: true, hair: "bob", color: "honey", outfit: "red", pose: "hips", mic: 0, front: 0, expr: "smile" }] } };
    if (old) old.cast.slice(0, 1).forEach(function (x) { var l = look(x), k; for (k in l) view.who[k] = l[k]; delete view.who.outfit; });
    put(h("div", { class: "tr__open" }, load.bad ? h("p", { class: "tr__warn", text: "지난 기록을 읽지 못했어요. 원래 기록은 이 기기에 따로 남겨 뒀으니 선생님께 알려 주세요." }) : null, h("h1", {}, "아이돌 ", h("br"), "연습생 키우기"), h("p", { text: "당신은 트레이너. 한 달 일정을 짜서 연습생을 데뷔시키고, 월드 스타를 지나 끝없는 레전드로 키워 주세요." }),
      h("div", { class: "tr__row" }, old ? btn("이어서 하기 · " + old.cast[old.cur].name + ", " + "시즌 " + old.year + " · " + old.month + "월", function () { S = old; music(true); start(); }, "is-main") : btn("시작하기", function () { music(true); create(true); }, "is-main"),
        old ? btn("처음부터 새로", function () { confirmBox("지금 키운 기록이 모두 지워져요. 정말 새로 시작할까요?", "새로 시작", function () { S = null; music(true); create(true); }, titleView); }, "is-ghost") : null,
        btn("게임하는 법", function () { howView(titleView); }))));
  }
  function howView(back, i) {
    i = i || 0;
    put(title("게임하는 법", "한 달씩 일정을 짜서 연습생을 키우는 게임이에요.", back),
      h("div", { class: "tr__tabs", role: "group", "aria-label": "설명 고르기" }, D.HOW.map(function (x, n) { return btn(x[0], function () { howView(back, n); }, "is-seg" + (n === i ? " is-on" : "")); })),
      h("ol", { class: "tr__how" }, D.HOW[i][1].map(function (x) { return h("li", {}, h("b", { text: x[0] }), h("p", { text: x[1] })); })),
      h("div", { class: "tr__foot" }, i + 1 < D.HOW.length ? btn("다음: " + D.HOW[i + 1][0], function () { howView(back, i + 1); }, "is-main") : btn("알겠어요", back, "is-main")));
  }
  function confirmBox(tx, yes, go, back) { put(h("div", { class: "tr__talk" }, h("p", { class: "tr__say", text: tx }), h("div", { class: "tr__foot" }, btn(yes, go, "is-choice"), btn("아니요", back, "is-choice")))); }

  function clean(t, n) { return Array.from((t || "").replace(/[\u00AD\u115F\u1160\u200B-\u200C\u200E-\u200F\u2060-\u206F\u3164\uFEFF\uFFA0]/g, "").replace(/\s+/g, " ").trim()).slice(0, n).join(""); } // 안 보이는 글자는 빼고, 글자 수로 셈
  function anyName(girl) { var used = S ? S.cast.map(function (t) { return t.name; }) : []; return D.NAMES[girl ? "girl" : "boy"].filter(function (n) { return used.indexOf(n) < 0; })[0] || "새싹"; }
  function create(first) {
    if (first) S = null;
    var o = { girl: true, hair: "pony", color: "brown", talent: "voice", name: "", birth: 0, set: first ? "casual" : "practice" }, nameIn;
    function pic() { view = { sc: "vocal", who: { girl: o.girl, hair: o.hair, color: o.color, art: 1, wear: C.fullWear(D.SET[o.set](o.girl)), pose: "wave", expr: "happy" }, o: { month: 4 } }; }
    function seg(list, key, lab) { return h("fieldset", { class: "tr__seg" }, h("legend", { text: lab }), list.map(function (x) { return btn(x[1], function () { keep(); o[key] = x[0]; if (key === "girl") o.hair = D.HAIR[x[0] ? "girl" : "boy"][0][0]; draw(); }, "is-seg" + (o[key] === x[0] ? " is-on" : "")); })); }
    function keep() { if (nameIn) o.name = nameIn.value; }
    function draw() {
      pic(); nameIn = h("input", { id: "trName", maxlength: 14, autocomplete: "off", placeholder: anyName(o.girl), value: o.name });
      var tal = D.TALENT.filter(function (x) { return x[0] === o.talent; })[0];
      put(title(first ? "연습생 만들기" : "새 후배 연습생", first ? "오늘 학원에 새 연습생이 찾아왔어요." : "선배가 있어서 더 빨리 자라요.", first ? titleView : home),
        h("div", { class: "tr__form" }, h("label", { for: "trName", text: "이름 (별명도 좋아요, 6글자까지)" }), nameIn,
          seg([[true, "여자"], [false, "남자"]], "girl", "연습생"), seg(D.HAIR[o.girl ? "girl" : "boy"], "hair", "머리 모양"), seg(D.COLOR, "color", "머리 색"), seg(D.FIRST, "set", "첫날 옷 (나중에 마음대로 바꿔요)"), seg(D.TALENT.map(function (x) { return [x[0], x[1]]; }), "talent", "타고난 재능"), h("p", { class: "tr__hint", text: tal[2] })),
        h("div", { class: "tr__sticky" }, btn("이 연습생으로 시작", function () {
          keep(); o.name = clean(o.name, 6) || anyName(o.girl);
          var tr = C.trainee(o);
          if (first) { S = C.fresh(tr); newDay(); S.story = storyNew(); } else { S.cast.push(tr); S.cur = S.cast.length - 1; C.recMax(S, "cast", S.cast.length); }
          save(); if (first) storyRun(); else intro(first);
        }, "is-main")));
    }
    draw();
  }
  async function intro(first) {
    show("vocal", { expr: "wow", pose: "shy" });
    await say("me", "안녕하세요! " + josa(T().name, "이에요", "예요") + ". 저… 정말 아이돌이 될 수 있을까요?");
    show("vocal", { expr: "happy", pose: "fight" });
    if (first) {
      await say("원장님", "그럼요. 매달 일정 세 칸을 정해 주세요. 레슨을 받으면 능력치가 자라고, 너무 무리하면 스트레스가 쌓이고 목이 상해요.");
      await say("원장님", "3 · 6 · 9 · 12월에는 월말평가가 있어요. 준비가 되면 오디션에 도전해서 등급을 올려요. 떨어져도 괜찮아요. 다음 달에 또 보면 되니까요!");
      await say("원장님", "‘꾸미기’에서 옷과 머리도 마음껏 바꿔 보세요. 모르는 게 있으면 언제든 ‘게임하는 법’을 눌러요.");
    } else await say("me", "선배님처럼 되고 싶어요. 잘 부탁드립니다!");
    save(); start();
  }

  /* ---------- 매일 ---------- */
  function dayGap(a, b) { var p = a.split("-"), q = b.split("-"); return Math.round((new Date(q[0], q[1] - 1, q[2]) - new Date(p[0], p[1] - 1, p[2])) / 864e5); }
  function newDay() { var d = S.day, n = today(), g = d.d ? dayGap(d.d, n) : 0; if (d.d === n) return 0; if (d.d && g > 0) C.newDays(S, g); d.d = d.top = n; if (g < 0) return 0; d.k = (d.k || 0) + 1; d.m = {}; d.got = {}; d.snack = 0; d.st = 0; d.gift = d.k > 1 ? 1 : 0; C.rec(S, "day"); return d.k; }
  var MIS = [["month", "한 달 보내기 3번", 3, 60], ["stage", "무대 게임 1번", 1, 60], ["talk", "이야기 나누기 1번", 1, 40], ["coord", "코디 대결 나가기", 1, 50], ["trip", "버스킹 여행 1번", 1, 40], ["photo", "포토카드 찍기", 1, 30]];
  var HI = ["다시 왔군요! {이} 기다리고 있었어요.", "어서 와요. 오늘도 문은 열려 있었어요.", "왔네요! 방금 물 끓였어요.", "딱 맞춰 왔어요. {이} 막 도착했거든요.", "반가워요. 어제보다 한 발짝만 더 가 볼까요?", "오늘도 왔네요. 이게 제일 어려운 일인데.", "어서 와요. {의} 신발이 벌써 현관에 있어요.", "좋은 날이에요. 목부터 천천히 풀고 시작해요."];
  async function start() {
    if (!S.story && S.cast.length) { S.story = storyNew(); S.story.day = 4; S.story.f = { keep: [], help: [], letter: "show" }; }
    if (S.story && S.story.day > 3 && !S.life) { S.life = DL.L.fresh(S.story.f); if (!S.story.f.hello) S.life.q.length = 1; }
    hud(); room(); newDay(); var k = S.day.k;
    if (pro()) return S.story.i > 0 ? storyRun() : home();
    if (S.day.gift) { var c = 40 + Math.min(k, 10) * 10; S.day.gift = 0; S.coins += c; save(); sfx("coin"); await say("원장님", tx(HI[k % HI.length]) + " 출석 선물이에요. 일정표는 지금 " + S.tk + "장!", { fx: [["코인", c]] }); }
    home();
  }

  /* ---------- 집 (기본 화면) ---------- */
  function home() {
    if (S.day.d && S.day.d !== today() || S.day.gift && !pro()) return start(); // 켜 둔 채 밤 12시를 넘긴 때
    if (pro()) return proHome();
    hud(); room(); save(); var tr = T(), R = D.rank(tr.rank), u = C.canUp(S, tr), best = Math.max.apply(null, D.CON.map(function (c) { return C.guess(tr, c.id); }));
    var ill = C.ill(S, tr), tip = ill ? "아직 다 안 나았어요. " + (canRest() ? "‘오늘은 쉬기’를 누르거나 " : "") + "이번 달을 천천히 보내면 나아요." : tr.stress > 75 ? "많이 지쳐 보여요. 쉬는 날을 넣어 주세요." : tr.throat < 30 ? "목이 쉬었어요. 목 관리를 해 주세요." : quiet() ? "지금은 목을 쉬는 동안이에요. 춤 · 표정 · 가사를 키우기 좋은 때예요." : u.fan && u.fresh && best >= C.PASS ? (zone() === "away" && tr.rank < 2 ? "멀리 있어도 영상으로 " + R.up + "에 도전할 수 있어요." : "지금이에요! " + R.up + "에 도전할 수 있어요.") : !u.fan ? R.up + "까지 팬 " + num(u.need - tr.fan) + "명이 더 필요해요." : R.up + " 준비도 " + C.clamp(Math.round(best / C.PASS * 100), 0, 99) + "%";
    var mdone = MIS.filter(function (m) { return (S.day.m[m[0]] || 0) >= m[2] && !S.day.got[m[0]]; }).length;
    var alb = tr.rank >= 3, albOk = S.n - tr.album >= 3;
    put(bubble(), h("p", { class: "tr__tip" + (ill ? " is-ill" : u.fan && u.fresh && best >= C.PASS && !quiet() ? " is-hot" : ""), text: tip }),
      h("div", { class: "tr__menu" },
        dailyBtn(),
        canRest() ? btn([h("b", { text: "오늘은 쉬기" }), h("small", { text: "목 · 스트레스가 좋아져요. 하루 한 번" })], restDay, "is-wide is-rest") : null,
        btn([h("b", { text: "일정 짜기" }), h("small", { text: S.tk ? S.month + "월 · 일정표 " + S.tk + "장 남음" : "일정표를 다 썼어요" })], plan, (S.tk ? "is-hot" : "") + " is-wide"),
        btn([h("b", { text: "꾸미기" }), h("small", { text: S.coordN === S.n ? "옷 · 머리 · 화장" : "코디 대결 열림!" })], function () { closet(); }, "is-pinky"),
        btn([h("b", { text: tr.rank < 3 ? "오디션" : "큰 무대" }), h("small", { text: ill ? "다 나으면 볼 수 있어요" : R.up })], upView, u.fan && u.fresh && best >= C.PASS ? "is-hot" : "", ill),
        btn([h("b", { text: "대화하기" }), h("small", { text: tr.talked === S.n ? "이번 달 했어요" : "한 달에 한 번" })], talk, "", tr.talked === S.n),
        alb ? btn([h("b", { text: "새 노래" }), h("small", { text: ill || quiet() ? "목이 나으면 낼 수 있어요" : albOk ? "지금 낼 수 있어요" : (3 - (S.n - tr.album)) + "달 뒤" })], albumView, albOk && !ill && !quiet() ? "is-hot" : "", !albOk || ill || quiet()) : null,
        btn([h("b", { text: "버스킹 여행" }), h("small", { text: ill ? "다 나으면 갈 수 있어요" : "별 " + C.tourStars(S) + " / " + D.CITY.length * 3 })], function () { tourView(); }, S.tk || ill ? "is-long" : "is-long is-hot", ill),
        btn([h("b", { text: "가게" }), h("small", { text: "간식 · 장비" })], function () { shop("snack"); }),
        btn([h("b", { text: "능력치" }), h("small", { text: "막대로 보기" })], statView, "tr__only"),
        btn([h("b", { text: "연습생" }), h("small", { text: S.cast.length + "명 / " + C.maxCast(S) + "명" })], castView, S.cast.length < C.maxCast(S) ? "is-hot" : ""),
        btn([h("b", { text: "진짜 활동" }), h("small", { text: C.realNew(S, REAL).length ? "선물 받기 " + C.realNew(S, REAL).length : S.boost ? "부스터 " + S.boost + "달" : "더 빨리 크기" })], realView, C.realNew(S, REAL).length ? "is-hot" : ""),
        btn([h("b", { text: "오늘 할 일" }), h("small", { text: mdone ? "선물 받기 " + mdone : "매일 새로" })], dayView, mdone ? "is-hot" : ""),
        S.life && S.life.log.length ? btn([h("b", { text: "고른 것 일기" }), h("small", { text: S.life.log.length + "번 골랐어요" })], function () { diaryView(); }) : null,
        btn([h("b", { text: "모으기" }), h("small", { text: "카드 " + Object.keys(S.cards).length + " / " + D.CARDS.length })], cardsView),
        btn([h("b", { text: "게임하는 법" }), h("small", { text: "다시 보기" })], function () { howView(home); }, "is-long")),
      demo && S.life ? h("div", { class: "tr__foot" }, S.life.log.length && !(S.life.plan && S.life.i > 0) && localStorage.getItem(KEY + "_day") ? btn("미리보기: 방금 본 날을 다르게 골라 보기", again, "is-ghost") : null, DL.L.no(S.life) < 25 ? btn("미리보기: " + (DL.L.no(S.life) < 24 ? DL.L.no(S.life) + 1 + "장으" : "3년째") + "로 건너뛰기", skipChap, "is-ghost") : null) : null);
  }
  /* ---------- 진짜 활동 보너스 ---------- */
  // 홈페이지에서는 window.TraineeReal()이 이 학생의 기록을 [{ k, id, n }]으로 줌. 미리보기(data-demo)는 눌러서 시험
  var REAL = [], demo = root.hasAttribute("data-demo");
  if (window.TraineeReal) window.TraineeReal().then(function (L) { REAL = L || []; }).catch(function () {});
  function realView() {
    var list = C.realNew(S, REAL);
    put(title("진짜 활동 보너스", "게임만 해도 끝까지 키울 수 있어요. 학원에서 진짜로 한 일이 있으면 더 빨리 커요."),
      h("p", { class: "tr__mood", text: S.boost ? "성장 부스터 " + S.boost + "달 남음 · 능력치와 팬이 " + D.BOOST + "배로 늘어요" : "지금은 부스터가 없어요" }),
      list.length ? h("div", { class: "tr__acts is-real" }, list.map(function (x) { var R = D.REAL.filter(function (r) { return r[0] === x.k; })[0]; return btn([h("b", { text: R[1] }), h("small", { text: x.n || "" }), h("em", { class: "is-get", text: "선물 받기" })], function () { take(x); }, "is-act is-hot"); })) : null,
      h("ul", { class: "tr__how" }, D.REAL.map(function (R) { return h("li", {}, h("b", { text: R[1] }), h("p", { text: "일정표 " + R[6] + "장 · 부스터 " + R[2] + "달 · 코인 " + num(R[3] * (1 + .3 * T().rank)) + (R[0] === "eval" ? " · 월말평가 능력치" : R[0] === "visit" ? " · 자신감 · 팬" : "") }), h("small", { text: R[5] }),
        demo ? btn("했다고 해 보기", function () { take({ k: R[0], id: "demo:" + R[0] + ":" + (S.rec.real || 0) + ":" + Date.now() }); }, "is-ghost") : null); })),
      demo ? h("p", { class: "tr__hint", text: "미리보기라서 버튼으로 시험해요. 홈페이지에 올리면 학생 기록을 보고 저절로 들어와요." }) : null);
  }
  async function take(x) {
    var R = D.REAL.filter(function (r) { return r[0] === x.k; })[0], g = C.realTake(S, T(), x); if (!g) return realView();
    save(); hud(); sfx("big"); show(x.k === "eval" || x.k === "visit" ? "stage" : "room", { pose: "cheer", expr: "happy" });
    await say("원장님", "‘" + R[1] + "’ 정말 잘했어요! " + josa(T().name, "이도", "도") + " 힘이 나서 " + g.months + "달 동안 더 빨리 자라요.", { fx: g.fx }); room(); await lvCheck(); realView();
  }
  function statView() { hud(); var c = side.cloneNode(true); c.className = "tr__side is-in"; put(title(T().name + "의 능력치"), c); }

  /* ---------- 이야기 ---------- */
  function pro() { return !!(S && S.story && S.story.day <= 3); }
  function storyNew() { return { day: 1, i: 0, last: "", f: { keep: [] }, r: { moka: 0, kong: 0, zero: 0, haru: 0, boss: 0 }, t: { bold: 0, steady: 0, warm: 0 }, keep: [] }; }
  function bubble() {
    if (!S.story) return null; var tr = T(), Q = S.story.t, top = topTrait(), L = ST.LINE[tr.stress > 70 ? "tired" : top]; if (!Q[top] && !S.cur) return null;
    var d = dayGap("2026-1-1", today()); return h("p", { class: "tr__bubble" }, h("b", { text: tr.name }), " " + (S.cur ? DL.HOME.junior[d % DL.HOME.junior.length] : S.life ? DL.L.home(S.life, { top: top }, tr.stress > 70) : L[S.story.day % L.length]));
  }
  function topTrait() { var Q = S.story.t; return ["bold", "steady", "warm"].sort(function (a, b) { return Q[b] - Q[a]; })[0]; }
  function proHome() {
    hud(); room(); save(); var s = S.story, Y = ST.make(API).DAY, d = Y[s.day - 1], nth = ["첫째 날", "둘째 날", "셋째 날"][s.day - 1];
    put(bubble(), h("div", { class: "tr__menu" },
      btn([h("b", { text: "이야기 이어 보기" }), h("small", { text: nth + " · " + d.t })], storyRun, "is-wide is-story is-main"),
      btn([h("b", { text: "꾸미기" }), h("small", { text: "옷 · 머리 · 화장" })], function () { closet(); }, "is-pinky"),
      btn([h("b", { text: "버스킹 여행" }), h("small", { text: "별 " + C.tourStars(S) + " / " + D.CITY.length * 3 })], function () { tourView(); }, "is-long"),
      btn([h("b", { text: "사진 찍기" }), h("small", { text: "포토카드" })], function () { photo(home); }),
      btn([h("b", { text: "게임하는 법" }), h("small", { text: "다시 보기" })], function () { howView(home); }, "is-long")),
      h("p", { class: "tr__hint is-gap", text: "셋째 날 이야기까지 보면 매달 일정을 짜고, 오디션에 도전할 수 있어요." }),
      demo ? h("div", { class: "tr__foot" }, btn("미리보기: 2장으로 건너뛰기", skipChap, "is-ghost")) : null);
  }
  async function storyRun() {
    S.cur = 0; var s = S.story, Y = ST.make(API); Y.set(s.f, T().name); var d = Y.DAY[s.day - 1];
    if (s.i === 0) { show("black", {}); await new Promise(function (k) { put(h("div", { class: "tr__chap" }, h("small", { text: "1장 · " + ["첫째 날", "둘째 날", "셋째 날"][s.day - 1] }), h("h2", { text: d.t }), btn("시작", k, "is-main"))); }); }
    while (s.i < d.s.length) { await whole(function () { return d.s[s.i](); }); s.i++; save(); }
    s.day++; s.i = 0; C.rec(S, "story"); if (s.f.nick) T().nick = s.f.nick; if (s.f.key === "keep" && s.f.cry !== "key" && s.keep.indexOf("rabbit") < 0) s.keep.push("rabbit"); if (s.f.six === "haru" && s.keep.indexOf("cake") < 0) s.keep.push("cake"); if (s.f.zero === "duo" && s.keep.indexOf("pick") < 0) s.keep.push("pick");
    if (s.f.cry === "key") s.keep = s.keep.filter(function (x) { return x !== "rabbit"; });
    if (s.day > 3) S.life = DL.L.fresh(s.f);
    save(); show("black", {}); sfx("coin");
    var more = await new Promise(function (k) { put(h("div", { class: "tr__chap" }, h("small", { text: ["첫째 날", "둘째 날", "셋째 날"][s.day - 2] + " 이야기 끝" }), h("h2", { text: "‘" + (s.day > 3 ? DL.NODE["sp1_" + s.f.letter].a : d.next) + "’" }), h("p", { text: "다음 이야기가 바로 이어져요." }), s.day > 3 ? h("p", { class: "tr__hint", text: "이제 방에서 매달 일정을 짜고 오디션에도 도전할 수 있어요. 이야기를 한 편 볼 때마다 일정표가 1장씩 생겨요." }) : null, btn("이어서 보기", function () { k(1); }, "is-main"), btn("방으로", function () { k(0); }, "is-ghost"))); });
    room(); await lvCheck(); return more ? (pro() ? storyRun() : dailyRun()) : home();
  }
  /* ---------- 하루하루 이야기 (4일째부터) — 진짜 날짜와 상관없이 이어서 볼 수 있음 (원장님 2026-12-28 "그냥 계속 이어지게해줘") ---------- */
  function dailyOpen() { return !!S.life; }
  function dailyBtn() {
    var l = S.life; if (!l) return null;
    return btn([h("b", { text: "이야기 이어 보기" }), h("small", { text: l.n + "일째 · " + (l.plan ? "‘" + tx(DL.NODE[l.plan[Math.min(l.i, l.plan.length - 1)]].a) + "’" : "새로운 하루") + (S.cur ? " · " + S.cast[0].name : "") })], dailyRun, "is-wide is-story is-main" + (canRest() ? " is-open" : ""));
  }
  // 이야기를 한 편 보면 일정표 1장. 2년치를 다 본 뒤(다시 보기)에는 하루에 한 번만
  function ticket() { if (S.life.done.y3_1 && S.day.st) return 0; S.day.st = 1; S.tk++; return 1; }
  // 오늘은 쉬기 (원장님 2026-12-26 "오늘은 쉬기 이런 것도 있어?"): 하루에 한 번 목과 스트레스를 풀고, 아팠으면 바로 나음. 이야기는 그 자리에서 기다림
  function canRest() { var l = S.life; return dailyOpen() && l.restDay !== today() && !(l.plan && l.i > 0); }
  async function restDay() {
    if (S.cur) { S.cur = 0; hud(); }
    var l = S.life, R = DL.REST[(l.rests || 0) % DL.REST.length]; l.rests = (l.rests || 0) + 1; l.restDay = today(); l.rested = 1;
    var was = C.ill(S, T()), got = C.fx(S, T(), { t: 25, s: -25 }); if (was) T().sick = -1; save(); hud(); sfx("up"); show(R[0], { expr: R[1], pose: "stand" });
    await say("", tx(R[2]), { fx: got }); await say("me", was ? "푹 쉬었더니 다 나았어요! 이제 다시 노래할 수 있어요." : R[3]); home();
  }
  function nextTx(l) { if (l.plan) return "‘" + tx(DL.NODE[l.plan[0]].a) + "’"; var q = l.q.filter(function (x) { return x[1] <= l.n; })[0], id = q && DL.L.real(q[0], DL.L.ctx(S, topTrait())); return id && DL.NODE[id] ? "‘" + tx(DL.NODE[id].a) + "’" : "새로운 일이 생겨요"; }
  function tx(t) { return DL.fill(t, S.cast[0].name, S.life.v, josa); }
  // 미리보기 전용: 다음 장 첫날까지 아무거나 골랐다고 치고 건너뜀 (고른 것 일기도 그대로 쌓임)
  function skipChap() {
    S.cur = 0;
    if (!S.life) { // 첫 사흘도 건너뜀
      var s0 = S.story, pick = function (a) { return a[Math.floor(Math.random() * a.length)]; }, F0 = { hello: ["in", "sing", "open"], letter: ["show", "me", "duel"], kong: ["together", "secret", "alone"], six: ["haru", "prac", "both"], cry: ["knock", "water", "pass", "key"], zero: ["duo", "wait", "push"] }, g;
      for (g in F0) if (!s0.f[g]) s0.f[g] = pick(F0[g]); s0.day = 4; s0.i = 0; S.life = DL.L.fresh(s0.f);
    }
    var LL = DL.L, l = S.life, goal = LL.first(LL.no(l) + 1), R = Math.random, x;
    function one(id) {
      x = LL.ctx(S, topTrait()); var Q = DL.NODE[id], ok = Q.c.map(function (c, i) { return i; }).filter(function (i) { return !Q.c[i][1].if || Q.c[i][1].if(x); }), k = ok[Math.floor(R() * ok.length)], e = Q.c[k][1], m;
      for (m in e.m || {}) S.story.r[m] = (S.story.r[m] || 0) + e.m[m]; if (e.t) S.story.t[e.t]++; LL.choose(l, x, id, k);
      if (e.game) l.v[e.game[3]] = .4 + R() * .6; if (e.act) e.act(x); if (e.badge) T().nick = LL.nick(e.badge, x.v, topTrait());
    }
    while (!l.q.some(function (q) { return q[0] === goal && q[1] <= l.n; })) { (l.plan || LL.plan(l, LL.ctx(S, topTrait()))).slice(l.i).forEach(one); for (var ec; ec = LL.echoNext(l);) LL.echoDone(l, ec); var Ns = LL.nights(l, x), n = Ns[Math.floor(R() * Ns.length)][0]; l.h[n]++; l.night = n; l.n++; l.plan = null; l.i = 0; l.from = {}; }
    save(); dailyRun();
  }
  function again() { S = C.fix(JSON.parse(localStorage.getItem(KEY + "_day"))); save(); dailyRun(); }
  function chapCard(sm, big, p, b, cls) { return new Promise(function (k) { put(h("div", { class: "tr__chap " + (cls || "") }, h("small", { text: sm }), big ? h("h2", { text: big }) : null, p ? h("p", { text: p }) : null, btn(b || "다음", k, "is-main"))); }); }
  // 왜 이 일이 생겼는지: 예전에 고른 것을 보여 줌
  function because(from) {
    if (typeof from === "number") { var g = from > 0 && DL.L.at(S.life, from); return g ? [(S.life.n - g.n === 1 ? "어제" : S.life.n - g.n + "일 전에"), tx(DL.NODE[g.id].c[g.k][0]), DL.L.same(g) ? 2 : 1, tx(DL.NODE[g.id].a)] : null; }
    var k = from.slice(2), q; if (from[0] === "h") { q = DL.NIGHT.filter(function (x) { return x[0] === k; })[0]; return ["지금까지 " + S.life.h[k] + "번이나", q[1], 1]; }
    if (from[0] === "r") return ["그동안", ST.CAST[k].n + (S.story.r[k] > 0 ? "에게 마음을 많이 줬어요" : "의 마음을 여러 번 지나쳤어요"), 3];
    q = ST.RECAP.filter(function (x) { return x[0] === k; })[0]; return q[2][S.story.f[k]] ? ["첫 사흘에", q[1] + ", " + q[2][S.story.f[k]], 4] : null;
  }
  function becauseTx(b) { // 따옴표 안의 마지막 글자로 을/를을 고름
    if (b[2] === 3) return b[0] + " " + b[1] + ". 그래서…"; if (b[2] === 4) return b[0] + " 이런 일이 있었어요. ‘" + b[1] + "’"; if (b[2] === 2) return b[0].replace(/ 전에$/, " 전") + " ‘" + b[3] + "’에서 이어지는 이야기";
    var q = /^[“‘][^”’]*[”’]$/.test(b[1]) ? b[1] : "‘" + b[1] + "’", w = b[1].replace(/[^가-힣]/g, "") || "것";
    return b[0] + " " + q + (b[2] ? josa(w, "을", "를").slice(-1) + " 골랐어요. 그래서…" : ". 그래서…");
  }
  function deep(a) { return typeof a === "string" ? tx(a) : Array.isArray(a) ? a.map(deep) : a; } // 메시지 · 댓글 안의 이름 자리까지 채움
  async function lines(Q, x, fx) {
    var L2 = (typeof Q === "string" ? [["", Q]] : Q).map(function (q) { return typeof q === "string" ? ["", q] : q; }).filter(function (q) { return !q[2] || q[2](x); });
    for (var i = 0; i < L2.length; i++) { var q = L2[i];
      if (q.phone) await API.phone(q.phone[0], deep(q.phone[1]), null);
      else if (q.feed) await API.feed.apply(null, deep(q.feed.slice(0, 3)).concat([null]));
      else if (q.scene) API.scene.apply(null, q.scene); // 글 사이에 장면이 바뀜 (정전)
      else if (q.why) await whyView(x); else await say(q[0], tx(q[1]), { fx: i === L2.length - 1 ? fx : null }); }
  }
  function whyView(x) { return new Promise(function (d) { put(h("div", { class: "tr__recap" }, h("h2", { text: "그날의 무대를 만든 것" }), h("dl", {}, (x.v.why || []).map(function (w) { return h("div", {}, h("dt", { text: w[0] }), h("dd", { text: (w[1] > 0 ? "+" : "−") + Math.abs(w[1]) })); }), h("div", {}, h("dt", { text: "노래 실력과 합친 점수" }), h("dd", { text: x.v.score + "점" }))), h("p", { class: "tr__hint", text: x.v.whyT || "한 달 동안 고른 것들이에요. 다르게 골랐다면 점수도, 결과도 달라졌어요." }), btn("다음", d, "is-main"))); }); }
  async function dailyRun() {
    if (S.cur) { S.cur = 0; hud(); }
    if (S.day.d !== today()) newDay(); // 이어 보다가 날이 바뀐 때
    var l = S.life, LL = DL.L, x = LL.ctx(S, topTrait()), i, k;
    if (!l.plan) { l.plan = LL.plan(l, x); l.i = 0; save(); }
    if (l.i === 0) { if (demo) try { localStorage.setItem(KEY + "_day", JSON.stringify(S)); } catch (e) { } }
    if (l.i === 0) {
      show("black", {}); await chapCard(LL.chap(l) + " · " + l.n + "일째", tx(DL.NODE[l.plan[0]].a), "", "시작");
      if (l.rested) { l.rested = 0; show("room", { expr: "happy", pose: "stand" }); await say("", "푹 쉬고 났더니 몸이 가볍다. 이야기는 그 자리에서 기다리고 있었다."); }
      else if (l.night) { var M = LL.morn(l, x); show("room", { expr: "smile", pose: "stand" }); await say("", tx(M[0])); await say("me", tx(M[1])); }
    }
    while (l.i < l.plan.length) { await whole(function () { return scene1(l.plan[l.i], x); }); l.i++; x = LL.ctx(S, topTrait()); save(); }
    for (var ec; ec = LL.echoNext(l);) { await whole(function () { return echo1(ec); }); LL.echoDone(l, ec); save(); }
    // 자기 전에 하나: 늘 있는 것 + 오늘 있었던 일에 맞는 것
    var Ni = LL.nights(l, x, T().throat < 20), nx = LL.nightX(l); if (nx) Ni = [nx].concat(Ni); show("room", { expr: "calm", pose: "stand" }, { night: 1 });
    i = await say("", ["밤이 됐다.", "창밖이 까맣다.", "가로등이 켜졌다.", "하루가 다 갔다.", "동네가 조용해졌다."][l.n % 5] + " 자기 전에 딱 하나만 할 수 있다. (내일 아침이 달라져요)", { ch: Ni.map(function (q) { return q[1] + (l.h[q[0]] ? " · " + (l.h[q[0]] + 1) + "번째" : ""); }) });
    k = Ni[i]; remember({ t: k[2], r: k[0] === "call" ? { haru: 1 } : k[4] || null }); LL.nightPick(l, k[0]); var got = C.fx(S, T(), k[3]); hud(); sfx("up");
    var mine = l.log.filter(function (g) { return g.n === l.n; }), soon = l.q.filter(function (q) { return q[1] <= l.n + 1; }).length, later = l.q.length - soon + l.ec.length, tk = ticket(), fx2 = chips(got.concat(tk ? [["일정표", 1]] : []));
    l.n++; l.i = 0; l.from = {}; l.plan = LL.plan(l, LL.ctx(S, topTrait())); C.rec(S, "story"); save(); // 내일 이야기를 미리 정해 두고 제목으로 예고 show("black", {}); sfx("coin");
    var more = await new Promise(function (d) { put(h("div", { class: "tr__recap" }, h("h2", { text: "오늘 고른 것" }), h("dl", {}, mine.map(function (g) { return h("div", {}, h("dt", { text: tx(DL.NODE[g.id].a) }), h("dd", { text: tx(DL.NODE[g.id].c[g.k][0]) })); }), h("div", {}, h("dt", { text: "자기 전에" }), h("dd", { text: k[1] }))), fx2,
      h("p", { class: "tr__say", text: soon + later ? "지금까지 고른 것 가운데 " + (soon + later) + "개가 곧 이야기로 돌아와요." : "푹 자요!" }), h("p", { class: "tr__tip", text: "다음 날: " + nextTx(l) }), btn("다음 날로", function () { d(1); }, "is-main"), btn("방으로", function () { d(0); }, "is-ghost"))); });
    room(); await lvCheck(); return more ? dailyRun() : home();
  }
  async function scene1(id, x) {
    var l = S.life, Q = DL.NODE[id], b = because(l.from[id] === undefined ? -1 : l.from[id]), old = DL.L.past(l, id), i, me = Q.me.split(" "), W = Q.w.slice();
    if (b) { show("black", {}); await chapCard(becauseTx(b), l.i || l.night ? tx(Q.a) : "", "", "보기", "is-why"); }
    API.scene(Q.sc, { expr: me[0], pose: me[1], mic: me[1] === "sing2" ? 1 : 0 }, W, { rain: Q.o.rain, night: Q.o.night });
    // 따로 묻는 말이 없으면 마지막 글을 고르는 칸 위에 그대로 남겨 둠 (무슨 일이었는지 보면서 고르게)
    var ask = Q.q, seen = Q.l.filter(function (q) { return !q[2] || q[2](x); }), end = seen[seen.length - 1];
    if (!ask[1] && !old && end && typeof end[1] === "string") { ask = end; seen = seen.slice(0, -1); }
    await lines(seen, x);
    if (old) await say("", "지난번에는 ‘" + tx(Q.c[old.k][0]) + "’ 쪽을 골랐다. 이번에는?");
    var ok = Q.c.map(function (c, n) { return n; }).filter(function (n) { var c = Q.c[n][1]; return !c.if || c.if(x); });
    i = ok[await say(ask[0], tx(ask[1] || "어떻게 할까?"), { ch: ok.map(function (n) { return tx(Q.c[n][0]); }) })];
    var e = Q.c[i][1], r0 = {}, r1 = S.story.r, dr = {}, g; remember({ t: e.t, r: e.m }, 0); sfx("up"); var later = DL.L.choose(l, x, id, i);
    if (later) setTimeout(function () { fly("이 일은 나중에 돌아와요"); }, 800);
    if (e.scene) API.scene("stage", { expr: "sing", pose: "sing2", mic: 1 }, x.v.go === "both" ? ["moka:sing"] : []);
    if (e.game) { x.v[e.game[3]] = await API.game(e.game[0], e.game[1], e.game[2]); if (Q.sc !== "stage" && !e.scene) API.scene(Q.sc, { expr: "happy", pose: "stand" }, W, { night: Q.o.night, dark: Q.o.late, light: 2 }); }
    if (e.act) { for (g in r1) r0[g] = r1[g]; e.act(x); for (g in r1) if (r1[g] !== r0[g]) { dr[g] = r1[g] - r0[g]; r1[g] = r0[g]; } remember({ r: dr }); }
    var fx = e.fx ? C.fx(S, T(), e.fx) : null; hud(); view.who.expr = e.fx && (e.fx.conf < 0 || e.fx.s > 7) ? "tired" : e.t ? "smile" : view.who.expr;
    await lines(Q.c[i][2], x, fx);
    if (e.badge) { T().nick = DL.L.nick(e.badge, x.v, topTrait()); await chapCard(e.badge + "장 " + josa("‘" + DL.CHAP[e.badge - 1] + "’", "이", "가") + " 끝났어요. 새 별명", "“" + T().nick + "”", "고른 길과 가장 많이 보인 모습으로 정해졌어요." + (e.badge === 12 ? " 이야기는 두 번째 해로 이어져요." : e.badge === 24 ? " 이야기는 세 번째 해로 이어져요." : " 다음 장: " + DL.CHAP[e.badge]), "다음", "is-badge"); await diaryView(1); }
  }
  // 예전에 고른 것이 돌아온 일 (js/trainee-echo.js)
  async function echo1(e) {
    var l = S.life, LL = DL.L, Q = DL.NODE[e[2]], t = LL.echo(e[2], e[3]), old = LL.echoOld(l, e), gone = l.done.c9_6 && !old;
    show("black", {}); await chapCard(becauseTx([l.n - e[4] + "일 전에", tx(Q.c[e[3]][0]), 1]), "", "", "보기", "is-why");
    API.scene(Q.sc, { expr: "smile", pose: "stand" }, Q.w.filter(function (w) { var k = w.split(":")[0]; return t.indexOf(ST.CAST[k].n) >= 0 && !(gone && k === "haru"); }), {});
    if (old) await say("", old); var fx = C.fx(S, T(), LL.echoFx(e)); hud(); await say("", tx(t), { fx: fx });
  }
  // 고른 것 일기: 무엇을 골라서 무엇이 생겼는지, 안 가 본 갈래가 몇 개인지
  function diaryView(wait1) {
    var l = S.life, F = DL.L.forks(l), Y = l.log.filter(function (g) { return !wait1 || g.n > l.n - 31 && /^(sp|c\d)/.test(g.id); }).reverse().slice(0, wait1 ? 7 : 60);
    return new Promise(function (d) {
      put(wait1 ? h("div", { class: "tr__title" }, h("h2", { text: "이번 장의 큰 갈림길" }), h("p", { text: "나머지는 ‘고른 것 일기’에서 볼 수 있어요." })) : title("고른 것 일기", "고른 것마다 다음 이야기가 달라져요. 지금까지 본 갈래 " + F[0] + "개, 아직 못 본 갈래 " + (F[1] - F[0]) + "개"),
        Y.length ? h("ol", { class: "tr__diary" }, Y.map(function (g) { var Q = DL.NODE[g.id], b = typeof g.from === "number" ? g.from > 0 && DL.L.at(l, g.from) : null, no = Q.c.filter(function (c, n) { return n !== g.k; }).map(function (c) { return tx(c[0]); });
          return h("li", {}, h("small", { text: g.n + "일째" + (b ? " · " + b.n + "일째에 고른 것 때문에" : "") }), h("b", { text: tx(Q.a) }), h("p", { text: tx(Q.c[g.k][0]) }), DL.L.echo(g.id, g.k) && !l.ec.some(function (e) { return e[2] === g.id && e[3] === g.k; }) ? h("em", { text: "→ " + tx(DL.L.echo(g.id, g.k)) }) : null, h("span", { text: "안 고른 길: " + no.join(" / ") })); })) : h("p", { class: "tr__hint", text: "아직 고른 것이 없어요. ‘오늘의 이야기’를 시작해 보세요." }),
        h("div", { class: "tr__foot" }, btn(wait1 ? "다음" : "방으로", wait1 ? d : home, "is-main")));
    });
  }
  function person(q) {
    var p = q.split(":"), X = ST.CAST[p[0]], o = { girl: X.girl, hair: X.hair, color: X.color, eye: X.eye, s: X.s, wear: C.fullWear(X.wear), expr: "calm", pose: "stand", art: 1, face: p[0] };
    if (p[1] === "sad") { o.expr = "sad"; o.pose = "shy"; } else if (p[1] === "sing") { o.expr = "sing"; o.pose = "sing2"; o.mic = 1; o.front = 1; } else if (p[1] === "guitar") { o.wear.bag = ["guitar", "brown"]; o.expr = "calm"; } else if (p[0] === "boss" || p[0] === "haru") o.expr = "smile"; else if (p[0] === "moka") { o.expr = "fire"; o.pose = "hips"; } else if (p[0] === "kong") { o.expr = "wow"; o.pose = "shy"; }
    return o;
  }
  function remember(e, mem) {
    var s = S.story, k; if (!e) e = {}; if (e.t) { s.t[e.t]++; fly(ST.TR[e.t] + " ▲"); }
    for (k in e.r || {}) { s.r[k] = (s.r[k] || 0) + e.r[k]; (function (k, v) { setTimeout(function () { fly(ST.CAST[k].n + (v > 0 ? " 마음 ▲" : " 마음 ▼"), v < 0); }, 350); })(k, e.r[k]); }
    if (mem) setTimeout(function () { fly("‘" + mem + "’ 나중에 돌아와요"); }, 700);
  }
  function chat(cls, name, msgs, ch, label, slow) { // 휴대폰 화면: 메시지가 하나씩 도착
    return new Promise(function (done) {
      var ul = h("ul", { class: "tr__msgs" }), foot = h("div", { class: "tr__foot" }), i = 0, tm;
      function add() { if (i < msgs.length) { ul.appendChild(msgs[i++]); sfx("tap"); tm = setTimeout(add, calm ? 40 : slow ? 1100 : 620); } else end(); }
      function end() { clearTimeout(tm); while (i < msgs.length) ul.appendChild(msgs[i++]); if (foot.childNodes.length) return; if (ch) { if (label) foot.appendChild(h("small", { text: label })); ch.forEach(function (c, n) { foot.appendChild(btn(c, function () { done(n); }, "is-choice")); }); } else foot.appendChild(btn("다음", function () { done(0); }, "is-next")); }
      ul.addEventListener("click", end); put(h("div", { class: "tr__phone " + cls }, h("header", {}, name), ul, foot)); add();
    });
  }
  var API = {
    josa: josa, sfx: function (n) { sfx(n); }, r: function () { return S.story.r; }, top: topTrait,
    scene: function (sc, me, others, o) { var q = { with: (others || []).map(person), crowd: 0, group: [], near: /stage|concert|hall|title|black|closet|sleep|fan/.test(sc) ? 1.12 : (others || []).length > 1 ? 1.3 : (others || []).length ? 1.56 : 1.74 }, k; for (k in o || {}) q[k] = o[k]; show(sc, me, q); },
    look: function (e, p, o) { view.who.expr = e; view.who.pose = p; view.who.pose2 = null; view.who.mic = o && o.mic ? 1 : 0; },
    say: function (who, tx) { return say(who, tx); },
    black: function (tx) { show("black", {}); return say("", tx); },
    rel: function (k, v) { var e = { r: {} }; e.r[k] = v; remember(e); }, trait: function (k) { remember({ t: k }); },
    fx: function (q) { C.fx(S, T(), q); hud(); save(); },
    pick: async function (who, tx, L, o) { o = o || {}; var n = await say(who, tx, { ch: L.map(function (x) { return x[0]; }), sec: calm ? 0 : o.sec, mute: o.mute }); remember(L[n][2], o.mem); sfx("up"); return L[n][1]; },
    game: function (tx, hard, cnt) { hud(); var base = (hard || 0) + 1 + (S.life ? Math.floor((Math.min(12, DL.L.no(S.life)) - 1) / 3) : 0); return new Promise(function (d) { put(h("div", { class: "tr__talk" }, h("p", { class: "tr__say", text: tx }), h("div", { class: "tr__foot" }, modeRow(base, function (m) { rhythm(base, cnt, m).then(d); })))); }); },
    phone: function (name, msgs, ch, label, slow) { return chat(slow ? "is-dark" : "", name, msgs.map(function (m) { return h("li", { class: m[0] === "r" ? "is-me" : "", text: m[1] }); }), ch, label, slow); },
    feed: function (t, sub, L, ch) { return chat("is-feed", [h("b", { text: t }), h("small", { text: sub })], L.map(function (m) { return h("li", {}, h("b", { text: m[0] }), h("span", { text: m[1] })); }), ch); },
    board: function (L) { return new Promise(function (d) { put(h("div", { class: "tr__board" }, h("ol", {}, L.map(function (x) { return h("li", { class: x[2] ? "is-cut" : "" }, h("i", { text: x[0] }), h("b", { text: x[1] })); })), btn("다음", d, "is-next"))); }); },
    badge: function (t, sub) { return new Promise(function (d) { put(h("div", { class: "tr__chap is-badge" }, h("small", { text: "별명이 생겼어요" }), h("h2", { text: "“" + t + "”" }), h("p", { text: sub }), btn("다음", d, "is-main"))); }); },
    recap: function () { var f = S.story.f; return new Promise(function (d) { put(h("div", { class: "tr__recap" }, h("h2", { text: "사흘 동안 고른 것" }), h("dl", {}, ST.RECAP.filter(function (x) { return x[2][f[x[0]]]; }).map(function (x) { return h("div", {}, h("dt", { text: x[1] }), h("dd", { text: x[2][f[x[0]]] })); })), h("p", { class: "tr__hint", text: "불 꺼진 무대에서 " + (f.help.length ? f.help.length + "명이 도와줬어요. " : "아무도 도와주지 않았어요. ") + "다르게 골랐다면 다른 사람이 왔을 거예요." }), btn("다음", d, "is-main"))); }); }
  };

  /* ---------- 일정 ---------- */
  function plan() {
    if (S.tk < 1) return restView();
    var tr = T(), sel = plan.keep && plan.n === S.cur ? plan.keep.filter(function (a) { return a !== "sick" && can(tr, a); }) : [], cat = 0, ill = C.ill(S, tr);
    if (ill) sel = ["sick"].concat(sel.slice(-2));
    if (sel.length === 3 && !afford(sel)) sel = ill ? ["sick"] : [];
    var at = sel.length > 2 ? (ill ? 1 : 0) : sel.length; // 지금 채울 칸
    function sum(L) { return L.filter(Boolean).reduce(function (a, x) { return a + Math.min(0, C.cost(tr, x)); }, 0); }
    function afford(L) { return S.coins + sum(L) >= 0; }
    function draw() {
      if (at > 2 || (ill && at === 0)) at = ill ? 1 : 0;
      var ids = Object.keys(D.ACTS).filter(function (a) { return D.ACTS[a].cat === cat; });
      var full3 = sel[0] && sel[1] && sel[2], F2 = sel.filter(Boolean), s2 = F2.reduce(function (a, x) { return a + D.ACTS[x].s; }, 0), t2 = F2.reduce(function (a, x) { return a + D.ACTS[x].t; }, 0);
      put(title(S.month + "월 일정", "일정표 " + S.tk + "장 · 코인 " + num(S.coins + sum(sel)) + " 남아요 · " + (quiet() ? "목을 쉬는 동안에는 노래 대신 다른 것을 해요" : zone() === "away" ? "떠나 있는 동안 레슨은 화상으로 해요" : "칸을 누르고 활동을 고르면 바뀌어요")),
        h("div", { class: "tr__tabs", role: "group", "aria-label": "활동 종류" }, D.CATS.map(function (n, i) { return btn(n, function () { cat = i; draw(); }, "is-seg" + (cat === i ? " is-on" : "")); })),
        h("div", { class: "tr__acts" }, ids.map(function (a) {
          var x = D.ACTS[a], open = can(tr, a), c = C.cost(tr, a), ups = Object.keys(x.g).sort(function (p, q) { return x.g[q] - x.g[p]; }).slice(0, 3).map(function (k) { return C.NAME[k]; }).join(" · ");
          if (x.f) ups = "팬" + (ups ? " · " + ups : ""); if (x.rest) ups = "스트레스 −" + -x.s + (x.t > 0 ? " · 목 +" + x.t : ""); else if (open) ups += " (스트레스 " + (x.s > 0 ? "+" : "") + x.s + (x.t < 0 ? " · 목 " + x.t : "") + ")";
          return btn([h("b", { text: x.n }), h("small", { text: open ? ups : C.open(tr, a) ? "목이 나으면 할 수 있어요" : D.rank(x.r).n + "부터" }), h("em", { class: c < 0 ? "is-pay" : c > 0 ? "is-get" : "", text: c ? (c > 0 ? "+" : "−") + num(Math.abs(c)) : "무료" })], function () { sel[at] = a; at = [0, 1, 2].filter(function (i) { return !sel[i]; })[0]; if (at === undefined) at = 3; draw(); }, "is-act" + (sel[at] === a ? " is-on" : ""), !open || !afford(sel.map(function (q, i) { return i === at ? null : q; }).concat(a)));
        })),
        h("div", { class: "tr__sticky" }, h("div", { class: "tr__slots" }, [0, 1, 2].map(function (i) { return btn([h("small", { text: ["초순", "중순", "하순"][i] }), h("b", { text: sel[i] ? D.ACTS[sel[i]].n : "비었어요" })], function () { at = i; draw(); }, "is-slot" + (sel[i] ? " is-on" : "") + (at === i ? " is-now" : ""), sel[i] === "sick"); })),
          h("p", { class: "tr__fore", text: "이대로면 스트레스 " + C.clamp(Math.round(tr.stress + s2), 0, 100) + " · 목 상태 " + C.clamp(Math.round(tr.throat + t2), 0, 100) }),
          tr.stress + s2 >= C.illAt.s - 8 || tr.throat + t2 <= C.illAt.t + 5 ? h("p", { class: "tr__fore is-warn", text: "이대로면 앓아누울 수 있어요. " + (tr.stress + s2 >= C.illAt.s - 8 ? "‘휴식’을" : "‘목 관리’를") + " 한 칸 넣어 주세요." }) : null,
          full3 ? (function () { var U = { last: tr.last, same: tr.same }, bad = [], good = 0; sel.forEach(function (a) { var w = C.flow(U, a); if (w.n) bad.push(D.ACTS[a].n); if (w.m > 1) good = 1; U.last = a; U.same = w.n; }); return bad.length || good ? h("p", { class: "tr__fore", text: (bad.length ? josa("‘" + bad[0] + "’", "이", "가") + " 이어져서 조금 덜 늘어요. " : "") + (good ? "쉬고 난 다음 칸은 더 잘 늘어요." : "") }) : null; })() : null,
          btn("이 일정으로 한 달 보내기", function () { plan.keep = sel.slice(); plan.n = S.cur; month(sel); }, "is-main", !full3)));
    }
    draw();
  }

  var fast = false;
  function month(sel) { return whole(function () { return month1(sel); }).then(function (s) { save(); return monthEnd(s); }); }
  async function month1(sel) {
    S.tk--; var tr = T(), tot = {}, before = {}; C.KEYS.forEach(function (k) { before[k] = tr.st[k]; }); var fan0 = tr.fan, coin0 = S.coins;
    for (var i = 0; i < 3; i++) {
      var id = sel[i], a = D.ACTS[id], okN = 0, skip = false; C.begin(S, tr, id);
      show(a.sc, { pose: a.pose, pose2: a.pose2, expr: a.e, mic: a.mic, front: a.mic || a.pose === "write", phones: a.phones, outfit: a.of === "pajama" ? "pajama" : undefined });
      var log = h("ol", { class: "tr__log" }), days = h("div", { class: "tr__days", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(function () { return h("i"); }));
      put(h("div", { class: "tr__run" }, h("h2", { text: S.month + "월 " + ["초순", "중순", "하순"][i] + " · " + a.n }), days, log, h("div", { class: "tr__row" }, btn(fast ? "보통 속도" : "빨리 보기", function (e) { fast = !fast; e.currentTarget.textContent = fast ? "보통 속도" : "빨리 보기"; }, "is-ghost"), btn("이 칸 건너뛰기", function () { skip = true; }, "is-ghost"))));
      for (var d = 0; d < 5; d++) {
        var r = C.tick(S, tr, id); okN += r.ok; if (!skip) await wait(fast ? 240 : 620);
        days.childNodes[d].className = r.ok ? "is-ok" : "is-no"; if (!skip) sfx(r.ok ? "ok" : "no");
        view.who.expr = r.ok ? a.e : "tired"; log.insertBefore(h("li", { class: r.ok ? "" : "is-bad", text: r.say }), log.firstChild); while (log.childNodes.length > 3) log.lastChild.remove();
        Object.keys(r.up).slice(0, 2).forEach(function (k) { if (r.up[k] >= .5 && !skip) fly(C.NAME[k] + " +" + Math.max(1, Math.round(r.up[k]))); }); if (r.fan >= 1 && !skip) fly("팬 +" + num(r.fan)); hud();
      }
      C.finish(S, tr, id, okN); hud(); if (!skip) await wait(fast ? 200 : 500);
    }
    var up = C.KEYS.map(function (k) { return [C.NAME[k], Math.round(tr.st[k]) - Math.round(before[k])]; }).filter(function (x) { return x[1]; });
    if (tr.fan - fan0 >= 1) up.push(["팬", Math.round(tr.fan - fan0)]); if (S.coins !== coin0) up.push(["코인", S.coins - coin0]);
    room(); await say("me", tr.stress > 75 ? "하아… 이번 달은 정말 힘들었어요." : tr.throat < 20 ? "콜록… 목이 좀 이상해요." : C.pick(["이번 달도 잘 보냈어요!", "저 조금 는 것 같지 않아요?", "다음 달에는 더 잘할 수 있어요!", "선생님, 저 오늘 칭찬받았어요!"]), { fx: up });
    var fell = C.fall(S, tr); if (fell) await illness(fell);
    if (S.month === tr.birth) await birthday();
    if (S.month === 8) await holiday(); else if (!fell && Math.random() < .55) { var e = C.event(S, tr); if (e) await event(e); }
    if (S.month % 3 === 0 && S.n > 0 && !fell) await evaluation();
    if (S.month === 12) await yearCard();
    C.next(S); mission("month"); if (S.month === 1) S.coins += 80;
  }
  async function monthEnd() {
    hud(); room(); await lvCheck();
    if (S.month === 1) { await say("원장님", josa("시즌 " + S.year, "이", "가") + " 시작됐어요! 올해도 끝까지 함께 가요.", { fx: [["코인", 80]] }); }
    home();
  }
  async function illness(f) {
    var tr = T(), I = D.ILL, miss = S.month % 3 === 0 && S.n > 0; sfx("sad"); show("sleep", {});
    await say("원장님", I[f.k].tx + (miss ? " 이번 월말평가는 다음 기회에 봐요." : ""), { fx: f.fx });
    show("room", { expr: "sad", pose: "shy", outfit: "pajama" });
    var n = await say("me", I[f.k].me, { ch: I.ch.map(function (c) { return c[0]; }) }), c = I.ch[n]; sfx("up"); view.who.expr = "calm"; await say("", c[1], { fx: C.fx(S, tr, c[2]) });
    await say("원장님", "하나 알려 줄게요. " + I.tip[(tr.ills - 1) % I.tip.length] + " 다음 달 초순까지 푹 쉬고, 다시 같이 해요!");
  }
  async function event(e) {
    show(e.sc, { expr: e.who === "me" ? e.e : "calm", pose: e.e === "sad" || e.e === "tired" ? "shy" : e.e === "happy" ? "wave" : e.e === "fire" ? "fight" : "stand", front: 1 });
    var n = await say(e.who, e.tx, { ch: e.ch.map(function (c) { return c[0]; }) }), c = e.ch[n], fx = C.fx(S, T(), c[2]);
    var good = (c[2].s || 0) <= 5; view.who.expr = good ? "happy" : "tired"; view.who.pose = good ? "cheer" : "stand"; sfx(good ? "up" : "no"); await say("", c[1], { fx: fx });
  }
  async function birthday() { show("party", { expr: "happy", pose: "cheer" }); sfx("big"); await say("me", "오늘 제 생일이에요! 기억하고 계셨어요?", { fx: C.fx(S, T(), { s: -30, b: 8, conf: 6, f: 20 }) }); }
  async function holiday() {
    show("sea", { expr: "happy", pose: "cheer" }); var n = await say("me", "신난다, 여름 방학이에요! 우리 뭐 해요?", { ch: D.HOLI.map(function (x) { return x[0]; }) }), H = D.HOLI[n];
    show(H[1], { expr: H[1] === "sleep" ? "sleep" : "happy", pose: H[1] === "write" ? "write" : "cheer", front: 1 }); sfx("up"); await say("", H[2], { fx: C.fx(S, T(), H[3]) });
  }
  async function talk() {
    var tr = T(), m = mood(tr); tr.talked = S.n; C.rec(S, "talk"); mission("talk"); show("room", { expr: m[0], pose: m[1] });
    var open = quiet() ? ["(칠판을 든다) ‘무슨 일이에요?’", "(칠판을 든다) ‘오늘은 제가 듣는 날이에요.’"] : tr.stress > 60 ? ["요즘 자꾸 한숨이 나와요…", "잠을 자도 피곤해요."] : tr.bond > 60 ? ["선생님이랑 얘기하면 힘이 나요!", "저 오늘 하고 싶은 말 진짜 많아요."] : ["앗, 선생님! 무슨 일이에요?", "오늘 연습 어땠냐고요? 음…"];
    var n = await say("me", C.pick(open), { ch: ["요즘 정말 잘하고 있어!", "오늘은 네 이야기를 들려줘", "기본을 잊지 말자"] });
    var R = [["칭찬을 들으니 어깨가 으쓱해졌어요.", { conf: 6, s: -10, b: 4 }], ["한참 이야기하고 나니 마음이 가벼워졌어요.", { s: -16, b: 8 }], ["고개를 끄덕이며 수첩에 적었어요.", { base: 5, kind: 6, s: 3, b: 1 }]][n];
    view.who.expr = "happy"; view.who.pose = "wave"; sfx("up"); await say("", R[0], { fx: C.fx(S, tr, R[1]) }); home();
  }

  /* ---------- 무대 게임: 음표가 동그라미에 올 때 누르기 / 마이크로 음 맞추기 ---------- */
  function playPick(sub, lv) {
    return new Promise(function (done) {
      var mic = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !root.hasAttribute("data-nomic") && !quiet();
      put(h("div", { class: "tr__talk" }, h("strong", { text: "무대에 서기 직전!" }), h("p", { class: "tr__say", text: sub + " 박자 게임은 세 단계 중에 골라요." }), h("div", { class: "tr__foot" },
        modeRow(lv === undefined ? T().rank + 1 : lv, function (m) { rhythm(lv, 0, m).then(done); }),
        mic ? btn("마이크로 직접 불러 주기", function () { voice().then(function (v) { if (v < 0) rhythm(lv, 0, S.mode || "mid").then(done); else done(v); }); }, "is-choice") : null,
        lv === undefined ? btn("연습생에게 맡기기", function () { done(.45); }, "is-choice") : null)));
    });
  }
  // 세 줄 박자 게임: 낮은 · 가운데 · 높은 음. 악보와 채점은 C.chart · C.Beat
  var LANE = [["낮은 음", "#8fc1e8"], ["가운데", "#f5c518"], ["높은 음", "#f7a8bd"]], KEYS = { ArrowLeft: 0, KeyA: 0, Digit1: 0, ArrowDown: 1, KeyS: 1, Digit2: 1, ArrowRight: 2, KeyD: 2, Digit3: 2 };
  function lvTx(lv) { var n = C.clamp(Math.ceil((lv + 2) / 2), 1, 5); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(n); }
  function modeRow(base, go) {
    var best = S.beat || {};
    return h("div", { class: "tr__modes", role: "group", "aria-label": "박자 게임 난이도" }, ["easy", "mid", "hard"].map(function (m) { var M = C.MODE[m]; return btn([h("b", { text: M[0] }), h("em", { text: lvTx(C.modeLv(base, m)) }), h("small", { text: M[4] }), h("small", { text: best[m] ? "최고 " + best[m] + "점" : "처음이에요" })], function () { S.mode = m; go(m); }, "is-choice is-" + m + ((S.mode || "mid") === m ? " is-last" : "")); }));
  }
  async function rhythm(hard, cnt, mode) {
    actx(); C.rec(S, "stage"); mission("stage"); mode = mode || "mid"; var lv = C.modeLv(hard === undefined ? T().rank + 1 : hard, mode), learn; S.seen = S.seen || {}; learn = !S.seen.beat3;
    if (learn) { S.seen.beat3 = 1; await say("원장님", "음표가 세 줄로 내려와요. 노란 줄에 닿는 순간, 그 줄 아래 버튼을 눌러요. 아무 때나 누르면 점수가 깎여요!"); }
    if (lv >= 1 && !S.seen.beatL) { S.seen.beatL = 1; await say("원장님", "꼬리가 긴 음표는 꼬리가 끝날 때까지 꾹 누르고 있어요. 숨을 길게 쓰는 것처럼요."); }
    if (lv >= 2 && !S.seen.beatD) { S.seen.beatD = 1; await say("원장님", "음표 두 개가 나란히 오면 두 줄을 같이 눌러요. 화음이에요!"); }
    if (lv >= 3 && !S.seen.beatX) { S.seen.beatX = 1; await say("원장님", "회색 ‘쉼’은 누르지 말고 그냥 보내요. 쉬는 것도 박자예요."); }
    var B = await beatPlay(lv, Math.round((cnt || 14) * 1.9), mode), raw = B.value(), v = C.clamp(raw * C.MODE[mode][3], 0, 1), p = Math.round(raw * 100), q = Math.round(v * 100), old = (S.beat = S.beat || {})[mode] || 0;
    S.beat[mode] = Math.max(old, p);
    C.rec(S, "perfect", B.n[0]); sfx(p >= 75 ? "big" : p >= 45 ? "ok" : "no");
    await new Promise(function (d) {
      var nx = btn("다음", d, "is-next");
      put(h("div", { class: "tr__run" }, h("h2", { text: C.MODE[mode][0] + " " + p + "점 · " + (p >= 95 ? "완벽한 무대!" : p >= 85 ? "정말 잘했어요!" : p >= 70 ? "좋은 무대였어요" : p >= 45 ? "조금 흔들렸어요" : "박자가 어려웠어요") }),
        h("dl", { class: "tr__beatres" }, [["완벽", B.n[0]], ["좋아요", B.n[1]], ["아슬아슬", B.n[2]], ["놓침", B.n[3]], ["헛누름", B.bad], ["최고 연속", B.best]].map(function (x) { return h("div", {}, h("dt", { text: x[0] }), h("dd", { text: x[1] })); })),
        h("p", { class: "tr__hint", text: (p > old && old ? "새 최고 점수예요! " : "") + (q !== p ? "무대 점수로는 " + q + "점이 들어가요. " : "") + (p < 45 && mode !== "easy" ? "다음에는 ‘" + (mode === "hard" ? "보통" : "쉬움") + "’으로 해도 좋아요." : p >= 90 && mode !== "hard" ? "다음에는 ‘" + (mode === "easy" ? "보통" : "어려움") + "’에 도전해 볼까요?" : "") }), h("div", { class: "tr__foot" }, nx)));
      nx.focus({ preventScroll: true });
    });
    save(); return v;
  }
  function beatPlay(lv, N, mode) {
    music(false);
    return new Promise(function (done) {
      var W = 480, H = 300, HY = 254, ch = C.chart(lv, N, mode), B = C.Beat(ch), c = h("canvas", { width: W, height: H, class: "tr__lane is-three", role: "img", "aria-label": "세 줄로 내려오는 음표" }), x = c.getContext("2d");
      var msg = h("p", { class: "tr__judge", role: "status", text: "준비…" }), start, prev, over = false, bits = [], held = [0, 0, 0], glow = [0, 0, 0], beatN = 0, t = 0, SC = [[60, 62], [67, 69], [76, 79]];
      ch.L.forEach(function (n) { n.m = SC[n.l][Math.random() < .5 ? 0 : 1]; });
      var keys = h("div", { class: "tr__keys" }, LANE.map(function (q, i) { var b = h("button", { type: "button", class: "tr__key", style: "background:" + q[1], text: q[0] }); b.addEventListener("pointerdown", function (e) { e.preventDefault(); down(i); if (b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (z) { } }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (k) { b.addEventListener(k, function () { rel(i); }); }); b.addEventListener("contextmenu", function (e) { e.preventDefault(); }); return b; }));
      function clock() { return start === undefined ? -9 : (performance.now() - start) / 1000; }
      function show(w, bad) { msg.textContent = w + (B.combo > 4 ? "  " + B.combo + "연속" : ""); msg.className = "tr__judge" + (bad ? " is-bad" : ""); view.who.expr = bad ? "wow" : B.combo > 9 ? "happy" : "sing"; }
      function down(i) {
        if (over || held[i]) return; held[i] = 1; keys.childNodes[i].classList.add("is-down"); var now = clock(); if (now < ch.L[0].t - .4) return; var r = B.press(i, now);
        if (r[0] > 2) { show(r[0] === 5 ? "쉼표예요! 누르지 않아요" : "헛눌렀어요", 1); tone(110, 0, .12, .07, "square"); return; }
        show(["완벽!", "좋아요!", "아슬아슬!"][r[0]]); glow[i] = 1; tone(hz(r[1].m), 0, r[1].len ? r[1].len : .35, .14); tone(hz(r[1].m - 12), 0, .25, .05, "square");
        if (!calm) for (var q = 0; q < (r[0] ? 4 : 9); q++) bits.push([80 + i * 160, HY, (Math.random() - .5) * 260, (Math.random() - .8) * 260, 1, LANE[i][1]]);
      }
      function rel(i) { if (!held[i]) return; held[i] = 0; keys.childNodes[i].classList.remove("is-down"); if (over) return; var n = B.release(i, clock()); if (n && n.q < 1) show("끝까지 눌러요!", 1); }
      function key(e) { var i = KEYS[e.code]; if (i === undefined) return; e.preventDefault(); if (e.type === "keyup") rel(i); else if (!e.repeat) down(i); }
      document.addEventListener("keydown", key); document.addEventListener("keyup", key);
      put(h("div", { class: "tr__run is-beat" }, h("p", { class: "tr__beatlv", text: C.MODE[mode][0] + " " + lvTx(lv) }), msg, c, keys));
      keys.scrollIntoView({ block: "nearest" }); var fitK = function () { if (!keys.isConnected) return removeEventListener("resize", fitK); setTimeout(function () { keys.scrollIntoView({ block: "nearest" }); }, 60); }; addEventListener("resize", fitK);
      addEventListener("blur", function () { [0, 1, 2].forEach(rel); }, { once: true });
      function go(now) {
        if (start === undefined) { start = now; prev = now; } if (now - prev > 400) start += now - prev; // 다른 앱에 다녀오면 그 자리에서 이어서
        var dt = Math.min(.05, (now - prev) / 1000); prev = now; t = (now - start) / 1000;
        var tb = .3 + beatN * ch.beat; if (tb < t + .05 && t < ch.end) { var b4 = beatN % 4; tone(b4 % 2 ? 190 : 82, Math.max(0, tb - t), .09, b4 % 2 ? .05 : .12, b4 % 2 ? "square" : "sine"); if (b4 === 0) tone(hz([36, 33, 41, 43][(beatN >> 2) % 4] + 12), Math.max(0, tb - t), ch.beat * 1.6, .06, "square"); if (beatN < 4) msg.textContent = ["셋", "둘", "하나", "시작!"][beatN]; beatN++; }
        B.tick(t).slice(-1).forEach(function () { show("놓쳤어요", 1); });
        x.fillStyle = "#12302f"; x.fillRect(0, 0, W, H);
        for (var i = 0; i < 3; i++) { x.globalAlpha = held[i] ? .32 : .1; x.fillStyle = LANE[i][1]; x.fillRect(i * 160 + 4, 0, 152, H); x.globalAlpha = 1; }
        x.fillStyle = "#f5c518"; x.fillRect(0, HY - 3, W, 6);
        for (i = 0; i < 3; i++) { x.strokeStyle = "#fff8ec"; x.lineWidth = 3 + glow[i] * 5; x.strokeRect(i * 160 + 18, HY - 15, 124, 30); glow[i] = Math.max(0, glow[i] - dt * 5); }
        ch.L.forEach(function (n) {
          if (n.r !== undefined && n.r !== 3 && !n.on && n.r !== 6) return; var y = HY - (n.t - t) / ch.show * HY, X = n.l * 160 + 22, tail = n.len / ch.show * HY; if (y < -20 || y - tail > H + 20) return;
          var col = n.x ? "#8b8f94" : LANE[n.l][1]; x.globalAlpha = n.r === 3 || n.r === 6 ? .28 : 1; if (n.on) y = HY;
          if (n.len) { var y2 = HY - (n.t + n.len - t) / ch.show * HY; x.fillStyle = "#33202e"; x.fillRect(X + 34, y2 - 3, 48, y - y2 + 3); x.fillStyle = col; x.fillRect(X + 38, y2, 40, y - y2); }
          x.fillStyle = "#33202e"; x.fillRect(X - 3, y - 14, 122, 28); x.fillStyle = col; x.fillRect(X, y - 11, 116, 22); x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(X + 4, y - 8, 108, 5);
          if (n.x) { x.fillStyle = "#fff"; x.font = 'bold 22px "Galmuri11",sans-serif'; x.textAlign = "center"; x.fillText("쉼", X + 58, y + 8); } x.globalAlpha = 1;
        });
        bits = bits.filter(function (b) { b[0] += b[2] * dt; b[1] += b[3] * dt; b[3] += 500 * dt; b[4] -= dt * 2; if (b[4] > 0) { x.globalAlpha = b[4]; x.fillStyle = b[5]; x.fillRect(b[0], b[1], 6, 6); x.globalAlpha = 1; } return b[4] > 0; });
        if (t > ch.end + .3) { over = true; document.removeEventListener("keydown", key); document.removeEventListener("keyup", key); music(true); return done(B); }
        requestAnimationFrame(go);
      }
      requestAnimationFrame(go);
    });
  }
  // 마이크 소리는 이 기기 안에서만 쓰고 저장하지 않아요
  function pitch(buf, rate) {
    var n = buf.length, i, rms = 0; for (i = 0; i < n; i++) rms += buf[i] * buf[i]; if (Math.sqrt(rms / n) < .012) return 0;
    var lo = Math.floor(rate / 900), hi = Math.min(Math.floor(rate / 75), n >> 1), d = new Float32Array(hi + 1), run = 0, half = n >> 1;
    for (var L = 1; L <= hi; L++) { var s = 0; for (i = 0; i < half; i += 2) { var q = buf[i] - buf[i + L]; s += q * q; } run += s; d[L] = s * L / (run || 1); }
    for (L = lo; L < hi; L++) if (d[L] < .14) { while (L + 1 < hi && d[L + 1] < d[L]) L++; var a = d[L - 1], b = d[L], c = d[L + 1], k = a + c - 2 * b; return rate / (L + (k ? (a - c) / (2 * k) : 0)); }
    return 0;
  }
  async function voice() {
    var a = actx(), stream; if (!a) return -1;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { await say("원장님", "마이크를 쓸 수 없어요. 이번에는 박자로 해 볼까요?"); return -1; }
    music(false); var src = a.createMediaStreamSource(stream), an = a.createAnalyser(); an.fftSize = 4096; src.connect(an); var buf = new Float32Array(2048);
    var msg = h("p", { class: "tr__judge", role: "status", text: "편한 높이로 ‘아~’ 해 보세요" }), c = h("canvas", { width: 640, height: 150, class: "tr__lane", role: "img", "aria-label": "내 소리 높이" }), x = c.getContext("2d"), quit = false;
    put(h("div", { class: "tr__run" }, msg, c, h("p", { class: "tr__hint", text: "흰 점이 노란 띠 안에 머물면 돼요. 목소리는 저장하지 않아요." }), btn("그만하기", function () { quit = true; }, "is-ghost")));
    function read() { an.getFloatTimeDomainData(buf); var f = pitch(buf, a.sampleRate); return f ? 69 + 12 * Math.log(f / 440) / Math.LN2 : 0; }
    function draw(tg, v, k) { x.fillStyle = "#12302f"; x.fillRect(0, 0, 640, 150); if (tg) { x.fillStyle = "#6b5a14"; x.fillRect(0, 52, 640, 46); x.fillStyle = "#f5c518"; x.fillRect(0, 52, 640 * k, 46); } if (v !== null) A.k.circ(x, 320, C.clamp(75 - v * 38, 10, 140), 11, "#ffffff", "#33202e"); }
    var base = [], t = performance.now(), score = 0;
    while (base.length < 12 && performance.now() - t < 9000 && !quit) { var p = read(); draw(0, p ? 0 : null, 0); if (p) base.push(p); await wait(60); }
    if (base.length < 12) { stream.getTracks().forEach(function (s) { s.stop(); }); music(true); if (!quit) await say("원장님", "소리가 잘 안 들려요. 이번에는 박자로 해 볼까요?"); return -1; }
    base.sort(function (p, q) { return p - q; }); base = Math.round(base[6]);
    C.rec(S, "stage"); mission("stage"); var P = [0, 2, 4, 2];
    for (var i = 0; i < P.length && !quit; i++) {
      var g = base + P[i]; msg.textContent = (i + 1) + " / 4 · 이 음을 들어 보세요"; draw(1, null, 0); tone(hz(g), 0, .9, .2); tone(hz(g + 12), 0, .7, .06); await wait(1150);
      msg.textContent = (i + 1) + " / 4 · 따라 불러요!"; var held = 0, t1 = performance.now(), lt = t1;
      while (held < 1 && performance.now() - t1 < 5500 && !quit) { var m = read(), now = performance.now(), off = null; if (m) { off = m - g; off -= 12 * Math.round(off / 12); if (Math.abs(off) < .62) held += (now - lt) / 1100; view.who.expr = "sing"; } lt = now; draw(1, off, Math.min(1, held)); await wait(45); }
      score += Math.min(1, held); sfx(held >= 1 ? "ok" : "no"); if (held >= 1) { C.rec(S, "perfect", 3); msg.textContent = "완벽!"; } await wait(350);
    }
    stream.getTracks().forEach(function (s) { s.stop(); }); src.disconnect(); music(true); return C.clamp(score / 4 * 1.08, 0, 1);
  }

  /* ---------- 월말평가 ---------- */
  async function evaluation() {
    var tr = T(), show12 = S.month === 12; show("stage", { expr: "fire", pose: "fight" });
    await say("원장님", show12 ? "올해 마지막 월말평가, 연말 쇼케이스예요! 가족과 친구들이 다 보러 왔어요." : S.month + "월 월말평가 날이에요. 기본기, 보컬 테크닉, 액팅, 스타일링을 볼게요.");
    view.who.pose = "stand"; var v = await playPick("한 곡을 무대에서 보여 주세요. 잘하면 점수가 올라가요."), r = C.eval4(S, tr, v);
    show("stage", { pose: "sing2", expr: "sing", mic: 1, front: 1 }); await tally([["기본기", r.four[0]], ["보컬 테크닉", r.four[1]], ["액팅", r.four[2]], ["스타일링", r.four[3]]], 10, "총점", r.total + " / 40");
    sfx(r.place <= 3 ? "big" : "ok"); show(r.place <= 3 ? "party" : "stage", { expr: r.place <= 3 ? "happy" : "fire", pose: r.place <= 3 ? "cheer" : "fight" });
    var fx = C.fx(S, tr, r.place <= 3 ? { conf: 6, s: -8, b: 3, f: 12 } : { base: 4, conf: 2 }); fx.push(["코인", r.coin]);
    var low = ["기본기", "보컬 테크닉", "액팅", "스타일링"][r.four.indexOf(Math.min.apply(null, r.four))];
    var was = tr.evl, dif = was && was.r === tr.rank ? r.total - was.t : null; tr.evl = { t: r.total, r: tr.rank };
    await say("원장님", "8명 가운데 " + r.place + "등이에요! " + (dif === null ? (was ? "등급이 올라서 이제 더 높은 기준으로 봐요. " + r.total + "점부터 다시 시작이에요." : C.pick(D.PRAISE)) : dif > 0 ? "지난번보다 " + dif + "점 올랐어요!" : dif === 0 ? "지난번과 같은 점수예요. 꾸준히 지키는 것도 실력이에요." : "지난번보다 " + -dif + "점 낮지만 괜찮아요. 그날 컨디션도 점수에 들어가요.") + " 다음에는 " + low + "부터 채워 봐요.", { fx: fx });
  }
  async function tally(rows, max, lab, tot) {
    var L = rows.map(function (r) { return h("li", {}, h("span", { text: r[0] }), h("i", {}, h("em", { style: "width:0" })), h("b", { text: "" })); }), sum = h("p", { class: "tr__total" }), nx = h("div", { class: "tr__foot" });
    put(h("div", { class: "tr__run" }, h("h2", { text: "점수 발표" }), h("ul", { class: "tr__tally" }, L), sum, nx));
    for (var i = 0; i < rows.length; i++) { await wait(calm ? 60 : 420); L[i].querySelector("em").style.width = C.clamp(rows[i][1] / (rows[i][2] || max) * 100, 0, 100) + "%"; L[i].lastChild.textContent = rows[i][1]; sfx("tap"); }
    await wait(calm ? 60 : 500); sum.textContent = lab + " " + tot; sfx("coin");
    return new Promise(function (d) { nx.appendChild(btn("다음", d, "is-next")); nx.lastChild.focus({ preventScroll: true }); });
  }

  /* ---------- 하루 분량 · 레벨 · 올해의 모습 · 버스킹 여행 ---------- */
  function restView() {
    show("sleep", {}); put(title("일정표를 다 썼어요", "이야기를 한 편 보면 1장이 생겨요. 날이 바뀌어도 " + D.DAY + "장이 생겨요."),
      h("p", { text: "일정표 없이도 할 수 있는 일이 많아요." }),
      h("div", { class: "tr__menu" }, dailyBtn(), btn([h("b", { text: "버스킹 여행" }), h("small", { text: C.ill(S, T()) ? "다 나으면 갈 수 있어요" : "별 모으기" })], function () { tourView(); }, "is-hot is-long", C.ill(S, T())),
        btn([h("b", { text: "꾸미기" }), h("small", { text: S.coordN === S.n ? "새 코디 짜기" : "코디 대결" })], function () { closet(); }, "is-pinky"),
        btn([h("b", { text: "진짜 활동" }), h("small", { text: "일정표 더 받기" })], realView)),
      demo ? h("div", { class: "tr__foot" }, btn("미리보기: 내일이 됐다고 해 보기", function () { S.day.d = ""; C.newDays(S, 1); newDay(); save(); home(); }, "is-ghost")) : null);
  }
  async function lvCheck() {
    var tr = T(), u = C.levelUp(S, tr); if (!u) return; save(); hud(); sfx("big"); view.who.expr = "happy"; view.who.pose = "cheer";
    await say("", "레벨이 올랐어요! Lv." + u.from + " → Lv." + u.to + (u.box.length ? " 선물 상자도 열렸어요!" : ""), { fx: [["코인", u.coin]] });
    for (var i = 0; i < Math.min(3, u.box.length); i++) await say("선물 상자", u.box[i]);
    var c = D.CITY.filter(function (x) { return x[1] > u.from && x[1] <= u.to; }); if (c.length && u.from > 1) await say("원장님", "새 도시에서 불러요! 버스킹 여행에 " + c.map(function (x) { return x[0]; }).join(", ") + " 길이 열렸어요.");
  }
  function starTx(n) { return "★★★".slice(0, n) + "☆☆☆".slice(n); }
  function cardQ(id) { var c = D.CARDS.filter(function (x) { return x[0] === id; })[0]; return { who: copy(look(T())), sc: c[3], pose: c[4], expr: c[5], cx: CX[c[3]], month: S.month, name: T().name, sub: c[1], date: "시즌 " + S.year, frame: "cream" }; }
  async function yearCard() {
    var tr = T(), r = C.card(S, tr), c = D.CARDS.filter(function (x) { return x[0] === r.id; })[0], q = cardQ(r.id); q.frame = ["cream", "cream", "mint", "yellow"][r.star]; S.cards[r.id].q = q; save(); hud();
    show("stage", { pose: "bow", expr: "smile" }); await say("원장님", "한 해가 끝났어요. 올해 " + josa(tr.name, "이는", "는") + " 어떤 모습이었을까요?");
    show(c[3], { pose: c[4], expr: c[5], mic: c[4] === "sing2" ? 1 : 0, front: 1 }, { crowd: 0 }); sfx("big");
    await new Promise(function (d) { put(h("div", { class: "tr__year" }, card(q, 1), h("div", {}, h("p", { class: "tr__goal", text: "올해의 모습 · " + c[1] }), h("p", { text: "“" + c[2] + "”" }), h("p", { class: "tr__hint", text: r.fresh ? "새 카드예요! 지금까지 " + Object.keys(S.cards).length + "가지를 모았어요." : r.up ? "별이 하나 늘었어요! " + starTx(r.star) : starTx(r.star) + " " + S.cards[r.id].n + "번째예요. 여러 번 나오면 별이 늘어요." }), chips([["코인", r.coin]]), r.box ? h("p", { text: "여섯 장 모은 선물: " + r.box }) : null, btn("다음", d, "is-main")))); });
  }
  function colTabs(i) { return h("div", { class: "tr__tabs", role: "group", "aria-label": "모으기" }, [["올해의 모습", cardsView], ["기록장", recView]].map(function (x, n) { return btn(x[0], x[1], "is-seg" + (n * 2 === i ? " is-on" : "")); })); }
  function cardsView() {
    put(title("모으기", "게임 속 12월마다 그해 키운 대로 카드가 한 장 나와요."), colTabs(0), h("div", { class: "tr__album is-cards" }, D.CARDS.map(function (c) {
      var x = S.cards[c[0]]; if (!x || !x.q) return h("div", { class: "tr__lock" }, h("b", { text: "?" }), h("small", { text: x ? c[1] : "아직이에요" }));
      return h("button", { type: "button", "aria-label": c[1], on: function () { sfx("tap"); put(title("모으기", "“" + c[2] + "”", cardsView), card(x.q, 1), h("p", { class: "tr__hint is-mid", text: starTx(C.star(x.n)) + " · " + x.n + "번 나왔어요" + (x.n < 6 ? " · " + (x.n < 3 ? 3 - x.n : 6 - x.n) + "번 더 나오면 별이 늘어요" : "") })); } }, card(x.q), h("small", { text: c[1] }), h("em", { text: starTx(C.star(x.n)) }));
    })));
  }
  function tourView(open) {
    var tr = T(), n = C.tourStars(S);
    put(title("전국 버스킹 여행", "일정표 없이 언제든 갈 수 있어요. 별 " + n + " / " + D.CITY.length * 3), h("p", { class: "tr__hint", text: quiet() ? "목을 쉬는 동안이라 노래 대신 춤과 손뼉으로 공연해요." : "별 9개마다 선물 상자가 나와요. 레벨이 오르면 새 도시가 열려요." }), h("div", { class: "tr__acts" }, D.CITY.map(function (c, i) {
      var ok = tr.lv >= c[1], s = S.tour[i] || 0; return btn([h("b", { text: c[0] }), h("small", { text: ok ? starTx(s) : "Lv." + c[1] + "부터" }), h("em", { class: "is-get", text: !ok ? "" : s === 3 ? "완벽!" : s ? "별 더 모으기" : "첫 공연" })], function () { trip(i); }, "is-act" + (ok && !s ? " is-hot" : ""), !ok);
    })));
  }
  async function trip(i) {
    var c = D.CITY[i], tr = T(); show(c[2], { pose: "wave", expr: "happy", front: 1 }, { crowd: 0 }); await say(c[0], c[3]);
    show(c[2], { pose: "sing2", expr: "sing", mic: 1, front: 1 }); var v = await playPick("박자를 50점, 75점, 90점 넘게 맞추면 별이 하나씩 늘어요.", Math.min(8, 1 + Math.floor(i / 3))), r = C.trip(S, tr, i, v); mission("trip"); save(); hud();
    show(c[2], { pose: r.star ? "cheer" : "shy", expr: r.star ? "happy" : "calm", front: 1 }); sfx(r.star ? "big" : "ok");
    await say(c[0], Math.round(v * 100) + "점! " + starTx(r.star) + (r.more ? " 새 별 " + r.more + "개를 얻었어요." : r.star === 3 ? " 완벽한 공연이었어요!" : " 다시 도전하면 별을 더 모을 수 있어요."), { fx: r.fx }); if (r.box) await say("선물 상자", r.box);
    await lvCheck(); room(); tourView();
  }

  /* ---------- 등급 올리기 ---------- */
  function conPick(list, sel, on) { var tr = T(); return h("div", { class: "tr__acts" }, list.map(function (c) { var g = C.guess(tr, c.id), w = C.wearPts(tr, c.id) >= 6; return btn([h("b", { text: c.n }), h("small", { text: c.d }), h("em", { class: g >= C.PASS ? "is-get" : g >= C.PASS - 10 ? "" : "is-pay", text: (g >= C.PASS + 8 ? "아주 좋음" : g >= C.PASS ? "해 볼 만함" : g >= C.PASS - 10 ? "조금 부족" : "많이 부족") + (w ? " · 옷 딱!" : "") })], function () { on(c.id); }, "is-act" + (sel === c.id ? " is-on" : "")); })); }
  function upView() {
    var tr = T(), R = D.rank(tr.rank), u = C.canUp(S, tr), con = D.CON.slice().sort(function (a, b) { return C.guess(tr, b.id) - C.guess(tr, a.id); })[0].id;
    function draw() {
      put(title(R.up, R.say), h("p", { class: "tr__goal", text: R.n + " → " + D.rank(tr.rank + 1).n }),
        h("ul", { class: "tr__need" }, h("li", { class: u.fan ? "is-ok" : "" , text: u.need ? "팬 " + num(u.need) + "명 (지금 " + num(tr.fan) + "명)" + (u.fan ? "" : " · 아직 모자라요") : "첫 오디션은 누구나 볼 수 있어요" }), h("li", { class: u.fresh ? "is-ok" : "", text: u.fresh ? "이번 달에 도전할 수 있어요" : "이번 달에는 이미 도전했어요" })),
        h("h3", { text: "어떤 무대를 보여 줄까요?" }), quiet() ? h("p", { class: "tr__hint", text: "목을 쉬는 동안이라 노래는 미리 녹음해 둔 것을 틀고, 춤과 표정으로 보여 줘요. 다 나은 뒤에 도전해도 좋아요." }) : null, conPick(D.CON, con, function (c) { con = c; draw(); }),
        h("p", { class: "tr__hint", text: "이 무대에는 " + D.CONW[con].split(" ").map(function (q) { return D.STYLE[q]; }).join(" · ") + " 옷이 잘 맞아요. 지금 옷은 " + C.wearPts(tr, con) + "점 (8점까지)" }), btn("옷 갈아입고 오기", function () { closet(upView); }, "is-ghost"),
        h("div", { class: "tr__sticky" }, btn("도전하기", function () { upRun(con); }, "is-main", !u.fan || !u.fresh)));
    }
    draw();
  }
  async function upRun(con) {
    var tr = T(), R = D.rank(tr.rank), r0 = tr.rank; held++; try { tr.tried = S.n;
    if (tr.rank === 1 && !tr.comp) { show("hall", { pose: "stand", expr: "fire" }); var n = await say("원장님", "어느 회사 오디션을 볼까요? 합격하면 그 회사가 잘하는 것을 더 빨리 배워요.", { ch: D.COMP.map(function (c) { return c.n + " · " + c.like + " (" + c.buff + ")"; }) }); upRun.co = D.COMP[n].id; }
    show(R.place, { pose: "bow", expr: "calm" }); await say("me", C.pick(["후… 떨지 말자. 연습한 대로만!", "안녕하세요! " + josa(tr.name, "입니다", "입니다") + ". 잘 부탁드립니다!", "선생님, 저 보고 계세요. 꼭 해낼게요."]));
    var v = await playPick(R.up + "! 여기서 잘하면 큰 점수를 받아요."), p = C.stage(S, tr, con, v), win = p.total >= C.PASS, old = C.maxCast(S), c = 0, lose = null;
    if (win) { if (r0 === 1) tr.comp = upRun.co || D.COMP[0].id; c = C.pass(S, tr); if (r0 === 2 && !tr.team) tr.team = "스타라이트"; } else lose = C.fx(S, tr, { base: 5, conf: 5, s: 6, b: 3 });
    } finally { held--; } save();
    show(R.place, { pose: "sing2", pose2: con === "dance" || con === "perf" ? "d2" : "sing", expr: "sing", mic: 1, front: 1 });
    await tally([["실력", Math.round(p.skill), 82], ["무대 게임", Math.max(0, Math.round(p.play)), 13], ["의상", p.wear, 8], ["컨디션 · 자신감", Math.max(0, Math.round(p.body + p.heart)), 8]], 82, "점수", p.total + " (합격 " + C.PASS + ")");
    if (win) {
      var N = D.rank(tr.rank); hud(); sfx("big"); show("party", { pose: "cheer", expr: "happy" }, { confetti: 1 });
      await say("원장님", ["합격이에요! 드디어 정식 연습생이에요!", "합격! 이제 진짜 회사 연습생이에요. 데뷔조에 들어갔어요!", "데뷔예요! 여기까지 정말 잘 왔어요.", "1위! 첫 트로피예요!", "객석이 꽉 찼어요. 콘서트 대성공!", "올해의 가수상 수상이에요!", "월드 투어 전 회차 매진이에요!", "올해의 아티스트! 이제 전설이에요."][tr.rank - 1] || "또 하나의 전설을 썼어요! 다음 무대가 기다려요.", { fx: [["코인", c]] });
      if (tr.rank === 4 || tr.rank === 6) C.rec(S, "win");
      if (tr.rank === 3) await team();
      await say("", "새 등급: " + N.n + ". 능력치가 " + N.cap + "까지 자랄 수 있어요." + (Object.keys(D.ACTS).some(function (a) { return D.ACTS[a].r === tr.rank; }) ? " 새 활동도 열렸어요!" : ""));
      if (C.maxCast(S) > old) await say("원장님", "이제 후배 연습생을 한 명 더 받을 수 있어요. ‘연습생’ 메뉴에서 만나 보세요!");
    } else {
      sfx("sad"); show("room", { pose: "shy", expr: "sad" }, { night: true });
      await say("me", C.PASS - p.total <= 6 ? "아깝다… 정말 조금 모자랐어요. 다음 달에 또 도전할래요!" : "아직 부족했나 봐요. 그래도 오늘 무대, 정말 많이 배웠어요.", { fx: lose });
    }
    save(); await lvCheck(); home();
  }
  function team() {
    return new Promise(function (done) {
      var i = h("input", { id: "trTeam", maxlength: 10, autocomplete: "off", placeholder: "스타라이트" });
      put(h("div", { class: "tr__form" }, h("label", { for: "trTeam", text: "데뷔할 이름을 지어 주세요 (팀 이름도 좋아요)" }), i, btn("이 이름으로 데뷔!", function () { T().team = clean(i.value, 10) || "스타라이트"; done(); }, "is-main")));
    });
  }

  /* ---------- 새 노래 ---------- */
  function albumView() {
    var tr = T(), name = C.title(), con = D.CON[0].id;
    function draw() {
      show("record", { pose: "sing", expr: "sing", phones: 1 });
      put(title("새 노래 내기", "석 달에 한 번 낼 수 있어요."), h("div", { class: "tr__song" }, h("small", { text: "노래 제목" }), h("b", { text: "〈" + name + "〉" }), btn("다른 제목", function () { name = C.title(); draw(); }, "is-ghost")),
        h("h3", { text: "어떤 노래인가요?" }), conPick(D.CON, con, function (c) { con = c; draw(); }), h("div", { class: "tr__sticky" }, btn("녹음하고 발표하기", go, "is-main")),
        tr.songs.length ? h("h3", { text: "지금까지 낸 노래 " + tr.song + "곡" }) : null, tr.songs.length ? h("ol", { class: "tr__disc" }, tr.songs.slice(0, 12).map(function (s) { return h("li", {}, h("b", { text: "〈" + s.t + "〉" }), h("span", { text: "시즌 " + s.y + " · " + s.m + "월" }), h("em", { text: s.p + "위" })); })) : null);
    }
    async function go() {
      show("tv", { pose: "sing2", expr: "fire", mic: 1, front: 1 }); var v = await playPick("〈" + name + "〉 첫 방송 무대예요!"), r = C.release(S, tr, con, name, v); save();
      show("concert", { pose: "sing2", pose2: con === "ballad" ? "sing" : "d2", expr: "sing", mic: 1, front: 1 }, { confetti: r.pos === 1 }); sfx(r.pos <= 10 ? "big" : "up");
      await say("DJ", r.pos === 1 ? "이번 주 1위는… 〈" + name + "〉! 축하합니다!" : "〈" + name + "〉, 이번 주 " + r.pos + "위에 올랐습니다!", { fx: [["팬", r.fan], ["코인", r.coin]] }); home();
    }
    draw();
  }

  /* ---------- 가게 ---------- */
  function shop(tab) {
    var tr = T(); hud(); show("style", { pose: "hips", expr: "happy" });
    var tabs = h("div", { class: "tr__tabs", role: "group", "aria-label": "가게" }, [["snack", "간식"], ["gear", "장비"]].map(function (x) { return btn(x[1], function () { shop(x[0]); }, "is-seg" + (tab === x[0] ? " is-on" : "")); })), body;
    var eat = S.day.snack || 0; function full(q) { var k; for (k in q) if (!(k === "s" && tr.stress < 1) && !(k === "t" && tr.throat > 99)) return false; return true; }
    if (tab === "snack") body = h("div", { class: "tr__acts" }, D.SHOP.snack.map(function (x) { var c = Math.round(x[2] * (1 + .25 * tr.rank)); return btn([h("b", { text: x[1] }), h("small", { text: x[3] }), h("em", { text: full(x[4]) ? "지금은 괜찮아요" : eat >= 3 ? "내일 또 와요" : num(c) + " 코인" })], function () { S.coins -= c; S.day.snack = eat + 1; C.fx(S, tr, x[4]); sfx("up"); fly(x[3]); save(); shop(tab); }, "is-act", S.coins < c || eat >= 3 || full(x[4])); }));
    else body = h("div", { class: "tr__acts" }, D.SHOP.gear.map(function (x) { var c = C.gearCost(S, x[0]), l = S.gear[x[0]] || 0; return btn([h("b", { text: x[1] + (l ? " Lv." + l : "") }), h("small", { text: josa(x[3], "이", "가") + " 4% 더 빨리 자라요" }), h("em", { text: num(c) + " 코인" })], function () { S.coins -= c; S.gear[x[0]] = l + 1; sfx("coin"); save(); shop(tab); }, "is-act", S.coins < c); }));
    put(title("가게", "코인 " + num(S.coins) + (tab === "snack" ? " · 간식은 하루에 세 개까지 (오늘 " + eat + "개)" : "")), tabs, body);
  }

  /* ---------- 꾸미기방 ---------- */
  var CROP = { top: [-146, .78], bottom: [-72, .56], shoes: [-12, 1.3], head: [-222, .8], eyes: [-198, 1.3], neck: [-168, 1.2], bag: [-128, .42], back: [-146, .42], hair: [-190, .62], face: [-198, 1.3] };
  var PCROP = { fit: [-92, .3], head: [-196, 1.15], eyes: [-192, 1.7], neck: [-168, 1.2], bag: [-110, .42], back: [-120, .36], hair: [-176, .72] };
  function thumb(who, crop) { var art = A.pic && A.pic.has(who); if (art && !A.pic.ready(who)) A.pic.when(function again() { if (!A.pic.ready(who)) return A.pic.when(again); x.fillRect(0, 0, 72, 72); A.char(x, w); }); var c = h("canvas", { width: 144, height: 144, "aria-hidden": "true" }), x = c.getContext("2d"), q = (art ? PCROP[crop] : 0) || CROP[crop], w = {}, k; for (k in who) w[k] = who[k]; w.x = 36; w.y = 36 - q[0] * q[1]; w.scale = q[1]; w.t = 1; w.still = 1; w.noShadow = 1; w.pose = "stand"; w.expr = "smile"; w.pose2 = null; x.scale(2, 2); x.fillStyle = "#e3f2fb"; x.fillRect(0, 0, 72, 72); A.char(x, w); return c; }
  function copy(w) { return JSON.parse(JSON.stringify(w)); }
  function stars(v) { var n = C.clamp(Math.round(v / 2.2), 0, 5); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(n); }
  function closet(back) {
    var tr = T(), w = copy(tr.wear), art = C.art(tr), tab = art ? "fit" : "top", last = ["stand", "hips", "wave", "cheer", "shy"], pi = 0, keepY = 0, ok = C.has, prev = null;
    if (typeof back !== "function") back = home;
    // 일러스트 옷으로 처음 들어오면, 가진 상의에 맞는 옷을 그대로 넘겨줌
    if (art) { D.WEAR.top.forEach(function (x) { if (ok(S, "top", x[0])) S.own["fit." + A.pic.fit({ top: x }, tr.girl)[0]] = 1; }); if (w.fit[0] === "none") { w.fit = A.pic.fit(w, tr.girl).concat("plain"); tr.wear = copy(w); } save(); }
    else if (w.fit[0] !== "none") { w.fit = ["none", "red"]; tr.wear = copy(w); save(); }
    var slots = D.SLOT.filter(function (s) { return art ? !/^(top|bottom|shoes)$/.test(s[0]) : s[0] !== "fit"; });
    function who() { var l = look(tr); l.wear = w; return l; }
    function pic(sp) { var f = tab === "hair" || tab === "make" || tab === "eyes"; show("closet", { wear: w, pose: last[pi], expr: sp && !f ? "happy" : "smile" }, { face: f, big: art, sparkle: sp ? (performance.now() - t0) / 1000 + .8 : 0 }); }
    function need() { return slots.map(function (s) { return s[0]; }).filter(function (s) { return !ok(S, s, w[s][0]); }); }
    function cost() { return need().reduce(function (a, s) { return a + C.item(s, w[s][0])[2]; }, 0); }
    function wearNow() { if (!need().length) { tr.wear = copy(w); save(); } }
    function sw(list, cur, on, hexOf) { return h("div", { class: "tr__sw", role: "group" }, list.map(function (c) { var b = h("button", { type: "button", class: cur === c[0] ? "is-on" : "", title: c[1], "aria-label": c[1], "aria-pressed": cur === c[0] ? "true" : "false", on: function () { actx(); sfx("tap"); on(c[0]); } }); b.style.background = hexOf(c); return b; })); }
    function grid(cells) { return h("div", { class: "tr__grid" }, cells); }
    function cell(cv2, name, note, on, cls) { return h("button", { type: "button", class: "tr__cell " + (cls || ""), on: function () { actx(); sfx("tap"); on(); } }, cv2, h("b", { text: name }), note ? h("small", { text: note }) : null); }
    function draw(sp) {
      var body = [], y = scrollY; pic(sp);
      if (tab === "hair") {
        body.push(grid(D.HAIR[tr.girl ? "girl" : "boy"].map(function (x) { var l = who(); l.hair = x[0]; l.wear = C.fullWear(w); l.wear.head = ["none", "red"]; return cell(thumb(l, "hair"), x[1], "", function () { tr.hair = x[0]; save(); draw(1); }, tr.hair === x[0] ? "is-on" : ""); })));
        body.push(h("h3", { text: "머리 색" }), sw(D.COLOR, tr.color, function (c) { tr.color = c; save(); draw(1); }, function (c) { return A.HAIRC[c[0]][0]; }));
        if (!art) body.push(h("h3", { text: "앞머리 브릿지" }), sw([["none", "없음"]].concat(D.COLOR), tr.hl, function (c) { tr.hl = c; save(); draw(1); }, function (c) { return c[0] === "none" ? "linear-gradient(135deg,#fff 46%,#c23a34 46% 54%,#fff 54%)" : A.HAIRC[c[0]][0]; }));
      } else if (tab === "make") {
        body.push(grid(D.MAKE.map(function (x) { var l = who(); l.make = x[0]; l.wear = C.fullWear(w); l.wear.eyes = ["none", "red"]; return cell(thumb(l, "face"), x[1], "", function () { tr.make = x[0]; save(); draw(1); }, tr.make === x[0] ? "is-on" : ""); })));
        body.push(h("h3", { text: "눈 색" }), sw(D.EYE, tr.eye, function (c) { tr.eye = c; save(); draw(1); }, function (c) { return c[0]; }));
        body.push(h("h3", { text: "피부 톤" }), sw(D.SKIN, String(tr.skin), function (c) { tr.skin = +c; save(); draw(1); }, function (c) { return A.SKINS[+c[0]][0]; }));
      } else {
        var v = w[tab];
        body.push(grid(D.WEAR[tab].filter(function (x) { return C.fits(x, tr.girl) && !(tab === "fit" && x[0] === "none"); }).map(function (x) {
          var l = who(), own = ok(S, tab, x[0]), can = C.can(S, tab, x[0]); l.wear = copy(w); l.wear[tab] = [x[0], v[1], v[2]]; if (tab === "top") { l.wear.neck = ["none", "red"]; l.wear.bag = ["none", "red"]; }
          return cell(thumb(l, tab), !tr.girl && tab === "fit" && D.BOYFIT[x[0]] || x[1], own ? (x[4] ? x[4].split(" ").map(function (q) { return D.STYLE[q]; }).join(" · ") : "") : can ? (x[2] ? num(x[2]) + " 코인" : "받을 수 있어요") : x[6] ? "코디 1등 " + x[6] + "번" : D.rank(x[3]).n + "부터", function () { w[tab] = [x[0], v[1], v[2] || "plain"]; wearNow(); draw(1); }, (v[0] === x[0] ? "is-on " : "") + (own ? "" : can ? "is-new" : "is-lock"));
        })));
        if (v[0] !== "none") body.push(h("h3", { text: "색" }), sw(D.CLOTHC, v[1], function (c) { v[1] = c; wearNow(); draw(); }, function (c) { return A.CLOTH[c[0]]; }));
        if (tab === "top" || tab === "bottom") body.push(h("h3", { text: "무늬" }), h("div", { class: "tr__tabs" }, D.PAT.map(function (x) { return btn(x[1], function () { v[2] = x[0]; wearNow(); draw(); }, "is-seg" + (v[2] === x[0] ? " is-on" : "")); })));
      }
      var st = C.style(w, tr.make), best = Object.keys(st).sort(function (a, b) { return st[b] - st[a]; }).slice(0, 2), nd = need(), lock = nd.filter(function (s) { return !C.can(S, s, w[s][0]); }), co = cost();
      put(title("꾸미기방", "코인 " + num(S.coins) + " · 모은 옷 " + C.count(S) + "벌", function () { back(); }),
        h("p", { class: "tr__mood", text: best.map(function (k) { return D.STYLE[k] + " " + stars(st[k]); }).join("   ") + (C.harmony(w) >= 1 ? "   색 조화 좋아요" : C.harmony(w) < .5 ? "   색이 조금 많아요" : "") }),
        h("div", { class: "tr__row is-tools" }, btn(prev ? "되돌리기" : "랜덤", function () { if (prev) { w = prev; prev = null; wearNow(); return draw(1); } prev = copy(w); w = C.shuffle(S, tr); wearNow(); pi = (pi + 1) % last.length; draw(1); }), btn("포즈", function () { pi = (pi + 1) % last.length; pic(); }), btn("저장", looks), btn("사진", function () { photo(function () { closet(back); }); }), btn("대결", function () { coord(function () { closet(back); }); }, S.coordN === S.n ? "" : "is-hot")),
        h("div", { class: "tr__tabs is-slots", role: "group", "aria-label": "꾸밀 곳" }, [["hair", "머리"]].concat(art ? [] : [["make", "화장 · 눈"]], slots).map(function (x) { return btn(x[1], function () { tab = x[0]; prev = null; draw(); }, "is-seg" + (tab === x[0] ? " is-on" : "")); })),
        h("div", { class: "tr__wear" }, body), demo ? btn(art ? "미리보기: 예전 그림으로 보기" : "미리보기: 새 그림으로 보기", function () { A.pic.set(!art); closet(back); }, "is-ghost") : null,
        nd.length ? h("div", { class: "tr__sticky" }, h("p", { class: "tr__fore", text: lock.length ? "아직 가질 수 없는 옷이에요. 구경만 할 수 있어요." : "입어 보는 중 · " + nd.map(function (s) { return C.item(s, w[s][0])[1]; }).join(", ") }), h("div", { class: "tr__row is-half" }, btn("벗기", function () { nd.forEach(function (s) { w[s] = tr.wear[s].slice(); }); draw(); }), btn(lock.length ? "아직 잠겨 있어요" : co ? "사서 입기 · " + num(co) + " 코인" : "받아서 입기", function () { if (nd.every(function (s) { return C.buy(S, s, w[s][0]); })) { wearNow(); sfx("up"); fly("새 옷이 생겼어요!"); hud(); draw(1); } }, "is-main", lock.length || S.coins < co))) : null);
      if (Math.abs(scrollY - y) > 2 && draw.on) scrollTo(0, y); draw.on = 1;
    }
    function looks() {
      wearNow();
      put(title("꾸미기방", "마음에 드는 코디를 여섯 벌까지 저장해요.", function () { draw(); }), grid([0, 1, 2, 3, 4, 5].map(function (i) {
        var L = tr.looks[i]; if (!L) return h("div", { class: "tr__cell is-empty" }, h("b", { text: "빈칸" }), btn("지금 코디 저장", function () { if (need().length) { fly("산 옷만 저장돼요", 1); return; } tr.looks[i] = { wear: copy(w), hair: tr.hair, color: tr.color, hl: tr.hl, make: tr.make }; for (var k = 0; k < i; k++) if (tr.looks[k] === undefined) tr.looks[k] = null; save(); sfx("up"); looks(); }));
        var l = who(), k2; for (k2 in L) l[k2] = L[k2]; var c = thumb(l, "back");
        return h("div", { class: "tr__cell is-look" }, c, btn("입기", function () { w = copy(L.wear); ["hair", "color", "hl", "make"].forEach(function (k) { tr[k] = L[k]; }); wearNow(); draw(1); }, "is-main"), btn("비우기", function () { confirmBox("저장한 코디를 비울까요?", "비우기", function () { tr.looks[i] = null; save(); looks(); }, looks); }, "is-ghost"));
      })));
    }
    draw();
  }

  /* ---------- 이달의 코디 대결 ---------- */
  function coord(back) {
    var tr = T(), H = C.theme(S), done = S.coordN === S.n, slot = D.SLOT.filter(function (s) { return s[0] === H[3]; })[0][1], col = D.CLOTHC.filter(function (c) { return c[0] === H[4]; })[0][1], has = tr.wear[H[3]][0] !== "none", hasC = C.slots(tr.wear).some(function (s) { return tr.wear[s[0]][0] !== "none" && tr.wear[s[0]][1] === H[4]; }), m = C.match(tr.wear, tr.make, H[2]);
    show("style", { pose: "hips", expr: "fire" });
    put(title("이달의 코디 대결", "한 달에 한 번, 주제가 매달 바뀌어요.", back), h("p", { class: "tr__goal", text: "주제: " + H[0] }), h("p", { text: H[1] }),
      h("ul", { class: "tr__need is-gap" }, h("li", { class: m > .72 ? "is-ok" : "", text: "느낌: " + H[2].split(" ").map(function (q) { return D.STYLE[q]; }).join(" · ") + (m > .72 ? " (아주 좋아요)" : m > .5 ? " (괜찮아요)" : " (아직 달라요)") }), h("li", { class: has ? "is-ok" : "", text: "꼭 있으면 좋은 것: " + slot }), h("li", { class: hasC ? "is-ok" : "", text: "오늘의 색: " + col }), h("li", { class: C.harmony(tr.wear) >= 1 ? "is-ok" : "", text: "색은 세 가지까지가 예뻐요 (지금 " + C.colors(tr.wear) + "가지)" })),
      h("div", { class: "tr__sticky" }, h("div", { class: "tr__row is-half" }, btn("옷 갈아입기", back), btn(done ? "다음 달에 또 열려요" : "이 코디로 나가기", go, "is-main", done))));
    async function go() {
      show("stage", { pose: "hips", pose2: "wave", expr: "happy", front: 1 }); var q = C.coord(S, tr); mission("coord"); save(); hud();
      await tally(q.rows, 60, "점수", q.total + " / 100"); show(q.place === 1 ? "party" : "stage", { pose: q.place === 1 ? "cheer" : "wave", expr: q.place < 3 ? "happy" : "smile" }); sfx(q.place === 1 ? "big" : "up");
      var got = D.SLOT.reduce(function (a, s) { return a.concat(D.WEAR[s[0]].filter(function (x) { return q.place === 1 && x[6] === S.rec.coord; }).map(function (x) { return x[1]; })); }, []);
      await say("원장님", q.place + "등이에요! 다른 연습생들은 " + q.rivals.join(", ") + "점이었어요." + (got.length ? " 1등 " + S.rec.coord + "번 기념으로 ‘" + got.join(", ") + "’ 선물이 열렸어요. 꾸미기방에서 받아 가세요!" : q.place === 1 ? " 오늘 가장 빛난 연습생이에요." : " 다음 달 주제에서 또 만나요."), { fx: [["코인", q.coin], ["팬", q.fan]] }); back();
    }
  }

  /* ---------- 포토카드 ---------- */
  function card(p, big) {
    var a = h("canvas", { width: A.W * A.RS, height: A.H * A.RS }), c = h("canvas", { width: 460, height: 640, role: "img", "aria-label": p.name + " 포토카드" }), x = c.getContext("2d"), F = D.FRAME.filter(function (f) { return f[0] === p.frame; })[0], ink = p.frame === "green" || p.frame === "night" ? "#ffffff" : "#33202e", w = {}, k;
    for (k in p.who) w[k] = p.who[k]; w.pose = p.pose; w.expr = p.expr; if (p.pose === "sing2") { w.mic = 1; w.front = 1; }
    Scene.draw(a.getContext("2d"), p.sc, 1.3, w, { month: p.month, lv: 4, girl: w.girl, crowd: 0, group: [], zoom: 1 });
    x.fillStyle = F[2]; x.fillRect(0, 0, 460, 640); x.imageSmoothingEnabled = true; x.drawImage(a, ((p.cx || 238) - 121) * A.RS, 0, 242 * A.RS, 300 * A.RS, 20, 20, 420, 520); x.strokeStyle = "#33202e"; x.lineWidth = 6; x.strokeRect(20, 20, 420, 520); x.strokeRect(3, 3, 454, 634);
    x.fillStyle = ink; x.textBaseline = "alphabetic"; x.font = "700 38px Galmuri11, sans-serif"; x.fillText(p.name, 28, 592); x.font = "22px Galmuri11, sans-serif"; x.fillText(p.sub, 28, 622); x.textAlign = "right"; x.fillText(p.date, 432, 622); A.k.star(x, 414, 576, 17, "#f5c518", "#33202e");
    if (big) c.className = "tr__card"; else c.className = "tr__card is-small"; return c;
  }
  var CX = { vocal: 232, sea: 222, dance: 226, cafe: 166, park: 238, street: 238, world: 222 };
  function photo(back) {
    var tr = T(), p = { sc: "style", pose: "hips", expr: "smile", frame: "cream" };
    function make() { return { who: copy(look(tr)), sc: p.sc, pose: p.pose, expr: p.expr, frame: p.frame, cx: CX[p.sc], month: S.month, name: tr.name, sub: tr.team || D.rank(tr.rank).n, date: "시즌 " + S.year + " · " + S.month + "월" }; }
    function seg(L, k, lab) { return h("fieldset", { class: "tr__seg" }, h("legend", { text: lab }), L.map(function (x) { return btn(x[1], function () { p[k] = x[0]; draw(); }, "is-seg" + (p[k] === x[0] ? " is-on" : "")); })); }
    function draw() {
      show(p.sc, { pose: p.pose, expr: p.expr, mic: p.pose === "sing2" ? 1 : 0, front: 1 }, { crowd: 0 });
      put(title("포토카드 찍기", "배경은 등급이 오르면 더 열려요.", back), h("div", { class: "tr__form" }, seg(D.PCB.filter(function (b) { return b[2] <= tr.rank; }), "sc", "배경"), seg(D.PCP, "pose", "포즈"), seg(D.PCE, "expr", "표정"), seg(D.FRAME, "frame", "테두리")),
        h("div", { class: "tr__sticky" }, h("div", { class: "tr__row is-half" }, btn("앨범 보기 " + S.album.length + "장", album), btn("찰칵!", function () { var q = make(); S.album.unshift(q); S.album = S.album.slice(0, 24); C.rec(S, "photo"); mission("photo"); save(); sfx("up"); view1(q, draw); }, "is-main"))));
    }
    function view1(q, bk) {
      var c = card(q, 1), can = !root.hasAttribute("data-nomic");
      put(title("포토카드", "앨범에 24장까지 모아요. 넘으면 가장 오래된 것부터 빠져요.", bk), c, h("div", { class: "tr__row is-mid" }, can ? btn("사진으로 저장", function () { c.toBlob(function (b) { var f = new File([b], "photocard.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer:coarse)").matches) navigator.share({ files: [f] }).catch(function () {}); else { var u = URL.createObjectURL(b), l = h("a", { href: u, download: "photocard.png" }); document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); } }); }, "is-main") : null, btn("앨범에서 빼기", function () { confirmBox("이 포토카드를 앨범에서 뺄까요? 다시 돌아오지 않아요.", "빼기", function () { S.album = S.album.filter(function (x) { return x !== q; }); save(); album(); }, function () { view1(q, bk); }); }, "is-ghost")));
    }
    function album() { put(title("포토카드 앨범", S.album.length ? "누르면 크게 보여요." : "아직 비었어요. 첫 장을 찍어 보세요!", draw), h("div", { class: "tr__album" }, S.album.map(function (q) { return h("button", { type: "button", "aria-label": q.name + " " + q.date, on: function () { sfx("tap"); view1(q, album); } }, card(q)); }))); }
    draw();
  }

  /* ---------- 연습생 · 오늘 할 일 · 기록장 ---------- */
  function castView() {
    var max = C.maxCast(S);
    put(title("우리 연습생들", "고른 연습생의 일정을 짜요. 다른 연습생은 스스로 조금씩 연습해요."), h("div", { class: "tr__acts" }, S.cast.map(function (x, i) { return btn([h("b", { text: x.name }), h("small", { text: D.rank(x.rank).n + " · 팬 " + num(x.fan) + "명" }), h("em", { class: i === S.cur ? "is-get" : "", text: i === S.cur ? "함께하는 중" : "만나러 가기" })], function () { S.cur = i; save(); home(); }, "is-act" + (i === S.cur ? " is-on" : "")); }),
      S.cast.length < 5 ? btn([h("b", { text: "새 후배 받기" }), h("small", { text: S.cast.length < max ? "빈자리가 있어요!" : josa(D.rank([3, 4, 5, 7][S.cast.length - 1]).n, "이", "가") + " 되면 열려요" }), h("em", { text: S.cast.length < max ? "만나기" : "" })], function () { create(false); }, "is-act" + (S.cast.length < max ? " is-hot" : ""), S.cast.length >= max) : null));
  }
  function dayView() {
    if (S.day.d !== today()) newDay();
    put(title("오늘 할 일", "아침 5시에 새로 바뀌어요. 놀러 온 날 " + (S.rec.day || 1) + "일"), h("div", { class: "tr__acts" }, MIS.map(function (m) { var v = Math.min(m[2], S.day.m[m[0]] || 0), got = S.day.got[m[0]]; return btn([h("b", { text: m[1] }), h("small", { text: v + " / " + m[2] }), h("em", { class: "is-get", text: got ? "받았어요" : "코인 " + num(m[3] * (1 + .3 * T().rank)) })], function () { S.day.got[m[0]] = 1; S.coins += Math.round(m[3] * (1 + .3 * T().rank)); sfx("coin"); save(); hud(); dayView(); }, "is-act" + (v >= m[2] && !got ? " is-hot" : ""), v < m[2] || got); })));
  }
  function recView() {
    put(title("모으기", "단계가 끝나면 다음 단계가 계속 나와요."), colTabs(2), h("ul", { class: "tr__rec" }, D.REC.map(function (r) { var l = C.recLv(S, r); return h("li", {}, h("b", { text: r[1] }), h("span", { text: num(l.v) + r[2] + (l.next ? " / " + num(l.next) + r[2] : "") }), h("i", {}, h("em", { style: "width:" + C.clamp(l.next ? l.v / l.next * 100 : 100, 0, 100) + "%" })), h("small", { text: "별 " + l.lv + "개" })); })),
      h("div", { class: "tr__row" }, btn(snd ? "소리 끄기" : "소리 켜기", function () { sound(!snd); hud(); recView(); }, "is-ghost"), btn("첫 화면으로", function () { save(); S = null; music(false); titleView(); }, "is-ghost"),
        demo ? btn("미리보기: 다음 등급으로 건너뛰기", function () { var tr = T(), k; C.pass(S, tr); if (!tr.comp && tr.rank > 1) tr.comp = D.COMP[0].id; if (!tr.team && tr.rank > 2) tr.team = "스타라이트"; for (k in tr.st) tr.st[k] = Math.max(tr.st[k], C.cap(tr) * .35); tr.lv = C.level(tr); save(); hud(); recView(); }, "is-ghost") : null),
      h("p", { class: "tr__hint", text: "기록은 이 기기에 저절로 저장돼요. 회사 · 사람 · 노래 이름은 모두 지어낸 것이에요." }));
  }
  document.addEventListener("visibilitychange", function () { if (ac && document.hidden) ac.suspend(); else if (ac) ac.resume(); if (!document.hidden && S && !away && S.day.d !== today() && panel.querySelector(".tr__menu")) home(); });
  // 다른 창에서도 열었으면 이 창은 멈추고, 누르면 새 기록으로 이어서 함
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY || !S || away) return; away = true; music(false);
    root.appendChild(h("div", { class: "tr__away", role: "alertdialog" }, h("p", { text: "다른 창에서 게임을 하고 있어요. 기록이 섞이지 않게 이 창은 멈췄어요." }), h("button", { type: "button", class: "tr__btn is-main", text: "이 창에서 이어 하기", on: function () { location.reload(); } })));
  });
  window.TraineeGame = { state: function () { return S; }, set: function (s) { S = s; save(); start(); }, home: home };
  titleView();
})();
