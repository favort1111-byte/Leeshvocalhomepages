// 아이돌 연습생 키우기 — 그림 (사진 · 그림 파일 없이 캔버스에 그리고, 정해진 색으로 줄여 옛날 PC 게임 느낌을 냄)
// window.TraineeArt = { W, H, scene(ctx, name, t, opt), char(ctx, opt), bust(ctx, opt), finish(ctx) }
(function () {
  "use strict";
  var W = 480, H = 300;
  var LINE = "#33202e";

  /* ---------- 색 줄이기 (64색 + 점 섞기) ---------- */
  var PAL = ("1b1420 33202e 4d3040 6e4650 8f6260 b98a78 fff8ec fdeedd fbdcc4 f3bfa2 dd9880 b86f62 ffffff e9e4e6 c9c3cc 9d97a6 6d6a7c 474659 2a2b3d " +
    "12302f 1d4948 2f6b66 4f9488 86c1ab c4e4cf 2d5a34 4f8a43 86b957 c6dc7e " +
    "f5c518 fbe27a fff4bf d9940f a8650f e8762c f7a75a c23a34 e85d5a f58b88 fbc0bd a02750 d9487f f284ab f9bcd2 " +
    "22305e 33509a 4f82cf 85b4ec bfdcf7 e3f2fb 3d2a66 63479b 9274cb c3aee8 e6dcf7 5b3a24 84552f b07a45 d6a86c efd3a0 7a7466 a9a28d d6cfb8 efe8d6").split(" ")
    .map(function (h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; });
  var LUT = null;
  function lut() {
    if (LUT) return LUT;
    LUT = new Uint8Array(32768);
    for (var i = 0; i < 32768; i++) {
      var r = ((i >> 10) & 31) * 8.226, g = ((i >> 5) & 31) * 8.226, b = (i & 31) * 8.226, best = 0, bd = 1e9;
      for (var p = 0; p < PAL.length; p++) {
        var c = PAL[p], rm = (r + c[0]) / 2, dr = r - c[0], dg = g - c[1], db = b - c[2];
        var d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
        if (d < bd) { bd = d; best = p; }
      }
      LUT[i] = best;
    }
    return LUT;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function finish(ctx) {
    var L = lut(), im = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height), d = im.data, w = im.width;
    for (var i = 0, n = d.length, x = 0, y = 0; i < n; i += 4) {
      var o = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * .95;
      var r = d[i] + o, g = d[i + 1] + o, b = d[i + 2] + o;
      r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
      var c = PAL[L[((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)]];
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      if (++x === w) { x = 0; y++; }
    }
    ctx.putImageData(im, 0, 0);
  }

  /* ---------- 그리기 도구 ---------- */
  function shape(c, d, fill, line, w) {
    var p = typeof d === "string" ? new Path2D(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line !== 0) { c.strokeStyle = line || LINE; c.lineWidth = w || 1.5; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(p); }
    return p;
  }
  function rect(c, x, y, w, h, f, line, lw) { c.fillStyle = f; c.fillRect(x, y, w, h); if (line) { c.strokeStyle = line; c.lineWidth = lw || 1.5; c.strokeRect(x, y, w, h); } }
  function circ(c, x, y, r, f, line, ry) { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 1.5; c.stroke(); } }
  function grad(c, y0, y1, a, b, x, w) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x || 0, y0, w || W, y1 - y0); }
  function poly(c, pts, f, line, lw) { c.beginPath(); for (var i = 0; i < pts.length; i += 2) c[i ? "lineTo" : "moveTo"](pts[i], pts[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw || 1.5; c.lineJoin = "round"; c.stroke(); } }
  function limb(c, pts, w, color, lw) {
    c.lineJoin = "round"; c.lineCap = "round";
    function go() { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
    if (lw !== 0) { c.strokeStyle = LINE; c.lineWidth = w + (lw || 2.6); go(); }
    c.strokeStyle = color; c.lineWidth = w; go();
  }
  function star(c, x, y, r, f, line) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(c, p, f, line, 1.2); }
  function spark(c, x, y, r, f) { poly(c, [x, y - r, x + r * .22, y - r * .22, x + r, y, x + r * .22, y + r * .22, x, y + r, x - r * .22, y + r * .22, x - r, y, x - r * .22, y - r * .22], f); }
  function note(c, x, y, s, f) { circ(c, x, y, 3.4 * s, f, null, 2.6 * s); rect(c, x + 2 * s, y - 13 * s, 1.6 * s, 13 * s, f); poly(c, [x + 3 * s, y - 13 * s, x + 9 * s, y - 9 * s, x + 9 * s, y - 5 * s, x + 3 * s, y - 9 * s], f); }

  /* ---------- 연습생 ---------- */
  var HAIRC = {
    black: ["#2f2436", "#4d3a52", "#1c1522", "#7d6786"], brown: ["#6a4030", "#8f5c40", "#4a2a22", "#c98f66"],
    honey: ["#b9743a", "#dc9d58", "#8a5028", "#f7cf8c"], ash: ["#7b7590", "#a29cb6", "#57526b", "#d3cee0"],
    pink: ["#d9688f", "#f194b0", "#a8456c", "#fbd0dd"], navy: ["#2d3b6b", "#4a62a3", "#1e2848", "#89a8de"],
    red: ["#a8323a", "#cf5250", "#7a2030", "#f58b88"], blond: ["#e0b660", "#f3d58c", "#b58a3e", "#fff4bf"], mint: ["#5fae9d", "#8fd0bd", "#3f7f74", "#d2f0e4"], lilac: ["#a48bd0", "#c3aee8", "#7762a8", "#ece2fb"], silver: ["#c4c3cf", "#e0dfe8", "#9896a8", "#ffffff"]
  };
  var SKINS = [["#fbdcc4", "#f0b598", "#fdeedd"], ["#f6c9a6", "#dd9f7c", "#fbdcc4"], ["#dfa67c", "#bb7f5a", "#efc49f"]], SKIN = SKINS[0];
  var OUT = {
    uniform: { n: "교복", top: "#1d4948", sh: "#12302f", inn: "#ffffff", sleeve: 2, kind: "blazer", bot: "#6d6a7c", botS: "#474659", check: 1, sock: "#ffffff", shoe: "#4d3040", tie: "#f5c518" },
    practice: { n: "연습복", top: "#f5c518", sh: "#d9940f", inn: "#fff4bf", sleeve: 2, kind: "hoodie", bot: "#474659", botS: "#2a2b3d", pants: 1, shoe: "#ffffff" },
    casual: { n: "하늘색 니트", top: "#85b4ec", sh: "#4f82cf", inn: "#ffffff", sleeve: 2, kind: "knit", bot: "#e9e4e6", botS: "#c9c3cc", sock: "#ffffff", shoe: "#c23a34" },
    denim: { n: "청재킷", top: "#4f82cf", sh: "#33509a", inn: "#ffffff", sleeve: 2, kind: "jacket", bot: "#2a2b3d", botS: "#1b1420", pants: 1, shoe: "#ffffff" },
    white: { n: "하얀 무대 의상", top: "#ffffff", sh: "#c9c3cc", inn: "#fbe27a", sleeve: 2, kind: "stage", bot: "#ffffff", botS: "#c9c3cc", trim: "#f5c518", sock: "#ffffff", shoe: "#ffffff", gem: "#f5c518" },
    red: { n: "빨간 무대 의상", top: "#c23a34", sh: "#a02750", inn: "#1b1420", sleeve: 1, kind: "stage", bot: "#2a2b3d", botS: "#1b1420", trim: "#f58b88", shoe: "#1b1420", gem: "#ffffff", boots: "#1b1420" },
    star: { n: "별빛 무대 의상", top: "#63479b", sh: "#3d2a66", inn: "#e6dcf7", sleeve: 2, kind: "stage", bot: "#9274cb", botS: "#63479b", trim: "#e6dcf7", sock: "#ffffff", shoe: "#c3aee8", gem: "#fff4bf" },
    coat: { n: "겨울 코트", top: "#d6a86c", sh: "#b07a45", inn: "#ffffff", sleeve: 2, kind: "coat", bot: "#6e4650", botS: "#4d3040", sock: "#4d3040", shoe: "#5b3a24", scarf: "#e85d5a" },
    pajama: { n: "잠옷", top: "#f9bcd2", sh: "#f284ab", inn: "#ffffff", sleeve: 2, kind: "pajama", bot: "#f9bcd2", botS: "#f284ab", pants: 1, shoe: "#ffffff" }
  };
  /* ---------- 따로 입는 옷 (꾸미기방) ---------- */
  var CLOTH = { white: "#ffffff", black: "#2a2b3d", gray: "#9d97a6", beige: "#e3c9a0", brown: "#84552f", red: "#c23a34", pink: "#f79bbb", orange: "#e8762c", yellow: "#f5c518", green: "#4f8a43", teal: "#1d4948", mint: "#86c1ab", sky: "#85b4ec", blue: "#3b62b5", navy: "#22305e", purple: "#7a5cb0" };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function blend(a, b, k) { a = rgb(a); b = rgb(b); return "#" + a.map(function (v, i) { return ("0" + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(""); }
  function lum(h) { var c = rgb(h); return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; }
  var TILES = {};
  function cloth(c, h, pat) {
    if (!pat || pat === "plain") return h;
    var key = h + pat; if (TILES[key]) return TILES[key];
    var n = pat === "check" ? 12 : pat === "stripe" ? 9 : 13, t = document.createElement("canvas"); t.width = t.height = n * 2;
    var x = t.getContext("2d"), q = lum(h) > .72 ? blend(h, "#3b62b5", .55) : blend(h, "#ffffff", .72); x.scale(2, 2);
    x.fillStyle = h; x.fillRect(0, 0, n, n); x.fillStyle = q;
    if (pat === "stripe") x.fillRect(0, 0, n, 3.2);
    if (pat === "check") { x.globalAlpha = .55; x.fillRect(0, 0, n, 4); x.fillRect(0, 0, 4, n); x.globalAlpha = 1; x.fillRect(0, 8, n, .8); x.fillRect(8, 0, .8, n); }
    if (pat === "dot") { circ(x, 3.4, 3.4, 1.9, q); circ(x, 9.9, 9.9, 1.9, q); }
    if (pat === "star") { star(x, 4, 4, 3.4, q, q); star(x, 10, 10.4, 2.4, q, q); }
    if (pat === "heart") [[4, 5, 1], [10.2, 11, .75]].forEach(function (v) { var k = v[2]; shape(x, "M" + v[0] + " " + (v[1] + 3 * k) + " l" + -3.4 * k + " " + -3.4 * k + " a2 2 0 0 1 " + 3.4 * k + " " + -2.2 * k + " a2 2 0 0 1 " + 3.4 * k + " " + 2.2 * k + "Z", q, 0); });
    var pt2 = c.createPattern(t, "repeat"); if (pt2.setTransform && window.DOMMatrix) pt2.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, 0]));
    return TILES[key] = pt2;
  }
  var DK = { "#f79bbb": "#d9487f", "#e3c9a0": "#b07a45", "#86c1ab": "#4f9488", "#85b4ec": "#4f82cf", "#f5c518": "#d9940f" };
  function dark(h) { if (DK[h]) return DK[h]; return blend(h, "#2b1a33", lum(h) > .8 ? .22 : .34); }
  function build(c, w, girl) {
    var T = w.top, B = w.bottom, F = w.shoes, tc = CLOTH[T[1]] || "#ffffff", bc = CLOTH[B[1]] || "#6d6a7c", fc = CLOTH[F[1]] || "#ffffff";
    var f = { kind: T[0], base: tc, top: cloth(c, tc, T[2]), sh: dark(tc), inn: "#ffffff", sleeve: T[0] === "tee" ? 1 : 2, bot: cloth(c, bc, B[2]), botS: dark(bc), pants: /slim|wide|jogger|cargo|jeans|shorts/.test(B[0]) || !girl, cut: B[0], shoe: fc, foot: F[0] };
    f.pat = T[2] && T[2] !== "plain"; if (T[0] === "stage" || T[0] === "sequin") { f.trim = lum(tc) > .7 ? "#f5c518" : blend(tc, "#ffffff", .66); f.gem = lum(tc) > .7 ? "#f5c518" : "#fff4bf"; f.inn = f.trim; }
    if (F[0] === "loafers" || F[0] === "sneakers" || F[0] === "high") f.sock = "#ffffff";
    if (F[0] === "boots" || F[0] === "stageboots") f.boots = fc;
    return f;
  }

  // 자세: [왼팔 위, 왼팔 아래, 오른팔 위, 오른팔 아래, 왼다리 위, 왼다리 아래, 오른다리 위, 오른다리 아래, 몸 기울기, 몸 높이] (각도, 0 = 아래)
  var POSE = {
    stand: [12, 4, -12, -4, 3, 1, -3, -1, 0, 0], shy: [18, -62, -18, 62, 2, 0, -2, 0, 0, 0], hips: [42, -78, -12, -4, 5, 2, -5, -2, 0, 0],
    wave: [12, 4, -140, -160, 3, 1, -3, -1, 1, 0], cheer: [150, 172, -150, -172, 7, 2, -7, -2, 0, -4], sing: [36, 60, -30, -152, 6, 2, -6, -2, -2, 0],
    sing2: [96, 112, -30, -152, 8, 3, -8, -3, 3, -1], bow: [14, 10, -14, -10, 2, 0, -2, 0, 0, 0], sad: [6, 2, -6, -2, 1, 0, -1, 0, 0, 3],
    d1: [95, 160, -60, -10, 20, 4, -10, -4, 5, 2], d2: [60, 10, -95, -160, 10, 4, -20, -4, -5, 2], d3: [130, 80, -40, -130, 26, 14, -4, -2, -6, 3], d4: [40, 130, -130, -80, 4, 2, -26, -14, 6, 3],
    run1: [40, 100, -40, 20, 32, 4, -24, -58, 5, -2], run2: [-40, -20, 40, -100, -24, -58, 32, 4, 5, 0], think: [16, -60, -26, -160, 3, 1, -3, -1, 0, 0],
    write: [30, -50, -30, 50, 2, 0, -2, 0, 3, 0], fight: [20, 8, -58, -165, 6, 2, -6, -2, 0, 0]
  };
  function pt(x, y, a, l) { var r = a * Math.PI / 180; return [x - Math.sin(r) * l, y + Math.cos(r) * l]; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }

  function face(c, o, t) {
    var g = o.girl, e = o.expr || "smile", blink = (e === "smile" || e === "calm") && (t % 3.6) < .13;
    // 얼굴
    shape(c, "M-23 -8 C-24 6 -20 16 -11 24 C-6 28 -3 29.5 0 29.5 C3 29.5 6 28 11 24 C20 16 24 6 23 -8 C22 -26 -22 -26 -23 -8Z", SKIN[0]);
    shape(c, "M-22 -10 C-14 -5 14 -5 22 -10 L22 -16 L-22 -16Z", SKIN[1], 0);
    // 볼
    c.globalAlpha = .75; circ(c, -14.5, 14, 4.6, "#f7a5a0", null, 2.8); circ(c, 14.5, 14, 4.6, "#f7a5a0", null, 2.8); c.globalAlpha = 1;
    var iris = o.eye || "#6e4650", closed = blink || e === "happy" || e === "sleep" || e === "sing";
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * 10.6, 4.5); c.scale(s, 1);
      if (closed) {
        if (e === "sleep" || blink) shape(c, "M-5.5 1 Q0 5 6 1", null, LINE, 2);
        else shape(c, "M-5.5 3 Q0 -4.5 6 3", null, LINE, 2.2);
      } else {
        var h = e === "wow" ? 1.12 : e === "tired" ? .72 : 1;
        c.save(); c.scale(1, h);
        shape(c, "M-5.6 0 C-5 -7 5 -8 6.2 -1 C6.4 5 3.5 7.5 0 7.5 C-3.5 7.5 -5.6 5 -5.6 0Z", "#ffffff", 0);
        shape(c, "M-4 -5 C-4 -7 4.4 -7 4.6 -4 C5 3 3.4 7.2 .3 7.2 C-3 7.2 -4.6 3 -4 -5Z", iris, 0);
        shape(c, "M-3.6 -5 C-3 -6.4 4 -6.4 4.2 -4 L4 0 C1 -1.5 -2 -1.5 -4 0Z", "#33202e", 0);
        circ(c, .3, .6, 1.7, "#1b1420", null, 2.6);
        circ(c, -1.6 * s, -2.6, 1.7, "#ffffff"); circ(c, 1.8 * s, 3.8, 1, "#fdeedd");
        c.restore();
        shape(c, "M-6.2 " + (-1.2 * h) + " C-4.6 " + (-8 * h) + " 4.4 " + (-9.2 * h) + " 6.8 " + (-1.6 * h), null, LINE, g ? 2.7 : 2.2);
        if (g) shape(c, "M6 " + (-3 * h) + " L9 -5", null, LINE, 1.6);
        if (e === "tired") shape(c, "M-4 9.6 Q0 11 4 9.6", null, "#dd9880", 1.2);
      }
      // 눈썹
      var by = e === "wow" ? -14 : -11.5;
      if (e === "sad" || e === "tired") shape(c, "M-5 " + (by - 2.4) + " Q0 " + (by - 1.4) + " 5.6 " + (by + 1.6), null, o.hc[2], g ? 1.5 : 2.1);
      else if (e === "fire") shape(c, "M-5.5 " + (by + 3) + " Q0 " + (by + .4) + " 6 " + (by - 1.6), null, o.hc[2], g ? 1.8 : 2.4);
      else shape(c, "M-5 " + (by + .6) + " Q0 " + (by - 1.8) + " 6 " + (by + .6), null, o.hc[2], g ? 1.5 : 2.1);
      c.restore();
    });
    var mk = o.make;
    if (mk && mk !== "none") {
      var mc = { peach: "#f7a75a", rose: "#e85d8a", glitter: "#f9bcd2", smoky: "#9274cb" }[mk];
      if (mk === "freckle") [[-17, 11], [-14, 13], [-11, 11.4], [11, 11.4], [14, 13], [17, 11]].forEach(function (q) { circ(c, q[0], q[1], .95, "#b86f62"); });
      else { c.globalAlpha = .55; circ(c, -14.5, 13.4, 5.6, mc, null, 3.4); circ(c, 14.5, 13.4, 5.6, mc, null, 3.4); c.globalAlpha = mk === "smoky" ? .75 : .5; [-1, 1].forEach(function (q) { shape(c, "M" + q * 4 + " -4.6 Q" + q * 11 + " -9.6 " + q * 18.4 + " -4.4", null, mk === "smoky" ? "#5b3a66" : mc, 2.8); }); c.globalAlpha = 1; }
      if (mk === "glitter") [[-17, 9], [-11, 14.6], [17, 9], [11, 14.6]].forEach(function (q, i) { spark(c, q[0], q[1], 2.4 + Math.sin(t * 5 + i * 2) * .9, "#ffffff"); });
    }
    shape(c, "M-.6 13.4 L.9 14.4", null, "#b86f62", 1.3);
    if (e === "sing" || e === "wow") shape(c, "M-4.2 18.8 C-4 17.4 4 17.4 4.2 18.8 C4.4 25.6 -4.4 25.6 -4.2 18.8Z", "#a02750", LINE, 1.2);
    else if (e === "happy") { shape(c, "M-6 18.4 Q0 20 6 18.4 C5.4 25.6 -5.4 25.6 -6 18.4Z", "#c23a34", LINE, 1.2); }
    else if (e === "sad") shape(c, "M-3.6 22 Q0 19 3.6 22", null, "#8f4a4a", 1.6);
    else if (e === "tired") shape(c, "M-3.4 20.8 Q-1 19.4 .6 20.8 Q2 22 3.6 20.6", null, "#8f4a4a", 1.4);
    else if (e === "fire") shape(c, "M-4 20.6 Q0 21.6 4.4 19.4", null, "#8f4a4a", 1.7);
    else shape(c, "M-4.4 19.6 Q0 23 4.4 19.6", null, mk === "rose" ? "#d02c62" : mk === "peach" ? "#e0654a" : mk === "smoky" ? "#7d2848" : "#8f4a4a", mk && mk !== "none" && mk !== "freckle" ? 2.6 : 1.6);
    if (e === "sad") { circ(c, -17, 12, 1.8, "#85b4ec", null, 3); }
    if (e === "tired") { shape(c, "M22 -14 q5 7 0 9 q-5 -2 0 -9Z", "#bfdcf7", "#4f82cf", 1); }
  }

  function hairBack(c, o, sw) {
    var h = o.hair, C = o.hc;
    if (h === "long") shape(c, "M-27 -10 C-34 20 -32 52 " + (-28 + sw) + " 74 C-16 80 -10 74 0 74 C10 74 16 80 " + (28 + sw) + " 74 C32 52 34 20 27 -10 C24 -34 -24 -34 -27 -10Z", C[0]);
    if (h === "pony") { shape(c, "M10 -28 C34 -40 46 -14 " + (40 + sw * 1.6) + " 22 C" + (38 + sw * 2) + " 40 " + (30 + sw * 2) + " 46 " + (27 + sw * 2) + " 48 C28 30 26 10 14 -10Z", C[0]); shape(c, "M24 -18 C32 -4 34 14 " + (32 + sw) + " 32", null, C[1], 2.4); shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]); }
    if (h === "wave") shape(c, "M-27 -10 C-36 8 -28 18 -34 32 C-39 44 -29 50 " + (-33 + sw) + " 64 C-26 76 -16 66 -8 74 C0 80 8 80 12 72 C20 78 32 72 " + (33 + sw) + " 62 C30 50 39 44 34 32 C28 18 36 8 27 -10 C24 -34 -24 -34 -27 -10Z", C[0]);
    if (h === "bun") { [-1, 1].forEach(function (q) { circ(c, q * 21, -33, 11.5, C[0], LINE); shape(c, "M" + (q * 21 - 6) + " -36 q6 -5 11 1", null, C[1], 2.2); }); shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]); }
    if (h === "braid") shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]);
    if (h === "tied") { shape(c, "M-7 -36 C-12 -52 14 -54 9 -36Z", C[0]); shape(c, "M-26 -8 C-31 10 -28 22 -24 30 L24 30 C28 22 31 10 26 -8Z", C[2]); }
    if (h === "curl") shape(c, "M-27 -8 C-33 0 -28 6 -30 12 C-26 20 -20 16 -18 20 L18 20 C20 16 26 20 30 12 C28 6 33 0 27 -8Z", C[2]);
    if (h === "bob") shape(c, "M-28 -8 C-35 12 -33 26 -27 33 C-14 37 14 37 27 33 C33 26 35 12 28 -8 C24 -34 -24 -34 -28 -8Z", C[0]);
    if (h === "twin") { [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); shape(c, "M20 -14 C40 -18 46 14 " + (40 + sw * s) + " 46 C" + (36 + sw * s) + " 58 30 62 27 64 C29 40 28 14 17 0Z", C[0]); shape(c, "M30 -6 C37 10 38 28 " + (35 + sw * s) + " 46", null, C[1], 2.2); star(c, 25, -10, 4.6, "#f5c518", LINE); c.restore(); }); shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]); }
    if (h === "wolf") shape(c, "M-26 -8 C-31 12 -30 26 -31 36 L-22 32 L-18 40 L-10 34 L0 38 L10 34 L18 40 L22 32 L31 36 C30 26 31 12 26 -8Z", C[2]);
    if (h === "dandy" || h === "part" || h === "comma") shape(c, "M-25 -8 C-28 0 -26 8 -20 12 L20 12 C26 8 28 0 25 -8Z", C[2]);
  }
  function hairFront(c, o) {
    var h = o.hair, C = o.hc;
    if (h === "part" || h === "comma" || h === "tied") shape(c, "M-21 -6 C-23 -34 23 -34 21 -6Z", SKIN[0], 0);
    if (h === "part" || h === "comma") shape(c, "M-26 -4 C-34 -32 -16 -41 0 -41 C18 -42 34 -32 26 -4 C22 -18 12 -25 0 -25 C-12 -25 -22 -18 -26 -4Z", C[2]);
    var cap = "M-27 2 C-33 -34 -14 -40 0 -40 C14 -40 33 -34 27 2 ";
    if (h === "long" || h === "twin" || h === "wave" || h === "bun" || h === "braid") shape(c, cap + "C25 -4 23 -10 21 -15 C17 -11 12 -9 8 -9 C9 -12 9 -14 8 -17 C4 -11 -4 -8 -11 -8 C-10 -11 -10 -13 -11 -15 C-16 -12 -21 -8 -27 2Z", C[0]);
    else if (h === "pony") shape(c, cap + "C25 -8 20 -16 12 -21 C6 -13 -8 -8 -20 -8 C-23 -6 -26 -2 -27 2Z", C[0]);
    else if (h === "bob") shape(c, "M-28 16 C-36 -34 -14 -40 0 -40 C14 -40 36 -34 28 16 C25 8 23 -2 21 -9 C10 -6 -10 -6 -21 -9 C-23 -2 -25 8 -28 16Z", C[0]);
    else if (h === "dandy") shape(c, "M-26 0 C-34 -32 -16 -41 0 -41 C18 -42 33 -30 26 0 C25 -6 23 -10 20 -14 C16 -9 10 -7 5 -7 C7 -10 7 -12 6 -14 C1 -8 -9 -5 -16 -6 C-14 -9 -14 -11 -15 -13 C-20 -10 -24 -6 -26 0Z", C[0]);
    else if (h === "part") shape(c, "M-26 0 C-35 -30 -20 -42 -2 -40 C16 -46 34 -30 26 0 C26 -8 22 -16 14 -22 C8 -26 2 -27 -4 -26 C-8 -18 -18 -14 -21 -12 C-24 -8 -25 -4 -26 0Z", C[0]);
    else if (h === "comma") shape(c, "M-26 0 C-35 -30 -18 -42 0 -41 C18 -42 34 -30 26 0 C25 -7 22 -13 18 -17 C12 -20 4 -23 -3 -24 C6 -18 7 -10 1 -5 C2 -12 -4 -14 -9 -15 C-15 -14 -23 -8 -26 0Z", C[0]);
    else shape(c, "M-27 8 C-35 -32 -16 -42 0 -41 C18 -42 35 -32 27 8 C25 -2 23 -8 20 -12 L14 -5 L10 -13 L3 -4 L-2 -13 L-9 -5 L-13 -12 L-19 -4 C-23 -6 -25 0 -27 8Z", C[0]);
    if (h === "curl") { shape(c, "M-27 4 C-37 -4 -32 -14 -34 -20 C-32 -34 -22 -32 -17 -41 C-8 -46 -2 -40 4 -44 C14 -46 18 -36 26 -34 C36 -28 30 -18 34 -10 C36 -2 28 0 26 4 C26 -4 22 -6 21 -11 C16 -4 11 -12 7 -6 C3 -12 -2 -4 -6 -10 C-10 -4 -15 -11 -19 -7 C-22 -4 -25 0 -27 4Z", C[0]); [[-18, -22], [-4, -26], [11, -24], [22, -18]].forEach(function (q) { shape(c, "M" + (q[0] - 5) + " " + q[1] + " q5 -7 9 0 q-2 6 -6 3", null, C[1], 1.8); }); }
    if (h === "tied") shape(c, "M-27 4 C-34 -30 -16 -42 0 -41 C18 -42 34 -30 27 4 C26 -4 24 -12 18 -20 C10 -27 -8 -27 -16 -20 C-23 -13 -25 -5 -27 4Z", C[0]);
    if (h === "braid") { for (var bi = 0; bi < 6; bi++) shape(c, "M" + (17 + bi * .8) + " " + (16 + bi * 9) + " q9 -5 13 3 q-2 9 -11 8 q-6 -4 -2 -11Z", bi % 2 ? C[1] : C[0]); shape(c, "M22 70 l9 0 l-1 11 l-7 0Z", C[0]); limb(c, [22, 70, 30, 70], 3, "#e85d5a"); }
    if (o.hl && h !== "none") { var H2 = HAIRC[o.hl] || HAIRC.pink; shape(c, "M-22 -24 C-29 -12 -27 -2 -26.4 1 C-23 -6 -20 -10 -15.4 -12.6 C-17 -17 -15 -26 -8 -36 C-14 -34 -19 -30 -22 -24Z", H2[0], LINE, 1); shape(c, "M17 -32 C24 -26 27 -14 26.4 -2 C25 -7 23 -11 20.6 -14.6 C21 -22 19 -28 17 -32Z", H2[0], LINE, 1); if (/long|wave/.test(h)) [-1, 1].forEach(function (q) { shape(c, "M" + q * 27 + " 6 C" + q * 31 + " 24 " + q * 30 + " 44 " + q * 29 + " 62", null, H2[0], 4); }); }
    // 윤기
    shape(c, "M-17 -27 C-8 -34 8 -34 17 -27 C10 -30 -10 -30 -17 -27Z", C[3], 0);
    shape(c, "M-20 -17 C-17 -24 -12 -27 -8 -29", null, C[1], 1.8); shape(c, "M20 -18 C18 -24 14 -28 10 -30", null, C[1], 1.8);
  }

  function skirt(c, f, hip, hw, sw, t) {
    var len = f.cut === "long" ? 74 : f.cut === "tutu" ? 25 : 25, wide = f.cut === "long" ? 27 : f.cut === "tutu" ? 34 : f.cut === "aline" ? 21 : 24, y0 = hip - 12, i, d;
    if (f.cut === "tutu") for (i = 2; i >= 0; i--) { var W2 = wide - i * -1, y = hip + len - i * 9 + 4; d = "M" + (-hw + 1) + " " + y0 + " L" + (hw - 1) + " " + y0 + " L" + (W2 + sw) + " " + y; for (var q = 0; q < 7; q++) d += " q" + -(W2 / 7) + " 7 " + -(W2 * 2 / 7) + " 0"; shape(c, d + "Z", i % 2 ? f.botS : f.bot); }
    else {
      d = "M" + (-hw + 1) + " " + y0 + " L" + (hw - 1) + " " + y0 + " L" + (wide + sw) + " " + (hip + len) + " Q0 " + (hip + len + 6) + " " + (-wide + sw) + " " + (hip + len) + "Z"; shape(c, d, f.bot);
      c.save(); c.clip(new Path2D(d));
      if (f.cut === "pleat" || f.cut === "long") for (i = -2; i <= 2; i++) shape(c, "M" + i * 5 + " " + y0 + " L" + (i * (wide / 2.4) + sw) + " " + (hip + len + 6), null, f.botS, i === 2 ? 5 : 1.8);
      else { shape(c, "M" + (hw - 6) + " " + y0 + " L" + (wide - 6 + sw) + " " + (hip + len + 6), null, f.botS, 6); shape(c, "M0 " + y0 + " V" + (hip + len + 6), null, f.botS, 1.4); circ(c, 0, hip + 2, 1.3, "#f5c518"); circ(c, 0, hip + 11, 1.3, "#f5c518"); }
      c.restore(); shape(c, d);
    }
  }
  function kinds(c, f, sh, hip, t) {
    var K = f.kind, i, A2 = lum(f.base) > .72 ? "#4f82cf" : "#ffffff";
    if (K === "tee") { shape(c, "M-9 " + (sh - 2) + " Q0 " + (sh + 10) + " 9 " + (sh - 2) + "Z", SKIN[0], LINE, 1.3); if (!f.pat) star(c, 0, sh + 26, 7, A2, LINE); return 1; }
    if (K === "shirt") { shape(c, "M0 " + (sh + 8) + " V" + (hip + 8), null, LINE, 1.2); for (i = 0; i < 4; i++) circ(c, 3, sh + 16 + i * 11, 1.2, f.sh); shape(c, "M-9 " + (sh - 2) + " L0 " + (sh + 8) + " L-9 " + (sh + 13) + " L-13 " + (sh + 2) + "Z", f.base, LINE, 1.3); shape(c, "M9 " + (sh - 2) + " L0 " + (sh + 8) + " L9 " + (sh + 13) + " L13 " + (sh + 2) + "Z", f.base, LINE, 1.3); return 1; }
    if (K === "denim" || K === "leather") {
      shape(c, "M-7 " + (sh - 2) + " L-4 " + (hip + 10) + " L4 " + (hip + 10) + " L7 " + (sh - 2) + "Z", "#ffffff", LINE, 1.2);
      shape(c, "M-7 " + (sh - 2) + " L-15 " + (sh + 9) + " L-6 " + (sh + 17) + "Z", f.base, LINE, 1.3); shape(c, "M7 " + (sh - 2) + " L15 " + (sh + 9) + " L6 " + (sh + 17) + "Z", f.base, LINE, 1.3);
      if (K === "denim") [-13, 13].forEach(function (x) { rect(c, x - 4.5, sh + 22, 9, 8, f.sh, "#f7a75a", 1); }); else { shape(c, "M-5 " + (sh + 17) + " L-3.6 " + (hip + 8), null, "#e9e4e6", 1.8); [18, 24, 30].forEach(function (y) { circ(c, 11, sh + y, 1.2, "#e9e4e6"); }); rect(c, -22, hip - 5, 17, 4, f.sh, LINE, 1); rect(c, 5, hip - 5, 17, 4, f.sh, LINE, 1); } return 1;
    }
    if (K === "track") { shape(c, "M0 " + (sh - 2) + " V" + (hip + 8), null, A2, 2.2); shape(c, "M-9 " + (sh - 3) + " H9 V" + (sh + 5) + " H-9Z", f.sh, LINE, 1.2); shape(c, "M-22 " + (sh + 21) + " H22 M-22 " + (sh + 26) + " H22", null, A2, 2.4); rect(c, -20, hip - 1, 40, 7, f.sh); return 1; }
    if (K === "cardigan") { shape(c, "M-8 " + (sh - 2) + " L0 " + (sh + 26) + " L8 " + (sh - 2) + "Z", "#ffffff", LINE, 1.2); shape(c, "M-8 " + (sh - 2) + " L0 " + (sh + 26) + " L8 " + (sh - 2) + " M0 " + (sh + 26) + " V" + (hip + 12), null, f.sh, 3.2); [32, 41, 50].forEach(function (y) { circ(c, 0, sh + y, 1.9, "#f5c518", LINE); }); return 1; }
    if (K === "sailor") { shape(c, "M-19 " + (sh - 3) + " L-15 " + (sh + 17) + " L0 " + (sh + 23) + " L15 " + (sh + 17) + " L19 " + (sh - 3) + " L8 " + (sh - 3) + " L0 " + (sh + 15) + " L-8 " + (sh - 3) + "Z", f.sh, LINE, 1.3); shape(c, "M-14.6 " + (sh + 1) + " L-12 " + (sh + 14) + " L0 " + (sh + 19) + " L12 " + (sh + 14) + " L14.6 " + (sh + 1), null, "#ffffff", 1.4); shape(c, "M0 " + (sh + 21) + " l-9 -4 v9Z M0 " + (sh + 21) + " l9 -4 v9Z", "#e85d5a", LINE, 1.2); shape(c, "M-1 " + (sh + 22) + " l-4 13 M1 " + (sh + 22) + " l4 13", null, "#e85d5a", 2.6); return 1; }
    if (K === "ruffle") { [-1, 1].forEach(function (q) { var d = "M" + q * 3 + " " + (sh + 4); for (var j = 0; j < 5; j++) d += " q" + q * 8 + " 3 " + q * .3 + " 9"; shape(c, d, null, f.sh, 2.6); }); shape(c, "M-9 " + (sh - 2) + " Q0 " + (sh + 6) + " 9 " + (sh - 2), f.sh, LINE, 1.2); shape(c, "M0 " + (sh + 6) + " l-10 -5 v10Z M0 " + (sh + 6) + " l10 -5 v10Z", "#e85d5a", LINE, 1.2); return 1; }
    if (K === "sequin") { shape(c, "M-9 " + (sh - 2) + " L0 " + (sh + 14) + " L9 " + (sh - 2) + "Z", "#1b1420", LINE, 1.3); for (i = 0; i < 34; i++) { var x = (i * 17) % 42 - 21, y = sh + 6 + (i * 23) % 54, on = (Math.floor(t * 4) + i) % 5; circ(c, x, y, on ? 1.4 : 2.2, on ? f.sh : "#ffffff"); if (!on) spark(c, x, y, 4.4, "#ffffff"); } shape(c, "M-9 " + (sh - 2) + " L0 " + (sh + 14) + " L9 " + (sh - 2) + " M0 " + (sh + 14) + " V" + (hip + 6), null, f.trim, 2.2); return 1; }
    if (K === "knit") { shape(c, "M-10 " + (sh - 3) + " Q0 " + (sh + 9) + " 10 " + (sh - 3) + " L8 " + (sh - 5) + " Q0 " + (sh + 3) + " -8 " + (sh - 5) + "Z", f.sh, LINE, 1.2); for (i = -3; i <= 3; i++) shape(c, "M" + i * 6 + " " + (sh + 12) + " V" + (hip - 2), null, blend(f.base, "#2b1a33", .14), 1.4); rect(c, -20, hip - 1, 40, 8, f.sh); return 1; }
    return 0;
  }
  function back(c, b, sh, t) {
    var f = CLOTH[b[1]] || "#ffffff", fl = Math.sin(t * 3) * 3;
    [-1, 1].forEach(function (q) { c.save(); c.scale(q, 1); c.translate(10, sh + 14); c.rotate((fl - 4) * Math.PI / 180);
      if (b[0] === "wings") { shape(c, "M0 0 C14 -34 44 -40 54 -30 C52 -20 48 -14 50 -10 C46 -4 42 0 42 6 C36 10 32 12 30 18 C20 20 8 16 0 8Z", f); shape(c, "M10 -8 C20 -20 34 -26 46 -26 M12 0 C22 -8 32 -12 44 -12 M14 8 C22 2 30 2 37 3", null, dark(f), 1.6); }
      else { shape(c, "M0 0 C10 -30 40 -42 50 -28 C56 -14 36 -4 24 0 C38 4 40 22 28 26 C14 26 4 14 0 6Z", f); circ(c, 34, -20, 6, blend(f, "#ffffff", .6), LINE); circ(c, 24, 14, 4.4, blend(f, "#ffffff", .6), LINE); }
      c.restore(); });
  }
  function guitar(c, b, sh) { var f = CLOTH[b[1]] || "#84552f"; c.save(); c.translate(6, sh + 34); c.rotate(.62); rect(c, -3.5, -66, 7, 50, "#5b3a24", LINE); rect(c, -5.5, -76, 11, 12, "#33202e", LINE); shape(c, "M0 -20 C16 -20 14 -4 11 2 C24 12 18 34 0 34 C-18 34 -24 12 -11 2 C-14 -4 -16 -20 0 -20Z", f); c.restore(); }
  function neck(c, n, sh) {
    var f = CLOTH[n[1]] || "#e85d5a", K = n[0];
    if (K === "scarf") { shape(c, "M-15 " + (sh - 5) + " Q0 " + (sh + 8) + " 15 " + (sh - 5) + " L14 " + (sh + 6) + " Q0 " + (sh + 17) + " -14 " + (sh + 6) + "Z", f); shape(c, "M4 " + (sh + 9) + " L11 " + (sh + 36) + " L2 " + (sh + 36) + " L-1 " + (sh + 11) + "Z", f); shape(c, "M3 " + (sh + 30) + " L9.6 " + (sh + 30), null, "#ffffff", 2); }
    if (K === "necklace") { shape(c, "M-8 " + (sh - 1) + " Q0 " + (sh + 19) + " 8 " + (sh - 1), null, "#f5c518", 1.6); star(c, 0, sh + 12, 4.6, f, LINE); }
    if (K === "bowtie") shape(c, "M0 " + (sh + 3) + " l-10 -6 v12Z M0 " + (sh + 3) + " l10 -6 v12Z", f, LINE, 1.3);
    if (K === "tie") shape(c, "M-3 " + (sh + 1) + " H3 L4 " + (sh + 19) + " L0 " + (sh + 25) + " L-4 " + (sh + 19) + "Z", f, LINE, 1.2);
    if (K === "choker") shape(c, "M-6 " + (sh - 4) + " Q0 " + (sh - 1) + " 6 " + (sh - 4), null, f, 3);
    if (K === "towel") shape(c, "M-15 " + (sh - 5) + " Q0 " + (sh + 6) + " 15 " + (sh - 5) + " L20 " + (sh + 30) + " H9 L7 " + (sh + 8) + " Q0 " + (sh + 11) + " -7 " + (sh + 8) + " L-9 " + (sh + 30) + " H-20Z", f);
  }
  function glasses(c, g) {
    var f = CLOTH[g[1]] || "#2a2b3d", K = g[0];
    if (K === "mask") { shape(c, "M-21 9 Q0 3 21 9 C20 18 12 27 0 29 C-12 27 -20 18 -21 9Z", f); shape(c, "M-14 15 Q0 11 14 15 M-12 20 Q0 17 12 20", null, dark(f), 1.2); return; }
    if (K === "sticker") { star(c, -15, 13, 4.6, f, LINE); star(c, 17, 10, 3, f, LINE); return; }
    [-1, 1].forEach(function (q) { var x = q * 10.6; if (K === "round") circ(c, x, 4.6, 9, "rgba(255,255,255,.16)", f); if (K === "square") { rect(c, x - 9, -2.6, 18, 13, "rgba(255,255,255,.16)"); c.strokeStyle = f; c.lineWidth = 2.2; c.strokeRect(x - 9, -2.6, 18, 13); } if (K === "round") { c.lineWidth = 2.2; c.strokeStyle = f; c.stroke(); } if (K === "sun") shape(c, "M" + (x - 9.4) + " -2 H" + (x + 9.4) + " Q" + (x + 9) + " 12 " + x + " 12 Q" + (x - 9) + " 12 " + (x - 9.4) + " -2Z", f); if (K === "sun") shape(c, "M" + (x - 5) + " 1 l4 5", null, "#ffffff", 1.6); if (K === "heart") { shape(c, "M" + x + " 14 l-9.6 -10 a5.6 5.6 0 0 1 9.6 -6 a5.6 5.6 0 0 1 9.6 6Z", f); shape(c, "M" + (x - 5) + " 1 l3 4", null, "#ffffff", 1.6); } });
    shape(c, "M-2 3.4 Q0 1.6 2 3.4 M-20 2 L-24 0 M20 2 L24 0", null, f, 2.2);
  }
  function hat(c, a, g, t) {
    var f = CLOTH[a[1]] || "#e85d5a", d = dark(f), K = a[0];
    if (K === "ribbon") { shape(c, "M0 -38 C-10 -52 -26 -50 -25 -38 C-26 -27 -10 -26 0 -38Z M0 -38 C10 -52 26 -50 25 -38 C26 -27 10 -26 0 -38Z", f); shape(c, "M-8 -40 L-18 -42 M8 -40 L18 -42", null, d, 1.8); circ(c, 0, -38, 5, f, LINE); }
    if (K === "pin") { star(c, -19, -20, 7, f, LINE); star(c, -25, -10, 4.4, f, LINE); }
    if (K === "flower") { [0, 1, 2, 3, 4].forEach(function (i) { var r = i * 1.2566; circ(c, 20 + Math.cos(r) * 6, -25 + Math.sin(r) * 6, 5, f, LINE); }); circ(c, 20, -25, 4, "#f5c518", LINE); }
    if (K === "beret") { shape(c, "M-31 -22 C-38 -44 -8 -54 14 -48 C36 -44 38 -28 28 -22 C10 -31 -14 -31 -31 -22Z", f); shape(c, "M4 -49 q1 -6 4 -7", null, LINE, 3); shape(c, "M-24 -30 C-20 -42 -4 -46 6 -44", null, blend(f, "#ffffff", .4), 2.4); }
    if (K === "cap") { shape(c, "M-28 -18 C-32 -50 32 -50 28 -18 C12 -25 -12 -25 -28 -18Z", f); shape(c, "M-25 -19 C-14 -27 14 -27 25 -19 C32 -13 30 -9 24 -10 C10 -16 -10 -16 -24 -10 C-30 -9 -32 -13 -25 -19Z", d); shape(c, "M0 -42 V-25", null, d, 1.4); star(c, 0, -32, 5.6, "#ffffff", LINE); }
    if (K === "beanie") { shape(c, "M-28 -16 C-32 -52 32 -52 28 -16Z", f); shape(c, "M-30 -23 H30 V-12 H-30Z", d); [-20, -10, 0, 10, 20].forEach(function (x) { shape(c, "M" + x + " -22 V-13", null, f, 2); }); circ(c, 0, -47, 7, "#ffffff", LINE); }
    if (K === "bunny" || K === "cat") { [-1, 1].forEach(function (q) { c.save(); c.scale(q, 1); if (K === "bunny") { shape(c, "M8 -36 C4 -66 16 -78 21 -66 C24 -56 20 -42 17 -33Z", f); shape(c, "M12 -42 C10 -58 15 -66 17 -60 C19 -54 16 -46 15 -41Z", "#f9bcd2", 0); } else { shape(c, "M9 -37 L22 -57 L29 -29Z", f); shape(c, "M15 -39 L21 -49 L24 -34Z", "#f9bcd2", 0); } c.restore(); }); shape(c, "M-27 -20 C-22 -42 22 -42 27 -20", null, LINE, 5); shape(c, "M-27 -20 C-22 -42 22 -42 27 -20", null, f, 2.8); }
    if (K === "crown") { shape(c, "M-17 -36 L-20 -55 L-9 -46 L0 -60 L9 -46 L20 -55 L17 -36 Q0 -31 -17 -36Z", f); [[-20, -56], [0, -61], [20, -56]].forEach(function (q) { circ(c, q[0], q[1], 2.8, "#e85d5a", LINE); }); spark(c, 9, -42, 4 + Math.sin(t * 4) * 1.6, "#ffffff"); }
    if (K === "phones") { shape(c, "M-28 0 C-30 -48 30 -48 28 0", null, LINE, 7); shape(c, "M-28 0 C-30 -48 30 -48 28 0", null, f, 4.5); [-1, 1].forEach(function (q) { rect(c, q * 28 - 5, -8, 10, 19, d, LINE); }); }
    if (K === "halo") { c.save(); c.translate(0, -56 + Math.sin(t * 2) * 2); c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, 7); c.strokeStyle = LINE; c.lineWidth = 7; c.stroke(); c.strokeStyle = f; c.lineWidth = 4; c.stroke(); c.restore(); }
  }
  function hold(c, b, h, t) {
    var f = CLOTH[b[1]] || "#f5c518", x = h[0], y = h[1], K = b[0];
    if (K === "light") { limb(c, [x, y + 6, x - 4, y - 14], 4, "#ffffff"); c.globalAlpha = .4 + Math.sin(t * 5) * .15; circ(c, x - 6, y - 26, 17, f); c.globalAlpha = 1; star(c, x - 6, y - 25, 12, f, LINE); }
    if (K === "bouquet") { poly(c, [x - 13, y - 16, x + 13, y - 16, x + 3, y + 12, x - 3, y + 12], "#fff8ec", LINE); [[-9, -19], [0, -25], [9, -19], [-4, -15], [5, -14]].forEach(function (q, i) { circ(c, x + q[0], y + q[1], 6, i % 2 ? blend(f, "#ffffff", .5) : f, LINE); circ(c, x + q[0], y + q[1], 1.8, "#f5c518"); }); }
    if (K === "balloon") { shape(c, "M" + x + " " + y + " Q" + (x - 6) + " " + (y - 50) + " " + (x - 10 + Math.sin(t) * 3) + " " + (y - 88), null, "#6d6a7c", 1.4); c.save(); c.translate(x - 10 + Math.sin(t) * 3, y - 104); shape(c, "M0 18 l-17 -18 a10 10 0 0 1 17 -11 a10 10 0 0 1 17 11Z", f); shape(c, "M-9 -4 q1 -5 5 -5", null, "#ffffff", 2.4); c.restore(); }
    if (K === "bear") { c.save(); c.translate(x, y + 2); circ(c, -8, -21, 5, f, LINE); circ(c, 8, -21, 5, f, LINE); circ(c, 0, 4, 11, f, LINE, 12); circ(c, 0, -13, 11, f, LINE, 10); circ(c, -4, -14, 1.4, LINE); circ(c, 4, -14, 1.4, LINE); circ(c, 0, -9.6, 3.6, "#fff8ec", null, 2.6); circ(c, 0, -10.6, 1.4, LINE); c.restore(); }
  }

  function chr(c, o) {
    var t = o.t || 0, g = !!o.girl, s = o.scale || 1, w = o.outfit !== "pajama" && o.wear || null, f = w ? build(c, w, g) : OUT[o.outfit] || OUT.uniform;
    SKIN = SKINS[o.skin || 0]; var hd = w || {}; o.hl = o.hl === "none" ? null : o.hl;
    o.hc = HAIRC[o.color] || HAIRC.black;
    var p = POSE[o.pose] || POSE.stand; if (o.pose2) p = mix(p, POSE[o.pose2], o.k || 0);
    var br = o.still ? 0 : Math.sin(t * 2.2) * .8, sw = Math.sin(t * 1.7) * 1.6 + (o.sway || 0);
    var tall = o.tall === undefined ? 1 : o.tall, legL = 46 * tall;
    c.save(); c.translate(o.x, o.y); c.scale(s * (o.flip ? -1 : 1), s);
    if (!o.noShadow) { c.globalAlpha = .28; circ(c, 0, 1, 32, "#1b1420", null, 5); c.globalAlpha = 1; }
    c.translate(0, p[9]); c.rotate(p[8] * Math.PI / 180);
    var hip = -legL * 2 - 6, sh = hip - 62, hy = sh - 33 + br * .6, sx = g ? 17 : 20;
    if (hd.back && hd.back[0] !== "none") back(c, hd.back, sh, t);
    if (hd.bag && hd.bag[0] === "guitar") guitar(c, hd.bag, sh);
    if (hd.bag && hd.bag[0] === "backpack") { var bp = CLOTH[hd.bag[1]] || "#e85d5a"; [-1, 1].forEach(function (q) { shape(c, "M" + q * 14 + " " + (sh + 2) + " H" + q * 29 + " Q" + q * 33 + " " + (sh + 26) + " " + q * 28 + " " + (sh + 48) + " H" + q * 12 + "Z", bp); }); }
    // 뒷머리
    c.save(); c.translate(0, hy); c.rotate((o.tilt || 0) * Math.PI / 180); hairBack(c, o, sw); c.restore();
    // 다리
    var pants = f.pants || !g, legW = g ? 11.5 : 13;
    [[-1, p[4], p[5]], [1, p[6], p[7]]].forEach(function (q) {
      var hx = q[0] * (g ? 7.5 : 8), k = pt(hx, hip + 2, q[1], legL), a = pt(k[0], k[1], q[2], legL - 4), fy = a[1] + 5;
      if (pants && f.cut === "shorts") { limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1]], legW, SKIN[0]); limb(c, [k[0] + 3, k[1], a[0] + 2.6, a[1]], 2.6, SKIN[1], 0); if (f.sock) limb(c, [k[0] + (a[0] - k[0]) * .6, k[1] + (a[1] - k[1]) * .6, a[0], a[1]], legW - .5, f.sock); limb(c, [hx, hip + 2, k[0], k[1] - 4], legW + 5, f.bot); }
      else if (pants && f.cut) {
        var wd = { slim: 3, jeans: 3.6, wide: 8, jogger: 5.4, cargo: 6.6 }[f.cut] || 3, end = f.cut === "jogger" ? 9 : f.cut === "wide" ? -1 : 3;
        limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1] - end], legW + wd, f.bot); limb(c, [hx + 4.4, hip + 8, k[0] + 4 + wd * .2, k[1], a[0] + 3.6 + wd * .2, a[1] - end - 3], 2.6, f.botS, 0);
        if (f.cut === "jogger") limb(c, [a[0], a[1] - 7, a[0], a[1] - 4], legW, f.botS);
        if (f.cut === "cargo") { c.save(); c.translate((hx + k[0]) / 2 + q[0] * 5, k[1] - 7); rect(c, -5, -6, 10, 12, f.botS, LINE, 1.2); shape(c, "M-5 -2 H5", null, LINE, 1); c.restore(); }
        if (f.cut === "jeans") { limb(c, [k[0] - 2, k[1] - 14, k[0] - 2, k[1] + 4], 3, "#dfe9f7", 0); limb(c, [a[0] - 5, a[1] - 3, a[0] + 5, a[1] - 3], 3, "#dfe9f7", 0); }
      }
      else if (pants) { limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1] - 3], legW + 3.4, f.bot); limb(c, [hx + 3.6, hip + 6, k[0] + 3.6, k[1], a[0] + 3.4, a[1] - 5], 3, f.botS, 0); }
      else {
        limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1]], legW, SKIN[0]); limb(c, [hx + 3.4, hip + 6, k[0] + 3, k[1], a[0] + 2.6, a[1]], 2.6, SKIN[1], 0);
        if (f.boots) limb(c, [k[0] + (a[0] - k[0]) * .15, k[1] + (a[1] - k[1]) * .15, a[0], a[1]], legW + 1, f.boots);
        else if (f.sock) limb(c, [k[0] + (a[0] - k[0]) * .55, k[1] + (a[1] - k[1]) * .55, a[0], a[1]], legW - .5, f.sock);
      }
      shape(c, "M" + (a[0] - 8) + " " + (fy + 3) + " Q" + (a[0] - 9) + " " + (fy - 7) + " " + a[0] + " " + (fy - 7.5) + " Q" + (a[0] + 9) + " " + (fy - 7) + " " + (a[0] + 8) + " " + (fy + 3) + "Z", f.shoe);
      if (f.foot === "sneakers" || f.foot === "high") shape(c, "M" + (a[0] - 3) + " " + (fy - 4.5) + " h6 M" + (a[0] - 3) + " " + (fy - 2) + " h6", null, lum(f.shoe) > .6 ? "#e85d5a" : "#ffffff", 1.5);
      if (f.foot === "high" || (f.foot === "boots" && f.cut !== "wide")) limb(c, [a[0], a[1] - 5, a[0], a[1] + .5], legW - .6, f.shoe);
      if (f.foot === "stageboots") { limb(c, [k[0] + (a[0] - k[0]) * .5, k[1] + (a[1] - k[1]) * .5, a[0], a[1]], legW + 1.6, f.shoe); limb(c, [a[0] - 5, a[1] - 12, a[0] + 5, a[1] - 12], 2.4, "#f5c518", 0); rect(c, a[0] - 8.6, fy - 1, 17.2, 4.6, dark(f.shoe), LINE, 1.2); }
      if (f.foot === "loafers") shape(c, "M" + (a[0] - 3.5) + " " + (fy - 3) + " h7", null, "#f5c518", 1.8);
      shape(c, "M" + (a[0] - 8) + " " + (fy + 2) + " L" + (a[0] + 8) + " " + (fy + 2), null, "#c9c3cc", 1.6);
    });
    // 팔 (뒤)
    function arm(side, a1, a2) {
      var X = side * sx, Y = sh + 6 + br * .4, e = pt(X, Y, a1, 27), h = pt(e[0], e[1], a2, 25);
      limb(c, [X, Y, e[0], e[1], h[0], h[1]], 8.4, SKIN[0]);
      circ(c, h[0], h[1], 4.8, SKIN[0], LINE);
      if (f.sleeve === 2) { var w2 = pt(e[0], e[1], a2, 20); limb(c, [X, Y, e[0], e[1], w2[0], w2[1]], g ? 11 : 12.4, f.top); limb(c, [X + 2.6, Y + 6, e[0] + 2.6, e[1]], 2.6, f.sh, 0); if (f.trim) { var w3 = pt(e[0], e[1], a2, 17); limb(c, [w3[0], w3[1], w2[0], w2[1]], g ? 11 : 12.4, f.trim, 0); } }
      else { var w = pt(X, Y, a1, 15); limb(c, [X, Y, w[0], w[1]], g ? 12 : 14, f.top); }
      return h;
    }
    var front = o.front || 0, hl, hr;
    hl = arm(-1, p[0], p[1]);
    if (!front) hr = arm(1, p[2], p[3]);
    // 목
    limb(c, [0, sh - 6, 0, sh + 6], g ? 10 : 12, SKIN[1]);
    // 몸통
    var hw = g ? 15 : 17, ww = g ? 13 : 16.5;
    var body = "M" + (-sx - 4) + " " + (sh + 5) + " Q" + (-sx + 2) + " " + (sh - 1 + br * .4) + " -7 " + (sh - 1) + " L7 " + (sh - 1) + " Q" + (sx - 2) + " " + (sh - 1 + br * .4) + " " + (sx + 4) + " " + (sh + 5) + " L" + ww + " " + (sh + 38) + " L" + hw + " " + (hip + 6) + " L" + (-hw) + " " + (hip + 6) + " L" + (-ww) + " " + (sh + 38) + "Z";
    var long = f.kind === "coat" ? 34 : f.kind === "cardigan" ? 9 : f.kind === "hoodie" || f.kind === "pajama" ? 6 : 0;
    // 치마
    if (!pants && f.cut) skirt(c, f, hip, hw, sw, t);
    else if (!pants && f.kind !== "coat") {
      var sk = "M" + (-hw + 1) + " " + (hip - 12) + " L" + (hw - 1) + " " + (hip - 12) + " L" + (24 + sw) + " " + (hip + 24) + " Q0 " + (hip + 30) + " " + (-24 + sw) + " " + (hip + 24) + "Z";
      shape(c, sk, f.bot);
      c.save(); c.clip(new Path2D(sk));
      for (var i = -2; i <= 2; i++) shape(c, "M" + (i * 5) + " " + (hip - 12) + " L" + (i * 10 + sw) + " " + (hip + 30), null, f.botS, i === 2 ? 5 : 2);
      if (f.check) for (var j = 0; j < 3; j++) shape(c, "M-30 " + (hip - 2 + j * 11) + " Q0 " + (hip + 4 + j * 11) + " 30 " + (hip - 2 + j * 11), null, "#f5c518", 1);
      if (f.trim) shape(c, "M" + (-25 + sw) + " " + (hip + 22) + " Q0 " + (hip + 28) + " " + (25 + sw) + " " + (hip + 22), null, f.trim, 4);
      c.restore(); shape(c, sk);
    }
    shape(c, body, f.top);
    if (long) { var hem = f.kind === "coat" && !pants ? 15 : 4, lp = "M" + (-hw) + " " + (hip - 4) + " L" + hw + " " + (hip - 4) + " L" + (hw + hem + sw * .5) + " " + (hip + long) + " L" + (-hw - hem + sw * .5) + " " + (hip + long) + "Z"; shape(c, lp, f.top); shape(c, "M" + (-hw + 1.4) + " " + (hip - 4) + " L" + (hw - 1.4) + " " + (hip - 4), null, f.top, 4); }
    c.save(); c.clip(new Path2D(body));
    shape(c, "M" + (sx - 4) + " " + sh + " L" + (ww - 6) + " " + (sh + 38) + " L" + (hw - 6) + " " + (hip + 8) + " L40 " + (hip + 8) + " L40 " + sh + "Z", f.sh, 0);
    if (w && kinds(c, f, sh, hip, t)) { }
    else if (f.kind === "blazer" || f.kind === "jacket" || f.kind === "coat") {
      shape(c, "M-7 " + (sh - 2) + " L0 " + (sh + 24) + " L7 " + (sh - 2) + "Z", f.inn, LINE, 1.2);
      if (f.tie) { shape(c, "M-2.6 " + (sh + 4) + " L2.6 " + (sh + 4) + " L3 " + (sh + 16) + " L0 " + (sh + 21) + " L-3 " + (sh + 16) + "Z", f.tie, LINE, 1); }
      shape(c, "M-9 " + (sh - 2) + " L-12 " + (sh + 12) + " L0 " + (sh + 26) + " L12 " + (sh + 12) + " L9 " + (sh - 2), null, LINE, 1.3);
      shape(c, "M0 " + (sh + 26) + " L0 " + (hip + 40), null, LINE, 1.3); circ(c, 4, sh + 34, 1.4, "#f5c518"); circ(c, 4, sh + 44, 1.4, "#f5c518");
    } else if (f.kind === "hoodie") {
      shape(c, "M-10 " + (sh - 2) + " Q0 " + (sh + 14) + " 10 " + (sh - 2), f.sh, LINE, 1.3); shape(c, "M-4 " + (sh + 8) + " L-4 " + (sh + 20) + " M4 " + (sh + 8) + " L4 " + (sh + 20), null, "#ffffff", 1.6);
      shape(c, "M-11 " + (hip - 2) + " L-8 " + (hip - 16) + " L8 " + (hip - 16) + " L11 " + (hip - 2) + "Z", f.sh, LINE, 1.2);
    } else if (f.kind === "knit" || f.kind === "pajama") {
      shape(c, "M-9 " + (sh - 2) + " Q0 " + (sh + 9) + " 9 " + (sh - 2) + "Z", f.kind === "knit" ? "#ffffff" : SKIN[0], LINE, 1.3);
      for (var q = 0; q < 4; q++) shape(c, "M-22 " + (sh + 16 + q * 10) + " L22 " + (sh + 16 + q * 10), null, f.kind === "knit" ? "#bfdcf7" : "#ffffff", 2);
    } else if (f.kind === "stage") {
      shape(c, "M-9 " + (sh - 2) + " L0 " + (sh + 18) + " L9 " + (sh - 2) + "Z", f.inn, LINE, 1.3);
      shape(c, "M-9 " + (sh - 2) + " L0 " + (sh + 18) + " L9 " + (sh - 2) + " M0 " + (sh + 18) + " L0 " + (hip + 4), null, f.trim, 2.4);
      for (var z = 0; z < 5; z++) spark(c, [-11, 9, -7, 12, -12][z], sh + [16, 22, 34, 40, 46][z], 3 + ((t * 3 + z) % 2 > 1 ? 1.4 : 0), f.gem);
      rect(c, -20, hip - 12, 40, 5, f.trim);
    }
    c.restore(); shape(c, body);
    if (f.scarf) { shape(c, "M-14 " + (sh - 4) + " Q0 " + (sh + 8) + " 14 " + (sh - 4) + " L13 " + (sh + 6) + " Q0 " + (sh + 16) + " -13 " + (sh + 6) + "Z", f.scarf); shape(c, "M4 " + (sh + 8) + " L10 " + (sh + 34) + " L2 " + (sh + 34) + " L-1 " + (sh + 10) + "Z", f.scarf); }
    if (hd.bag && hd.bag[0] === "backpack") [-1, 1].forEach(function (q) { var bc = CLOTH[hd.bag[1]] || "#e85d5a", bq = "M" + q * (sx - 5) + " " + (sh + 1) + " Q" + q * (sx - 7) + " " + (sh + 18) + " " + q * (sx - 2) + " " + (sh + 36); shape(c, bq, null, LINE, 6); shape(c, bq, null, bc, 3.6); });
    if (hd.neck && hd.neck[0] !== "none") neck(c, hd.neck, sh);
    if (hd.bag && hd.bag[0] === "cross") { var cb = CLOTH[hd.bag[1]] || "#84552f"; shape(c, "M" + (sx - 3) + " " + sh + " L" + (-hw - 3) + " " + (hip - 2), null, LINE, 4.6); shape(c, "M" + (sx - 3) + " " + sh + " L" + (-hw - 3) + " " + (hip - 2), null, cb, 2.6); shape(c, "M" + (-hw - 15) + " " + (hip - 6) + " h21 v13 q0 4 -4 4 h-13 q-4 0 -4 -4Z", cb); circ(c, -hw - 4.5, hip + 1, 1.8, "#f5c518"); }
    // 머리
    c.save(); c.translate(0, hy); c.rotate((o.tilt || 0) * Math.PI / 180);
    if (!g || o.hair === "pony") [-1, 1].forEach(function (q) { shape(c, "M" + q * 22 + " -2 C" + q * 29 + " -4 " + q * 28 + " 9 " + q * 21 + " 9Z", SKIN[0]); });
    face(c, o, t); hairFront(c, o); if (hd.eyes && hd.eyes[0] !== "none") glasses(c, hd.eyes); if (hd.head && hd.head[0] !== "none") hat(c, hd.head, g, t);
    if (o.phones) { shape(c, "M-28 0 C-30 -46 30 -46 28 0", null, "#e85d5a", 4.5); [-1, 1].forEach(function (q) { rect(c, q * 28 - 4.5, -7, 9, 17, "#e85d5a", LINE); }); }
    if (o.towel) shape(c, "M-20 27 Q0 38 20 27 L26 48 L15 50 L10 38 Q0 42 -10 38 L-15 50 L-26 48Z", "#ffffff");
    c.restore();
    if (front) hr = arm(1, p[2], p[3]);
    if (!o.mic && hd.bag && /light|bouquet|balloon|bear/.test(hd.bag[0])) hold(c, hd.bag, hl, t);
    if (o.mic) { var mx = hr[0], my = hr[1]; limb(c, [mx + 1, my + 5, mx - 5, my - 11], 4, "#474659"); circ(c, mx - 6, my - 14, 5, "#c9c3cc", LINE); shape(c, "M" + (mx - 10) + " " + (my - 14) + " L" + (mx - 2) + " " + (my - 14), null, "#6d6a7c", 1); circ(c, mx, my, 4.4, SKIN[0], LINE); }
    c.restore();
  }

  window.TraineeArt = { W: W, H: H, PAL: PAL, HAIRC: HAIRC, OUT: OUT, CLOTH: CLOTH, SKINS: SKINS, char: chr, finish: finish,
    k: { shape: shape, rect: rect, circ: circ, grad: grad, poly: poly, limb: limb, star: star, spark: spark, note: note, LINE: LINE } };
})();
