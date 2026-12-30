// 아이돌 연습생 키우기 — 규칙과 계산 (화면 없음). 결말 없이 계속 이어지는 게임 (원장님 2026-12-24).
(function (root) {
  "use strict";
  var D = root.TraineeData, C = {};
  var rnd = function () { return C.random ? C.random() : Math.random(); };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  C.clamp = clamp; C.pick = pick;
  C.KEYS = D.STATS.map(function (s) { return s[0]; });
  C.NAME = {}; D.STATS.forEach(function (s) { C.NAME[s[0]] = s[1]; });

  C.trainee = function (o) {
    var st = {}; C.KEYS.forEach(function (k) { st[k] = 12 + Math.floor(rnd() * 8); });
    var tal = D.TALENT.filter(function (t) { return t[0] === o.talent; })[0] || D.TALENT[0];
    tal[3].forEach(function (k) { st[k] += 14; });
    return { name: o.name, girl: !!o.girl, hair: o.hair, color: o.color, eye: D.EYE[0][0], skin: 0, make: "none", hl: "none", talent: tal[0], wear: C.fullWear(D.SET[o.set || "casual"](!!o.girl)), looks: [], birth: o.birth || 1 + Math.floor(rnd() * 12),
      st: st, stress: 10, throat: 90, bond: 20, fan: 0, rank: 0, comp: "", team: "", months: 0, done: {}, ev: {}, songs: [], song: 0, tried: -1, talked: -1, album: -9, hist: [], yr: C.yr(), lv: 1 };
  };
  /* ---------- 꾸미기 ---------- */
  C.fullWear = function (w) { var o = {}; D.SLOT.forEach(function (s) { o[s[0]] = w && w[s[0]] ? w[s[0]].slice() : ["none", "red"]; }); ["top", "bottom"].forEach(function (k) { if (!o[k][2]) o[k][2] = "plain"; }); return o; };
  C.item = function (slot, id) { return D.WEAR[slot].filter(function (x) { return x[0] === id; })[0]; };
  C.has = function (S, slot, id) { var x = C.item(slot, id); return !!x && ((x[2] === 0 && !x[6]) || !!S.own[slot + "." + id]); };
  C.can = function (S, slot, id) { var x = C.item(slot, id), r = Math.max.apply(null, S.cast.map(function (t) { return t.rank; })); return x[6] ? (S.rec.coord || 0) >= x[6] : r >= x[3]; };
  C.buy = function (S, slot, id) { var x = C.item(slot, id); if (C.has(S, slot, id)) return true; if (!C.can(S, slot, id) || S.coins < x[2]) return false; S.coins -= x[2]; S.own[slot + "." + id] = 1; C.count(S); return true; };
  C.count = function (S) { var n = 0; D.SLOT.forEach(function (s) { D.WEAR[s[0]].forEach(function (x) { if (x[0] !== "none" && C.has(S, s[0], x[0])) n++; }); }); S.rec.clothes = n; return n; };
  // 느낌 점수: 옷 하나마다 느낌 2점(둘이면 1.5점씩), 색 1점
  C.fits = function (x, girl) { return !x[5] || x[5] === (girl ? 1 : 2); };
  C.slots = function (w) { var f = w.fit && w.fit[0] !== "none"; return D.SLOT.filter(function (s) { return !(f && /^(top|bottom|shoes)$/.test(s[0])); }); };
  C.style = function (w, make) {
    var o = {}, k; for (k in D.STYLE) o[k] = 0;
    C.slots(w).forEach(function (s) { var v = w[s[0]], x = v && C.item(s[0], v[0]); if (!x || x[0] === "none") return; var t = x[4].split(" "), big = s[0] === "fit" ? 3.4 : s[0] === "top" || s[0] === "bottom" ? 1.4 : 1; t.forEach(function (q) { o[q] += (t.length > 1 ? 1.5 : 2) * big; }); if (D.TINT[v[1]]) o[D.TINT[v[1]]] += .8 * big; if (v[2] === "heart" || v[2] === "dot") o.cute += 1; if (v[2] === "check") o.classic += 1; if (v[2] === "star") o.glam += 1; if (v[2] === "stripe") o.pure += .8; });
    if (make === "smoky") o.chic += 1.5; if (make === "glitter") o.glam += 1.5; if (make === "peach") o.cute += 1; if (make === "rose") o.pure += 1; return o;
  };
  C.colors = function (w) { var c = {}; C.slots(w).forEach(function (s) { var v = w[s[0]]; if (v && v[0] !== "none") c[v[1]] = 1; }); var n = Object.keys(c).length; return n; };
  C.harmony = function (w) { var n = C.colors(w); return n <= 1 ? .6 : n <= 3 ? 1 : n === 4 ? .7 : .35; };
  C.match = function (w, make, want) { var s = C.style(w, make), a = 0, all = 0, k; for (k in s) all += s[k]; want.split(" ").forEach(function (q) { a += s[q]; }); var full = Math.min(1, a / 9), pure = all ? a / all : 0; return clamp(full * .6 + pure * .6, 0, 1); };
  C.wearPts = function (T, con) { return Math.round((C.match(T.wear, T.make, D.CONW[con]) * 6 + C.harmony(T.wear) * 2) * 10) / 10; };
  C.theme = function (S) { if (S.themeN !== S.n) { S.themeN = S.n; var i, p = S.theme; do i = Math.floor(rnd() * D.THEME.length); while (i === p || D.THEME[i][5] && D.THEME[i][5].indexOf(S.month) < 0); S.theme = i; } return D.THEME[S.theme]; };
  C.coord = function (S, T) {
    var h = C.theme(S), a = Math.round(C.match(T.wear, T.make, h[2]) * 60), b = Math.round(C.harmony(T.wear) * 15), c = T.wear[h[3]][0] !== "none" ? 10 : 0, d = C.slots(T.wear).some(function (s) { return T.wear[s[0]][0] !== "none" && T.wear[s[0]][1] === h[4]; }) ? 10 : 0, e = Math.round(rnd() * 5), tot = Math.min(100, a + b + c + d + e);
    var lv = Math.min(12, S.rec.coord || 0), rv = [0, 1, 2].map(function (i) { return Math.round(46 + i * 8 + lv * 1.4 + rnd() * 12); }), place = 1 + rv.filter(function (x) { return x > tot; }).length;
    var coin = Math.round([110, 70, 45, 30][place - 1] * (1 + .3 * T.rank)), fan = Math.round([40, 25, 14, 8][place - 1] * C.fanScale(T.rank));
    S.coins += coin; T.fan += fan; C.add(S, T, "style", [9, 7, 5, 4][place - 1]); S.coordN = S.n; if (place === 1) { C.rec(S, "coord"); T.yr.coord++; }
    return { rows: [["느낌", a, 60], ["색 조화", b, 15], ["꼭 있으면 좋은 것", c, 10], ["오늘의 색", d, 10], ["심사위원 마음", e, 5]], total: tot, place: place, rivals: rv.sort(function (x, y) { return y - x; }), coin: coin, fan: fan };
  };
  C.shuffle = function (S, T) {
    var w = C.fullWear(null); var pal = [pick(D.CLOTHC)[0], pick(D.CLOTHC)[0], pick(["white", "black", "beige"])], art = C.art && C.art(T);
    D.SLOT.forEach(function (s) { if (s[0] === "fit" && !art) return; var L = D.WEAR[s[0]].filter(function (x) { return C.has(S, s[0], x[0]) && C.fits(x, T.girl); }), must = s[0] === "fit" || s[0] === "top" || s[0] === "bottom" || s[0] === "shoes"; var x = !must && rnd() < .45 ? L[0] : pick(L); if (s[0] === "fit") x = pick(L.slice(1)); w[s[0]] = [x[0], pick(pal), rnd() < .3 ? pick(D.PAT)[0] : "plain"]; });
    return w;
  };
  // 예전 기록(옷 한 벌씩) 옮기기
  // 지금은 없는 옷이 저장돼 있으면 빼고 기본 옷으로
  C.real = function (w, girl) { var o = {}, base = D.SET.casual(girl), k; for (k in w || {}) if (D.WEAR[k] && w[k]) { if (C.item(k, w[k][0])) o[k] = w[k]; else if (base[k]) o[k] = base[k]; } return C.fullWear(o); };
  C.fix = function (S) {
    S.own = S.own || {}; S.album = S.album || []; S.boost = S.boost || 0; S.real = S.real || {}; S.cards = S.cards || {}; S.tour = S.tour || {}; if (S.tk === undefined) S.tk = D.START;
    if (!S.bal) { S.bal = 2; S.cast.forEach(function (T) { if (T.rank < 3) return; var o = T.rank < 9 ? [0, 0, 0, 380, 480, 590, 700, 820, 940][T.rank] : 940 + 110 * (T.rank - 8) + 7 * (T.rank - 8) * (T.rank - 8), f = T.rank < 9 ? [0, 0, 0, 1200, 5000, 20000, 80000, 300000, 1000000][T.rank] : 1000000 * Math.pow(1.32, T.rank - 8), R = D.rank(T.rank), k; for (k in T.st) T.st[k] *= R.cap / o; T.fan *= R.fan / f; }); }
    S.rec = S.rec || {}; S.gear = S.gear || {}; S.day = S.day || { d: "", k: 0, m: {}, got: {} }; S.day.m = S.day.m || {}; S.day.got = S.day.got || {}; S.cur = S.cast[S.cur] ? S.cur : 0; S.coins = +S.coins || 0; S.n = +S.n || 0; S.month = clamp(+S.month || 3, 1, 12); S.year = +S.year || 1; S.tk = +S.tk || 0;
    S.cast.forEach(function (T) {
      T.st = T.st || {}; C.KEYS.forEach(function (k) { if (!(T.st[k] >= 0)) T.st[k] = 12; }); ["stress", "throat", "bond", "fan", "rank", "months"].forEach(function (k) { if (!(T[k] >= 0)) T[k] = k === "throat" ? 90 : 0; }); T.done = T.done || {}; T.ev = T.ev || {}; T.songs = T.songs || []; T.hist = T.hist || [];
      if (!T.wear) { (T.owned || []).forEach(function (o) { var q = D.SET[o] && D.SET[o](T.girl), k; for (k in q || {}) if (C.item(k, q[k][0])[2]) S.own[k + "." + q[k][0]] = 1; }); T.wear = C.fullWear((D.SET[T.outfit] || D.SET.casual)(T.girl)); }
      T.wear = C.real(T.wear, T.girl); T.looks = T.looks || []; T.looks.forEach(function (l) { if (l && l.wear) l.wear = C.real(l.wear, T.girl); }); T.eye = T.eye || D.EYE[0][0]; T.skin = T.skin || 0; T.make = T.make || "none"; T.hl = T.hl || "none"; T.yr = T.yr || C.yr(); T.lv = T.lv || C.level(T); delete T.outfit; delete T.owned;
    });
    C.count(S); return S;
  };
  /* ---------- 하루 분량 · 레벨 · 올해의 모습 · 여행 ---------- */
  C.newDays = function (S, days) { if (S.tk < D.KEEP) S.tk = Math.min(D.KEEP, S.tk + D.DAY * Math.max(1, days)); };
  C.yr = function () { return { a: {}, one: 0, win: 0, coord: 0, tour: 0, real: 0, fail: 0 }; };
  C.lvAt = function (r) { return r < 9 ? D.LV[r] : 100 + 10 * (r - 8); };
  C.best = function (T) { return Math.max.apply(null, D.CON.map(function (c) { return C.ratio(T, c.w) * .65 + C.ratio(T, C.FOUR) * .35; })); };
  C.level = function (T) {
    var a = C.lvAt(T.rank), n = C.lvAt(T.rank + 1) - a, need = D.rank(T.rank).fan, lo = T.rank < 3 ? .1 : .27;
    var p = clamp((C.best(T) - lo) / (.72 - lo), 0, 1) * .6 + (need ? clamp(T.fan / need, 0, 1) : 1) * .4;
    return a + Math.min(n - 1, Math.floor(p * n));
  };
  // 오른 레벨마다 코인, 5레벨마다 선물 상자
  C.levelUp = function (S, T) {
    var v = C.level(T), out = null; if (v <= T.lv) return null; out = { from: T.lv, to: v, coin: 0, box: [] };
    while (T.lv < v) { T.lv++; out.coin += Math.round(30 * C.pay(T.rank)); if (T.lv % 5 === 0) out.box.push(C.box(S, T)); }
    S.coins += out.coin; return out;
  };
  C.box = function (S, T) {
    var L = []; D.SLOT.forEach(function (s) { D.WEAR[s[0]].forEach(function (x) { if (x[0] !== "none" && !x[6] && !C.has(S, s[0], x[0]) && x[3] <= T.rank + 1) L.push([s[0], x]); }); }); S.tk += 1;
    if (L.length && rnd() < .5) { var q = pick(L); S.own[q[0] + "." + q[1][0]] = 1; C.count(S); return q[1][1] + " · 일정표 1장"; }
    var c = Math.round(150 * C.pay(T.rank)); S.coins += c; return "코인 " + c + " · 일정표 1장";
  };
  C.pay = function (r) { return 1 + .3 * r; };
  C.card = function (S, T) {
    var v = {}, all = 0, rest = 0, k, id; C.KEYS.concat(["f", "r", "c"]).forEach(function (q) { v[q] = 0; });
    for (id in T.yr.a) { var a = D.ACTS[id], n = T.yr.a[id]; all += n; for (k in a.g) v[k] += a.g[k] * n; if (a.f) v.f += 8 * n; if (a.rest) { v.r += 8 * n; rest += n; } if (a.c > 25 && a.cat === 2) v.c += 9 * n; }
    var Y = T.yr, sp = []; if (Y.one >= 2) sp.push("top"); if (Y.win) sp.push("win"); if (Y.coord >= 3) sp.push("coord"); if (Y.tour >= 2) sp.push("tour"); if (Y.real >= 3) sp.push("real"); if (Y.fail) sp.push("again"); if (all > 20 && rest >= 4 && rest <= 12) sp.push("iron");
    sp = sp.filter(function (x) { return !S.cards[x] || rnd() < .12; }); var best;
    if (sp.length) best = pick(sp);
    else { var hi = -1; D.CARDS.forEach(function (c) { if (!c[6]) return; var d = 0, m = 0, l = 0, q; for (q in v) { d += v[q] * (c[6][q] || 0); m += v[q] * v[q]; } for (q in c[6]) l += c[6][q] * c[6][q]; var z = (m ? d / Math.sqrt(m * l) : 0) + rnd() * .12 + .24 / (1 + (S.cards[c[0]] ? S.cards[c[0]].n : 0)); if (z > hi) { hi = z; best = c[0]; } }); }
    var old = S.cards[best], X = S.cards[best] = old || { n: 0 }, s0 = old ? C.star(old.n) : 0; X.n++; C.rec(S, "cards", old ? 0 : 1); T.yr = C.yr();
    var out = { id: best, fresh: !old, star: C.star(X.n), up: C.star(X.n) > s0, coin: Math.round((old ? 80 : 200) * C.pay(T.rank)), box: null }; S.coins += out.coin;
    if (!old && Object.keys(S.cards).length % 6 === 0) out.box = C.box(S, T); return out;
  };
  C.star = function (n) { return n >= 6 ? 3 : n >= 3 ? 2 : n ? 1 : 0; };
  C.tourStars = function (S) { var n = 0, k; for (k in S.tour) n += S.tour[k]; return n; };
  C.trip = function (S, T, i, v) {
    var s = v >= .9 ? 3 : v >= .75 ? 2 : v >= .5 ? 1 : 0, o = S.tour[i] || 0, d = Math.max(0, s - o), b0 = Math.floor(C.tourStars(S) / 9), out = { star: s, more: d, fx: [], box: null };
    if (d) { S.tour[i] = s; T.yr.tour++; out.fx = C.fx(S, T, { c: 90 * d, f: 15 * d, conf: 5 * d }); if (Math.floor(C.tourStars(S) / 9) > b0) out.box = C.box(S, T); C.recMax(S, "tour", C.tourStars(S)); }
    else if (S.day.trip !== S.day.d) { S.day.trip = S.day.d; out.fx = C.fx(S, T, { c: 30, conf: 3 }); }
    return out;
  };
  C.fresh = function (t) { return C.fix({ v: 1, year: 1, month: 3, n: 0, coins: 180, cast: [t], cur: 0, rec: {}, seen: {}, gear: {}, day: { d: "", k: 0, m: {}, got: {} }, flag: {} }); };
  C.cap = function (T) { return D.rank(T.rank).cap; };
  C.fanScale = function (r) { return r < 9 ? D.FANS[r] : D.FANS[8] * Math.pow(1.45, r - 8); };
  C.grow = function (r) { return r < 9 ? D.GROW[r] : D.GROW[8] * Math.pow(1.42, r - 8); };
  C.cost = function (T, a) { var c = D.ACTS[a].c; return c < 0 ? -Math.round(-c * (1 + .25 * T.rank)) : Math.round(c * (1 + .35 * T.rank)); };
  C.open = function (T, a) { return T.rank >= (D.ACTS[a].r || 0); };
  C.maxCast = function (S) { var r = Math.max.apply(null, S.cast.map(function (t) { return t.rank; })); return 1 + (r >= 3) + (r >= 4) + (r >= 5) + (r >= 7); };
  C.rec = function (S, k, n) { S.rec[k] = (S.rec[k] || 0) + (n === undefined ? 1 : n); };
  C.recMax = function (S, k, n) { S.rec[k] = Math.max(S.rec[k] || 0, n); };

  C.mult = function (S, T, k) {
    var cap = C.cap(T), v = T.st[k], m = C.grow(T.rank) * (1 + T.bond / 500), q = v / cap;
    var tal = D.TALENT.filter(function (t) { return t[0] === T.talent; })[0]; if (tal && tal[3].indexOf(k) >= 0) m *= 1.18;
    var co = D.COMP.filter(function (c) { return c.id === T.comp; })[0]; if (co && co.k.indexOf(k) >= 0) m *= 1.12;
    D.SHOP.gear.forEach(function (g) { if (g[2].indexOf(k) >= 0) m *= 1 + .04 * (S.gear[g[0]] || 0); });
    S.cast.forEach(function (o) { if (o !== T && o.rank > T.rank) m *= 1.04; });
    return m * (q >= 1 ? 0 : q > .9 ? .35 : q > .75 ? .65 : 1);
  };
  // 진짜 활동 보너스: items = [{ k: 종류, id: 한 번만 받게 하는 이름, n: 날짜 글 }]
  C.boost = function (S) { return S.boost > 0 ? D.BOOST : 1; };
  C.realNew = function (S, items) { return (items || []).filter(function (x) { return !S.real[x.id]; }); };
  C.realTake = function (S, T, x) {
    var R = D.REAL.filter(function (r) { return r[0] === x.k; })[0]; if (!R || S.real[x.id]) return null;
    S.real[x.id] = 1; S.boost += R[2]; S.tk += R[6]; T.yr.real++; C.rec(S, "real"); var fx = { c: R[3] }, k; for (k in R[4]) fx[k] = R[4][k];
    return { fx: C.fx(S, T, fx).concat([["일정표", R[6]]]), months: R[2] };
  };
  C.add = function (S, T, k, n) { if (n > 0) n *= C.mult(S, T, k); var b = T.st[k]; T.st[k] = clamp(b + n, 0, C.cap(T)); return T.st[k] - b; };

  // 한 칸(열흘) = 다섯 번
  C.tick = function (S, T, id) {
    var a = D.ACTS[id], out = { ok: true, up: {} }, p = .9 - T.stress / 170 - (a.t < 0 && T.throat < 25 ? .3 : 0) + T.st.body / C.cap(T) * .08, k;
    if (!a.rest) out.ok = rnd() < clamp(p, .15, .97);
    var q = (out.ok ? 1 : .25) * (T.mul || 1);
    for (k in a.g) { var d = C.add(S, T, k, a.g[k] / 5 * q * C.boost(S)); if (d > 0) out.up[k] = d; }
    T.stress = clamp(T.stress + a.s / 5 * (a.s > 0 && !out.ok ? 1.25 : 1) * (a.s > 0 ? 1 - T.st.body / C.cap(T) * .3 : 1), 0, 100);
    T.throat = clamp(T.throat + a.t / 5, 0, 100);
    if (a.f) { var skill = (T.st.base + T.st.style + T.st.act + T.st.conf) / 4 / C.cap(T), f = a.f / 5 * q * (.5 + skill) * C.fanScale(T.rank) * C.boost(S); T.fan += f; out.fan = f; }
    out.say = pick(out.ok || !a.no.length ? a.ok : a.no);
    return out;
  };
  // 같은 활동을 이어서 하면 조금씩 덜 늘고(−10%씩, 70%까지), 쉬고 난 다음 칸은 더 잘 늚(+20%)
  C.flow = function (T, id) { var a = D.ACTS[id], n = T.last === id && !a.rest ? (T.same || 0) + 1 : 0, was = D.ACTS[T.last]; return { n: n, m: a.rest ? 1 : Math.max(.7, 1 - .1 * n) * (was && was.rest ? 1.2 : 1) }; };
  C.begin = function (S, T, id) { var w = C.flow(T, id); T.mul = w.m; T.same = w.n; T.last = id; var c = C.cost(T, id); if (c < 0) S.coins += c; T.done[id] = (T.done[id] || 0) + 1; if (id !== "sick") T.yr.a[id] = (T.yr.a[id] || 0) + 1; if (D.ACTS[id].cat === 0) C.rec(S, "lesson"); };
  C.finish = function (S, T, id, okN) { var c = C.cost(T, id), got = 0; if (c > 0) { got = Math.round(c * (.5 + okN / 10)); S.coins += got; } return got; };

  C.fx = function (S, T, fx) {
    var out = [], k;
    for (k in fx) {
      var v = fx[k], b;
      if (k === "s") { b = T.stress; T.stress = clamp(b + v, 0, 100); out.push(["스트레스", Math.round(T.stress - b), 1]); }
      else if (k === "t") { b = T.throat; T.throat = clamp(b + v, 0, 100); out.push(["목 상태", Math.round(T.throat - b)]); }
      else if (k === "c") { v = Math.round(v * (1 + .3 * T.rank)); b = S.coins; S.coins = Math.max(0, b + v); out.push(["코인", S.coins - b]); }
      else if (k === "b") { b = T.bond; T.bond = clamp(b + v, 0, 100); out.push(["믿음", Math.round(T.bond - b)]); }
      else if (k === "f") { v = Math.round(v * C.fanScale(T.rank)); T.fan += v; out.push(["팬", v]); }
      else { out.push([C.NAME[k], Math.round(C.add(S, T, k, v))]); }
    }
    return out.filter(function (x) { return x[1]; });
  };

  // 다음 달로. 다른 연습생들은 알아서 조금씩 연습
  C.next = function (S) {
    S.n++; S.month++; if (S.boost > 0) S.boost--; if (S.month > 12) { S.month = 1; S.year++; }
    S.cast.forEach(function (T, i) {
      T.months++;
      if (i !== S.cur) {
        C.KEYS.slice().sort(function (a, b) { return T.st[a] - T.st[b]; }).slice(0, 3).forEach(function (k) { C.add(S, T, k, 6); });
        T.stress = clamp(T.stress - 22, 0, 100); T.throat = clamp(T.throat + 30, 0, 100); T.fan += 6 * C.fanScale(T.rank);
      } else { T.throat = clamp(T.throat + 6, 0, 100); T.stress = clamp(T.stress - 3, 0, 100); }
    });
    var pay = 50; S.cast.forEach(function (T) { pay += T.rank * 14 + Math.min(T.song, 20) * 4 * (T.rank >= 3 ? 1 : 0); });
    S.coins += pay; C.rec(S, "months"); C.recMax(S, "fans", Math.round(S.cast.reduce(function (a, t) { return a + t.fan; }, 0))); C.recMax(S, "cast", S.cast.length);
    return pay;
  };
  // 무리하면 앓아눕기: 달 끝에 확인. 능력치 · 팬은 그대로, 월말평가와 다음 달 오디션을 놓침
  C.illAt = { s: 90, t: 8 };
  C.ill = function (S, T) { return T.sick === S.n; };
  C.fall = function (S, T) {
    var k = T.stress >= C.illAt.s ? "body" : T.throat <= C.illAt.t ? "voice" : ""; if (!k) return null;
    var s = T.stress, t = T.throat, b = T.bond; T.sick = S.n + 1; T.ills = (T.ills || 0) + 1;
    T.stress = Math.min(T.stress, 55); T.throat = Math.max(T.throat, 45); T.bond = clamp(T.bond - 3, 0, 100);
    return { k: k, fx: [["스트레스", Math.round(T.stress - s), 1], ["목 상태", Math.round(T.throat - t)], ["믿음", Math.round(T.bond - b)]].filter(function (x) { return x[1]; }) };
  };
  C.event = function (S, T) {
    var L = D.EV.filter(function (e) { return e.w(S, T) && !(S.n - (T.ev[e.id] === undefined ? -99 : T.ev[e.id]) < 36); });
    if (!L.length) return null;
    var e = pick(L); T.ev[e.id] = S.n; return e;
  };

  C.ratio = function (T, w) { var s = 0, t = 0, k, cap = C.cap(T); for (k in w) { s += w[k] * Math.min(1, T.st[k] / cap); t += w[k]; } return s / t; };
  C.FOUR = { base: 1, tech: 1, act: 1, style: 1 };
  C.PASS = 68;
  // 무대 점수: con 콘셉트, mini 0~1 (무대 게임)
  // soft = 등급을 올리는 무대가 아닐 때(새 노래 · 월말평가): 긴 등급 중간에도 점수가 너무 낮지 않게
  C.stage = function (S, T, con, mini, soft) {
    var c = D.CON.filter(function (x) { return x.id === con; })[0], b = C.ratio(T, c.w) * .65 + C.ratio(T, C.FOUR) * .35; if (soft) b = Math.pow(b, .55);
    var p = { skill: b * 82, wear: C.wearPts(T, con), body: (T.throat - 50) / 50 * 4 - Math.max(0, T.stress - 50) / 50 * 7, heart: T.st.conf / C.cap(T) * 4, play: mini * 16 - 3, luck: rnd() * 5 - 2 };
    p.total = clamp(Math.round(p.skill + p.wear + p.body + p.heart + p.play + p.luck), 0, 100);
    return p;
  };
  C.guess = function (T, con) { // 준비 정도 (무대 게임 · 운 빼고)
    var c = D.CON.filter(function (x) { return x.id === con; })[0], b = C.ratio(T, c.w) * .65 + C.ratio(T, C.FOUR) * .35;
    return b * 82 + C.wearPts(T, con) + (T.throat - 50) / 50 * 4 - Math.max(0, T.stress - 50) / 50 * 7 + T.st.conf / C.cap(T) * 4 + 6;
  };
  C.canUp = function (S, T) { var R = D.rank(T.rank); return { fan: T.fan >= R.fan, fresh: T.tried !== S.n && !C.ill(S, T), ill: C.ill(S, T), need: R.fan }; };
  C.pass = function (S, T) { T.rank++; T.fan = Math.max(T.fan, D.rank(T.rank - 1).fan * 1.1); var c = 100 + 60 * T.rank; S.coins += c; T.bond = clamp(T.bond + 5, 0, 100); C.recMax(S, "fans", Math.round(T.fan)); return c; };

  C.eval4 = function (S, T, mini) {
    var cap = C.cap(T), r = ["base", "tech", "act", "style"].map(function (k) { return clamp(Math.round(Math.pow(T.st[k] / cap, .55) * 8.4 + mini * 2 + rnd() * 1.2 - (T.stress > 70 ? 1 : 0)), 1, 10); });
    var tot = r[0] + r[1] + r[2] + r[3], names = D.RIVALS.slice(), all = [];
    names.forEach(function (n, i) { all.push([n, clamp(Math.round(12 + i * 3.4 + rnd() * 6), 8, 39)]); });
    var place = 1 + all.filter(function (x) { return x[1] > tot; }).length, coin = [160, 110, 80, 55, 45, 35, 30, 25][place - 1];
    S.coins += Math.round(coin * (1 + .3 * T.rank)); if (place === 1) T.yr.one++;
    return { four: r, total: tot, place: place, coin: Math.round(coin * (1 + .3 * T.rank)) };
  };
  // 무대 게임 (원장님 2026-12-26 "너무 쉽네"): 세 줄 박자. 악보와 채점은 화면 없이 여기서 (lv 0~8)
  // 음표 = { t 때, l 줄(0 낮은 · 1 가운데 · 2 높은), len 길게 누르기, x 쉼표(누르면 안 됨) }
  // 쉬움 · 보통 · 어려움 (원장님 2026-12-26): [이름, 판정 넓이, 헛누름 감점, 점수에 곱하기, 설명]
  C.MODE = { easy: ["쉬움", 1.35, .15, .85, "천천히 · 85점까지"], mid: ["보통", 1, .3, 1, "딱 좋은 빠르기"], hard: ["어려움", .85, .3, 1.15, "빠르게 · 점수 15% 더"] };
  C.modeLv = function (base, m) { base = clamp(base, 1, 8); return m === "easy" ? Math.floor((base - 1) / 2.5) : m === "hard" ? base + 2 : base; };
  C.chart = function (lv, N, mode) {
    lv = clamp(lv, 0, 10); var beat = .5 - lv * .015, at = beat * 4 + .3, L = [], lane = 1, run = 0, half = false, i = 0;
    while (i < N) {
      var fin = i > N * .65, r = rnd(), n, wide = 1; if (rnd() > .2 || (half && lv < 5)) lane = (lane + (rnd() < .5 ? 1 : 2)) % 3;
      n = { t: at, l: lane, len: 0, x: 0 }; L.push(n); i++;
      if (lv >= 1 && r < .1 + lv * .008) n.len = beat * (rnd() < .5 ? 1 : 1.5);
      else if (lv >= 2 && !half && r < .16 + lv * .024) { L.push({ t: at, l: (lane + (rnd() < .5 ? 1 : 2)) % 3, len: 0, x: 0 }); i++; wide = lv < 6; }
      else if (lv >= 3 && r > .91) { n.x = 1; i--; }
      half = !n.len && (wide === 1 || !wide) && run < (lv < 3 ? 2 : lv < 6 ? 4 : 7) && rnd() < Math.min(.7, .25 + lv * .045 + (fin ? .15 : 0)); run = half ? run + 1 : 0;
      at += n.len + beat * (half ? .5 : 1);
    }
    return { L: L, beat: beat, end: at + .3, lv: lv, mode: mode || "mid", show: 1.5 - lv * .06 };
  };
  C.Beat = function (ch) {
    var M = C.MODE[ch.mode], W = (ch.lv < 3 ? [.065, .12, .17] : [.055, .1, .15]).map(function (w) { return w * M[1]; }), B = { combo: 0, best: 0, n: [0, 0, 0, 0], bad: 0, got: 0 }, all = 0; ch.L.forEach(function (n) { if (!n.x) all += n.len ? 1.5 : 1; });
    function up() { B.combo++; B.best = Math.max(B.best, B.combo); }
    // 돌려주는 값: [판정(0 완벽 · 1 좋아요 · 2 아슬아슬 · 4 헛누름 · 5 쉼표를 누름), 음표]
    B.press = function (l, t) {
      var b = null, x = null; ch.L.forEach(function (n) { if (n.l !== l || n.r !== undefined || Math.abs(n.t - t) > W[2]) return; if (n.x) x = x || n; else if (!b || Math.abs(n.t - t) < Math.abs(b.t - t)) b = n; });
      if (b) { var d = Math.abs(b.t - t); b.r = d <= W[0] ? 0 : d <= W[1] ? 1 : 2; B.n[b.r]++; B.got += [1, .7, .35][b.r]; if (b.len) b.on = 1; up(); return [b.r, b]; }
      B.combo = 0; B.bad++; if (x) { x.r = 5; return [5, x]; } return [4, null];
    };
    B.release = function (l, t) { var o = null; ch.L.forEach(function (n) { if (n.l === l && n.on) { n.on = 0; var q = clamp((t - n.t) / n.len, 0, 1); if (q > .85) q = 1; else B.combo = 0; B.got += .5 * q; n.q = q; o = n; } }); return o; };
    B.tick = function (t) { var m = []; ch.L.forEach(function (n) { if (n.on && t >= n.t + n.len) B.release(n.l, t); if (n.r === undefined && t - n.t > W[2]) { if (n.x) { n.r = 6; return; } n.r = 3; B.n[3]++; B.combo = 0; m.push(n); } }); return m; };
    B.value = function () { return clamp((B.got - B.bad * M[2]) / all, 0, 1); };
    return B;
  };
  C.title = function () { return pick(D.SONG.a) + " " + pick(D.SONG.b); };
  C.release = function (S, T, con, title, mini) {
    var p = C.stage(S, T, con, mini, 1), x = p.total, pos = x >= 88 ? 1 : Math.max(2, Math.round(2 + Math.pow((88 - x) / 60, 1.3) * 90)); pos = Math.min(pos, 100);
    var f = Math.round((160 + x * 3) * C.fanScale(T.rank)), c = Math.round((60 + (100 - pos) * 1.6) * (1 + .3 * T.rank));
    T.fan += f; S.coins += c; T.song++; T.album = S.n; T.songs.unshift({ t: title, c: con, p: pos, y: S.year, m: S.month }); T.songs = T.songs.slice(0, 40);
    T.stress = clamp(T.stress + 10, 0, 100); T.throat = clamp(T.throat - 10, 0, 100);
    C.rec(S, "songs"); if (pos === 1) { C.rec(S, "win"); T.yr.win++; }
    return { pos: pos, fan: f, coin: c, total: x };
  };
  C.gearCost = function (S, id) { return Math.round(90 * Math.pow(1.55, S.gear[id] || 0)); };
  C.recLv = function (S, r) { var v = S.rec[r[0]] || 0, L = r[3], i = 0; while (i < L.length && v >= L[i]) i++; if (i === L.length && r[0] !== "cast") { var g = L[L.length - 1] * 2; while (v >= g) { i++; g *= 2; } return { lv: i, next: g, v: v }; } return { lv: i, next: L[i], v: v }; };
  root.TraineeCore = C;
  if (typeof module !== "undefined") module.exports = C;
})(typeof window !== "undefined" ? window : globalThis);
