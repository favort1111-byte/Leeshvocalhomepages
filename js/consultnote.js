/* 원장님 컨설팅 결과 쓰기 (원장님 2026-11-16 "원장님 홈페이지에서 컨설팅 내용을 기입, 메모장이든 레슨시트든")
   컨설팅 한 번 = 레슨 시트와 같은 표 한 장 (js/grid.js). 쓰기 · 고치기 · 지우기 = 원장님 · 관리자, 보기 = + 그 학생 담당 선생님.
   서버 consult_notes_of · consult_note_save · consult_note_delete.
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

  /** 표 한 장 쓰기 · 고치기. opts: call, member, name, note({id, day, sheet}), booking({id, when, kind, at}), onDone(changed) */
  function edit(box, opts) {
    box.textContent = "";
    if (!opts.note && !opts.pre) {
      box.appendChild(el("p", "sys-note", "지난 기록에서 이름 · 수강기간을 불러오는 중…"));
      var go = function (r) { var o = {}; Object.keys(opts).forEach(function (k) { o[k] = opts[k]; }); o.pre = preOf(r && r.ok ? r : null, opts.name); o.hist = r && r.ok ? r : null; edit(box, o); };
      opts.call("consult_notes_of", { p_member: opts.member }).then(go, function () { go(null); });
      return { flush: function () { return Promise.resolve(); } };
    }
    var wrap = el("div", "cn__edit");
    var head = el("div", "cn__head");
    head.appendChild(el("strong", null, "✍️ " + (opts.name || "") + " 컨설팅 기록" + (opts.note && opts.note.id ? " 고치기" : " 쓰기")));
    var dl = el("label", "cn__day");
    dl.appendChild(el("span", null, "날짜 "));
    var day = el("input");
    day.type = "date";
    day.value = (opts.note && opts.note.day) || (opts.booking && dayOf(opts.booking.at)) || today();
    dl.appendChild(day);
    head.appendChild(dl);
    wrap.appendChild(head);
    var firstDay = day.value;
    if (!opts.note) wrap.appendChild(el("p", "cn__order", "원장님 구글시트와 같은 순서예요: " + FIELDS.join(" → ")));
    wrap.appendChild(el("p", "sys-note", (opts.note ? "" : "이름 · 나이 · 수강기간은 지난 기록에서 미리 채웠어요. 달라진 것만 고치고, 내용은 \"비고\" 옆 칸부터 아래로 쓰면 돼요. ")
      + "쓰고 2초 뒤 저절로 저장돼요. 원장님 · 관리자 · 그 학생 담당 선생님만 보고, 학생 · 학부모에게는 안 보여요."));
    var grid = window.LeeshGrid.editor({ data: (opts.note && opts.note.sheet) || starter(opts.booking, opts.pre, firstDay), onInput: function () { later(); } });
    wrap.appendChild(grid.node);
    var acts = el("div", "cn__acts");
    var save = btn("저장", "sys-btn"), close = btn("닫기"), state = el("span", "sys-note cn__state");
    acts.appendChild(save);
    acts.appendChild(close);
    acts.appendChild(state);
    wrap.appendChild(acts);
    var histBox = el("div", "cn__hist");
    wrap.appendChild(histBox);
    box.appendChild(wrap);

    var id = opts.note && opts.note.id, timer = null, busy = false, again = false, changed = false, dirty = false;
    function later() { dirty = true; state.textContent = "고치는 중…"; clearTimeout(timer); timer = setTimeout(run, 2000); }
    function run() {
      clearTimeout(timer);
      if (busy) { again = true; return Promise.resolve(); }
      if (!dirty && id) return Promise.resolve();
      var bad = grid.over();
      if (bad) { state.textContent = bad + " 칸 글이 너무 길어요 (한 칸 5000자까지)."; return Promise.resolve(); }
      busy = true;
      dirty = false;
      state.textContent = "저장하는 중…";
      return opts.call("consult_note_save", { p_id: id || null, p_member: opts.member, p_booking: (opts.booking && opts.booking.id) || null, p_day: day.value || today(), p_sheet: grid.get() })
        .then(function (r) {
          busy = false;
          if (!r || !r.ok) { dirty = true; state.textContent = (r && r.error) || "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요."; return; }
          id = r.id;
          changed = true;
          state.textContent = "저장됨 " + hm();
          if (again) { again = false; run(); }
        }, function () { busy = false; dirty = true; state.textContent = "연결이 원활하지 않아요. 잠시 뒤 다시 눌러 주세요."; });
    }
    day.addEventListener("change", function () { dirty = true; run(); });
    save.addEventListener("click", function () { dirty = true; run(); });
    close.addEventListener("click", function () {
      var p = dirty ? run() : Promise.resolve();
      p.then(function () { if (!dirty && opts.onDone) opts.onDone(changed); });
    });
    if (id) {
      var del = btn("이 기록 지우기", "sys-link cn__del");
      twice(del, "한 번 더 누르면 지워요", function () {
        opts.call("consult_note_delete", { p_id: id }).then(function (r) {
          if (r && r.ok) { if (opts.onDone) opts.onDone(true); } else state.textContent = (r && r.error) || "지우지 못했어요.";
        });
      });
      acts.appendChild(del);
    }
    history(histBox, opts, function () { return id; });
    // 화면을 떠날 때 저장 안 한 내용이 있으면 저장
    window.addEventListener("pagehide", function () { if (dirty) run(); });
    return { flush: run };
  }

  /** 쓰는 표 바로 밑 "이전 컨설팅" 탭 (원장님 2026-12-16 "지금 작성하면서 이전에 적었던 컨설팅을 탭으로 직관적으로").
      홈페이지에 쓴 기록(지금 쓰는 것 빼고) → 원장님 구글시트 기록(위가 최신) 순서, 처음엔 가장 최근 것이 열려 있음. 보기만. */
  function history(box, opts, curId) {
    function draw(r) {
      box.textContent = "";
      if (!r || !r.ok) return;
      var tabs = [], cur = curId();
      (r.items || []).forEach(function (n) {
        if (cur && n.id === cur) return;
        tabs.push({ label: dayText(n.day), src: "홈페이지", show: function (pane) { pane.appendChild(window.LeeshGrid.view(n.sheet)); } });
      });
      (r.sheets || []).forEach(function (d) {
        var rows = d.rows || [], head = d.head || [], gone = d.section === "퇴원";
        rows.filter(function (row) { return String(row[0] || "").trim(); }).forEach(function (row) {
          tabs.push({ label: String(row[0]).trim(), src: gone ? "시트 · 퇴원 탭" : "시트", show: function (pane) {
            var c = el("article", "rv tch__rv cs__card");
            row.forEach(function (v, k) {
              if (!k || !v) return;
              c.appendChild(el("p", "rv__label", head[k] || FIELDS[k] || "칸 " + (k + 1)));
              c.appendChild(el("p", "rv__text", v));
            });
            pane.appendChild(c);
          } });
        });
        var extra = rows.filter(function (row) { return !String(row[0] || "").trim() && row.some(Boolean); });
        if (extra.length) tabs.push({ label: "📎 시트 메모", src: "시트", show: function (pane) {
          var c = el("article", "rv tch__rv cs__card");
          c.appendChild(el("p", "rv__text", extra.map(function (row) { return row.filter(Boolean).join(" · "); }).join("\n")));
          pane.appendChild(c);
        } });
      });
      var h = el("p", "cn__histhead");
      h.appendChild(el("strong", null, "📚 " + (opts.name || "") + " 이전 컨설팅 " + tabs.filter(function (t) { return t.label.indexOf("📎") !== 0; }).length + "번"));
      if (tabs.length) h.appendChild(el("span", "sys-note", "탭을 누르면 그 컨설팅이 아래에 보여요 · 보기만"));
      box.appendChild(h);
      if (!tabs.length) { box.appendChild(el("p", "sys-note", "이전에 적은 컨설팅이 없어요. 이번이 처음이에요.")); return; }
      var bar = el("div", "cn__htabs"), pane = el("div", "cn__hpane");
      var btns = tabs.map(function (t, i) {
        var b = el("button", "cn__htab");
        b.type = "button";
        b.appendChild(el("span", null, t.label));
        b.appendChild(el("small", null, i === 0 ? t.src + " · 가장 최근" : t.src));
        b.addEventListener("click", function () { pick(i); });
        bar.appendChild(b);
        return b;
      });
      function pick(i) {
        btns.forEach(function (b, k) { b.classList.toggle("is-on", k === i); });
        pane.textContent = "";
        tabs[i].show(pane);
      }
      box.appendChild(bar);
      box.appendChild(pane);
      pick(0);
    }
    if (opts.hist) { draw(opts.hist); return; }
    box.appendChild(el("p", "sys-note", "이전 컨설팅 불러오는 중…"));
    opts.call("consult_notes_of", { p_member: opts.member }).then(draw, function () { box.textContent = ""; });
  }

  /** 학생 한 명의 홈페이지 컨설팅 결과 목록 (+ 원장님 · 관리자는 새로 쓰기 · 고치기) */
  function list(box, opts) {
    box.textContent = "";
    box.classList.add("cn");
    box.appendChild(el("p", "sys-note", "컨설팅 결과 불러오는 중…"));
    opts.call("consult_notes_of", { p_member: opts.member }).then(function (r) {
      box.textContent = "";
      if (!r || !r.ok) { if (r && r.error) box.appendChild(el("p", "sys-note", r.error)); return; }
      var items = r.items || [], name = opts.name || r.name || "";
      var head = el("div", "cn__head");
      head.appendChild(el("strong", null, "✍️ 홈페이지에서 쓴 컨설팅 기록 " + items.length + "개"));
      box.appendChild(head);
      var pad = el("div", "cn__pad");
      if (r.write) {
        var add = btn("+ 새 기록 쓰기 (시트 순서)", "sys-btn sys-btn--ghost cn__add");
        add.addEventListener("click", function () { edit(pad, { call: opts.call, member: opts.member, name: name, pre: preOf(r, name), onDone: function () { list(box, opts); } }); });
        head.appendChild(add);
      }
      box.appendChild(pad);
      if (!items.length) box.appendChild(el("p", "sys-note", r.write ? "아직 홈페이지에서 쓴 기록이 없어요. 위 버튼을 누르면 시트와 같은 순서(" + FIELDS.join(" → ") + ")로 바로 쓸 수 있어요." : "아직 원장님이 쓴 컨설팅 결과가 없어요. 원장님이 결과를 쓰면 여기에 바로 보여요."));
      items.forEach(function (n, i) {
        var card = el("article", "cn__card");
        var h = el("p", "cn__cardhead");
        h.appendChild(el("b", null, dayText(n.day) + (n.when ? " · " + n.when.replace(/^\d+월 \d+일\([^)]*\) /, "") : "") + (n.kind ? " · " + n.kind : "")));
        if (i === 0) h.appendChild(el("span", "rv__tag", "가장 최근"));
        if (r.write) {
          var fix = btn("고치기", "sys-link");
          fix.addEventListener("click", function () { edit(card, { call: opts.call, member: opts.member, name: name, note: n, booking: n.booking ? { id: n.booking } : null, onDone: function () { list(box, opts); } }); });
          h.appendChild(fix);
          // 레슨 시트로 옮기기 (원장님 2026-12-10): 그 학생의 곡·자료 시트로 복사 · 담당 선생님 · 관리자만 보고 학생에게는 안 보임. 기록을 고치면 옮긴 시트도 따라 바뀜.
          var mv = btn(n.moved ? "📋 레슨 시트에 다시 옮기기" : "📋 레슨 시트로 옮기기", "sys-link cn__mv");
          var note = el("p", "cn__moved");
          var out = n.moved ? btn("레슨 시트에서 빼기", "sys-link cn__mvx") : null;
          var show = function (text) { note.textContent = text; note.hidden = !text; };
          show(n.moved ? "📋 레슨 시트(곡·자료)에 옮겨져 있어요 · 담당 선생님 · 관리자만 보고 학생에게는 안 보여요" + (n.moved.edited ? " · 선생님이 시트를 직접 고쳐서 지금은 그대로 두고 있어요 (다시 옮기면 이 기록으로 덮어요)" : "") : "");
          mv.addEventListener("click", function () {
            mv.disabled = true;
            opts.call("consult_to_sheet", { p_kind: "note", p_ref: n.id }).then(function (x) {
              mv.disabled = false;
              if (!x || !x.ok) { show("⚠️ " + ((x && x.error) || "옮기지 못했어요.")); return; }
              list(box, opts);
            }, function () { mv.disabled = false; show("⚠️ 연결이 끊겼어요. 다시 눌러 주세요."); });
          });
          h.appendChild(mv);
          if (out) {
            twice(out, "한 번 더 누르면 빼요", function () {
              opts.call("consult_sheet_remove", { p_kind: "note", p_ref: n.id }).then(function (x) {
                if (!x || !x.ok) { show("⚠️ " + ((x && x.error) || "빼지 못했어요.")); return; }
                list(box, opts);
              });
            });
            h.appendChild(out);
          }
          card.appendChild(h);
          card.appendChild(note);
          card.appendChild(window.LeeshGrid.view(n.sheet));
          box.appendChild(card);
          return;
        }
        card.appendChild(h);
        card.appendChild(window.LeeshGrid.view(n.sheet));
        box.appendChild(card);
      });
    }, function () { box.textContent = ""; });
  }

  /** 구글시트에서 가져온 기록 카드: "시간"이 적힌 줄 = 컨설팅 한 번, 시간이 빈 줄(아래에 붙여 둔 가사 · 메모)은 맨 아래 한 상자로 */
  function sheetCards(box, r) {
    var head = r.head || [], rows = r.rows || [];
    var real = rows.filter(function (row) { return String(row[0] || "").trim(); });
    var extra = rows.filter(function (row) { return !String(row[0] || "").trim(); });
    if (!real.length) box.appendChild(el("p", "book__empty", "아직 적힌 컨설팅이 없어요."));
    real.forEach(function (row, i) {
      var c = el("article", "rv tch__rv cs__card");
      var h = el("p", "rv__head");
      h.appendChild(el("b", null, row[0]));
      if (i === 0) h.appendChild(el("span", "rv__tag", "가장 최근"));
      c.appendChild(h);
      row.forEach(function (v, k) {
        if (!k || !v) return;
        c.appendChild(el("p", "rv__label", head[k] || FIELDS[k] || "칸 " + (k + 1)));
        c.appendChild(el("p", "rv__text", v));
      });
      box.appendChild(c);
    });
    if (extra.length) {
      var x = el("article", "rv tch__rv cs__card");
      var xh = el("p", "rv__head");
      xh.appendChild(el("b", null, "📎 시트 아래쪽에 적어 둔 메모"));
      x.appendChild(xh);
      x.appendChild(el("p", "rv__text", extra.map(function (row) { return row.filter(Boolean).join(" · "); }).join("\n")));
      box.appendChild(x);
    }
    return real.length;
  }

  window.LeeshConsultNote = { edit: edit, list: list, sheetCards: sheetCards, fields: FIELDS };
})();
