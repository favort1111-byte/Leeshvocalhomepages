// 아이돌 연습생 키우기 — 그림 도구 (배경과 연습생이 같이 씀). 그림 파일 없이 캔버스에 그림
// 좌표는 480×300 이고 화면에는 RS 배로 또렷하게 그림. 연습생은 trainee-char.js
(function () {
  "use strict";
  var W = 480, H = 300;
  var LINE = "#4d3044";

  /* ---------- 그리기 도구 ---------- */
  function shape(c, d, fill, line, w) {
    var p = typeof d === "string" ? new Path2D(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line !== 0) { c.strokeStyle = line || LINE; c.lineWidth = w || 1.2; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(p); }
    return p;
  }
  function rect(c, x, y, w, h, f, line, lw) { c.fillStyle = f; c.fillRect(x, y, w, h); if (line) { c.strokeStyle = line; c.lineWidth = lw || 1.2; c.strokeRect(x, y, w, h); } }
  function circ(c, x, y, r, f, line, ry) { c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 1.2; c.stroke(); } }
  function grad(c, y0, y1, a, b, x, w) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x || 0, y0, w || W, y1 - y0); }
  function poly(c, pts, f, line, lw) { c.beginPath(); for (var i = 0; i < pts.length; i += 2) c[i ? "lineTo" : "moveTo"](pts[i], pts[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw || 1.2; c.lineJoin = "round"; c.stroke(); } }
  function limb(c, pts, w, color, lw) {
    c.lineJoin = "round"; c.lineCap = "round";
    function go() { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
    if (lw !== 0) { c.strokeStyle = LINE; c.lineWidth = w + (lw || 2.6); go(); }
    c.strokeStyle = color; c.lineWidth = w; go();
  }
  function star(c, x, y, r, f, line) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(c, p, f, line, 1.2); }
  function spark(c, x, y, r, f) { poly(c, [x, y - r, x + r * .22, y - r * .22, x + r, y, x + r * .22, y + r * .22, x, y + r, x - r * .22, y + r * .22, x - r, y, x - r * .22, y - r * .22], f); }
  function note(c, x, y, s, f) { circ(c, x, y, 3.4 * s, f, null, 2.6 * s); rect(c, x + 2 * s, y - 13 * s, 1.6 * s, 13 * s, f); poly(c, [x + 3 * s, y - 13 * s, x + 9 * s, y - 9 * s, x + 9 * s, y - 5 * s, x + 3 * s, y - 9 * s], f); }

  window.TraineeArt = { W: W, H: H, RS: 2.5,
    k: { shape: shape, rect: rect, circ: circ, grad: grad, poly: poly, limb: limb, star: star, spark: spark, note: note, LINE: LINE } };
})();
