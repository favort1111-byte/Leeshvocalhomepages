/* 원장님 컨설팅 결과 쓰기 (원장님 2026-11-16 "원장님 홈페이지에서 컨설팅 내용을 기입, 메모장이든 레슨시트든")
   컨설팅 한 번 = 레슨 시트와 같은 표 한 장 (js/grid.js). 쓰기 · 고치기 · 지우기 = 원장님 · 관리자, 보기 = + 그 학생 담당 선생님.
   지난 기록(구글시트에서 온 줄)도 여기서 고침 (원장님 2026-12-27): 구글시트 원본은 그대로, 고친 줄만 홈페이지에 저장해서 대신 보여 줌 → 되돌리기 가능.
   서버 consult_notes_of · consult_note_save · consult_note_title(탭 이름) · consult_note_delete · consult_src_hide.
   call(fn, args) 는 서버 결과({ ok, ... })를 돌려주는 Promise (선생님 화면 · 관리자 화면이 각자 넘겨줌).
   칸 순서 = 원장님이 쓰던 구글시트 "심화반 원장님 컨설팅" 그대로 (원장님 2026-11-19 "이 순서대로 내용을 넣을 수 있도록"):
   시간 → 이름(출생년도) / 선생님 → 나이/키/체중/고민 → 수강기간 및 합격여부 → 비고.
   이름 · 나이 · 수강기간은 지난 기록(홈페이지에 쓴 최근 것 → 없으면 시트의 최근 줄)에서 미리 채움. */
(function () {
  var FIELDS = ["시간", "이름(출생년도) / 선생님", "나이/키/체중/고민", "수강기간 및 합격여부", "비고"];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls) { var b = el("button", cls || "sys-btn sys-btn--ghost", text); b.type = "button"; return b; }
  function today() { var k = new Date(Date.now() + 9 * 3600000); return k.toISOString().slice(0, 10); }
  function dayOf(iso) { return iso ? new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(0, 10) : today(); }
  function dayText(d) {
    var p = String(d || "").split("-"), wd = ["일", "월", "화", "수", "목", "금", "토"];
    if (p.length !== 3) return d || "";
    return Number(p[1]) + "월 " + Number(p[2]) + "일(" + wd[new Date(Date.UTC(+p[0], p[1] - 1, +p[2])).getUTCDay()] + ")";
  }
  function hm(iso) { var k = new Date(new Date(iso || Date.now()).getTime() + 9 * 3600000); return k.getUTCHours() + ":" + String(k.getUTCMinutes()).padStart(2, "0"); }
  function twice(b, label, run) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-armed") !== "1") { b.setAttribute("data-armed", "1"); b.textContent = label; return; }
      b.disabled = true;
      run();
    });
  }
  function plain(html) {
    return String(html || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p)>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  }
  /** 표(새 양식) → [시간, 이름/선생님, 나이…, 수강기간…, 비고] 글. 새 양식이 아니면 null */
  function parts(sheet) {
    var c = (sheet && sheet.c) || {}, max = -1, out = ["", "", "", "", ""], cur = -1, hit = 0;
    Object.keys(c).forEach(function (k) { max = Math.max(max, Number(k.split(",")[0])); });
    for (var r = 0; r <= max; r++) {
      var a = c[r + ",0"] ? plain(c[r + ",0"].t).trim() : "", i = FIELDS.indexOf(a);
      if (i !== -1) { cur = i; hit++; }
      if (cur === -1) continue;
      var b = c[r + ",1"] ? plain(c[r + ",1"].t) : "";
      out[cur] += (i !== -1 ? "" : "\n") + b;
    }
    return hit >= 4 ? out.map(function (t) { return t.replace(/\s+$/, ""); }) : null;
  }
  function mdw(iso) { // "11/19 목요일"
    var p = String(iso || today()).split("-"), wd = ["일", "월", "화", "수", "목", "금", "토"];
    return Number(p[1]) + "/" + Number(p[2]) + " " + wd[new Date(Date.UTC(+p[0], p[1] - 1, +p[2])).getUTCDay()] + "요일";
  }
  /** 미리 채울 글: 홈페이지에 쓴 가장 최근 기록(새 양식) → 시트의 최근 줄 → 이름 / 담당 선생님 */
  function preOf(r, name) {
    var last = null;
    ((r && r.items) || []).some(function (n) { last = parts(n.sheet); return !!last; });
    if (last) return { who: last[1], body: last[2], term: last[3] };
    if (r && r.pre && (r.pre.who || r.pre.body || r.pre.term)) return r.pre;
    var t = r && r.teacher;
    return { who: (name || (r && r.name) || "") + (t ? " / " + (t === "원장님" ? t : t + "쌤") : ""), body: "", term: "" };
  }
  function starter(booking, pre, day) {
    pre = pre || {};
    var when = booking && booking.when ? booking.when + (booking.kind ? " · " + booking.kind + " 컨설팅" : "") : mdw(day);
    return window.LeeshGrid.form([[FIELDS[0], when], [FIELDS[1], pre.who], [FIELDS[2], pre.body], [FIELDS[3], pre.term], [FIELDS[4], ""]]);
  }

  /* ---------- 지난 기록(구글시트에서 온 줄) ---------- */
  // 서버 recs: { gid, key, memo, time, row, head, section, note } · note = 홈페이지에서 고친 내용(있으면 이것이 보임, 구글시트 원본은 그대로)
  function firstLine(t) { t = String(t || "").trim().split("\n")[0].trim(); return t.length > 18 ? t.slice(0, 17) + "…" : t; }
  function recLabel(e) {
    if (e.memo) return "📎 메모";
    var p = e.note && parts(e.note.sheet);
    return firstLine((p && p[0]) || e.time) || "기록";
  }
  function recDay(e) { // "10/23 금요일 4시" · "26/10/29 목요일" · "2026. 9. 21 18시" → 날짜 (해가 없으면 오늘보다 뒤가 아닌 가장 가까운 해)
    if (e.note) return e.note.day;
    var t = String(e.time || ""), now = today(), y = Number(now.slice(0, 4)), m, d, full;
    var a = /(?:20)?(\d{2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{1,2})/.exec(t), b = /(\d{1,2})\s*\/\s*(\d{1,2})/.exec(t), c = /(\d{1,2})월/.exec(t);
    if (a) { full = 2000 + Number(a[1]); m = +a[2]; d = +a[3]; } else if (b) { m = +b[1]; d = +b[2]; } else if (c) { m = +c[1]; d = 1; } else return now;
    if (m < 1 || m > 12 || d < 1 || d > 31) return now;
    var tail = "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    return full ? full + tail : (y + tail > now ? y - 1 : y) + tail;
  }
  /** 구글시트 한 줄 → 레슨 시트와 같은 표 (A열 칸 이름 · B열 내용, 긴 글은 칸 안에서 줄바꿈) */
  function recSheet(e) {
    if (e.note) return e.note.sheet;
    var d, k;
    if (e.memo) {
      d = { v: 1, n: 100, w: {}, h: {}, c: {} };
      (e.row || []).forEach(function (row, r) { row.forEach(function (v, c) { if (v) d.c[r + "," + c] = { t: window.LeeshRich.textToHtml(v) }; }); });
      return d;
    }
    d = window.LeeshGrid.form((e.row || []).map(function (v, i) { return [(e.head || [])[i] || FIELDS[i] || "칸 " + (i + 1), v, i]; })
      .filter(function (x) { return x[2] < FIELDS.length || x[1]; }));
    d.w[1] = 620;
    for (k in d.c) if (/,1$/.test(k) && plain(d.c[k].t).length > 38) d.c[k].s = { wr: 1 };
    return d;
  }
  /** 홈페이지에 쓴 기록 + 구글시트에서 온 기록을 한 줄로 (최신이 앞) */
  function entriesOf(r, skip) {
    var out = [];
    ((r && r.items) || []).forEach(function (n) { if (!skip || n.id !== skip) out.push({ kind: "n", note: n }); });
    ((r && r.recs) || []).forEach(function (e) { e.kind = "r"; out.push(e); });
    return out;
  }
  function titleOf(e) { return (e.note && e.note.title) || ""; }
  /** 이름을 안 붙였을 때의 탭 이름 = 날짜 (지난 기록은 그 줄의 시간) */
  function dateLabel(e) { return e.kind === "r" ? recLabel(e) : dayText(e.note ? e.note.day : e.day); }
  function labelOf(e, list) {
    if (titleOf(e) || !list || !e.note) return titleOf(e) || dateLabel(e);
    // 같은 날 두 번이면 "12월 28일(월) · 2" (먼저 쓴 것이 1번)
    var t = dateLabel(e), n = list.filter(function (x) { return x !== e && x.note && !titleOf(x) && dateLabel(x) === t && x.note.id < e.note.id; }).length;
    return n ? t + " · " + (n + 1) : t;
  }
  function srcOf(e) { return e.kind === "n" ? "홈페이지" : e.section === "퇴원" ? "지난 기록 · 퇴원 탭" : "지난 기록"; }
  function countOf(list) { return list.filter(function (e) { return !e.memo; }).length; }

  function dropArgs(e) { return e.kind === "r" ? ["consult_src_hide", { p_gid: e.gid, p_key: e.key }] : ["consult_note_delete", { p_id: e.note.id }]; }

  /* ---------- 아래쪽 탭 (레슨 노트처럼: 두 번 누르기 · ▾ = 이름 바꾸기, + = 새 컨설팅, 원장님 2026-12-28) ---------- */
  /** 새 컨설팅 한 장을 바로 저장 → done(note). 이름이 있으면 이름도 */
  function create(c, day, sheet, title, done, fail) {
    c.call("consult_note_save", { p_id: null, p_member: c.member, p_booking: null, p_day: day, p_sheet: sheet }).then(function (r) {
      if (!r || !r.ok) { fail((r && r.error) || "새 컨설팅을 만들지 못했어요."); return; }
      var note = { id: r.id, day: day, sheet: sheet, title: null };
      if (!title) { done(note); return; }
      c.call("consult_note_title", { p_id: r.id, p_title: title }).then(function (x) { if (x && x.ok) note.title = title; done(note); }, function () { done(note); });
    }, function () { fail("연결이 끊겼어요. 다시 눌러 주세요."); });
  }
  /** 탭 줄. x = { c, items: 기록들, cur: 지금 열린 번호, label(e, i), leaf(), settle(run), pick(i), add(), copy(e, 이름), redraw(), gone(i) } */
  function tabsOf(x) {
    function say(t) { x.leaf().say(t); }
    function rename(i, v) {
      var e = x.items[i];
      function send() {
        if (!e.note) { say("저장하지 못해서 이름을 바꾸지 못했어요. 다시 해 주세요."); return; }
        x.c.call("consult_note_title", { p_id: e.note.id, p_title: v || null }).then(function (r) {
          if (!r || !r.ok) { say((r && r.error) || "이름을 바꾸지 못했어요."); return; }
          e.note.title = v || null;
          x.redraw();
          say(v ? "탭 이름을 바꿨어요." : "탭 이름을 날짜로 되돌렸어요.");
        }, function () { say("연결이 끊겨서 이름을 바꾸지 못했어요. 다시 해 주세요."); });
      }
      x.settle(function () {
        if (e.note) { send(); return; }
        if (i === x.cur) { x.leaf().keep().then(function (ok) { if (ok) send(); }); return; }
        if (e.kind !== "r") { send(); return; }
        // 아직 안 고친 지난 기록: 지금 내용 그대로 홈페이지에 저장한 뒤 이름을 붙임 (구글시트 원본은 그대로)
        var d = recDay(e), sheet = recSheet(e);
        x.c.call("consult_note_save", { p_id: null, p_member: x.c.member || null, p_booking: null, p_day: d, p_sheet: sheet, p_gid: e.gid, p_key: e.key }).then(function (r) {
          if (r && r.ok) e.note = { id: r.id, day: d, sheet: sheet, title: null };
          send();
        }, send);
      });
    }
    return {
      items: x.items.map(function (e, i) {
        return { kind: e.kind === "r" ? "s" : "n", label: x.label(e, i), name: titleOf(e) || dateLabel(e), max: 60, active: i === x.cur,
          title: x.label(e, i) + (e.kind === "new" ? "" : " · " + srcOf(e)) + " · 두 번 누르면 이름 바꾸기" };
      }),
      pick: x.pick, rename: rename, add: x.c.member ? x.add : null, addTitle: "새 컨설팅",
      menu: function (i) {
        var e = x.items[i], out = [];
        if (titleOf(e)) out.push(["이름을 날짜로 되돌리기", function () { rename(i, ""); }]);
        if (x.c.member && !e.memo) out.push(["복사본 만들기 (오늘 날짜로)", function () { x.settle(function () { x.copy(e, (x.label(e, i).replace(/^✍️ /, "") + " 사본").slice(0, 60)); }); }]);
        if (e.kind === "r" || e.note) out.push(null, ["이 기록 지우기", function () {
          if (!window.confirm("\"" + x.label(e, i) + "\" 기록을 지울까요?" + (e.kind === "r" ? " (구글시트 원본은 그대로 있어요)" : " 되돌릴 수 없어요."))) return;
          if (i === x.cur) { x.leaf().remove(); return; }
          x.settle(function () {
            var a = dropArgs(e);
            x.c.call(a[0], a[1]).then(function (r) { if (r && r.ok) x.gone(i); else say((r && r.error) || "지우지 못했어요."); }, function () { say("연결이 끊겼어요. 다시 해 주세요."); });
          });
        }, true]);
        if (!out.length) out.push(["새 컨설팅 더하기", x.add]);
        return out;
      }
    };
  }

  /** 표 한 장 (저절로 저장). c = { call, member, booking }, e = 기록 한 줄 또는 새 기록 { kind: "new", sheet, day }
      hooks: saved(e) 저장 뒤 · gone() 지우거나 되돌린 뒤 · close */
  function leaf(c, e, hooks) {
    hooks = hooks || {};
    var node = el("div", "cn__leaf"), note = e.note || null;
    function id() { return e.note ? e.note.id : null; }
    var bar = el("div", "cn__head cn__leafhead"), dl = el("label", "cn__day"), day = el("input"), state = el("span", "sys-note cn__state");
    dl.appendChild(el("span", null, "날짜 "));
    day.type = "date";
    day.value = e.kind === "new" ? (note ? note.day : e.day) : e.kind === "r" ? recDay(e) : note.day;
    dl.appendChild(day);
    if (!e.memo) bar.appendChild(dl);
    bar.appendChild(state);
    node.appendChild(bar);
    var grid = window.LeeshGrid.editor({ data: e.kind === "new" ? (note ? note.sheet : e.sheet) : e.kind === "r" ? recSheet(e) : note.sheet, onInput: function () { later(); } });
    node.appendChild(grid.node);

    var timer = null, job = null, dirty = false, dead = false;
    function later() { dirty = true; state.textContent = "고치는 중…"; clearTimeout(timer); timer = setTimeout(run, 2000); }
    function run() {
      clearTimeout(timer);
      if (job) return job.then(function () { return dirty ? run() : true; });
      if (dead || !dirty) return Promise.resolve(true);
      var bad = grid.over();
      if (bad) { state.textContent = bad + " 칸 글이 너무 길어요 (한 칸 5000자까지)."; return Promise.resolve(false); }
      dirty = false;
      state.textContent = "저장하는 중…";
      var d = day.value || today(), sheet = grid.get();
      var args = { p_id: id(), p_member: c.member || null, p_booking: (e.kind === "new" && c.booking && c.booking.id) || null, p_day: d, p_sheet: sheet };
      if (e.kind === "r" && !id()) { args.p_gid = e.gid; args.p_key = e.key; }
      job = c.call("consult_note_save", args).then(function (r) {
        job = null;
        if (!r || !r.ok) { dirty = true; state.textContent = (r && r.error) || "저장하지 못했어요. 저장을 다시 눌러 주세요."; return false; }
        e.note = Object.assign({}, e.note, { id: r.id, day: d, sheet: sheet });
        paint();
        state.textContent = dirty ? "고치는 중…" : "저장됨 " + hm();
        if (hooks.saved) hooks.saved(e);
        return true;
      }, function () { job = null; dirty = true; state.textContent = "연결이 끊겼어요. 잠시 뒤 저절로 다시 저장해요."; timer = setTimeout(run, 8000); return false; });
      return job;
    }
    day.addEventListener("change", function () { dirty = true; run(); });

    var acts = el("div", "cn__acts"), info = el("p", "cn__moved");
    node.appendChild(acts);
    node.appendChild(info);
    function tell(text) { info.textContent = text || ""; info.hidden = !text; }
    function paint() { // 아래 버튼 (저장하면 달라짐)
      acts.textContent = "";
      var save = btn("저장", "sys-btn");
      save.addEventListener("click", function () { dirty = true; run(); });
      acts.appendChild(save);
      if (hooks.close) { var x = btn("닫기"); x.addEventListener("click", function () { run().then(function (ok) { if (ok) hooks.close(); }); }); acts.appendChild(x); }
      if (e.kind !== "new" || id()) {
        // 레슨 시트로 옮기기 (원장님 2026-12-10): 담당 선생님 · 관리자만 보고 학생에게는 안 보임. 기록을 고치면 옮긴 시트도 따라 바뀜
        var moved = e.note && e.note.moved;
        if (c.member && !e.memo) {
          var mv = btn(moved ? "📋 레슨 시트에 다시 옮기기" : "📋 레슨 시트로 옮기기", "sys-link cn__mv");
          mv.addEventListener("click", function () {
            mv.disabled = true;
            if (!id()) dirty = true; // 아직 안 고친 지난 기록은 먼저 저장
            run().then(function (ok) { return ok ? c.call("consult_to_sheet", { p_kind: "note", p_ref: id() }) : null; }).then(function (r) {
              mv.disabled = false;
              if (!r) return;
              if (!r.ok) { tell("⚠️ " + (r.error || "옮기지 못했어요.")); return; }
              e.note.moved = { id: r.id };
              paint();
            }, function () { mv.disabled = false; tell("⚠️ 연결이 끊겼어요. 다시 눌러 주세요."); });
          });
          acts.appendChild(mv);
          if (moved) {
            var out = btn("레슨 시트에서 빼기", "sys-link cn__mvx");
            twice(out, "한 번 더 누르면 빼요", function () { c.call("consult_sheet_remove", { p_kind: "note", p_ref: id() }).then(function (r) { if (!r || !r.ok) { tell("⚠️ " + ((r && r.error) || "빼지 못했어요.")); return; } e.note.moved = null; paint(); }); });
            acts.appendChild(out);
          }
        }
        tell(moved ? "📋 레슨 시트(곡·자료)에 옮겨져 있어요 · 담당 선생님 · 관리자만 보고 학생에게는 안 보여요" + (moved.edited ? " · 선생님이 시트를 직접 고쳐서 지금은 그대로 두고 있어요 (다시 옮기면 이 기록으로 덮어요)" : "") : "");
        if (e.kind === "r" && id()) {
          var back = btn("원래 내용으로 되돌리기", "sys-link cn__back");
          twice(back, "한 번 더 누르면 고친 내용이 사라져요", function () { drop("consult_note_delete", { p_id: id() }); });
          acts.appendChild(back);
        }
        var del = btn("이 기록 지우기", "sys-link cn__del");
        twice(del, "한 번 더 누르면 지워요", remove);
        acts.appendChild(del);
      }
    }
    function remove() { var x = dropArgs(e); drop(x[0], x[1]); }
    function drop(fn, args) {
      clearTimeout(timer);
      dead = true;
      (job || Promise.resolve()).then(function () { return c.call(fn, args); }).then(function (r) {
        if (r && r.ok) { dirty = false; if (hooks.gone) hooks.gone(); } else { dead = false; state.textContent = (r && r.error) || "지우지 못했어요."; }
      }, function () { dead = false; state.textContent = "연결이 끊겼어요. 다시 눌러 주세요."; });
    }
    paint();
    // 화면을 떠날 때 저장 안 한 내용이 있으면 저장
    window.addEventListener("pagehide", function () { if (dirty) run(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && dirty) run(); });
    return { node: node, grid: grid, say: function (t) { state.textContent = t; }, flush: run, remove: remove,
      /** 내용이 비어도 · 안 고쳤어도 저장 (이름을 붙이거나 새 기록을 더할 때) */
      keep: function () { if (!id()) dirty = true; return run(); } };
  }

  /** 보기만 (담당 선생님): 아직 안 고친 지난 기록은 글 카드로, 나머지는 표로 */
  function look(pane, e) {
    if (e.kind === "r" && !e.note) {
      var c = el("article", "rv tch__rv cs__card");
      if (e.memo) c.appendChild(el("p", "rv__text", (e.row || []).map(function (row) { return row.filter(Boolean).join(" · "); }).join("\n")));
      else (e.row || []).forEach(function (v, k) {
        if (!v) return;
        c.appendChild(el("p", "rv__label", (e.head || [])[k] || FIELDS[k] || "칸 " + (k + 1)));
        c.appendChild(el("p", "rv__text", v));
      });
      pane.appendChild(c);
    } else pane.appendChild(window.LeeshGrid.view(e.note.sheet));
  }

  /** 기록 묶음 = 레슨 노트처럼 아래쪽 탭 (원장님 2026-12-27 "이전 컨설팅이 수정이 안 돼서 불편 → 레슨 노트처럼").
      쓰는 사람(원장님 · 관리자)은 탭을 누르면 바로 고치기, 담당 선생님은 보기만. opts: write, add(새 기록), reload() */
  function pages(box, c, list, opts) {
    var pane = el("div", "cn__hpane"), cur = -1, open = null, btns = [];
    if (!opts.write) {
      var bar = el("div", "cn__htabs");
      btns = list.map(function (e, i) {
        var b = el("button", "cn__htab");
        b.type = "button";
        b.appendChild(el("span", null, labelOf(e, list)));
        b.appendChild(el("small", null, i === 0 ? srcOf(e) + " · 가장 최근" : srcOf(e)));
        b.addEventListener("click", function () { go(i); });
        bar.appendChild(b);
        return b;
      });
      box.appendChild(bar);
    }
    box.appendChild(pane);
    function tabs() {
      if (!open) return;
      open.grid.tabs(tabsOf({ c: c, items: list, cur: cur, label: function (e) { return labelOf(e, list); }, leaf: function () { return open; },
        settle: settle, pick: go, add: function () { settle(opts.add); }, copy: opts.copy, redraw: function () { tabs(); if (opts.onSaved) opts.onSaved(); }, gone: opts.reload }));
    }
    function settle(run) { (opts.settle || function (f) { open.flush().then(function (ok) { if (ok) f(); }); })(run); }
    function go(i) {
      (open ? open.flush() : Promise.resolve(true)).then(function (ok) {
        if (!ok) return; // 저장이 안 된 채로 다른 탭으로 넘어가지 않음 (까닭은 표 위에 보임)
        cur = i;
        pane.textContent = "";
        if (!opts.write) { btns.forEach(function (b, k) { b.classList.toggle("is-on", k === i); }); look(pane, list[i]); return; }
        open = leaf(c, list[i], { saved: function () { tabs(); if (opts.onSaved) opts.onSaved(); }, gone: opts.reload });
        pane.appendChild(open.node);
        tabs();
      });
    }
    go(0);
    return { flush: function () { return open ? open.flush() : Promise.resolve(true); }, redraw: tabs };
  }

  /** 새 컨설팅 쓰기 (또는 신청 현황에서 연 결과 고치기) + 바로 밑에 이전 컨설팅 탭 (원장님 2026-12-16 · 2026-12-27부터 여기서도 고치기).
      opts: call, member, gid, name, note, booking({id, when, kind, at}), onDone(changed) */
  function edit(box, opts) {
    box.textContent = "";
    box.appendChild(el("p", "sys-note", "지난 기록을 불러오는 중…"));
    function go(r) {
      box.textContent = "";
      var c = { call: opts.call, member: opts.member, booking: opts.booking }, changed = !!opts.changed, below = null, busy = false;
      var wrap = el("div", "cn__edit"), head = el("div", "cn__head");
      head.appendChild(el("strong", null, "✍️ " + (opts.name || (r && r.name) || "") + " 컨설팅 기록" + (opts.note ? " 고치기" : " 쓰기")));
      wrap.appendChild(head);
      if (!opts.note) wrap.appendChild(el("p", "cn__order", "순서: " + FIELDS.join(" → ")));
      wrap.appendChild(el("p", "sys-note", (opts.note ? "" : "이름 · 나이 · 수강기간은 지난 기록에서 미리 채웠어요. 달라진 것만 고치고, 내용은 \"비고\" 옆 칸부터 아래로 쓰면 돼요. ")
        + "표 바로 밑 탭 = 레슨 노트처럼: 누르면 그 컨설팅이 열려서 바로 고치기 · 두 번 누르거나 ▾ = 이름 바꾸기 · + = 새 컨설팅. 쓰고 2초 뒤 저절로 저장돼요. 원장님 · 관리자 · 그 학생 담당 선생님만 보고, 학생 · 학부모에게는 안 보여요."));
      var day = (opts.booking && dayOf(opts.booking.at)) || today();
      var e = opts.note ? { kind: "n", note: opts.note } : { kind: "new", day: day, sheet: starter(opts.booking, preOf(r, opts.name), day) };
      function settle(run) { // 위 · 아래 표를 모두 저장한 뒤에
        (top ? top.flush() : Promise.resolve(true)).then(function (ok) { return ok && below ? below.flush() : ok; }).then(function (ok) { if (ok) run(); });
      }
      function done() { settle(function () { if (opts.onDone) opts.onDone(changed); }); }
      var topBox = el("div"), hist = el("div", "cn__hist"), all = [], at = 0, top;
      wrap.appendChild(topBox);
      wrap.appendChild(hist);
      box.appendChild(wrap);
      // 지금 쓰는 표 바로 밑에도 레슨 일지처럼 날짜별 탭 (원장님 2026-12-27): 누르면 그 자리에서 그 컨설팅이 열리고 고칠 수 있음.
      // 지금 쓰는 탭일 때만 아래에 "이전 컨설팅"을 같이 보여 줌 (같은 기록이 두 곳에 열리지 않게)
      function rows() { return [e].concat(all); }
      function tabs() {
        top.grid.tabs(tabsOf({ c: c, items: rows(), cur: at, leaf: function () { return top; }, settle: settle,
          label: function (x, k) { return k ? labelOf(x, rows()) : "✍️ " + (titleOf(x) || "지금 쓰는 컨설팅"); },
          pick: function (k) { settle(function () { show(k); }); }, add: add, copy: copy,
          redraw: function () { changed = true; tabs(); if (below) below.redraw(); },
          gone: function (k) { changed = true; if (k) refresh(at === 0 ? 0 : -1); else done(); } }));
      }
      /** 새 컨설팅: 바로 저장해서 탭으로 남기고 그 표를 "지금 쓰는 컨설팅"으로 (쓰던 것은 날짜 탭으로 남음) */
      function open(day, sheet, title) {
        if (busy) return;
        busy = true;
        create(c, day, sheet, title, function (n) {
          edit(box, { call: opts.call, member: opts.member, gid: opts.gid, name: opts.name, note: n, changed: true, onDone: opts.onDone });
        }, function (t) { busy = false; top.say(t); });
      }
      function add() {
        // 아직 저장 전인 새 컨설팅도 없어지지 않게 먼저 저장
        settle(function () { (at === 0 ? top.keep() : Promise.resolve(true)).then(function (ok) { if (ok) load().then(function (x) { open(today(), starter(null, preOf(x && x.ok ? x : r, opts.name), today())); }, function () { top.say("연결이 끊겼어요. 다시 눌러 주세요."); }); }); });
      }
      function copy(x, title) { (at === 0 ? top.keep() : Promise.resolve(true)).then(function (ok) { if (ok) open(today(), JSON.parse(JSON.stringify(x.kind === "r" ? recSheet(x) : x.note.sheet)), title); }); }
      function refresh(k) { load().then(function (x) { take(x); if (k < 0 || at > all.length) show(0); else { tabs(); drawHist({ ok: true, write: true, all: all }); } }, function () { }); }
      function show(k) {
        at = k;
        topBox.textContent = "";
        top = leaf(c, k ? all[k - 1] : e, { saved: function () { changed = true; tabs(); }, close: done,
          gone: function () { changed = true; if (k) refresh(-1); else { top = null; done(); } } });
        topBox.appendChild(top.node);
        tabs();
        hist.hidden = k > 0;
        if (k) { hist.textContent = ""; below = null; } else drawHist({ ok: true, write: true, all: all });
      }
      function take(x) { if (x && x.ok) all = entriesOf(x, e.note && e.note.id); }
      function drawHist(x) {
        hist.textContent = "";
        if (!x || !x.ok) return;
        var list = x.all, h = el("p", "cn__histhead");
        h.appendChild(el("strong", null, "📚 이전 컨설팅 같이 보기 · " + countOf(list) + "번"));
        if (list.length) h.appendChild(el("span", "sys-note", x.write ? "표 아래 탭을 누르면 그 컨설팅이 열려요 · 바로 고칠 수 있어요" : "탭을 누르면 그 컨설팅이 보여요"));
        hist.appendChild(h);
        if (!list.length) { hist.appendChild(el("p", "sys-note", "이전에 적은 컨설팅이 없어요. 이번이 처음이에요.")); below = null; return; }
        below = pages(hist, { call: opts.call, member: opts.member }, list, { write: x.write, settle: settle, add: add, copy: copy, reload: function () { changed = true; refresh(0); }, onSaved: function () { changed = true; tabs(); } });
      }
      take(r);
      show(0);
    }
    function load() { return opts.call("consult_notes_of", { p_member: opts.member || null, p_gid: opts.gid || null }); }
    load().then(function (r) { go(r && r.ok ? r : null); }, function () { go(null); });
  }

  /** 학생 한 명의 컨설팅 기록 전부 (홈페이지에 쓴 것 + 구글시트에서 온 지난 기록). opts: call, member, gid, name */
  function list(box, opts) {
    box.textContent = "";
    box.classList.add("cn");
    box.appendChild(el("p", "sys-note", "컨설팅 기록 불러오는 중…"));
    opts.call("consult_notes_of", { p_member: opts.member || null, p_gid: opts.gid || null }).then(function (r) {
      box.textContent = "";
      if (!r || !r.ok) { if (r && r.error) box.appendChild(el("p", "sys-note", r.error)); return; }
      var all = entriesOf(r), name = opts.name || r.name || "", head = el("div", "cn__head"), busy = false;
      function add() { edit(box, { call: opts.call, member: opts.member, gid: opts.gid, name: name, onDone: function () { list(box, opts); } }); }
      // 탭 줄의 + · 복사본: 바로 저장해서 탭으로 남긴 뒤 그 표를 염
      function make(sheet, title) {
        if (busy) return;
        busy = true;
        create({ call: opts.call, member: opts.member }, today(), sheet, title, function (n) {
          edit(box, { call: opts.call, member: opts.member, gid: opts.gid, name: name, note: n, changed: true, onDone: function () { list(box, opts); } });
        }, function (t) { busy = false; box.insertBefore(el("p", "sys-note", "⚠️ " + t), box.firstChild); });
      }
      head.appendChild(el("strong", null, "📒 컨설팅 기록 " + countOf(all) + "번"));
      if (r.write && opts.member) {
        var plus = btn("+ 새 기록 쓰기", "sys-btn sys-btn--ghost cn__add");
        plus.addEventListener("click", add);
        head.appendChild(plus);
      }
      box.appendChild(head);
      if (!all.length) { box.appendChild(el("p", "sys-note", r.write ? "아직 적은 컨설팅이 없어요. \"+ 새 기록 쓰기\"를 누르면 바로 쓸 수 있어요." : "아직 원장님이 쓴 컨설팅 결과가 없어요. 원장님이 결과를 쓰면 여기에 바로 보여요.")); return; }
      box.appendChild(el("p", "sys-note", r.write ? "레슨 노트처럼 표 아래 탭을 눌러 지난 컨설팅을 열고 바로 고치면 돼요. 탭을 두 번 누르거나 ▾ = 이름 바꾸기 · + = 새 컨설팅. 2초 뒤 저절로 저장돼요. 학생 · 학부모에게는 안 보여요." : "탭을 누르면 그 컨설팅이 보여요."));
      pages(box, { call: opts.call, member: opts.member }, all, { write: r.write, add: function () { make(starter(null, preOf(r, name), today())); },
        copy: function (e, title) { make(JSON.parse(JSON.stringify(e.kind === "r" ? recSheet(e) : e.note.sheet)), title); }, reload: function () { list(box, opts); } });
    }, function () { box.textContent = ""; box.appendChild(el("p", "sys-note", "연결이 원활하지 않아요. 다시 열어 주세요.")); });
  }

  window.LeeshConsultNote = { edit: edit, list: list, fields: FIELDS };
})();
