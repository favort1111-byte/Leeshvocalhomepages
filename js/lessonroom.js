/* 레슨실 예약 (원장님 2026-11-24): 레슨실 A1~A4는 선생님 · 관리자만. 시트 "레슨실 예약" · "수업방관리"를 홈페이지로.
   정규 = 매주 같은 요일 · 시간 · 방 (퇴원 전까지) · 보강 = 그날 한 번. 10분 단위, 24시간.
   LeeshLessonRoom.render(box, call) — call(fn, args)는 서버 결과({ ok, ... })를 돌려주는 Promise.
   선생님 화면(teacher.html "🎹 레슨실")과 관리자 화면(레슨실 탭)이 같이 씀. 서버 lesson_room_view · book · cancel · move. */
(function () {
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var ROW = 14; // 10분 한 칸의 높이(px)

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls) { var b = el("button", cls || "sys-btn", text); b.type = "button"; return b; }
  function addDays(d, n) { var t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function nowMinKst() { var k = new Date(Date.now() + 9 * 3600000); return k.getUTCHours() * 60 + k.getUTCMinutes(); }
  function todayKst() { return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); }
  function wdOf(d) { return new Date(d + "T00:00:00Z").getUTCDay(); }
  function monday(d) { return addDays(d, -((wdOf(d) + 6) % 7)); }
  function md(d) { return Number(d.slice(5, 7)) + "/" + Number(d.slice(8, 10)) + "(" + WD[wdOf(d)] + ")"; }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function say(node, text, kind) { node.textContent = text || ""; node.className = "sys-msg" + (kind ? " sys-msg--" + kind : ""); }
  // 두 번 눌러야 하는 버튼 (취소 · 빼기)
  function arm(b, warn, fn) {
    var text = b.textContent, armed = false, timer = null;
    b.addEventListener("click", function () {
      if (!armed) { armed = true; b.textContent = warn; timer = setTimeout(function () { armed = false; b.textContent = text; }, 4000); return; }
      clearTimeout(timer); armed = false; b.textContent = text; fn();
    });
  }
  function field(label, input, hint) {
    var f = el("label", "sys-field lr__field");
    f.appendChild(el("span", null, label));
    f.appendChild(input);
    if (hint) f.appendChild(hint);
    return f;
  }
  function select(options, value) {
    var s = el("select");
    options.forEach(function (o) { var x = el("option", null, o[1]); x.value = o[0]; s.appendChild(x); });
    if (value != null) s.value = String(value);
    return s;
  }
  function timeSelects(min) {
    var h = select(Array.from({ length: 24 }, function (_, i) { return [i, String(i).padStart(2, "0") + "시"]; }), Math.floor((min || 600) / 60));
    var m = select([0, 10, 20, 30, 40, 50].map(function (i) { return [i, String(i).padStart(2, "0") + "분"]; }), (min || 600) % 60);
    var wrap = el("span", "lr__time");
    wrap.appendChild(h); wrap.appendChild(m);
    return { node: wrap, value: function () { return hhmm(Number(h.value) * 60 + Number(m.value)); } };
  }
  function minutesSelect(v) {
    var o = [];
    for (var i = 10; i <= 120; i += 10) o.push([i, i % 60 === 0 ? i / 60 + "시간" : i > 60 ? Math.floor(i / 60) + "시간 " + (i % 60) + "분" : i + "분"]);
    return select(o, v || 50);
  }

  function render(box, call) {
    var st = { from: monday(todayKst()), day: todayKst(), mode: "week", data: null, free: true };
    box.textContent = "";
    box.classList.add("lr");
    var note = el("p", "lr__sim");
    note.hidden = true;
    var miss = el("div", "lr__miss");
    miss.hidden = true;
    var autoBox = el("details", "lr__auto");
    autoBox.hidden = true;
    var swapBox = el("div", "lr__swaps");
    swapBox.hidden = true;
    var nav = el("div", "lr__nav");
    var prev = btn("◀ 지난주", "sys-btn sys-btn--ghost lr__step");
    var week = el("b", "lr__week-label");
    var next = btn("다음 주 ▶", "sys-btn sys-btn--ghost lr__step");
    var today = btn("오늘", "sys-btn sys-btn--ghost lr__step");
    var pick = el("input", "lr__pick");
    pick.type = "date";
    pick.setAttribute("aria-label", "날짜로 가기");
    var modes = el("div", "lr__modes");
    var mDay = btn("하루 보기", "lr__mode"), mWeek = btn("주간 표", "lr__mode"), mFree = btn("⏰ 빈 시간", "lr__mode");
    modes.appendChild(mDay); modes.appendChild(mWeek); modes.appendChild(mFree);
    var add = btn("+ 새 예약", "sys-btn lr__add");
    var shoot = btn("🎬 촬영 예약", "sys-btn sys-btn--ghost lr__shootbtn"); // 릴스 등 촬영 (2027-01-02): 학생 없이 방만
    // 관리자 · 원장님: 선생님 고르기 (고른 선생님 수업만 진하게, 나머지는 흐리게 — 빈 시간 계산은 그대로)
    var who_ = el("select", "lr__tfilter");
    who_.setAttribute("aria-label", "선생님 고르기");
    who_.hidden = true;
    who_.addEventListener("change", function () { st.tf = who_.value; drawDays(); if (st.mode === "day") drawDay(); else drawWeek(); });
    [prev, week, next, today, pick, modes, who_, add, shoot].forEach(function (n) { nav.appendChild(n); });
    var days = el("div", "lr__days");
    var panel = el("div", "lr__panel");
    panel.hidden = true;
    var body = el("div", "lr__body");
    var toast = el("p", "sys-msg lr__toast");
    [swapBox, note, miss, autoBox, nav, days, toast, panel, body].forEach(function (n) { box.appendChild(n); });

    function load() {
      body.textContent = "";
      body.appendChild(el("p", "sys-note", "불러오는 중…"));
      return call("lesson_room_view", { p_from: st.from, p_days: 7 }).then(function (d) {
        body.textContent = "";
        if (!d || !d.ok) { body.appendChild(el("p", "sys-msg sys-msg--error", (d && d.error) || "불러오지 못했어요.")); return; }
        st.data = d;
        st.can = d.can_edit !== false;
        if (st.day < st.from || st.day > addDays(st.from, 6)) st.day = st.from;
        drawSwaps(d);
        drawNote(d);
        drawMiss(d);
        drawAuto(d);
        drawFilter(d);
        add.hidden = !st.can;
        shoot.hidden = !st.can;
        week.textContent = md(st.from) + " ~ " + md(addDays(st.from, 6));
        pick.value = st.day;
        mDay.classList.toggle("is-on", st.mode === "day");
        mWeek.classList.toggle("is-on", st.mode === "week");
        mFree.classList.toggle("is-on", st.mode === "free");
        mFree.textContent = d.director ? "⏰ 선생님 빈 시간" : "⏰ 내 근무 · 빈 시간";
        [prev, next, today, pick, week].forEach(function (n) { n.hidden = st.mode === "free"; });
        who_.hidden = !d.director || st.mode === "free";
        drawDays();
        if (st.mode === "day") drawDay(); else if (st.mode === "week") drawWeek(); else loadFree();
      });
    }
    // 🔁 서로 바꾸기 요청 (2027-01-02): 받은 것 = 수락 · 거절, 보낸 것 = 기다리는 중 · 취소, 관리자 · 원장님 = 모두
    function slotText(x) { return md(x.day) + " " + x.start + "~" + x.end + " " + x.room + (x.name ? " " + x.name : ""); }
    function drawSwaps(d) {
      var list = d.swaps || [];
      swapBox.textContent = "";
      swapBox.hidden = !list.length;
      if (!list.length) return;
      swapBox.appendChild(el("b", null, "🔁 레슨 시간 바꾸기 요청 " + list.length + "개"));
      list.forEach(function (r) {
        var c = el("div", "lr__swap" + (r.dir === "out" ? " is-out" : "")), once = r.mode === "once" ? "이번 한 번만" : "앞으로 계속";
        if (r.dir === "out") c.appendChild(el("p", null, "내가 보낸 요청 · " + once + " · 상대 선생님의 수락을 기다리고 있어요."));
        else c.appendChild(el("p", null, tname(r.from) + (r.dir === "all" && r.to ? " → " + tname(r.to) : "") + "의 요청 · " + once));
        var mineFirst = r.dir === "in" ? [r.b, r.a] : [r.a, r.b];
        c.appendChild(el("p", "lr__swap-slots", slotText(mineFirst[0]) + "  ↔  " + slotText(mineFirst[1]) + (r.dir === "in" ? " (" + tname(r.from) + " 수업)" : "")));
        if (r.memo) c.appendChild(el("p", "sys-note", "💬 " + r.memo));
        var row = el("div", "lr__acts"), m = el("p", "sys-msg");
        function decide(yes, ok) {
          row.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          say(m, "처리하는 중…");
          call("lesson_swap_decide", { p_id: r.id, p_yes: yes }).then(function (x) {
            if (!x || !x.ok) { row.querySelectorAll("button").forEach(function (b) { b.disabled = false; }); say(m, (x && x.error) || "하지 못했어요.", "error"); return; }
            done(ok);
          });
        }
        if (r.dir !== "out" || d.director) {
          var yes = btn("수락 · 서로 바꾸기");
          arm(yes, "한 번 더 누르면 바로 바뀌어요", function () { decide(true, "서로 바꿨어요."); });
          row.appendChild(yes);
        }
        var no = btn(r.dir === "out" ? "요청 취소" : "거절", "sys-link lr__danger");
        arm(no, r.dir === "out" ? "한 번 더 누르면 취소돼요" : "한 번 더 누르면 거절해요", function () { decide(false, r.dir === "out" ? "요청을 취소했어요." : "요청을 거절했어요. 수업은 그대로예요."); });
        row.appendChild(no);
        c.appendChild(row); c.appendChild(m);
        swapBox.appendChild(c);
      });
    }
    // 맨 위 안내: 선생님은 보기만(예약 시작 전) / 관리자는 열기 · 닫기 스위치
    function drawNote(d) {
      note.textContent = "";
      note.hidden = !!d.open && !d.admin;
      if (!st.can) {
        note.textContent = "👀 지금은 보기만 할 수 있어요. 레슨실 예약 · 바꾸기는 곧 시작해요. 그 전에 바꿀 일은 원장님 · 실장님께 말씀해 주세요.";
        return;
      }
      note.appendChild(el("span", null, d.open ? "✅ 선생님들도 레슨실을 예약 · 바꾸기 할 수 있어요." : "👀 선생님들은 지금 보기만 해요. 예약 · 바꾸기는 관리자 · 원장님만 돼요."));
      if (d.admin) {
        var sw = btn(d.open ? "다시 보기만으로" : "선생님 예약 열기", "sys-btn sys-btn--ghost lr__switch");
        arm(sw, d.open ? "한 번 더 누르면 선생님들은 다시 보기만 해요" : "한 번 더 누르면 선생님들이 바로 예약할 수 있어요", function () {
          call("admin_lesson_rooms_set", { p_open: !d.open }).then(function (r) {
            if (!r || !r.ok) { toast.textContent = (r && r.error) || "바꾸지 못했어요."; toast.className = "sys-msg sys-msg--error lr__toast"; return; }
            toast.textContent = r.open ? "선생님들께 레슨실 예약을 열었어요." : "선생님들은 다시 보기만 해요."; toast.className = "sys-msg sys-msg--ok lr__toast";
            load();
          });
        });
        note.appendChild(sw);
      }
    }
    // 재원생인데 정규 레슨실 예약이 없는 학생 (선생님 = 내 담당만, 관리자 · 원장님 = 전부): 다른 선생님이 빈방으로 알고 잡지 않게
    function drawMiss(d) {
      var list = d.missing || [], skipped = d.skipped || [];
      miss.textContent = "";
      miss.hidden = !list.length && !skipped.length;
      if (!list.length) { if (skipped.length) miss.appendChild(skipBox(skipped)); return; }
      miss.appendChild(el("b", null, (d.director ? "⚠️ 정규 레슨실 예약이 없는 재원생 " : "⚠️ 내 담당 학생 중 정규 레슨실 예약이 없는 학생 ") + list.length + "명"));
      miss.appendChild(el("span", "lr__miss-hint", "수업이 있으면 예약을 걸어 주세요. 안 걸면 다른 선생님이 빈방인 줄 알고 예약할 수 있어요." + (st.can ? " 이름을 누르면 바로 예약 칸이 열려요." : "")));
      var row = el("div", "lr__miss-row");
      list.forEach(function (m) {
        var label = (d.director && m.teacher ? (m.teacher === "원장님" ? "원장님" : m.teacher + "T") + " · " : "") + m.name
          + (m.makeup ? " (보강만)" : m.ended ? " (" + md(m.ended) + " 정규 끝)" : "");
        var c = btn(label, "lr__miss-chip");
        if (!st.can || !(st.data.students || []).some(function (x) { return x.id === m.id; })) c.disabled = true;
        else c.addEventListener("click", function () { openForm({ member: m.id, date: st.day }); });
        var wrap = el("span", "lr__miss-item");
        wrap.appendChild(c);
        if (d.director) {
          // 관리자 · 원장님: 레슨실을 안 쓰는 학생은 알림에서 빼기
          var x = btn("알림 빼기", "lr__miss-skip");
          x.title = m.name + " 학생을 매일 알림에서 빼요 (레슨실을 안 쓰는 학생일 때)";
          arm(x, "한 번 더 누르면 빼요", function () { skipSet(m.id, true); });
          wrap.appendChild(x);
        }
        row.appendChild(wrap);
      });
      miss.appendChild(row);
      if (skipped.length) miss.appendChild(skipBox(skipped));
    }
    function skipSet(id, on) {
      call("lesson_missing_skip_set", { p_member: id, p_skip: on, p_memo: null }).then(function (r) {
        if (!r || !r.ok) { toast.textContent = (r && r.error) || "바꾸지 못했어요."; toast.className = "sys-msg sys-msg--error lr__toast"; return; }
        toast.textContent = r.name + (r.skip ? " 학생을 알림에서 뺐어요." : " 학생을 다시 알림에 넣었어요.");
        toast.className = "sys-msg sys-msg--ok lr__toast";
        load();
      });
    }
    // 알림에서 뺀 학생 (관리자 · 원장님만, 접어 둠)
    function skipBox(list) {
      var det = el("details", "lr__miss-off");
      det.appendChild(el("summary", null, "알림에서 뺀 학생 " + list.length + "명"));
      var row = el("div", "lr__miss-row");
      list.forEach(function (m) {
        var wrap = el("span", "lr__miss-item");
        wrap.appendChild(el("span", "lr__miss-name", (m.teacher ? (m.teacher === "원장님" ? "원장님" : m.teacher + "T") + " · " : "") + m.name + (m.status && m.status !== "재원" ? " (" + m.status + ")" : "")));
        var back = btn("다시 알림", "lr__miss-skip");
        back.addEventListener("click", function () { skipSet(m.id, false); });
        wrap.appendChild(back);
        row.appendChild(wrap);
      });
      det.appendChild(row);
      return det;
    }
    // 관리자 · 원장님: 최근 30일 퇴원 · 휴원(시트 archive)으로 자동으로 끝난 레슨실 예약 — 잘못 끝난 게 없는지 확인용
    function drawAuto(d) {
      var list = d.auto_ends || [], wasOpen = autoBox.open;
      autoBox.textContent = "";
      autoBox.hidden = !list.length;
      if (!list.length) return;
      var back = list.filter(function (e) { return e.status === "재원" || e.status === "외부"; }).length;
      autoBox.appendChild(el("summary", null, "↩️ 최근 자동으로 끝난 예약 (30일) " + list.length + "건" + (back ? " · ⚠️ 지금 다시 재원 " + back + "건" : "")));
      autoBox.appendChild(el("p", "lr__hint", "시트 명단에서 종료보관 · 휴원보관으로 바뀐 학생의 레슨실 예약이에요. 시작한 정규는 전날까지로 끝내고(지난 기록은 남김), 아직 시작 전 정규 · 앞으로의 보강은 취소했어요. 다시 재원이 돼도 되살리지 않으니, 복귀한 학생은 선생님이 새로 예약해 주세요."));
      var wrap = el("div", "lr__mywrap"), t = el("table", "lr__mytbl"), hr = el("tr");
      ["처리한 때", "학생", "담당", "수업", "처리", "까닭"].forEach(function (h) { hr.appendChild(el("th", null, h)); });
      var th = el("thead"); th.appendChild(hr); t.appendChild(th);
      var tb = el("tbody");
      list.forEach(function (e) {
        var at = new Date(new Date(e.at).getTime() + 9 * 3600000).toISOString();
        var tr = el("tr", e.status === "재원" || e.status === "외부" ? "is-back" : "");
        [md(at.slice(0, 10)) + " " + at.slice(11, 16),
         e.name + (e.member ? " (" + e.member + ")" : "") + (e.status ? " · 지금 " + e.status : ""),
         e.teacher ? tname(e.teacher) : "",
         e.room + " · " + (e.kind === "정규" ? "정규 매주 " + WD[e.weekday] : "보강 " + md(e.first)) + " " + e.start + "~" + e.end,
         e.action === "정규 종료" ? "정규 끝 (" + md(e.new_last) + "까지)" : "취소",
         e.reason || ""].forEach(function (x) { tr.appendChild(el("td", null, x)); });
        tb.appendChild(tr);
      });
      t.appendChild(tb); wrap.appendChild(t); autoBox.appendChild(wrap);
      autoBox.open = wasOpen;
    }
    function drawFilter(d) {
      who_.hidden = !d.director;
      if (!d.director) { st.tf = ""; return; }
      var names = {};
      (d.items || []).forEach(function (i) { if (i.teacher) names[i.teacher] = (names[i.teacher] || 0) + 1; });
      var keep = st.tf || "";
      who_.textContent = "";
      var all = el("option", null, "모든 선생님 (" + (d.items || []).length + ")"); all.value = ""; who_.appendChild(all);
      Object.keys(names).sort(function (a, b) { return a === "원장님" ? -1 : b === "원장님" ? 1 : a.localeCompare(b, "ko"); }).forEach(function (n) {
        var o = el("option", null, n + " (" + names[n] + ")"); o.value = n; who_.appendChild(o);
      });
      if (keep && !names[keep]) { var o = el("option", null, keep + " (0)"); o.value = keep; who_.appendChild(o); }
      who_.value = keep; st.tf = keep;
    }
    function mine(it) { return !!it.teacher && it.teacher === st.data.me; }
    // 그 방 · 그날 빈 시간 (25분 넘게, 오늘은 지금 뒤부터, 지난 날은 없음)
    function gapsOf(room, d) {
      if (d < st.data.today) return [];
      var from = 0;
      if (d === st.data.today) { var k = new Date(Date.now() + 9 * 3600000); from = Math.ceil((k.getUTCHours() * 60 + k.getUTCMinutes() + 1) / 10) * 10; }
      var busy = itemsOn(d).filter(function (i) { return i.room === room; }).sort(function (a, b) { return a.st - b.st; });
      var cur = from, gaps = [];
      busy.forEach(function (i) { if (i.st - cur >= 25) gaps.push([cur, i.st]); cur = Math.max(cur, i.en); });
      if (1440 - cur >= 25) gaps.push([cur, 1440]);
      return gaps;
    }
    function dim(it) { return !!st.tf && it.teacher !== st.tf; }
    function itemsOn(d) { return (st.data.items || []).filter(function (i) { return i.date === d; }); }
    function drawDays() {
      days.textContent = "";
      days.hidden = st.mode !== "day";
      for (var i = 0; i < 7; i++) {
        (function (d) {
          var c = btn("", "lr__day" + (d === st.day ? " is-on" : "") + (d === st.data.today ? " is-today" : ""));
          c.appendChild(el("b", null, WD[wdOf(d)] + " " + Number(d.slice(8, 10))));
          c.appendChild(el("span", null, itemsOn(d).filter(function (i) { return !dim(i); }).length + "건"));
          c.addEventListener("click", function () { st.day = d; drawDays(); drawDay(); });
          days.appendChild(c);
        })(addDays(st.from, i));
      }
    }
    function who(it) { return it.kind === "촬영" ? "🎬 촬영" : it.name || (it.teacher ? it.teacher + " 선생님" : "예약됨"); }
    function drawDay() {
      body.textContent = "";
      var rooms = st.data.rooms || [], list = itemsOn(st.day);
      body.appendChild(el("p", "lr__hint", md(st.day) + (st.can ? " · 빈 곳을 누르면 그 방 · 그 시간으로 예약 칸이 열려요. 예약을 누르면 빼기 · 옮기기 · 취소." : " · 보기만 할 수 있어요. 내 수업은 학생 이름이, 다른 선생님 수업은 \"예약됨\"으로 보여요.")));
      body.appendChild(freeBox(rooms, list));
      var grid = el("div", "lr__grid");
      grid.style.setProperty("--cols", rooms.length);
      var head = el("div", "lr__ghead");
      head.appendChild(el("span"));
      rooms.forEach(function (r) { head.appendChild(el("b", null, r.name)); });
      grid.appendChild(head);
      var scroll = el("div", "lr__scroll");
      var cols = el("div", "lr__cols");
      cols.style.height = 144 * ROW + "px";
      var tcol = el("div", "lr__tcol");
      for (var h = 0; h < 24; h++) { var lab = el("span", null, String(h).padStart(2, "0") + ":00"); lab.style.top = h * 6 * ROW + "px"; tcol.appendChild(lab); }
      cols.appendChild(tcol);
      var first = null; // 처음 보이는 곳: 그날 첫 수업 30분 전 (없으면 오전 10시)
      rooms.forEach(function (r) {
        var col = el("div", "lr__col");
        col.setAttribute("aria-label", r.name + " 시간표");
        col.addEventListener("click", function (e) {
          if (e.target !== col || !st.can) return;
          var rect = col.getBoundingClientRect(), min = Math.max(0, Math.min(1430, Math.floor((e.clientY - rect.top) / ROW) * 10));
          openForm({ room: r.name, date: st.day, start: min });
        });
        list.filter(function (i) { return i.room === r.name; }).forEach(function (it) {
          first = first == null ? it.st : Math.min(first, it.st);
          var b = btn("", "lr__blk lr__blk--" + (it.kind === "정규" ? "reg" : it.kind === "촬영" ? "shoot" : "once") + (it.edit || mine(it) ? " is-mine" : " is-other") + (dim(it) ? " is-dim" : ""));
          b.style.top = it.st / 10 * ROW + "px";
          b.style.height = Math.max(ROW, (it.en - it.st) / 10 * ROW) - 2 + "px";
          b.appendChild(el("b", null, it.start + "~" + it.end));
          b.appendChild(el("span", null, who(it)));
          b.appendChild(el("i", null, it.kind + (it.name && it.teacher && st.data.director ? " · " + it.teacher : "")));
          b.title = r.name + " · " + it.start + "~" + it.end + " · " + who(it) + " · " + it.kind;
          b.addEventListener("click", function () { openDetail(it); });
          col.appendChild(b);
        });
        if (st.day === st.data.today) {
          var k = new Date(Date.now() + 9 * 3600000), now = el("span", "lr__now");
          now.style.top = (k.getUTCHours() * 60 + k.getUTCMinutes()) / 10 * ROW + "px";
          col.appendChild(now);
        }
        cols.appendChild(col);
      });
      scroll.appendChild(cols);
      grid.appendChild(scroll);
      body.appendChild(grid);
      scroll.scrollTop = Math.max(0, ((first == null ? 600 : first - 30)) / 10 * ROW);
    }
    // 빈 시간 (25분 넘게 비어 있는 곳만, 오늘은 지금 뒤부터): 누르면 그 방 · 시간으로 예약 칸
    function freeBox(rooms, list) {
      var box = el("div", "lr__free");
      box.appendChild(el("b", "lr__free-title", "빈 시간"));
      if (st.day < st.data.today) { box.appendChild(el("span", "sys-note", "지난 날이에요.")); return box; }
      rooms.forEach(function (r) {
        var row = el("div", "lr__free-row");
        row.appendChild(el("span", "lr__free-room", r.name));
        var gaps = gapsOf(r.name, st.day);
        if (!gaps.length) row.appendChild(el("span", "sys-note", "빈 시간 없음"));
        gaps.forEach(function (g) {
          var c = btn(hhmm(g[0]) + "~" + hhmm(g[1]), "lr__free-chip");
          if (!st.can) { c.disabled = true; row.appendChild(c); return; }
          c.addEventListener("click", function () { openForm({ room: r.name, date: st.day, start: g[0], minutes: Math.min(50, g[1] - g[0] - (g[1] - g[0]) % 10) }); });
          row.appendChild(c);
        });
        box.appendChild(row);
      });
      return box;
    }
    function drawWeek() {
      body.textContent = "";
      var rooms = st.data.rooms || [];
      body.appendChild(el("p", "lr__hint", st.data.director
        ? "이번 주 모든 수업이에요 (시트 \"수업방관리\"와 같은 표 · 시간 · 선생님 · 학생). 초록 = 빈 시간. 날짜를 누르면 그날 시간표로, 수업을 누르면 자세히."
        : "진한 초록 = 내 수업 · 회색 = 다른 선생님 수업 · 연한 초록 = 빈 시간. 날짜를 누르면 그날 시간표로."));
      if (st.data.director) body.appendChild(weekSum()); else body.appendChild(myTable());
      var opt = el("label", "lr__freeopt");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = st.free;
      cb.addEventListener("change", function () { st.free = cb.checked; drawWeek(); });
      opt.appendChild(cb); opt.appendChild(document.createTextNode(" 빈 시간도 표에 보기"));
      body.appendChild(opt);
      var wrap = el("div", "lr__wkwrap");
      var t = el("table", "lr__wk");
      var tr = el("tr");
      tr.appendChild(el("th", null, "방"));
      for (var i = 0; i < 7; i++) {
        (function (d) {
          var th = el("th");
          var b = btn(WD[wdOf(d)] + " " + Number(d.slice(5, 7)) + "/" + Number(d.slice(8, 10)), "lr__wkday" + (d === st.data.today ? " is-today" : ""));
          b.addEventListener("click", function () { st.day = d; st.mode = "day"; load(); });
          th.appendChild(b);
          tr.appendChild(th);
        })(addDays(st.from, i));
      }
      var thead = el("thead");
      thead.appendChild(tr);
      t.appendChild(thead);
      var tb = el("tbody");
      rooms.forEach(function (r) {
        var row = el("tr");
        row.appendChild(el("th", null, r.name));
        for (var i = 0; i < 7; i++) {
          var d = addDays(st.from, i), td = el("td"), list = itemsOn(d).filter(function (x) { return x.room === r.name; });
          var rows = list.map(function (it) { return { st: it.st, it: it }; });
          if (st.free) gapsOf(r.name, d).forEach(function (g) { rows.push({ st: g[0], gap: g }); });
          rows.sort(function (a, b) { return a.st - b.st; });
          if (!rows.length) td.appendChild(el("span", "lr__empty", d < st.data.today ? "지난 날" : "공석"));
          rows.forEach(function (x) {
            if (x.gap) {
              var g = x.gap, f = btn("빈 " + hhmm(g[0]) + "~" + hhmm(g[1]), "lr__wkfree");
              if (!st.can) f.disabled = true;
              else f.addEventListener("click", (function (room, day, g) { return function () { openForm({ room: room, date: day, start: g[0], minutes: Math.min(50, g[1] - g[0] - (g[1] - g[0]) % 10) }); }; })(r.name, d, g));
              td.appendChild(f);
              return;
            }
            var it = x.it, my = it.edit || mine(it);
            var b = btn(it.start + "~" + it.end + " · " + (st.data.director && it.teacher ? it.teacher + " · " : "") + who(it) + (it.kind === "보강" ? " (보강)" : ""), "lr__wkitem" + (my && !st.data.director ? " is-mine" : "") + (!st.data.director && !my ? " is-other" : "") + (it.kind === "보강" ? " is-once" : it.kind === "촬영" ? " is-shoot" : "") + (dim(it) ? " is-dim" : ""));
            b.addEventListener("click", function () { openDetail(it); });
            td.appendChild(b);
          });
          row.appendChild(td);
        }
        tb.appendChild(row);
      });
      t.appendChild(tb);
      wrap.appendChild(t);
      body.appendChild(wrap);
    }

    // 관리자 · 원장님: 이번 주 한눈에 (전체 · 정규 · 보강 · 선생님별 · 방별)
    function weekSum() {
      var items = st.data.items || [], by = {}, room = {}, reg = 0, shots = items.filter(function (i) { return i.kind === "촬영"; }).length;
      items.forEach(function (i) {
        if (i.kind === "정규") reg++;
        var k = i.teacher || (i.kind === "촬영" ? "🎬 촬영 (학원)" : "(선생님 없음)"); by[k] = (by[k] || 0) + 1;
        room[i.room] = (room[i.room] || 0) + 1;
      });
      var box = el("div", "lr__sum");
      box.appendChild(el("b", null, "이번 주 수업 " + (items.length - shots) + "건 · 정규 " + reg + " · 보강 " + (items.length - reg - shots) + (shots ? " · 🎬 촬영 " + shots : "")));
      var t = el("div", "lr__sum-row");
      Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).forEach(function (n) {
        var c = btn(n + " " + by[n], "lr__sum-chip" + (st.tf === n ? " is-on" : ""));
        c.addEventListener("click", function () { st.tf = st.tf === n ? "" : n; who_.value = st.tf; drawDays(); drawWeek(); });
        t.appendChild(c);
      });
      box.appendChild(t);
      var r = el("div", "lr__sum-row lr__sum-rooms");
      (st.data.rooms || []).forEach(function (x) { r.appendChild(el("span", null, x.name + " " + (room[x.name] || 0))); });
      box.appendChild(r);
      return box;
    }
    // 선생님: 이번 주 내 수업 표 (날짜 · 시간 · 방 · 학생 · 정규/보강)
    function myTable() {
      var my = (st.data.items || []).filter(mine).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.st - b.st; });
      var box = el("div", "lr__sum lr__my");
      box.appendChild(el("b", null, "📌 이번 주 내 수업 " + my.filter(function (i) { return i.kind !== "촬영"; }).length + "건"));
      if (!my.length) { box.appendChild(el("span", "sys-note", "이번 주에 잡힌 내 수업이 없어요.")); return box; }
      var wrap = el("div", "lr__mywrap"), t = el("table", "lr__mytbl"), h = el("tr");
      ["날짜", "시간", "방", "학생", "구분"].forEach(function (x) { h.appendChild(el("th", null, x)); });
      var th = el("thead"); th.appendChild(h); t.appendChild(th);
      var tb = el("tbody");
      my.forEach(function (it) {
        var tr = el("tr", it.date < st.data.today ? "is-past" : it.date === st.data.today ? "is-today" : "");
        [md(it.date), it.start + "~" + it.end, it.room, who(it), it.kind].forEach(function (x) { tr.appendChild(el("td", null, x)); });
        tr.addEventListener("click", function () { openDetail(it); });
        tb.appendChild(tr);
      });
      t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
      return box;
    }
    // ⏰ 선생님 빈 시간 = 근무 시간 − 레슨실 수업 (시트 "교사 빈 시간"과 같은 규칙, 30분 이상만)
    // 관리자 · 원장님: 모든 선생님 (새 학생 배정용) / 선생님: 내 근무 시간 고치기 + 내 빈 시간
    var WDO = [1, 2, 3, 4, 5, 6, 0];
    function tname(n) { return n === "원장님" ? "원장님" : n + "T"; }
    function nextDate(wd) { var d = st.data.today; while (wdOf(d) !== wd) d = addDays(d, 1); return d; }
    function loadFree() {
      body.textContent = "";
      body.appendChild(el("p", "sys-note", "불러오는 중…"));
      call("teacher_free", { p_teacher: null, p_days: 14 }).then(function (fd) {
        body.textContent = "";
        if (!fd || !fd.ok) { body.appendChild(el("p", "sys-msg sys-msg--error", (fd && fd.error) || "불러오지 못했어요.")); return; }
        drawFree(fd);
      });
    }
    function offText(o) { return (o.start ? o.start + "~" + o.end + " 불가" : "하루 휴무") + (o.memo ? " · " + o.memo : ""); }
    function freeCell(td, f, date) {
      (f.offs || []).forEach(function (o) { td.appendChild(el("small", "lr__offtag", "🏖 " + offText(o))); });
      if (f.off) { if (!(f.offs || []).some(function (o) { return !o.start; })) td.appendChild(el("span", "lr__off", "휴무")); return; }
      if (!f.free.length) { td.appendChild(el("span", "lr__none", "없음")); return; }
      f.free.forEach(function (g) {
        var c = btn(g[0] + "~" + g[1], "lr__wkfree lr__fchip");
        if (!st.can) c.disabled = true;
        else c.addEventListener("click", function () {
          var s0 = Number(g[0].slice(0, 2)) * 60 + Number(g[0].slice(3)), e0 = Number(g[1].slice(0, 2)) * 60 + Number(g[1].slice(3));
          openForm({ date: date, start: s0, minutes: Math.min(50, e0 - s0 - (e0 - s0) % 10) });
        });
        td.appendChild(c);
      });
    }
    function drawFree(fd) {
      var ts = fd.teachers || [];
      if (!fd.director) {
        var me = ts[0];
        if (!me) { body.appendChild(el("p", "sys-note", "선생님 정보를 찾지 못했어요.")); return; }
        body.appendChild(hoursEditor(me, false));
        body.appendChild(offEditor(me, false));
      } else {
        body.appendChild(el("p", "lr__hint", "선생님 빈 시간 = 근무 시간 − 레슨실 수업(방 상관없이) · 30분 넘게 빈 곳만. 새 학생을 배정할 때 보세요." + (st.can ? " 빈 시간을 누르면 그 날짜 · 시간으로 예약 칸이 열려요." : "")));
      }
      // 요일별 (매주 정규 기준)
      var sec = el("div", "lr__fsec");
      sec.appendChild(el("b", "lr__fsec-title", (fd.director ? "📅 요일별 빈 시간" : "📅 내 빈 시간 · 요일별") + " (매주 정규 수업 기준)"));
      var wrap = el("div", "lr__wkwrap"), t = el("table", "lr__wk lr__ftbl"), hr = el("tr");
      hr.appendChild(el("th", null, "요일"));
      ts.forEach(function (x) {
        var th = el("th");
        th.appendChild(el("b", null, tname(x.name)));
        if (!x.set) th.appendChild(el("small", "lr__fnote", "근무 시간 미입력 (10~22시 기준)"));
        hr.appendChild(th);
      });
      var thead = el("thead"); thead.appendChild(hr); t.appendChild(thead);
      var tb = el("tbody");
      WDO.forEach(function (w) {
        var tr = el("tr");
        tr.appendChild(el("th", null, WD[w]));
        ts.forEach(function (x) {
          var td = el("td"), f = (x.weekly || []).filter(function (y) { return y.wd === w; })[0] || { off: true, free: [] };
          freeCell(td, f, nextDate(w));
          (x.offs || []).filter(function (o) { return o.wd === w && o.day <= addDays(fd.today, 13); }).forEach(function (o) {
            td.appendChild(el("small", "lr__offtag", "※ " + md(o.day) + " " + offText(o)));
          });
          var h = (x.hours || []).filter(function (y) { return y.wd === w; })[0];
          if (h && h.memo) td.appendChild(el("small", "lr__fmemo", "💬 " + h.memo));
          tr.appendChild(td);
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb); wrap.appendChild(t); sec.appendChild(wrap);
      body.appendChild(sec);
      // 관리자 · 원장님: 앞으로의 특정 날 휴무 · 불가 시간 (모든 선생님)
      if (fd.director) body.appendChild(offList(ts, true));
      // 날짜별 (오늘부터 14일, 보강 · 빠진 날까지)
      var sec2 = el("details", "lr__fsec");
      sec2.open = !fd.director;
      sec2.appendChild(el("summary", "lr__fsec-title", "🗓 날짜별 빈 시간 (오늘부터 14일 · 보강 · 빠진 날 반영)"));
      var wrap2 = el("div", "lr__wkwrap"), t2 = el("table", "lr__wk lr__ftbl"), hr2 = el("tr");
      hr2.appendChild(el("th", null, "날짜"));
      ts.forEach(function (x) { hr2.appendChild(el("th", null, tname(x.name))); });
      var th2 = el("thead"); th2.appendChild(hr2); t2.appendChild(th2);
      var tb2 = el("tbody");
      ((ts[0] || {}).days || []).forEach(function (d0, i) {
        var tr = el("tr", d0.date === fd.today ? "is-today" : "");
        tr.appendChild(el("th", null, md(d0.date) + (d0.date === fd.today ? " 오늘" : "")));
        ts.forEach(function (x) { var td = el("td"); freeCell(td, (x.days || [])[i] || { off: true, free: [] }, d0.date); tr.appendChild(td); });
        tb2.appendChild(tr);
      });
      t2.appendChild(tb2); wrap2.appendChild(t2); sec2.appendChild(wrap2);
      body.appendChild(sec2);
      // 관리자 · 원장님: 선생님 근무 시간 고치기
      if (fd.director) {
        var sec3 = el("details", "lr__fsec");
        sec3.appendChild(el("summary", "lr__fsec-title", "✏️ 선생님 근무 시간 보기 · 고치기"));
        var pickT = el("select", "lr__tfilter");
        ts.forEach(function (x) { var o = el("option", null, tname(x.name) + (x.set ? "" : " (미입력)")); o.value = x.id; pickT.appendChild(o); });
        var holder = el("div");
        function show2() { holder.textContent = ""; var x = ts.filter(function (y) { return String(y.id) === pickT.value; })[0]; if (x) { holder.appendChild(hoursEditor(x, true)); holder.appendChild(offEditor(x, true)); } }
        pickT.addEventListener("change", show2);
        sec3.appendChild(pickT); sec3.appendChild(holder); show2();
        body.appendChild(sec3);
      }
    }
    function offRow(o, x, showName) {
      var li = el("div", "lr__offrow" + (o.lessons ? " has-lesson" : ""));
      li.appendChild(el("b", null, md(o.day)));
      if (showName) li.appendChild(el("span", "lr__offname", tname(x.name)));
      li.appendChild(el("span", null, offText(o)));
      if (o.lessons) li.appendChild(el("span", "lr__offwarn", "⚠️ 그 시간 수업 " + o.lessons + "개 · 빼기 · 옮기기 필요"));
      var del = btn("지우기", "sys-link lr__danger");
      arm(del, "한 번 더 누르면 지워요", function () {
        call("teacher_off_delete", { p_id: o.id }).then(function (r) {
          if (!r || !r.ok) { toast.textContent = (r && r.error) || "지우지 못했어요."; toast.className = "sys-msg sys-msg--error lr__toast"; return; }
          toast.textContent = "휴무를 지웠어요."; toast.className = "sys-msg sys-msg--ok lr__toast"; loadFree();
        });
      });
      li.appendChild(del);
      return li;
    }
    // 앞으로 휴무 목록 (관리자 · 원장님 = 모든 선생님)
    function offList(ts, all) {
      var box = el("div", "lr__fsec");
      var rows = [];
      ts.forEach(function (x) { (x.offs || []).forEach(function (o) { rows.push({ o: o, x: x }); }); });
      rows.sort(function (a, b) { return a.o.day < b.o.day ? -1 : a.o.day > b.o.day ? 1 : (a.o.start || "") < (b.o.start || "") ? -1 : 1; });
      box.appendChild(el("b", "lr__fsec-title", "🏖 앞으로 휴무 · 불가 시간 (60일)" + (rows.length ? " " + rows.length + "개" : "")));
      if (!rows.length) { box.appendChild(el("span", "sys-note", "넣은 휴무가 없어요. 선생님 근무 시간 고치기에서 넣을 수 있어요.")); return box; }
      rows.forEach(function (r) { box.appendChild(offRow(r.o, r.x, true)); });
      return box;
    }
    // 특정 날 휴무 · 불가 시간 넣기 (선생님 = 내 것, 관리자 · 원장님 = 고른 선생님)
    function offEditor(x, asAdmin) {
      var box = el("div", "lr__hours lr__offbox");
      box.appendChild(el("b", "lr__fsec-title", asAdmin ? "🏖 " + tname(x.name) + " 특정 날 휴무 · 불가 시간" : "🏖 특정 날 휴무 · 불가 시간"));
      box.appendChild(el("p", "lr__hint", "그날만 쉬거나 안 되는 시간을 넣으면 빈 시간에서 빠지고, 그 시간에는 보강을 잡을 수 없어요. 이미 잡힌 수업은 그대로라 따로 빼거나 옮겨 주세요."));
      var row = el("div", "lr__offform");
      var date = el("input"); date.type = "date"; date.min = st.data.today; date.value = st.data.today;
      var whole = el("label", "lr__offwhole"), cb = el("input"); cb.type = "checkbox"; cb.checked = true;
      whole.appendChild(cb); whole.appendChild(document.createTextNode(" 하루 종일"));
      var s0 = timePick(""), e0 = timePick(""), memo = el("input", "lr__hmemo"); memo.maxLength = 200; memo.placeholder = "사유 (선택) 예) 병원";
      var tm = el("span", "lr__time"); tm.appendChild(s0); tm.appendChild(document.createTextNode(" ~ ")); tm.appendChild(e0);
      tm.hidden = true;
      cb.addEventListener("change", function () { tm.hidden = cb.checked; });
      [date, whole, tm, memo].forEach(function (n) { row.appendChild(n); });
      box.appendChild(row);
      var go = btn("휴무 넣기"), m = el("p", "sys-msg");
      go.addEventListener("click", function () {
        if (!date.value) { say(m, "날짜를 골라 주세요.", "error"); return; }
        go.disabled = true; say(m, "넣는 중…");
        call("teacher_off_add", { p_teacher: asAdmin ? x.id : null, p_day: date.value, p_start: cb.checked ? "" : s0.value, p_end: cb.checked ? "" : e0.value, p_memo: memo.value }).then(function (r) {
          go.disabled = false;
          if (!r || !r.ok) { say(m, (r && r.error) || "넣지 못했어요.", "error"); return; }
          toast.textContent = "휴무를 넣었어요." + (r.lessons ? " ⚠️ 그 시간에 수업 " + r.lessons + "개가 있어요. 빼거나 옮겨 주세요." : "");
          toast.className = "sys-msg sys-msg--" + (r.lessons ? "error" : "ok") + " lr__toast";
          loadFree();
        });
      });
      box.appendChild(go); box.appendChild(m);
      var list = (x.offs || []);
      if (list.length) {
        box.appendChild(el("b", null, "앞으로 넣은 휴무 " + list.length + "개"));
        list.forEach(function (o) { box.appendChild(offRow(o, x, false)); });
      }
      return box;
    }
    function timePick(v) {
      var s = el("select", "lr__hsel"), o = el("option", null, "—"); o.value = ""; s.appendChild(o);
      for (var m = 0; m <= 1440; m += 10) { var x = el("option", null, hhmm(m)); x.value = hhmm(m); s.appendChild(x); }
      s.value = v || "";
      return s;
    }
    // 근무 시간 고치기 (요일 × 구간 2개 + 메모, 시트 "가능시간 입력" ① 표와 같은 모양)
    function hoursEditor(x, asAdmin) {
      var box = el("div", "lr__hours");
      box.appendChild(el("b", "lr__fsec-title", asAdmin ? "⏰ " + tname(x.name) + " 근무 시간" : "⏰ 내 근무 시간 (요일별 출근 ~ 퇴근)"));
      box.appendChild(el("p", "lr__hint", "요일마다 구간 2개까지 (예: 13:00 ~ 16:00, 18:00 ~ 21:00). 비워 두면 그 요일은 휴무예요. 수업이 있는 시간은 저절로 빠지고 남는 시간이 관리자에게 보여요. 특정 날 휴무 · 안 되는 시간은 아래 \"특정 날 휴무\"에 넣어 주세요."
        + (x.set ? "" : " 아직 입력 전이라 지금은 10:00 ~ 22:00 전체로 보고 있어요.")));
      var wrap = el("div", "lr__wkwrap"), t = el("table", "lr__wk lr__htbl"), hr = el("tr");
      ["요일", "시작 1", "끝 1", "시작 2", "끝 2", "메모 (선택)"].forEach(function (h) { hr.appendChild(el("th", null, h)); });
      var thead = el("thead"); thead.appendChild(hr); t.appendChild(thead);
      var tb = el("tbody"), rows = [];
      WDO.forEach(function (w) {
        var h = (x.hours || []).filter(function (y) { return y.wd === w; })[0] || {};
        var tr = el("tr"), r = { wd: w, s1: timePick(h.s1), e1: timePick(h.e1), s2: timePick(h.s2), e2: timePick(h.e2), memo: el("input", "lr__hmemo") };
        r.memo.maxLength = 200; r.memo.value = h.memo || ""; r.memo.placeholder = "예) 7시 50분 바로 가능";
        tr.appendChild(el("th", null, WD[w]));
        ["s1", "e1", "s2", "e2", "memo"].forEach(function (k) { var td = el("td"); td.appendChild(r[k]); tr.appendChild(td); });
        tb.appendChild(tr); rows.push(r);
      });
      t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
      var go = btn("근무 시간 저장"), m = el("p", "sys-msg");
      go.addEventListener("click", function () {
        go.disabled = true; say(m, "저장하는 중…");
        call("teacher_hours_save", { p_teacher: asAdmin ? x.id : null, p_rows: rows.map(function (r) {
          return { wd: r.wd, s1: r.s1.value, e1: r.e1.value, s2: r.s2.value, e2: r.e2.value, memo: r.memo.value };
        }) }).then(function (res) {
          go.disabled = false;
          if (!res || !res.ok) { say(m, (res && res.error) || "저장하지 못했어요.", "error"); return; }
          toast.textContent = "근무 시간을 저장했어요. 빈 시간에 바로 반영돼요."; toast.className = "sys-msg sys-msg--ok lr__toast";
          loadFree();
        });
      });
      box.appendChild(go); box.appendChild(m);
      return box;
    }
    function closePanel() { panel.hidden = true; panel.textContent = ""; }
    function show(title) {
      panel.textContent = "";
      panel.hidden = false;
      var h = el("div", "lr__phead");
      h.appendChild(el("b", null, title));
      var x = btn("닫기", "sys-link");
      x.addEventListener("click", closePanel);
      h.appendChild(x);
      panel.appendChild(h);
      setTimeout(function () { panel.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 0);
    }
    function done(text) {
      closePanel();
      toast.textContent = text; toast.className = "sys-msg sys-msg--ok lr__toast";
      setTimeout(function () { if (toast.textContent === text) toast.textContent = ""; }, 6000);
      load();
    }
    function studentSelect(value) {
      var s = el("select");
      var list = (st.data.students || []).slice();
      if (!list.length) { s.appendChild(el("option", null, "예약할 수 있는 학생이 없어요")); s.disabled = true; return s; }
      s.appendChild(el("option", null, "학생 고르기"));
      s.options[0].value = "";
      var cnt = {};
      list.forEach(function (m) { cnt[m.name] = (cnt[m.name] || 0) + 1; });
      function label(m) { return cnt[m.name] > 1 ? m.name + " (" + m.id + ")" : m.name; }
      if (st.data.admin || st.data.director) {
        var groups = {};
        list.forEach(function (m) { var k = m.teacher || "담당 없음"; (groups[k] = groups[k] || []).push(m); });
        Object.keys(groups).sort(function (a, b) { return a === "담당 없음" ? 1 : b === "담당 없음" ? -1 : a < b ? -1 : 1; }).forEach(function (k) {
          var g = el("optgroup");
          g.label = k === "담당 없음" ? k : "담당 " + k;
          groups[k].forEach(function (m) { var o = el("option", null, label(m)); o.value = m.id; g.appendChild(o); });
          s.appendChild(g);
        });
      } else {
        list.forEach(function (m) { var o = el("option", null, label(m)); o.value = m.id; s.appendChild(o); });
      }
      if (value) s.value = value;
      return s;
    }
    function roomSelect(v) { return select((st.data.rooms || []).map(function (r) { return [r.name, r.name + "번방"]; }), v); }

    // 새 예약
    function openForm(pre) {
      pre = pre || {};
      show(pre.kind === "촬영" ? "🎬 촬영 예약" : "새 예약");
      var kind = pre.kind || "정규";
      var kinds = el("div", "lr__kinds");
      var kReg = btn("정규 수업 (매주)", "lr__kind is-on"), kOnce = btn("보강 수업 (한 번)", "lr__kind"), kShoot = btn("🎬 촬영 (한 번)", "lr__kind");
      kinds.appendChild(kReg); kinds.appendChild(kOnce); kinds.appendChild(kShoot);
      panel.appendChild(kinds);
      var stu = studentSelect(pre.member);
      var date = el("input"); date.type = "date"; date.min = st.data.today; date.value = (pre.date || st.day) < st.data.today ? st.data.today : (pre.date || st.day);
      var dHint = el("small", "lr__dhint");
      var time = timeSelects(pre.start != null ? pre.start : 600);
      var mins = minutesSelect(pre.minutes || 50);
      var room = roomSelect(pre.room || ((st.data.rooms || [])[0] || {}).name);
      var until = el("input"); until.type = "date";
      var memo = el("input"); memo.maxLength = 500; memo.placeholder = "예) 입시반 · 다음 달부터 화요일로";
      var grid = el("div", "lr__fgrid");
      var sField = field("학생", stu);
      grid.appendChild(sField);
      grid.appendChild(field("레슨실", room));
      var dField = field("첫 수업 날짜", date, dHint);
      grid.appendChild(dField);
      grid.appendChild(field("시작 시간", time.node));
      grid.appendChild(field("수업 시간", mins));
      var uField = field("마지막 날 (선택)", until, el("small", "lr__dhint", "비우면 퇴원 · 휴원할 때까지 매주"));
      grid.appendChild(uField);
      grid.appendChild(field("메모 (선택)", memo));
      panel.appendChild(grid);
      var shootNote = el("p", "sys-note", "릴스 등 촬영할 때 방만 잡는 칸이에요. 학생 회차 · 출석 · 급여에는 들어가지 않아요. 한 번에 2시간까지, 더 필요하면 이어서 한 번 더 예약하세요.");
      panel.appendChild(shootNote);
      function hint() {
        kReg.classList.toggle("is-on", kind === "정규"); kOnce.classList.toggle("is-on", kind === "보강"); kShoot.classList.toggle("is-on", kind === "촬영");
        sField.hidden = kind === "촬영"; shootNote.hidden = kind !== "촬영";
        memo.placeholder = kind === "촬영" ? "예) 릴스 촬영 · 누가" : "예) 입시반 · 다음 달부터 화요일로";
        dField.querySelector("span").textContent = kind === "정규" ? "첫 수업 날짜" : kind + " 날짜";
        dHint.textContent = date.value ? (kind === "정규" ? "매주 " + WD[wdOf(date.value)] + "요일 · " + md(date.value) + "부터" : md(date.value) + " 한 번") : "";
        uField.hidden = kind !== "정규";
      }
      date.addEventListener("change", hint);
      [[kReg, "정규"], [kOnce, "보강"], [kShoot, "촬영"]].forEach(function (p) {
        p[0].addEventListener("click", function () { kind = p[1]; hint(); });
      });
      hint();
      var go = btn("예약하기");
      var m = el("p", "sys-msg");
      go.addEventListener("click", function () {
        if (kind !== "촬영" && !stu.value) { say(m, "학생을 골라주세요.", "error"); return; }
        if (!date.value) { say(m, "날짜를 골라주세요.", "error"); return; }
        go.disabled = true;
        say(m, "예약하는 중…");
        call("lesson_room_book", { p_room: room.value, p_member: kind === "촬영" ? null : stu.value, p_kind: kind, p_date: date.value, p_start: time.value(),
          p_minutes: Number(mins.value), p_until: kind === "정규" && until.value ? until.value : null, p_memo: memo.value.trim() || null }).then(function (r) {
          go.disabled = false;
          if (!r || !r.ok) { say(m, (r && r.error) || "예약하지 못했어요.", "error"); return; }
          if (date.value < st.from || date.value > addDays(st.from, 6)) st.from = monday(date.value);
          st.day = date.value;
          done("예약했어요 · " + (kind === "촬영" ? "🎬 촬영" : (stu.selectedOptions[0] || {}).textContent) + " · " + room.value + " · " + (kind === "정규" ? "매주 " + WD[wdOf(date.value)] + " " : md(date.value) + " ") + time.value());
        });
      });
      panel.appendChild(go);
      panel.appendChild(m);
    }

    // 예약 자세히 + 빼기 · 옮기기 · 취소
    function openDetail(it) {
      show(it.kind === "촬영" ? "🎬 촬영" : (it.kind === "정규" ? "정규 수업" : "보강 수업") + " · " + who(it));
      var info = el("div", "lr__info");
      info.appendChild(el("p", null, it.room + "번방 · " + (it.kind === "정규" ? "매주 " + WD[wdOf(it.first)] + " " : md(it.date) + " ") + it.start + "~" + it.end));
      if (it.kind === "정규") info.appendChild(el("p", "sys-note", md(it.first) + "부터 · " + (it.last ? md(it.last) + "까지" : "퇴원 · 휴원할 때까지") + " · 지금 고른 날 " + md(it.date)));
      if (it.teacher) info.appendChild(el("p", "sys-note", (it.kind === "촬영" ? "예약한 사람 " : "담당 ") + it.teacher + (it.teacher === "원장님" ? "" : " 선생님")));
      if (it.memo) info.appendChild(el("p", "sys-note", "메모 · " + it.memo));
      if (it.source && it.source !== "site") info.appendChild(el("p", "sys-note", it.source === "sheet" ? "시트에서 옮겨 온 예약" : "시뮬레이션 예약"));
      panel.appendChild(info);
      if (!it.edit && st.can && !over(it) && it.kind !== "촬영") {
        // 다른 선생님 수업: 내 수업과 바꾸자고 요청
        panel.appendChild(el("p", "sys-note", "다른 선생님 수업이에요. 이 시간이 필요하면 내 수업과 바꾸자고 요청할 수 있어요."));
        var ask = btn("🔁 내 수업과 바꾸기 요청", "sys-btn sys-btn--ghost");
        ask.addEventListener("click", function () { swapForm(null, it); });
        panel.appendChild(ask);
        return;
      }
      if (!it.edit) { panel.appendChild(el("p", "sys-note", !st.can && it.mine ? "지금은 보기만 할 수 있어요. 바꿀 일은 원장님 · 실장님께 말씀해 주세요." : "다른 선생님 수업이에요 (보기만).")); return; }
      var nowMin = nowMinKst();
      var past = it.date < st.data.today, started = it.first < st.data.today;
      var begun = it.date === st.data.today && it.st <= nowMin; // 오늘 수업이 이미 시작함 → 오늘 수업은 기록으로 남김
      var acts = el("div", "lr__acts");
      var m = el("p", "sys-msg");
      function run(fn, args, ok) {
        say(m, "처리하는 중…");
        call(fn, args).then(function (r) { if (!r || !r.ok) { say(m, (r && r.error) || "하지 못했어요.", "error"); return; } done(typeof ok === "function" ? ok(r) : ok); });
      }
      if (it.kind === "정규" && past) {
        panel.appendChild(el("p", "sys-note", "지난 수업이라 이날은 바꿀 수 없어요. 앞으로의 수업은 오늘 뒤 날짜를 골라서 바꿔주세요."));
        var endNow = btn("오늘부터 이 정규 수업 끝내기", "sys-link lr__danger");
        arm(endNow, "한 번 더 누르면 오늘부터 안 열려요 (지난 수업은 남아요)", function () { run("lesson_room_cancel", { p_id: it.id, p_mode: "all" }, function (r) { return (r.last ? md(r.last) + "까지로" : "") + " 정규 수업을 끝냈어요. 지난 수업 기록은 남아 있어요."; }); });
        acts.appendChild(endNow);
      } else if (it.kind !== "정규" && (past || begun)) {
        panel.appendChild(el("p", "sys-note", past ? "지난 " + it.kind + "이라 바꿀 수 없어요." : "이미 시작한 " + it.kind + "이라 바꿀 수 없어요."));
      } else if (it.kind === "정규" && begun) {
        panel.appendChild(el("p", "sys-note", "오늘 수업은 이미 시작해서 빼거나 옮길 수 없어요 (기록으로 남아요). 다음 수업부터는 바꿀 수 있어요."));
        var fromB = btn("다음 수업부터 시간 바꾸기 (정규 변경)", "sys-btn sys-btn--ghost");
        fromB.addEventListener("click", function () { moveForm(it, "from"); });
        var endB = btn("다음 수업부터 끝내기", "sys-link lr__danger");
        arm(endB, "한 번 더 누르면 다음 수업부터 안 열려요 (오늘 수업은 남아요)", function () { run("lesson_room_cancel", { p_id: it.id, p_mode: "from", p_on: it.date }, "오늘 수업까지 하고 정규 수업을 끝냈어요."); });
        acts.appendChild(fromB); acts.appendChild(endB);
      } else if (it.kind === "정규") {
        acts.appendChild(quickBtn(it)); acts.appendChild(swapBtn(it));
        var skip = btn(md(it.date) + " 한 번만 빼기", "sys-btn sys-btn--ghost");
        arm(skip, "한 번 더 누르면 " + md(it.date) + " 수업만 빠져요", function () { run("lesson_room_cancel", { p_id: it.id, p_mode: "once", p_on: it.date }, md(it.date) + " 수업을 뺐어요. 그 시간은 다른 예약에 열려요."); });
        var once = btn(md(it.date) + " 한 번만 다른 시간으로 (보강)", "sys-btn sys-btn--ghost");
        once.addEventListener("click", function () { moveForm(it, "once"); });
        var from = btn("이날부터 시간 바꾸기 (정규 변경)", "sys-btn sys-btn--ghost");
        from.addEventListener("click", function () { moveForm(it, "from"); });
        var end = btn(md(it.date) + "부터 끝내기", "sys-link lr__danger");
        arm(end, "한 번 더 누르면 " + md(it.date) + "부터 안 열려요", function () { run("lesson_room_cancel", { p_id: it.id, p_mode: "from", p_on: it.date }, md(it.date) + "부터 정규 수업을 끝냈어요."); });
        var all = btn(started ? "오늘부터 끝내기 (지난 수업은 남김)" : "전부 취소 (잘못 넣었을 때)", "sys-link lr__danger");
        arm(all, started ? "한 번 더 누르면 오늘부터 안 열려요 (지난 수업은 남아요)" : "한 번 더 누르면 이 정규 수업이 전부 없어져요", function () {
          run("lesson_room_cancel", { p_id: it.id, p_mode: "all" }, function (r) { return r.last ? md(r.last) + "까지로 정규 수업을 끝냈어요. 지난 수업 기록은 남아 있어요." : "정규 수업을 취소했어요."; });
        });
        [skip, once, from, end, all].forEach(function (b) { acts.appendChild(b); });
      } else {
        acts.appendChild(quickBtn(it)); acts.appendChild(swapBtn(it));
        var mv = btn("날짜 · 시간 바꾸기", "sys-btn sys-btn--ghost");
        mv.addEventListener("click", function () { moveForm(it, "once"); });
        var cx = btn(it.kind + " 취소", "sys-link lr__danger");
        arm(cx, "한 번 더 누르면 취소돼요", function () { run("lesson_room_cancel", { p_id: it.id, p_mode: "all" }, (it.kind === "촬영" ? "촬영 예약을" : "보강 수업을") + " 취소했어요."); });
        acts.appendChild(mv); acts.appendChild(cx);
      }
      panel.appendChild(acts);
      panel.appendChild(m);
    }
    function over(it) { return it.date < st.data.today || (it.date === st.data.today && it.st <= nowMinKst()); }
    function quickBtn(it) {
      var b = btn("⏱ 이날 시간만 바꾸기", "sys-btn");
      b.addEventListener("click", function () { quickForm(it); });
      return b;
    }
    function swapBtn(it) {
      var b = btn("🔁 다른 수업과 서로 바꾸기", "sys-btn");
      b.addEventListener("click", function () { swapForm(it, null); });
      return b;
    }
    // ⏱ 그날 안에서 시간만 바로 바꾸기 (2027-01-02): 시간을 고르면 그때 비어 있는 방을 보여 주고, 지금 방이 차 있으면 빈 방으로
    function quickForm(it) {
      show(md(it.date) + " 시간만 바꾸기 · " + who(it));
      panel.appendChild(el("p", "sys-note", "지금 " + it.start + "~" + it.end + " · " + it.room + "번방. 이날만 바뀌고" + (it.kind === "정규" ? " 다음 주부터는 원래 시간 그대로예요." : " 날짜는 그대로예요.")));
      var time = timeSelects(it.st), len = it.en - it.st, room = it.room, rooms = el("div", "lr__rooms"), m = el("p", "sys-msg"), go = btn("바로 바꾸기");
      panel.appendChild(field("새 시작 시간", time.node));
      panel.appendChild(rooms); panel.appendChild(go); panel.appendChild(m);
      function start() { var v = time.value().split(":"); return Number(v[0]) * 60 + Number(v[1]); }
      function draw(keep) {
        var s0 = start(), busy = {};
        itemsOn(it.date).forEach(function (x) { if (x.id !== it.id && x.st < s0 + len && s0 < x.en) busy[x.room] = 1; });
        var free = (st.data.rooms || []).filter(function (r) { return !busy[r.name]; }).map(function (r) { return r.name; });
        if (!keep || free.indexOf(room) < 0) room = free.indexOf(it.room) >= 0 ? it.room : free[0] || null;
        rooms.textContent = "";
        rooms.appendChild(el("span", "lr__rooms-t", hhmm(s0) + "~" + hhmm(s0 + len) + (free.length ? " 비어 있는 방" : " 에는 빈 방이 없어요")));
        free.forEach(function (n) {
          var c = btn(n, "lr__kind" + (n === room ? " is-on" : ""));
          c.addEventListener("click", function () { room = n; draw(true); });
          rooms.appendChild(c);
        });
        if (!free.length) {
          var sw = btn("🔁 그 시간 수업과 서로 바꾸기", "sys-btn sys-btn--ghost");
          sw.addEventListener("click", function () { swapForm(it, null, s0); });
          rooms.appendChild(sw);
        }
        go.disabled = !room || (s0 === it.st && room === it.room) || s0 + len > 1440;
        go.textContent = room && !go.disabled ? hhmm(s0) + " · " + room + "번방으로 바로 바꾸기" : "바로 바꾸기";
      }
      time.node.addEventListener("change", function () { say(m, ""); draw(false); });
      draw(false);
      go.addEventListener("click", function () {
        go.disabled = true; say(m, "바꾸는 중…");
        call("lesson_room_move", { p_id: it.id, p_mode: "once", p_on: it.date, p_date: it.date, p_room: room, p_start: time.value(), p_minutes: len }).then(function (r) {
          go.disabled = false;
          if (!r || !r.ok) { say(m, (r && r.error) || "바꾸지 못했어요.", "error"); return; }
          done("바꿨어요 · " + who(it) + " · " + md(it.date) + " " + time.value() + " · " + room + "번방");
        });
      });
    }
    // 🔁 두 수업의 시간 · 방을 서로 바꾸기 (2027-01-02). 내 수업끼리(관리자는 아무거나)는 바로, 다른 선생님 수업은 그 선생님이 수락하면
    function swapForm(mine0, other0, near) {
      var base = mine0 || other0;
      show("🔁 서로 바꾸기" + (mine0 ? " · " + who(mine0) : ""));
      panel.appendChild(el("p", "sys-note", "두 수업이 시간과 방을 서로 바꿔요. 방이 비어 있지 않아도 돼요."));
      var hold = el("div"); panel.appendChild(hold);
      hold.appendChild(el("p", "sys-note", "불러오는 중…"));
      call("lesson_room_view", { p_from: monday(base.date), p_days: 14 }).then(function (d) {
        hold.textContent = "";
        if (!d || !d.ok) { hold.appendChild(el("p", "sys-msg sys-msg--error", (d && d.error) || "불러오지 못했어요.")); return; }
        function text(x) { return x.start + "~" + x.end + " · " + x.room + " · " + (x.edit ? (d.director && x.teacher ? tname(x.teacher) + " " : "") + who(x) : d.director && x.teacher ? tname(x.teacher) + " " + who(x) : "다른 선생님 수업") + (x.kind === "보강" ? " (보강)" : ""); }
        var list = d.items.filter(function (x) { return !over(x) && !(x.id === base.id) && (x.kind !== "촬영" || x.edit) && (mine0 ? true : x.edit); });
        var sel = el("select"), first = el("option", null, mine0 ? "바꿀 수업 고르기" : "내 수업 고르기"); first.value = ""; sel.appendChild(first);
        var g = null, gd = "";
        list.forEach(function (x, i) {
          if (x.date !== gd) { gd = x.date; g = el("optgroup"); g.label = md(gd) + (gd === base.date ? " · 같은 날" : ""); sel.appendChild(g); }
          var o = el("option", null, text(x)); o.value = i; g.appendChild(o);
        });
        if (near != null) { var hit = list.findIndex(function (x) { return x.date === base.date && x.st <= near && near < x.en; }); if (hit >= 0) sel.value = hit; }
        if (!list.length) hold.appendChild(el("p", "sys-note", "바꿀 수 있는 수업이 없어요."));
        hold.appendChild(field(mine0 ? "어느 수업과 바꿀까요? (2주 안)" : "내 어느 수업과 바꿀까요? (2주 안)", sel));
        var kinds = el("div", "lr__kinds"), mode = "once", kO = btn("이번 한 번만", "lr__kind is-on"), kF = btn("앞으로 계속 (매주)", "lr__kind");
        kinds.appendChild(kO); kinds.appendChild(kF); hold.appendChild(kinds);
        var prev = el("div", "lr__swap-prev"), memo = el("input"); memo.maxLength = 200; memo.placeholder = "예) 학생이 학원 시간이 바뀌어서 부탁드려요";
        var mf = field("상대 선생님께 한마디 (선택)", memo), go = btn("서로 바꾸기"), m = el("p", "sys-msg");
        [prev, mf, go, m].forEach(function (n) { hold.appendChild(n); });
        function pair() { var o = sel.value === "" ? null : list[Number(sel.value)]; return o && (mine0 ? [mine0, o] : [o, other0]); }
        function draw() {
          var p = pair(), direct = p && (d.admin || (p[0].edit && p[1].edit));
          var canF = p && p[0].kind === "정규" && p[1].kind === "정규" && monday(p[0].date) === monday(p[1].date);
          if (!canF) mode = "once";
          kF.disabled = !canF; kO.classList.toggle("is-on", mode === "once"); kF.classList.toggle("is-on", mode === "from");
          prev.textContent = ""; mf.hidden = !p || direct; go.disabled = !p;
          go.textContent = !p || direct ? "바로 서로 바꾸기" : "바꾸기 요청 보내기";
          if (!p) return;
          function after(x, y) { var e = y.st + x.en - x.st; return (x.edit || d.director ? who(x) : "다른 선생님 수업") + " → " + (mode === "from" ? "매주 " + WD[wdOf(y.date)] : md(y.date)) + " " + y.start + "~" + hhmm(e) + " · " + y.room + "번방"; }
          prev.appendChild(el("b", null, "이렇게 바뀌어요"));
          prev.appendChild(el("p", null, after(p[0], p[1]))); prev.appendChild(el("p", null, after(p[1], p[0])));
          prev.appendChild(el("p", "sys-note", mode === "from" ? "고른 주부터 매주 바뀐 시간으로 열려요." : "이번만 바뀌고 그다음부터는 원래 시간 그대로예요."));
          if (!canF) prev.appendChild(el("p", "sys-note", "'앞으로 계속'은 같은 주의 정규 수업끼리만 돼요."));
          if (!direct) prev.appendChild(el("p", "sys-note", "다른 선생님 수업이라 그 선생님(또는 관리자)이 수락하면 바뀌어요. 급하면 직접 말씀해 주세요."));
        }
        sel.addEventListener("change", function () { say(m, ""); draw(); });
        kO.addEventListener("click", function () { mode = "once"; draw(); });
        kF.addEventListener("click", function () { mode = "from"; draw(); });
        draw();
        go.addEventListener("click", function () {
          var p = pair(); if (!p) return;
          go.disabled = true; say(m, "처리하는 중…");
          call("lesson_room_swap", { p_a: p[0].id, p_a_day: p[0].date, p_b: p[1].id, p_b_day: p[1].date, p_mode: mode, p_memo: mf.hidden ? null : memo.value.trim() || null }).then(function (r) {
            go.disabled = false;
            if (!r || !r.ok) { say(m, (r && r.error) || "바꾸지 못했어요.", "error"); return; }
            done(r.done ? "서로 바꿨어요." + (r.skips ? " ⚠️ 앞으로 빼 두었던 날이 " + r.skips + "번 있어요. 새 시간에서 다시 확인해 주세요." : "") : "요청을 보냈어요. 상대 선생님이 수락하면 바뀌어요.");
          });
        });
      });
    }
    function moveForm(it, mode) {
      var title = it.kind !== "정규" ? it.kind + " 옮기기" : mode === "once" ? md(it.date) + " 한 번만 다른 시간으로" : "정규 변경 (이날부터 새 시간)";
      show(title + " · " + who(it));
      panel.appendChild(el("p", "sys-note", it.kind !== "정규" ? "새 날짜 · 시간 · 방을 고르세요."
        : mode === "once" ? md(it.date) + " 정규 수업은 빠지고, 고른 날짜에 보강으로 들어가요."
        : "고른 날짜부터 새 요일 · 시간 · 방으로 매주 열려요. 원래 시간 수업은 " + md(it.date) + (it.date === st.data.today && it.st <= nowMinKst() ? " 다음 수업" : "") + "부터 없어지고, 그 전 수업은 그대로예요."));
      var date = el("input"); date.type = "date"; date.min = st.data.today; date.value = it.date < st.data.today ? st.data.today : it.date;
      var dHint = el("small", "lr__dhint");
      var time = timeSelects(it.st);
      var mins = minutesSelect(it.en - it.st);
      var room = roomSelect(it.room);
      var grid = el("div", "lr__fgrid");
      grid.appendChild(field(mode === "from" && it.kind === "정규" ? "새 시간 첫 수업 날짜" : "새 날짜", date, dHint));
      grid.appendChild(field("시작 시간", time.node));
      grid.appendChild(field("수업 시간", mins));
      grid.appendChild(field("레슨실", room));
      panel.appendChild(grid);
      function hint() {
        if (!date.value) { dHint.textContent = ""; return; }
        if (!(mode === "from" && it.kind === "정규")) { dHint.textContent = md(date.value); return; }
        var last = addDays(date.value, -1), gap = date.value > it.date ? " · " + (last === it.date ? md(it.date) : md(it.date) + " ~ " + md(last)) + " 원래 시간 수업은 없어요" : "";
        dHint.textContent = "매주 " + WD[wdOf(date.value)] + "요일 · " + md(date.value) + "부터" + gap;
      }
      date.addEventListener("change", hint);
      hint();
      var go = btn("옮기기");
      var m = el("p", "sys-msg");
      go.addEventListener("click", function () {
        if (!date.value) { say(m, "날짜를 골라주세요.", "error"); return; }
        go.disabled = true;
        say(m, "옮기는 중…");
        call("lesson_room_move", { p_id: it.id, p_mode: mode, p_on: it.date, p_date: date.value, p_room: room.value, p_start: time.value(), p_minutes: Number(mins.value) }).then(function (r) {
          go.disabled = false;
          if (!r || !r.ok) { say(m, (r && r.error) || "옮기지 못했어요.", "error"); return; }
          if (date.value < st.from || date.value > addDays(st.from, 6)) st.from = monday(date.value);
          st.day = date.value;
          done("옮겼어요 · " + room.value + " · " + md(date.value) + " " + time.value());
        });
      });
      panel.appendChild(go);
      panel.appendChild(m);
    }

    prev.addEventListener("click", function () { st.from = addDays(st.from, -7); st.day = addDays(st.day, -7); load(); });
    next.addEventListener("click", function () { st.from = addDays(st.from, 7); st.day = addDays(st.day, 7); load(); });
    today.addEventListener("click", function () { st.day = todayKst(); st.from = monday(st.day); load(); });
    pick.addEventListener("change", function () { if (!pick.value) return; st.day = pick.value; st.from = monday(pick.value); load(); });
    mDay.addEventListener("click", function () { st.mode = "day"; load(); });
    mWeek.addEventListener("click", function () { st.mode = "week"; load(); });
    mFree.addEventListener("click", function () { st.mode = "free"; load(); });
    add.addEventListener("click", function () { if (st.data) openForm({ date: st.day }); });
    shoot.addEventListener("click", function () { if (st.data) openForm({ date: st.day, kind: "촬영", minutes: 60 }); });
    load();
  }

  window.LeeshLessonRoom = { render: render };
})();
