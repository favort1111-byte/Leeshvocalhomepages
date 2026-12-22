/* 관리자 → 특강 접수 (원장님 2026-12-22): 특강 올리기 · 접수 순서(이름 · 몇 시 몇 분 몇 초) · 단톡방에 올릴 글 복사(성만, 김○○).
   학생은 special.html에서 선착순으로 접수해요. 취소해도 줄은 '취소'로 남아요.
   LeeshSpecialAdmin.render(box, call) — call(fn, args) → Promise<{ ok, … }> */
(function () {
  var WD = ["일", "월", "화", "수", "목", "금", "토"], LINK = "https://leeshlesson.com/special.html";
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls) { var b = el("button", cls || "sys-link", text); b.type = "button"; return b; }
  function two(n) { return ("0" + n).slice(-2); }
  function kst(iso) { return new Date(Date.parse(iso) + 9 * 36e5); }
  function at(iso, noSec) {
    var k = kst(iso);
    return (k.getUTCMonth() + 1) + "/" + k.getUTCDate() + "(" + WD[k.getUTCDay()] + ") " + two(k.getUTCHours()) + ":" + two(k.getUTCMinutes()) + (noSec ? "" : ":" + two(k.getUTCSeconds()));
  }
  function local(iso) { return iso ? kst(iso).toISOString().slice(0, 16) : ""; }        // datetime-local 칸 (한국 시간)
  function toIso(v) { return v ? v + ":00+09:00" : null; }
  function day(d) { var t = new Date(d + "T00:00:00Z"); return (t.getUTCMonth() + 1) + "월 " + t.getUTCDate() + "일(" + WD[t.getUTCDay()] + ")"; }
  function valid(c) { return c.apps.filter(function (a) { return a.status === "접수"; }); }
  /** 단톡방에 올릴 글: 성만 + 접수 시각 (초까지) */
  function shareText(c) {
    var on = valid(c), full = on.length >= c.capacity;
    return ["[" + c.title + "] 선착순 접수 " + (full ? "마감" : "현황"),
      (c.day ? "특강 " + day(c.day) + (c.time ? " " + c.time : "") + " · " : "") + "선착순 " + c.capacity + "명 · 접수 " + on.length + "명",
      "접수 시작 " + at(c.opens_at, true), ""]
      .concat(on.map(function (a, i) { return (i + 1) + ". " + a.mask + "  " + at(a.at); }))
      .concat(["", "※ 접수 시각은 홈페이지에 저절로 기록된 시간이고, 먼저 접수한 순서예요."]).join("\n");
  }
  function copy(text, b, box) {
    var was = b.textContent;
    function done(ok) {
      if (ok) { b.textContent = "복사했어요"; setTimeout(function () { b.textContent = was; }, 1800); return; }
      var ta = box.querySelector(".spa__copy") || box.appendChild(el("textarea", "spa__copy"));
      ta.value = text; ta.rows = 8; ta.focus(); ta.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }

  function render(box, call) {
    var openForm = null, note = "";
    function load() {
      return call("admin_special").then(function (r) { draw(r); });
    }
    function draw(r) {
      box.textContent = "";
      if (!r || !r.ok) { box.appendChild(el("p", "sys-msg sys-msg--error", (r && r.error) || "불러오지 못했어요.")); return; }
      var bar = el("div", "adm__bar");
      var add = btn("+ 새 특강 올리기", "sys-btn");
      add.addEventListener("click", function () { openForm = openForm === "new" ? null : "new"; draw(r); });
      bar.appendChild(add);
      var lk = btn("학생 접수 화면 주소 복사");
      lk.addEventListener("click", function () { copy(LINK, lk, bar); });
      bar.appendChild(lk);
      var re = btn("새로 고침");
      re.addEventListener("click", load);
      bar.appendChild(re);
      box.appendChild(bar);
      if (note) { box.appendChild(el("p", "sys-msg sys-msg--ok", note)); note = ""; }
      if (openForm === "new") box.appendChild(form(null, r));
      if (!r.items.length) box.appendChild(el("p", "sys-empty", "아직 올린 특강이 없어요. \"+ 새 특강 올리기\"를 누르면 학생 접수 화면에 보여요."));
      r.items.forEach(function (c) { box.appendChild(card(c, r)); });
    }
    function form(c, r) {
      var f = el("form", "adm__vedit spa__form");
      f.noValidate = true;
      f.appendChild(el("strong", "adm__vedithead", c ? "✏️ 특강 고치기" : "새 특강"));
      var grid = el("div", "adm__veditgrid");
      function field(label, type, value, wide, help) {
        var l = el("label", "sys-field" + (wide ? " adm__veditwide" : "")), i = el(type === "textarea" ? "textarea" : "input");
        l.appendChild(el("span", null, label));
        if (type === "textarea") i.rows = 4; else i.type = type;
        i.value = value == null ? "" : value;
        l.appendChild(i);
        if (help) l.appendChild(el("small", "sys-note", help));
        grid.appendChild(l);
        return i;
      }
      var title = field("특강 이름", "text", c && c.title, true); title.maxLength = 80; title.placeholder = "예) 헤어 · 메이크업 특강";
      var d = field("특강 날짜", "date", c && c.day), t = field("특강 시각", "time", c && c.time);
      var cap = field("선착순 인원", "number", c ? c.capacity : 20); cap.min = 1; cap.max = 500;
      var op = field("접수 시작 (한국 시간)", "datetime-local", c && local(c.opens_at), false, "비우면 저장하는 즉시 시작");
      var cl = field("접수 마감 (선택)", "datetime-local", c && local(c.closes_at), false, "비우면 인원이 찰 때까지");
      var body = field("안내 글", "textarea", c && c.body, true); body.maxLength = 3000; body.placeholder = "강사 · 장소 · 준비물 등";
      f.appendChild(grid);
      var msg = el("p", "sys-msg"); msg.setAttribute("role", "status");
      var row = el("div", "adm__veditbar"), save = el("button", "sys-btn", "저장"), no = btn("닫기", "sys-btn sys-btn--ghost");
      save.type = "submit";
      no.addEventListener("click", function () { openForm = null; draw(r); });
      row.appendChild(save); row.appendChild(no);
      f.appendChild(msg); f.appendChild(row);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!title.value.trim()) { msg.className = "sys-msg sys-msg--error"; msg.textContent = "특강 이름을 적어주세요."; title.focus(); return; }
        save.disabled = true;
        // 접수 시작을 안 바꿨으면 원래 시각(초까지) 그대로
        var opens = c && op.value === local(c.opens_at) ? c.opens_at : toIso(op.value);
        call("admin_special_save", { p_id: c ? c.id : null, p_row: { title: title.value, day: d.value || null, time: t.value || null, capacity: cap.value || "20", opens_at: opens, closes_at: toIso(cl.value), body: body.value } }).then(function (x) {
          save.disabled = false;
          if (!x.ok) { msg.className = "sys-msg sys-msg--error"; msg.textContent = x.error; return; }
          openForm = null; note = c ? "고쳤어요." : "특강을 올렸어요. 학생 접수 화면에 바로 보여요.";
          load();
        });
      });
      return f;
    }
    function card(c, r) {
      var on = valid(c), off = c.apps.filter(function (a) { return a.status !== "접수"; });
      var b = el("article", "adm__card spa"), top = el("div", "adm__cardtop"), t = Date.now();
      top.appendChild(el("strong", null, c.title));
      top.appendChild(el("span", "spa__tag" + (on.length >= c.capacity ? " is-full" : ""), on.length + " / " + c.capacity + "명" + (on.length >= c.capacity ? " · 마감" : "")));
      if (!c.published) top.appendChild(el("span", "spa__tag is-off", "숨김"));
      b.appendChild(top);
      b.appendChild(el("p", "sys-note", (c.day ? "특강 " + day(c.day) + (c.time ? " " + c.time : "") + " · " : "") + "접수 시작 " + at(c.opens_at, true) + (Date.parse(c.opens_at) > t ? " (시작 전)" : "") + (c.closes_at ? " · 마감 " + at(c.closes_at, true) : "")));
      var acts = el("div", "adm__cardrow"), msg = el("p", "sys-msg");
      var share = btn("📋 단톡방에 올릴 글 복사 (김○○)", "sys-btn");
      share.disabled = !on.length;
      share.addEventListener("click", function () { copy(shareText(c), share, b); });
      acts.appendChild(share);
      var ed = btn("✏️ 고치기");
      ed.addEventListener("click", function () { openForm = openForm === c.id ? null : c.id; draw(r); });
      acts.appendChild(ed);
      var hide = btn(c.published ? "숨기기" : "다시 보이기");
      hide.addEventListener("click", function () {
        hide.disabled = true;
        call("admin_special_save", { p_id: c.id, p_row: { title: c.title, day: c.day, time: c.time, capacity: String(c.capacity), opens_at: c.opens_at, closes_at: c.closes_at, body: c.body || "", published: !c.published } }).then(function (x) {
          if (!x.ok) { hide.disabled = false; msg.className = "sys-msg sys-msg--error"; msg.textContent = x.error; return; }
          load();
        });
      });
      acts.appendChild(hide);
      if (!c.apps.length) {
        var del = btn("지우기", "sys-link adm__del");
        del.addEventListener("click", function () {
          if (del.getAttribute("data-armed") !== "1") { del.setAttribute("data-armed", "1"); del.textContent = "한 번 더 누르면 지워요"; return; }
          call("admin_special_delete", { p_id: c.id }).then(function (x) { if (!x.ok) { msg.className = "sys-msg sys-msg--error"; msg.textContent = x.error; return; } load(); });
        });
        acts.appendChild(del);
      }
      b.appendChild(acts);
      b.appendChild(msg);
      if (openForm === c.id) b.appendChild(form(c, r));
      if (!c.apps.length) { b.appendChild(el("p", "sys-empty", "아직 접수가 없어요.")); return b; }
      var wrap = el("div", "adm__vscroll"), tb = el("table", "vsheet spa__table"), hd = el("tr", "vsheet__head");
      ["순서", "이름", "단톡방 이름", "담당", "접수 시각", ""].forEach(function (x) { hd.appendChild(el("th", null, x)); });
      tb.appendChild(hd);
      on.concat(off).forEach(function (a, i) {
        var dead = a.status !== "접수", tr = el("tr", dead ? "is-dead" : null);
        [dead ? "취소" : String(i + 1), a.name + " (" + a.member + ")", a.mask, a.teacher || "", at(a.at) + (dead && a.cancelled_at ? " · 취소 " + at(a.cancelled_at) : "")].forEach(function (x) { tr.appendChild(el("td", null, x)); });
        var td = el("td");
        if (!dead) {
          var cx = btn("접수 취소", "sys-link adm__del");
          cx.addEventListener("click", function () {
            if (cx.getAttribute("data-armed") !== "1") { cx.setAttribute("data-armed", "1"); cx.textContent = "한 번 더 누르면 취소"; return; }
            call("admin_special_cancel", { p_app: a.id }).then(function (x) { if (!x.ok) { msg.className = "sys-msg sys-msg--error"; msg.textContent = x.error; return; } note = a.name + " 접수를 취소했어요. 한 자리가 다시 열렸어요."; load(); });
          });
          td.appendChild(cx);
        }
        tr.appendChild(td);
        tb.appendChild(tr);
      });
      wrap.appendChild(tb);
      b.appendChild(wrap);
      return b;
    }
    box.textContent = "";
    box.appendChild(el("p", "sys-note", "불러오는 중…"));
    load();
  }
  window.LeeshSpecialAdmin = { render: render, shareText: shareText };
})();
