/* 입시 컨설팅 리포트 (원장님 2026-12-02 "원장님이 진행하는 입시반 컨설팅 미팅 메뉴, 작성은 원장님만 · 관리자 · 선생님들은 보기만 · 학생은 보이면 안 돼").
   원장님 종이 양식 "입시 컨설팅 리포트" 그대로: 00 학생 정보 · 01 목표 학교 · 02 보컬 · 퍼포먼스 진단 · 03 기초 · 전공 역량 · 04 추천 클래스 · 05 관리 로드맵 · 06 원장 메모.
   지금은 원장님(선생님 화면 "원장님") · 관리자만 보고 씀 (원장님 2026-12-02 "직접 해보고 넣게"). 선생님 보기(담당 학생만)는 서버 settings.ipsi_teachers를 켜야. 학생 · 학부모 못 봄.
   원장님 2026-12-09: 01 목표 학교 = 1차 실기 · 2차 실기 따로 + 12지망까지(안 쓰는 줄은 접어 둠, 눌러서 펼침) · "📄 문서로 저장" = 가정통신문 모양 문서를 쪽마다 그림(JPG) 한 장씩 (2026-12-10, 예전엔 PDF 한 파일)
   (js/vendor/html2canvas (MIT)를 누를 때만 불러와 이 기기 안에서 만듦, 서버로 안 보냄).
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
  var TARGET_CHECKS = [["p1", "1차 실기"], ["p2", "2차 실기"], ["s", "시창 · 청음"], ["t", "특기"]];
  var MAX_T = 12, MIN_T = 3; // 12지망까지, 처음엔 3줄만 보임
  var H2C_SRC = "js/vendor/html2canvas/html2canvas.min.js";
  var CLASSES = [
    ["기본", null, ["1:1 보컬 레슨", "맞춤 입시전략집", "월 1회 담당 선생님 전화 진학상담", "분기 1회 원장 상담"]],
    ["필수", "must", ["입시 모의실기", "퍼포먼스 액팅"]],
    ["선택", "pick", ["그룹레슨(피드백)", "건반화성학", "미디", "댄스"], "*별도 수강료"], // 원장님 2026-12-10: 연기 뺌 · 선택 수업은 별도 수강료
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
      targets: [{ school: "" }, { school: "" }, { school: "" }], diag: {}, strong: "", grow: "", base: {}, special: [], specialEtc: "", classes: [], classNotes: {}, road: "", memo: "" };
  }
  function fix(d) {
    var b = blank();
    d = d && typeof d === "object" ? d : {};
    Object.keys(b).forEach(function (k) { if (d[k] == null) d[k] = b[k]; });
    d.info = Object.assign(b.info, d.info || {});
    if (!Array.isArray(d.info.kind)) d.info.kind = [];
    if (!Array.isArray(d.targets)) d.targets = [];
    d.targets = d.targets.slice(0, MAX_T).map(function (t) {
      t = t && typeof t === "object" ? t : { school: "" };
      // 예전 "1 · 2차 실기" 한 칸(p) → 1차 · 2차 둘 다
      if (t.p != null) { if (t.p && t.p1 == null && t.p2 == null) { t.p1 = true; t.p2 = true; } delete t.p; }
      return t;
    });
    while (d.targets.length < MAX_T) d.targets.push({ school: "" });
    ["special", "classes"].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    if (!d.classNotes || typeof d.classNotes !== "object" || Array.isArray(d.classNotes)) d.classNotes = {};
    return d;
  }

  function usedT(t) { return !!(t && (String(t.school || "").trim() || t.p1 || t.p2 || t.s || t.t)); }
  function lastUsed(ts) { var n = 0; ts.forEach(function (t, i) { if (usedT(t)) n = i + 1; }); return n; }
  // 저장할 때는 뒤쪽 빈 지망 줄을 뺌 (3줄은 남김)
  function packed(D) { return Object.assign({}, D, { targets: D.targets.slice(0, Math.max(MIN_T, lastUsed(D.targets))) }); }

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
      r.item.moved = r.moved || null;
      editor(box, call, listData, r.item, !!r.write);
    });
  }

  function editor(box, call, listData, item, write) {
    var cur = { id: item.id, member: item.member || null, name: item.name || "", day: item.day || today(), data: fix(item.data) };
    var D = cur.data, timer = null, busy = false, again = false, dirty = false;
    var moved = item.moved || null, mvLabel = function () {}, mvNote = null;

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
    var docB = el("button", "sys-btn ip__docbtn", "📄 문서로 저장");
    docB.type = "button";
    docB.title = "가정통신문 모양으로 정리한 문서를 쪽마다 그림(JPG) 한 장씩 내려받아요";
    docB.addEventListener("click", function () {
      if (docB.disabled) return;
      if (!cur.name.trim()) { status.textContent = "학생 이름을 먼저 적어주세요."; return; }
      docB.disabled = true;
      var was = docB.textContent;
      docB.textContent = "문서 만드는 중…";
      flush().then(function () { return saveDoc(cur); }).then(function (r) {
        status.textContent = r.shared ? "📄 문서 " + r.count + "장을 공유 창으로 넘겼어요 (이미지 저장 · 카톡으로 보낼 수 있어요)."
          : "📄 문서 " + r.count + "장을 그림 파일로 저장했어요 (내려받기 폴더 · " + r.names.join(", ") + ")" + (r.count > 1 ? ". 여러 파일 내려받기를 물으면 \"허용\"을 눌러 주세요." : ".");
      }, function (e) {
        status.textContent = "⚠️ 문서를 만들지 못했어요. 🖨 인쇄 → PDF로 저장을 써 주세요.";
        if (window.console) console.error(e);
      }).then(function () { docB.disabled = false; docB.textContent = was; });
    });
    bar.appendChild(docB);
    if (write) {
      var mvB = el("button", "sys-btn ip__mvbtn"), mvX = el("button", "sys-link ip__mvx", "레슨 시트에서 빼기");
      mvB.type = "button"; mvX.type = "button";
      mvB.title = "이 리포트를 정리해서 담당 선생님 레슨 시트(곡·자료)에 넣어요. 학생에게는 안 보여요.";
      mvNote = el("p", "ip__moved");
      mvLabel = function () {
        mvB.textContent = moved ? "📋 레슨 시트에 다시 옮기기" : "📋 레슨 시트로 옮기기";
        mvX.hidden = !moved;
        mvNote.hidden = !moved;
        if (moved) mvNote.textContent = "📋 담당 선생님 레슨 시트(곡·자료)에 옮겨져 있어요" + (moved.at ? " · " + stamp(moved.at) : "") + ". 담당 선생님 · 관리자만 보고, 학생에게는 안 보여요. 리포트를 고치면 저절로 따라 바뀌어요"
          + (moved.edited ? " (선생님이 시트를 직접 고쳐서 지금은 그대로 두고 있어요 · \"다시 옮기기\"를 누르면 리포트 내용으로 덮어요)." : ".");
      };
      mvB.addEventListener("click", function () {
        if (mvB.disabled) return;
        if (!cur.member) { status.textContent = "명단에서 학생을 고른 리포트만 레슨 시트로 옮길 수 있어요."; return; }
        mvB.disabled = true;
        dirty = dirty || !cur.id;
        Promise.resolve(flush()).then(function () {
          if (!cur.id || dirty) { status.textContent = "리포트가 저장된 뒤에 다시 눌러 주세요."; return; }
          return call("consult_to_sheet", { p_kind: "ipsi", p_ref: cur.id, p_sheet: sheetOf(cur) }).then(function (r) {
            if (!r || !r.ok) { status.textContent = "⚠️ " + ((r && r.error) || "옮기지 못했어요."); return; }
            moved = { id: r.id, at: r.at, edited: false };
            mvLabel();
            status.textContent = "📋 " + (r.teacher ? r.teacher + " 선생님 " : "담당 선생님 ") + "레슨 시트(곡·자료)에 옮겼어요. 학생에게는 안 보여요."
              + (r.status && r.status !== "재원" && r.status !== "휴원" ? " (지금 " + r.status + " 학생이라 선생님 화면에는 안 나와요.)" : "");
          });
        }).then(function () { mvB.disabled = false; }, function () { mvB.disabled = false; status.textContent = "⚠️ 연결이 끊겼어요. 다시 눌러 주세요."; });
      });
      var mvArmed = false;
      mvX.addEventListener("click", function () {
        if (!mvArmed) { mvArmed = true; mvX.textContent = "한 번 더 누르면 빼요"; setTimeout(function () { mvArmed = false; mvX.textContent = "레슨 시트에서 빼기"; }, 4000); return; }
        mvArmed = false; mvX.textContent = "레슨 시트에서 빼기";
        call("consult_sheet_remove", { p_kind: "ipsi", p_ref: cur.id }).then(function (r) {
          if (!r || !r.ok) { status.textContent = "⚠️ " + ((r && r.error) || "빼지 못했어요."); return; }
          moved = null; mvLabel();
          status.textContent = "레슨 시트에서 뺐어요. 리포트는 그대로 있어요.";
        });
      });
      bar.appendChild(mvB);
      bar.appendChild(mvX);
    }
    box.appendChild(bar);
    if (mvNote) { box.appendChild(mvNote); mvLabel(); }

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
      return call("ipsi_report_save", { p_id: cur.id, p_member: cur.member, p_name: cur.name.trim(), p_day: cur.day, p_data: packed(D) }).then(function (r) {
        busy = false;
        if (!r || !r.ok) { dirty = true; status.textContent = "⚠️ " + ((r && r.error) || "저장하지 못했어요. 잠시 뒤 다시 저장돼요."); timer = setTimeout(flush, 8000); return; }
        cur.id = r.id;
        status.textContent = "저장됨 " + stamp(new Date().toISOString());
        if (again) { again = false; return flush(); }
        if (moved) follow();
      }, function () { busy = false; dirty = true; status.textContent = "⚠️ 연결이 끊겼어요. 잠시 뒤 다시 저장돼요."; timer = setTimeout(flush, 8000); });
    }
    // 옮겨 둔 레슨 시트도 리포트를 따라 바뀌게 (선생님이 직접 고친 시트는 서버가 그대로 둠)
    function follow() {
      if (!cur.id) return;
      if (!cur.member) { moved = null; mvLabel(); return; } // 명단 밖 학생으로 바꾸면 서버가 옮긴 시트를 뺌
      call("consult_to_sheet", { p_kind: "ipsi", p_ref: cur.id, p_sheet: sheetOf(cur), p_auto: true }).then(function (r) {
        if (!r || !r.ok) return;
        if (!r.moved) { moved = null; mvLabel(); return; }
        var was = moved && moved.edited;
        moved = { id: r.id, at: r.kept ? (moved && moved.at) : r.at, edited: !!r.kept };
        if (was !== moved.edited || !r.kept) mvLabel();
        if (!dirty && !busy) status.textContent += r.kept ? "" : " · 레슨 시트에도 반영";
      }, function () {});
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
    var trs = [], openT = false, more = null;
    D.targets.forEach(function (t, i) {
      var tr = el("tr");
      tr.appendChild(el("th", null, (i + 1) + "지망"));
      var td = el("td");
      var sc = input(t.school, function (v) { t.school = v; }, "학교 · 학과");
      sc.addEventListener("input", foldT);
      td.appendChild(sc); tr.appendChild(td);
      TARGET_CHECKS.forEach(function (c) {
        var cd = el("td", "ip__c");
        var b = check(!!t[c[0]], function (on) { t[c[0]] = on; });
        b.setAttribute("aria-label", (i + 1) + "지망 " + c[1]);
        cd.appendChild(b);
        tr.appendChild(cd);
      });
      trs.push(tr);
      tbd.appendChild(tr);
    });
    // 12지망까지: 적은 학교(없으면 3줄)만 보이고, 아래 줄을 눌러 펼치고 접음
    function foldT() {
      var used = lastUsed(D.targets), n = openT ? MAX_T : Math.max(write ? MIN_T : 1, used);
      trs.forEach(function (tr, i) { tr.hidden = i >= n; });
      if (!more) return;
      more.hidden = !write || (!openT && n >= MAX_T);
      more.textContent = openT ? "▴ 접기 (적은 학교만 보기)" : "▾ " + (n + 1) + " ~ " + MAX_T + "지망 펼치기";
      more.setAttribute("aria-expanded", openT ? "true" : "false");
    }
    tb.appendChild(tbd); tw.appendChild(tb); s1.appendChild(tw);
    more = el("button", "ip__more");
    more.type = "button";
    more.addEventListener("click", function () { openT = !openT; foldT(); });
    s1.appendChild(more);
    foldT();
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
      if (c[3]) w.appendChild(el("small", "ip__cfee", c[3]));
      r.appendChild(w);
      // 비고 (원장님 2026-12-10 "그룹레슨 체크하고 비고란에 (입시 3개월 전부터 추천) 이런 식으로")
      if (c[1]) {
        var nt = input(D.classNotes[c[1]], function (v) { D.classNotes[c[1]] = v; }, "비고 (예: 입시 3개월 전부터 추천)", "ip__cnote");
        nt.setAttribute("aria-label", c[0] + " 비고");
        if (write || String(D.classNotes[c[1]] || "").trim()) r.appendChild(nt);
      }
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

    // 맨 아래에도 저장 버튼 (원장님 2026-12-10 "다 작성하고 나서 저장 버튼이 하단에 있으면 좋겠어요")
    if (write) {
      var low = el("div", "ip__low");
      var lowSt = el("span", "ip__status", status.textContent);
      var lowSv = el("button", "sys-btn ip__lowsave", "💾 저장");
      lowSv.type = "button";
      lowSv.addEventListener("click", function () {
        if (!cur.member && !cur.name.trim()) { status.textContent = "학생을 고르거나 이름을 적으면 저장돼요"; return; }
        dirty = true;
        lowSv.disabled = true;
        Promise.resolve(flush()).then(function () { lowSv.disabled = false; }, function () { lowSv.disabled = false; });
      });
      var lowTop = el("button", "sys-link", "↑ 맨 위로");
      lowTop.type = "button";
      lowTop.addEventListener("click", function () { bar.scrollIntoView({ behavior: "smooth", block: "start" }); });
      low.appendChild(lowSt);
      low.appendChild(lowTop);
      low.appendChild(lowSv);
      box.appendChild(low);
      // 위쪽 상태 글이 바뀌면 아래에도 그대로
      if (window.MutationObserver) new MutationObserver(function () { lowSt.textContent = status.textContent; }).observe(status, { childList: true, characterData: true, subtree: true });
    }
  }

  /* ── 📄 문서로 저장: 가정통신문 모양 A4 문서를 이 기기 안에서 PDF로 (원장님 2026-12-09) ── */
  function longDay(d) { var p = String(d || "").split("-"); return p.length === 3 ? p[0] + "년 " + Number(p[1]) + "월 " + Number(p[2]) + "일" : ""; }
  /* 레슨 시트로 옮기기 (원장님 2026-12-10 "입시컨설팅도 담당선생님 레슨시트에 옮겨질 수 있고, 보일 수 있게"):
     리포트를 표 한 장으로 정리해 그 학생의 곡·자료 시트로 보냄 (서버 consult_to_sheet). 담당 선생님 · 관리자만 보고 학생에게는 안 보임. */
  function sheetOf(cur) {
    var D = cur.data, d = { v: 1, n: 100, w: { 0: 150, 1: 250, 2: 80, 3: 80, 4: 100, 5: 70 }, h: {}, c: {} }, r = 0;
    var HEAD = { b: 1, g: "#f3f3f3" }, LV = { "강점": "#1d7a46", "보완": "#b3261e" };
    function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function put(col, text, st) {
      text = String(text == null ? "" : text).trim();
      if (!text) return;
      var c = { t: esc(text) };
      if (st) c.s = st;
      d.c[r + "," + col] = c;
    }
    function row(label, text) { put(0, label, { b: 1 }); put(1, text || "–"); r++; }
    function lines(label, text) {
      var ls = String(text || "").replace(/\r/g, "").trim().split("\n");
      put(0, label, { b: 1 });
      ls.forEach(function (ln, i) { if (i) r++; put(1, ln); });
      r++;
    }
    function head(no, t) { r++; for (var c = 0; c < 6; c++) d.c[r + "," + c] = { t: c ? "" : esc(no + " " + t), s: { b: 1, g: "#f3f3f3" } }; r++; }

    put(0, "입시 컨설팅 리포트", { b: 1, z: 14 }); r++;
    row("진단일", ymd(cur.day));
    put(0, "🔒 학생에게는 안 보이는 시트예요 (담당 선생님 · 관리자만)", { i: 1, f: "#8a7a70" }); r++;

    head("00", "학생 정보");
    row("이름", cur.name.trim());
    row("학교 · 학년", D.info.school);
    row("입시 시기", (D.info.year ? D.info.year + "년 " : "") + (D.info.month ? D.info.month + "월" : ""));
    row("담당 강사", D.info.teacher);
    row("지원 구분", (D.info.kind || []).join(" · "));

    head("01", "목표 학교");
    if (!D.targets.some(usedT)) { put(0, "아직 정한 학교가 없어요"); r++; }
    else {
      ["구분", "학교 · 학과"].concat(TARGET_CHECKS.map(function (c) { return c[1]; })).forEach(function (t, i) { put(i, t, HEAD); });
      r++;
      D.targets.forEach(function (t, i) {
        if (!usedT(t)) return;
        put(0, (i + 1) + "지망", { b: 1 });
        put(1, t.school || "–");
        TARGET_CHECKS.forEach(function (c, k) { if (t[c[0]]) put(2 + k, "○", { a: "c" }); });
        r++;
      });
    }

    head("02", "보컬 · 퍼포먼스 진단");
    DIAG.forEach(function (g) {
      put(0, g[0], HEAD); put(1, g[1], { f: "#8a7a70", g: "#f3f3f3" }); r++;
      g[2].forEach(function (k) { var v = D.diag[k]; put(0, k); put(1, v || "–", LV[v] ? { b: 1, f: LV[v] } : null); r++; });
    });
    if (String(D.strong || "").trim()) lines("지금의 강점", D.strong);
    if (String(D.grow || "").trim()) lines("함께 키워갈 부분", D.grow);

    head("03", "기초 · 전공 역량");
    BASE.forEach(function (k) { var v = D.base[k]; put(0, k); put(1, v || "–", LV[v] ? { b: 1, f: LV[v] } : null); r++; });
    var sp = (D.special || []).slice();
    if (String(D.specialEtc || "").trim()) sp.push(D.specialEtc.trim());
    row("특기", sp.join(" · "));

    head("04", "추천 클래스");
    CLASSES.forEach(function (c) {
      var on = c[1] ? c[2].filter(function (k) { return D.classes.indexOf(c[1] + ":" + k) >= 0; }) : c[2];
      var note = c[1] ? String(D.classNotes[c[1]] || "").trim() : "";
      if (on.length || note) row(c[0] + (c[3] && on.length ? " " + c[3] : ""), on.join(" · ") + (note ? (on.length ? "  ※ " : "※ ") + note : ""));
    });

    head("05", "관리 로드맵");
    var now = ROAD.filter(function (x) { return x[0] === D.road; })[0];
    row("지금 단계", now ? now[0] + " (" + now[1].replace(/\n/g, " · ") + ")" : "");

    if (String(D.memo || "").trim()) { head("06", "원장 메모"); lines("메모", D.memo); }
    d.n = Math.max(100, r + 20);
    return d;
  }

  function docNode(cur) {
    var D = cur.data, root = el("div", "ipd");
    function blk(cls) { var b = el("div", "ipd__b" + (cls ? " " + cls : "")); root.appendChild(b); return b; }
    function title(no, t) { var h = blk("ipd__h"); h.appendChild(el("b", null, no)); h.appendChild(document.createTextNode(" " + t)); }
    function lv(v) { return el("span", "ipd__lv" + (v ? " ipd__lv--" + LEVELS.indexOf(v) : ""), v || "–"); }

    var h = blk("ipd__head");
    h.appendChild(el("p", "ipd__brand", "LEE SONG HEE VOCAL LESSON ACADEMY"));
    h.appendChild(el("h1", "ipd__title", "입시 컨설팅 리포트"));
    h.appendChild(el("p", "ipd__date", "진단일 " + longDay(cur.day)));
    var g = blk("ipd__greet");
    g.appendChild(el("p", null, "안녕하세요. 이송희보컬레슨입니다."));
    g.appendChild(el("p", null, cur.name.trim() + " 학생의 입시 컨설팅 내용을 아래와 같이 안내드립니다."));

    title("00", "학생 정보");
    var it = el("table", "ipd__info");
    var term = (D.info.year ? D.info.year + "년 " : "") + (D.info.month ? D.info.month + "월" : "");
    [[["이름", cur.name.trim()], ["학교 · 학년", D.info.school]], [["입시 시기", term], ["담당 강사", D.info.teacher]]].forEach(function (row) {
      var tr = el("tr");
      row.forEach(function (c) { tr.appendChild(el("th", null, c[0])); tr.appendChild(el("td", null, c[1] || "–")); });
      it.appendChild(tr);
    });
    var kr = el("tr");
    kr.appendChild(el("th", null, "지원 구분"));
    var kd = el("td", null, (D.info.kind || []).join(" · ") || "–");
    kd.colSpan = 3;
    kr.appendChild(kd);
    it.appendChild(kr);
    blk().appendChild(it);

    title("01", "목표 학교");
    var used = D.targets.filter(usedT);
    if (!used.length) blk("ipd__none").textContent = "아직 정한 학교가 없습니다.";
    else {
      var th = el("table", "ipd__tbl");
      var hr = el("tr");
      ["구분", "학교 · 학과"].concat(TARGET_CHECKS.map(function (c) { return c[1]; })).forEach(function (t) { hr.appendChild(el("th", null, t)); });
      th.appendChild(hr);
      blk("ipd__tblwrap").appendChild(th);
      D.targets.forEach(function (t, i) {
        if (!usedT(t)) return;
        // 줄마다 따로 (쪽이 넘어갈 때 줄 사이에서 끊기게)
        var tb = el("table", "ipd__tbl ipd__tbl--row"), tr = el("tr");
        tr.appendChild(el("th", null, (i + 1) + "지망"));
        tr.appendChild(el("td", null, t.school || "–"));
        TARGET_CHECKS.forEach(function (c) { tr.appendChild(el("td", "ipd__c", t[c[0]] ? "○" : "")); });
        tb.appendChild(tr);
        blk("ipd__tblwrap").appendChild(tb);
      });
    }

    title("02", "보컬 · 퍼포먼스 진단");
    for (var n = 0; n < DIAG.length; n += 2) {
      var pair = blk("ipd__grid");
      DIAG.slice(n, n + 2).forEach(function (grp) {
        var c = el("div", "ipd__card");
        c.appendChild(el("p", "ipd__ch", grp[0]));
        grp[2].forEach(function (k) {
          var r = el("div", "ipd__row");
          r.appendChild(el("span", null, k));
          r.appendChild(lv(D.diag[k]));
          c.appendChild(r);
        });
        pair.appendChild(c);
      });
    }
    [["지금의 강점", D.strong], ["함께 키워갈 부분", D.grow]].forEach(function (x) {
      if (!String(x[1] || "").trim()) return;
      var m = blk("ipd__memo");
      m.appendChild(el("p", "ipd__ml", x[0]));
      m.appendChild(el("p", "ipd__text", x[1].trim()));
    });

    title("03", "기초 · 전공 역량");
    var b3 = blk("ipd__grid");
    var c3 = el("div", "ipd__card");
    BASE.forEach(function (k) {
      var r = el("div", "ipd__row");
      r.appendChild(el("span", null, k));
      r.appendChild(lv(D.base[k]));
      c3.appendChild(r);
    });
    b3.appendChild(c3);
    var c3b = el("div", "ipd__card");
    c3b.appendChild(el("p", "ipd__ch", "특기"));
    var sp = (D.special || []).slice();
    if (String(D.specialEtc || "").trim()) sp.push(D.specialEtc.trim());
    c3b.appendChild(el("p", "ipd__text", sp.join(" · ") || "–"));
    b3.appendChild(c3b);

    title("04", "추천 클래스");
    var ct = el("table", "ipd__info");
    CLASSES.forEach(function (c) {
      var on = c[1] ? c[2].filter(function (k) { return D.classes.indexOf(c[1] + ":" + k) >= 0; }) : c[2];
      var note = c[1] ? String(D.classNotes[c[1]] || "").trim() : "";
      if (!on.length && !note) return;
      var tr = el("tr");
      var th = el("th", null, c[0]);
      if (c[3] && on.length) th.appendChild(el("div", "ipd__cfee", c[3]));
      tr.appendChild(th);
      var td = el("td", null, on.join(" · "));
      if (note) td.appendChild(el("div", "ipd__cnote", "※ " + note));
      tr.appendChild(td);
      ct.appendChild(tr);
    });
    blk().appendChild(ct);

    title("05", "관리 로드맵");
    var rd = blk("ipd__road");
    ROAD.forEach(function (r) {
      var s = el("div", "ipd__step" + (D.road === r[0] ? " is-on" : ""));
      s.appendChild(el("b", null, (D.road === r[0] ? "▶ " : "") + r[0]));
      s.appendChild(el("span", null, r[1]));
      if (D.road === r[0]) s.appendChild(el("i", null, "지금 단계"));
      rd.appendChild(s);
    });

    if (String(D.memo || "").trim()) {
      title("06", "원장 메모");
      D.memo.trim().split("\n").forEach(function (line) { blk("ipd__line").textContent = line || "\u00a0"; });
    }

    var end = blk("ipd__end");
    end.appendChild(el("p", "ipd__note", "첫 레슨 기준 진단이며, 레슨을 진행하며 함께 업데이트됩니다. 궁금한 점은 언제든 학원으로 문의해 주시기 바랍니다."));
    end.appendChild(el("p", "ipd__issued", longDay(today())));
    end.appendChild(el("p", "ipd__sign", "이송희보컬레슨학원"));
    end.appendChild(el("p", "ipd__who", "원장 이송희"));
    end.appendChild(el("p", "ipd__contact", "상담 · 카카오톡채널 [이송희보컬레슨학원]"));
    return root;
  }
  function loadH2C() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise(function (ok, no) {
      var sc = document.createElement("script");
      sc.src = H2C_SRC;
      sc.onload = function () { window.html2canvas ? ok() : no(new Error("html2canvas")); };
      sc.onerror = function () { no(new Error("html2canvas load")); };
      document.head.appendChild(sc);
    });
  }
  // 쪽마다 그림 한 장 (원장님 2026-12-10 "문서로 저장할 때 pdf 말고 각 한 장씩")
  function blobOf(canvas) {
    return new Promise(function (ok) {
      if (canvas.toBlob) return canvas.toBlob(function (b) { ok(b); }, "image/jpeg", 0.92);
      var b = atob(canvas.toDataURL("image/jpeg", 0.92).split(",")[1]), u = new Uint8Array(b.length);
      for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      ok(new Blob([u], { type: "image/jpeg" }));
    });
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 4000);
  }
  // 휴대폰은 공유 창(사진에 저장 · 카톡 보내기)으로 한 번에, 안 되면 한 장씩 내려받기
  function hand(blobs, names) {
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var files = null;
    try { files = blobs.map(function (b, i) { return new File([b], names[i], { type: "image/jpeg" }); }); } catch (e) { files = null; }
    if (touch && files && navigator.canShare && navigator.share && navigator.canShare({ files: files })) {
      return navigator.share({ files: files }).then(function () { return { shared: true }; }, function (e) {
        if (e && e.name === "AbortError") return { shared: true, cancelled: true };
        return each();
      });
    }
    return each();
    function each() {
      return blobs.reduce(function (p, b, i) {
        return p.then(function () { download(b, names[i]); return new Promise(function (ok) { setTimeout(ok, 700); }); });
      }, Promise.resolve()).then(function () { return { shared: false }; });
    }
  }
  function saveDoc(cur) {
    var PW = 794, PH = 1123, MX = 52, MT = 50, MB = 60, SC = 2; // A4 = 794 × 1123 (96dpi)
    var W = PW - MX * 2, H = PH - MT - MB;
    var node = docNode(cur);
    node.style.width = W + "px";
    document.body.appendChild(node);
    // html2canvas는 글자 줄 높이를 1px 그림(img)으로 재는데, 선생님 화면(style.css)의 img{display:block} 때문에
    // 그 그림이 줄을 바꿔서 글자가 아래로 처져 그려졌음 (원장님 2026-12-10 PDF) → 재는 그림만 잠깐 inline으로
    var fix = document.createElement("style");
    fix.textContent = 'body>div>img[src^="data:image/gif"]{display:inline!important}';
    document.head.appendChild(fix);
    function done() { if (node.parentNode) node.parentNode.removeChild(node); if (fix.parentNode) fix.parentNode.removeChild(fix); }
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.all([loadH2C(), fonts]).then(function () {
      // 쪽을 나눌 수 있는 자리 = 덩어리(.ipd__b)마다의 위쪽
      var top0 = node.getBoundingClientRect().top, full = node.scrollHeight;
      var cuts = Array.prototype.map.call(node.querySelectorAll(".ipd__b"), function (b) { return Math.round(b.getBoundingClientRect().top - top0); })
        .filter(function (v, i, a) { return v > 0 && a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      // 제목(.ipd__h) 바로 뒤에서는 안 끊음 (제목만 쪽 끝에 남지 않게)
      var heads = Array.prototype.map.call(node.querySelectorAll(".ipd__h"), function (b) { return Math.round(b.getBoundingClientRect().bottom - top0); });
      cuts = cuts.filter(function (v) { return !heads.some(function (hb) { return Math.abs(hb - v) <= 14; }); });
      var pages = [], start = 0;
      while (full - start > H) {
        var best = 0;
        cuts.forEach(function (v) { if (v > start && v <= start + H) best = v; });
        if (!best) best = start + H;
        pages.push([start, best]);
        start = best;
      }
      pages.push([start, full]);
      return window.html2canvas(node, { scale: SC, backgroundColor: "#ffffff", useCORS: true, logging: false, width: W, height: full, windowWidth: Math.max(document.documentElement.clientWidth, PW) }).then(function (src) {
        var k = src.width / W; // 실제 배율
        var jpegs = pages.map(function (pg, i) {
          var c = document.createElement("canvas");
          c.width = PW * SC; c.height = PH * SC;
          var x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
          var sh = Math.min((pg[1] - pg[0]) * k, src.height - pg[0] * k);
          if (sh > 0) x.drawImage(src, 0, pg[0] * k, src.width, sh, MX * SC, MT * SC, W * SC, sh / k * SC);
          x.fillStyle = "#8A7A70"; x.textAlign = "center";
          x.font = (11 * SC) + "px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
          x.fillText("이송희보컬레슨학원 · 입시 컨설팅 리포트" + (pages.length > 1 ? "  " + (i + 1) + " / " + pages.length : ""), c.width / 2, (PH - 26) * SC);
          return c;
        });
        var base = "입시컨설팅_" + cur.name.trim().replace(/[\\/:*?"<>|\s]+/g, "_") + "_" + cur.day;
        var names = jpegs.map(function (c, i) { return base + (jpegs.length > 1 ? "_" + (i + 1) : "") + ".jpg"; });
        done();
        return Promise.all(jpegs.map(blobOf)).then(function (blobs) { return hand(blobs, names); }).then(function (r) {
          return { shared: r.shared, count: names.length, names: names };
        });
      });
    }).catch(function (e) { done(); throw e; });
  }

  window.LeeshIpsi = { render: render };
})();
