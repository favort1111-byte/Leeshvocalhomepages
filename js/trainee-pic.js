/* 아이돌 연습생 키우기 — 일러스트 연습생 (2026-12-30)
   머리 그림(얼굴 · 머리카락 · 표정)과 옷 그림을 목에서 이어 붙이고 색을 입힘. 그림은 assets/trainee/*.webp
   h_<머리>.webp = [얼굴 300×430][머리카락 회색 300×430][표정 넷 150×110: happy calm sad sing], b_<옷>.webp = [옷][색 바뀌는 곳 회색]
   턱 자리: 머리 (150,232) · 옷 (가운데,40). 턱에서 발끝까지 700. h_m_ · b_m_ = 남자 연습생, h_f_ = 이야기 친구들(자기 얼굴 그대로) */
(function () {
  "use strict";
  var A = window.TraineeArt, D = window.TraineeData, old = A.char, IM = {}, MADE = {}, keys = [], wait = [], U = 180 / 700;
  var EXP = { happy: 0, calm: 1, tired: 1, sleep: 1, sad: 2, sing: 3, wow: 3 };
  var P = A.pic = { on: true, has: function (o) { return !!(P.on && o.art); } };
  try { if (localStorage.getItem("leesh_trainee_pic") === "0") P.on = false; } catch (e) { /* private */ }
  P.set = function (v) { P.on = v; try { localStorage.setItem("leesh_trainee_pic", v ? "1" : "0"); } catch (e) { /* private */ } };
  P.when = function (fn) { wait.push(fn); };
  function img(n) {
    var q = IM[n]; if (q) return q.ok ? q : null;
    q = IM[n] = new Image(); q.decoding = "async";
    q.onload = function () { q.ok = 1; var w = wait; wait = []; w.forEach(function (f) { f(); }); };
    q.onerror = function () { q.bad = 1; }; q.src = (window.TRAINEE_ART || "assets/trainee/") + n + ".webp"; return null;
  }
  function cv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  // 회색 그림에 색 입히기: 곱하기 + 어두운 색은 결이 보이게 살짝 밝힘
  function tint(im, sx, w, h, hex, lift) {
    var c = cv(w, h), x = c.getContext("2d"), q = rgb(hex), l = (q[0] * .3 + q[1] * .59 + q[2] * .11) / 255, top = Math.max(q[0], q[1], q[2]), f = Math.min(lift, 250 / top), up = lift / f - 1;
    x.drawImage(im, sx, 0, w, h, 0, 0, w, h); x.globalCompositeOperation = "source-atop";
    x.globalCompositeOperation = "multiply"; x.fillStyle = "rgb(" + q.map(function (v) { return Math.min(255, Math.round(v * f + 5)); }).join(",") + ")"; x.fillRect(0, 0, w, h);
    if (l < .42) { x.globalCompositeOperation = "screen"; x.globalAlpha = .2 - l * .3; x.drawImage(im, sx, 0, w, h, 0, 0, w, h); x.globalAlpha = 1; }
    if (up > .02) { x.globalCompositeOperation = "screen"; x.globalAlpha = Math.min(.5, up * .75); x.drawImage(im, sx, 0, w, h, 0, 0, w, h); x.globalAlpha = 1; } // 밝은 색은 윤기를 더함
    x.globalCompositeOperation = "destination-in"; x.drawImage(im, sx, 0, w, h, 0, 0, w, h); return c;
  }
  function memo(k, fn) { if (MADE[k]) return MADE[k]; var v = fn(); if (!v) return null; MADE[k] = v; keys.push(k); if (keys.length > 60) delete MADE[keys.shift()]; return v; }
  function headPic(h, color, e) {
    var im = img("h_" + h); if (!im) return null;
    return memo("h" + h + color + e, function () {
      var c = cv(300, 430), x = c.getContext("2d"); x.drawImage(im, 0, 0, 300, 430, 0, 0, 300, 430);
      if (e >= 0) x.drawImage(im, 600, e * 110, 150, 110, 75, 125, 150, 110);
      if (e === -2) x.drawImage(im, 600, 110, 150, 74, 75, 125, 150, 74); // 눈 깜빡임
      x.drawImage(tint(im, 300, 300, 430, HAIR[color] || HAIR.brown, 1.18), 0, 0); return c;
    });
  }
  function bodyPic(f, color) {
    var im = img("b_" + f); if (!im) return null;
    return memo("b" + f + color, function () {
      var w = im.width / 2, h = im.height, c = cv(w, h), x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h, 0, 0, w, h);
      if (color && color !== "sky") x.drawImage(tint(im, w, w, h, CLO[color] || A.CLOTH[color], 1.08), 0, 0); return c;
    });
  }
  // 배경 그림 bg_<이름>.webp: 있는 것만 적음. 그림이 오면 돌려주고, 불러오는 중이면 null, 없으면 false (예전 배경으로)
  var BGS = "room room_night stage street practice hall vocal dance act style write school park park_spring park_fall park_winter park_night cafe help record tv fan concert door office sea clinic world movie cover desk volunteer closet sleep", BGH = {}; BGS.split(" ").forEach(function (n) { BGH[n] = 1; });
  P.bg = function (n) { if (!P.on || !BGH[n]) return false; var i = img("bg_" + n), q = IM["bg_" + n]; return i || (q.bad ? false : null); };
  // 자주 나오는 배경은 첫 그림이 온 뒤 하나씩 미리 받아 둠
  P.when(function () { "room room_night closet vocal practice sleep dance stage".split(" ").forEach(function (n, i) { setTimeout(function () { P.bg(n); }, 1500 + i * 700); }); });
  P.bgHas = function (n) { return !!(P.on && BGH[n]); };
  // 그림에 맞게 고른 머리색 · 옷색
  var HAIR = { black: "#3b323c", brown: "#8a5c45", honey: "#c48a55", ash: "#928b9b", pink: "#ec94b2", navy: "#3f4f84", red: "#b24a44", blond: "#e6c384", mint: "#7cc5b4", lilac: "#b7a2de", silver: "#cbc9d4" };
  var CLO = { white: "#fbfaf9", black: "#3a3a46", gray: "#a7a4ad", beige: "#e6d3b4", brown: "#94694a", red: "#cf4a48", pink: "#f6a9c2", orange: "#ec8e4c", yellow: "#f5d25c", green: "#6fa564", teal: "#2f6664", mint: "#98d0bd", blue: "#4a72c4", navy: "#34446f", purple: "#9079c4" };
  P.HAIR = HAIR;
  // 예전 옷차림 → 옷 그림
  var TOP = { tee: "tshirt", shirt: "vest", blazer: "school", hoodie: "hoodie", knit: "knit", cardigan: "cardigan", track: "sport", sailor: "vest", denim: "denim", ruffle: "ruffle", coat: "coat", leather: "band", stage: "stage", sequin: "march" };
  var TOPB = { tee: "hoodie", shirt: "jacket", blazer: "school", hoodie: "hoodie", knit: "knit", cardigan: "knit", track: "sport", sailor: "school", denim: "jacket", ruffle: "suit", coat: "coat", leather: "jacket", stage: "suit", sequin: "march" };
  var BOYB = { knit: 1, hoodie: 1, school: 1, suit: 1, jacket: 1 }; // 남자 몸으로 따로 그린 옷
  P.fit = function (w, girl) {
    if (w && w.fit && w.fit[0] !== "none") { var x = D.WEAR.fit.filter(function (q) { return q[0] === w.fit[0]; })[0]; if (x && (!x[5] || x[5] === (girl ? 1 : 2))) return w.fit; return ["knit", w.fit[1]]; }
    var t = w && w.top || ["knit", "sky"]; return [(girl ? TOP : TOPB)[t[0]] || "knit", t[1]];
  };
  P.hair = function (h, girl) { if (!girl) return "m_" + ({ wolf: "part", tied: "see" }[h] || (BOY_H[h] ? h : "dandy")); return ART_H[h] ? (h === "curl2" ? "curl" : h) : "long"; };
  // 이야기 친구들: 얼굴은 저마다 다르고 옷은 정해져 있음 [옷, 색]
  var FR = { moka: ["band", "black"], kong: ["hoodie", "green"], zero: ["hoodie", "black"], haru: ["school", "teal"], boss: ["suit", "teal"], dan: ["sport", "yellow"], rio: ["jacket", "beige"], nagi: ["padding", "yellow"], seori: ["knit", "white"], pal: 0 };
  function headOf(o) { return o.face && FR[o.face] !== undefined ? "f_" + o.face : P.hair(o.hair, o.girl); }
  function fitOf(o) { return o.outfit === "pajama" ? ["pajama", "sky"] : o.face && FR[o.face] || P.fit(o.wear, o.girl); }
  function bodyOf(f, o) { return (!o.girl && BOYB[f] ? "m_" : "") + f; }
  var ART_H = {}, BOY_H = {}; D.HAIR.girl.forEach(function (x) { ART_H[x[0]] = 1; }); D.HAIR.boy.forEach(function (x) { BOY_H[x[0]] = 1; });
  P.ready = function (o) { return !!(img("h_" + headOf(o)) && img("b_" + bodyOf(fitOf(o)[0], o))); };
  function pic(c, o) {
    var t = o.t || 0, s = (o.scale || 1) * 1.07, still = o.still, f = fitOf(o), bn = bodyOf(f[0], o), wide = !o.girl && bn === f[0] ? 1.08 : 1, ex = o.expr || "smile", e = EXP[ex] === undefined ? -1 : EXP[ex];
    if (!still && e === -1 && t % 3.6 < .13) e = -2;
    var B = bodyPic(bn, f[1]), H = headPic(headOf(o), o.color, e), w = o.wear || {}, X = A.parts, fr = o.face && FR[o.face], small = o.s && o.s < .95 ? 1 + (1 - o.s) * .55 : 1, ps = o.pose || "stand";
    c.save(); c.translate(o.x, o.y); c.scale(s * (o.flip ? -1 : 1), s); c.imageSmoothingQuality = "high";
    if (!o.noShadow) X.soft(c, 0, 1.6, 26, 5, "#2a1226", .5);
    if (!B || !H) { c.restore(); return; }
    var beat = Math.abs(Math.sin(t * 5.2)), hop = still ? 0 : ps === "cheer" ? beat * 7 : /^d\d/.test(ps) ? beat * 4 : 0, lean = still ? 0 : /^d\d/.test(ps) ? Math.sin(t * 5.2) * 3.4 : /^sing/.test(ps) ? Math.sin(t * 2.2) * 1.4 : Math.sin(t * 1.3) * .35;
    var tilt = ({ wave: 3.4, think: 4, shy: 4.4, sad: 3.6, hips: -2.6, cheer: -2 }[ps] || 0) + (still ? 0 : Math.sin(t * 1.5) * 1.1), br = still ? 0 : Math.sin(t * 2.2) * .45, D0 = ps === "shy" || ps === "sad" ? 1.2 : 0;
    c.translate(0, -hop); c.rotate(lean * Math.PI / 180);
    if (w.back && w.back[0] !== "none") { c.save(); c.translate(0, -172); X.back(c, w.back, 0, t); c.restore(); }
    if (w.bag && w.bag[0] === "guitar") X.guitar(c, w.bag, -172);
    if (w.bag && !fr && w.bag[0] === "backpack") { var bp = A.CLOTH[w.bag[1]]; [-1, 1].forEach(function (q) { X.shape(c, "M" + q * 10 + " -166 H" + q * 24 + " Q" + q * 30 + " -146 " + q * 27 + " -112 H" + q * 10 + "Z", bp); }); }
    c.save(); c.translate(0, -180 - br * .5); c.scale(U * wide, U * (1 + br * .0028)); c.drawImage(B, -B.width / 2, -40); c.restore();
    if (w.bag && w.bag[0] === "cross") { var cb = A.CLOTH[w.bag[1]]; X.shape(c, "M12 -166 L-20 -104", null, cb, 2); X.shape(c, "M-31 -106 h18 v11 q0 4 -4 4 h-10 q-4 0 -4 -4Z", cb); }
    if (w.bag && !fr && w.bag[0] === "backpack") [-1, 1].forEach(function (q) { X.shape(c, "M" + q * 15 + " -167 Q" + q * 19 + " -146 " + q * 20 + " -118", null, A.CLOTH[w.bag[1]], 3.4); });
    if (w.neck && w.neck[0] !== "none" && (!fr || w.neck[0] === "necklace")) { c.save(); c.translate(0, -169); c.scale(.92, .92); X.neck(c, w.neck, 0); c.restore(); }
    c.save(); c.translate(0, -180 + D0 - br); c.rotate(tilt * Math.PI / 180); c.scale(small, small); c.save(); c.scale(U, U); c.drawImage(H, -150, -232); c.restore();
    // 소품: 눈 가운데를 맞춰 얹음
    c.translate(0, o.girl ? -12.5 : -13.8); c.scale(o.girl ? .52 : .48, .52); c.translate(0, -4.6);
    if (w.eyes && w.eyes[0] !== "none") X.glasses(c, w.eyes);
    if (w.head && w.head[0] !== "none") { c.save(); c.scale(1.02, 1); X.hat(c, w.head, 1, t); c.restore(); }
    c.restore();
    if (!o.mic && w.bag && /light|bouquet|balloon|bear/.test(w.bag[0])) { c.save(); c.translate(-26, -94); c.scale(.85, .85); X.hold(c, w.bag, [0, 0], t); c.restore(); }
    if (o.mic && !still) [0, 1, 2].forEach(function (i) { var q = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI); c.translate((i % 2 ? 1 : -1) * (20 + q * 16), -186 - q * 34); c.fillStyle = "#f5c518"; c.strokeStyle = "#33202e"; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 3.4, 2.6, -.3, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(3, -1); c.lineTo(3, -12); c.lineTo(7, -9); c.stroke(); c.restore(); });
    c.restore();
  }
  A.char = function (c, o) { if (P.has(o)) pic(c, o); else old(c, o); };
})();
