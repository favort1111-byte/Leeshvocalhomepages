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
    pink: ["#d9688f", "#f194b0", "#a8456c", "#fbd0dd"], navy: ["#2d3b6b", "#4a62a3", "#1e2848", "#89a8de"]
  };
  var SKIN = ["#fbdcc4", "#f0b598", "#fdeedd"];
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
    shape(c, "M-.6 13.4 L.9 14.4", null, "#b86f62", 1.3);
    if (e === "sing" || e === "wow") shape(c, "M-4.2 18.8 C-4 17.4 4 17.4 4.2 18.8 C4.4 25.6 -4.4 25.6 -4.2 18.8Z", "#a02750", LINE, 1.2);
    else if (e === "happy") { shape(c, "M-6 18.4 Q0 20 6 18.4 C5.4 25.6 -5.4 25.6 -6 18.4Z", "#c23a34", LINE, 1.2); }
    else if (e === "sad") shape(c, "M-3.6 22 Q0 19 3.6 22", null, "#8f4a4a", 1.6);
    else if (e === "tired") shape(c, "M-3.4 20.8 Q-1 19.4 .6 20.8 Q2 22 3.6 20.6", null, "#8f4a4a", 1.4);
    else if (e === "fire") shape(c, "M-4 20.6 Q0 21.6 4.4 19.4", null, "#8f4a4a", 1.7);
    else shape(c, "M-4.4 19.6 Q0 23 4.4 19.6", null, "#8f4a4a", 1.6);
    if (e === "sad") { circ(c, -17, 12, 1.8, "#85b4ec", null, 3); }
    if (e === "tired") { shape(c, "M22 -14 q5 7 0 9 q-5 -2 0 -9Z", "#bfdcf7", "#4f82cf", 1); }
  }

  function hairBack(c, o, sw) {
    var h = o.hair, C = o.hc;
    if (h === "long") shape(c, "M-27 -10 C-34 20 -32 52 " + (-28 + sw) + " 74 C-16 80 -10 74 0 74 C10 74 16 80 " + (28 + sw) + " 74 C32 52 34 20 27 -10 C24 -34 -24 -34 -27 -10Z", C[0]);
    if (h === "pony") { shape(c, "M10 -28 C34 -40 46 -14 " + (40 + sw * 1.6) + " 22 C" + (38 + sw * 2) + " 40 " + (30 + sw * 2) + " 46 " + (27 + sw * 2) + " 48 C28 30 26 10 14 -10Z", C[0]); shape(c, "M24 -18 C32 -4 34 14 " + (32 + sw) + " 32", null, C[1], 2.4); shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]); }
    if (h === "bob") shape(c, "M-28 -8 C-35 12 -33 26 -27 33 C-14 37 14 37 27 33 C33 26 35 12 28 -8 C24 -34 -24 -34 -28 -8Z", C[0]);
    if (h === "twin") { [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); shape(c, "M20 -14 C40 -18 46 14 " + (40 + sw * s) + " 46 C" + (36 + sw * s) + " 58 30 62 27 64 C29 40 28 14 17 0Z", C[0]); shape(c, "M30 -6 C37 10 38 28 " + (35 + sw * s) + " 46", null, C[1], 2.2); star(c, 25, -10, 4.6, "#f5c518", LINE); c.restore(); }); shape(c, "M-25 -8 C-28 8 -24 18 -18 22 L18 22 C24 18 28 8 25 -8Z", C[2]); }
    if (h === "wolf") shape(c, "M-26 -8 C-31 12 -30 26 -31 36 L-22 32 L-18 40 L-10 34 L0 38 L10 34 L18 40 L22 32 L31 36 C30 26 31 12 26 -8Z", C[2]);
    if (h === "dandy" || h === "part" || h === "comma") shape(c, "M-25 -8 C-28 0 -26 8 -20 12 L20 12 C26 8 28 0 25 -8Z", C[2]);
  }
  function hairFront(c, o) {
    var h = o.hair, C = o.hc;
    if (h === "part" || h === "comma") shape(c, "M-26 -4 C-34 -32 -16 -41 0 -41 C18 -42 34 -32 26 -4 C22 -18 12 -25 0 -25 C-12 -25 -22 -18 -26 -4Z", C[2]);
    var cap = "M-27 2 C-33 -34 -14 -40 0 -40 C14 -40 33 -34 27 2 ";
    if (h === "long" || h === "twin") shape(c, cap + "C25 -4 23 -10 21 -15 C17 -11 12 -9 8 -9 C9 -12 9 -14 8 -17 C4 -11 -4 -8 -11 -8 C-10 -11 -10 -13 -11 -15 C-16 -12 -21 -8 -27 2Z", C[0]);
    else if (h === "pony") shape(c, cap + "C25 -8 20 -16 12 -21 C6 -13 -8 -8 -20 -8 C-23 -6 -26 -2 -27 2Z", C[0]);
    else if (h === "bob") shape(c, "M-28 16 C-36 -34 -14 -40 0 -40 C14 -40 36 -34 28 16 C25 8 23 -2 21 -9 C10 -6 -10 -6 -21 -9 C-23 -2 -25 8 -28 16Z", C[0]);
    else if (h === "dandy") shape(c, "M-26 0 C-34 -32 -16 -41 0 -41 C18 -42 33 -30 26 0 C25 -6 23 -10 20 -14 C16 -9 10 -7 5 -7 C7 -10 7 -12 6 -14 C1 -8 -9 -5 -16 -6 C-14 -9 -14 -11 -15 -13 C-20 -10 -24 -6 -26 0Z", C[0]);
    else if (h === "part") shape(c, "M-26 0 C-35 -30 -20 -42 -2 -40 C16 -46 34 -30 26 0 C26 -8 22 -16 14 -22 C8 -26 2 -27 -4 -26 C-8 -18 -18 -14 -21 -12 C-24 -8 -25 -4 -26 0Z", C[0]);
    else if (h === "comma") shape(c, "M-26 0 C-35 -30 -18 -42 0 -41 C18 -42 34 -30 26 0 C25 -7 22 -13 18 -17 C12 -20 4 -23 -3 -24 C6 -18 7 -10 1 -5 C2 -12 -4 -14 -9 -15 C-15 -14 -23 -8 -26 0Z", C[0]);
    else shape(c, "M-27 8 C-35 -32 -16 -42 0 -41 C18 -42 35 -32 27 8 C25 -2 23 -8 20 -12 L14 -5 L10 -13 L3 -4 L-2 -13 L-9 -5 L-13 -12 L-19 -4 C-23 -6 -25 0 -27 8Z", C[0]);
    // 윤기
    shape(c, "M-17 -27 C-8 -34 8 -34 17 -27 C10 -30 -10 -30 -17 -27Z", C[3], 0);
    shape(c, "M-20 -17 C-17 -24 -12 -27 -8 -29", null, C[1], 1.8); shape(c, "M20 -18 C18 -24 14 -28 10 -30", null, C[1], 1.8);
  }

  function chr(c, o) {
    var t = o.t || 0, g = !!o.girl, f = OUT[o.outfit] || OUT.uniform, s = o.scale || 1;
    o.hc = HAIRC[o.color] || HAIRC.black;
    var p = POSE[o.pose] || POSE.stand; if (o.pose2) p = mix(p, POSE[o.pose2], o.k || 0);
    var br = o.still ? 0 : Math.sin(t * 2.2) * .8, sw = Math.sin(t * 1.7) * 1.6 + (o.sway || 0);
    var tall = o.tall === undefined ? 1 : o.tall, legL = 46 * tall;
    c.save(); c.translate(o.x, o.y); c.scale(s * (o.flip ? -1 : 1), s);
    if (!o.noShadow) { c.globalAlpha = .28; circ(c, 0, 1, 32, "#1b1420", null, 5); c.globalAlpha = 1; }
    c.translate(0, p[9]); c.rotate(p[8] * Math.PI / 180);
    var hip = -legL * 2 - 6, sh = hip - 62, hy = sh - 33 + br * .6, sx = g ? 17 : 20;
    // 뒷머리
    c.save(); c.translate(0, hy); c.rotate((o.tilt || 0) * Math.PI / 180); hairBack(c, o, sw); c.restore();
    // 다리
    var pants = f.pants || !g, legW = g ? 11.5 : 13;
    [[-1, p[4], p[5]], [1, p[6], p[7]]].forEach(function (q) {
      var hx = q[0] * (g ? 7.5 : 8), k = pt(hx, hip + 2, q[1], legL), a = pt(k[0], k[1], q[2], legL - 4), fy = a[1] + 5;
      if (pants) { limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1] - 3], legW + 3.4, f.pants || g ? f.bot : f.bot); limb(c, [hx + 3.6, hip + 6, k[0] + 3.6, k[1], a[0] + 3.4, a[1] - 5], 3, f.botS, 0); }
      else {
        limb(c, [hx, hip + 2, k[0], k[1], a[0], a[1]], legW, SKIN[0]); limb(c, [hx + 3.4, hip + 6, k[0] + 3, k[1], a[0] + 2.6, a[1]], 2.6, SKIN[1], 0);
        if (f.boots) limb(c, [k[0] + (a[0] - k[0]) * .15, k[1] + (a[1] - k[1]) * .15, a[0], a[1]], legW + 1, f.boots);
        else if (f.sock) limb(c, [k[0] + (a[0] - k[0]) * .55, k[1] + (a[1] - k[1]) * .55, a[0], a[1]], legW - .5, f.sock);
      }
      shape(c, "M" + (a[0] - 8) + " " + (fy + 3) + " Q" + (a[0] - 9) + " " + (fy - 7) + " " + a[0] + " " + (fy - 7.5) + " Q" + (a[0] + 9) + " " + (fy - 7) + " " + (a[0] + 8) + " " + (fy + 3) + "Z", f.shoe);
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
    var long = f.kind === "coat" ? 34 : f.kind === "hoodie" || f.kind === "pajama" ? 6 : 0;
    // 치마
    if (!pants && f.kind !== "coat") {
      var sk = "M" + (-hw + 1) + " " + (hip - 12) + " L" + (hw - 1) + " " + (hip - 12) + " L" + (24 + sw) + " " + (hip + 24) + " Q0 " + (hip + 30) + " " + (-24 + sw) + " " + (hip + 24) + "Z";
      shape(c, sk, f.bot);
      c.save(); c.clip(new Path2D(sk));
      for (var i = -2; i <= 2; i++) shape(c, "M" + (i * 5) + " " + (hip - 12) + " L" + (i * 10 + sw) + " " + (hip + 30), null, f.botS, i === 2 ? 5 : 2);
      if (f.check) for (var j = 0; j < 3; j++) shape(c, "M-30 " + (hip - 2 + j * 11) + " Q0 " + (hip + 4 + j * 11) + " 30 " + (hip - 2 + j * 11), null, "#f5c518", 1);
      if (f.trim) shape(c, "M" + (-25 + sw) + " " + (hip + 22) + " Q0 " + (hip + 28) + " " + (25 + sw) + " " + (hip + 22), null, f.trim, 4);
      c.restore(); shape(c, sk);
    }
    shape(c, body, f.top);
    if (long) { var lp = "M" + (-hw) + " " + (hip - 4) + " L" + hw + " " + (hip - 4) + " L" + (hw + 4 + sw * .5) + " " + (hip + long) + " L" + (-hw - 4 + sw * .5) + " " + (hip + long) + "Z"; shape(c, lp, f.top); shape(c, "M" + (-hw + 1.4) + " " + (hip - 4) + " L" + (hw - 1.4) + " " + (hip - 4), null, f.top, 4); }
    c.save(); c.clip(new Path2D(body));
    shape(c, "M" + (sx - 4) + " " + sh + " L" + (ww - 6) + " " + (sh + 38) + " L" + (hw - 6) + " " + (hip + 8) + " L40 " + (hip + 8) + " L40 " + sh + "Z", f.sh, 0);
    if (f.kind === "blazer" || f.kind === "jacket" || f.kind === "coat") {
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
    // 머리
    c.save(); c.translate(0, hy); c.rotate((o.tilt || 0) * Math.PI / 180);
    if (!g || o.hair === "pony") [-1, 1].forEach(function (q) { shape(c, "M" + q * 22 + " -2 C" + q * 29 + " -4 " + q * 28 + " 9 " + q * 21 + " 9Z", SKIN[0]); });
    face(c, o, t); hairFront(c, o);
    if (o.phones) { shape(c, "M-28 0 C-30 -46 30 -46 28 0", null, "#e85d5a", 4.5); [-1, 1].forEach(function (q) { rect(c, q * 28 - 4.5, -7, 9, 17, "#e85d5a", LINE); }); }
    if (o.towel) shape(c, "M-20 27 Q0 38 20 27 L26 48 L15 50 L10 38 Q0 42 -10 38 L-15 50 L-26 48Z", "#ffffff");
    c.restore();
    if (front) hr = arm(1, p[2], p[3]);
    if (o.mic) { var mx = hr[0], my = hr[1]; limb(c, [mx + 1, my + 5, mx - 5, my - 11], 4, "#474659"); circ(c, mx - 6, my - 14, 5, "#c9c3cc", LINE); shape(c, "M" + (mx - 10) + " " + (my - 14) + " L" + (mx - 2) + " " + (my - 14), null, "#6d6a7c", 1); circ(c, mx, my, 4.4, SKIN[0], LINE); }
    c.restore();
  }

  window.TraineeArt = { W: W, H: H, PAL: PAL, HAIRC: HAIRC, OUT: OUT, char: chr, finish: finish,
    k: { shape: shape, rect: rect, circ: circ, grad: grad, poly: poly, limb: limb, star: star, spark: spark, note: note, LINE: LINE } };
})();
