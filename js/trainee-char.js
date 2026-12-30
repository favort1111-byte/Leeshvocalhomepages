// 아이돌 연습생 키우기 — 연습생 그림 (얼굴 · 머리카락 · 몸 · 옷 · 소품). 그림 파일 없이 캔버스에 직접 그림
// trainee-art.js(도구) 다음에 싣기 → TraineeArt.char(ctx, 옵션)을 만듦. 머리 좌표: 가운데 0, 정수리 -42, 턱 29 / 어깨 = sh, 골반 = hip
(function () {
  "use strict";
  var A = window.TraineeArt, k = A.k, LINE = k.LINE, spark = k.spark;
  /* ---------- 붓: 선은 새까맣게 두르지 않고 칠한 색의 짙은 색으로 가늘게 ---------- */
  var INK = "#4a2a3c";
  function tint(f) { return typeof f === "string" && f.charAt(0) === "#" && f.length === 7 ? blend(f, "#43203a", lum(f) > .82 ? .42 : lum(f) > .5 ? .5 : .6) : INK; }
  function shape(c, d, fill, line, w) {
    var p = typeof d === "string" ? new Path2D(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line !== 0) { c.strokeStyle = !line || line === LINE ? (fill ? tint(fill) : INK) : line; c.lineWidth = w && fill ? Math.min(w, 1.1) : w || 1; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(p); }
    return p;
  }
  function circ(c, x, y, r, f, line, ry) { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line === LINE ? tint(f) : line; c.lineWidth = 1; c.stroke(); } }
  function rect(c, x, y, w, h, f, line, lw) { c.fillStyle = f; c.fillRect(x, y, w, h); if (line) { c.strokeStyle = line === LINE ? tint(f) : line; c.lineWidth = Math.min(lw || 1, 1); c.lineJoin = "round"; c.strokeRect(x, y, w, h); } }
  function poly(c, pts, f, line) { k.poly(c, pts, f, line ? line === LINE ? tint(f) : line : 0, 1); }
  function star(c, x, y, r, f, line) { k.star(c, x, y, r, f, line ? line === LINE ? tint(f) : line : 0); }
  function limb(c, pts, w, color, lw) {
    c.lineJoin = "round"; c.lineCap = "round";
    function go() { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
    if (lw !== 0) { c.strokeStyle = tint(color); c.lineWidth = w + 1.8; go(); }
    c.strokeStyle = color; c.lineWidth = w; go();
  }
  // 굵기가 달라지는 팔다리: P = [x, y, 굵기, x, y, 굵기, …]
  function tube(c, P, fill, line, flat) { // flat 1 = 시작이 납작, 2 = 끝이 납작
    var p = new Path2D(), i, a, b, n = P.length;
    for (i = 0; i < n; i += 3) { if ((flat === 1 || flat === 3) && !i || flat > 1 && i + 3 >= n) continue; p.moveTo(P[i] + P[i + 2] / 2, P[i + 1]); p.arc(P[i], P[i + 1], P[i + 2] / 2, 0, 7); }
    for (i = 0; i + 3 < n; i += 3) {
      var x1 = P[i], y1 = P[i + 1], r1 = P[i + 2] / 2, x2 = P[i + 3], y2 = P[i + 4], r2 = P[i + 5] / 2, L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) || 1; a = -(y2 - y1) / L; b = (x2 - x1) / L;
      p.moveTo(x1 + a * r1, y1 + b * r1); p.lineTo(x1 - a * r1, y1 - b * r1); p.lineTo(x2 - a * r2, y2 - b * r2); p.lineTo(x2 + a * r2, y2 + b * r2); p.closePath();
    }
    if (line !== 0) { c.strokeStyle = line || tint(fill); c.lineWidth = 1.7; c.lineJoin = "round"; c.stroke(p); }
    c.fillStyle = fill; c.fill(p);
    c.save(); c.clip(p);
    for (i = 0; i + 3 < n; i += 3) { // 둥글게 보이는 빛: 왼쪽 위가 밝고 오른쪽 아래가 어두움
      x1 = P[i]; y1 = P[i + 1]; x2 = P[i + 3]; y2 = P[i + 4]; L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) || 1; a = -(y2 - y1) / L; b = (x2 - x1) / L; if (a * 1.2 + b < 0) { a = -a; b = -b; }
      r1 = Math.max(P[i + 2], P[i + 5]) / 2; var cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, dx = (x2 - x1) / L, dy = (y2 - y1) / L, e = L / 2 + (n > 6 ? 0 : r1), sg = new Path2D();
      sg.moveTo(cx - dx * e - a * r1 * 1.2, cy - dy * e - b * r1 * 1.2); sg.lineTo(cx + dx * e - a * r1 * 1.2, cy + dy * e - b * r1 * 1.2); sg.lineTo(cx + dx * e + a * r1 * 1.2, cy + dy * e + b * r1 * 1.2); sg.lineTo(cx - dx * e + a * r1 * 1.2, cy - dy * e + b * r1 * 1.2); sg.closePath();
      c.fillStyle = lin(c, cx - a * r1, cy - b * r1, cx + a * r1, cy + b * r1, [[0, "rgba(255,255,255,.12)"], [.35, "rgba(255,255,255,0)"], [.5, "rgba(90,30,70,0)"], [1, "rgba(90,30,70,.22)"]]); c.fill(sg);
    }
    c.restore(); return p;
  }
  function lin(c, x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function rad(c, x, y, r, a, b) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function soft(c, x, y, rx, ry, col, al) { c.save(); c.translate(x, y); c.scale(1, ry / rx); var q = rgb(col), s = "rgba(" + q[0] + "," + q[1] + "," + q[2] + ","; c.fillStyle = rad(c, 0, 0, rx, s + al + ")", s + "0)"); c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }

  // [기본, 밝은 결, 그늘, 윤기]
  var HAIRC = {
    black: ["#3a2e42", "#5c4a66", "#211826", "#b7a6c6"], brown: ["#7a4a36", "#a56f4e", "#4c2a22", "#f0c49a"],
    honey: ["#c58448", "#e8b374", "#8a5230", "#ffe9bd"], ash: ["#8b859f", "#b3adc6", "#5d576f", "#ece8f6"],
    pink: ["#ee8aac", "#ffb6cb", "#b9557e", "#ffeaf1"], navy: ["#36467c", "#5a72b4", "#212b52", "#b3c8f2"],
    red: ["#b83c44", "#e0686a", "#762230", "#ffc0b4"], blond: ["#ecc476", "#fbe0a2", "#b98a48", "#fffbe2"], mint: ["#74c4b2", "#a8e2d2", "#478a80", "#eafff8"], lilac: ["#b49be0", "#d4c0f4", "#7f6ab2", "#f7f0ff"], silver: ["#cfcdda", "#ebe9f2", "#9896aa", "#ffffff"]
  };
  var SKINS = [["#ffe4d6", "#f2b6a2", "#fff1e8"], ["#f9d3b6", "#dfa184", "#ffe4cf"], ["#e4b18c", "#bd8262", "#f3cba8"]], SKIN = SKINS[0];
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
    var f = { kind: T[0], base: tc, top: cloth(c, tc, T[2]), sh: dark(tc), inn: "#ffffff", sleeve: T[0] === "tee" ? 1 : 2, bot: cloth(c, bc, B[2]), botB: bc, botS: dark(bc), pants: /slim|wide|jogger|cargo|jeans|shorts/.test(B[0]) || !girl, cut: B[0], shoe: fc, foot: F[0] };
    f.pat = T[2] && T[2] !== "plain"; if (T[0] === "stage" || T[0] === "sequin") { f.trim = lum(tc) > .7 ? "#f5c518" : blend(tc, "#ffffff", .66); f.gem = lum(tc) > .7 ? "#f5c518" : "#fff4bf"; f.inn = f.trim; }
    if (F[0] === "loafers" || F[0] === "sneakers" || F[0] === "high") f.sock = "#ffffff";
    if (F[0] === "boots" || F[0] === "stageboots") f.boots = fc;
    return f;
  }

  // 자세: [왼팔 위, 왼팔 아래, 오른팔 위, 오른팔 아래, 왼다리 위, 왼다리 아래, 오른다리 위, 오른다리 아래, 몸 기울기, 몸 높이] (각도, 0 = 아래)
  var POSE = {
    stand: [15, -5, -15, 5, -1, 2, 1, -2, 0, 0], shy: [20, -58, -20, 58, -2, 3, 2, -3, 0, 0], hips: [44, -74, -15, 4, 5, 1, -4, 0, 0, 0],
    wave: [12, 4, -140, -160, 3, 1, -3, -1, 1, 0], cheer: [150, 172, -150, -172, 7, 2, -7, -2, 0, -4], sing: [36, 60, -30, -152, 6, 2, -6, -2, -2, 0],
    sing2: [96, 112, -30, -152, 8, 3, -8, -3, 3, -1], bow: [14, 10, -14, -10, 2, 0, -2, 0, 0, 0], sad: [6, 2, -6, -2, 1, 0, -1, 0, 0, 3],
    d1: [95, 160, -60, -10, 20, 4, -10, -4, 5, 2], d2: [60, 10, -95, -160, 10, 4, -20, -4, -5, 2], d3: [130, 80, -40, -130, 26, 14, -4, -2, -6, 3], d4: [40, 130, -130, -80, 4, 2, -26, -14, 6, 3],
    run1: [40, 100, -40, 20, 32, 4, -24, -58, 5, -2], run2: [-40, -20, 40, -100, -24, -58, 32, 4, 5, 0], think: [16, -60, -26, -160, 3, 1, -3, -1, 0, 0],
    write: [30, -50, -30, 50, 2, 0, -2, 0, 3, 0], fight: [20, 8, -58, -165, 6, 2, -6, -2, 0, 0]
  };
  function pt(x, y, a, l) { var r = a * Math.PI / 180; return [x - Math.sin(r) * l, y + Math.cos(r) * l]; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  /* ---------- 얼굴 ---------- */
  var FACE = "M-20.8 -12 C-21.8 0 -21 9 -17.4 15.8 C-13.8 21.8 -7 27.6 0 27.8 C7 27.6 13.8 21.8 17.4 15.8 C21 9 21.8 0 20.8 -12 C19 -36 -19 -36 -20.8 -12Z";
  var FACEB = "M-20.8 -12 C-21.8 1 -21 10.6 -17.6 17.4 C-13.8 23.6 -6.6 29 0 29.2 C6.6 29 13.8 23.6 17.6 17.4 C21 10.6 21.8 1 20.8 -12 C19 -36 -19 -36 -20.8 -12Z";
  var EYES = { "#6e4650": "#9c5434", "#2a2b3d": "#4d3a4a", "#3b62b5": "#3e7be0", "#2f6b66": "#2f9a7c", "#7a5cb0": "#8a62d8", "#a8653a": "#cf7f2e" };
  function face(c, o, t) {
    var g = o.girl, e = o.expr || "smile", blink = !o.still && (e === "smile" || e === "calm") && (t % 3.6) < .13, mk = o.make && o.make !== "none" ? o.make : null, S0 = SKIN[0], S1 = SKIN[1], ln = blend(S1, "#6b2f3a", .45);
    var F = g ? FACE : FACEB;
    var P = shape(c, F, lin(c, 0, -20, 0, 30, [[0, blend(S0, S1, .3)], [.35, S0], [.8, SKIN[2]], [1, S0]]), ln, .75);
    c.save(); c.clip(P);
    soft(c, 21, 16, 13, 20, S1, .5); soft(c, -23, 12, 7, 18, S1, .28);
    // 볼
    var ck = { peach: "#ff9a5c", rose: "#ff5f8f", glitter: "#ff9cc4", smoky: "#c784c9" }[mk] || "#ff8f8f", ca = mk && mk !== "freckle" ? .62 : .42;
    soft(c, -13.4, 14.6, 7.4, 4.6, ck, ca); soft(c, 13.4, 14.6, 7.4, 4.6, ck, ca);
    c.restore();

    var iris = EYES[o.eye || "#6e4650"] || o.eye, closed = blink || e === "happy" || e === "sleep" || e === "sing", EY = 6, lash = blend(o.hc[2], "#2a1420", .55);
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(s * 10.3, EY); c.scale(s, 1);
      if (closed) {
        if (e === "sleep" || blink) { shape(c, "M-6 .4 C-3.4 4.4 3.4 4.8 7.2 .2 C3.6 3.6 -3 3.4 -6 .4Z", lash, lash, .9); if (g) shape(c, "M5.6 2 L8.2 3.4 M3.4 3.4 L5 5.4", null, lash, .8); }
        else { shape(c, "M-6.2 3.2 C-4.4 -3.4 4 -4.6 7.2 2.6 C4 -2 -3.4 -1.6 -6.2 3.2Z", lash, lash, 1); if (g) shape(c, "M6 .2 L9 -1.2 M4.4 -1.8 L6.6 -4", null, lash, .85); shape(c, "M-3.6 6.2 Q.6 4.8 4.4 6", null, blend(S1, "#ffffff", .1), .7); }
      } else {
        var h = (e === "wow" ? 1.1 : e === "tired" ? .7 : e === "sad" ? .92 : e === "fire" ? .9 : 1) * (g ? 1 : .84), q = e === "wow" ? .9 : 1;
        c.save(); c.scale(1, h);
        var W0 = new Path2D(g ? "M-6.4 1.6 C-6 -3.6 -2.4 -6.2 1.2 -6.2 C4.8 -6.2 7.2 -3.2 7.2 0 C7.2 3.4 4.4 5.7 .8 5.8 C-3 5.9 -5.6 4.4 -6.4 1.6Z" : "M-6.4 1.2 C-5.8 -3.6 -2.4 -5.8 1.2 -5.8 C4.8 -5.8 7 -3 7 .4 C6.8 3.6 4.2 5.4 .8 5.5 C-3 5.6 -5.6 4 -6.4 1.2Z");
        c.fillStyle = "#fffcfb"; c.fill(W0); c.save(); c.clip(W0);
        // 눈동자: 위는 깊고 아래로 갈수록 맑게
        c.fillStyle = lin(c, 0, -6.4, 0, 6.6, [[0, blend(iris, "#1a0a1c", .78)], [.4, blend(iris, "#2a0f22", .3)], [.68, iris], [1, blend(iris, "#ffe6b8", .62)]]);
        c.beginPath(); c.ellipse(.5, -.1, 5.3 * q, 6.9 * q, 0, 0, 7); c.fill(); c.strokeStyle = blend(iris, "#1c0c1c", .72); c.lineWidth = .7; c.stroke();
        soft(c, .5, -.6, 2.9 * q, 3.8 * q, blend(iris, "#14060f", .86), 1); circ(c, .5, -.6, 1.7 * q, blend(iris, "#14060f", .9), null, 2.5 * q);
        soft(c, .5, 4.4, 3.6, 2.2, blend(iris, "#fff4d8", .8), .85);
        c.fillStyle = lin(c, 0, -6.4, 0, -1.6, [[0, "rgba(50,16,44,.6)"], [1, "rgba(50,16,44,0)"]]); c.fillRect(-8, -8, 17, 8);
        c.save(); c.translate(-1.7 * s + .5, -2.6); c.rotate(-.3 * s); circ(c, 0, 0, 1.9, "#ffffff", null, 2.3); c.restore(); circ(c, 2.5 * s + .5, 2.3, 1, "#ffffff"); circ(c, 2.3 * s + .5, -3.2, .6, "rgba(255,255,255,.8)");
        if (e === "sad") { circ(c, .2, 4.4, 3, "rgba(255,255,255,.75)", null, 1.2); }
        c.restore();
        // 속눈썹: 끝으로 갈수록 가늘게
        if (g) { shape(c, "M-7 1.9 C-6.4 -3.8 -2.6 -7.4 1.2 -7.4 C5 -7.4 7.8 -4.8 9.8 -4 C9 -2.8 8 -2.2 7.5 -.4 C6.6 -3.8 4.4 -5.5 1.2 -5.6 C-2.2 -5.6 -5.2 -3 -7 1.9Z", lash, lash, .3); shape(c, "M7.4 -4.2 C8.6 -5 9.6 -5.6 10.4 -6.8 M8 -2.6 C9.2 -3 10 -3.4 10.8 -4.2", null, lash, .7); }
        else shape(c, "M-7 1.4 C-6 -4 -2.4 -7 1.4 -7 C5 -7 7.6 -4.6 8.6 -2.4 C6.8 -4.4 4.2 -5.4 1.4 -5.4 C-2 -5.4 -4.8 -3 -7 1.4Z", lash, lash, .3);
        shape(c, "M7 2.2 C6 4.8 3.4 6.1 .6 6.2", null, blend(lash, S1, .68), .55);
        shape(c, g ? "M-4.4 -8.2 C-1.4 -10 3.6 -10 7.4 -7.2" : "M-4 -8.2 C-1.4 -9.6 3.2 -9.6 6.6 -7.4", null, blend(S1, "#a0525a", .42), .7);
        c.restore();
        if (e === "tired") shape(c, "M-4.6 7.8 Q.6 10.2 5.4 7.4", null, "#b9839c", .9);
      }
      // 눈썹
      var by = e === "wow" ? -14.6 : -12, bc = blend(o.hc[0], "#5a2f38", .3), bw = g ? 1.1 : 1.8;
      if (e === "sad" || e === "tired") shape(c, "M-5.6 " + (by - 1.6) + " Q0 " + (by - 1.2) + " 6.2 " + (by + 2), null, bc, bw);
      else if (e === "fire") shape(c, "M-5.8 " + (by + 3.2) + " Q-.4 " + (by - .2) + " 7 " + (by - 1), null, bc, bw + .3);
      else shape(c, "M-5.6 " + (by + 1) + " C-2 " + (by - 1) + " 3 " + (by - 1.2) + " 7 " + (by + 1.1), null, bc, bw);
      c.restore();
    });
    if (mk === "freckle") [[-16, 12], [-13.6, 14], [-11, 12.4], [11, 12.4], [13.6, 14], [16, 12]].forEach(function (q) { circ(c, q[0], q[1], .7, "#c07a62"); });
    if (mk === "peach" || mk === "rose" || mk === "smoky" || mk === "glitter") { c.globalAlpha = mk === "smoky" ? .7 : .5; [-1, 1].forEach(function (s) { c.save(); c.translate(s * 10.3, EY); c.scale(s, 1); shape(c, "M-4.6 -8.2 C-1 -11.4 5 -11 9.8 -5.4 C6 -8.4 0 -9.6 -4.6 -8.2Z", { peach: "#f58a4c", rose: "#e8447a", smoky: "#5b3a66", glitter: "#f58bc0" }[mk], 0); c.restore(); }); c.globalAlpha = 1; }
    if (mk === "glitter") [[-17, 10.6], [-11, 16.4], [17, 10.6], [11, 16.4]].forEach(function (q, i) { spark(c, q[0], q[1], 2.2 + Math.sin(t * 5 + i * 2) * .9, "#ffffff"); });
    // 코 · 입
    shape(c, "M.2 13.8 q1 .7 .2 1.3", null, blend(S1, "#a0525a", .4), .7); circ(c, -.4, 12.2, .6, "rgba(255,255,255,.8)");
    var lip = { peach: "#f0705a", rose: "#e03468", smoky: "#9a2f58", glitter: "#f2689c" }[mk] || (g ? "#e8737c" : "#d08478"), ld = blend(lip, "#6a1f34", .5);
    if (e === "sing" || e === "wow") { shape(c, e === "sing" ? "M-4.4 19.6 C-3 18 3 18 4.4 19.6 C4.8 24 2.6 26.4 0 26.4 C-2.6 26.4 -4.8 24 -4.4 19.6Z" : "M-2.6 20.4 C-2.2 18.6 2.2 18.6 2.6 20.4 C2.8 23.6 1.6 24.8 0 24.8 C-1.6 24.8 -2.8 23.6 -2.6 20.4Z", "#8f2a48", ld, .9); if (e === "sing") { shape(c, "M-3.4 19.4 C-2 18.7 2 18.7 3.4 19.4 L3 20.6 H-3Z", "#ffffff", 0); shape(c, "M-2.8 24.6 C-1.6 22.6 1.6 22.6 2.8 24.6 C1.6 26 -1.6 26 -2.8 24.6Z", "#f28a94", 0); } }
    else if (e === "happy") { shape(c, "M-5.8 18.6 C-2 19.8 2 19.8 5.8 18.6 C5 23.6 2.6 25.6 0 25.6 C-2.6 25.6 -5 23.6 -5.8 18.6Z", "#9a2f48", ld, .9); shape(c, "M-4.9 19.2 C-2 20 2 20 4.9 19.2 L4 21.2 C1.6 21.9 -1.6 21.9 -4 21.2Z", "#ffffff", 0); shape(c, "M-2.9 24.2 C-1.6 22.6 1.6 22.6 2.9 24.2 C1.6 25.5 -1.6 25.5 -2.9 24.2Z", "#f58b98", 0); }
    else if (e === "sad") { shape(c, "M-3.4 21.6 Q0 19.2 3.4 21.6", null, ld, 1); shape(c, "M-1.8 22.8 Q0 22.2 1.8 22.8", null, lip, .9); }
    else if (e === "tired") shape(c, "M-3.4 20.8 Q-1.4 19.6 .4 20.8 Q2 21.8 3.6 20.6", null, ld, 1);
    else {
      var up = e === "fire" ? .4 : e === "calm" ? .8 : 1.6;
      soft(c, 0, 21.4, 3.6, 1.9, lip, .85); circ(c, .5, 21.6, .9, "rgba(255,255,255,.55)", null, .35);
      shape(c, "M-4 " + (20.2 - up) + " C-2.6 20.4 -1.3 20 0 20.4 C1.3 20 2.6 20.4 4 " + (20.2 - up), null, ld, .85);
    }
    if (e === "sad") { c.globalAlpha = .9; shape(c, "M-16.4 13 q-2.4 4 0 5.6 q2.4 -1.6 0 -5.6Z", "#bfe2ff", "#7fb2e6", .6); c.globalAlpha = 1; }
    if (e === "tired") shape(c, "M22 -14 q5 7 0 9 q-5 -2 0 -9Z", "#cfe8ff", "#7fb2e6", .7);
  }

  /* ---------- 머리카락: 덩어리 → 결 → 윤기 → 가는 테두리 ---------- */
  function tuft(c, d, C, dir, y0, y1, dk) { // 뒷머리 · 묶은 머리 한 덩어리
    var p = shape(c, d, dk ? lin(c, 0, y0, 0, y1, [[0, blend(C[2], C[0], .2)], [1, blend(C[2], C[0], .65)]]) : lin(c, 0, y0, 0, y1, [[0, C[2]], [.3, C[0]], [.75, C[0]], [1, C[1]]]), blend(C[2], "#1c0c1c", .2), .75);
    c.save(); c.clip(p); var q2 = rgb(C[2]), A2 = "rgba(" + q2[0] + "," + q2[1] + "," + q2[2] + ",", q1 = rgb(C[1]), A1 = "rgba(" + q1[0] + "," + q1[1] + "," + q1[2] + ",", yd = y1 - y0, dk2 = lin(c, 0, y0, 0, y1, [[0, A2 + ".9)"], [.32, A2 + ".15)"], [.6, A2 + ".2)"], [1, A2 + ".9)"]]), lt = lin(c, 0, y0, 0, y1, [[0, A1 + "0)"], [.35, A1 + ".9)"], [.6, A1 + ".5)"], [1, A1 + "0)"]]);
    (dir || []).forEach(function (q, i) { shape(c, q, null, i % 3 === 1 ? lt : dk2, i % 3 === 1 ? 2.2 : .8 + (i % 2) * .5); }); c.restore(); return p;
  }
  function flow(x0, y0, x1, y1, n, sp, sp2, b) { var a = []; for (var i = 0; i < n; i++) { var q = n > 1 ? i / (n - 1) - .5 : 0; a.push("M" + (x0 + q * sp) + " " + y0 + " C" + (x0 + q * sp * 1.15 + b) + " " + (y0 + (y1 - y0) * .35) + " " + (x1 + q * sp2 - b * .6) + " " + (y0 + (y1 - y0) * .7) + " " + (x1 + q * sp2) + " " + y1); } return a; }
  function hairBack(c, o, sw) {
    var h = o.hair, C = o.hc, i;
    function nape(w, y) { tuft(c, "M-24 -14 C-28 2 -" + (w + 3) + " " + (y - 14) + " -" + w + " " + y + " C-8 " + (y + 4) + " 8 " + (y + 4) + " " + w + " " + y + " C" + (w + 3) + " " + (y - 14) + " 28 2 24 -14Z", C, flow(0, -10, 0, y + 4, 9, 40, 34, 0), -14, y, 1); }
    if (h === "long") tuft(c, "M-24 -16 C-33 8 -31 40 " + (-30 + sw) + " 66 C" + (-30 + sw) + " 76 " + (-26 + sw) + " 84 " + (-20 + sw) + " 90 C" + (-20 + sw) + " 84 -17 82 -15 80 C-12 88 -6 92 -1 94 C-1 88 2 86 5 82 C8 88 14 91 " + (20 + sw) + " 90 C" + (27 + sw) + " 84 " + (31 + sw) + " 76 " + (30 + sw) + " 66 C31 40 33 8 24 -16Z", C, flow(0, -14, sw, 92, 15, 46, 58, 0), -16, 92);
    if (h === "wave") tuft(c, "M-24 -16 C-35 0 -29 14 -34 26 C-40 38 -30 46 " + (-35 + sw) + " 58 C" + (-38 + sw) + " 70 " + (-29 + sw) + " 76 -25 80 C-22 74 -19 74 -16 72 C-15 80 -8 86 -3 86 C-1 80 2 78 5 74 C8 82 15 84 21 82 C" + (31 + sw) + " 78 " + (39 + sw) + " 70 " + (35 + sw) + " 58 C30 46 40 38 34 26 C29 14 35 0 24 -16Z", C, [-28, -21, -14, 14, 21, 28].map(function (x) { return "M" + x * .8 + " -6 C" + (x * 1.3) + " 10 " + x * .9 + " 18 " + x * 1.1 + " 30 C" + x * 1.35 + " 42 " + x * .85 + " 50 " + x * 1.05 + " 62 C" + x * 1.2 + " 70 " + x + " 74 " + x * .9 + " 80"; }), -16, 84);
    if (h === "pony") {
      tuft(c, "M6 -34 C22 -50 44 -38 45 -12 C46 6 " + (44 + sw) + " 24 " + (43 + sw * 1.6) + " 38 C" + (42 + sw * 2) + " 52 " + (36 + sw * 2) + " 60 " + (28 + sw * 2) + " 66 C" + (31 + sw * 2) + " 56 " + (28 + sw * 2) + " 50 " + (27 + sw * 2) + " 46 C" + (25 + sw * 2) + " 52 " + (22 + sw) + " 54 " + (19 + sw) + " 55 C24 40 27 14 16 -14Z", C, ["M14 -34 C36 -36 40 -6 " + (37 + sw) + " 30 C" + (37 + sw * 2) + " 46 33 56 " + (30 + sw * 2) + " 64", "M12 -30 C32 -30 36 -4 " + (33 + sw) + " 26 C33 40 31 48 " + (29 + sw * 2) + " 54", "M12 -26 C28 -24 32 0 " + (29 + sw) + " 22 C29 36 26 46 " + (22 + sw) + " 54", "M20 -38 C42 -34 43 -4 " + (41 + sw) + " 34"], -40, 64);
      nape(17, 15);
    }
    if (h === "twin") [-1, 1].forEach(function (s) { var w = sw * s; c.save(); c.scale(s, 1); tuft(c, "M18 -22 C38 -30 49 -4 " + (47 + w) + " 26 C" + (46 + w) + " 46 " + (43 + w * 1.6) + " 58 " + (36 + w * 2) + " 72 C" + (36 + w * 2) + " 64 " + (34 + w) + " 60 " + (32 + w) + " 58 C" + (30 + w) + " 64 " + (26 + w) + " 68 " + (22 + w) + " 70 C" + (27 + w) + " 52 30 24 17 -6Z", C, ["M21 -18 C38 -18 43 4 " + (42 + w) + " 30 C" + (41 + w) + " 46 39 60 " + (36 + w * 2) + " 70", "M20 -14 C34 -12 38 8 " + (37 + w) + " 30 C37 44 35 52 " + (32 + w) + " 58", "M20 -10 C31 -6 33 14 " + (32 + w) + " 34 C32 50 28 62 " + (23 + w) + " 69"], -24, 70); c.restore(); });
    if (h === "twin") nape(17, 14);
    if (h === "bun") { [-1, 1].forEach(function (q) { var x = q * 19.6; tuft(c, "M" + (x - 11) + " -36 C" + (x - 13) + " -52 " + (x + 13) + " -52 " + (x + 11) + " -36 C" + (x + 9) + " -24 " + (x - 9) + " -24 " + (x - 11) + " -36Z", C, ["M" + (x - 8) + " -32 C" + (x - 6) + " -48 " + (x + 8) + " -48 " + (x + 7) + " -36", "M" + (x - 4) + " -30 C" + (x - 4) + " -42 " + (x + 5) + " -42 " + (x + 3) + " -34", "M" + (x - 10) + " -38 C" + (x - 4) + " -52 " + (x + 10) + " -48 " + (x + 10) + " -38"], -48, -26); shape(c, "M" + (x - 6) + " -43 q4 -4 8 -2.4", null, C[3], 1.6); }); nape(17, 14); }
    if (h === "braid") nape(18, 17);
    if (h === "bob") tuft(c, "M-24 -16 C-33 4 -33 18 -28 29 C-22 34 -14 32 -9 27 L9 27 C14 32 22 34 28 29 C33 18 33 4 24 -16Z", C, flow(0, -12, 0, 32, 11, 46, 50, 0), -16, 32, 1);
    if (h === "wolf") tuft(c, "M-24 -12 C-28 8 -26 20 -31 33 C-25 32 -22 30 -20 27 C-20 34 -18 38 -14 41 C-13 35 -11 32 -8 30 L8 30 C11 32 13 35 14 41 C18 38 20 34 20 27 C22 30 25 32 31 33 C26 20 28 8 24 -12Z", C, flow(0, -10, 0, 40, 11, 42, 54, 0), -12, 40, 1);
    if (h === "curl" || h === "tied") nape(h === "curl" ? 21 : 20, h === "curl" ? 15 : 22);
    if (h === "tied") tuft(c, "M-8 -38 C-13 -54 15 -56 10 -38Z", C, ["M-3 -40 C-4 -50 6 -52 5 -40"], -54, -36);
    if (h === "dandy" || h === "part" || h === "comma") nape(17.6, 9);
  }
  var CAP = "M-24 10 C-29.4 -10 -26 -39 0 -39 C26 -39 29.4 -10 24 10 ";
  var FRONT = {
    // 시스루 앞머리
    airy: CAP + "C24 2 22.8 -4 20.6 -10 C20 -5.6 18.4 -2.4 15.8 -.4 C16.2 -4.4 15.8 -8.4 14.6 -12 C13.4 -6.8 10.8 -2.8 7.4 -.8 C8 -5 7.4 -9.4 6 -13 C4.6 -7.4 1.6 -3 -2 -1.2 C-1 -5.4 -1.4 -9.6 -2.6 -13 C-4.4 -7.4 -7.6 -3 -11.4 -1 C-10.4 -5 -10.6 -9 -11.4 -12.4 C-13.4 -7.4 -15.8 -3.2 -18.6 -.6 C-18.4 -4.4 -18.8 -7.4 -19.4 -10 C-22 -4.4 -24 2 -24 10Z",
    // 가운데 갈라 내린 앞머리
    curtain: CAP + "C24.2 1 22.6 -5 19.6 -9.6 C19.4 -6 18.6 -2 17 1 C15.6 -8 9 -16 1.4 -21.6 C-6.4 -16 -14.4 -9 -17 1 C-18.8 -2 -19.6 -6 -19.8 -9.6 C-22.6 -5 -24.2 1 -24 10Z",
    // 옆으로 넘긴 앞머리
    side: CAP + "C24 0 21.8 -8 17.4 -14 C15.4 -16 13.4 -17.6 11.4 -19 C8 -12 -2 -6.4 -13 -3.6 C-10 -6.4 -8 -9.4 -6.8 -12 C-11 -7.4 -15.6 -4 -20 -2.4 C-22.4 1 -23.8 4.4 -24 10Z",
    // 일자 앞머리
    full: "M-26 24 C-31.4 -6 -28.6 -39.6 0 -39.6 C28.6 -39.6 31.4 -6 26 24 C24.4 28 21.4 28 19.4 25.4 C22 14 22.4 2 20.6 -7.4 C19.6 -4 18 -2 16.4 -1.2 C16.4 -3.4 16.2 -5.6 15.6 -7.4 C13.4 -3.4 10.4 -1 7.6 -.4 C8 -3 7.8 -5.4 7 -7.6 C4.6 -3 1.4 -.6 -1.6 -.4 C-1 -3 -1.2 -5.6 -2 -7.8 C-4.6 -3.2 -7.6 -.8 -10.6 -.6 C-10.2 -3.2 -10.4 -5.4 -11.2 -7.4 C-13.4 -3.8 -15.4 -1.8 -17.4 -1 C-17.8 -3.2 -18.6 -5.2 -20.6 -7.4 C-22.4 2 -22 14 -19.4 25.4 C-21.4 28 -24.4 28 -26 24Z",
    dandy: "M-23.6 6 C-29.4 -8 -28.6 -24 -20 -33.4 C-16.4 -37.4 -12.6 -37 -9.6 -41 C-4.6 -39 1.6 -42.8 7.4 -41 C13.4 -41.4 15 -36.8 20 -33.6 C28.6 -24 29.6 -8 23.6 6 C23.4 0 22 -6 20 -10.6 C19 -6.6 16.6 -3.4 13.4 -1.6 C13.8 -5.2 13.4 -8.4 12.2 -11.4 C9.8 -6.4 5.8 -2.8 1.2 -1.4 C2.6 -5 2.8 -8.4 2.2 -11.8 C-1 -6.8 -5.8 -3.2 -10.8 -2 C-9.4 -5 -9 -7.8 -9.2 -10.6 C-12.4 -7 -16 -4.6 -19.4 -3.8 C-21.6 -.8 -23 2.4 -23.6 6Z",
    part: "M-23.6 6 C-29.4 -8 -28.6 -24 -20 -33.4 C-16.4 -37.4 -12.6 -37 -9.6 -41 C-4.6 -39 1.6 -42.8 7.4 -41 C13.4 -41.4 15 -36.8 20 -33.6 C28.6 -24 29.6 -8 23.6 6 C24 -2 22.8 -6.6 20.4 -10.6 C20 -7.6 18.8 -5 17 -3 C16.4 -11 10 -18.6 2 -23 C0 -14.4 -6.6 -7.4 -14.6 -4.4 C-13.6 -7 -13.2 -9 -13.4 -11 C-15.8 -7.4 -18 -5.2 -20.4 -4 C-22.2 -1 -23.2 2.4 -23.6 6Z",
    comma: "M-23.6 6 C-29.4 -8 -28.6 -24 -20 -33.4 C-16.4 -37.4 -12.6 -37 -9.6 -41 C-4.6 -39 1.6 -42.8 7.4 -41 C13.4 -41.4 15 -36.8 20 -33.6 C28.6 -24 29.6 -8 23.6 6 C23.4 -1 21.6 -8 18.4 -13.4 C14.8 -18.6 9.4 -23 3.2 -25 C8 -17.4 7.4 -8 .4 -2.4 C1.2 -8.6 -2.8 -12.6 -8.6 -13.8 C-14.4 -12.4 -20.6 -5 -23.6 6Z",
    wolf: "M-25.6 14 C-29.4 -8 -28.6 -24 -20 -33.4 C-16.4 -37.4 -12.6 -37 -9.6 -41 C-4.6 -39 1.6 -42.8 7.4 -41 C13.4 -41.4 15 -36.8 20 -33.6 C28.6 -24 29.6 -8 25.6 14 C25.4 6 23.8 -3 20.8 -10 C20.6 -5.4 19 -1.4 16.2 1.4 C16.6 -4 15.4 -9.4 13 -13.4 C11.4 -7.4 7.8 -1.8 3.6 .8 C5.2 -4.4 4.6 -9.8 2.4 -14 C-.8 -8 -5.4 -3 -10.4 -.8 C-8.4 -5.4 -8.4 -9.8 -9.8 -13.4 C-12.8 -7.8 -16.4 -3 -19.6 -.4 C-20 -3.6 -20.4 -7 -20.8 -10 C-23.8 -3 -25.4 6 -25.6 14Z",
    curl: "M-24.4 6 C-33 0 -31 -12 -32.6 -18 C-34 -30 -25 -34 -19.6 -37 C-11 -44 -4 -39 3 -42.4 C13 -44 18.6 -36 26 -33 C34.6 -29 30 -19 33 -11 C33.6 -3 28 .6 24.4 6 C24 -1 22.4 -5.6 20.4 -9 C17.6 -3.4 13.6 -4.4 11.6 -9.4 C8.8 -3 4 -3.2 2 -9.6 C-1 -2.8 -6 -3.4 -7.6 -9.4 C-10.6 -3.6 -15 -3.8 -17 -8.6 C-20.6 -5 -23.6 0 -24.4 6Z",
    tied: "M-24.4 9 C-30 -11 -26 -39.6 0 -39.6 C26 -39.6 30 -11 24.4 9 C24 -2 22 -11 17 -18.6 C9 -25.6 -9 -25.6 -17 -18.6 C-22 -11 -24 -2 -24.4 9Z"
  };
  var CUT = { long: "airy", wave: "curtain", bun: "airy", twin: "airy", braid: "curtain", pony: "side", bob: "full" };
  function fade(f, a) { var q = rgb(f); return "rgba(" + q[0] + "," + q[1] + "," + q[2] + "," + a + ")"; }
  function hairFront(c, o) {
    var h = o.hair, C = o.hc, kd = CUT[h] || h, d = FRONT[kd] || FRONT.airy, p = new Path2D(d), i, out = blend(C[2], "#1c0c1c", .2);
    // 앞머리 그림자
    c.save(); c.clip(new Path2D(o.girl ? FACE : FACEB)); c.translate(.6, 2.6); c.globalAlpha = .55; c.fillStyle = blend(SKIN[1], "#c0606a", .18); c.fill(p); c.restore();
    c.fillStyle = lin(c, 0, -43, 0, 14, [[0, C[2]], [.2, blend(C[2], C[0], .7)], [.45, C[0]], [.8, blend(C[0], C[1], .55)], [1, C[1]]]); c.fill(p);
    c.save(); c.clip(p);
    var px = kd === "side" ? 11 : kd === "part" ? 1 : kd === "comma" ? 4 : 0, wide = kd === "full" ? 25 : 24;
    if (kd === "curl") [[-24, -20], [-14, -33], [-2, -36], [11, -34], [22, -24], [-20, -8], [-8, -16], [5, -18], [17, -12], [27, -10]].forEach(function (q, j) { shape(c, "M" + (q[0] - 6) + " " + (q[1] + 3) + " c0 -9 11 -10 12 -1 c0 6 -8 6 -7 0", null, j % 3 ? C[2] : C[1], j % 3 ? .9 : 1.5); });
    else {
      var q2 = rgb(C[2]), A2 = "rgba(" + q2[0] + "," + q2[1] + "," + q2[2] + ",", q1 = rgb(C[1]), A1 = "rgba(" + q1[0] + "," + q1[1] + "," + q1[2] + ",", low = kd === "full" ? 24 : 8, G = (-14 + 40) / (low + 40);
      var dk = lin(c, 0, -40, 0, low, [[0, A2 + ".95)"], [G * .5, A2 + ".25)"], [G, A2 + "0)"], [G + .12, A2 + ".2)"], [1, A2 + ".95)"]]), lt = lin(c, 0, -40, 0, low, [[0, A1 + "0)"], [G * .7, A1 + ".55)"], [G + .1, A1 + ".5)"], [1, A1 + ".1)"]]);
      for (i = 0; i < 17; i++) {
        var u = -1 + i / 8 + Math.sin(i * 12.9) * .045, x = u * wide, ye = (kd === "tied" ? -10 : 5) + Math.abs(x) * (kd === "full" ? .9 : .3), L1 = i % 4 === 1;
        shape(c, "M" + (px + u * 5) + " -41 C" + (px + (x - px) * .8) + " -37 " + x * 1.12 + " -20 " + x * (kd === "curtain" || kd === "part" ? 1.05 : .98) + " " + ye, null, L1 ? lt : dk, L1 ? 3.4 : .6 + (i * 7 % 3) * .45);
      }
    }
    if (o.hl) { var H2 = HAIRC[o.hl] || HAIRC.pink; c.globalAlpha = .92; [-1, 1].forEach(function (q) { shape(c, "M" + q * 9 + " -42 C" + q * 22 + " -36 " + q * 27 + " -16 " + q * 25 + " 26", null, H2[0], 5.4); shape(c, "M" + q * 10 + " -41 C" + q * 21 + " -35 " + q * 25.6 + " -16 " + q * 24 + " 26", null, H2[1], 1.6); }); c.globalAlpha = 1; }
    // 윤기: 위아래가 들쭉날쭉한 부드러운 띠
    [[-21, px - 2.6], [px + 2, 21]].forEach(function (R, z) {
      var n = 7, tp = [], bt = [], j, X, Y; for (j = 0; j <= n; j++) { X = R[0] + (R[1] - R[0]) * j / n; Y = -25 + X * X / 48; var ed = Math.sin(Math.PI * j / n), J = Math.sin((j + z * 3) * 2.7); tp.push([X, Y - ed * (2.2 + J * 1.3)]); bt.push([X + .3, Y + ed * (2.8 + (j % 2 ? 2.6 : -.6) + J)]); }
      var gp = new Path2D(); gp.moveTo(tp[0][0], tp[0][1]); tp.forEach(function (q, j) { var a = tp[Math.max(0, j - 1)]; gp.quadraticCurveTo(a[0], a[1], (a[0] + q[0]) / 2, (a[1] + q[1]) / 2); }); bt.reverse().forEach(function (q, j) { var a = bt[Math.max(0, j - 1)]; gp.quadraticCurveTo(a[0], a[1], (a[0] + q[0]) / 2, (a[1] + q[1]) / 2); }); gp.closePath(); c.globalAlpha = z ? .34 : .5; c.fillStyle = C[3]; c.fill(gp);
    });
    soft(c, -8, -30, 15, 8, C[3], .28);
    c.globalAlpha = 1; c.restore();
    c.strokeStyle = out; c.lineWidth = .75; c.lineJoin = "round"; c.stroke(p);
    // 얼굴 옆으로 내려오는 가닥
    var side = { long: [28, 1], wave: [24, 1], twin: [22, .8], bun: [19, .8], braid: [20, .9], pony: [23, .8] }[h];
    if (side) [-1, 1].forEach(function (q) { var y = side[0], w = side[1] * 4.4, s = "M" + q * 20.4 + " -12 C" + q * 25.6 + " -2 " + q * 26 + " 10 " + q * (h === "wave" ? 27.4 : 23.6) + " " + (y - 6) + " Q" + q * 22 + " " + y + " " + q * 18.6 + " " + (y + 3) + " C" + q * (21.6 - w * .1) + " " + (y - 8) + " " + q * (24.6 - w) + " 4 " + q * 19.4 + " -8Z"; shape(c, s, lin(c, 0, -12, 0, y, [[0, C[0]], [1, C[1]]]), lin(c, 0, -10, 0, 4, [[0, fade(out, 0)], [1, fade(out, 1)]]), .7); shape(c, "M" + q * 21.6 + " -6 C" + q * 23.8 + " 4 " + q * 23.6 + " 14 " + q * 21 + " " + (y - 1), null, lin(c, 0, -6, 0, y, [[0, fade(C[2], 0)], [.5, fade(C[2], .8)], [1, fade(C[2], .5)]]), .6); if (o.hl) shape(c, "M" + q * 22.4 + " -4 C" + q * 24.4 + " 6 " + q * 24 + " 14 " + q * 21.6 + " " + (y - 3), null, (HAIRC[o.hl] || HAIRC.pink)[0], 2); });
    if (h === "pony") { c.save(); c.translate(19, -31.4); c.rotate(.72); shape(c, "M-8 -3.4 C-6 -5.6 -4 -3.4 -2.6 -4.8 C-1 -6.2 1 -3.8 2.8 -4.8 C4.6 -5.8 6.6 -4.4 8 -3 C9.4 0 9 3 7.4 4.4 C5.6 5.4 4.4 3.8 2.6 4.8 C.8 5.8 -1 4 -2.8 4.8 C-4.6 5.6 -6.4 4.6 -7.6 3.4 C-9.4 1 -9.2 -1.6 -8 -3.4Z", "#ff9cba"); shape(c, "M-4.4 -3 v5.4 M0 -3.4 v6 M4.4 -3 v5.4", null, "#d9628c", .8); c.restore(); }
    if (h === "tied") [-1, 1].forEach(function (q) { shape(c, "M" + q * 4 + " -27 C" + q * 13 + " -25 " + q * 18.6 + " -14 " + q * 17 + " 2 C" + q * 15.6 + " -8 " + q * 11 + " -19 " + q * 4 + " -27Z", C[0], out, .75); shape(c, "M" + q * 6 + " -25.6 C" + q * 14 + " -22 " + q * 17 + " -12 " + q * 16.6 + " -3", null, C[1], .9); });
    if (h === "twin") [-1, 1].forEach(function (q) { shape(c, "M" + q * 22.6 + " -16 c" + q * 7 + " -8 " + q * 12 + " -5 " + q * 8.4 + " 1 c" + q * 5 + " 5 " + q * -2 + " 8 " + q * -8.4 + " -1Z", "#ff9cba"); circ(c, q * 23.4, -15.6, 2.1, "#ffd0dd", LINE); });
    if (h === "braid") { for (i = 0; i < 6; i++) { var bx = 19 + i * .7, y0 = 14 + i * 8.6, bw = 7 - i * .35; shape(c, "M" + (bx - bw + 3) + " " + y0 + " C" + (bx + 2) + " " + (y0 - 5) + " " + (bx + bw + 4) + " " + (y0 - 3) + " " + (bx + bw + 3) + " " + (y0 + 4) + " C" + (bx + bw) + " " + (y0 + 11) + " " + (bx + 1) + " " + (y0 + 9) + " " + (bx - bw + 3) + " " + y0 + "Z", lin(c, bx - 4, 0, bx + 11, 0, [[0, C[1]], [.5, C[0]], [1, C[2]]]), out, .8); shape(c, "M" + (bx - 1) + " " + (y0 + 1) + " C" + (bx + 3) + " " + (y0 - 1) + " " + (bx + 7) + " " + (y0 + 1) + " " + (bx + 7) + " " + (y0 + 5), null, C[2], .6); } shape(c, "M22.4 67 C19 74 21 80 25 85 C30 80 31 74 28.6 67Z", C[1], out, .8); shape(c, "M25.4 67 c-8 -6 -10 3 0 1 c10 2 8 -7 0 -1Z", "#ff8fb0"); }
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
    c.save(); c.translate(0, a[0] === "halo" ? 2 : 3);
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
    c.restore();
  }
  function hold(c, b, h, t) {
    var f = CLOTH[b[1]] || "#f5c518", x = h[0], y = h[1], K = b[0];
    if (K === "light") { limb(c, [x, y + 6, x - 4, y - 14], 4, "#ffffff"); c.globalAlpha = .4 + Math.sin(t * 5) * .15; circ(c, x - 6, y - 26, 17, f); c.globalAlpha = 1; star(c, x - 6, y - 25, 12, f, LINE); }
    if (K === "bouquet") { poly(c, [x - 13, y - 16, x + 13, y - 16, x + 3, y + 12, x - 3, y + 12], "#fff8ec", LINE); [[-9, -19], [0, -25], [9, -19], [-4, -15], [5, -14]].forEach(function (q, i) { circ(c, x + q[0], y + q[1], 6, i % 2 ? blend(f, "#ffffff", .5) : f, LINE); circ(c, x + q[0], y + q[1], 1.8, "#f5c518"); }); }
    if (K === "balloon") { shape(c, "M" + x + " " + y + " Q" + (x - 6) + " " + (y - 50) + " " + (x - 10 + Math.sin(t) * 3) + " " + (y - 88), null, "#6d6a7c", 1.4); c.save(); c.translate(x - 10 + Math.sin(t) * 3, y - 104); shape(c, "M0 18 l-17 -18 a10 10 0 0 1 17 -11 a10 10 0 0 1 17 11Z", f); shape(c, "M-9 -4 q1 -5 5 -5", null, "#ffffff", 2.4); c.restore(); }
    if (K === "bear") { c.save(); c.translate(x, y + 2); circ(c, -8, -21, 5, f, LINE); circ(c, 8, -21, 5, f, LINE); circ(c, 0, 4, 11, f, LINE, 12); circ(c, 0, -13, 11, f, LINE, 10); circ(c, -4, -14, 1.4, LINE); circ(c, 4, -14, 1.4, LINE); circ(c, 0, -9.6, 3.6, "#fff8ec", null, 2.6); circ(c, 0, -10.6, 1.4, LINE); c.restore(); }
  }

  function skirt(c, f, hip, hw, sw, t) {
    var K = f.cut || "pleat", len = K === "long" ? 66 : 27, wide = K === "long" ? 24 : K === "tutu" ? 31 : K === "aline" ? 20 : 23, y0 = hip - 13, y1 = hip + len - 5, i, d, n, p, bh = dark(f.botB || "#9d97a6");
    if (K === "tutu") { for (i = 2; i >= 0; i--) { var R = wide - i * 3.4, y = y1 - i * 7 + 3; d = "M" + (-hw + 1) + " " + y0 + " L" + (hw - 1) + " " + y0 + " Q" + (R - 3) + " " + (y - 12) + " " + (R + sw) + " " + y; for (n = 0; n < 8; n++) d += " q" + -R / 8 + " 5.4 " + -R / 4 + " 0"; p = shape(c, d + " Q" + (-R + 3) + " " + (y - 12) + " " + (-hw + 1) + " " + y0 + "Z", f.bot); c.save(); c.clip(p); for (n = -4; n <= 4; n++) shape(c, "M" + n * 2.6 + " " + y0 + " L" + n * R / 4 + " " + (y + 6), null, "rgba(70,24,70,.16)", 1.6); shape(c, "M" + -R + " " + (y - 3) + " H" + R, null, "rgba(255,255,255,.4)", 1.4); c.restore(); } return; }
    d = "M" + (-hw + 1.4) + " " + y0 + " L" + (hw - 1.4) + " " + y0 + " C" + (hw + 3) + " " + (y0 + 10) + " " + (wide - 2 + sw * .5) + " " + (y1 - 14) + " " + (wide + sw) + " " + y1;
    n = K === "aline" ? 0 : K === "long" ? 5 : 7; if (n) for (i = 0; i < n; i++) d += " q" + (-wide / n) + " 3.4 " + (-wide * 2 / n) + " 0"; else d += " Q" + sw + " " + (y1 + 5) + " " + (-wide + sw) + " " + y1;
    d += " C" + (-wide + 2 + sw * .5) + " " + (y1 - 14) + " " + (-hw - 3) + " " + (y0 + 10) + " " + (-hw + 1.4) + " " + y0 + "Z"; p = shape(c, d, f.bot);
    c.save(); c.clip(p);
    if (n) for (i = 0; i <= n; i++) { var k0 = -1 + i * 2 / n; shape(c, "M" + k0 * (hw - 2) + " " + y0 + " L" + (k0 * wide + sw) + " " + (y1 + 4) + " L" + ((k0 + .8 / n) * wide + sw) + " " + (y1 + 5) + "Z", "rgba(60,22,62,.2)", 0); shape(c, "M" + k0 * (hw - 2) + " " + y0 + " L" + (k0 * wide + sw) + " " + (y1 + 4), null, "rgba(60,22,62,.38)", .7); }
    else { shape(c, "M0 " + y0 + " V" + (y1 + 6), null, bh, .9); [4, 13, 22].forEach(function (y) { circ(c, 2.6, y0 + y, 1.3, "#ffd970", LINE); }); shape(c, "M-9 " + (hip - 2) + " h5 M6 " + (hip - 2) + " h5", null, bh, .9); }
    c.fillStyle = lin(c, -wide, 0, wide, 0, [[0, "rgba(255,255,255,.2)"], [.4, "rgba(255,255,255,0)"], [.62, "rgba(60,22,62,0)"], [1, "rgba(60,22,62,.3)"]]); c.fillRect(-40, y0, 80, len + 20);
    if (f.check && !K) for (i = 0; i < 3; i++) shape(c, "M-30 " + (hip - 3 + i * 9) + " H30", null, "rgba(255,220,120,.5)", .9);
    if (f.trim) shape(c, "M" + (-wide + sw - 2) + " " + (y1 - 3) + " Q0 " + (y1 + 3) + " " + (wide + sw + 2) + " " + (y1 - 3), null, f.trim, 2.4);
    c.restore(); shape(c, "M" + (-hw + 1.4) + " " + (y0 + 1.4) + " H" + (hw - 1.4), null, bh, 1.6);
  }

  var ALIAS = { half: "long", hime: "long", lob: "long", perm: "bob", pixie: "bob", side: "braid", space: "bun", low: "twin", curl2: "pony", full: "dandy", see: "comma" }; // 일러스트에만 있는 머리
  function chr(c, o) {
    if (ALIAS[o.hair]) o.hair = ALIAS[o.hair];
    var t = o.t || 0, g = !!o.girl, s = o.scale || 1, w = o.outfit !== "pajama" && o.wear || null, f = w ? build(c, w, g) : OUT[o.outfit] || OUT.uniform;
    SKIN = SKINS[o.skin || 0]; var hd = w || {}; o.hl = o.hl === "none" ? null : o.hl;
    o.hc = HAIRC[o.color] || HAIRC.black;
    var p = POSE[o.pose] || POSE.stand; if (o.pose2) p = mix(p, POSE[o.pose2], o.k || 0);
    var br = o.still ? 0 : Math.sin(t * 2.2) * .8, sw = o.still ? 0 : Math.sin(t * 1.7) * 1.6 + (o.sway || 0);
    var tall = o.tall === undefined ? 1 : o.tall, legL = 57 * tall, HS = .77, tilt = o.tilt || (o.still ? 0 : { stand: 1.6, shy: 4, hips: -3, wave: 4, think: 5, sad: 3 }[o.pose || "stand"] || 0);
    c.save(); c.translate(o.x, o.y); c.scale(s * (o.flip ? -1 : 1), s);
    if (!o.noShadow) soft(c, 0, 1.6, 30, 5.6, "#2a1226", .5);
    c.translate(0, p[9]); c.rotate(p[8] * Math.PI / 180);
    var hip = -legL * 2 - 6, sh = hip - 55, hy = sh - 26.4 + br * .5, sx = g ? 14.6 : 18, HK = g ? 1 : 1.12;
    if (hd.back && hd.back[0] !== "none") back(c, hd.back, sh, t);
    if (hd.bag && hd.bag[0] === "guitar") guitar(c, hd.bag, sh);
    if (hd.bag && hd.bag[0] === "backpack") { var bp = CLOTH[hd.bag[1]] || "#e85d5a"; [-1, 1].forEach(function (q) { shape(c, "M" + q * 12 + " " + (sh + 2) + " H" + q * 24 + " Q" + q * 29 + " " + (sh + 24) + " " + q * 25 + " " + (sh + 46) + " H" + q * 10 + "Z", bp); }); }
    function head(fn) { c.save(); c.translate(0, hy); c.rotate(tilt * Math.PI / 180); c.scale(HS, HS); fn(); c.restore(); }
    head(function () { hairBack(c, o, sw); });
    // 다리
    var pants = f.pants || !g, S1 = SKIN[1];
    function skinTube(P) { tube(c, P, SKIN[0], blend(S1, "#6b2f3a", .4)); c.save(); var a = []; for (var i = 0; i < P.length; i += 3) a.push(P[i] + P[i + 2] * .3, P[i + 1] + (i ? 0 : 2)); c.restore(); }
    [[-1, p[4], p[5]], [1, p[6], p[7]]].forEach(function (q) {
      var hx = q[0] * (g ? 6.7 : 7.4), k0 = pt(hx, hip + 2, q[1], legL), a = pt(k0[0], k0[1], q[2], legL - 4), fy = a[1] + 5, m = [k0[0] + (a[0] - k0[0]) * .32, k0[1] + (a[1] - k0[1]) * .32], th = g ? 12.4 : 13.6, kn = g ? 8.6 : 10.4, cf = g ? 9.2 : 11, an = g ? 5.8 : 7.6;
      function on(z) { return [k0[0] + (a[0] - k0[0]) * z, k0[1] + (a[1] - k0[1]) * z]; }
      if (!pants || f.cut === "shorts") {
        skinTube([hx, hip + 2, th, k0[0], k0[1], kn, m[0], m[1], cf, a[0], a[1], an]);
        shape(c, "M" + (k0[0] - 2.4) + " " + (k0[1] + 1) + " q2.4 1.8 4.8 0", null, S1, .8);
        if (f.boots && f.foot !== "boots") { var b1 = on(.2); tube(c, [b1[0], b1[1], cf + 2, m[0], m[1] + 4, cf + 2, a[0], a[1], an + 3.4], f.boots, 0, 1); }
        else if (f.sock) { var s1 = on(.62); tube(c, [s1[0], s1[1], cf - .2, a[0], a[1], an + 1], f.sock, 0, 1); shape(c, "M" + (s1[0] - cf / 2) + " " + (s1[1] - 1.6) + " h" + cf, null, blend(f.sock, "#8a6a8a", .3), .8); }
        if (f.cut === "shorts") { var z = pt(hx, hip + 2, q[1], legL * .44); tube(c, [hx, hip + 2, th + 4, z[0] + q[0], z[1], th + 5.4], f.bot, 0, 2); shape(c, "M" + (z[0] + q[0] - 8.4) + " " + (z[1] - 2) + " h16.8", null, f.botS, 1); }
      } else {
        var wd = { slim: [2.4, 2.8, 4], jeans: [3, 3.4, 4.6], wide: [5, 9, 12.4], jogger: [5, 6.4, 5], cargo: [5.4, 7.6, 8.6] }[f.cut] || [3, 4, 5.4], end = f.cut === "jogger" ? 7 : f.cut === "wide" ? -2 : 2;
        tube(c, [hx, hip + 2, th + wd[0], k0[0], k0[1], kn + wd[1], a[0], a[1] - end + 1, an + wd[2]], f.bot, 0, 2); shape(c, "M" + (a[0] - (an + wd[2]) / 2) + " " + (a[1] - end + 1) + " q" + (an + wd[2]) / 2 + " 2 " + (an + wd[2]) + " 0", null, tint(f.botB || f.bot), .9);
        
        shape(c, "M" + (k0[0] - 5) + " " + (k0[1] - 3) + " q4 3 8 1.4 M" + (k0[0] - 4) + " " + (k0[1] + 2) + " q3 2 6 .6 M" + (a[0] - 4) + " " + (a[1] - end - 6) + " q4 2.4 7 .6", null, f.botS, .8);
        if (f.cut === "jogger") tube(c, [a[0], a[1] - 9, an + 4, a[0], a[1] - 2, an + 2.6], f.botS, 0, 3);
        if (f.cut === "cargo") { rect(c, k0[0] + q[0] * 4 - 4.6, k0[1] - 16, 9.2, 11, f.bot, LINE); shape(c, "M" + (k0[0] + q[0] * 4 - 4.6) + " " + (k0[1] - 12.4) + " h9.2", null, f.botS, .9); }
        if (f.cut === "jeans") { c.globalAlpha = .5; limb(c, [hx - 2, hip + 16, k0[0] - 1.6, k0[1] - 6], 2.6, "#dcebff", 0); c.globalAlpha = 1; shape(c, "M" + (a[0] - 5.4) + " " + (a[1] - end) + " h10.8", null, "#dcebff", 1.8); }
      }
      // 신발
      var X = a[0] + q[0] * .8, fw = g ? 6.6 : 7.6, sf = f.foot, white = lum(f.shoe) > .6;
      if (sf === "high" || sf === "boots") tube(c, [a[0], a[1] - (sf === "boots" ? 11 : 6), an + 3, X, a[1] + 1, an + 4], f.shoe, 0, 1);
      if (sf === "stageboots") { var b2 = on(.34); tube(c, [b2[0], b2[1], cf + 3, a[0], a[1], an + 4.6], f.shoe, 0, 1); [.5, .7].forEach(function (z) { var y = on(z); shape(c, "M" + (y[0] - 5.4) + " " + y[1] + " h10.8", null, "#ffd970", 1.4); }); }
      shape(c, "M" + (X - fw) + " " + (fy + 1.6) + " C" + (X - fw - .6) + " " + (fy - 4) + " " + (X - 4) + " " + (fy - 8.4) + " " + X + " " + (fy - 8.4) + " C" + (X + 4) + " " + (fy - 8.4) + " " + (X + fw + .6) + " " + (fy - 4) + " " + (X + fw) + " " + (fy + 1.6) + "Z", f.shoe);
      if (sf === "sneakers" || sf === "high" || !sf && white) { shape(c, "M" + (X - 2.2) + " " + (fy - 5.8) + " h4.4 M" + (X - 2.6) + " " + (fy - 3.6) + " h5.2", null, white ? "#e87a86" : "#ffffff", .9); shape(c, "M" + (X - fw + 1) + " " + (fy - .6) + " Q" + X + " " + (fy - 3.4) + " " + (X + fw - 1) + " " + (fy - .6), null, white ? "#c9b8cc" : "rgba(255,255,255,.6)", .8); }
      if (sf === "loafers") { shape(c, "M" + (X - 4) + " " + (fy - 3.4) + " Q" + X + " " + (fy - 5) + " " + (X + 4) + " " + (fy - 3.4), null, dark(f.shoe), 1.4); circ(c, X, fy - 4.2, .9, "#ffd970"); }
      shape(c, "M" + (X - 3.4) + " " + (fy - 1.4) + " q2 -2 4 -1.6", null, "rgba(255,255,255,.65)", 1);
      shape(c, "M" + (X - fw) + " " + (fy + 1.6) + " H" + (X + fw), null, white ? "#e8dfe8" : sf === "sneakers" || sf === "high" ? "#ffffff" : dark(f.shoe), sf === "stageboots" ? 4 : 2.4);
    });
    // 팔
    var loose = /hoodie|knit|cardigan|track|coat|denim|leather|pajama|jacket/.test(f.kind) ? 1.6 : /ruffle|sailor|shirt/.test(f.kind) ? 1 : 0;
    function arm(side, a1, a2) {
      var X = side * (sx - 1.4), Y = sh + 6.4 + br * .4, e = pt(X, Y, a1, 27), h = pt(e[0], e[1], a2, 24.4), hr = a2 * Math.PI / 180;
      c.save(); c.translate(h[0], h[1]); c.rotate(hr); shape(c, "M-2.6 -4 C-3.6 0 -3.6 4 -2.4 6.6 C-1.4 8.4 1.6 8.4 2.6 6.4 C3.6 4 3.4 0 2.4 -4Z", SKIN[0], blend(S1, "#6b2f3a", .4), .8); shape(c, "M" + -side * 2.4 + " -1 q" + -side * 2.6 + " 2.4 " + -side * 1.2 + " 5", SKIN[0], blend(S1, "#6b2f3a", .4), .8); shape(c, "M-.6 4.4 v2.6 M1 4.2 v2.4", null, S1, .6); c.restore();
      if (f.sleeve === 2) {
        var c2 = pt(e[0], e[1], a2, 19.6), wr = 5.8 * HK + loose * .9, cuff = f.kind === "ruffle" ? 3.4 : 0;
        skinTube([c2[0], c2[1], 4.8 * HK, h[0], h[1] - .4, 4.4 * HK]);
        tube(c, [X, Y, 7.8 * HK + loose, e[0], e[1], 6.6 * HK + loose, c2[0], c2[1], wr + cuff], f.top, 0, 2);
        
        shape(c, "M" + (e[0] - 2.6) + " " + (e[1] - 1.6) + " q2.4 1.8 5 .4 M" + (e[0] - 2) + " " + (e[1] + 1.6) + " q2 1 3.8 0", null, f.sh, .8);
        var c1 = pt(e[0], e[1], a2, 17); tube(c, [c1[0], c1[1], wr + cuff - .2, c2[0], c2[1], wr + cuff - .2], f.trim || (/knit|hoodie|cardigan|track/.test(f.kind) ? f.sh : typeof f.top === "string" ? f.top : f.base), 0, 3);
        c.save(); c.translate(c1[0], c1[1]); c.rotate(hr); shape(c, "M" + -(wr + cuff) / 2 + " 0 h" + (wr + cuff), null, tint(f.base || f.top), .7); c.restore();
      } else {
        skinTube([X, Y, 6.8 * HK, e[0], e[1], 5.4 * HK, h[0], h[1] - .4, 4.4 * HK]);
        var u = pt(X, Y, a1, 14); tube(c, [X, Y, 8.6 * HK, u[0], u[1], 10 * HK], f.top, 0, 2); c.save(); c.translate(u[0], u[1]); c.rotate(a1 * Math.PI / 180); shape(c, "M" + -4.8 * HK + " -1.6 h" + 9.6 * HK, null, f.sh, .9); c.restore();
      }
      return pt(h[0], h[1], a2, 3);
    }
    var front = o.front || 0, hl, hr, K = f.kind, box = /hoodie|knit|coat|track|tee|pajama|cardigan|denim|leather/.test(K);
    hl = arm(-1, p[0], p[1]);
    if (!front) hr = arm(1, p[2], p[3]);
    // 목
    var nw = g ? 7.2 : 9.4; tube(c, [0, sh - 9, nw, 0, sh + 5, nw + 1.4], SKIN[0], blend(S1, "#6b2f3a", .4)); c.save(); c.globalAlpha = .75; shape(c, "M" + -nw / 2 + " " + (sh - 9) + " h" + nw + " v5 Q0 " + (sh + 1) + " " + -nw / 2 + " " + (sh - 6) + "Z", S1, 0); c.restore();
    // 몸통
    var hw = g ? 13.6 : 15.4, ww = g ? box ? 13 : 11.4 : box ? 15.4 : 14.6, sY = sh - 1 + br * .4;
    var body = "M" + (-sx - 2.4) + " " + (sh + 6) + " C" + (-sx - .6) + " " + (sY + 1.6) + " " + (-sx * .62) + " " + sY + " " + (-nw * .72) + " " + (sh - 2.6) + " Q0 " + (sh + 3) + " " + nw * .72 + " " + (sh - 2.6) + " C" + sx * .62 + " " + sY + " " + (sx + .6) + " " + (sY + 1.6) + " " + (sx + 2.4) + " " + (sh + 6) + " C" + (sx + .4) + " " + (sh + 20) + " " + (ww + .6) + " " + (sh + 27) + " " + ww + " " + (sh + 36) + " C" + ww + " " + (sh + 44) + " " + (hw - .4) + " " + (hip - 4) + " " + hw + " " + (hip + 5) + " Q0 " + (hip + 9) + " " + -hw + " " + (hip + 5) + " C" + (-hw + .4) + " " + (hip - 4) + " " + -ww + " " + (sh + 44) + " " + -ww + " " + (sh + 38) + " C" + (-ww - .6) + " " + (sh + 28) + " " + (-sx - .4) + " " + (sh + 20) + " " + (-sx - 2.4) + " " + (sh + 6) + "Z";
    var long = K === "coat" ? 34 : K === "cardigan" ? 9 : K === "hoodie" || K === "pajama" ? 5 : 0;
    var tuck = !pants && !long && !/hoodie|coat|cardigan|knit|track|denim|leather|jacket|blazer/.test(K);
    if (!pants && !tuck && (f.cut || K !== "coat")) skirt(c, f, hip, hw, sw, t);
    var bp2 = shape(c, body, f.top, 0);
    if (long) { var hem = K === "coat" && !pants ? 11 : 3, lp = "M" + -hw + " " + (hip - 6) + " L" + hw + " " + (hip - 6) + " C" + (hw + 1) + " " + (hip + 4) + " " + (hw + hem) + " " + (hip + long * .6) + " " + (hw + hem + sw * .5) + " " + (hip + long) + " Q0 " + (hip + long + 4) + " " + (-hw - hem + sw * .5) + " " + (hip + long) + " C" + (-hw - hem) + " " + (hip + long * .6) + " " + (-hw - 1) + " " + (hip + 4) + " " + -hw + " " + (hip - 6) + "Z"; var lq = shape(c, lp, f.top); shape(c, "M" + (-hw + 1) + " " + (hip - 6) + " h" + (hw * 2 - 2), null, typeof f.top === "string" ? f.top : f.base, 3); c.save(); c.clip(lq); shape(c, "M0 " + (hip - 8) + " L" + sw * .4 + " " + (hip + long + 6), null, tint(f.base || "#888888"), .9); c.fillStyle = lin(c, -hw - hem, 0, hw + hem, 0, [[0, "rgba(255,255,255,.12)"], [.6, "rgba(60,22,62,0)"], [1, "rgba(60,22,62,.3)"]]); c.fillRect(-40, hip - 6, 80, long + 12); c.restore(); }
    c.save(); c.clip(bp2);
    if (w && kinds(c, f, sh, hip, t)) { }
    else if (K === "blazer" || K === "jacket" || K === "coat") {
      shape(c, "M-7 " + (sh - 3) + " L0 " + (sh + 24) + " L7 " + (sh - 3) + "Z", f.inn, "#c9b8cc", .8); shape(c, "M-6.4 " + (sh - 3) + " L-1.4 " + (sh + 5) + " L-6.6 " + (sh + 8) + "Z M6.4 " + (sh - 3) + " L1.4 " + (sh + 5) + " L6.6 " + (sh + 8) + "Z", "#ffffff", "#c9b8cc", .8);
      if (f.tie) shape(c, "M-2.2 " + (sh + 4) + " L2.2 " + (sh + 4) + " L1.4 " + (sh + 7) + " L2.8 " + (sh + 17) + " L0 " + (sh + 21) + " L-2.8 " + (sh + 17) + " L-1.4 " + (sh + 7) + "Z", f.tie);
      [-1, 1].forEach(function (q) { shape(c, "M" + q * 6 + " " + (sh - 3) + " L" + q * 12 + " " + (sh + 6) + " L" + q * 8.4 + " " + (sh + 10) + " L" + q * 11 + " " + (sh + 13) + " L0 " + (sh + 27) + " C" + q * 3 + " " + (sh + 14) + " " + q * 6 + " " + (sh + 6) + " " + q * 6 + " " + (sh - 3) + "Z", blend(f.base || f.top, f.sh, .22), LINE); });
      shape(c, "M0 " + (sh + 27) + " V" + (hip + 40), null, tint(f.base || f.top), .9); circ(c, 3, sh + 33, 1.3, "#ffd970", LINE); circ(c, 3, sh + 42, 1.3, "#ffd970", LINE); shape(c, "M6 " + (hip - 8) + " h7 M-13 " + (hip - 8) + " h7", null, f.sh, 1.4);
    } else if (K === "hoodie") {
      shape(c, "M-11 " + (sh - 4) + " C-13 " + (sh + 8) + " -5 " + (sh + 14) + " 0 " + (sh + 14) + " C5 " + (sh + 14) + " 13 " + (sh + 8) + " 11 " + (sh - 4) + " C7 " + (sh + 5) + " 4 " + (sh + 7) + " 0 " + (sh + 7) + " C-4 " + (sh + 7) + " -7 " + (sh + 5) + " -11 " + (sh - 4) + "Z", blend(f.base || f.top, f.sh, .4), LINE); shape(c, "M-3.4 " + (sh + 11) + " C-4 " + (sh + 17) + " -3 " + (sh + 20) + " -3.8 " + (sh + 25) + " M3.4 " + (sh + 11) + " C3.8 " + (sh + 16) + " 3 " + (sh + 19) + " 3.6 " + (sh + 23), null, "#ffffff", 1.2);
      shape(c, "M-10 " + (hip) + " L-7 " + (hip - 14) + " L7 " + (hip - 14) + " L10 " + (hip) + "Z", blend(f.base || f.top, f.sh, .18), LINE);
    } else if (K === "knit" || K === "pajama") {
      shape(c, "M-8 " + (sh - 3) + " Q0 " + (sh + 9) + " 8 " + (sh - 3) + "Z", K === "knit" ? "#ffffff" : SKIN[0], LINE);
      for (var q = 0; q < 5; q++) shape(c, "M-22 " + (sh + 14 + q * 10) + " Q0 " + (sh + 17 + q * 10) + " 22 " + (sh + 14 + q * 10), null, K === "knit" ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.8)", 1.4);
    } else if (K === "stage") {
      shape(c, "M-7 " + (sh - 3) + " L0 " + (sh + 17) + " L7 " + (sh - 3) + "Z", f.inn, LINE);
      shape(c, "M-8 " + (sh - 3) + " L0 " + (sh + 18) + " L8 " + (sh - 3) + " M0 " + (sh + 18) + " V" + (hip + 6) + " M-15 " + (sh + 9) + " C-10 " + (sh + 22) + " -8 " + (sh + 34) + " -9 " + (hip) + " M15 " + (sh + 9) + " C10 " + (sh + 22) + " 8 " + (sh + 34) + " 9 " + (hip), null, f.trim, 1.5);
      for (var z = 0; z < 7; z++) spark(c, [-11, 10, -5, 12, -12, 5, -4][z], sh + [15, 20, 32, 38, 44, 48, 24][z], 2.4 + ((t * 3 + z) % 2 > 1 ? 1.4 : 0), f.gem);
      rect(c, -20, hip - 12, 40, 3.4, f.trim); circ(c, 0, hip - 10.4, 2.6, f.gem, LINE);
    }
    // 빛과 주름
    c.fillStyle = lin(c, -sx, 0, sx + 3, 0, [[0, "rgba(255,255,255,.18)"], [.34, "rgba(255,255,255,0)"], [.6, "rgba(60,22,62,0)"], [1, "rgba(60,22,62,.32)"]]); c.fillRect(-30, sh - 6, 60, 80);
    shape(c, "M" + -ww + " " + (sh + 34) + " q5 3 9 1 M" + (ww + .4) + " " + (sh + 30) + " q-5 5 -9 5 M" + (ww + .4) + " " + (sh + 38) + " q-5 3 -8 2 M" + (-sx + 1) + " " + (sh + 14) + " q2 4 5 5", null, "rgba(60,22,62,.26)", 1);
    soft(c, 0, sh - 1, 12, 6, "#5a2048", .3); c.restore();
    [-1, 1].forEach(function (q) { shape(c, "M" + q * (sx + .2) + " " + (sh + 19) + " C" + q * (ww + .6) + " " + (sh + 27) + " " + q * ww + " " + (sh + 31) + " " + q * ww + " " + (sh + 36) + " C" + q * ww + " " + (sh + 44) + " " + q * (hw - .4) + " " + (hip - 4) + " " + q * hw + " " + (hip + 5) + (long ? "" : " Q" + q * hw * .5 + " " + (hip + 7) + " 0 " + (hip + 7)), null, tint(f.base || f.top), .85); shape(c, "M" + q * nw * .72 + " " + (sh - 2.6) + " C" + q * sx * .62 + " " + sY + " " + q * (sx - 1) + " " + (sY + 1) + " " + q * (sx + 1.4) + " " + (sh + 3.6), null, tint(f.base || f.top), .85); });
    if (tuck) skirt(c, f, hip, hw, sw, t);
    if (f.scarf) neck(c, ["scarf", "red"], sh);
    if (hd.bag && hd.bag[0] === "backpack") [-1, 1].forEach(function (q) { var bc = CLOTH[hd.bag[1]] || "#e85d5a", bq = "M" + q * (sx - 5) + " " + (sh + 1) + " Q" + q * (sx - 6) + " " + (sh + 18) + " " + q * (sx - 1) + " " + (sh + 34); shape(c, bq, null, tint(bc), 5); shape(c, bq, null, bc, 3.4); });
    if (hd.neck && hd.neck[0] !== "none") neck(c, hd.neck, sh);
    if (hd.bag && hd.bag[0] === "cross") { var cb = CLOTH[hd.bag[1]] || "#84552f"; shape(c, "M" + (sx - 3) + " " + sh + " L" + (-hw - 3) + " " + (hip - 2), null, tint(cb), 3.4); shape(c, "M" + (sx - 3) + " " + sh + " L" + (-hw - 3) + " " + (hip - 2), null, cb, 2); shape(c, "M" + (-hw - 13) + " " + (hip - 6) + " h18 v11 q0 4 -4 4 h-10 q-4 0 -4 -4Z", cb); shape(c, "M" + (-hw - 13) + " " + (hip - 6) + " h18 v5 q-9 4 -18 0Z", blend(cb, "#ffffff", .14)); circ(c, -hw - 4, hip, 1.5, "#ffd970", LINE); }
    // 머리
    head(function () {
      if (!g || o.hair === "pony" || o.hair === "bun" || o.hair === "tied") [-1, 1].forEach(function (q) { shape(c, "M" + q * 21 + " 1 C" + q * 27.4 + " -3 " + q * 26.6 + " 11 " + q * 20 + " 11.6Z", SKIN[0], blend(S1, "#6b2f3a", .45), .9); shape(c, "M" + q * 22 + " 3.6 q" + q * 2.4 + " .6 " + q * .8 + " 4.4", null, S1, .8); if (o.hair === "tied" || o.hair === "bun") circ(c, q * 22, 12.4, 1.1, "#ffe08a", LINE); });
      face(c, o, t); hairFront(c, o); if (hd.eyes && hd.eyes[0] !== "none") glasses(c, hd.eyes); if (hd.head && hd.head[0] !== "none") hat(c, hd.head, g, t);
      if (o.phones) hat(c, ["phones", "red"], g, t);
    });
    if (o.towel) neck(c, ["towel", "white"], sh);
    if (front) hr = arm(1, p[2], p[3]);
    if (!o.mic && hd.bag && /light|bouquet|balloon|bear/.test(hd.bag[0])) hold(c, hd.bag, hl, t);
    if (o.mic) { var mx = hr[0], my = hr[1]; tube(c, [mx + 1, my + 6, 3, mx - 3.4, my - 9, 4.2], "#4a4458"); circ(c, mx - 4.4, my - 11.6, 4.2, "#d9d4e2", LINE); shape(c, "M" + (mx - 7.6) + " " + (my - 13) + " q3 -2 6 0 M" + (mx - 8) + " " + (my - 10.6) + " h7", null, "#8d869c", .6); shape(c, "M" + (mx - 7) + " " + (my - 7.4) + " h5.6", null, "#ffd970", 1.4); shape(c, "M" + (mx - 3.4) + " " + (my - 1.6) + " q3.6 -1.6 6 .4 M" + (mx - 3) + " " + (my + 1) + " q3.4 -1.4 5.8 .4", SKIN[0], blend(S1, "#6b2f3a", .4), 1); }
    c.restore();
  }

  A.HAIRC = HAIRC; A.SKINS = SKINS; A.CLOTH = CLOTH; A.OUT = OUT; A.char = chr;
  A.parts = { shape: shape, soft: soft, back: back, guitar: guitar, neck: neck, glasses: glasses, hat: hat, hold: hold }; // 일러스트 연습생(trainee-pic.js)이 소품만 빌려 씀
})();
