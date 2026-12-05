/* 상담 리스트 현황 (원장님 2026-12-05 "관리자 + 원장님만 보는 상담 리스트를 홈페이지에").
   예전엔 실장님 구글시트("상담 리스트", 달마다 탭)에 적던 것 → 그날 Claude가 전부 옮기고, 이제 여기서 적고 고쳐요.
   ① 달별 상담 (날짜 · 상담 방식 · 등록 · 이름 · 클래스 · 선생님 · 배정 · 메모) + 숫자
   ② 대기 명단 (원장님 대기 · 수석트레이너 대기 · 재대기, 끝나면 "취소 · 배정"으로)
   ③ 한눈에 (달마다 상담 · 등록 수)
   보는 사람 = 관리자(이메일 로그인) · 선생님 "원장님"만. 서버 consult_list_view · consult_log_save/delete · consult_wait_save/move/delete · consult_list_find.
   LeeshConsultList.render(box, call) — call(fn, args)는 서버 결과를 돌려주는 Promise. */
(function () {
  var DOW = ["일", "월", "화", "수", "목", "금", "토"];
  var KINDS = ["방문", "전화", "바로등록", "카톡", "채널", "기존학생", "대기자"];
  var REGS = ["O", "X", "대기", "취소", "잠수"];
  var CLASSES = ["오디션반", "오디션심화반", "입시반", "전문반", "취미반", "온라인오디션반", "기본기단과반"];
  var LISTS = [["원장님", "👑 원장님 대기"], ["수석트레이너", "🎤 수석트레이너 대기"], ["재대기", "🔁 재대기 (시간 안 맞음)"]];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls) { var b = el("button", cls || "sys-link", text); b.type = "button"; return b; }
  function kstToday() { var k = new Date(Date.now() + 9 * 3600000); return k.toISOString().slice(0, 10); }
  function dayText(d) {
    if (!d) return "";
    var p = d.split("-"), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return Number(p[1]) + "/" + Number(p[2]) + " (" + DOW[dt.getUTCDay()] + ")";
  }
  function monthText(m) { var p = String(m || "").split("-"); return p.length === 2 ? p[0] + "년 " + Number(p[1]) + "월" : m; }
  function shiftMonth(m, n) {
    var p = m.split("-"), y = +p[0], mo = +p[1] - 1 + n;
    y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
    return y + "-" + (mo < 9 ? "0" : "") + (mo + 1);
  }
  function pct(a, b) { return b ? Math.round(a * 100 / b) + "%" : "-"; }
  // 통계용으로 이름 다듬기: "윤지쌤배정" → "윤지", "방문(네이버)" → "방문"
  function who(t) { return String(t || "").replace(/(쌤|썜|선생님|T)?\s*배정$/, "").replace(/\s*(쌤|썜|선생님)$/, "").trim() || "(비어 있음)"; }
  function kindKey(k) {
    k = String(k || "");
    if (/바로\s*(등록|결제)/.test(k)) return "바로등록";
    if (/^방문/.test(k)) return "방문";
    if (/^전화/.test(k)) return "전화";
    if (/카톡|채널/.test(k)) return "카톡 · 채널";
    if (/상담|대기|기존/.test(k)) return "지난 상담 · 대기 · 기존";
    return k || "(비어 있음)";
  }
  function classKey(c) {
    c = String(c || "");
    if (/심화/.test(c)) return "오디션심화반";
    if (/온라인/.test(c)) return "온라인";
    if (/오디션|옫션/.test(c)) return "오디션반";
    if (/입시/.test(c)) return "입시반";
    if (/전문|뮤지션/.test(c)) return "전문반";
    if (/취미/.test(c)) return "취미반";
    return c || "(비어 있음)";
  }
  function count(items, fn) {
    var m = {};
    items.forEach(function (it) { var k = fn(it); m[k] = m[k] || { n: 0, reg: 0 }; m[k].n++; if (it.state === "등록") m[k].reg++; });
    return Object.keys(m).map(function (k) { return { k: k, n: m[k].n, reg: m[k].reg }; }).sort(function (a, b) { return b.n - a.n; });
  }
  function datalist(id, vals) {
    var d = el("datalist"); d.id = id;
    vals.forEach(function (v) { var o = el("option"); o.value = v; d.appendChild(o); });
    return d;
  }
  function field(label, input, wide) {
    var w = el("label", "cl__f" + (wide ? " cl__f--wide" : ""));
    w.appendChild(el("span", "cl__fl", label));
    w.appendChild(input);
    return w;
  }
  function inp(type, val, list, max) {
    var i = el("input", "sys-input");
    i.type = type; i.value = val || "";
    if (list) i.setAttribute("list", list);
    if (max) i.maxLength = max;
    return i;
  }
  function area(val, max) { var t = el("textarea", "sys-input cl__memo"); t.value = val || ""; t.maxLength = max; t.rows = 2; return t; }
  function twice(b, label, fn) {
    var armed = false, t;
    b.addEventListener("click", function () {
      if (!armed) { armed = true; b.textContent = "한 번 더 누르면 " + label; clearTimeout(t); t = setTimeout(function () { armed = false; b.textContent = label; }, 4000); return; }
      clearTimeout(t); fn();
    });
  }
  function regBadge(it) {
    var s = el("span", "cl__reg cl__reg--" + (it.state === "등록" ? "yes" : it.state === "안 함" ? "no" : "wait"), it.reg || "미정");
    s.title = it.state;
    return s;
  }

  function render(box, call, st) {
    st = st || { view: "month", month: null, q: "" };
    box.textContent = "";
    box.classList.add("cl");
    var msg = el("p", "sys-msg", "불러오는 중…");
    box.appendChild(msg);
    call("consult_list_view", { p_month: st.month }).then(function (d) {
      if (!d || !d.ok) { msg.textContent = (d && d.error) || "불러오지 못했어요."; return; }
      st.month = d.month;
      st.data = d;
      draw(box, call, st);
    }, function () { msg.textContent = "연결이 원활하지 않아요. 잠시 뒤 다시 열어 주세요."; });
  }

  function draw(box, call, st) {
    var d = st.data;
    box.textContent = "";
    // 위: 보기 고르기 + 찾기
    var top = el("div", "cl__top");
    [["month", "📅 달별 상담"], ["wait", "⏳ 대기 명단"], ["all", "📊 한눈에"]].forEach(function (v) {
      var b = btn(v[1], "cl__tab" + (st.view === v[0] ? " is-on" : ""));
      b.setAttribute("aria-pressed", st.view === v[0] ? "true" : "false");
      b.addEventListener("click", function () { st.view = v[0]; st.found = null; draw(box, call, st); });
      top.appendChild(b);
    });
    var find = el("form", "cl__find");
    var fq = inp("search", st.q, null, 40); fq.placeholder = "이름 찾기 (모든 달)"; fq.setAttribute("aria-label", "이름 찾기");
    var fb = el("button", "sys-btn sys-btn--sm", "찾기"); fb.type = "submit";
    find.appendChild(fq); find.appendChild(fb);
    find.addEventListener("submit", function (e) {
      e.preventDefault();
      st.q = fq.value.trim();
      if (!st.q) { st.found = null; draw(box, call, st); return; }
      call("consult_list_find", { p_q: st.q }).then(function (r) {
        if (!r || !r.ok) { alert((r && r.error) || "찾지 못했어요."); return; }
        st.found = r; draw(box, call, st);
      });
    });
    top.appendChild(find);
    box.appendChild(top);
    box.appendChild(el("p", "cl__who", "🔒 관리자 · 원장님만 보는 화면이에요. 학생 · 학부모 · 다른 선생님에게는 안 보여요. 전화번호는 적지 마세요 (적어도 저장할 때 가려져요)."));

    // 보기마다 쓰는 고르기 목록 (그동안 적힌 선생님 이름)
    var tset = {};
    (d.items || []).forEach(function (it) { if (it.teacher) tset[it.teacher] = 1; });
    box.appendChild(datalist("clKinds", KINDS));
    box.appendChild(datalist("clRegs", REGS));
    box.appendChild(datalist("clClasses", CLASSES));
    box.appendChild(datalist("clTeachers", Object.keys(tset)));

    if (st.found) { drawFound(box, call, st); return; }
    if (st.view === "month") drawMonth(box, call, st);
    else if (st.view === "wait") drawWaits(box, call, st);
    else drawAll(box, call, st);
  }

  /* ① 달별 상담 */
  function drawMonth(box, call, st) {
    var d = st.data, items = d.items || [];
    var bar = el("div", "cl__mbar");
    var prev = btn("◀", "sys-btn sys-btn--sm"), next = btn("▶", "sys-btn sys-btn--sm");
    prev.setAttribute("aria-label", "앞 달"); next.setAttribute("aria-label", "다음 달");
    var sel = el("select", "sys-input cl__msel");
    sel.setAttribute("aria-label", "달 고르기");
    var ms = (d.months || []).map(function (m) { return m.month; });
    var now = kstToday().slice(0, 7);
    if (ms.indexOf(now) < 0) ms.unshift(now);
    if (ms.indexOf(st.month) < 0) ms.push(st.month);
    ms.sort().reverse();
    ms.forEach(function (m) {
      var info = (d.months || []).filter(function (x) { return x.month === m; })[0];
      var o = el("option", null, monthText(m) + (info ? " · " + info.n + "건" : ""));
      o.value = m; if (m === st.month) o.selected = true; sel.appendChild(o);
    });
    prev.addEventListener("click", function () { st.month = shiftMonth(st.month, -1); render(box, call, st); });
    next.addEventListener("click", function () { st.month = shiftMonth(st.month, 1); render(box, call, st); });
    sel.addEventListener("change", function () { st.month = sel.value; render(box, call, st); });
    bar.appendChild(prev); bar.appendChild(sel); bar.appendChild(next);
    var add = btn("+ 새 상담 적기", "sys-btn sys-btn--sm cl__add");
    bar.appendChild(add);
    box.appendChild(bar);

    // 숫자
    var reg = items.filter(function (x) { return x.state === "등록"; }).length;
    var no = items.filter(function (x) { return x.state === "안 함"; }).length;
    var sum = el("div", "cl__sum");
    [[items.length, "상담"], [reg, "등록 (" + pct(reg, items.length) + ")"], [no, "등록 안 함"], [items.length - reg - no, "대기 · 미정"]].forEach(function (s, i) {
      var c = el("div", "cl__num" + (i === 1 ? " cl__num--reg" : ""));
      c.appendChild(el("b", null, String(s[0])));
      c.appendChild(el("span", null, s[1]));
      sum.appendChild(c);
    });
    box.appendChild(sum);
    if (items.length) {
      var br = el("div", "cl__break");
      [["상담 방식", function (x) { return kindKey(x.kind); }], ["클래스", function (x) { return classKey(x.class); }], ["선생님", function (x) { return who(x.teacher); }]].forEach(function (g) {
        var line = el("p", "cl__bline");
        line.appendChild(el("b", null, g[0] + " "));
        count(items, g[1]).slice(0, 8).forEach(function (c) {
          line.appendChild(el("span", "cl__chip", c.k + " " + c.n + (c.reg ? " · 등록 " + c.reg : "")));
        });
        br.appendChild(line);
      });
      box.appendChild(br);
    }

    var formBox = el("div");
    box.appendChild(formBox);
    add.addEventListener("click", function () {
      logForm(formBox, call, null, st, function () { render(box, call, st); });
      formBox.scrollIntoView({ block: "nearest" });
    });

    if (!items.length) { box.appendChild(el("p", "book__empty", monthText(st.month) + "에 적힌 상담이 없어요.")); return; }
    box.appendChild(logTable(items, call, st, box, false));
  }

  function logTable(items, call, st, box, showMonth) {
    var wrap = el("div", "cl__wrap");
    var t = el("table", "cl__tbl");
    var head = ["#", "날짜", "상담", "등록", "이름", "클래스", "선생님", "배정 · 메모"];
    if (showMonth) head.splice(1, 0, "달");
    var tr = el("tr"); head.forEach(function (h) { tr.appendChild(el("th", null, h)); });
    var th = el("thead"); th.appendChild(tr); t.appendChild(th);
    var tb = el("tbody");
    items.forEach(function (it, i) {
      var r = el("tr", "cl__row");
      r.tabIndex = 0;
      r.title = "눌러서 고치기";
      var cells = [String(i + 1), it.day ? dayText(it.day) : "", it.kind, regBadge(it), it.name, it.class, it.teacher,
                   [it.assign, it.memo].filter(Boolean).join(" · ")];
      if (showMonth) cells.splice(1, 0, monthText(it.month));
      cells.forEach(function (c, j) {
        var td = el("td", j === cells.length - 1 ? "cl__note" : null);
        if (c && c.nodeType) td.appendChild(c); else td.textContent = c || "";
        if (head[j] === "이름") td.className = "cl__name";
        r.appendChild(td);
      });
      var open = function () {
        var nx = r.nextSibling;
        if (nx && nx.classList.contains("cl__editrow")) { nx.remove(); return; }
        var er = el("tr", "cl__editrow"), td = el("td"); td.colSpan = head.length;
        er.appendChild(td); r.parentNode.insertBefore(er, r.nextSibling);
        logForm(td, call, it, st, function () { st.found ? refind(box, call, st) : render(box, call, st); });
      };
      r.addEventListener("click", open);
      r.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
      tb.appendChild(r);
    });
    t.appendChild(tb); wrap.appendChild(t);
    return wrap;
  }

  function logForm(holder, call, it, st, done) {
    holder.textContent = "";
    var f = el("form", "cl__form");
    f.appendChild(el("p", "cl__ftitle", it ? "✏️ " + it.name + " 상담 고치기" : "✏️ 새 상담 적기"));
    var day = inp("date", it ? it.day : (st.month === kstToday().slice(0, 7) ? kstToday() : st.month + "-01"));
    var kind = inp("text", it ? it.kind : "", "clKinds", 60);
    var reg = inp("text", it ? it.reg : "", "clRegs", 200);
    var name = inp("text", it ? it.name : "", null, 40); name.required = true;
    var cls = inp("text", it ? it.class : "", "clClasses", 60);
    var tch = inp("text", it ? it.teacher : "", "clTeachers", 40);
    var asg = inp("text", it ? it.assign : "", null, 300);
    var memo = area(it ? it.memo : "", 1000);
    var g = el("div", "cl__grid");
    g.appendChild(field("상담 날짜", day));
    g.appendChild(field("상담 방식", kind));
    g.appendChild(field("이름 *", name));
    g.appendChild(field("클래스", cls));
    g.appendChild(field("등록 (O · X · 대기…)", reg));
    g.appendChild(field("선생님", tch));
    g.appendChild(field("배정 (예: 11/18 등록)", asg, true));
    g.appendChild(field("메모", memo, true));
    f.appendChild(g);
    if (it && it.month && it.day && it.day.slice(0, 7) !== it.month) {
      f.appendChild(el("p", "cl__hint", "※ 이 상담은 " + monthText(it.month) + " 목록에 있어요 (시트에서 그 달 탭에 있던 것). 날짜를 바꾸면 바뀐 날짜의 달로 옮겨져요."));
    }
    var row = el("div", "cl__btns");
    var save = el("button", "sys-btn", it ? "저장" : "적기"); save.type = "submit";
    row.appendChild(save);
    var cancel = btn("닫기"); cancel.addEventListener("click", function () { holder.textContent = ""; if (holder.parentNode && holder.parentNode.classList.contains("cl__editrow")) holder.parentNode.remove(); });
    row.appendChild(cancel);
    if (it) {
      var del = btn("지우기", "sys-link cl__del");
      twice(del, "지우기", function () {
        call("consult_log_delete", { p_id: it.id }).then(function (r) { if (r && r.ok) done(); else msg.textContent = (r && r.error) || "지우지 못했어요."; });
      });
      row.appendChild(del);
    }
    f.appendChild(row);
    var msg = el("p", "sys-msg"); msg.setAttribute("role", "status"); f.appendChild(msg);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!name.value.trim()) { msg.textContent = "이름을 적어 주세요."; name.focus(); return; }
      save.disabled = true; msg.textContent = "저장하는 중…";
      var keepMonth = it && it.day === day.value ? it.month : null;
      call("consult_log_save", { p_id: it ? it.id : null, p_row: {
        day: day.value, month: keepMonth, kind: kind.value, reg: reg.value, name: name.value, class: cls.value,
        teacher: tch.value, assign: asg.value, memo: memo.value } }).then(function (r) {
        save.disabled = false;
        if (!r || !r.ok) { msg.textContent = (r && r.error) || "저장하지 못했어요."; return; }
        if (!it && r.item && r.item.month) st.month = r.item.month;
        done();
      }, function () { save.disabled = false; msg.textContent = "연결이 원활하지 않아요. 다시 눌러 주세요."; });
    });
    holder.appendChild(f);
    if (!it) name.focus();
  }

  /* ② 대기 명단 */
  function drawWaits(box, call, st) {
    var waits = st.data.waits || [];
    var bar = el("div", "cl__mbar");
    var add = btn("+ 대기 추가", "sys-btn sys-btn--sm cl__add");
    bar.appendChild(el("span", "cl__wsum", "지금 대기 " + waits.filter(function (w) { return !w.done; }).length + "명"));
    bar.appendChild(add);
    box.appendChild(bar);
    var formBox = el("div"); box.appendChild(formBox);
    add.addEventListener("click", function () { waitForm(formBox, call, null, st, function () { render(box, call, st); }); });

    LISTS.forEach(function (L) {
      var rows = waits.filter(function (w) { return w.list === L[0] && !w.done; });
      var sec = el("section", "cl__wsec");
      sec.appendChild(el("h4", "cl__wh", L[1] + " · " + rows.length + "명"));
      if (!rows.length) sec.appendChild(el("p", "book__empty", "대기 중인 사람이 없어요."));
      else sec.appendChild(waitTable(rows, call, st, box, false));
      box.appendChild(sec);
    });
    var ended = waits.filter(function (w) { return w.done; });
    var det = el("details", "cl__ended");
    det.appendChild(el("summary", null, "✔️ 취소 · 배정으로 끝난 줄 " + ended.length + "개"));
    if (ended.length) det.appendChild(waitTable(ended, call, st, box, true));
    box.appendChild(det);
  }

  function waitTable(rows, call, st, box, ended) {
    var wrap = el("div", "cl__wrap");
    var t = el("table", "cl__tbl cl__tbl--wait");
    var head = ["#", "날짜", "이름", "클래스", "진행상황", "희망 시간", "메모", ""];
    if (ended) head.splice(1, 0, "명단");
    var tr = el("tr"); head.forEach(function (h) { tr.appendChild(el("th", null, h)); });
    var th = el("thead"); th.appendChild(tr); t.appendChild(th);
    var tb = el("tbody");
    rows.forEach(function (w, i) {
      var r = el("tr", "cl__row");
      var cells = [String(i + 1), w.day ? dayText(w.day) + (w.day.slice(0, 4) !== kstToday().slice(0, 4) ? " '" + w.day.slice(2, 4) : "") : "", w.name, w.class, w.status, w.hope, w.memo];
      if (ended) cells.splice(1, 0, w.list);
      cells.forEach(function (c, j) {
        var td = el("td", head[j] === "이름" ? "cl__name" : head[j] === "메모" || head[j] === "희망 시간" ? "cl__note" : null, c || "");
        r.appendChild(td);
      });
      var act = el("td", "cl__act");
      if (!ended) {
        var up = btn("▲", "cl__mv"), dn = btn("▼", "cl__mv");
        up.setAttribute("aria-label", w.name + " 위로"); dn.setAttribute("aria-label", w.name + " 아래로");
        if (i === 0) up.disabled = true;
        if (i === rows.length - 1) dn.disabled = true;
        [[up, -1], [dn, 1]].forEach(function (p) {
          p[0].addEventListener("click", function (e) {
            e.stopPropagation();
            call("consult_wait_move", { p_id: w.id, p_dir: p[1] }).then(function () { render(box, call, st); });
          });
          act.appendChild(p[0]);
        });
      }
      r.appendChild(act);
      r.title = "눌러서 고치기";
      r.tabIndex = 0;
      var open = function (e) {
        if (e && e.target && e.target.closest("button")) return;
        var nx = r.nextSibling;
        if (nx && nx.classList.contains("cl__editrow")) { nx.remove(); return; }
        var er = el("tr", "cl__editrow"), td = el("td"); td.colSpan = head.length;
        er.appendChild(td); r.parentNode.insertBefore(er, r.nextSibling);
        waitForm(td, call, w, st, function () { st.found ? refind(box, call, st) : render(box, call, st); });
      };
      r.addEventListener("click", open);
      r.addEventListener("keydown", function (e) { if (e.key === "Enter") open(e); });
      tb.appendChild(r);
    });
    t.appendChild(tb); wrap.appendChild(t);
    return wrap;
  }

  function waitForm(holder, call, w, st, done) {
    holder.textContent = "";
    var f = el("form", "cl__form");
    f.appendChild(el("p", "cl__ftitle", w ? "✏️ " + w.name + " 대기 고치기" : "✏️ 대기 추가"));
    var list = el("select", "sys-input");
    LISTS.forEach(function (L) { var o = el("option", null, L[1]); o.value = L[0]; if (w && w.list === L[0]) o.selected = true; list.appendChild(o); });
    var day = inp("date", w ? w.day : kstToday());
    var name = inp("text", w ? w.name : "", null, 40); name.required = true;
    var cls = inp("text", w ? w.class : "", "clClasses", 60);
    var status = inp("text", w ? w.status : "", null, 100);
    var hope = inp("text", w ? w.hope : "", null, 300);
    var memo = area(w ? w.memo : "", 1000);
    var g = el("div", "cl__grid");
    g.appendChild(field("명단", list));
    g.appendChild(field("날짜", day));
    g.appendChild(field("이름 *", name));
    g.appendChild(field("클래스", cls));
    g.appendChild(field("진행상황 (예: 대기 · 윤지쌤(퇴원))", status, true));
    g.appendChild(field("희망 요일 · 시간", hope, true));
    g.appendChild(field("메모 (예: 11/10 윤지쌤 화 6시20분 문자안내)", memo, true));
    f.appendChild(g);
    var endBox = el("label", "cl__check");
    var end = el("input"); end.type = "checkbox"; end.checked = !!(w && w.done);
    endBox.appendChild(end);
    endBox.appendChild(document.createTextNode(" 끝남 (취소 · 배정으로 옮기기)"));
    f.appendChild(endBox);
    var row = el("div", "cl__btns");
    var save = el("button", "sys-btn", w ? "저장" : "추가"); save.type = "submit";
    row.appendChild(save);
    var cancel = btn("닫기"); cancel.addEventListener("click", function () { holder.textContent = ""; if (holder.parentNode && holder.parentNode.classList.contains("cl__editrow")) holder.parentNode.remove(); });
    row.appendChild(cancel);
    if (w) {
      var del = btn("지우기", "sys-link cl__del");
      twice(del, "지우기", function () {
        call("consult_wait_delete", { p_id: w.id }).then(function (r) { if (r && r.ok) done(); else msg.textContent = (r && r.error) || "지우지 못했어요."; });
      });
      row.appendChild(del);
    }
    f.appendChild(row);
    var msg = el("p", "sys-msg"); msg.setAttribute("role", "status"); f.appendChild(msg);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!name.value.trim()) { msg.textContent = "이름을 적어 주세요."; name.focus(); return; }
      save.disabled = true; msg.textContent = "저장하는 중…";
      call("consult_wait_save", { p_id: w ? w.id : null, p_row: {
        list: list.value, done: end.checked, day: day.value, name: name.value, class: cls.value,
        status: status.value, hope: hope.value, memo: memo.value } }).then(function (r) {
        save.disabled = false;
        if (!r || !r.ok) { msg.textContent = (r && r.error) || "저장하지 못했어요."; return; }
        done();
      }, function () { save.disabled = false; msg.textContent = "연결이 원활하지 않아요. 다시 눌러 주세요."; });
    });
    holder.appendChild(f);
    if (!w) name.focus();
  }

  /* ③ 한눈에 (달마다) */
  function drawAll(box, call, st) {
    var ms = (st.data.months || []).slice();
    if (!ms.length) { box.appendChild(el("p", "book__empty", "아직 적힌 상담이 없어요.")); return; }
    var max = Math.max.apply(null, ms.map(function (m) { return m.n; }));
    // 해마다 합계
    var years = {};
    ms.forEach(function (m) { var y = m.month.slice(0, 4); years[y] = years[y] || { n: 0, reg: 0 }; years[y].n += m.n; years[y].reg += m.reg; });
    var ys = el("div", "cl__sum");
    Object.keys(years).sort().reverse().forEach(function (y) {
      var c = el("div", "cl__num");
      c.appendChild(el("b", null, String(years[y].n)));
      c.appendChild(el("span", null, y + "년 상담 · 등록 " + years[y].reg + " (" + pct(years[y].reg, years[y].n) + ")"));
      ys.appendChild(c);
    });
    box.appendChild(ys);
    box.appendChild(el("p", "cl__hint", "막대 = 상담 수, 진한 부분 = 등록. 달을 누르면 그 달 상담 목록으로 가요."));
    var list = el("div", "cl__bars");
    ms.forEach(function (m) {
      var r = btn("", "cl__bar");
      r.appendChild(el("span", "cl__bm", monthText(m.month)));
      var track = el("span", "cl__bt");
      var all = el("span", "cl__ba"); all.style.width = (m.n * 100 / max) + "%";
      var reg = el("span", "cl__br"); reg.style.width = (m.n ? m.reg * 100 / m.n : 0) + "%";
      all.appendChild(reg); track.appendChild(all);
      r.appendChild(track);
      r.appendChild(el("span", "cl__bn", m.n + "건 · 등록 " + m.reg + " (" + pct(m.reg, m.n) + ")"));
      r.addEventListener("click", function () { st.view = "month"; st.month = m.month; render(box, call, st); });
      list.appendChild(r);
    });
    box.appendChild(list);
  }

  /* 찾기 결과 */
  function refind(box, call, st) {
    call("consult_list_find", { p_q: st.q }).then(function (r) { if (r && r.ok) { st.found = r; draw(box, call, st); } else render(box, call, st); });
  }
  function drawFound(box, call, st) {
    var r = st.found;
    var bar = el("div", "cl__mbar");
    bar.appendChild(el("b", null, "「" + st.q + "」 찾은 결과 · 상담 " + r.items.length + "건 · 대기 명단 " + r.waits.length + "줄"));
    var back = btn("✕ 찾기 닫기"); back.addEventListener("click", function () { st.found = null; st.q = ""; draw(box, call, st); });
    bar.appendChild(back);
    box.appendChild(bar);
    if (r.items.length) box.appendChild(logTable(r.items, call, st, box, true));
    if (r.waits.length) {
      box.appendChild(el("h4", "cl__wh", "대기 명단"));
      box.appendChild(waitTable(r.waits, call, st, box, true));
    }
    if (!r.items.length && !r.waits.length) box.appendChild(el("p", "book__empty", "찾은 것이 없어요."));
  }

  window.LeeshConsultList = { render: function (box, call) { render(box, call); } };
})();
