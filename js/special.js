// special.html: 특강 선착순 접수 (원장님 2026-12-22 "접수 시간 · 이름을 남기고 20명 제한, 단톡방에 공유 — 이름은 성만").
// 학원생만 (카카오 로그인). 접수 시각은 서버가 찍고(member_special_apply), 접수 순서는 "김○○ · 몇 시 몇 분 몇 초"로 모두에게 보여요.
// 한 번 누르면 바로 접수, 취소는 학원(실장님)만 할 수 있어요.
(function () {
  var app = document.getElementById("specialApp");
  if (!app) return;
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var whoBox = document.getElementById("specialWho"), area = document.getElementById("specialArea");
  var who = null, items = [], skew = 0, tick = 0, poll = 0, notes = {}, loading = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function two(n) { return ("0" + n).slice(-2); }
  function day(d) {
    var dt = new Date(d + "T00:00:00Z");
    return (dt.getUTCMonth() + 1) + "월 " + dt.getUTCDate() + "일 (" + WD[dt.getUTCDay()] + ")";
  }
  /** 서버 시각 → 한국 시간 "12/28(월) 20:00:03" */
  function at(iso, noSec) {
    var k = new Date(Date.parse(iso) + 9 * 36e5);
    return (k.getUTCMonth() + 1) + "/" + k.getUTCDate() + "(" + WD[k.getUTCDay()] + ") " + two(k.getUTCHours()) + ":" + two(k.getUTCMinutes()) + (noSec ? "" : ":" + two(k.getUTCSeconds()));
  }
  function now() { return Date.now() + skew; } // 기기 시계가 틀려도 서버 시계 기준
  function left(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400);
    return (d ? d + "일 " : "") + two(Math.floor(s % 86400 / 3600)) + ":" + two(Math.floor(s % 3600 / 60)) + ":" + two(s % 60);
  }

  if (!window.LeeshAPI || !LeeshAPI.enabled() || !window.LeeshSignIn) {
    document.getElementById("specialOff").hidden = false;
    return;
  }
  var sign = LeeshSignIn.mount(whoBox, {
    title: "학원생 로그인",
    lede: "특강은 학원생만 접수할 수 있어요. 카카오로 로그인해주세요.",
    onSignedIn: function (res, w) { who = w; load(true); }
  });

  function load(first) {
    if (!who || loading) return Promise.resolve();
    loading = true;
    var sent = Date.now();
    return LeeshAPI.rpc("member_special", { p_id: who.id, p_pin: who.key }).then(function (res) {
      loading = false;
      if (!who) return;
      if (!res.ok) {
        if (first) { sign.show(res.error, "error"); whoBox.hidden = false; area.hidden = true; }
        return;
      }
      skew = Date.parse(res.now) - (sent + Date.now()) / 2;
      items = res.items || [];
      whoBox.hidden = true;
      area.hidden = false;
      draw(res.name);
      clearInterval(poll);
      if (items.length) poll = setInterval(function () { if (!document.hidden) load(); }, 15000); // 순서 · 남은 자리
    }, function () { loading = false; });
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && who) load(); });

  function draw(name) {
    area.textContent = "";
    clearInterval(tick);
    var hello = el("p");
    hello.appendChild(el("strong", null, name + "님, 안녕하세요."));
    var out = el("button", "sys-link", "로그아웃");
    out.type = "button";
    out.addEventListener("click", function () { clearInterval(tick); clearInterval(poll); sign.signOut(); who = null; whoBox.hidden = false; area.hidden = true; });
    hello.appendChild(document.createTextNode(" "));
    hello.appendChild(out);
    area.appendChild(hello);
    if (!items.length) { area.appendChild(el("p", "book__empty", "지금 접수받는 특강이 없어요. 새 특강이 열리면 학원에서 알려드려요.")); return; }
    var clocks = [];
    items.forEach(function (c) { area.appendChild(card(c, clocks)); });
    function run() { clocks.forEach(function (f) { f(); }); }
    run();
    tick = setInterval(run, 250);
  }

  function card(c, clocks) {
    var list = c.list || [], mine = list.filter(function (x) { return x.me; })[0], room = c.capacity - list.length;
    var box = el("article", "sp");
    box.appendChild(el("h2", "apply__title", c.title));
    var facts = el("p", "apply__facts");
    if (c.day) facts.appendChild(el("span", null, "특강 " + day(c.day) + (c.time ? " " + c.time : "")));
    facts.appendChild(el("span", "apply__close", "선착순 " + c.capacity + "명"));
    box.appendChild(facts);
    if (c.body) box.appendChild(el("p", "apply__body", c.body));
    var open = el("p", "sp__open", "접수 시작 " + at(c.opens_at, true) + (c.closes_at ? " · 마감 " + at(c.closes_at, true) : ""));
    box.appendChild(open);
    var state = el("p", "sp__state");
    box.appendChild(state);
    var btn = el("button", "sys-btn sys-btn--block sp__btn", "접수하기");
    btn.type = "button";
    box.appendChild(btn);
    var msg = el("p", "sys-msg" + (notes[c.id] ? " sys-msg--error" : ""), notes[c.id] || "");
    msg.setAttribute("role", "status");
    box.appendChild(msg);
    box.appendChild(el("p", "sys-note", "누르면 바로 접수돼요. 접수 시각은 서버 시계로 저절로 기록되고, 취소는 학원(실장님)에 말씀해 주세요."));
    var busy = false;
    clocks.push(function () {
      if (busy) return;
      var t = now(), o = Date.parse(c.opens_at), e = c.closes_at ? Date.parse(c.closes_at) : Infinity;
      var text, label, on = false;
      if (mine) { text = "✅ " + mine.n + "번째로 접수됐어요 · " + at(mine.at); label = "접수 완료"; }
      else if (t < o) { text = "⏰ 접수 시작까지 " + left(o - t); label = "아직 시작 전이에요"; }
      else if (room <= 0) { text = "선착순 " + c.capacity + "명이 모두 찼어요."; label = "마감됐어요"; }
      else if (t >= e) { text = "접수가 마감됐어요."; label = "마감됐어요"; }
      else { text = "지금 접수 중 · " + room + "자리 남았어요"; label = "접수하기"; on = true; }
      if (state.textContent !== text) state.textContent = text;
      if (btn.textContent !== label) btn.textContent = label;
      btn.disabled = !on;
      state.classList.toggle("is-mine", !!mine);
    });
    btn.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      btn.disabled = true;
      btn.textContent = "접수하는 중…";
      notes[c.id] = "";
      // 연결이 끊겨 다시 보내도 괜찮아요: 이미 접수됐으면 서버가 처음 접수한 시각을 그대로 돌려줘요
      LeeshAPI.rpc("member_special_apply", { p_id: who.id, p_pin: who.key, p_class: c.id }, undefined, { retry: 2 }).then(function (res) {
        busy = false;
        if (!res.ok) { notes[c.id] = res.error; msg.textContent = res.error; msg.className = "sys-msg sys-msg--error"; }
        loading = false;
        load();
      });
    });
    var h = el("h3", "sp__listh", "접수 순서 " + list.length + " / " + c.capacity);
    box.appendChild(h);
    if (!list.length) box.appendChild(el("p", "book__empty", "아직 접수한 사람이 없어요."));
    else {
      var ol = el("ol", "sp__list");
      list.forEach(function (x) {
        var li = el("li", x.me ? "is-me" : null);
        li.appendChild(el("b", null, String(x.n)));
        li.appendChild(el("span", null, x.name + (x.me ? " (나)" : "")));
        li.appendChild(el("time", null, at(x.at)));
        ol.appendChild(li);
      });
      box.appendChild(ol);
      box.appendChild(el("p", "sys-note", "이름은 성만 보여요."));
    }
    return box;
  }

  sign.start().then(function () { if (!who) { whoBox.hidden = false; area.hidden = true; } });
})();
