/* 입시 컨설팅 리포트 (원장님 2026-12-02 "원장님이 진행하는 입시반 컨설팅 미팅 메뉴, 작성은 원장님만 · 관리자 · 선생님들은 보기만 · 학생은 보이면 안 돼").
   원장님 종이 양식 "입시 컨설팅 리포트" 그대로: 00 학생 정보 · 01 목표 학교 · 02 보컬 · 퍼포먼스 진단 · 03 기초 · 전공 역량 · 04 추천 클래스 · 05 관리 로드맵 · 06 원장 메모.
   지금은 원장님(선생님 화면 "원장님") · 관리자만 보고 씀 (원장님 2026-12-02 "직접 해보고 넣게"). 선생님 보기(담당 학생만)는 서버 settings.ipsi_teachers를 켜야. 학생 · 학부모 못 봄.
   LeeshIpsi.render(box, call) — call(fn, args)는 서버 결과를 돌려주는 Promise. */
(function () {
  var DIAG = [
    ["기본기", "FUNDAMENTALS", ["음정", "박자 · 리듬", "발성 · 호흡", "내추럴 보이스"]],
    ["보컬 테크닉", "TECHNIQUE", ["고음", "톤 메이킹", "꾸밈음", "감정 표현"]],
    ["액팅", "ACTING", ["표정", "스피치", "제스처", "바디 컨트롤"]],
    ["스타일링", "STYLING", ["헤어 · 메이크업", "의상", "이미지 메이킹", "체형 · 컨디션 관리"]]
  ];
  var BASE = ["시창", "청음", "화성학 · 기초이론", "피아노 · 미디"];
  var SPECIAL = ["댄스", "연기", "무용"];
  var LEVELS = ["강점", "보통", "보완"];
  var KINDS = ["예고 입시", "예대 입시", "오디션 병행"];
  var TARGET_CHECKS = [["p", "1 · 2차 실기"], ["s", "시창 · 청음"], ["t", "특기"]];
  var CLASSES = [
    ["기본", null, ["1:1 보컬 레슨", "맞춤 입시전략집", "월 1회 담당 선생님 전화 진학상담", "분기 1회 원장 상담"]],
    ["필수", "must", ["입시 모의실기", "퍼포먼스 액팅"]],
    ["선택", "pick", ["그룹레슨(피드백)", "건반화성학", "미디", "댄스", "연기"]],
    ["특강", "extra", ["스타일링", "헤어 · 메이크업", "스피치", "멘탈 관리"]]
  ];
  var ROAD = [["OT 진단", "레벨테스트\n입시 상담"], ["상시 레슨", "1:1 보컬\n입시곡 · 오디션곡"], ["월 · 분기 상담", "월 1회 전화 진학상담\n분기 1회 원장 상담"],
    ["D-3개월", "집중 과정\n모의실기 · 액팅"], ["D-1개월", "실전 과정\n소극장 리허설"]];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function today() { var k = new Date(Date.now() + 9 * 3600000); return k.toISOString().slice(0, 10); }
  function ymd(d) { var p = String(d || "").split("-"); return p.length === 3 ? p[0] + ". " + Number(p[1]) + ". " + Number(p[2]) + "." : ""; }
  function stamp(iso) {
    if (!iso) return "";
    var k = new Date(new Date(iso).getTime() + 9 * 3600000), h = k.getUTCHours(), mi = k.getUTCMinutes();
    return (k.getUTCMonth() + 1) + "/" + k.getUTCDate() + " " + (h < 12 ? "오전 " : "오후 ") + (h % 12 || 12) + ":" + String(mi).padStart(2, "0");
  }
  function blank() {
    return { info: { school: "", year: "", month: "", teacher: "", kind: [] },
      targets: [{ school: "" }, { school: "" }, { school: "" }], diag: {}, strong: "", grow: "", base: {}, special: [], specialEtc: "", classes: [], road: "", memo: "" };
  }
  function fix(d) {
    var b = blank();
    d = d && typeof d === "object" ? d : {};
    Object.keys(b).forEach(function (k) { if (d[k] == null) d[k] = b[k]; });
    d.info = Object.assign(b.info, d.info || {});
    if (!Array.isArray(d.info.kind)) d.info.kind = [];
    while (d.targets.length < 3) d.targets.push({ school: "" });
    ["special", "classes"].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    return d;
  }

  var activeFlush = null;
  window.addEventListener("pagehide", function () { if (activeFlush) activeFlush(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && activeFlush) activeFlush(); });

  function render(box, call) {
    activeFlush = null;
    box.textContent = "";
    box.appendChild(el("p", "sys-note", "불러오는 중…"));
    call("ipsi_reports_list", {}).then(function (d) {
      if (!d || !d.ok) { box.textContent = ""; box.appendChild(el("p", "sys-msg sys-msg--err", (d && d.error) || "불러오지 못했어요.")); return; }
      list(box, call, d);
    });
  }

  function list(box, call, d) {
    box.textContent = "";
    var top = el("div", "ip__bar");
    top.appendChild(el("p", "ip__lead", d.write
      ? "📝 원장님이 쓰는 입시반 컨설팅 리포트예요. 지금은 원장님 · 관리자만 보고 쓸 수 있어요 (선생님 · 학생 · 학부모에게는 안 보여요)."
      : "📝 원장님이 쓴 입시반 컨설팅 리포트예요. 보기만 할 수 있어요 (학생 · 학부모에게는 안 보여요)."));
    if (d.write) {
      var add = el("button", "sys-btn ip__new", "+ 새 리포트 쓰기");
      add.type = "button";
      add.addEventListener("click", function () { open(box, call, d, null); });
      top.appendChild(add);
    }
    box.appendChild(top);
    var items = d.items || [];
    if (!items.length) {
      box.appendChild(el("p", "book__empty", d.write ? "아직 쓴 리포트가 없어요. \"+ 새 리포트 쓰기\"로 시작해요." : "아직 볼 수 있는 리포트가 없어요. 원장님이 담당 학생 리포트를 쓰면 여기에 보여요."));
      return;
    }
    var find = el("input", "ip__find");
    find.type = "search";
    find.placeholder = "이름 · 담당 · 학교로 찾기";
    box.appendChild(find);
    var ul = el("div", "ip__list");
    box.appendChild(ul);
    function draw() {
      ul.textContent = "";
      var q = find.value.trim();
      items.filter(function (x) { return !q || [x.name, x.teacher, x.school].join(" ").indexOf(q) >= 0; }).forEach(function (x) {
        var b = el("button", "ip__item");
        b.type = "button";
        var l = el("span", "ip__iname", x.name);
        if (x.status && x.status !== "재원") l.appendChild(el("small", null, " (" + x.status + ")"));
        b.appendChild(l);
        var sub = [ymd(x.day)];
        if (x.teacher) sub.push("담당 " + x.teacher);
        if (x.school) sub.push(x.school);
        if (!x.member) sub.push("명단 연결 안 됨");
        b.appendChild(el("span", "ip__isub", sub.join(" · ")));
        if ((x.kind || []).length) {
          var tags = el("span", "ip__itags");
          x.kind.forEach(function (k) { tags.appendChild(el("i", null, k)); });
          b.appendChild(tags);
        }
        b.addEventListener("click", function () { open(box, call, d, x.id); });
        ul.appendChild(b);
      });
      if (!ul.children.length) ul.appendChild(el("p", "book__empty", "찾는 리포트가 없어요."));
    }
    find.addEventListener("input", draw);
    draw();
  }

  function open(box, call, listData, id) {
    box.textContent = "";
    if (!id) return editor(box, call, listData, { id: null, member: null, name: "", day: today(), data: blank() }, true);
    box.appendChild(el("p", "sys-note", "불러오는 중…"));
    call("ipsi_report_get", { p_id: id }).then(function (r) {
      box.textContent = "";
      if (!r || !r.ok) { box.appendChild(el("p", "sys-msg sys-msg--err", (r && r.error) || "불러오지 못했어요.")); return; }
      editor(box, call, listData, r.item, !!r.write);
    });
  }

  function editor(box, call, listData, item, write) {
    var cur = { id: item.id, member: item.member || null, name: item.name || "", day: item.day || today(), data: fix(item.data) };
    var D = cur.data, timer = null, busy = false, again = false, dirty = false;

    var bar = el("div", "ip__tools");
    var back = el("button", "sys-link", "← 리포트 목록");
    back.type = "button";
    back.addEventListener("click", function () { flush().then(function () { render(box, call); }); });
    bar.appendChild(back);
    var status = el("span", "ip__status", write ? (cur.id ? "저장됨 " + stamp(item.updated) : "새 리포트 · 학생을 고르거나 이름을 적으면 저절로 저장돼요") : "보기만 할 수 있어요");
    bar.appendChild(status);
    if (write) {
      var sv = el("button", "sys-btn", "저장");
      sv.type = "button";
      sv.addEventListener("click", function () { dirty = true; flush(); });
      bar.appendChild(sv);
      if (cur.id) {
        var del = el("button", "sys-link ip__del", "지우기");
        del.type = "button";
        var armed = false;
        del.addEventListener("click", function () {
          if (!armed) { armed = true; del.textContent = "한 번 더 누르면 지워요"; setTimeout(function () { armed = false; del.textContent = "지우기"; }, 4000); return; }
          call("ipsi_report_delete", { p_id: cur.id }).then(function (r) {
            if (!r || !r.ok) { status.textContent = (r && r.error) || "지우지 못했어요."; return; }
            render(box, call);
          });
        });
        bar.appendChild(del);
      }
    }
    var prt = el("button", "sys-link", "🖨 인쇄");
    prt.type = "button";
    prt.addEventListener("click", function () { flush().then(function () { document.body.classList.add("ip-printing"); window.print(); setTimeout(function () { document.body.classList.remove("ip-printing"); }, 500); }); });
    bar.appendChild(prt);
    box.appendChild(bar);

    function changed() {
      if (!write) return;
      dirty = true;
      status.textContent = "저장 기다리는 중…";
      clearTimeout(timer);
      timer = setTimeout(flush, 1500);
    }
    function flush() {
      clearTimeout(timer);
      if (!write || !dirty) return Promise.resolve();
      if (!cur.member && !cur.name.trim()) { status.textContent = "학생을 고르거나 이름을 적으면 저장돼요"; return Promise.resolve(); }
      if (busy) { again = true; return Promise.resolve(); }
      busy = true; dirty = false;
      status.textContent = "저장 중…";
      return call("ipsi_report_save", { p_id: cur.id, p_member: cur.member, p_name: cur.name.trim(), p_day: cur.day, p_data: D }).then(function (r) {
        busy = false;
        if (!r || !r.ok) { dirty = true; status.textContent = "⚠️ " + ((r && r.error) || "저장하지 못했어요. 잠시 뒤 다시 저장돼요."); timer = setTimeout(flush, 8000); return; }
        cur.id = r.id;
        status.textContent = "저장됨 " + stamp(new Date().toISOString());
        if (again) { again = false; return flush(); }
      }, function () { busy = false; dirty = true; status.textContent = "⚠️ 연결이 끊겼어요. 잠시 뒤 다시 저장돼요."; timer = setTimeout(flush, 8000); });
    }
    activeFlush = function () { if (dirty) flush(); };

    // 작은 도우미: 글 칸 · 고르기 칩 · 네모 칸
    function input(val, set, ph, cls, area) {
      var i = el(area ? "textarea" : "input", "ip__in" + (cls ? " " + cls : ""));
      if (!area) i.type = "text";
      i.value = val || "";
      if (ph) i.placeholder = write ? ph : "";
      i.maxLength = area ? 2000 : 120;
      if (area) i.rows = 3;
      i.disabled = !write;
      i.addEventListener("input", function () { set(i.value); changed(); });
      return i;
    }
    function check(on, set, label) {
      var b = el("button", "ip__box" + (on ? " is-on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.appendChild(el("span", "ip__sq", on ? "✓" : ""));
      if (label) b.appendChild(el("span", null, label));
      b.disabled = !write;
      b.addEventListener("click", function () {
        on = !on; set(on);
        b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        b.firstChild.textContent = on ? "✓" : "";
        changed();
      });
      return b;
    }
    function listCheck(arr, v, label) {
      return check(arr.indexOf(v) >= 0, function (on) {
        var i = arr.indexOf(v);
        if (on && i < 0) arr.push(v);
        if (!on && i >= 0) arr.splice(i, 1);
      }, label || v);
    }
    function levels(obj, key) {
      var w = el("span", "ip__lv");
      LEVELS.forEach(function (lv, n) {
        var b = el("button", "ip__chip ip__chip--" + n + (obj[key] === lv ? " is-on" : ""), lv);
        b.type = "button";
        b.disabled = !write;
        b.addEventListener("click", function () {
          obj[key] = obj[key] === lv ? "" : lv;
          Array.prototype.forEach.call(w.children, function (c) { c.classList.toggle("is-on", c.textContent === obj[key]); });
          changed();
        });
        w.appendChild(b);
      });
      return w;
    }
    function section(no, title, sub) {
      var s = el("section", "ip__sec");
      var h = el("h4", "ip__h");
      h.appendChild(el("b", "ip__no", no));
      h.appendChild(document.createTextNode(" " + title));
      if (sub) h.appendChild(el("small", null, sub));
      s.appendChild(h);
      return s;
    }
    function field(label, node, cls) {
      var f = el("div", "ip__f" + (cls ? " " + cls : ""));
      f.appendChild(el("span", "ip__fl", label));
      f.appendChild(node);
      return f;
    }

    var sheet = el("div", "ip__sheet");
    box.appendChild(sheet);

    // 머리
    var head = el("div", "ip__head");
    var hl = el("div");
    hl.appendChild(el("p", "ip__brand", "LEE SONG HEE VOCAL LESSON ACADEMY"));
    hl.appendChild(el("h3", "ip__title", "입시 컨설팅 리포트"));
    hl.appendChild(el("p", "ip__sub", "레벨테스트 · 첫 OT 진단 | 예고입시반 · 예대입시반 (오디션 병행 선택)"));
    head.appendChild(hl);
    var day = el("input", "ip__in ip__day");
    day.type = "date";
    day.value = cur.day;
    day.disabled = !write;
    day.addEventListener("change", function () { if (day.value) { cur.day = day.value; changed(); } });
    head.appendChild(field("진단일", day, "ip__f--day"));
    sheet.appendChild(head);

    // 00 학생 정보
    var s0 = section("00", "학생 정보");
    var g0 = el("div", "ip__grid2");
    var nameIn = input(cur.name, function (v) { cur.name = v; }, "학생 이름");
    var teachIn = input(D.info.teacher, function (v) { D.info.teacher = v; }, "담당 강사");
    if (write) {
      var pick = el("select", "ip__in ip__pick");
      pick.setAttribute("aria-label", "학생 고르기");
      var o0 = el("option", null, "명단에서 학생 고르기…");
      o0.value = "";
      pick.appendChild(o0);
      var groups = {};
      (listData.students || []).forEach(function (m) {
        var t = m.teacher || "담당 없음";
        (groups[t] = groups[t] || []).push(m);
      });
      Object.keys(groups).sort(function (a, b) { return a === "담당 없음" ? 1 : b === "담당 없음" ? -1 : a < b ? -1 : 1; }).forEach(function (t) {
        var og = el("optgroup");
        og.label = t;
        groups[t].forEach(function (m) {
          var o = el("option", null, m.name + (m.status !== "재원" ? " (" + m.status + ")" : ""));
          o.value = m.id;
          if (m.id === cur.member) o.selected = true;
          og.appendChild(o);
        });
        pick.appendChild(og);
      });
      var none = el("option", null, "명단에 없는 학생 (이름만 적기 · 선생님에게는 안 보여요)");
      none.value = "-";
      if (cur.id && !cur.member) none.selected = true;
      pick.appendChild(none);
      pick.addEventListener("change", function () {
        if (pick.value === "-" || !pick.value) { cur.member = null; changed(); return; }
        var m = (listData.students || []).filter(function (x) { return x.id === pick.value; })[0];
        cur.member = m.id; cur.name = m.name; nameIn.value = m.name;
        if (m.teacher && !D.info.teacher) { D.info.teacher = m.teacher === "원장님" ? "이송희 원장" : m.teacher; teachIn.value = D.info.teacher; }
        changed();
      });
      var nf = el("div", "ip__namebox");
      nf.appendChild(pick);
      nf.appendChild(nameIn);
      g0.appendChild(field("이름", nf));
    } else {
      g0.appendChild(field("이름", nameIn));
    }
    g0.appendChild(field("학교 · 학년", input(D.info.school, function (v) { D.info.school = v; }, "예: ○○중 3")));
    var term = el("div", "ip__term");
    var y = input(D.info.year, function (v) { D.info.year = v; }, "2027", "ip__in--sm");
    y.inputMode = "numeric"; y.maxLength = 4;
    var mo = input(D.info.month, function (v) { D.info.month = v; }, "10", "ip__in--xs");
    mo.inputMode = "numeric"; mo.maxLength = 2;
    term.appendChild(y); term.appendChild(el("span", null, "년"));
    term.appendChild(mo); term.appendChild(el("span", null, "월"));
    g0.appendChild(field("입시 시기", term));
    g0.appendChild(field("담당 강사", teachIn));
    s0.appendChild(g0);
    var kinds = el("div", "ip__checks");
    KINDS.forEach(function (k) { kinds.appendChild(listCheck(D.info.kind, k)); });
    s0.appendChild(field("지원 구분", kinds, "ip__f--line"));
    sheet.appendChild(s0);

    // 01 목표 학교
    var s1 = section("01", "목표 학교", "학교별 실기 전형 확인");
    var tw = el("div", "ip__twrap");
    var tb = el("table", "ip__tbl");
    var thr = el("tr");
    ["구분", "학교 · 학과"].concat(TARGET_CHECKS.map(function (c) { return c[1]; })).forEach(function (t) { thr.appendChild(el("th", null, t)); });
    var thd = el("thead"); thd.appendChild(thr); tb.appendChild(thd);
    var tbd = el("tbody");
    D.targets.slice(0, 3).forEach(function (t, i) {
      var tr = el("tr");
      tr.appendChild(el("th", null, (i + 1) + "지망"));
      var td = el("td"); td.appendChild(input(t.school, function (v) { t.school = v; }, "학교 · 학과")); tr.appendChild(td);
      TARGET_CHECKS.forEach(function (c) {
        var cd = el("td", "ip__c");
        var b = check(!!t[c[0]], function (on) { t[c[0]] = on; });
        b.setAttribute("aria-label", (i + 1) + "지망 " + c[1]);
        cd.appendChild(b);
        tr.appendChild(cd);
      });
      tbd.appendChild(tr);
    });
    tb.appendChild(tbd); tw.appendChild(tb); s1.appendChild(tw);
    sheet.appendChild(s1);

    // 02 보컬 · 퍼포먼스 진단
    var s2 = section("02", "보컬 · 퍼포먼스 진단", "레벨테스트 · 첫 레슨 기준");
    var g2 = el("div", "ip__grid2");
    DIAG.forEach(function (g) {
      var c = el("div", "ip__card");
      var h = el("p", "ip__ch", g[0]);
      h.appendChild(el("small", null, g[1]));
      c.appendChild(h);
      g[2].forEach(function (k) {
        var r = el("div", "ip__row");
        r.appendChild(el("span", "ip__rl", k));
        r.appendChild(levels(D.diag, k));
        c.appendChild(r);
      });
      g2.appendChild(c);
    });
    s2.appendChild(g2);
    s2.appendChild(el("p", "ip__small", "첫 레슨 기준 진단이며, 레슨을 진행하며 함께 업데이트됩니다."));
    var g2b = el("div", "ip__grid2");
    var st = el("div", "ip__memo"); st.appendChild(el("p", "ip__ml", "지금의 강점")); st.appendChild(input(D.strong, function (v) { D.strong = v; }, "잘하는 점을 적어요", null, true)); g2b.appendChild(st);
    var gr = el("div", "ip__memo"); gr.appendChild(el("p", "ip__ml", "함께 키워갈 부분")); gr.appendChild(input(D.grow, function (v) { D.grow = v; }, "앞으로 키워갈 점을 적어요", null, true)); g2b.appendChild(gr);
    s2.appendChild(g2b);
    sheet.appendChild(s2);

    // 03 기초 · 전공 역량
    var s3 = section("03", "기초 · 전공 역량", "목표 학교 요구 과목과 함께 확인");
    var g3 = el("div", "ip__grid2 ip__grid2--rows");
    BASE.forEach(function (k) {
      var r = el("div", "ip__row");
      r.appendChild(el("span", "ip__rl", k));
      r.appendChild(levels(D.base, k));
      g3.appendChild(r);
    });
    var sp = el("div", "ip__row ip__row--wrap");
    sp.appendChild(el("span", "ip__rl", "특기"));
    var spb = el("span", "ip__checks");
    SPECIAL.forEach(function (k) { spb.appendChild(listCheck(D.special, k)); });
    spb.appendChild(input(D.specialEtc, function (v) { D.specialEtc = v; }, "기타 (예: 랩)", "ip__in--sm"));
    sp.appendChild(spb);
    g3.appendChild(sp);
    s3.appendChild(g3);
    sheet.appendChild(s3);

    // 04 추천 클래스
    var s4 = section("04", "추천 클래스", "학생별 필요 과목 체크");
    CLASSES.forEach(function (c) {
      var r = el("div", "ip__crow");
      r.appendChild(el("span", "ip__ck", c[0]));
      var w = el("div", "ip__checks");
      c[2].forEach(function (k) {
        if (!c[1]) w.appendChild(el("span", "ip__fixed", k));
        else w.appendChild(listCheck(D.classes, c[1] + ":" + k, k));
      });
      r.appendChild(w);
      s4.appendChild(r);
    });
    sheet.appendChild(s4);

    // 05 관리 로드맵 (지금 단계를 눌러 표시)
    var s5 = section("05", "관리 로드맵", write ? "지금 단계를 눌러 표시해요" : null);
    var rd = el("div", "ip__road");
    ROAD.forEach(function (r) {
      var b = el("button", "ip__step" + (D.road === r[0] ? " is-on" : ""));
      b.type = "button";
      b.disabled = !write;
      b.appendChild(el("b", null, r[0]));
      b.appendChild(el("span", null, r[1]));
      b.addEventListener("click", function () {
        D.road = D.road === r[0] ? "" : r[0];
        Array.prototype.forEach.call(rd.children, function (x) { x.classList.toggle("is-on", x.firstChild.textContent === D.road); });
        changed();
      });
      rd.appendChild(b);
    });
    s5.appendChild(rd);
    sheet.appendChild(s5);

    // 06 원장 메모
    var s6 = section("06", "원장 메모", "레슨 방향 · 입시 컨설팅");
    var mm = input(D.memo, function (v) { D.memo = v; }, "레슨 방향 · 입시 컨설팅 메모", "ip__in--memo", true);
    mm.rows = 6; mm.maxLength = 4000;
    s6.appendChild(mm);
    sheet.appendChild(s6);

    var foot = el("div", "ip__foot");
    foot.appendChild(el("b", null, "이송희보컬레슨학원"));
    foot.appendChild(el("span", null, "상담 · 카카오톡채널 [이송희보컬레슨학원]"));
    sheet.appendChild(foot);
  }

  window.LeeshIpsi = { render: render };
})();
