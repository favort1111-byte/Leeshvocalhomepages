// 체험 모드 — preview builds only (tools/build_preview.py), loaded right after api.js. Answers the same
// requests as Supabase from a fake database kept in this browser, so every
// page can be clicked through before the real database exists. Mirrors the
// rules in supabase/schema.sql; the real ones live there.
(function () {
  // 정미년 새해(1월) 화면 미리보기 (체험 모드만): js/newyear.js · js/xsnow.js가 window.LEESH_NY_PREVIEW를 봄
  // 아티팩트 화면은 기기 저장(localStorage)이 막힐 때가 있어서 주소(?ny=1)로도 켬
  function nyOn() { if (/[?&]ny=1(&|$)/.test(location.search)) return true; try { return localStorage.getItem("leesh_ny_preview") === "1"; } catch (e) { return false; } }
  if (nyOn()) window.LEESH_NY_PREVIEW = true;
  var cfg = window.LEESH = window.LEESH || {};
  cfg.supabaseKey = "demo";
  cfg.local = true;
  cfg.lessonRooms = true; // 레슨실 (실제와 같이 선생님은 보기만, 관리자 "선생님 예약 열기"를 누르면 체험에서도 열림)
  cfg.demoImages = true; // 내 폴더 shows the sample report pages even without a (fake) Kakao sign-in
  var KEY = "leesh_demo_db";
  var VERSION = 44; // bump when the demo defaults change
  var demoTg = { bot: null, chats: 0, bookings: false }; // 텔레그램 알림 (체험 모드, 새로고침하면 처음으로)
  var WD = ["일", "월", "화", "수", "목", "금", "토"];

  function nowKst() {
    var d = new Date(Date.now() + 9 * 3600000);
    return { today: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function addDays(d, n) {
    var dt = new Date(d + "T00:00:00Z");
    dt.setUTCDate(dt.getUTCDate() + n);
    return dt.toISOString().slice(0, 10);
  }
  // 내방 · 월말평가 신청서 마감 = 마감일(없으면 전날) 오후 6시 (원장님 2026-11-25)
  function visitOpen(n) {
    var close = n.deadline || (n.event_date ? addDays(n.event_date, -1) : null), k = nowKst();
    return !close || close > k.today || (close === k.today && k.min < 18 * 60);
  }
  function diffDays(a, b) { return Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 86400000); }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function toMin(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
    return m ? +m[1] * 60 + +m[2] : null;
  }
  function label(d) {
    var dt = new Date(d + "T00:00:00Z");
    return (dt.getUTCMonth() + 1) + "/" + dt.getUTCDate() + "(" + WD[dt.getUTCDay()] + ")";
  }
  function before(m) { return m % 60 === 0 ? m / 60 + "시간" : m + "분"; }
  function fail(msg) { return { ok: false, error: msg }; }
  // 몇 년생 (체험): 번호로 만든 가짜 값, 끝자리 5·S004는 빈칸 예시
  function demoBirth(id) { if (db.births && id in db.births) return db.births[id]; var n = Number(String(id).replace(/\D/g, "")); return n % 10 === 5 || n === 4 ? null : 2006 + n % 9; }
  // 특강 선착순 (체험, 원장님 2026-12-22)
  function maskSur(n) { return String(n || "○").charAt(0) + "○○"; }
  function spDb() {
    if (!db.special) {
      var t = Date.now(), names = ["이하늘", "정다온", "박도윤", "최서아", "한지우", "강민재", "윤채원"];
      db.special = [
        { id: 1, title: "헤어 · 메이크업 특강 (체험)", day: addDays(nowKst().today, 5), time: "19:00", body: "강사 : 체험 원장님\n장소 : 3층 C hall\n준비물 : 거울 · 헤어롤", capacity: 20, published: true,
          opens_at: new Date(t - 3600000).toISOString(), closes_at: null,
          apps: names.map(function (n, i) { return { id: 100 + i, member: "S90" + i, name: n, teacher: "안유정", at: new Date(t - 3600000 + 2300 + i * 4100).toISOString(), status: "접수", cancelled_at: null }; }) },
        { id: 2, title: "오디션 스피치 특강 (체험)", day: addDays(nowKst().today, 9), time: "18:00", body: null, capacity: 20, published: true,
          opens_at: new Date(t + 90000).toISOString(), closes_at: null, apps: [] }
      ];
    }
    return db.special;
  }

  function seed() {
    var t = nowKst().today;
    var db = {
      version: VERSION,
      next: 600,
      settings: { id: 1, open_min: 0, close_min: 1440, unit_min: 60, max_minutes: 120, daily_max_minutes: 1440, max_days: 1, cancel_minutes: 60 },
      rooms: [["B1", "연습실"], ["B2", "연습실"], ["B3", "연습실"], ["B4", "연습실"], ["B5", "연습실"], ["C hall", "춤연습실"]]
        .map(function (r, i) { return { id: i + 1, name: r[0], kind: r[1], sort: i + 1, active: true }; }),
      members: [
        { id: "S001", name: "김시우", phone: "010-1234-5678", pin: "5678", status: "재원", expires_on: null, memo: "담당 원장님", must_change_pin: false, kakao_user: "kakao-sample" },
        { id: "S002", name: "이하늘", phone: "010-2222-9999", pin: "9999", status: "재원", expires_on: null, memo: "입시반 · 담당 안유정", must_change_pin: false, kakao_user: "kakao-hanul" },
        { id: "S003", name: "박새봄", phone: "010-5555-7777", pin: "7777", status: "휴원", expires_on: null, memo: "10월 복귀 예정", must_change_pin: false, kakao_user: null },
        { id: "S004", name: "정다온", phone: null, pin: "0000", status: "재원", expires_on: null, memo: "담당 안유정", must_change_pin: true, kakao_user: null },
        { id: "S005", name: "한지우", phone: null, pin: "0000", status: "재원", expires_on: null, memo: "담당 오은지", must_change_pin: true, kakao_user: null },
        { id: "G001", name: "외부 대관", phone: null, pin: "1234", status: "외부", expires_on: addDays(t, 14), memo: "댄스팀", must_change_pin: false, kakao_user: null }
      ],
      // 카카오 연결 요청 (the director approves these in 관리자 → 수강 ID)
      link_requests: [
        { id: 31, user_id: "kakao-wait", kakao_name: "다온🎤", name: "정다온", teacher: "이수빈", status: "대기", member_id: null, created_at: new Date(Date.now() - 5400000).toISOString(), decided_at: null }
      ],
      bookings: [
        { id: 1, room_id: 1, member_id: "S002", day: t, start_min: 1200, end_min: 1320, status: "확정", memo: null },
        { id: 2, room_id: 6, member_id: "G001", day: t, start_min: 1140, end_min: 1260, status: "확정", memo: null },
        { id: 3, room_id: 3, member_id: null, day: t, start_min: 600, end_min: 660, status: "확정", memo: "청소" },
        { id: 4, room_id: 2, member_id: "S001", day: t, start_min: 1320, end_min: 1440, status: "확정", memo: null },
        // 모레(밤 12시에 열리는 날) 미리 보기용: 선생님 수업 · 매주 고정 일정으로 이미 막힌 칸
        { id: 5, room_id: 6, member_id: null, teacher_id: 501, day: addDays(t, 2), start_min: 960, end_min: 1080, status: "확정", memo: "안유정 선생님" },
        { id: 6, room_id: 6, member_id: null, day: addDays(t, 2), start_min: 1080, end_min: 1380, status: "확정", memo: "댄스특강 (매주 고정)" },
        { id: 7, room_id: 1, member_id: null, teacher_id: 504, day: addDays(t, 2), start_min: 1140, end_min: 1260, status: "확정", memo: "원장님 선생님" }
      ],
      lesson_notes: [
        { id: 11, member_id: "S001", lesson_date: addDays(t, -2), teacher: "원장님", teacher_id: 504, did: "후렴 고음에서 턱에 힘 빼기.\n호흡을 먼저 채우고 소리를 얹는 연습.",
          songs: "밤편지 - 후렴 첫 음이 낮게 들어가요. 2절은 말하듯이 힘 빼고.", practice: "립트릴 5분 → 후렴 두 줄만 천천히 3번", audition: "다음 달 체험 엔터 내방 오디션 (보컬)",
          recommend: "볼빨간사춘기 - 우주를 줄게 (밝은 곡 연습용)", created_at: new Date().toISOString() },
        { id: 12, member_id: "S001", lesson_date: addDays(t, -9), teacher: "원장님", teacher_id: 504, did: "첫 소절 시작 음정 잡기. 반주 없이 첫 음 듣고 들어가기.", practice: "피아노로 첫 음 치고 따라 부르기 10번", created_at: new Date().toISOString() },
        { id: 13, member_id: "S001", lesson_date: addDays(t, -16), teacher: "원장님", teacher_id: 504, did: "노래 진단. 중음은 안정적, 고음에서 목이 조임.", practice: "하품하듯 입 벌리고 '아' 길게 5번", created_at: new Date().toISOString() },
        { id: 14, member_id: "S002", lesson_date: addDays(t, -3), teacher: "안유정", teacher_id: 501, rich: true, did: "입시곡 2절 감정선 정리<br><span style=\"color: #d62828; font-size: x-large\"><b>끝음 처리 서두르지 않기!</b></span>",
          songs: "입시곡 - 2절 브릿지 <span style=\"background-color: #ffe45c\">호흡 위치</span> 바꾸기", practice: "2절 녹음해서 들어보기",
          audition: "12월 입시 실기", memo: "부모님이 진도 문의하심 (체험 모드 예시)", created_at: new Date().toISOString() },
        // 표로 쓴 일지 (A · B · C 열로 나눠 쓴 예시, 2026-11-07 학생 화면 "시트 모양 그대로" 확인용)
        { id: 16, member_id: "S001", lesson_date: addDays(t, -1), teacher: "원장님", teacher_id: 504, rich: true, created_at: new Date().toISOString(),
          sheet: { v: 1, n: 100, w: { 0: 120, 1: 220, 2: 260 }, h: {}, c: {
            "0,0": { t: "오늘 수업", s: { b: 1, g: "#f3f3f3" } }, "0,1": { t: "곡", s: { b: 1, a: "c", g: "#f3f3f3" } }, "0,2": { t: "피드백", s: { b: 1, a: "c", g: "#f3f3f3" } },
            "1,0": { t: "발성" }, "1,1": { t: "립트릴 · 허밍" }, "1,2": { t: "턱 힘 빼고 길게 5번" },
            "2,0": { t: "곡 연습" }, "2,1": { t: "밤편지 - 후렴" }, "2,2": { t: "<span style=\"color:#ff0000\">첫 음 낮게 들어가지 않기</span>", s: { g: "#fff2cc" } },
            "3,0": { t: "숙제" }, "3,1": { t: "후렴 두 줄 녹음" }, "3,2": { t: "녹음해서 다음 시간에 같이 듣기" } } } },
        // 선생님 구글시트에서 가져온 일지 (체험 모드 예시: 시트처럼 C열에 큰 글씨로)
        { id: 15, member_id: "S002", lesson_date: addDays(t, -10), teacher: "안유정", teacher_id: 501, rich: true, src_file: "demo-sheet-hanul", src_tab: 101,
          src_title: addDays(t, -10) + " (2회차)", site_edited: false, created_at: new Date().toISOString(),
          sheet: { v: 1, n: 100, w: {}, h: {}, c: {
            "2,2": { t: "*노래 피드백", s: { b: 1, z: 29 } }, "3,2": { t: "전반적으로 호흡 에너지 자체가 좀 작아요!", s: { z: 29 } },
            "4,2": { t: "벌스 - 호흡 에너지, 강세, 애드립 음정", s: { z: 29 } },
            "5,2": { t: "코러스 - <span style=\"color:#ff0000;font-weight:bold\">피치가 안맞아요!</span>", s: { z: 29 } },
            "7,2": { t: "*다음 시간", s: { b: 1, z: 29 } }, "8,2": { t: "프리코러스 박자 메트로놈에 맞춰서 연습해오기!", s: { z: 29, g: "#fff2cc" } } } } }
      ],
      // 레슨 사진 (2026-11-07): 체험용 그림 한 장씩
      lesson_photos: [
        { id: 901, member_id: "S001", note_id: 16, sheet_id: null, teacher_id: 504, path: "S001/demophoto001.webp", w: 1200, h: 900, created_at: new Date().toISOString() },
        { id: 902, member_id: "S002", note_id: 15, sheet_id: null, teacher_id: 501, path: "S002/demophoto002.webp", w: 1200, h: 900, created_at: new Date().toISOString() }
      ],
      lesson_sheets: [
        { id: 701, member_id: "S002", teacher_id: 501, src_file: "demo-sheet-hanul", src_tab: 201, title: "OT", pos: 0, synced_at: new Date().toISOString(),
          sheet: { v: 1, n: 100, w: { 0: 140, 1: 260 }, h: {}, c: { "0,0": { t: "목표", s: { b: 1, g: "#d9ead3" } }, "0,1": { t: "실용음악과 입시 (12월)" },
            "1,0": { t: "좋아하는 가수", s: { b: 1, g: "#d9ead3" } }, "1,1": { t: "태연, 백예린" }, "2,0": { t: "고민", s: { b: 1, g: "#d9ead3" } }, "2,1": { t: "고음에서 목이 조여요" } } } },
        { id: 702, member_id: "S002", teacher_id: 501, src_file: "demo-sheet-hanul", src_tab: 202, title: "Honeymoon Avenue", pos: 3, synced_at: new Date().toISOString(),
          sheet: { v: 1, n: 100, w: { 0: 300, 1: 300 }, h: {}, c: { "0,0": { t: "가사", s: { b: 1 } }, "0,1": { t: "곡별 피드백", s: { b: 1 } },
            "1,0": { t: "(체험용 가사 자리)" }, "1,1": { t: "<span style=\"color:#ff0000\">첫 음 낮게 시작하지 않기</span>" },
            "2,0": { t: "(체험용 가사 자리)" }, "2,1": { t: "후렴 호흡 미리 채우기", s: { g: "#fff2cc" } } } } },
        { id: 703, member_id: "S001", teacher_id: 501, src_file: null, src_tab: null, title: "체험곡 가사지", pos: 1, synced_at: null,
          sheet: { v: 1, n: 100, w: { 0: 300, 1: 300 }, h: {}, c: { "0,0": { t: "가사", s: { b: 1 } }, "0,1": { t: "곡별 피드백", s: { b: 1 } },
            "1,0": { t: "(체험용 가사 첫 줄)" }, "1,1": { t: "<span style=\"color:#ff0000\">첫 음 너무 세게 내지 않기</span>" },
            "2,0": { t: "(체험용 가사 둘째 줄)" }, "2,1": { t: "끝음 처리 · 호흡 유지", s: { g: "#fff2cc" } } } } },
        { id: 704, member_id: "S001", teacher_id: 504, src_file: null, src_tab: null, title: "📝 입시 컨설팅 · 12/1", pos: 0, tab_pos: -1, synced_at: null,
          staff_only: true, src_kind: "ipsi", src_ref: -1, site_edited: false,
          sheet: { v: 1, n: 100, w: { 0: 150, 1: 250 }, h: {}, c: { "0,0": { t: "입시 컨설팅 리포트", s: { b: 1, z: 14 } }, "1,0": { t: "진단일", s: { b: 1 } }, "1,1": { t: "2026. 12. 1." },
            "2,0": { t: "🔒 학생에게는 안 보이는 시트예요 (담당 선생님 · 관리자만)", s: { i: 1, f: "#8a7a70" } },
            "4,0": { t: "06 원장 메모", s: { b: 1, g: "#f3f3f3" } }, "5,0": { t: "메모", s: { b: 1 } }, "5,1": { t: "(체험용) 학생에게 보이면 안 되는 컨설팅 메모" } } } }
      ],
      lesson_sources: [
        { file: "demo-sheet-hanul", title: "이하늘 (입시반)", folder: "유정T 레슨시트", member: "S002", name: "이하늘", teacher: "안유정", status: "ok", why: null, by: "auto", notes: 1, sheets: 2, kept: 0, gone: 0, syncedAt: new Date().toISOString() },
        { file: "demo-sheet-dup", title: "김시우(오디션반)", folder: null, member: null, name: null, teacher: null, status: "pending", why: "선생님 폴더 밖에 있어서 담당 선생님을 확인 못 했어요 (명단: S001 원장님)", by: "auto", notes: 0, sheets: 0, kept: 0, gone: 0, syncedAt: null }
      ],
      // 선생님 (teacher.html): 안유정 선생님이 체험용 카카오로 연결된 상태 + 기다리는 요청 하나
      teachers: ["안유정", "양유경", "오은지", "원장님", "이수빈", "이윤지", "이하섬", "최홍주"].map(function (n, i) {
        return { id: 501 + i, name: n, kakao_user: n === "안유정" ? "kakao-teacher" : null, active: true, created_at: new Date().toISOString() };
      }),
      // 학부모 (원장님 2026-11-05): 체험 학부모 = 김시우 · 이하늘 (형제처럼 두 명) + 기다리는 요청 하나
      parents: [{ id: 701, kakao_user: "kakao-parent", name: "체험 어머님", kakao_name: "시우맘", created_at: new Date(Date.now() - 86400000).toISOString() }],
      parent_links: [{ parent_id: 701, member_id: "S001" }, { parent_id: 701, member_id: "S002" }],
      parent_requests: [{ id: 711, user_id: "kakao-wait-p", kakao_name: "다온아빠", name: "정OO (아버지)", children: "정다온", status: "대기", parent_id: null,
        created_at: new Date(Date.now() - 900000).toISOString(), decided_at: null }],
      // 선생님 → 학원 메시지 (원장님 2026-11-05)
      admin_inbox: [{ id: 801, teacher_id: 501, body: "원장님, 다음 주 수요일 이하늘 학생 레슨을 목요일로 옮겨도 될까요? (체험 모드 예시)", created_at: new Date(Date.now() - 1500000).toISOString(), read_at: null }],
      // 학원 → 학생 · 선생님 메시지 (원장님 2026-11-05)
      messages: [
        { id: 604, to_member: null, to_teacher: null, to_parent: 701, sender: "원장님", body: "어머님, 시우가 이번 월말평가에서 많이 늘었어요. 평가지 확인해 보세요! (체험 모드 예시)", created_at: new Date(Date.now() - 600000).toISOString(), read_at: null },
        { id: 601, to_member: "S001", to_teacher: null, sender: "실장님", body: "시우님, 이번 주 금요일 레슨은 토요일 오후 2시로 옮겨졌어요.\n못 오시면 카카오톡으로 알려주세요. (체험 모드 예시)", created_at: new Date(Date.now() - 1200000).toISOString(), read_at: null },
        { id: 602, to_member: "S001", to_teacher: null, sender: "원장님", body: "월말평가 영상 잘 봤어요. 고음 연습 꾸준히 해봐요! (체험 모드 예시)", created_at: new Date(Date.now() - 3 * 86400000).toISOString(), read_at: new Date(Date.now() - 2 * 86400000).toISOString() },
        { id: 603, to_member: null, to_teacher: 501, sender: "원장님", body: "선생님들, 다음 주 월요일 저녁 7시에 회의가 있어요. (체험 모드 예시)", created_at: new Date(Date.now() - 2400000).toISOString(), read_at: null }
      ],
      teacher_requests: [
        { id: 521, user_id: "kakao-wait-t", kakao_name: "은지쌤", name: "오은지", status: "대기", teacher_id: null, created_at: new Date(Date.now() - 1800000).toISOString(), decided_at: null }
      ],
      monthly_evals: [
        { id: 21, member_id: "S001", month: t.slice(0, 7) + "-01", pitch: 4, rhythm: 3, breath: 4, expression: 4, stage: 3, comment: "고음에서 힘이 많이 빠졌어요! 박자만 조금 더 안정되면 좋겠어요.", goal: "메트로놈 켜고 연습하기", teacher: "이송희", created_at: new Date().toISOString() },
        { id: 22, member_id: "S001", month: addDays(t.slice(0, 7) + "-01", -1).slice(0, 7) + "-01", pitch: 3, rhythm: 3, breath: 3, expression: 3, stage: 2, comment: "첫 평가 수고했어요. 음정은 좋은 편이에요.", goal: "고음 호흡 연결", teacher: "이송희", created_at: new Date().toISOString() }
      ],
      // 월말평가 리포트 (분기): the pages are sample pictures made below, not real reports
      eval_reports: [
        { member_id: "S001", month: "2026-09-01", pages: 2, song: "태연(TAEYEON) - Rain", teacher: "이송희", basic: 7, technique: 7.5, acting: 6.5, styling: 7, total: 28, stage: "본사 오디션 도전", updated_at: new Date().toISOString() },
        { member_id: "S001", month: "2026-06-01", pages: 2, song: "아이유 - 너의 의미", teacher: "이송희", basic: 6, technique: 6, acting: 5.5, styling: 6.5, total: 24, stage: "1차 합격 가능성", updated_at: new Date().toISOString() },
        { member_id: "S002", month: "2026-09-01", pages: 0, song: "Ariana Grande - Honeymoon Avenue", teacher: "안유정", basic: 7.5, technique: 7, acting: 7, styling: 7.5, total: 29, stage: "본사 오디션 도전", updated_at: new Date().toISOString() }
      ],
      // 오디션 소식 (audition.html): sample posts, as if written in the admin page
      audition_news: [
        { id: 41, kind: "내방", company: "체험 엔터테인먼트", title: "다음 달 학원 내방 오디션", event_date: addDays(t, 18), deadline: addDays(t, 12),
          body: "일시 : 다음 달 금요일 오후 6시30분\n장소 : 이송희보컬레슨 C홀\n지원자격 : 남녀 04~15년생\n지원분야 : 보컬, 랩, 댄스, 라이브퍼포먼스, 연기 중 택 1\n\n체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 44, kind: "내방", pick: "vd", only_gender: "여", company: "샘플 뮤직", title: "학원 내방 오디션", event_date: addDays(t, 2), deadline: null,
          body: "일시 : 금요일 오후 7시 30분\n장소 : 이송희보컬레슨 (학원 내방 오디션)\n지원 자격 : 2007년생 ~ 2013년생 여학생만\n지원 분야 : 보컬 · 댄스 · 랩 중 택 2 (보컬 + 댄스 또는 보컬 + 랩)\n\n체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 46, kind: "내방", pick: "all", form: "eval", company: "월말평가", title: "이번 달 월말평가 1부", event_date: addDays(t, 6), deadline: null,
          slot_min: 7, slot_start: "18:00",
          body: "일시 : 목요일 오후 6시\n진행 시간 : 1명당 7분\n신청서 : 이름 · 담임선생님 · 클래스 · 성별 · 나이(년생) · 키 · 몸무게 · 지원분야(보컬 · 랩 · 댄스 자유롭게) · 비고\n\n체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 45, kind: "내방", company: "예시 엔터테인먼트", title: "학원 내방 오디션", event_date: addDays(t, -4), deadline: null,
          body: "체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 42, kind: "합격", company: "체험 엔터테인먼트", title: "1차 합격 (김OO)", event_date: addDays(t, -3), deadline: null,
          pass_type: "기획사", pass_stage: "1차 합격", initials: "김OO",
          body: "축하해요! 체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date(Date.now() - 3 * 86400000).toISOString(), updated_at: new Date().toISOString() },
        { id: 43, kind: "합격", company: "SM 엔터테인먼트", title: "2차 합격 (이OO)", event_date: addDays(t, -10), deadline: null,
          pass_type: "기획사", pass_stage: "2차 합격", initials: "이OO", body: "체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date(Date.now() - 10 * 86400000).toISOString(), updated_at: new Date().toISOString() },
        { id: 44, kind: "합격", company: "서울예술대학교", title: "수시 합격 (박OO)", event_date: addDays(t, -20), deadline: null,
          pass_type: "입시", pass_stage: "합격", initials: "박OO", body: "체험 모드 예시 글이에요.", link: null, image: null, published: true,
          created_at: new Date(Date.now() - 20 * 86400000).toISOString(), updated_at: new Date().toISOString() }
      ],
      // 합격자 인터뷰 (interview.html + 첫 화면 팝업): a made-up example
      interviews: [
        { id: 61, company: "체험 엔터테인먼트", stage: "최종 합격", initials: "김OO", title: "3주 만에 대형 기획사 합격한 비결",
          songs: "메인곡: 발라드 1곡 (편한 음역)\n서브곡: 댄스곡 · R&B 각 1곡 — 추가곡 요청에 대비", tips: "현장에서 추가곡 · 추가 질문을 자주 받아요.\n롤모델, 나만의 강점, 왜 이 회사인지 답을 미리 생각해 두세요.",
          styling: "몸선이 보이는 단정한 옷, 머리는 얼굴이 잘 보이게", body: "체험 모드 예시 글이에요.", video: null, image: "assets/img/blog/lesson.webp",
          posted_on: addDays(t, -2), published: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      ],
      // more 합격 소식 for the about board: one for a company already on it, one 입시
      // (added below with the same shape as the admin page writes)
      // 내 폴더: 공지 (원장님), 레퍼토리 · 연습 일지 (학생이 직접)
      notices: [
        { id: 51, title: "12월 월말평가 안내", body: "12월 셋째 주에 월말평가가 있어요. 곡은 담당 선생님과 정해주세요.\n체험 모드 예시 공지예요.", start_date: addDays(t, 40), end_date: addDays(t, 45), pinned: true, published: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 53, title: "휴원 안내", body: "이 날은 학원이 쉬어요. 연습실 예약도 닫혀요.\n체험 모드 예시 공지예요.", start_date: addDays(t, 9), end_date: addDays(t, 9), pinned: false, published: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 53, title: "📍 매월 연습실 비밀번호 변경 공지", body: "매월 초 (1~5일) 비밀번호를 변경합니다.\n2026년 11월 변경된 비밀번호는 0000* 입니다. (체험 모드 예시)", start_date: null, end_date: null, pinned: false, published: true, created_at: new Date(Date.now() - 86400000 * 3).toISOString(), updated_at: new Date().toISOString() },
        { id: 52, title: "연습실 청소 시간", body: "매주 월요일 오전 10~11시는 연습실 청소 시간이에요.", start_date: null, end_date: null, pinned: false, published: true, created_at: new Date(Date.now() - 86400000 * 5).toISOString(), updated_at: new Date().toISOString() }
      ],
      repertoire: [
        { id: 61, member_id: "S001", title: "Rain", artist: "태연", purpose: "오디션", status: "준비 중", memo: "2절 후렴 고음", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 62, member_id: "S001", title: "너의 의미", artist: "아이유", purpose: "연습", status: "완성", memo: null, created_at: new Date().toISOString(), updated_at: new Date(Date.now() - 86400000 * 30).toISOString() },
        { id: 63, member_id: "S002", title: "입시곡 (자유곡)", artist: "", purpose: "입시", status: "준비 중", memo: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 64, member_id: "S002", title: "밤편지", artist: "아이유", purpose: "연습", status: "완성", memo: null, created_at: new Date().toISOString(), updated_at: new Date(Date.now() - 86400000 * 20).toISOString() }
      ],
      practice_logs: [
        { id: 71, member_id: "S001", day: addDays(t, -1), minutes: 60, song: "Rain", did: "후렴 고음 10번, 립트릴 5분. 호흡이 모자랐음", created_at: new Date().toISOString() },
        { id: 72, member_id: "S001", day: addDays(t, -3), minutes: 40, song: "Rain", did: "1절 감정선 녹음해서 들어봄", created_at: new Date().toISOString() },
        { id: 73, member_id: "S002", day: addDays(t, -1), minutes: 50, song: "입시곡 (자유곡)", did: "2절 브릿지 호흡 위치 바꿔서 5번", created_at: new Date().toISOString() },
        { id: 74, member_id: "S002", day: addDays(t, -2), minutes: 30, song: "입시곡 (자유곡)", did: "끝음 처리 녹음해서 들어봄", created_at: new Date().toISOString() }
      ],
      // 오디션 후기 (학생이 내 폴더에서 씀, 선생님 모두 · 관리자가 봄)
      audition_reviews: [
        { id: 91, member_id: "S001", audition_date: addDays(t, -4), company: "예시 엔터테인먼트", kind: "공개", gender: "여", birth: "2009.03.15",
          song_vocal: "태연 - Rain (1절 + 후렴)", song_dance: null, song_vocal2: "백예린 - Square (후렴만)", song_dance2: null,
          asked: "자기소개 해보세요 / 다른 곡 한 소절 더 해볼 수 있어요? / 연습생 경험 있어요?",
          tip: "대기가 40분 넘게 길어요. 물 꼭 챙기기! 첫 음은 잘 잡았는데 긴장해서 후렴 호흡이 모자랐어요.",
          process: "번호표 → 5명씩 입장 → 자기소개 30초 → 노래 1분. 심사위원 2명, 분위기 편했어요.", note: "다음 주에 2차 연락 준다고 했어요.",
          created_at: new Date(Date.now() - 86400000 * 4).toISOString(), updated_at: new Date(Date.now() - 86400000 * 4).toISOString() },
        { id: 92, member_id: "S002", audition_date: addDays(t, -12), company: "예시 뮤직", kind: "내방", gender: "남", birth: "2008.11.02",
          song_vocal: "아이유 - 밤편지", song_dance: "르세라핌 - ANTIFRAGILE", asked: "춤 출 수 있어요? / 고음 부분만 한 번 더",
          tip: "MR은 USB랑 휴대폰 둘 다 챙기기", process: "3명씩 입장, 무반주 30초 후 MR, 마지막에 춤 20초", note: null,
          created_at: new Date(Date.now() - 86400000 * 12).toISOString(), updated_at: new Date(Date.now() - 86400000 * 10).toISOString() },
        // 2026-12-08부터 후기는 선생님이 씀 (written_by = 선생님 번호). 체험 선생님 안유정(501)이 쓴 예시 · 외부 오디션
        { id: 93, member_id: "S004", written_by: 501, audition_date: addDays(t, -2), company: "예시 방송 오디션", kind: "외부", gender: "여", birth: "2010.05.20",
          song_vocal: "이무진 - 신호등 (후렴)", song_dance: null, asked: "지원 동기 / 롤모델 / 다른 장르도 한 소절",
          tip: "대기실이 추워서 겉옷 챙기기. 고음에서 턱에 힘이 들어감 → 다음 수업 때 체크", process: "서류 확인 → 2명씩 입장 → 노래 1분 → 질문 3개", note: "결과는 2주 뒤 문자",
          created_at: new Date(Date.now() - 86400000 * 2).toISOString(), updated_at: new Date(Date.now() - 86400000 * 2).toISOString() }
      ],
      // 노래 추천: a made-up analysis in the same shape as the director's sheet
      song_recs: [
        { id: 81, member_id: "S001", made_on: addDays(t, -10), published: true, note: "맑은 중음이 제일 예뻐요. 1번 곡부터 같이 해봐요! (체험 모드 예시)",
          summary: [["분석한 곡", "태연 – Rain / 아이유 – 너의 의미"], ["낸 음역", "솔(G3) ~ 높은 레(D5)"], ["편한 음역", "도 ~ 라 (C4~A4) — 후렴의 높은 음도 편하게 씀"],
            ["음정", "두 곡 내내 안정적"], ["음색", "맑고 가벼운 소리, 밝은 편"], ["잘 맞는 분위기", "잔잔한 발라드와 어쿠스틱 팝"], ["어울리는 곡", "중음 위주에 후렴에서 한 번 올라가는 곡"]],
          songs: [
            { tag: "국내", artist: "아이유", title: "밤편지", why: "중음에서 조용히 이야기하듯 부르는 곡이라 맑은 음색이 잘 들려요.", melon: null, spotify: null, key: null },
            { tag: "국내", artist: "볼빨간사춘기", title: "우주를 줄게", why: "밝고 가벼운 소리와 잘 맞고, 오디션에서 표정과 함께 보여주기 좋아요.", melon: null, spotify: null, key: null },
            { tag: "팝", artist: "Taylor Swift", title: "Love Story", why: "멜로디가 쉽고 후렴이 귀에 남아요. 편한 음역 안에서 움직여요.", melon: null, spotify: null, key: null }
          ], created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      ],
      song_requests: [
        { id: 85, member_id: "S002", likes: "Ariana Grande, 태연", goal: "입시", memo: "고음이 많은 곡도 도전해보고 싶어요. (체험 모드 예시)", status: "접수", created_at: new Date(Date.now() - 7200000).toISOString(),
          files: [{ path: "S002/demo-1.wav", name: "녹음 1", type: "audio/wav", size: 88244, sec: 1 }] }
      ],
      // 내방 오디션 신청서 (apply.html): one sample application for the audition above
      visit_applications: [
        { id: 93, news_id: 46, audition: "월말평가 이번 달 월말평가 1부", member_id: "S002", name: "이하늘", teacher: "안유정", class: "입시반", gender: "여", birth: "09년/18살",
          body_size: "163/47", field: "보컬", song_vocal: "태연 / 만약에", music: null, note: "(체험 모드 예시)", created_at: new Date(Date.now() - 5400000).toISOString(), updated_at: new Date(Date.now() - 5400000).toISOString() },
        { id: 94, news_id: 46, audition: "월말평가 이번 달 월말평가 1부", member_id: "S004", name: "정다온", teacher: "안유정", class: "오디션반", gender: "여", birth: "10년/17살",
          body_size: "160/45", field: "보컬 + 댄스", song_vocal: "아이유 / 밤편지", song_dance: "aespa / Supernova", music: null, note: null, created_at: new Date(Date.now() - 1800000).toISOString(), updated_at: new Date(Date.now() - 1800000).toISOString() },
        { id: 92, news_id: 44, audition: "샘플 뮤직 학원 내방 오디션", member_id: "S001", name: "김시우", gender: "남", birth: "08년/19살",
          body_size: "178/63", field: "보컬", music: null, note: "자유곡 2곡 준비 (체험 모드 예시)",
          created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 7200000).toISOString() },
        { id: 91, news_id: 41, audition: "체험 엔터테인먼트 다음 달 학원 내방 오디션", member_id: "S002", name: "이하늘", gender: "여", birth: "09년/18살",
          body_size: "163/47", field: "보컬", music: null, note: "학교가 늦게 끝나서 뒷순서로 부탁드려요 (체험 모드 예시)",
          created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 95, news_id: 41, audition: "체험 엔터테인먼트 다음 달 학원 내방 오디션", member_id: "S004", name: "정다온", gender: "여", birth: "10년/17살",
          body_size: "160/45", field: "보컬 + 댄스", music: null, note: "자기소개 천천히 (체험 모드 예시)",
          created_at: new Date(Date.now() - 3000000).toISOString(), updated_at: new Date(Date.now() - 3000000).toISOString() },
        { id: 96, news_id: 41, audition: "체험 엔터테인먼트 다음 달 학원 내방 오디션", member_id: "S001", name: "김시우", gender: "남", birth: "08년/19살",
          body_size: "178/63", field: "랩 + 댄스", music: null, note: null,
          created_at: new Date(Date.now() - 2400000).toISOString(), updated_at: new Date(Date.now() - 2400000).toISOString() }
      ],
      // 제휴 업체 (블로그 [제휴업체 안내] 2023 그대로, 실제 서버와 같게). 2026-11-18부터 홈페이지 신청 없음 → 업체 홈페이지 + 실장님 카톡
      partners: [["헤어 메이크업", "알루 본점", "헤어 · 메이크업 75% 할인", "https://aluu.co.kr/"], ["헤어 메이크업", "위위아뜰리에", null, "https://www.instagram.com/ouioui_kr/"], ["붙임머리"], ["스타일링 컨설팅", "이미지 케렌시아", "모든 컨설팅 이벤트가 할인 + 제휴 10% 추가 할인"],
        ["경락", "지앤스파", "얼굴 경락 관리 40% 할인"], ["헬스장", "제이드 짐", "그룹 PT 25% 할인 · 개인 PT 37% 할인"], ["피부과", "더이쁨풀의원", "피부 · 필러, 모든 시술 10% 할인", "http://theebbumfull.com/"],
        ["성형외과", "플래너 성형외과", "시술 · 수술, 모든 수술 및 시술 10% 할인", "http://www.plannerps.com/"], ["치과", "티유 치과", "치료 · 미용, 모든 시술 50~10% 할인", "https://www.tudentalse.com/"],
        ["촬영 스튜디오"], ["심리상담센터"]]
        .map(function (c, i) { return { id: 301 + i, category: c[0], name: c[1] || null, info: c[2] || null, link: c[3] || null, sort: i * 10, active: true }; }),
      partner_requests: [],
      // 인스타그램에서 가져온 글 (made up): the admin page's 인스타그램 연결 starts as connected
      ig_connected: true,
      ig_posts: [
        { id: "demo_ig1", posted_at: new Date(Date.now() - 86400000).toISOString(), media_type: "IMAGE", kind: "내방", kind_fixed: false, hidden: false,
          caption: "[이송희보컬레슨 내방오디션 일정] 체험 엔터테인먼트\n" + addDays(t, 9) + " 18시 30분\n\n모집대상: 2007년생 이후 출생자\n보컬: 무반주 1분 이내 / 댄스: 음원 준비 1분 이내\n\n체험 모드 예시 글이에요.\n#내방오디션 #이송희보컬레슨",
          permalink: "https://www.instagram.com/leeshvocal_auditionn/", images: ["assets/img/blog/audition-board.webp"] },
        { id: "demo_ig2", posted_at: new Date(Date.now() - 2 * 86400000).toISOString(), media_type: "IMAGE", kind: "소식", kind_fixed: false, hidden: false,
          caption: "11월 다이어트 단톡방 운영 방식 변경 안내\n주 1회 인증 + 식단 피드백으로 바뀌어요.\n\n체험 모드 예시 글이에요.",
          permalink: "https://www.instagram.com/leeshvocal_auditionn/", images: ["assets/img/blog/seminar.webp"] },
        { id: "demo_ig3", posted_at: new Date(Date.now() - 5 * 86400000).toISOString(), media_type: "IMAGE", kind: "합격", kind_fixed: false, hidden: false,
          caption: "체험 엔터테인먼트 1차 합격을 축하합니다! 김OO\n\n체험 모드 예시 글이에요.",
          permalink: "https://www.instagram.com/leeshvocal_auditionn/", images: [] }
      ],
      tokens: [], // "로그인 유지" keys: { key, member_id }
      consults: [
        { id: 1, status: "접수", method: "방문 상담", wish: "토요일 오후", name: "홍길동", phone: "010-1111-2222", track: "취미반", message: "고음이 잘 안 올라가요.", memo: null, created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 2, status: "연락완료", method: "전화 상담", wish: null, name: "최유나", phone: "010-3333-4444", track: "오디션·입시반", message: null, memo: "다음 주 방문 예정", created_at: new Date(Date.now() - 86400000 * 2).toISOString() }
      ]
    };
    return db;
  }

  var db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { db = null; }
    if (!db || db.version !== VERSION) { db = seed(); save(); } // new defaults replace old demo data
  }
  // 보컬오락실 이벤트 (체험)
  function maskName(n) { n = String(n || "").trim(); return n.length <= 1 ? n || "?" : n.length === 2 ? n[0] + "*" : n[0] + "*".repeat(n.length - 2) + n[n.length - 1]; }
  function demoGameEvent() {
    var d = function (days) { return new Date(Date.now() + days * 86400000).toISOString(); };
    // 실제로 맞춰 둔 기간(2026-11-15 0시 ~ 11-28 23:59)을 보여주되, 미리보기에서는 진행 중인 모습으로 (preview)
    var real = { starts: "2026-11-14T15:00:00Z", ends: "2026-11-28T14:59:59Z" };
    var past = Date.now() > new Date(real.ends).getTime();
    return { id: "demo", title: "보컬오락실 이벤트", starts: past ? d(-1) : real.starts, ends: past ? d(13) : real.ends,
      open: true, preview: true, games: ["solfa", "simon", "fly"] };
  }
  function demoGameRows(g) {
    var ago = function (h) { return new Date(Date.now() - h * 3600000).toISOString(); };
    var fake = { solfa: [["이하늘", 2915, 3], ["정다온", 2208, 9], ["최유나", 1980, 4], ["박서진", 1544, 12], ["윤하린", 1210, 7], ["강도윤", 860, 30]],
      simon: [["정다온", 5417, 5], ["이하늘", 3862, 20], ["박서진", 3105, 6], ["최유나", 2650, 11]], fly: [["이하늘", 2874, 2], ["윤하린", 1930, 8]] }[g] || [];
    var rows = fake.map(function (f, i) {
      var m = db.members.filter(function (x) { return x.name === f[0]; })[0];
      return { id: m ? m.id : "S9" + i, name: f[0], score: f[1], at: ago(f[2]), plays: 4 + i };
    });
    (db.game_scores || []).forEach(function (r) {
      if (r.game !== g) return;
      var m = db.members.filter(function (x) { return x.id === r.member_id; })[0];
      rows.push({ id: r.member_id, name: m ? m.name : r.member_id, score: r.score, at: r.at, plays: r.plays });
    });
    return rows.sort(function (x, y) { return y.score - x.score || (x.at < y.at ? -1 : 1); });
  }
  function fbWhen(iso) {
    var wd = ["일", "월", "화", "수", "목", "금", "토"], k = new Date(new Date(iso).getTime() + 9 * 3600000), h = k.getUTCHours();
    return (k.getUTCMonth() + 1) + "월 " + k.getUTCDate() + "일(" + wd[k.getUTCDay()] + ") " + (h < 12 ? "오전 " : "오후 ") + (h % 12 || 12) + "시";
  }
  function fbSeed() {
    if (db.fb && db.fb.v === 7) return;
    // 실제 서버와 같은 2026년 11월 시간 (원장님 2026-11-11)
    var id = 9000, slots = [];
    [["16", [18, 19, 20], "보컬"], ["17", [19, 20], "보컬·댄스"], ["19", [17, 18], "보컬·댄스"], ["19", [19, 20], "보컬"], ["20", [17, 18, 19, 20], "보컬"],
     ["23", [18, 19, 20], "보컬"], ["24", [19, 20], "보컬"], ["27", [15, 16, 17, 18, 19, 20], "보컬"]].forEach(function (g) {
      // 19일부터는 모든 학생에게 (원장님 2026-11-17): 신청은 컨설팅 2일 전까지
      g[1].forEach(function (h) { var at = "2026-11-" + g[0] + "T" + h + ":00:00+09:00", ev = +g[0] >= 19; slots.push({ id: ++id, at: at, kinds: g[2], open: true, everyone: ev, until: ev ? "2026-11-" + (+g[0] - 2) + "T23:59:59+09:00" : "2026-11-15T23:59:59+09:00" }); });
    });
    slots.sort(function (x, y) { return x.at < y.at ? -1 : 1; });
    // 일반 학생 신청 하나 (원장님 2026-11-17 일반 학생에게 열기 · 결과 쓰기 체험용)
    var ev = slots.filter(function (x) { return x.everyone; });
    db.fb = { v: 7, members: ["S001"], slots: slots, bookings: [{ id: 9100, slot: slots[1].id, member: "S900", kind: "보컬", note: null },
      { id: 9101, slot: ev[ev.length - 1].id, member: "S904", kind: "보컬", note: "오디션 곡 고민이에요" }] };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* memory only */ } }
  load();

  /* ---------------- database functions ---------------- */

  function checkMember(id, pin, uid) {
    id = String(id || "").trim().toUpperCase();
    var raw = String(pin || "").trim(), via = raw.length >= 32 ? "token" : raw === "" && uid ? "kakao" : "pin", m;
    if (via === "kakao") {
      m = db.members.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!m) return { ok: false, code: "not_linked", error: "아직 학원 승인 전이에요. 승인되면 바로 쓸 수 있어요." };
    } else {
      return fail("카카오로 로그인해주세요."); // 수강 ID 로그인은 없앰 (supabase/schema.sql settings.pin_login)
    }
    if (m.status !== "재원" && m.status !== "외부") return fail("현재 이용 중인 수강 ID가 아닙니다. 학원에 문의해주세요.");
    if (m.expires_on && m.expires_on < nowKst().today) return fail("사용 기한이 지난 ID입니다. 학원에 문의해주세요.");
    return { ok: true, id: m.id, name: m.name, via: via, mustChange: via !== "kakao" && !!m.must_change_pin };
  }
  // 예약 · 취소 · 내 폴더: a temporary 0000 PIN has to be changed first (private.check_ready)
  // 소원나무 (체험)
  function wishDb() {
    if (!db.wishes) {
      var ago = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); };
      db.wishes = { seq: 4, items: [
        { id: 1, text: '내년에는 오디션 최종 합격! (체험 모드 예시)', at: ago(30), who: '예시', likes: ['x1', 'x2', 'x3'], hidden: false },
        { id: 2, text: '고음에서 목 안 조이고 편하게 부르기 ♡ (체험 모드 예시)', at: ago(20), who: '예시', likes: ['x1'], hidden: false },
        { id: 3, text: '월말평가 단계 하나 올라가기 (체험 모드 예시)', at: ago(8), who: '예시', likes: [], hidden: false },
        { id: 4, text: '숨긴 소원 예시 (관리자 화면에서만 보여요)', at: ago(3), who: '예시', likes: [], hidden: true }
      ] };
    }
    return db.wishes;
  }
  function goalDb() {
    if (!db.goals || db.goals.items.some(function (x) { return /체험 모드 예시|꼭 최종 합격/.test(x.text); })) {
      var ago = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); };
      db.goals = { seq: 4, items: [
        { id: 1, tag: '오디션', text: '올해는 우리 모두 최종 합격까지!', at: ago(2), who: '예시', sheep: true, likes: [], hidden: false },
        { id: 2, tag: '보컬', text: '고음에서 목 안 조이기', at: ago(2.1), who: '예시', sheep: true, likes: [], hidden: false },
        { id: 3, tag: '입시', text: '다 같이 1지망 실용음악과 합격!', at: ago(2.2), who: '예시', sheep: true, likes: [], hidden: false },
        { id: 4, tag: '생활', text: '하루 30분 연습 빼먹지 않기', at: ago(2.3), who: '예시', sheep: true, likes: [], hidden: false }
      ] };
    }
    return db.goals;
  }
  function attDb() { return db.att || (db.att = []); }
  function attWhy(d, start) {
    var today = nowKst().today;
    if (d > today) return "아직 오지 않은 날이에요.";
    if (d < start) return Number(start.slice(5, 7)) + "/" + Number(start.slice(8)) + " 전 수업은 시트에 직접 적어 주세요.";
    if (d < addDays(today, -14)) return "14일보다 지난 수업은 시트에 직접 적어 주세요.";
    return null;
  }
  function attMemberWhy(t, mid) {
    var m = db.members.filter(function (x) { return x.id === mid; })[0];
    if (!m) return "없는 학생이에요.";
    if (m.status !== "재원" && m.status !== "외부") return m.status + " 학생은 누를 수 없어요.";
    var d = /담당\s*([^\s·,]+)/.exec(m.memo || "");
    return d && d[1] === t.name ? null : "내 반 학생이 아니에요.";
  }
  // 체험: 누르고 12초 지나면 시트에 들어간 것처럼
  function attSync() {
    attDb().forEach(function (x) {
      if (x.rev > x.sync_rev && Date.now() - x.at > 12000) {
        x.sync_rev = x.rev; x.state = "기록됨";
        x.cycle = String(attDb().filter(function (y) { return y.member === x.member && ["출석", "지각", "결석"].indexOf(y.attendance) >= 0 && y.day <= x.day; }).length || "");
      }
    });
    save();
  }
  function attJson(x) {
    if (!x) return null;
    return { id: x.id, attendance: x.attendance, memo: x.memo, rev: x.rev, state: x.rev > x.sync_rev ? "대기" : x.state, synced: x.sync_rev >= x.rev,
      cycle: x.rev > x.sync_rev ? null : x.cycle, message: null, pressed_by: null, updated_at: new Date(x.at).toISOString() };
  }
  // 출석 카드: 지난 수업 · 지금 회차 (체험)
  function attInfo(member, d) {
    var last = attDb().filter(function (x) { return x.member === member && x.day < d && x.attendance !== "취소"; })
      .sort(function (x, y) { return x.day < y.day ? 1 : -1; })[0];
    var p = (profDb().rows.filter(function (r) { return r.member === member; })[0] || {});
    var done = attDb().filter(function (x) { return x.member === member && x.sync_rev >= x.rev && x.cycle; }).sort(function (x, y) { return y.at - x.at; })[0];
    return { last_day: last ? last.day : (p.cycle_now ? addDays(d, -7) : null), last_att: last ? last.attendance : "출석", cycle: done ? String(done.cycle) : (p.cycle_now || null) };
  }
  // 내 학생 (체험): 시트 거울 흉내. 고치고 12초 지나면 시트에 반영된 것처럼
  function profDb() {
    if (!db.prof || db.prof.v !== 2) {
      db.prof = { v: 2, rows: [
        { member: "S002", name: "이하늘", teacher: "안유정", status: "재원", day1: "수", day2: "", time1: "17:00", time2: "", class_kind: "입시", class_label: "입시반", memo: "", cycle_now: "3", reason_written: null },
        { member: "S004", name: "정다온", teacher: "안유정", status: "재원", day1: "수", day2: "토", time1: "18:00", time2: "11:00", class_kind: "오디션", class_label: "오디션반", memo: "12월 내방 오디션 준비", cycle_now: "6", reason_written: null },
        { member: "S910", name: "문가을", teacher: "안유정", status: "신규 등록", day1: "금", day2: "", time1: "", time2: "", class_kind: "", class_label: "", memo: "", cycle_now: "1", reason_written: null },
        { member: "S911", name: "서여름", teacher: "안유정", status: "휴원", day1: "월", day2: "", time1: "16:00", time2: "", class_kind: "전문", class_label: "전문반", memo: "", cycle_now: "2", reason_written: true },
        { member: "S912", name: "윤겨울", teacher: "안유정", status: "종료", day1: "화", day2: "", time1: "20:00", time2: "", class_kind: "취미", class_label: "취미반", memo: "", cycle_now: "4", reason_written: false },
        { member: "S001", name: "김시우", teacher: "원장님", status: "재원", day1: "화", day2: "", time1: "15:00", time2: "", class_kind: "오디션", class_label: "오디션반", memo: "", cycle_now: "2", reason_written: null },
        { member: "S913", name: "채봄", teacher: "원장님", status: "재원", day1: "목", day2: "", time1: "18:30", time2: "", class_kind: "심화", class_label: "오디션 심화반", memo: "", cycle_now: "5", reason_written: null }
      ], edits: [], seq: 1 };
    }
    return db.prof;
  }
  function profSync() {
    var d = profDb(), hit = false;
    d.edits.forEach(function (e) {
      if (e.state !== "대기" || Date.now() - e.at < 12000) return;
      var r = d.rows.filter(function (x) { return x.member === e.member; })[0];
      e.state = "반영됨"; e.synced = Date.now(); hit = true;
      if (!r) return;
      Object.keys(e.changes).forEach(function (k) { r[k] = e.changes[k].to; });
      if (e.said && (r.status === "휴원" || r.status === "종료")) r.reason_written = true;
    });
    if (hit) save();
  }
  function profEditJson(e) {
    if (!e) return null;
    return { id: e.id, state: e.state, message: null, changes: e.changes, has_reason: !!e.said, by: e.by, created_at: new Date(e.at).toISOString(), synced_at: e.synced ? new Date(e.synced).toISOString() : null };
  }
  function wishMe(uid) {
    if (!uid) return null;
    var m = checkMember('', '', uid); if (m && m.ok) return m.name + ' (' + m.id + ')';
    var t = (db.teachers || []).filter(function (x) { return x.kakao_user === uid; })[0];
    return t ? 't:' + t.name : null;
  }
  function checkReady(id, pin, uid) {
    var who = checkMember(id, pin, uid);
    if (who.ok && who.mustChange) return { ok: false, code: "must_change", error: "처음 비밀번호를 새로 정해주세요." };
    return who;
  }
  function newKey() {
    var key = "";
    for (var i = 0; i < 48; i++) key += "0123456789abcdef"[Math.floor(Math.random() * 16)];
    return key;
  }
  // signing in with the PIN hands back a new "stay signed in" key, like private.with_token
  function withToken(who, body) {
    if (who.via !== "pin") return body;
    var key = newKey();
    db.tokens.push({ key: key, member_id: who.id });
    save();
    body.token = key;
    return body;
  }
  function live() { return db.bookings.filter(function (b) { return b.status === "확정"; }); }
  function room(id) { return db.rooms.filter(function (r) { return r.id === id; })[0]; }

  var fns = {
    rooms_day: function (a, uid) {
      if (!checkReady("", "", uid).ok) return { ok: false, code: "members_only", error: "수강생만 볼 수 있어요. 카카오로 로그인해주세요." };
      var s = db.settings, n = nowKst(), d = a.p_date || n.today;
      var ahead = diffDays(n.today, d);
      if (isNaN(ahead) || ahead < 0 || ahead > s.max_days + 1) return fail("예약할 수 없는 날짜입니다.");
      var days = [];
      for (var i = 0; i <= s.max_days; i++) days.push(addDays(n.today, i));
      return {
        ok: true, date: d, preview: ahead > s.max_days, next: addDays(n.today, s.max_days + 1), now: ahead === 0 ? n.min : null, days: days, unit: s.unit_min, open: hhmm(s.open_min), close: hhmm(s.close_min),
        maxHours: s.max_minutes / 60, dailyMaxHours: s.daily_max_minutes / 60, cancelBefore: before(s.cancel_minutes),
        rooms: db.rooms.filter(function (r) { return r.active; })
          .sort(function (x, y) { return x.sort - y.sort || x.id - y.id; })
          .map(function (r) {
            var free = [];
            for (var g = s.open_min; g + s.unit_min <= s.close_min; g += s.unit_min) {
              if (ahead === 0 && g <= n.min) continue; // started already
              var taken = live().some(function (b) { return b.room_id === r.id && b.day === d && b.start_min < g + s.unit_min && g < b.end_min; });
              if (!taken) free.push(hhmm(g));
            }
            return { name: r.name, type: r.kind, free: free };
          })
      };
    },
    member_login: function (a, uid) {
      var who = checkMember(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var n = nowKst(), s = db.settings;
      var mine = live().filter(function (b) {
        return b.member_id === who.id && (b.day > n.today || (b.day === n.today && b.end_min > n.min));
      }).sort(function (x, y) { return x.day === y.day ? x.start_min - y.start_min : (x.day < y.day ? -1 : 1); });
      return withToken(who, {
        ok: true, id: who.id, name: who.name, mustChange: who.mustChange,
        bookings: mine.map(function (b) {
          return {
            id: b.id, room: room(b.room_id).name, date: b.day, start: hhmm(b.start_min), end: hhmm(b.end_min),
            cancellable: diffDays(n.today, b.day) * 1440 + b.start_min - n.min >= s.cancel_minutes
          };
        })
      });
    },
    booking_create: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var s = db.settings, n = nowKst(), d = a.p_date, ahead = diffDays(n.today, d);
      if (isNaN(ahead)) return fail("날짜 형식이 올바르지 않습니다.");
      if (ahead < 0) return fail("지난 날짜는 예약할 수 없습니다.");
      if (ahead > s.max_days) return fail(s.max_days === 0 ? "예약은 당일만 할 수 있어요. 매일 밤 12시에 그날 예약이 열려요." : s.max_days === 1 ? "예약은 오늘과 내일만 할 수 있어요. 매일 밤 12시에 다음 날 예약이 열려요." : "예약은 오늘부터 " + s.max_days + "일 뒤까지만 가능합니다.");
      var r = db.rooms.filter(function (x) { return x.name === a.p_room && x.active; })[0];
      if (!r) return fail("선택한 연습실을 찾을 수 없습니다. 새로고침 후 다시 시도해주세요.");
      var st = toMin(a.p_start), h = Number(a.p_hours);
      if (st == null) return fail("시작 시간이 올바르지 않습니다.");
      if (!(h >= 1)) return fail("이용 시간을 선택해주세요.");
      if (h * 60 > s.max_minutes) return fail("한 번에 최대 " + s.max_minutes / 60 + "시간까지 예약할 수 있습니다.");
      var en = st + h * 60;
      if (st < s.open_min || en > s.close_min) return fail("운영 시간(" + hhmm(s.open_min) + "~" + hhmm(s.close_min) + ") 안에서만 예약할 수 있습니다.");
      if (ahead === 0 && st <= n.min) return fail("이미 시작한 시간이에요. 다음 시간부터 예약할 수 있어요.");
      var sameDay = live().filter(function (b) { return b.day === d; });
      var used = sameDay.filter(function (b) { return b.member_id === who.id; })
        .reduce(function (t, b) { return t + b.end_min - b.start_min; }, 0);
      if (used + en - st > s.daily_max_minutes) {
        return fail("하루 최대 " + s.daily_max_minutes / 60 + "시간까지 예약할 수 있습니다. (이날 이미 " + used / 60 + "시간 예약)");
      }
      if (sameDay.some(function (b) { return b.member_id === who.id && b.start_min < en && st < b.end_min; })) {
        return fail("같은 시간에 이미 다른 연습실을 예약하셨습니다.");
      }
      if (sameDay.some(function (b) { return b.room_id === r.id && b.start_min < en && st < b.end_min; })) {
        return fail("방금 다른 예약이 들어왔습니다. 다른 시간을 골라주세요.");
      }
      var b = { id: ++db.next, room_id: r.id, member_id: who.id, day: d, start_min: st, end_min: en, status: "확정", memo: null };
      db.bookings.push(b);
      save();
      return { ok: true, booking: { id: b.id, room: r.name, date: d, start: hhmm(st), end: hhmm(en) } };
    },
    booking_cancel: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var n = nowKst(), s = db.settings;
      var b = live().filter(function (x) { return x.id === a.p_booking && x.member_id === who.id; })[0];
      if (!b) return fail("취소할 예약을 찾을 수 없습니다.");
      if (diffDays(n.today, b.day) * 1440 + b.start_min - n.min < s.cancel_minutes) {
        return fail("시작 " + before(s.cancel_minutes) + " 전이 지나 직접 취소할 수 없습니다. 학원에 연락해주세요.");
      }
      b.status = "취소";
      b.memo = (b.memo ? b.memo + " / " : "") + "본인 취소";
      save();
      return { ok: true, cancelled: b.id };
    },
    consult_create: function (a) {
      if (a.p_website) return { ok: true };
      var name = String(a.p_name || "").trim(), digits = String(a.p_phone || "").replace(/\D/g, "");
      if (!name) return fail("이름을 입력해주세요.");
      if (digits.length < 9 || digits.length > 11) return fail("연락처를 정확히 입력해주세요.");
      var phone = digits.length === 11 ? digits.replace(/(\d{3})(\d{4})(\d{4})/, "$1-$2-$3") : digits.replace(/(\d{3})(\d{3})(\d+)/, "$1-$2-$3");
      var method = ["전화 상담", "방문 상담"].indexOf(a.p_method) === -1 ? "전화 상담" : a.p_method;
      var mode = a.p_mode === "온라인" ? "온라인" : "오프라인", days = String(a.p_days || ""), times = String(a.p_times || "").trim();
      if (!/\d{2}/.test(String(a.p_birth || ""))) return fail("생년월일을 입력해주세요. 예) 2008.03.15");
      if (mode === "온라인" && !String(a.p_region || "").trim()) return fail("온라인 레슨은 거주 지역도 적어주세요.");
      if (!days) return fail("희망하는 상담 요일을 골라주세요.");
      if (!times) return fail("희망하는 시간대를 적어주세요. 예) 2시~10시 사이");
      db.consults.unshift({
        id: ++db.next, status: "접수", method: method, wish: days + " · " + times, name: name, phone: phone,
        track: a.p_track || null, message: a.p_message || null, memo: null, created_at: new Date().toISOString(),
        birth: a.p_birth, lesson_mode: mode, teacher_pref: a.p_teacher || null, region: mode === "온라인" ? a.p_region : null, days: days, times: times
      });
      save();
      return { ok: true, method: method };
    },
    admin_save_member: function (a) {
      var id = String(a.p_id || "").trim().toUpperCase(), pin = String(a.p_pin || "").replace(/\D/g, "");
      if (!/^[A-Z0-9_-]{2,20}$/.test(id)) return fail("수강 ID는 영문·숫자 2~20자로 정해주세요.");
      if (!String(a.p_name || "").trim()) return fail("이름을 입력해주세요.");
      if (pin && pin.length !== 4) return fail("비밀번호는 숫자 4자리입니다.");
      var m = db.members.filter(function (x) { return x.id === id; })[0];
      if (!m && !pin) return fail("새 수강 ID에는 비밀번호 4자리가 필요합니다.");
      if (!m) { m = { id: id, kakao_user: null }; db.members.push(m); }
      var created = !m.name;
      m.name = String(a.p_name).trim();
      m.phone = String(a.p_phone || "").trim() || null;
      m.status = a.p_status || "재원";
      m.expires_on = a.p_expires_on || null;
      m.memo = String(a.p_memo || "").trim() || null;
      if (pin) {
        m.pin = pin;
        m.must_change_pin = pin === "0000";
        db.tokens = db.tokens.filter(function (x) { return x.member_id !== id; }); // signs out every device
      }
      save();
      return { ok: true, id: id, created: created };
    },
    // 레슨 사진 (js/photos.js): 담당 선생님만 올리고 지우기, 학생은 레슨 노트 사진만
    teacher_photos: function (a, uid) {
      var t = (db.teachers || []).filter(function (x) { return x.kakao_user === uid; })[0];
      if (!t) return { ok: false, error: "선생님으로 연결된 계정만 볼 수 있어요." };
      return { ok: true, items: (db.lesson_photos || []).filter(function (p) { return p.member_id === a.p_member; }).map(function (p) {
        return { id: p.id, note: p.note_id, sheet: p.sheet_id, path: p.path, w: p.w, h: p.h, at: p.created_at };
      }) };
    },
    // 연습 일지 사진 (체험)
    member_log_photos: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return { ok: true, items: (db.practice_photos || []).filter(function (p) { return p.member_id === who.id; }) };
    },
    member_log_photo_add: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.practice_photos = db.practice_photos || [];
      if (db.practice_photos.filter(function (p) { return p.log === a.p_log; }).length >= 10) return fail("일지 하나에 사진은 10장까지예요.");
      var id = db.practice_photos.reduce(function (m, x) { return Math.max(m, x.id); }, 950) + 1;
      db.practice_photos.push({ id: id, member_id: who.id, log: a.p_log, path: a.p_path, w: a.p_w, h: a.p_h });
      save();
      return { ok: true, id: id };
    },
    member_log_photo_delete: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var p = (db.practice_photos || []).filter(function (x) { return x.id === a.p_photo && x.member_id === who.id; })[0];
      if (!p) return fail("사진을 찾을 수 없어요.");
      db.practice_photos = db.practice_photos.filter(function (x) { return x !== p; });
      save();
      return { ok: true, path: p.path };
    },
    // 연말 소원나무 (체험): 가짜 소원 몇 개 · 학생 · 선생님은 쓰기 · ♡
    wish_list: function (a, uid) {
      var me = wishMe(uid), w = wishDb();
      return { ok: true, open: true, login: !!uid, can_write: !!me, items: w.items.filter(function (x) { return !x.hidden; }).map(function (x) {
        return { id: x.id, text: x.text, at: x.at, likes: x.likes.length, mine: !!me && x.who === me, liked: !!uid && x.likes.indexOf(uid) >= 0 };
      }).sort(function (x, y) { return x.at < y.at ? 1 : -1; }) };
    },
    wish_add: function (a, uid) {
      var me = wishMe(uid), w = wishDb(), v = String(a.p_text || '').trim().replace(/\s+/g, ' ');
      if (!me) return fail('소원은 학원생만 남길 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.');
      if (!v) return fail('소원을 한 줄이라도 적어 주세요.');
      if (v.length > 100) return fail('100자까지 쓸 수 있어요.');
      if (w.items.filter(function (x) { return x.who === me && Date.now() - Date.parse(x.at) < 864e5; }).length >= 3) return fail('소원은 하루에 3개까지 남길 수 있어요.');
      var id = ++w.seq; w.items.push({ id: id, text: v, at: new Date().toISOString(), who: me, likes: [], hidden: false }); save();
      return { ok: true, id: id };
    },
    wish_delete: function (a, uid) {
      var me = wishMe(uid), w = wishDb(), n = w.items.length;
      w.items = w.items.filter(function (x) { return !(x.id === +a.p_id && me && x.who === me); });
      if (w.items.length === n) return fail('내가 남긴 소원만 지울 수 있어요.');
      save(); return { ok: true };
    },
    wish_like: function (a, uid) {
      if (!wishMe(uid)) return fail('응원은 학원생만 할 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.');
      var x = wishDb().items.filter(function (y) { return y.id === +a.p_id; })[0];
      if (!x) return fail('없는 소원이에요.');
      var i = x.likes.indexOf(uid); if (i >= 0) x.likes.splice(i, 1); else x.likes.push(uid);
      save(); return { ok: true, liked: i < 0, likes: x.likes.length };
    },
    // 2027 정미년 내 목표 (체험): 1월 한 달, 학생 · 선생님만 쓰기 · ♡
    goal_list: function (a, uid) {
      var me = wishMe(uid), g = goalDb();
      return { ok: true, open: true, login: !!uid, can_write: !!me, items: g.items.filter(function (x) { return !x.hidden; }).map(function (x) {
        return { id: x.id, tag: x.tag, text: x.text, at: x.at, likes: x.likes.length, mine: !!me && x.who === me, liked: !!uid && x.likes.indexOf(uid) >= 0 };
      }).sort(function (x, y) { return x.at < y.at ? 1 : -1; }) };
    },
    goal_add: function (a, uid) {
      var me = wishMe(uid), g = goalDb(), v = String(a.p_text || '').trim().replace(/\s+/g, ' '), t = ['보컬', '오디션', '입시', '생활'].indexOf(a.p_tag) >= 0 ? a.p_tag : '보컬';
      if (!me) return fail('목표는 학원생 · 선생님만 남길 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.');
      if (!v) return fail('목표를 한 줄이라도 적어 주세요.');
      if (v.length > 60) return fail('60자까지 쓸 수 있어요.');
      if (g.items.filter(function (x) { return x.who === me && Date.now() - Date.parse(x.at) < 864e5; }).length >= 3) return fail('목표는 하루에 3개까지 남길 수 있어요.');
      var id = ++g.seq; g.items.push({ id: id, tag: t, text: v, at: new Date().toISOString(), who: me, likes: [], hidden: false }); save();
      return { ok: true, id: id };
    },
    goal_delete: function (a, uid) {
      var me = wishMe(uid), g = goalDb(), n = g.items.length;
      g.items = g.items.filter(function (x) { return !(x.id === +a.p_id && me && x.who === me); });
      if (g.items.length === n) return fail('내가 남긴 목표만 지울 수 있어요.');
      save(); return { ok: true };
    },
    goal_like: function (a, uid) {
      if (!wishMe(uid)) return fail('응원은 학원생만 할 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.');
      var x = goalDb().items.filter(function (y) { return y.id === +a.p_id; })[0];
      if (!x) return fail('없는 목표예요.');
      var i = x.likes.indexOf(uid); if (i >= 0) x.likes.splice(i, 1); else x.likes.push(uid);
      save(); return { ok: true, liked: i < 0, likes: x.likes.length };
    },
    admin_goals: function () {
      return { ok: true, items: goalDb().items.slice().sort(function (x, y) { return x.at < y.at ? 1 : -1; }).map(function (x) {
        return { id: x.id, tag: x.tag, text: x.text, at: x.at, hidden: x.hidden, likes: x.likes.length, who: x.sheep ? '학원이 띄운 글' : x.who.indexOf('t:') === 0 ? x.who.slice(2) + ' 선생님' : x.who };
      }) };
    },
    admin_goal_hide: function (a) {
      var x = goalDb().items.filter(function (y) { return y.id === +a.p_id; })[0];
      if (!x) return fail('없는 목표예요.');
      x.hidden = a.p_hide !== false; save(); return { ok: true };
    },
    admin_wishes: function () {
      return { ok: true, ends: '2026-12-26T15:00:00Z', items: wishDb().items.slice().sort(function (x, y) { return x.at < y.at ? 1 : -1; }).map(function (x) {
        return { id: x.id, text: x.text, at: x.at, hidden: x.hidden, likes: x.likes.length, who: x.who.indexOf('t:') === 0 ? x.who.slice(2) + ' 선생님' : x.who };
      }) };
    },
    admin_wish_hide: function (a) {
      var x = wishDb().items.filter(function (y) { return y.id === +a.p_id; })[0];
      if (!x) return fail('없는 소원이에요.'); x.hidden = !!a.p_hide; save(); return { ok: true };
    },
    teacher_visit_month: function (a) {
      // 신청 마감 = 마감일(없으면 전날) 오후 6시 (원장님 2026-11-25)
      // 이번 달 + 다음 달 (선생님 의견 2026-12-04)
      var ym = nowKst().today.slice(0, 7), y = +ym.slice(0, 4), mo = +ym.slice(5, 7);
      var ym2 = mo === 12 ? (y + 1) + "-01" : y + "-" + ("0" + (mo + 1)).slice(-2);
      return { ok: true, items: db.audition_news.filter(function (n) { return n.published && n.kind === "내방" && n.event_date && (n.event_date.slice(0, 7) === ym || n.event_date.slice(0, 7) === ym2); })
        .sort(function (x, y) { return x.event_date < y.event_date ? -1 : 1; })
        .map(function (n) {
          var app = db.visit_applications.filter(function (x) { return x.news_id === n.id && x.member_id === a.p_member; })[0];
          var dl = n.deadline; if (!dl) { var t = new Date(n.event_date + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() - 1); dl = t.toISOString().slice(0, 10); }
          return { id: n.id, company: n.company, title: n.title, form: n.form || null, date: n.event_date, deadline: dl, closed: !visitOpen(n), body: n.body || "", only_gender: n.only_gender || null, applied: !!app, field: app ? app.field : null, note: app ? app.note : null };
        }) };
    },
    teacher_log_photos: function (a) {
      return { ok: true, items: (db.practice_photos || []).filter(function (p) { return p.member_id === a.p_member; }) };
    },
    teacher_photo_add: function (a, uid) {
      var t = (db.teachers || []).filter(function (x) { return x.kakao_user === uid; })[0];
      if (!t) return { ok: false, error: "선생님으로 연결된 계정만 할 수 있어요." };
      db.lesson_photos = db.lesson_photos || [];
      var ref = db.lesson_photos.filter(function (p) { return (a.p_note && p.note_id === a.p_note) || (a.p_sheet && p.sheet_id === a.p_sheet); });
      if (ref.length >= 30) return { ok: false, error: "한 시트에 사진은 30장까지예요." };
      var id = db.lesson_photos.reduce(function (m, x) { return Math.max(m, x.id); }, 900) + 1;
      db.lesson_photos.push({ id: id, member_id: a.p_member, note_id: a.p_note || null, sheet_id: a.p_sheet || null, teacher_id: t.id, path: a.p_path, w: a.p_w, h: a.p_h, created_at: new Date().toISOString() });
      save();
      return { ok: true, id: id };
    },
    teacher_photo_delete: function (a) {
      var p = (db.lesson_photos || []).filter(function (x) { return x.id === a.p_id; })[0];
      if (!p) return { ok: false, error: "담당 학생 사진만 지울 수 있어요." };
      db.lesson_photos = db.lesson_photos.filter(function (x) { return x.id !== a.p_id; });
      save();
      return { ok: true, path: p.path };
    },
    // 곡·자료 · 가사지 보기 (체험): OT · 양식 제목은 빼요 (실제 서버는 개인정보 칸도 확인)
    member_sheets: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var ok = function (x) { return !x.staff_only && !/^\s*오디션 플래닝/.test(x.title || "") && !/(^|[^A-Za-z])(OT|ot)([^A-Za-z]|$)|양식|상담|컨설팅|등록|개인정보/.test(x.title || ""); };
      return { ok: true, items: (db.lesson_sheets || []).filter(function (x) { return x.member_id === who.id && ok(x); })
        .sort(function (x, y) { return ((db.sheet_pins || {})[y.id] || 0) - ((db.sheet_pins || {})[x.id] || 0); })
        .map(function (x) { return { id: x.id, title: x.title, teacher: "안유정", pinned: !!(db.sheet_pins || {})[x.id] }; }) };
    },
    member_sheet_pin: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.sheet_pins = db.sheet_pins || {};
      if (a.p_on) db.sheet_pins[a.p_sid] = Date.now(); else delete db.sheet_pins[a.p_sid];
      save();
      return { ok: true, pinned: !!a.p_on };
    },
    member_special: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return { ok: true, name: who.name, now: new Date().toISOString(), items: spDb().filter(function (c) { return c.published; }).map(function (c) {
        return { id: c.id, title: c.title, day: c.day, time: c.time, body: c.body, capacity: c.capacity, opens_at: c.opens_at, closes_at: c.closes_at,
          list: c.apps.filter(function (x) { return x.status === "접수"; }).map(function (x, i) { return { n: i + 1, name: maskSur(x.name), at: x.at, me: x.member === who.id }; }) };
      }) };
    },
    member_special_apply: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var c = spDb().filter(function (x) { return x.id === a.p_class && x.published; })[0];
      if (!c) return fail("접수할 특강을 찾을 수 없어요.");
      var on = c.apps.filter(function (x) { return x.status === "접수"; }), old = on.filter(function (x) { return x.member === who.id; })[0];
      if (old) return { ok: true, already: true, at: old.at };
      if (Date.now() < Date.parse(c.opens_at)) return fail("아직 접수 시작 전이에요.");
      if (c.closes_at && Date.now() >= Date.parse(c.closes_at)) return fail("접수가 마감됐어요.");
      if (on.length >= c.capacity) return fail("선착순 " + c.capacity + "명이 모두 찼어요.");
      c.apps.push({ id: ++db.next, member: who.id, name: who.name, teacher: "안유정", at: new Date().toISOString(), status: "접수", cancelled_at: null });
      save();
      return { ok: true, n: on.length + 1 };
    },
    admin_special: function () {
      return { ok: true, items: spDb().slice().reverse().map(function (c) { return Object.assign({}, c, { apps: c.apps.map(function (x) { return Object.assign({ mask: maskSur(x.name) }, x); }) }); }) };
    },
    admin_special_save: function (a) {
      var r = a.p_row, c = spDb().filter(function (x) { return x.id === a.p_id; })[0];
      if (!String(r.title || "").trim()) return fail("특강 이름을 80자 안으로 적어주세요.");
      if (c && +r.capacity < c.apps.filter(function (x) { return x.status === "접수"; }).length) return fail("이미 접수한 인원보다 적게 줄일 수 없어요.");
      if (!c) { c = { id: ++db.next, apps: [], published: true }; spDb().push(c); }
      Object.assign(c, { title: r.title.trim(), day: r.day, time: r.time, capacity: +r.capacity || 20, opens_at: r.opens_at ? new Date(r.opens_at).toISOString() : new Date().toISOString(), closes_at: r.closes_at, body: r.body || null });
      if (r.published != null) c.published = r.published;
      save();
      return { ok: true, id: c.id };
    },
    admin_special_delete: function (a) { db.special = spDb().filter(function (x) { return x.id !== a.p_id; }); save(); return { ok: true }; },
    admin_special_cancel: function (a) {
      spDb().forEach(function (c) { c.apps.forEach(function (x) { if (x.id === a.p_app) { x.status = "취소"; x.cancelled_at = new Date().toISOString(); } }); });
      save();
      return { ok: true };
    },
    member_sheet: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var x = (db.lesson_sheets || []).filter(function (y) { return y.id === a.p_sid && y.member_id === who.id; })[0];
      if (x && (x.staff_only || /컨설팅/.test(x.title || ""))) x = null;
      return x ? { ok: true, id: x.id, title: x.title, sheet: x.sheet } : fail("볼 수 없는 시트예요.");
    },
    member_photos: function (a, uid) {
      var m = db.members.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!m) return { ok: false, error: "로그인해 주세요." };
      return { ok: true, items: (db.lesson_photos || []).filter(function (p) { return p.member_id === m.id && p.note_id; }).map(function (p) {
        return { id: p.id, note: p.note_id, path: p.path, w: p.w, h: p.h };
      }) };
    },
    member_notebook: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var lr = (db.link_requests || []).filter(function (r) { return r.member_id === who.id; })[0];
      return withToken(who, {
        ok: true, id: who.id, name: who.name,
        cctv_required: db.cctv_on !== false, cctv: (db.cctv || {})[who.id] || null, guardian: !!(lr && lr.guardian),
        notes: db.lesson_notes.filter(function (n) { return n.member_id === who.id; })
          .sort(function (x, y) { return x.lesson_date < y.lesson_date ? 1 : x.lesson_date > y.lesson_date ? -1 : y.id - x.id; })
          .slice(0, 30)
          .map(function (n) { return { id: n.id, date: n.lesson_date, teacher: n.teacher, title: n.title || n.src_title || null, did: n.did, practice: n.practice, songs: n.songs, audition: n.audition, recommend: n.recommend, rich: !!n.rich, sheet: n.sheet || null }; }),
        bookings: live().filter(function (b) { return b.member_id === who.id && b.day >= nowKst().today; })
          .sort(function (x, y) { return x.day === y.day ? x.start_min - y.start_min : (x.day < y.day ? -1 : 1); })
          .map(function (b) { return { room: room(b.room_id).name, date: b.day, start: hhmm(b.start_min), end: hhmm(b.end_min) }; }),
        month: (function () {
          var n = nowKst(), mine = live().filter(function (b) { return b.member_id === who.id && b.day.slice(0, 7) === n.today.slice(0, 7) && b.day <= n.today; });
          return { count: mine.length, minutes: mine.reduce(function (s, b) { return s + b.end_min - b.start_min; }, 0) };
        })(),
        notices: db.notices.filter(function (x) { return x.published && (!x.end_date || x.end_date >= nowKst().today); })
          .sort(function (x, y) { return (y.pinned - x.pinned) || (x.created_at < y.created_at ? 1 : -1); })
          .map(function (x) { return { id: x.id, title: x.title, body: x.body, start: x.start_date, end: x.end_date, pinned: x.pinned, at: x.created_at }; }),
        visits: db.audition_news.filter(function (a) { return a.published && a.kind === "내방" && a.event_date && a.event_date >= nowKst().today; })
          .map(function (a) { return { title: a.title, company: a.company, date: a.event_date, deadline: a.deadline }; }),
        repertoire: db.repertoire.filter(function (r) { return r.member_id === who.id; }).map(function (r) {
          return Object.assign({}, r, { minutes: db.practice_logs.filter(function (l) { return l.member_id === who.id && l.song === r.title; })
            .reduce(function (s, l) { return s + (l.minutes || 0); }, 0) });
        }),
        logs: db.practice_logs.filter(function (l) { return l.member_id === who.id; })
          .sort(function (x, y) { return x.day === y.day ? y.id - x.id : (x.day < y.day ? 1 : -1); }),
        recs: db.song_recs.filter(function (r) { return r.member_id === who.id && r.published; })
          .sort(function (x, y) { return x.made_on === y.made_on ? y.id - x.id : (x.made_on < y.made_on ? 1 : -1); })
          .map(function (r) { return { id: r.id, date: r.made_on, summary: r.summary, songs: r.songs, note: r.note }; }),
        request: db.song_requests.filter(function (q) { return q.member_id === who.id && q.status === "접수"; })
          .map(function (q) { return { at: q.created_at, likes: q.likes, goal: q.goal, memo: q.memo, files: q.files || [] }; })[0] || null,
        reports: db.eval_reports.filter(function (r) { return r.member_id === who.id; })
          .sort(function (x, y) { return x.month < y.month ? 1 : -1; })
          .map(function (r) {
            return { month: r.month.slice(0, 7), pages: r.pages, song: r.song, teacher: r.teacher, basic: r.basic, technique: r.technique,
              acting: r.acting, styling: r.styling, total: r.total, stage: r.stage };
          }),
        evals: db.monthly_evals.filter(function (e) { return e.member_id === who.id; })
          .sort(function (x, y) { return x.month < y.month ? 1 : -1; })
          .slice(0, 12)
          .map(function (e) {
            return { month: e.month.slice(0, 7), teacher: e.teacher, comment: e.comment, goal: e.goal,
              scores: { pitch: e.pitch, rhythm: e.rhythm, breath: e.breath, expression: e.expression, stage: e.stage } };
          })
      });
    },
    member_logout: function (a) {
      var id = String(a.p_id || "").trim().toUpperCase();
      db.tokens = db.tokens.filter(function (x) { return !(x.key === a.p_token && x.member_id === id); });
      save();
      return { ok: true };
    },
    member_change_pin: function (a) {
      var who = checkMember(a.p_id, a.p_pin), pin = String(a.p_new || "");
      if (!who.ok) return who;
      if (!/^\d{4}$/.test(pin)) return fail("새 비밀번호는 숫자 4자리로 정해주세요.");
      if (pin === "0000") return fail("0000은 쓸 수 없어요. 다른 4자리로 정해주세요.");
      if (/^(.)\1{3}$/.test(pin) || pin === "1234" || pin === "4321") return fail("너무 쉬운 번호예요. 다른 4자리로 정해주세요.");
      var m = db.members.filter(function (x) { return x.id === who.id; })[0];
      m.pin = pin;
      m.must_change_pin = false;
      db.tokens = db.tokens.filter(function (x) { return x.member_id !== m.id; });
      var key = newKey();
      db.tokens.push({ key: key, member_id: m.id });
      save();
      return { ok: true, id: m.id, name: m.name, token: key };
    },
    kakao_status: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      var m = db.members.filter(function (x) { return x.kakao_user === uid; })[0];
      if (m) return { ok: true, linked: true, name: m.name, active: m.status === "재원" || m.status === "외부" };
      var r = db.link_requests.filter(function (x) { return x.user_id === uid; })[0];
      return { ok: true, linked: false, request: r ? { status: r.status, name: r.name, teacher: r.teacher } : null };
    },
    kakao_link_request: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      if (db.members.some(function (x) { return x.kakao_user === uid; })) return fail("이미 연결된 계정이에요.");
      var name = String(a.p_name || "").trim();
      if (!name || name.length > 30) return fail("이름을 정확히 적어주세요.");
      var r = db.link_requests.filter(function (x) { return x.user_id === uid; })[0];
      if (!r) { r = { id: ++db.next, user_id: uid, kakao_name: "체험 카카오" }; db.link_requests.push(r); }
      Object.assign(r, { name: name, teacher: String(a.p_teacher || "").trim() || null, guardian: !!a.p_guardian, status: "대기", member_id: null, created_at: new Date().toISOString(), decided_at: null });
      save();
      return { ok: true };
    },
    admin_kakao_decide: function (a) {
      var r = db.link_requests.filter(function (x) { return x.id === a.p_request; })[0];
      if (!r) return fail("요청을 찾을 수 없어요.");
      r.decided_at = new Date().toISOString();
      if (!a.p_approve) { r.status = "거절"; r.member_id = null; save(); return { ok: true, status: "거절" }; }
      var mid = String(a.p_member || "").trim().toUpperCase();
      var m = db.members.filter(function (x) { return x.id === mid; })[0];
      if (!m) return fail("수강 ID를 골라주세요.");
      var other = db.members.filter(function (x) { return x.kakao_user === r.user_id && x.id !== mid; })[0];
      if (other) return fail("이 카카오 계정은 이미 " + other.id + "에 연결돼 있어요.");
      m.kakao_user = r.user_id;
      r.status = "승인";
      r.member_id = mid;
      save();
      return { ok: true, status: "승인", member: mid };
    },
    admin_kakao_unlink: function (a) {
      var m = db.members.filter(function (x) { return x.id === String(a.p_member || "").toUpperCase(); })[0];
      if (m && m.kakao_user) {
        db.link_requests.forEach(function (r) { if (r.user_id === m.kakao_user) r.status = "거절"; });
        m.kakao_user = null;
        save();
      }
      return { ok: true };
    },
    member_repertoire_save: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var title = String(a.p_title || "").trim();
      if (!title) return fail("곡 제목을 적어주세요.");
      var row = a.p_song ? db.repertoire.filter(function (r) { return r.id === a.p_song && r.member_id === who.id; })[0] : null;
      if (a.p_song && !row) return fail("곡을 찾을 수 없어요.");
      if (!row) { row = { id: ++db.next, member_id: who.id, created_at: new Date().toISOString() }; db.repertoire.push(row); }
      Object.assign(row, { title: title, artist: a.p_artist || null, purpose: a.p_purpose || null, status: a.p_status || "준비 중", memo: a.p_memo || null, updated_at: new Date().toISOString() });
      save();
      return { ok: true, id: row.id };
    },
    member_repertoire_delete: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.repertoire = db.repertoire.filter(function (r) { return !(r.id === a.p_song && r.member_id === who.id); });
      save();
      return { ok: true };
    },
    member_log_save: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var n = nowKst(), ago = diffDays(a.p_day, n.today);
      if (isNaN(ago) || ago < 0 || ago > 60) return fail("오늘부터 60일 전까지의 날짜로 써주세요.");
      if (!a.p_did && a.p_minutes == null) return fail("연습한 내용이나 시간을 적어주세요.");
      var row = { id: ++db.next, member_id: who.id, day: a.p_day, minutes: a.p_minutes, song: a.p_song || null, did: a.p_did || null, created_at: new Date().toISOString() };
      db.practice_logs.push(row);
      save();
      return { ok: true, id: row.id };
    },
    member_log_delete: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.practice_logs = db.practice_logs.filter(function (l) { return !(l.id === a.p_log && l.member_id === who.id); });
      save();
      return { ok: true };
    },
    member_reviews: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var me = db.members.filter(function (x) { return x.id === who.id; })[0] || {};
      // 2026-12-08: 학생은 예전에 직접 쓴 후기만 봄 (선생님이 쓴 것은 안 보임), 새로 쓰기는 막힘
      return { ok: true, write: false, name: me.name, teacher: ((me.memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null,
        items: (db.audition_reviews || []).filter(function (r) { return r.member_id === who.id && !r.written_by; }).sort(rvSort).map(rvJson) };
    },
    member_review_save: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return fail("오디션 후기는 이제 담당 선생님이 작성해요. 오디션을 보고 오면 선생님께 이야기해 주세요.");
    },
    member_review_delete: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.audition_reviews = (db.audition_reviews || []).filter(function (r) { return !(r.id === a.p_review && r.member_id === who.id && !r.written_by); });
      save();
      return { ok: true };
    },
    // 퇴원 · 휴원 학생 (체험, 원장님 2026-11-27): 가짜 학생 · 가짜 이유
    teacher_dropouts: function (a, uid) {
      var t = uid ? myTeacher(uid) : null;
      if (uid && !t) return fail("선생님으로 연결된 계정만 볼 수 있어요.");
      var dir = !uid || t.name === "원장님";
      var sheets = {
        501: { summary: ["현재 수업 중 12명   ·   휴원 중 1명   ·   퇴원 누적 3명 (2026년 8월 시스템 시작 이후)", "⚠ 퇴원 이유를 아직 안 적은 학생: 정하람"],
          months: [["2026년 11월", "2", "1", "0", ""], ["2026년 10월", "1", "0", "2", "정하람, 윤바다"], ["2026년 9월", "3", "0", "1", "한겨울"], ["2026년 8월", "-", "0", "0", ""], ["누적", "6", "1", "3", ""]],
          monthsNote: "※ 퇴원·휴원한 달은 그 학생의 '마지막 수업일' 기준입니다.",
          people: [{ id: "S951", name: "서봄", status: "휴원", kind: "입시", period: "2026-08-06 ~ 2026-11-19 (21회)", reason: "" },
            { id: "S952", name: "정하람", status: "종료", kind: "오디션", period: "2026-08-06 ~ 2026-10-20 (18회)", reason: "" },
            { id: "S953", name: "윤바다", status: "종료", kind: "오디션", period: "2026-08-11 ~ 2026-10-13 (10회)", reason: "학교 방과후 시간이 겹침 / 시간 조율 후 다시 등록 예정" },
            { id: "S954", name: "한겨울", status: "종료", kind: "심화", period: "2026-08-07 ~ 2026-09-03 (4회)", reason: "기말 시험 준비로 잠시 쉬기로 함 (부모님 연락)" }],
          records: [{ name: "윤바다", klass: "오디션반", age: "12년생", period: "2개월 / 2026-08-11 ~ 2026-10-13", reason: "학교 방과후 시간이 겹침 / 시간 조율 후 다시 등록 예정" },
            { name: "한겨울", klass: "심화반", age: "11년생", period: "1개월 / 2026-08-07 ~ 2026-09-03", reason: "기말 시험 준비로 잠시 쉬기로 함 (부모님 연락)" },
            { name: "오솔", klass: "오디션반", age: "12년생", period: "4개월 / 2026-02-26 ~ 2026-06-09", reason: "다른 활동에 집중해 보기로 함" }] },
        505: { summary: ["현재 수업 중 9명   ·   휴원 중 0명   ·   퇴원 누적 1명 (2026년 8월 시스템 시작 이후)", "✅ 종료된 학생의 퇴원 이유가 모두 적혀 있습니다"],
          months: [["2026년 11월", "1", "0", "1", "강들"], ["누적", "1", "0", "1", ""]], monthsNote: "",
          people: [{ id: "S955", name: "강들", status: "종료", kind: "오디션", period: "2026-09-02 ~ 2026-11-05 (9회)", reason: "이사로 거리가 멀어짐" }],
          records: [{ name: "강들", klass: "오디션반", age: "13년생", period: "2개월 / 2026-09-02 ~ 2026-11-05", reason: "이사로 거리가 멀어짐" }] }
      };
      var names = { 501: "안유정", 505: "이수빈" };
      var target = dir ? (a.p_teacher || 501) : t.id;
      return { ok: true, director: dir, teacher: target, teacher_name: names[target] || (t && t.name),
        teachers: dir ? [{ id: 501, name: "안유정", people: 4 }, { id: 505, name: "이수빈", people: 1 }] : [],
        synced: new Date().toISOString(), data: sheets[target] || null };
    },
    // 원장 컨설팅 (체험): 가짜 학생 두 명
    teacher_consults: function (a, uid) {
      if (uid && !myTeacher(uid)) return fail("선생님으로 연결된 계정만 볼 수 있어요.");
      return { ok: true, synced: new Date().toISOString(), director: !uid || (myTeacher(uid) || {}).name === "원장님", items: [
        { gid: "1", name: "김시우", klass: "평일A반", section: "평일", teacher: "안유정", mine: true, count: 2, last: "11/4 화요일 19시" },
        { gid: "2", name: "박하늘", klass: "주말B반", section: "주말", teacher: "이수빈", mine: false, count: 1, last: "10/26 일요일 14시" },
        { gid: "3", name: "최가을", klass: "평일B반", section: "퇴원", teacher: "이수빈", mine: false, count: 1, last: "8/12 수요일 18시" },
        { gid: "m:S904", name: "한서윤", klass: "일반 학생", section: "일반", teacher: "안유정", mine: true, sheetless: true, count: 1, last: "2026-11-20" }].filter(function (x) {
          var dir = !uid || (myTeacher(uid) || {}).name === "원장님"; // 퇴원 탭은 원장님 · 관리자만
          return dir || (x.mine && x.section !== "퇴원");
        }) };
    },
    teacher_consult: function (a, uid) {
      if (uid && !myTeacher(uid)) return fail("선생님으로 연결된 계정만 볼 수 있어요.");
      var head = ["시간", "이름(출생년도) / 선생님", "나이/키/체중/고민", "수강기간 및 합격여부", "비고"];
      if (a.p_gid === "3") {
        if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("컨설팅 기록을 찾을 수 없어요.");
        return { ok: true, gid: "3", name: "최가을", klass: "평일B반", member: null, head: head, rows: [
          ["8/12 수요일 18시", "최가을 (11) / 수빈쌤", "11년생 / 중3\n160 / 45", "26.02 부터 수강\n약 6개월", "선곡 체크 · 발성 기본기\n\n수빈쌤 전달: 호흡 연습 위주"]] };
      }
      if (a.p_gid === "m:S904") return { ok: true, gid: "m:S904", name: "한서윤", klass: "일반 학생", member: "S904", head: [], rows: [], sheetless: true };
      if (a.p_gid === "2") return { ok: true, gid: "2", name: "박하늘", klass: "주말B반", member: "S900", head: head, rows: [
        ["10/26 일요일 14시", "박하늘 (10) / 수빈쌤", "10년생 / 고1\n고음에서 목이 조임", "26.03 부터 수강\n약 7개월\n\n합격이력없음", "현재 노래체크\n- 고음 전 호흡 미리 준비\n\n다음 시간: 메인곡 액팅까지 같이 체크"]] };
      return { ok: true, gid: "1", name: "김시우", klass: "평일A반", member: "S001", head: head, rows: [
        ["11/4 화요일 19시", "김시우 (09) / 유정쌤", "09년생 / 고2\n무대 긴장", "26.01 부터 수강\n약 10개월\n\n1차 합격 1회", "현재 노래체크\n- 박자는 좋아짐, 끝음 처리 더 깔끔하게\n\n스타일링: 다음 시간에 메이크업 같이 보기\n\n유정쌤 전달: 2주 동안 기본기 위주"],
        ["10/14 화요일 19시", "김시우 (09) / 유정쌤", "09년생 / 고2", "26.01 부터 수강\n약 9개월", "방향성 체크 · 선곡 상담\n메인곡 · 서브곡 정하기"],
        ["", "", "(시트 아래쪽에 붙여 둔 가사 한 줄)", "", ""]] };
    },
    teacher_review_photo_add: function (a, uid) {
      var t = myTeacher(uid), r = (db.audition_reviews || []).filter(function (x) { return x.id === a.p_review; })[0];
      if (!t) return fail("선생님으로 연결된 계정만 올릴 수 있어요.");
      if (!r || r.written_by !== t.id) return fail("내가 쓴 후기에만 사진을 붙일 수 있어요.");
      db.review_photos = db.review_photos || [];
      if (rvPhotos(r.id).length >= 10) return fail("후기 하나에 사진은 10장까지예요.");
      var id = db.review_photos.reduce(function (m, x) { return Math.max(m, x.id); }, 500) + 1;
      db.review_photos.push({ id: id, review_id: r.id, path: a.p_path, w: a.p_w, h: a.p_h });
      save();
      return { ok: true, id: id };
    },
    teacher_review_photo_delete: function (a) {
      db.review_photos = (db.review_photos || []).filter(function (x) { return x.id !== a.p_id; }); save();
      return { ok: true };
    },
    teacher_reviews: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님으로 연결된 계정만 볼 수 있어요.");
      var boss = t.name === "원장님", mon = nowKst().today.slice(0, 7);
      function tOf(m) { return ((m.memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null; }
      return { ok: true, me: t.name,
        month_count: (db.audition_reviews || []).filter(function (r) { return r.written_by === t.id && String(r.created_at).slice(0, 7) === mon; }).length,
        students: db.members.filter(function (m) { return ["재원", "휴원", "외부"].indexOf(m.status) >= 0 && (boss || teaches(t, m.id)); })
          .map(function (m) { return { id: m.id, name: m.name, teacher: tOf(m) }; }),
        items: (db.audition_reviews || []).slice().sort(rvSort).map(function (r) {
          var m = db.members.filter(function (x) { return x.id === r.member_id; })[0] || {};
          var o = rvJson(r); o.name = m.name; o.teacher = tOf(m); o.mine = teaches(t, r.member_id); o.own = r.written_by === t.id;
          o.member = boss || o.mine || o.own ? r.member_id : null; o.photos = rvPhotos(r.id); return o;
        }) };
    },
    // 선생님이 후기 쓰기 · 고치기 · 지우기 (원장님 2026-12-08, 서버와 같은 규칙)
    teacher_review_save: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님으로 연결된 계정만 쓸 수 있어요.");
      var d = a.p_data || {}, n = nowKst(), ago = diffDays(d.date, n.today), row = null, m = null;
      db.audition_reviews = db.audition_reviews || [];
      if (a.p_review) {
        row = db.audition_reviews.filter(function (r) { return r.id === a.p_review && r.written_by === t.id; })[0];
        if (!row) return fail("내가 쓴 후기만 고칠 수 있어요.");
      } else {
        m = db.members.filter(function (x) { return x.id === a.p_member && ["재원", "휴원", "외부"].indexOf(x.status) >= 0; })[0];
        if (!m) return fail("학생을 골라주세요.");
        if (!(t.name === "원장님" || teaches(t, m.id))) return fail("내 담당 학생의 후기만 쓸 수 있어요.");
      }
      if (["내방", "본사", "공개", "외부"].indexOf(d.kind) < 0) return fail("어떤 오디션이었는지 골라주세요.");
      if (["남", "여"].indexOf(d.gender) < 0) return fail("성별을 골라주세요.");
      if (!String(d.company || "").trim()) return fail("기획사(오디션) 이름을 적어주세요.");
      if (isNaN(ago) || ago < 0 || ago > 730) return fail("오디션 본 날짜는 오늘부터 2년 전까지로 골라주세요.");
      if (!["songVocal", "songDance", "songVocal2", "songDance2", "asked", "tip", "process", "note"].some(function (k) { return String(d[k] || "").trim(); })) return fail("준비한 곡이나 후기를 하나 이상 적어주세요.");
      if (!row) {
        var same = String(d.company).replace(/\s/g, "").toLowerCase();
        if (db.audition_reviews.some(function (r) { return r.member_id === m.id && r.audition_date === d.date && r.written_by && String(r.company).replace(/\s/g, "").toLowerCase() === same; }))
          return fail("이 학생의 같은 날 · 같은 곳 후기가 이미 있어요. 아래 목록에서 확인해 주세요.");
        row = { id: ++db.next, member_id: m.id, written_by: t.id, created_at: new Date().toISOString() };
        db.audition_reviews.push(row);
      }
      Object.assign(row, { audition_date: d.date, company: String(d.company).trim(), kind: d.kind, gender: d.gender, birth: d.birth || null, height: d.height || null, weight: d.weight || null,
        song_vocal: d.songVocal || null, song_dance: d.songDance || null, song_vocal2: d.songVocal2 || null, song_dance2: d.songDance2 || null,
        asked: d.asked || null, tip: d.tip || null, process: d.process || null, note: d.note || null, updated_at: new Date().toISOString() });
      save();
      return { ok: true, id: row.id, "new": !a.p_review };
    },
    teacher_review_delete: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님으로 연결된 계정만 쓸 수 있어요.");
      var before = (db.audition_reviews || []).length;
      db.audition_reviews = (db.audition_reviews || []).filter(function (r) { return !(r.id === a.p_review && r.written_by === t.id); });
      if (db.audition_reviews.length === before) return fail("내가 쓴 후기만 지울 수 있어요.");
      save();
      return { ok: true };
    },
    // 연결 요청을 못 끝낸 카카오 계정 (체험 모드 예시 2개)
    admin_kakao_stuck: function () {
      if (!db.stuck) db.stuck = [
        { user: "kakao-stuck-1", kakao_name: "다온🎵", kind: "noname", at: new Date(Date.now() - 2 * 86400000).toISOString() },
        { user: "kakao-stuck-2", kakao_name: "지우", kind: "email", at: new Date(Date.now() - 86400000).toISOString() }
      ];
      return { ok: true, items: db.stuck };
    },
    admin_kakao_confirm: function (a) {
      (db.stuck || []).forEach(function (x) { if (x.user === a.p_user) x.kind = "noname"; });
      return { ok: true };
    },
    admin_kakao_attach: function (a) {
      var m = db.members.filter(function (x) { return x.id === a.p_member; })[0];
      if (!m) return fail("수강 ID를 골라주세요.");
      if (m.kakao_user) return fail("이미 다른 카카오 계정과 연결된 학생이에요 (" + m.name + " · " + m.id + ").");
      m.kakao_user = a.p_user;
      db.stuck = (db.stuck || []).filter(function (x) { return x.user !== a.p_user; });
      return { ok: true, member: m.id, name: m.name };
    },
    admin_kakao_ignore: function (a) {
      db.stuck = (db.stuck || []).filter(function (x) { return x.user !== a.p_user; });
      return { ok: true };
    },
    // 관리자 작업 기록 (체험 모드는 예시 몇 줄)
    // 카톡 자동발송 (체험): 솔라피 연결 없이 일정만 넣어 보기
    admin_solapi_status: function () {
      return { ok: true, connected: true, key_tail: "…DEMO", sender: null, pf_id: true, templates: { "컨설팅": "KA01TP_DEMO", "특강": "KA01TP_DEMO", "첫 레슨": "KA01TP_DEMO", "보강": "KA01TP_DEMO" }, texts: db.kk_texts || {}, send_hour: 18, enabled: false, contacts: 1, last_run_at: null, last_note: null };
    },
    admin_solapi_texts: function (a) {
      var t = {};
      Object.keys(a.p_texts || {}).forEach(function (k) { var v = String(a.p_texts[k] || "").trim(); if (v.length > 1000) t.__bad = k; else if (v) t[k] = v; });
      if (t.__bad) return fail("\"" + t.__bad + "\" 문구가 1000자를 넘어요 (알림톡은 1000자까지).");
      db.kk_texts = t;
      save();
      return { ok: true, texts: t };
    },
    admin_solapi_set: function () { return fail("체험 모드에서는 솔라피에 연결하지 않아요."); },
    admin_solapi_options: function () { return fail("체험 모드에서는 저장하지 않아요."); },
    admin_solapi_off: function () { return { ok: true }; },
    admin_member_contacts: function () { db.contacts = db.contacts || { S001: "01012345678", S002: "01023456789" }; return { ok: true, items: Object.assign({}, db.contacts) }; },
    admin_member_contact_set: function (a) {
      db.contacts = db.contacts || { S001: "01012345678", S002: "01023456789" };
      var d = String(a.p_phone || "").replace(/\D/g, "");
      if (!d) { delete db.contacts[a.p_member]; return { ok: true, phone: null }; }
      if (d.indexOf("82") === 0) d = "0" + d.slice(2);
      if (!/^01[016789]\d{7,8}$/.test(d)) return fail("휴대폰 번호를 확인해주세요. (예: 010-1234-5678)");
      db.contacts[a.p_member] = d;
      return { ok: true, phone: d };
    },
    admin_member_phones: function (a) { var o = {}; (a.p_ids || []).forEach(function (id) { if (id === "S001") o[id] = "010-****-5678"; }); return { ok: true, items: o }; },
    admin_reminders: function () {
      var wd = ["일", "월", "화", "수", "목", "금", "토"];
      return { ok: true, items: (db.reminders || []).slice().sort(function (x, y) { return x.at < y.at ? -1 : 1; }).map(function (r) {
        var k = new Date(new Date(r.at).getTime() + 9 * 3600000), h = k.getUTCHours(), m = k.getUTCMinutes();
        return Object.assign({}, r, { when: (k.getUTCMonth() + 1) + "월 " + k.getUTCDate() + "일(" + wd[k.getUTCDay()] + ") " + (h < 12 ? "오전 " : "오후 ") + (h % 12 || 12) + (m ? ":" + String(m).padStart(2, "0") : "시"),
          phone: r.phone ? r.phone.slice(0, 3) + "-****-" + r.phone.slice(-4) : r.member === "S001" ? "010-****-5678" : null });
      }) };
    },
    admin_reminder_save: function (a) {
      db.reminders = db.reminders || [];
      var ids = [];
      var add = function (member, name, phone, t) { ids.push(db.next + 1); db.reminders.push({ id: ++db.next, kind: a.p_kind, member: member, name: name, phone: phone, at: a.p_at, place: a.p_place || null, memo: a.p_memo || null,
        teacher: a.p_teacher || t || null, track: a.p_track || null, topic: a.p_topic || null, status: "예정" }); };
      if (a.p_members && a.p_members.length) a.p_members.forEach(function (id) { var m = db.members.filter(function (x) { return x.id === id; })[0], t = m && /담당\s*([^\s·,]+)/.exec(m.memo || ""); if (m) add(m.id, m.name, null, t && (t[1] === "원장님" ? "이송희" : t[1])); });
      else if (a.p_consult) { var c = (db.consults || []).filter(function (x) { return x.id === a.p_consult; })[0]; add(null, c ? c.name : "상담 신청자", "01000000000"); }
      else { if (!a.p_name) return fail("학생을 고르거나, 이름과 번호를 적어주세요."); add(null, a.p_name, String(a.p_phone || "").replace(/\D/g, "") || null); }
      save();
      return { ok: true, count: ids.length, ids: ids };
    },
    admin_reminder_cancel: function (a) {
      db.reminders = (db.reminders || []).filter(function (r) { return !(a.p_delete && r.id === a.p_id); });
      db.reminders.forEach(function (r) { if (r.id === a.p_id && !a.p_delete) r.status = "취소"; });
      save();
      return { ok: true };
    },
    admin_reminder_send: function () { return fail("체험 모드라 실제 카톡은 보내지 않아요."); },
    // 보컬오락실 이벤트 (체험): 늘 진행 중, 가짜 친구 점수
    member_game_board: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var ev = demoGameEvent(), board = {};
      ev.games.forEach(function (g) {
        var rows = demoGameRows(g), mine = rows.filter(function (r) { return r.id === who.id; })[0];
        board[g] = { top: rows[0] ? { name: maskName(rows[0].name), score: rows[0].score } : null,
          tops: rows.slice(0, 5).map(function (r, i) { return { rank: i + 1, name: maskName(r.name), score: r.score }; }),
          mine: mine ? mine.score : null, rank: mine ? rows.indexOf(mine) + 1 : null, players: rows.length };
      });
      return { ok: true, event: ev, board: board };
    },
    member_game_score: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.game_scores = db.game_scores || [];
      var row = db.game_scores.filter(function (r) { return r.member_id === who.id && r.game === a.p_game; })[0], best = false;
      if (!row) { row = { member_id: who.id, game: a.p_game, score: a.p_score, at: new Date().toISOString(), plays: 0 }; db.game_scores.push(row); best = true; }
      else if (a.p_score > row.score) { row.score = a.p_score; row.at = new Date().toISOString(); best = true; }
      row.plays++;
      save();
      return { ok: true, event: true, best: best };
    },
    admin_game_board: function () {
      var ev = demoGameEvent(), board = {}, ids = {};
      ev.games.forEach(function (g) {
        board[g] = demoGameRows(g).slice(0, 10).map(function (r) {
          ids[r.id] = 1;
          var m = db.members.filter(function (x) { return x.id === r.id; })[0];
          return { id: r.id, name: r.name, teacher: m && /담당\s*(\S+)/.test(m.memo || "") ? (m.memo.match(/담당\s*(\S+)/) || [])[1] : null, score: r.score, at: r.at, plays: r.plays };
        });
      });
      ev.players = Object.keys(ids).length;
      return { ok: true, event: ev, board: board };
    },
    admin_log: function () {
      var ago = function (m) { return new Date(Date.now() - m * 60000).toISOString(); };
      var items = [
        { id: 5, at: ago(4), first: ago(4), actor: "admin@example.com", tbl: "link_requests", action: "update", label: "정다온", labels: ["정다온"], changes: { status: ["대기", "승인"], member_id: ["(없음)", "S004"] }, n: 1 },
        { id: 4, at: ago(4), first: ago(4), actor: "admin@example.com", tbl: "members", action: "update", label: "정다온 (S004)", labels: ["정다온 (S004)"], changes: { kakao_user: ["없음", "연결"] }, n: 1 },
        { id: 3, at: ago(35), first: ago(37), actor: "admin@example.com", tbl: "messages", action: "insert", label: "김시우", labels: ["김시우", "이하늘", "정다온"], changes: {}, n: 3 },
        { id: 2, at: ago(90), first: ago(90), actor: "staff@example.com", tbl: "notices", action: "update", label: "11월 월말평가 안내", labels: ["11월 월말평가 안내"], changes: { title: ["11월 월말평가", "11월 월말평가 안내"], body: true }, n: 1 },
        { id: 1, at: ago(300), first: ago(300), actor: "staff@example.com", tbl: "audition_news", action: "delete", label: "블리츠웨이뮤직 · 2026-10-30", labels: ["블리츠웨이뮤직 · 2026-10-30"], changes: {}, n: 1 }
      ];
      return { ok: true, items: items, actors: ["admin@example.com", "staff@example.com"] };
    },
    // 원장님 컨설팅 신청 (체험): 김시우(S001)가 심화반, 시간은 오늘부터 며칠 뒤
    member_feedback: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      fbSeed();
      var isMem = db.fb.members.indexOf(who.id) >= 0, all = db.fb.slots.some(function (x) { return x.open && x.everyone && new Date(x.at).getTime() > Date.now(); });
      if (!isMem && !all) return { ok: true, eligible: false };
      return { ok: true, eligible: true, member: isMem, open_all: all, track: "평일", slot: "A", slots: db.fb.slots.filter(function (x) {
        return x.open && new Date(x.at).getTime() > Date.now() - 3 * 3600000 && (isMem || x.everyone || db.fb.bookings.some(function (y) { return y.slot === x.id && y.member === who.id; }));
      }).map(function (x) {
        var b = db.fb.bookings.filter(function (y) { return y.slot === x.id; })[0], mine = b && b.member === who.id;
        return { id: x.id, at: x.at, when: fbWhen(x.at), kinds: x.kinds, taken: !!b, mine: !!mine, booking: mine ? b.id : null, kind: mine ? b.kind : null, note: mine ? b.note : null, everyone: !!x.everyone,
          cancel: false, until: x.until, closed: new Date(x.until).getTime() <= Date.now() };
      }) };
    },
    member_feedback_book: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      fbSeed();
      var x = db.fb.slots.filter(function (y) { return y.id === a.p_slot; })[0];
      if (!x) return fail("신청할 수 없는 시간이에요.");
      if (db.fb.members.indexOf(who.id) < 0 && !x.everyone) return fail("심화반 학생만 신청할 수 있는 시간이에요.");
      if (new Date(x.until).getTime() <= Date.now()) return fail("예약 기간이 끝났어요. 학원(실장님)에 연락해주세요.");
      if (a.p_kind === "댄스" && x.kinds !== "보컬·댄스") return fail("이 시간은 보컬 컨설팅만 할 수 있어요.");
      if (db.fb.bookings.some(function (y) { return y.member === who.id; })) return fail("이미 신청한 시간이 있어요. 바꾸려면 학원(실장님)에 연락해주세요.");
      if (db.fb.bookings.some(function (y) { return y.slot === x.id; })) return fail("방금 다른 학생이 신청했어요. 다른 시간을 골라주세요.");
      db.fb.bookings.push({ id: ++db.next, slot: x.id, member: who.id, kind: a.p_kind || "보컬", note: a.p_note || null });
      save();
      return { ok: true };
    },
    // 원장님 2026-11-17: 컨설팅 취소 · 변경은 실장님만
    member_feedback_cancel: function () { return fail("컨설팅 취소 · 변경은 학원(실장님)에 연락해주세요."); },
    admin_feedback: function () {
      fbSeed();
      var nm = function (id) { return (db.members.filter(function (m) { return m.id === id; })[0] || { name: "박하늘" }).name; };
      return { ok: true, slots: db.fb.slots.map(function (x) {
        var b = db.fb.bookings.filter(function (y) { return y.slot === x.id; })[0];
        return { id: x.id, at: x.at, when: fbWhen(x.at), kinds: x.kinds, open: x.open, until: x.until, booking: b ? b.id : null, member: b ? b.member : null, name: b ? nm(b.member) : null, teacher: b ? "원장님" : null, kind: b ? b.kind : null, note: b ? b.note : null };
      }), members: db.fb.members.map(function (id) { return { member: id, name: nm(id), track: "평일", slot: "A", teacher: "원장님", status: "재원", kakao: true }; }) };
    },
    // 원장님 컨설팅 신청 현황 (체험): 명단 + 가짜 학생 몇 명, 신청은 db.fb.bookings
    director_feedback: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 볼 수 있어요.");
      fbSeed();
      var nm = function (id) { return (db.members.filter(function (m) { return m.id === id; })[0] || {}).name; };
      var roster = db.fb.members.map(function (id) { return { member: id, name: nm(id) || id, track: "평일", slot: "A", teacher: "안유정", status: "재원", kakao: true }; })
        .concat([{ member: "S900", name: "박하늘", track: "평일", slot: "A", teacher: "이수빈", status: "재원", kakao: true },
          { member: "S901", name: "이하늘", track: "평일", slot: "B", teacher: "이수빈", status: "재원", kakao: true },
          { member: "S902", name: "정다온", track: "주말", slot: "A", teacher: "최홍주", status: "재원", kakao: false },
          { member: "S903", name: "최유나", track: "주말", slot: "B", teacher: "안유정", status: "재원", kakao: true }]);
      roster.forEach(function (m) {
        m.bookings = db.fb.bookings.filter(function (y) { return y.member === m.member; }).map(function (y) {
          var sl = db.fb.slots.filter(function (x) { return x.id === y.slot; })[0];
          var cn = (db.cnotes || []).filter(function (n) { return n.booking === y.id; })[0];
          return { id: y.id, at: sl.at, when: fbWhen(sl.at), kind: y.kind, note: y.note, past: new Date(sl.at).getTime() < Date.now(), result: cn ? cn.id : null };
        });
      });
      var inRoster = roster.map(function (m) { return m.member; });
      var others = db.fb.bookings.filter(function (y) { return inRoster.indexOf(y.member) < 0; }).map(function (y) {
        var sl = db.fb.slots.filter(function (x) { return x.id === y.slot; })[0];
        var cn = (db.cnotes || []).filter(function (n) { return n.booking === y.id; })[0];
        return { member: y.member, name: nm(y.member) || (y.member === "S904" ? "한서윤" : y.member), when: fbWhen(sl.at), kind: y.kind, id: y.id, at: sl.at, note: y.note,
          past: new Date(sl.at).getTime() < Date.now(), result: cn ? cn.id : null, teacher: "안유정", status: "재원" };
      });
      return { ok: true, month: "2026-11", months: ["2026-11"], slots: db.fb.slots.length, until: "2026-11-15T23:59:59+09:00", members: roster, others: others };
    },
    // 원장님 컨설팅 결과 쓰기 (체험): 이 브라우저에만 저장
    consult_notes_of: function (a, uid) {
      var dir = !uid || (myTeacher(uid) || {}).name === "원장님";
      if (uid && !myTeacher(uid)) return fail("이 학생의 컨설팅 결과를 볼 수 없어요.");
      fbSeed();
      var pres = { S001: { who: "김시우 (09) / 유정쌤", body: "09년생 / 고2\n무대 긴장", term: "26.01 부터 수강\n약 10개월\n\n1차 합격 1회" },
        S900: { who: "박하늘 (10) / 수빈쌤", body: "10년생 / 고1\n고음에서 목이 조임", term: "26.03 부터 수강\n약 7개월\n\n합격이력없음" } };
      var mm = (db.members || []).filter(function (x) { return x.id === a.p_member; })[0];
      var gid = a.p_gid || { S001: "1", S900: "2" }[a.p_member], sh = gid && (dir || gid === "1") ? fns.teacher_consult({ p_gid: gid }) : null, recs = [], memo = [];
      if (sh && sh.ok && !sh.sheetless) {
        sh.rows.forEach(function (row, k) {
          if (!row[0]) { memo.push(row); return; }
          recs.push({ gid: gid, key: "k" + k, memo: false, time: row[0], row: row, head: sh.head, section: gid === "3" ? "퇴원" : "평일" });
        });
        if (memo.length) recs.push({ gid: gid, key: "memo", memo: true, time: "", row: memo, head: sh.head, section: "평일" });
        recs = recs.filter(function (e) {
          var n = (db.cnotes || []).filter(function (x) { return x.gid === e.gid && x.key === e.key; })[0];
          e.note = n && !n.gone ? { id: n.id, day: n.day, sheet: n.sheet, title: n.title || null, updated: n.updated, moved: dir ? movedOf("note", n.id) : null } : null;
          return !(n && n.gone);
        });
      }
      return { ok: true, write: dir, name: mm ? mm.name : sh ? sh.name : null, teacher: mm && /담당\s*(\S+)/.test(mm.memo || "") ? RegExp.$1 : null, pre: dir ? pres[a.p_member] || null : null,
        recs: recs,
        items: (db.cnotes || []).filter(function (n) { return n.member === a.p_member && !n.gid; }).map(function (n) {
        var b = db.fb.bookings.filter(function (y) { return y.id === n.booking; })[0], sl = b && db.fb.slots.filter(function (x) { return x.id === b.slot; })[0];
        return { id: n.id, day: n.day, sheet: n.sheet, title: n.title || null, booking: n.booking, when: sl ? fbWhen(sl.at) : null, kind: b ? b.kind : null, updated: n.updated, moved: dir ? movedOf("note", n.id) : null };
      }).sort(function (x, y) { return x.day < y.day ? 1 : x.day > y.day ? -1 : y.id - x.id; }) };
    },
    consult_note_title: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 쓸 수 있어요.");
      var n = (db.cnotes || []).filter(function (x) { return x.id === a.p_id; })[0];
      if (!n) return fail("그 기록을 찾을 수 없어요.");
      n.title = String(a.p_title || "").trim() || null;
      save();
      return { ok: true, title: n.title };
    },
    consult_note_save: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 쓸 수 있어요.");
      db.cnotes = db.cnotes || [];
      var n = a.p_id ? db.cnotes.filter(function (x) { return x.id === a.p_id; })[0] : a.p_gid ? db.cnotes.filter(function (x) { return x.gid === a.p_gid && x.key === a.p_key; })[0] : a.p_booking ? db.cnotes.filter(function (x) { return x.booking === a.p_booking; })[0] : null;
      if (!n) { n = { id: ++db.next, member: a.p_member, booking: a.p_booking || null }; if (a.p_gid) { n.gid = a.p_gid; n.key = a.p_key; } db.cnotes.push(n); }
      n.day = a.p_day; n.sheet = a.p_sheet; n.updated = new Date().toISOString();
      var mvd = movedRow("note", n.id);
      if (mvd && !mvd.site_edited) { mvd.sheet = JSON.parse(JSON.stringify(n.sheet)); mvd.title = movedTitle("note", n.day); mvd.updated_at = n.updated; }
      save();
      return { ok: true, id: n.id };
    },
    consult_src_hide: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 지울 수 있어요.");
      db.cnotes = (db.cnotes || []).filter(function (x) { return !(x.gid === a.p_gid && x.key === a.p_key); });
      db.cnotes.push({ id: ++db.next, gid: a.p_gid, key: a.p_key, gone: true, day: "2026-01-01", sheet: { c: {} } });
      save();
      return { ok: true };
    },
    consult_note_delete: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 지울 수 있어요.");
      db.cnotes = (db.cnotes || []).filter(function (x) { return x.id !== a.p_id; });
      movedDrop("note", a.p_id);
      save();
      return { ok: true };
    },
    // 입시 컨설팅 리포트 (체험): 실제와 같게 관리자 · 원장님만 (체험 선생님 안유정은 못 봄)
    /* 상담 리스트 현황 (관리자 · 원장님만) — 가짜 상담 · 대기 명단 */
    consult_list_view: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 볼 수 있어요.");
      clSeed();
      var m = a.p_month || todayStr().slice(0, 7), mm = {};
      db.cl.logs.forEach(function (l) { var x = mm[l.month] = mm[l.month] || { month: l.month, n: 0, reg: 0, no: 0 }; x.n++; if (clState(l.reg) === "등록") x.reg++; if (clState(l.reg) === "안 함") x.no++; });
      return { ok: true, who: uid ? "원장님" : "관리자", month: m,
        months: Object.keys(mm).sort().reverse().map(function (k) { return mm[k]; }),
        items: db.cl.logs.filter(function (l) { return l.month === m; }).sort(function (x, y) { return (x.day || "") < (y.day || "") ? -1 : 1; }).map(clLog),
        waits: db.cl.waits.slice().sort(function (x, y) { return x.list < y.list ? -1 : x.list > y.list ? 1 : (x.done - y.done) || (x.sort - y.sort); }).map(clWait) };
    },
    consult_list_find: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 볼 수 있어요.");
      clSeed();
      var q = String(a.p_q || "").trim();
      if (!q) return fail("찾을 이름을 적어 주세요.");
      var has = function (x) { return [x.name, x.memo, x.assign].join(" ").indexOf(q) >= 0; };
      return { ok: true, items: db.cl.logs.filter(has).map(clLog), waits: db.cl.waits.filter(has).map(clWait) };
    },
    consult_log_save: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 쓸 수 있어요.");
      clSeed();
      var r = a.p_row || {}, nm = String(r.name || "").trim();
      if (!nm) return fail("이름을 적어 주세요.");
      var mask = function (t) { return String(t || "").trim().replace(/01[016789][-. ]?\d{3,4}[-. ]?\d{4}/g, "(전화번호 뺌)"); };
      var row = { month: r.month || (r.day ? r.day.slice(0, 7) : todayStr().slice(0, 7)), day: r.day || null, kind: mask(r.kind), reg: mask(r.reg), name: nm,
        class: mask(r.class), teacher: mask(r.teacher), assign: mask(r.assign), memo: mask(r.memo), by: uid ? "원장님" : "관리자" };
      var l;
      if (a.p_id) { l = db.cl.logs.filter(function (x) { return x.id === a.p_id; })[0]; if (!l) return fail("지워졌거나 없는 기록이에요."); Object.assign(l, row); }
      else { l = Object.assign({ id: ++db.next }, row); db.cl.logs.push(l); }
      save();
      return { ok: true, item: clLog(l) };
    },
    consult_log_delete: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 지울 수 있어요.");
      clSeed();
      db.cl.logs = db.cl.logs.filter(function (x) { return x.id !== a.p_id; });
      save();
      return { ok: true };
    },
    consult_wait_save: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 쓸 수 있어요.");
      clSeed();
      var r = a.p_row || {}, nm = String(r.name || "").trim();
      if (!nm) return fail("이름을 적어 주세요.");
      var row = { list: r.list || "원장님", done: !!r.done, day: r.day || null, name: nm, class: r.class || "", status: r.status || "", hope: r.hope || "", memo: r.memo || "" };
      var w, top = function () { return db.cl.waits.filter(function (x) { return x.list === row.list && x.done === row.done; }).reduce(function (m, x) { return Math.max(m, x.sort); }, 0) + 1; };
      if (a.p_id) {
        w = db.cl.waits.filter(function (x) { return x.id === a.p_id; })[0];
        if (!w) return fail("지워졌거나 없는 줄이에요.");
        if (w.list !== row.list || w.done !== row.done) row.sort = top();
        Object.assign(w, row);
      } else { row.sort = top(); w = Object.assign({ id: ++db.next }, row); db.cl.waits.push(w); }
      save();
      return { ok: true, item: clWait(w) };
    },
    consult_wait_move: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 쓸 수 있어요.");
      clSeed();
      var w = db.cl.waits.filter(function (x) { return x.id === a.p_id; })[0];
      if (!w) return fail("지워졌거나 없는 줄이에요.");
      var same = db.cl.waits.filter(function (x) { return x.list === w.list && x.done === w.done; }).sort(function (x, y) { return x.sort - y.sort; });
      var i = same.indexOf(w), o = same[i + (a.p_dir < 0 ? -1 : 1)];
      if (o) { var t = o.sort; o.sort = w.sort; w.sort = t; if (o.sort === w.sort) w.sort += a.p_dir < 0 ? -1 : 1; save(); }
      return { ok: true };
    },
    consult_wait_delete: function (a, uid) {
      if (!clCan(uid)) return fail("관리자 · 원장님만 지울 수 있어요.");
      clSeed();
      db.cl.waits = db.cl.waits.filter(function (x) { return x.id !== a.p_id; });
      save();
      return { ok: true };
    },
    ipsi_reports_list: function (a, uid) {
      var t = myTeacher(uid);
      if (uid && (!t || t.name !== "원장님")) return fail("입시 컨설팅 리포트는 지금 원장님 · 관리자만 볼 수 있어요.");
      ipsiSeed();
      var w = !uid || t.name === "원장님";
      return { ok: true, write: w, items: db.ipsi.filter(function (r) { return ipsiCan(r, uid); }).map(ipsiJson).sort(function (x, y) { return x.day < y.day ? 1 : -1; }),
        students: w ? db.members.filter(function (m) { return ["재원", "휴원", "외부"].indexOf(m.status) >= 0; }).map(function (m) {
          return { id: m.id, name: m.name, status: m.status, teacher: /담당\s*(\S+)/.test(m.memo || "") ? RegExp.$1 : null }; }) : null };
    },
    ipsi_report_get: function (a, uid) {
      ipsiSeed();
      var r = db.ipsi.filter(function (x) { return x.id === a.p_id; })[0];
      if (!r || !ipsiCan(r, uid)) return fail("이 리포트를 볼 수 없어요.");
      var t = myTeacher(uid);
      var w = !uid || (t && t.name === "원장님");
      return { ok: true, write: w, item: Object.assign(ipsiJson(r), { data: r.data }), moved: w ? movedOf("ipsi", r.id) : null };
    },
    ipsi_report_save: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("입시 컨설팅 리포트는 원장님 · 관리자만 쓸 수 있어요.");
      ipsiSeed();
      var r = a.p_id ? db.ipsi.filter(function (x) { return x.id === a.p_id; })[0] : null;
      if (!r) { r = { id: ++db.next }; db.ipsi.push(r); }
      r.member = a.p_member || null; r.name = a.p_name || ((db.members.filter(function (m) { return m.id === a.p_member; })[0] || {}).name) || "";
      if (!r.name) return fail("학생 이름을 적어주세요.");
      r.day = a.p_day; r.data = a.p_data; r.updated = new Date().toISOString();
      var mvd = movedRow("ipsi", r.id);
      if (mvd) { if (!r.member) movedDrop("ipsi", r.id); else mvd.member_id = r.member; }
      save();
      return { ok: true, id: r.id };
    },
    // 레슨 시트로 옮기기 (체험): 원장님 · 관리자만. 옮긴 시트는 담당 선생님 · 관리자만 보고 학생에게는 안 보여요.
    consult_to_sheet: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 레슨 시트로 옮길 수 있어요.");
      var mid, day, sheet;
      if (a.p_kind === "ipsi") {
        ipsiSeed();
        var r = db.ipsi.filter(function (x) { return x.id === a.p_ref; })[0];
        if (!r) return fail("그 리포트를 찾을 수 없어요. 새로 고침해 주세요.");
        if (!r.member) return fail("명단에서 고른 학생의 리포트만 레슨 시트로 옮길 수 있어요.");
        if (!a.p_sheet) return fail("옮길 내용을 확인해주세요 (너무 길거나 쓸 수 없는 서식).");
        mid = r.member; day = r.day; sheet = a.p_sheet;
      } else if (a.p_kind === "note") {
        var n = (db.cnotes || []).filter(function (x) { return x.id === a.p_ref; })[0];
        if (!n) return fail("그 컨설팅 기록을 찾을 수 없어요. 새로 고침해 주세요.");
        mid = n.member; day = n.day; sheet = n.sheet;
      } else return fail("옮길 수 없는 종류예요.");
      var m = db.members.filter(function (x) { return x.id === mid; })[0];
      if (!m) return fail("학생을 찾을 수 없어요.");
      db.lesson_sheets = db.lesson_sheets || [];
      var x = movedRow(a.p_kind, a.p_ref), now = new Date().toISOString(), isNew = !x;
      if (!x) {
        if (a.p_auto) return { ok: true, moved: false };
        x = { id: ++db.next, member_id: mid, teacher_id: null, src_file: null, src_tab: null, pos: 0, tab_pos: -1, staff_only: true, src_kind: a.p_kind, src_ref: a.p_ref };
        db.lesson_sheets.push(x);
      } else if (a.p_auto && x.site_edited) return { ok: true, moved: true, id: x.id, kept: true };
      x.member_id = mid; x.title = movedTitle(a.p_kind, day); x.sheet = JSON.parse(JSON.stringify(sheet)); x.site_edited = false; x.updated_at = now;
      save();
      return { ok: true, moved: true, id: x.id, "new": isNew, name: m.name, status: m.status, teacher: /담당\s*(\S+)/.test(m.memo || "") ? RegExp.$1 : null, at: now };
    },
    consult_sheet_remove: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 뺄 수 있어요.");
      var n = movedDrop(a.p_kind, a.p_ref);
      save();
      return { ok: true, removed: n };
    },
    ipsi_report_delete: function (a, uid) {
      if (uid && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님 · 관리자만 지울 수 있어요.");
      db.ipsi = (db.ipsi || []).filter(function (x) { return x.id !== a.p_id; });
      movedDrop("ipsi", a.p_id);
      save();
      return { ok: true };
    },
    admin_feedback_cancel: function (a) { db.fb.bookings = db.fb.bookings.filter(function (y) { return y.id !== a.p_booking; }); save(); return { ok: true }; },
    admin_feedback_slot: function (a) {
      fbSeed();
      if (!a.p_id) { db.fb.slots.push({ id: ++db.next, at: a.p_at, kinds: a.p_kinds, open: true }); db.fb.slots.sort(function (x, y) { return x.at < y.at ? -1 : 1; }); }
      else if (a.p_delete) db.fb.slots = db.fb.slots.filter(function (x) { return x.id !== a.p_id; });
      else db.fb.slots.forEach(function (x) { if (x.id === a.p_id && a.p_open != null) x.open = a.p_open; });
      save();
      return { ok: true };
    },
    admin_feedback_member: function (a) {
      fbSeed();
      if (a.p_remove) db.fb.members = db.fb.members.filter(function (id) { return id !== a.p_member; });
      else if (db.fb.members.indexOf(a.p_member) < 0) db.fb.members.push(a.p_member);
      save();
      return { ok: true, name: (db.members.filter(function (m) { return m.id === a.p_member; })[0] || {}).name || a.p_member };
    },
    admin_reviews: function () {
      var cnt = {};
      (db.audition_reviews || []).forEach(function (r) {
        if (!r.written_by) return;
        var k = String(r.created_at).slice(0, 7) + "|" + ((db.teachers.filter(function (x) { return x.id === r.written_by; })[0] || {}).name || "?");
        cnt[k] = (cnt[k] || 0) + 1;
      });
      return { ok: true, counts: Object.keys(cnt).map(function (k) { return { month: k.split("|")[0], teacher: k.split("|")[1], n: cnt[k] }; }), items: (db.audition_reviews || []).slice().sort(rvSort).map(function (r) {
        var m = db.members.filter(function (x) { return x.id === r.member_id; })[0] || {};
        var o = rvJson(r); o.member = r.member_id; o.name = m.name; o.teacher = ((m.memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null; o.photos = rvPhotos(r.id); return o;
      }) };
    },
    // CCTV 동의 (관리자 탭 체험): 다른 가짜 학생 몇 명은 미리 답해 둠, 김시우는 직접 해 보게 비워 둠
    admin_cctv: function () {
      db.cctv = db.cctv || {};
      if (!db.cctv_seeded) {
        db.cctv_seeded = true;
        var ago = function (h) { return new Date(Date.now() - h * 3600000).toISOString(); };
        db.members.filter(function (m) { return m.status === "재원" && m.id !== "DEMO" && m.name !== "김시우"; }).slice(0, 3).forEach(function (m, i) {
          if (db.cctv[m.id]) return;
          db.cctv[m.id] = i === 1 ? { agree: false, at: ago(5), minor: false } : i === 2 ? { agree: true, at: ago(20), minor: true, guardian: "박은영", relation: "어머니" } : { agree: true, at: ago(30 + i) };
        });
        save();
      }
      return { ok: true, on: db.cctv_on !== false, items: db.members.filter(function (m) { return m.id !== "DEMO" && ["재원", "휴원", "외부"].indexOf(m.status) !== -1; }).map(function (m) {
        var c = db.cctv[m.id] || {};
        return { member: m.id, name: m.name, status: m.status, teacher: ((m.memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null, kakao: !!m.kakao_user || !!c.at,
          agree: c.agree === undefined ? null : c.agree, at: c.at || null, minor: !!c.minor, guardian: c.guardian || null, relation: c.relation || null, changes: 0 };
      }).sort(function (x, y) { return String(x.name).localeCompare(String(y.name)); }) };
    },
    admin_cctv_set: function (a) { db.cctv_on = !!a.p_on; save(); return { ok: true, on: db.cctv_on }; },
    admin_cctv_reset: function (a) {
      if (!db.cctv || !db.cctv[a.p_member]) return fail("그 학생의 동의 기록이 없어요.");
      delete db.cctv[a.p_member]; save(); return { ok: true };
    },
    member_song_request: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var row = db.song_requests.filter(function (q) { return q.member_id === who.id && q.status === "접수"; })[0];
      if (!row) { row = { id: ++db.next, member_id: who.id, status: "접수", created_at: new Date().toISOString() }; db.song_requests.push(row); }
      Object.assign(row, { likes: a.p_likes || null, goal: a.p_goal || null, memo: a.p_memo || null });
      if (a.p_files) row.files = a.p_files; else if (!row.files) row.files = [];
      save();
      return { ok: true, id: row.id };
    },
    member_visit_open: function (a, uid) {
      // 신청 마감 = 마감일(없으면 오디션 전날) 오후 6시 (원장님 2026-11-25)
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var today = nowKst().today;
      var lastApp = db.visit_applications.filter(function (x) { return x.member_id === who.id; })
        .sort(function (x, y) { return (y.updated_at || "") < (x.updated_at || "") ? -1 : 1; })[0];
      var me = db.members.filter(function (x) { return x.id === who.id; })[0] || {};
      return { ok: true, name: who.name, teacher: ((me.memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null,
        last: lastApp ? { name: lastApp.name, gender: lastApp.gender, birth: lastApp.birth, body_size: lastApp.body_size, field: lastApp.field, class: lastApp.class || null } : null,
        auditions: db.audition_news.filter(function (n) {
        return n.kind === "내방" && n.published && visitOpen(n);
      }).map(function (n) {
        var mine = db.visit_applications.filter(function (x) { return x.news_id === n.id && x.member_id === who.id; })[0] || null;
        return { id: n.id, company: n.company, title: n.title, date: n.event_date, deadline: n.deadline || (n.event_date ? addDays(n.event_date, -1) : null), body: n.body, image: n.image, pick: n.pick || "1", form: n.form || null, only_gender: n.only_gender || null, mine: mine };
      }) };
    },
    member_visit_apply: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var n = db.audition_news.filter(function (x) { return x.id === a.p_news && x.kind === "내방"; })[0];
      if (!n) return fail("신청할 오디션을 찾을 수 없어요.");
      if (!visitOpen(n)) return fail("신청이 마감됐어요 (전날 오후 6시까지). 학원(실장님)에 연락해주세요.");
      if (n.only_gender && a.p_gender !== n.only_gender) return fail("이 오디션은 " + n.only_gender + "학생만 신청할 수 있어요.");
      if (!a.p_field) return fail("지원분야를 골라주세요.");
      var fl = String(a.p_field).split(" + "), pk = n.pick || "1";
      if (pk === "1" && fl.length !== 1) return fail("지원분야는 하나만 골라주세요.");
      if (pk === "all" && !(fl.length >= 1 && fl.every(function (x) { return ["보컬", "랩", "댄스"].indexOf(x) !== -1; }))) return fail("지원분야는 보컬 · 랩 · 댄스 중에서 골라주세요.");
      if (n.form === "eval" && ["오디션 심화반", "오디션반", "입시반", "전문반", "취미반"].indexOf(a.p_class) === -1) return fail("클래스를 골라주세요.");
      var songOk = function (x) { return /^\s*\S.* \/ \s*\S/.test(x || ""); }, sv = fl.indexOf("보컬") !== -1 || fl.indexOf("랩") !== -1, sd = fl.indexOf("댄스") !== -1;
      if (n.form === "eval" && sv && !songOk(a.p_song_vocal)) return fail("보컬 곡의 가수명과 제목을 모두 적어주세요. (랩이면 랩 곡)");
      if (n.form === "eval" && sd && !songOk(a.p_song_dance)) return fail("댄스곡의 가수명과 제목을 모두 적어주세요.");
      if (pk === "vd" && !(fl.length >= 1 && fl.length <= 2 && fl.every(function (x) { return ["보컬", "랩", "댄스"].indexOf(x) !== -1; }))) return fail("이 오디션은 보컬 · 랩 · 댄스 중에서 1~2개를 골라주세요.");
      if (pk === "vd" && fl.indexOf("보컬") !== -1 && fl.indexOf("랩") !== -1) return fail("이 오디션은 보컬과 랩을 같이 고를 수 없어요. (보컬 + 댄스 · 랩 + 댄스 · 하나만)");
      var row = db.visit_applications.filter(function (x) { return x.news_id === n.id && x.member_id === who.id; })[0];
      if (!row) { row = { id: ++db.next, news_id: n.id, member_id: who.id, created_at: new Date().toISOString() }; db.visit_applications.push(row); }
      Object.assign(row, { audition: (n.company ? n.company + " " : "") + n.title, name: a.p_name, gender: a.p_gender, birth: a.p_birth,
        body_size: a.p_size, field: a.p_field, music: a.p_music || row.music || null, note: a.p_note, class: n.form === "eval" ? a.p_class : null,
        song_vocal: n.form === "eval" && sv ? a.p_song_vocal : null, song_dance: n.form === "eval" && sd ? a.p_song_dance : null,
        teacher: n.form === "eval" ? ((((db.members.filter(function (x) { return x.id === who.id; })[0] || {}).memo || "").match(/담당\s*([^\s·,]+)/) || [])[1] || null) : null,
        updated_at: new Date().toISOString() });
      save();
      return { ok: true, id: row.id };
    },
    member_visit_cancel: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var nn = db.audition_news.filter(function (x) { return x.id === a.p_news; })[0];
      if (nn && !visitOpen(nn)) return fail("신청 마감(전날 오후 6시)이 지나서 취소할 수 없어요. 학원(실장님)에 연락해주세요.");
      var before = db.visit_applications.length;
      db.visit_applications = db.visit_applications.filter(function (x) { return !(x.news_id === a.p_news && x.member_id === who.id); });
      if (db.visit_applications.length === before) return fail("취소할 신청이 없어요.");
      save();
      return { ok: true };
    },
    member_messages: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return { ok: true, items: db.messages.filter(function (m) { return m.to_member === who.id; })
        .sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).slice(0, 50)
        .map(function (m) { return { id: m.id, sender: m.sender, body: m.body, at: m.created_at, read: !!m.read_at }; }) };
    },
    member_message_read: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      db.messages.forEach(function (m) { if (m.to_member === who.id && (a.p_ids || []).indexOf(m.id) !== -1 && !m.read_at) m.read_at = new Date().toISOString(); });
      save();
      return { ok: true };
    },
    parent_me: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      var p = db.parents.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!p) {
        var r = db.parent_requests.filter(function (x) { return x.user_id === uid; })[0];
        return { ok: true, linked: false, request: r ? { name: r.name, children: r.children, status: r.status } : null };
      }
      return { ok: true, linked: true, name: p.name,
        children: db.parent_links.filter(function (l) { return l.parent_id === p.id; }).map(function (l) { return db.members.filter(function (m) { return m.id === l.member_id; })[0]; })
          .filter(function (m) { return m && m.status !== "종료"; }).map(function (m) { return { id: m.id, name: m.name, status: m.status }; })
          .sort(function (x, y) { return x.name < y.name ? -1 : 1; }),
        unread: db.messages.filter(function (m) { return m.to_parent === p.id && !m.read_at; }).length };
    },
    parent_request: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      if (db.parents.some(function (x) { return x.kakao_user === uid; })) return fail("이미 연결된 학부모 계정이에요.");
      if (!(a.p_name || "").trim()) return fail("보호자 성함을 적어주세요.");
      if (!(a.p_children || "").trim()) return fail("자녀 이름을 적어주세요.");
      var r = db.parent_requests.filter(function (x) { return x.user_id === uid; })[0];
      if (!r) { r = { id: ++db.next, user_id: uid, kakao_name: "체험 카카오" }; db.parent_requests.push(r); }
      Object.assign(r, { name: a.p_name.trim(), children: a.p_children.trim(), status: "대기", parent_id: null, created_at: new Date().toISOString(), decided_at: null });
      save();
      return { ok: true };
    },
    parent_child: function (a, uid) {
      var p = db.parents.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!p) return fail("학부모 연결이 필요해요.");
      var linked = db.parent_links.some(function (l) { return l.parent_id === p.id && l.member_id === a.p_member; });
      var m = db.members.filter(function (x) { return x.id === a.p_member; })[0];
      if (!linked || !m || m.status === "종료") return fail("연결된 자녀가 아니에요.");
      var nb = fns.member_notebook({}, "kakao-sample"); // 공지 · 내방 일정은 모두에게 같아요
      var reports = db.eval_reports.filter(function (r) { return r.member_id === m.id; }).sort(function (x, y) { return x.month < y.month ? 1 : -1; })
        .map(function (r) { return { month: r.month.slice(0, 7), pages: r.pages, song: r.song, teacher: r.teacher, basic: r.basic, technique: r.technique, acting: r.acting, styling: r.styling, total: r.total, stage: r.stage }; });
      return { ok: true, id: m.id, name: m.name, status: m.status, reports: reports,
        notices: nb && nb.ok ? nb.notices : [], visits: nb && nb.ok ? nb.visits : [] };
    },
    parent_messages: function (a, uid) {
      var p = db.parents.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!p) return fail("학부모 연결이 필요해요.");
      return { ok: true, items: db.messages.filter(function (m) { return m.to_parent === p.id; })
        .sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).slice(0, 50)
        .map(function (m) { return { id: m.id, sender: m.sender, body: m.body, at: m.created_at, read: !!m.read_at }; }) };
    },
    parent_message_read: function (a, uid) {
      var p = db.parents.filter(function (x) { return x.kakao_user === uid; })[0];
      if (!p) return fail("학부모 연결이 필요해요.");
      db.messages.forEach(function (m) { if (m.to_parent === p.id && (a.p_ids || []).indexOf(m.id) !== -1 && !m.read_at) m.read_at = new Date().toISOString(); });
      save();
      return { ok: true };
    },
    admin_parent_decide: function (a) {
      var r = db.parent_requests.filter(function (x) { return x.id === a.p_req; })[0];
      if (!r) return fail("요청을 찾을 수 없어요.");
      if (!a.p_ok) { r.status = "거절"; r.decided_at = new Date().toISOString(); save(); return { ok: true }; }
      var ids = (a.p_members || []).filter(function (id) { return db.members.some(function (m) { return m.id === id; }); });
      if (!ids.length) return fail("자녀(수강 ID)를 한 명 이상 골라주세요.");
      var p = db.parents.filter(function (x) { return x.kakao_user === r.user_id; })[0];
      if (!p) { p = { id: ++db.next, kakao_user: r.user_id, created_at: new Date().toISOString() }; db.parents.push(p); }
      p.name = r.name; p.kakao_name = r.kakao_name;
      ids.forEach(function (id) { if (!db.parent_links.some(function (l) { return l.parent_id === p.id && l.member_id === id; })) db.parent_links.push({ parent_id: p.id, member_id: id }); });
      r.status = "승인"; r.parent_id = p.id; r.decided_at = new Date().toISOString();
      save();
      return { ok: true, parent: p.id, children: ids.length };
    },
    teacher_messages: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님 연결이 필요해요.");
      return { ok: true, items: db.messages.filter(function (m) { return m.to_teacher === t.id; })
        .sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).slice(0, 50)
        .map(function (m) { return { id: m.id, sender: m.sender, body: m.body, at: m.created_at, read: !!m.read_at }; }),
        sent: db.admin_inbox.filter(function (m) { return m.teacher_id === t.id; })
        .sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).slice(0, 50)
        .map(function (m) { return { id: m.id, body: m.body, at: m.created_at, read: !!m.read_at }; }) };
    },
    teacher_send: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님 연결이 필요해요.");
      var v = (a.p_body || "").trim();
      if (!v) return fail("보낼 내용을 적어주세요.");
      db.admin_inbox.push({ id: ++db.next, teacher_id: t.id, body: v.slice(0, 2000), created_at: new Date().toISOString(), read_at: null });
      save();
      return { ok: true };
    },
    teacher_message_read: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님 연결이 필요해요.");
      db.messages.forEach(function (m) { if (m.to_teacher === t.id && (a.p_ids || []).indexOf(m.id) !== -1 && !m.read_at) m.read_at = new Date().toISOString(); });
      save();
      return { ok: true };
    },
    parent_wifi: function () { return { ok: true, wifi: [{ name: "체험_wifi1", pass: "체험 모드 예시" }] }; },
    member_wifi: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return { ok: true, wifi: [{ name: "체험_wifi1", pass: "체험 모드 예시" }, { name: "체험_wifi c_hall", pass: "체험 모드 예시" }] };
    },
    member_partners: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      return { ok: true,
        partners: db.partners.filter(function (p) { return p.active; }).sort(function (x, y) { return x.sort - y.sort || x.id - y.id; })
          .map(function (p) { return { id: p.id, category: p.category, name: p.name, info: p.info, link: p.link || null }; }),
        requests: db.partner_requests.filter(function (r) { return r.member_id === who.id; }).sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).slice(0, 10)
          .map(function (r) { return { id: r.id, partner: r.partner, wish: r.wish, memo: r.memo, status: r.status, reply: r.reply, at: r.created_at }; }) };
    },
    member_partner_request: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var p = db.partners.filter(function (x) { return x.id === a.p_partner && x.active; })[0];
      if (!p) return fail("업체를 골라주세요.");
      if (!String(a.p_wish || "").trim()) return fail("원하는 날짜·시간을 적어주세요.");
      if (db.partner_requests.filter(function (r) { return r.member_id === who.id && r.status === "접수"; }).length >= 3) {
        return fail("아직 처리 중인 신청이 3개 있어요. 예약이 끝나면 다시 신청해주세요.");
      }
      var now = new Date().toISOString();
      db.partner_requests.push({ id: ++db.next, partner_id: p.id, partner: p.category + (p.name ? " · " + p.name : ""), member_id: who.id,
        wish: a.p_wish.trim(), memo: a.p_memo || null, status: "접수", reply: null, created_at: now, updated_at: now });
      save();
      return { ok: true };
    },
    member_partner_cancel: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var r = db.partner_requests.filter(function (x) { return x.id === a.p_req && x.member_id === who.id && x.status === "접수"; })[0];
      if (!r) return fail("이미 예약된 신청은 학원에 연락해서 취소해주세요.");
      r.status = "취소";
      save();
      return { ok: true };
    },
    // 구글시트 연결 (관리자 → 수강 ID): 체험 모드는 연결된 척
    admin_sheet_status: function () {
      return { ok: true, connected: true, lastAt: new Date(Date.now() - 3600000).toISOString(), webUrl: null,
        last: { added: 1, changed: 2, same: 160, newTeachers: [] } };
    },
    admin_sheet_open: function () { return { ok: true }; },
    // 익명 건의함: 체험 모드는 이 기기에만 (누가 썼는지는 여기서도 저장 안 함)
    member_suggest: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var body = String(a.p_body || "").trim();
      if (body.length < 2) return fail("하고 싶은 말을 적어주세요.");
      db.suggestions = db.suggestions || [];
      var ticket = "demo-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      db.suggestions.unshift({ id: ++db.next, day: nowKst().today, topic: a.p_topic || "기타", body: body, read: false, ticket: ticket });
      save();
      return { ok: true, ticket: ticket };
    },
    member_cctv_consent: function (a, uid) {
      var who = checkReady(a.p_id, a.p_pin, uid);
      if (!who.ok) return who;
      var agree = a.p_agree !== false;
      if (agree && a.p_minor && (!a.p_guardian || String(a.p_guardian).trim().length < 2 || !a.p_relation)) return fail("보호자 성함과 관계를 적어주세요.");
      db.cctv = db.cctv || {};
      db.cctv[who.id] = { agree: agree, at: new Date().toISOString(), minor: !!a.p_minor, guardian: a.p_guardian || null, relation: a.p_relation || null };
      save();
      return { ok: true };
    },
    member_suggest_status: function (a) {
      var all = db.suggestions || [];
      return { ok: true, items: (a.p_tickets || []).slice(0, 30).map(function (t) {
        var s = all.filter(function (x) { return x.ticket === t; })[0];
        return { t: t, read: s ? !!s.read : true, reply: s && s.reply || null, reply_at: s && s.reply_at || null };
      }) };
    },
    admin_suggestions: function () {
      if (!db.suggestions) { db.suggestions = [{ id: ++db.next, day: nowKst().today, topic: "연습실", body: "B3 연습실 에어컨이 너무 추워요. 온도 좀 올려 주세요! (체험 모드 예시)", read: false, ticket: "demo-seed" }]; save(); }
      return { ok: true, items: db.suggestions };
    },
    admin_suggest_count: function () { return (db.suggestions || []).filter(function (s) { return !s.read; }).length; },
    admin_suggest_mark: function (a) { (db.suggestions || []).forEach(function (s) { if (s.id === a.p_id) s.read = !!a.p_read; }); save(); return { ok: true }; },
    admin_suggest_reply: function (a) {
      var v = String(a.p_reply || "").trim();
      (db.suggestions || []).forEach(function (s) { if (s.id === a.p_id) { s.reply = v || null; s.reply_at = v ? new Date().toISOString() : null; s.read = true; } });
      save(); return { ok: true };
    },
    admin_suggest_delete: function (a) { db.suggestions = (db.suggestions || []).filter(function (s) { return s.id !== a.p_id; }); save(); return { ok: true }; },
    // 텔레그램 알림 (관리자 → 설정): 체험 모드는 실제로 보내지 않고 연결된 척만
    admin_backup_status: function () { return { ok: true, connected: true, lastAt: new Date().toISOString(), last: { ok: true, file: "홈페이지백업_예시.zip", bytes: 1843200, warnings: [] } }; },
    admin_backup_open: function () { return { ok: true }; },
    admin_telegram_status: function () { return { ok: true, hasBot: !!demoTg.bot, bot: demoTg.bot, chats: demoTg.chats, groups: demoTg.chats ? 1 : 0, bookings: demoTg.bookings }; },
    admin_telegram_set: function (a) {
      if (!/^[0-9]{5,15}:[A-Za-z0-9_-]{30,50}$/.test(String(a.p_token || "").trim())) return fail("토큰 모양이 달라요. BotFather가 준 \"숫자:글자\" 전체를 붙여넣어 주세요.");
      demoTg.bot = "leesh_alarm_bot"; demoTg.chats = 0;
      return { ok: true, bot: demoTg.bot };
    },
    admin_telegram_link: function () { demoTg.chats = 1; return { ok: true, chats: 1, groups: 1 }; },
    admin_telegram_options: function (a) { demoTg.bookings = !!a.p_bookings; return { ok: true }; },
    admin_telegram_off: function () { demoTg.bot = null; demoTg.chats = 0; return { ok: true }; },
    // 선생님 연습실 예약 (2026-11-12): 오늘 ~ 1년 뒤, 준비 중이어도 됨, 시작 전이면 취소
    // 출석 버튼 (체험, 원장님 2026-12-05): 체험 선생님 안유정 · 원장님 반 · 1주 전부터. 누르고 12초 뒤 "기록됨 · n회차"처럼 보여줌 (실제 시트는 안 만짐)
    lesson_attendance_view: function (a, uid) {
      lrSeed(); attSync();
      var who = lrActor(uid); if (who.err) return fail("선생님 계정으로 로그인해 주세요.");
      var on = db.teachers.filter(function (t) { return t.name === "안유정" || t.name === "원장님"; });
      var t = who.adm ? (on.filter(function (x) { return x.id === +a.p_teacher; })[0] || on[0]) : who.t;
      if (!t || on.indexOf(t) < 0) return { ok: true, enabled: false, admin: who.adm, teachers: who.adm ? on.map(function (x) { return { id: x.id, name: x.name }; }) : [] };
      var today = nowKst().today, d = lrDate(a.p_day) || today, start = addDays(today, -7), why = attWhy(d, start);
      var items = [];
      db.lr.bookings.forEach(function (b) {
        if (b.teacher !== t.id || !b.member || b.status !== "확정") return;
        if (b.kind === "보강" ? b.first !== d : (b.weekday !== wdOf(d) || b.first > d || (b.last && b.last < d) || db.lr.skips.some(function (k) { return k.id === b.id && k.day === d; }))) return;
        var at = attDb().filter(function (x) { return x.booking === b.id && x.day === d; })[0];
        items.push({ booking: b.id, member: b.member, name: b.name, kind: b.kind, info: attInfo(b.member, d), start: b.st, end: b.en, room: b.room, why: why || attMemberWhy(t, b.member), att: attJson(at) });
      });
      items.sort(function (x, y) { return x.start - y.start; });
      attDb().forEach(function (x) {
        if (x.teacher !== t.id || x.day !== d || items.some(function (i) { return i.booking && i.booking === x.booking; })) return;
        var m = db.members.filter(function (y) { return y.id === x.member; })[0] || {};
        items.push({ booking: null, member: x.member, name: m.name, kind: x.kind, info: attInfo(x.member, d), start: null, end: null, room: null, why: why || attMemberWhy(t, x.member), att: attJson(x) });
      });
      return { ok: true, enabled: true, link: true, admin: who.adm, teachers: who.adm ? on.map(function (x) { return { id: x.id, name: x.name }; }) : [],
        teacher: { id: t.id, name: t.name }, day: d, today: today, start_day: start, why: why, trial: false, items: items,
        students: db.members.filter(function (m) { return (m.status === "재원" || m.status === "외부") && teaches(t, m.id); }).map(function (m) { return { id: m.id, name: m.name }; }) };
    },
    lesson_attendance_set: function (a, uid) {
      lrSeed();
      var who = lrActor(uid); if (who.err) return fail("선생님 계정으로 로그인해 주세요.");
      var t = who.adm ? db.teachers.filter(function (x) { return x.id === +a.p_teacher; })[0] : who.t;
      if (!t) return fail("선생님을 골라 주세요.");
      if (["출석", "지각", "결석", "취소", "딜레이"].indexOf(a.p_attendance) < 0) return fail("출결을 골라 주세요.");
      var memo = String(a.p_memo || "").trim().slice(0, 200), today = nowKst().today, x;
      if (a.p_id) {
        x = attDb().filter(function (y) { return y.id === a.p_id && y.teacher === t.id; })[0];
        if (!x) return fail("없는 출결이에요. 새로고침해 주세요.");
      } else {
        var b = db.lr.bookings.filter(function (y) { return y.id === +a.p_booking && y.teacher === t.id; })[0], d = lrDate(a.p_day);
        if (!b || !d) return fail("그날 내 수업이 아니에요. 새로고침해 주세요.");
        var why = attWhy(d, addDays(today, -7)) || attMemberWhy(t, b.member); if (why) return fail(why);
        x = attDb().filter(function (y) { return y.booking === b.id && y.day === d; })[0];
        if (!x) { x = { id: "demo-" + Date.now(), member: b.member, teacher: t.id, booking: b.id, day: d, kind: b.kind, attendance: a.p_attendance, memo: memo, rev: 1, sync_rev: 0, at: Date.now() }; attDb().push(x); save(); return { ok: true, "new": true, att: attJson(x) }; }
      }
      if (x.attendance === a.p_attendance && x.memo === memo) return { ok: true, same: true, att: attJson(x) };
      x.attendance = a.p_attendance; x.memo = memo; x.rev++; x.at = Date.now(); save();
      return { ok: true, att: attJson(x) };
    },
    lesson_attendance_add: function (a, uid) {
      var who = lrActor(uid); if (who.err) return fail("선생님 계정으로 로그인해 주세요.");
      var t = who.adm ? db.teachers.filter(function (x) { return x.id === +a.p_teacher; })[0] : who.t, d = lrDate(a.p_day);
      if (!t || !d) return fail("날짜를 확인해 주세요.");
      var why = attWhy(d, addDays(nowKst().today, -7)) || attMemberWhy(t, a.p_member); if (why) return fail(why);
      var x = { id: "demo-" + Date.now(), member: a.p_member, teacher: t.id, booking: null, day: d, kind: a.p_kind || "기타", attendance: a.p_attendance, memo: String(a.p_memo || "").trim().slice(0, 200), rev: 1, sync_rev: 0, at: Date.now() };
      attDb().push(x); save(); return { ok: true, "new": true, att: attJson(x) };
    },
    /* 결제 현황 (체험 · 관리자만) — 가짜 학생 · 가짜 금액. 실제 화면은 학생관리 시트가 보낸 값을 그대로 보여 줌 */
    payment_alerts: function (a, uid) {
      if (uid) return fail("관리자만 볼 수 있어요.");
      return { ok: true, new_cycle: [{ id: "S907", name: "윤서아", teacher: "이윤지" }] };
    },
    payment_action_request: function (a, uid) {
      if (uid) return fail("관리자만 할 수 있어요.");
      db.payActs = db.payActs || [];
      var ids = a.p_deposits || [], rows = (payActsLast || []).filter(function (x) { return ids.indexOf(x.id) >= 0 && x.state === "미등록"; });
      if (!ids.length || rows.length !== ids.length) return fail("이미 등록됐거나 없는 입금 줄이 있어요. 새로 고침해 주세요.");
      var tot = rows.reduce(function (n, x) { return n + x.amount; }, 0);
      if (tot !== a.p_amount) return fail("금액이 바뀌었어요. 새로 고침한 뒤 다시 눌러 주세요.");
      if (["현금영수증 발급", "현장결제"].indexOf(a.p_method) < 0) return fail("결제수단을 골라 주세요.");
      if (db.payActs.some(function (x) { return x.state === "대기" && x.deposit_ids.some(function (i) { return ids.indexOf(i) >= 0; }); })) return fail("이미 등록 요청 중인 입금이에요. 조금만 기다려 주세요.");
      var act = { id: "act-" + (++db.next), deposit_ids: ids, member_id: a.p_member, amount: tot, method: a.p_method, state: "대기", message: null, history_row: null, created_at: new Date().toISOString(), acked_at: null };
      db.payActs.push(act); save();
      return { ok: true, id: act.id };
    },
    admin_payment_kinds_set: function (a, uid) {
      if (uid) return fail("관리자만 할 수 있어요.");
      db.payKinds = (a.p_kinds || []).slice(); save();
      return { ok: true, kinds: db.payKinds };
    },
    payment_action_make: function (a, uid) {
      if (uid) return fail("관리자만 할 수 있어요.");
      db.payActs = db.payActs || [];
      var k = a.p_kind, g = a.p_args || {}, ids = g.deposit_ids || [];
      if (ids.length && db.payActs.some(function (x) { return x.state === "대기" && (x.deposit_ids || []).some(function (i) { return ids.indexOf(i) >= 0; }); })) return fail("이 입금은 다른 요청이 처리 중이에요. 조금만 기다려 주세요.");
      if ((k === "bill_send" || k === "bill_destroy") && db.payActs.some(function (x) { return x.state === "대기" && x.member_id === g.member_id && /^bill_/.test(x.kind || ""); })) return fail("이 학생의 청구서 요청이 처리 중이에요. 조금만 기다려 주세요.");
      var su = (payStuLast || []).filter(function (x) { return x.id === g.member_id; })[0] || {};
      if (k === "bill_send" && su.bill_state === "미결제") return fail("아직 결제 안 된 청구서가 있어요. 먼저 [청구서 파기]를 해 주세요.");
      if (k === "onsite_register") { // ⑤ 현장결제 등록 (체험): 12초 뒤 등록됨처럼
        var tdy = todayStr();
        if (!su.id) return fail("학생을 골라 주세요.");
        if (su.cycle_now < su.cycle_total && !(su.status === "신규 등록" && !su.cycle_now && !su.last_paid_on)) return fail("아직 " + su.cycle_now + "/" + su.cycle_total + "회입니다 · 회차를 다 채운 뒤에 등록할 수 있어요 (미리 받은 돈은 선납으로 따로 관리).");
        if (!(Number(g.amount) >= 10000 && Number(g.amount) <= 3000000)) return fail("금액은 10,000원 ~ 3,000,000원 사이로 적어 주세요.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(g.paid_date || "") || g.paid_date > tdy) return fail("결제일은 오늘까지만 고를 수 있어요.");
        if (g.paid_date < addDays(tdy, -45)) return fail("결제일이 45일보다 오래됐어요. 시트에서 등록해 주세요.");
        if (db.payActs.some(function (x) { return x.state === "대기" && x.member_id === g.member_id && (!x.kind || x.kind === "deposit_register" || x.kind === "onsite_register"); })) return fail("이 학생의 등록 요청이 처리 중이에요. 조금만 기다려 주세요.");
      }
      var amt = k === "bill_send" || k === "onsite_register" ? Number(g.amount) : k === "bill_destroy" ? su.unpaid_amount : null;
      var act = { id: "act-" + (++db.next), kind: k, deposit_ids: ids, member_id: k === "deposit_dismiss" ? null : g.member_id, amount: amt, method: null, payment_id: g.payment_id || null, note: g.note || null, paid_date: k === "onsite_register" ? g.paid_date : null,
        state: "대기", message: null, history_row: null, created_at: new Date().toISOString(), acked_at: null };
      db.payActs.push(act); save();
      return { ok: true, id: act.id };
    },
    payment_board: function (a, uid) {
      if (uid) return fail("관리자만 볼 수 있어요.");
      var t = todayStr(), d = function (n) { return addDays(t, -n); }, at = function (min) { return new Date(Date.now() - min * 60000).toISOString(); };
      var S = function (id, name, teacher, cn, ps, due, method, amt, o) {
        o = o || {};
        return { id: id, name: name, known: name != null, teacher: teacher, status: o.status || "재원", class_label: o.cls || "오디션반", cycle_now: cn, cycle_total: 4,
          pay_state: ps, due_since: due, default_method: method, default_amount: amt, bill_state: o.bill || "", bill_sent_on: o.billOn || null,
          notice_code: o.nc || "", notice_on: o.nOn || null, last_paid_on: o.paid || null, flags: o.flags || [] };
      };
      var students = [
        S("S900", "박하늘", "이수빈", 4, "결제 요청 필요", d(7), "계좌이체", 400000, { nc: "02", nOn: d(2), paid: d(35), flags: ["다시 안내 나감"] }),
        S("S903", "최유나", "안유정", 4, "결제 요청 필요", d(2), "카드결제", 440000, { bill: "미결제", billOn: d(1), nc: "07", nOn: d(1), paid: d(30), flags: ["카드 미결제"] }),
        S("S905", "김시우", "안유정", 4, "결제 요청 필요", d(1), "현장결제", 400000, { paid: d(29), flags: ["자동 안내 없음(현장결제)"] }),
        S("S901", "이하늘", "이수빈", 3, "다음 수업 후 결제 안내", null, "계좌이체", 400000, { paid: d(21), flags: ["선납 있음"] }),
        S("S902", "정다온", "최홍주", 3, "다음 수업 후 결제 안내", null, "", null, { cls: "취미반", paid: d(22), flags: ["자동 안내 없음(수단·금액 빈칸)"] }),
        S("S904", "한서윤", "안유정", 2, "진행 중", null, "계좌이체", 320000, { cls: "입시반", paid: d(12) }),
        S("S906", "강도윤", "이하섬", 1, "진행 중", null, "카드결제", 440000, { bill: "결제 완료", paid: d(5) }),
        S("S907", "윤서아", "이윤지", 1, "진행 중", null, "카드결제", 400000, { status: "신규 등록", paid: d(3), flags: ["새 회차 확인 필요"] }),
        S("S908", "오지안", "최홍주", 0, "진행 중", null, "현장결제", 360000, { status: "신규 등록", cls: "취미반" }),
        S("S999", null, "이윤지", 2, "진행 중", null, "계좌이체", 400000, { paid: d(9) })
      ];
      var by = {}; students.forEach(function (x) { by[x.id] = x; });
      var D = function (id, min, who, amt, state, mid, match, note) {
        var m = by[mid] || {};
        return { id: id, deposited_at: at(min), depositor: who, amount: amt, state: state, member_id: mid || null, member_match: match, note: note || "",
          name: m.name || null, known: !!m.name, teacher: m.teacher || null, cycle_now: m.cycle_now, cycle_total: m.cycle_total, default_amount: m.default_amount };
      };
      var deposits = [
        D("D1", 35, "박하늘", 400000, "미등록", "S900", "단일"),
        D("D2", 190, "최유나엄마", 400000, "미등록", "S903", "참고"),
        D("D3", 260, "이하늘", 400000, "선납 대기", "S901", "단일"),
        D("D4", 1500, "㈜새벽상사", 150000, "미등록", null, "없음"),
        D("D5", 4400, "㈜새벽상사", 250000, "미등록", null, "없음")
      ];
      var P = function (id, mid, method, amt, state, n, cash) {
        var m = by[mid] || {};
        return { id: id, member_id: mid, name: m.name || null, known: !!m.name, teacher: m.teacher || "", method: method, amount: amt, state: state,
          paid_on: state === "미결제" ? null : d(n), recorded_at: at(n * 1440), cash_receipt: cash || "" };
      };
      var payments = [
        P("P1", "S907", "현금영수증 발급", 400000, "결제 완료", 3, "발급 완료"), P("P2", "S906", "카드결제", 440000, "결제 완료", 5, "해당 없음"),
        P("P3", "S903", "카드결제", 440000, "미결제", 1, ""), P("P4", "S999", "현장결제", 400000, "결제 완료", 9, "발급 필요"),
        P("P5", "S904", "현금영수증 발급", 320000, "결제 완료", 12, "발급 완료"), P("P6", "S901", "현장결제", 400000, "결제 완료", 21, "해당 없음"),
        P("P7", "S902", "카드결제", 360000, "청구서 파기", 24, ""), P("P8", "S905", "현장결제", 400000, "결제 완료", 29, "해당 없음"),
        P("P9", "S903", "카드결제", 440000, "결제 완료", 30, "해당 없음"), P("P10", "S900", "현금영수증 발급", 400000, "결제 완료", 35, "발급 완료")
      ];
      var m0 = t.slice(0, 7), done = payments.filter(function (x) { return x.state === "결제 완료" && (x.paid_on || "").slice(0, 7) === m0; }), mm = {};
      done.forEach(function (x) { var k = mm[x.method] = mm[x.method] || { method: x.method, total: 0, count: 0 }; k.total += x.amount; k.count++; });
      // 입금 등록 요청 (체험): 12초 뒤 등록됨처럼, 금액이 기본 금액과 다르면 확인 필요로
      students.forEach(function (x) { var h = payments.filter(function (y) { return y.member_id === x.id && y.state === "결제 완료"; })[0]; x.last_method = h ? h.method : null; });
      db.payActs = db.payActs || [];
      db.payActs.forEach(function (a2) {
        if (a2.state !== "대기" || Date.now() - Date.parse(a2.created_at) < 12000) return;
        var su = by[a2.member_id] || {};
        if (a2.kind === "onsite_register") { // ⑤: 12초 뒤 등록됨 (미결제 청구서가 있으면 경고가 붙어 옴)
          a2.state = "등록됨"; a2.history_row = 450 + db.payActs.indexOf(a2); a2.acked_at = new Date().toISOString();
          a2.message = "현장결제 등록 · 새 회차 시작" + (su.bill_state === "미결제" ? " ⚠ 미결제 카드 청구서가 남아 있어요(파기해 주세요)" : "") + " (체험이라 실제로는 등록 안 돼요)";
          save(); return;
        }
        if (a2.kind && a2.kind !== "deposit_register") { // ②③④: 체험에서는 12초 뒤 모두 완료
          a2.state = "완료"; a2.acked_at = new Date().toISOString();
          a2.message = { deposit_dismiss: "해당 없음으로 표시", payer_register: "입금자명 등록", bill_send: "카드 청구서를 보냈습니다(" + a2.amount + "원) · 안내 알림톡 발송 (체험이라 실제로는 안 나가요)",
            bill_destroy: "청구서 파기", receipt_issue: "현금영수증 발급 (체험이라 실제로는 발급 안 돼요)" }[a2.kind];
          save(); return;
        }
        if (su.default_amount != null && su.default_amount !== a2.amount) { a2.state = "확인 필요"; a2.message = "금액이 기본 금액과 달라요 · 시트에서 확인해 주세요 (체험 화면 예시)"; }
        else { a2.state = "등록됨"; a2.history_row = 450 + db.payActs.indexOf(a2); a2.message = "결제 이력 등록 · 새 회차 시작" + (a2.method === "현금영수증 발급" ? " · 현금영수증은 아직 발급 전" : ""); }
        a2.acked_at = new Date().toISOString(); save();
      });
      var doneIds = {};
      db.payActs.forEach(function (a2) {
        var fin = a2.state === "등록됨" || a2.state === "완료";
        if (!fin) return;
        if (!a2.kind || a2.kind === "deposit_register" || a2.kind === "deposit_dismiss") (a2.deposit_ids || []).forEach(function (i) { doneIds[i] = 1; });
        if (a2.kind === "payer_register") deposits.forEach(function (x) { if (x.id === a2.deposit_ids[0]) { var m2 = by[a2.member_id] || {}; x.member_id = a2.member_id; x.member_match = "단일"; x.name = m2.name || null; x.known = !!m2.name; x.teacher = m2.teacher || null; x.cycle_now = m2.cycle_now; x.cycle_total = m2.cycle_total; x.default_amount = m2.default_amount; } });
        if (a2.kind === "bill_send" && by[a2.member_id]) { by[a2.member_id].bill_state = "미결제"; by[a2.member_id].bill_sent_on = t; by[a2.member_id].unpaid_amount = a2.amount; }
        if (a2.kind === "bill_destroy" && by[a2.member_id]) { by[a2.member_id].bill_state = "청구서 파기"; }
        if (a2.kind === "receipt_issue") payments.forEach(function (x) { if (x.id === a2.payment_id) x.cash_receipt = "발급 완료"; });
        if (a2.kind === "onsite_register" && by[a2.member_id]) {
          var so = by[a2.member_id]; so.cycle_now = 0; so.pay_state = "진행 중"; so.due_since = null; so.last_paid_on = a2.paid_date;
          payments.unshift({ id: "site:" + a2.id, member_id: a2.member_id, name: so.name, known: true, teacher: so.teacher, method: "현장결제", amount: a2.amount, state: "결제 완료", paid_on: a2.paid_date, recorded_at: a2.acked_at, cash_receipt: "해당 없음" });
        }
      });
      students.forEach(function (x) {
        if (x.unpaid_amount == null) { var u = payments.filter(function (y) { return y.member_id === x.id && y.state === "미결제"; })[0]; x.unpaid_amount = u ? u.amount : null; }
        x.prepaid = deposits.some(function (y) { return y.member_id === x.id && y.state === "선납 대기"; });
      });
      var ALLK = ["deposit_register", "deposit_dismiss", "payer_register", "bill_send", "bill_destroy", "receipt_issue", "onsite_register"];
      payStuLast = students; payHisLast = payments;
      deposits = deposits.filter(function (x) { return !doneIds[x.id]; });
      payActsLast = deposits;
      return { ok: true, today: t, generated_at: at(4), received_at: at(4), students: students, deposits: deposits, payments: payments,
        register: { on: (db.payKinds || ALLK).indexOf("deposit_register") >= 0, only: null, extra: [], test: [], kinds: db.payKinds || ALLK, kinds_set: db.payKinds || ALLK, "switch": true },
        actions: db.payActs.slice().sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; }).map(function (a2) { return Object.assign({ name: (by[a2.member_id] || {}).name || null }, a2); }),
        month: { label: m0, total: done.reduce(function (n, x) { return n + x.amount; }, 0), count: done.length,
          by: Object.keys(mm).map(function (k) { return mm[k]; }).sort(function (x, y) { return y.total - x.total; }) } };
    },
    admin_attendance_status: function () {
      attSync(); var l = attDb();
      return { ok: true, on: true, url_set: true, pull_set: true, pending: l.filter(function (x) { return x.rev > x.sync_rev; }).length, check: 0,
        profile_pending: profDb().edits.filter(function (x) { return x.state === "대기"; }).length, profile_check: 0,
        last_synced: l.length ? new Date(Math.max.apply(null, l.map(function (x) { return x.at; }))).toISOString() : null,
        payment_students: 9, payment_generated: new Date(Date.now() - 4 * 60000).toISOString(),
        payment_action_pending: (db.payActs || []).filter(function (x) { return x.state === "대기"; }).length, payment_action_check: (db.payActs || []).filter(function (x) { return x.state === "확인 필요"; }).length };
    },
    student_profile_view: function (a, uid) {
      var who = lrActor(uid); if (who.err) return fail("선생님 계정으로 로그인해 주세요.");
      profSync();
      var on = db.teachers.filter(function (t) { return t.name === "안유정" || t.name === "원장님"; });
      var t = who.adm ? (on.filter(function (x) { return x.id === +a.p_teacher; })[0] || on[0]) : who.t;
      if (!t || on.indexOf(t) < 0) return { ok: true, enabled: false, admin: who.adm, teachers: who.adm ? on.map(function (x) { return { id: x.id, name: x.name }; }) : [] };
      var d = profDb(), rows = d.rows.filter(function (r) { return r.teacher === t.name; });
      return { ok: true, enabled: true, link: true, admin: who.adm, teachers: who.adm ? on.map(function (x) { return { id: x.id, name: x.name }; }) : [],
        teacher: { id: t.id, name: t.name }, trial: false,
        missing_reason: rows.filter(function (r) { return (r.status === "휴원" || r.status === "종료") && r.reason_written === false; }).length,
        items: rows.map(function (r) {
          var e = d.edits.filter(function (x) { return x.member === r.member; }).slice(-1)[0];
          return { member: r.member, name: r.name, birth: demoBirth(r.member), status: r.status, day1: r.day1, day2: r.day2, time1: r.time1, time2: r.time2, class_kind: r.class_kind,
            class_label: r.class_label, memo: r.memo, cycle_now: r.cycle_now, reason_written: r.reason_written, synced_at: new Date(Date.now() - 3600000).toISOString(), why: null, edit: profEditJson(e) };
        }) };
    },
    member_birth_set: function (a) {
      if (a.p_year != null && !(a.p_year >= 1940 && a.p_year <= new Date().getFullYear())) return fail("출생연도는 2012처럼 네 자리로 적어주세요.");
      db.births = db.births || {}; db.births[a.p_member] = a.p_year; save();
      return { ok: true, birth: a.p_year };
    },
    student_profile_save: function (a, uid) {
      var who = lrActor(uid); if (who.err) return fail("선생님 계정으로 로그인해 주세요.");
      profSync();
      var d = profDb(), t = who.adm ? db.teachers.filter(function (x) { return x.id === +a.p_teacher; })[0] : who.t;
      var r = d.rows.filter(function (x) { return x.member === a.p_member; })[0];
      if (!t || !r || r.teacher !== t.name) return fail("내 반 학생이 아니에요.");
      if (d.edits.some(function (x) { return x.member === r.member && x.state === "대기"; })) return fail("앞의 변경이 반영된 뒤에 다시 고쳐 주세요.");
      var ch = {}, src = a.p_changes || {}, said = String(a.p_said || "").trim(), guess = String(a.p_guess || "").trim(), bad = null;
      Object.keys(src).forEach(function (k) {
        var v = String(src[k] == null ? "" : src[k]).trim(), cur = r[k] || "";
        if (v === cur || bad) return;
        if (k === "status") {
          if (v === "재원" || v === "신규 등록") bad = "복귀는 관리자에게 말씀해 주세요. (결제 · 회차를 같이 되살려야 해요)";
          else if (!(((cur === "신규 등록" || cur === "재원") && (v === "휴원" || v === "종료")) || (cur === "휴원" && v === "종료"))) bad = "지금 상태에서는 " + v + "(으)로 바꿀 수 없어요. 관리자에게 말씀해 주세요.";
        } else if (k === "day1") { if ("월화수목금토일".indexOf(v) < 0 || v.length !== 1) bad = "요일을 골라 주세요."; }
        else if (k === "time1") { if (!/^(09|1[0-9]|2[0-2]):[0-5]0$/.test(v) && v !== "23:00") bad = "시작시간은 09:00 ~ 23:00, 10분 단위로 골라 주세요."; }
        else if (k === "class_kind") { if (["오디션", "입시", "취미", "심화", "전문", "온라인", "기타"].indexOf(v) < 0) bad = "수업구분을 골라 주세요."; }
        else if (k === "memo") { if (v.length > 300) bad = "메모는 300자까지 쓸 수 있어요."; }
        else bad = k === "day2" || k === "time2" ? "주 2회 변경은 관리자에게 말씀해 주세요." : "고칠 수 없는 칸이에요.";
        if (!bad) ch[k] = { from: cur, to: v };
      });
      if (bad) return fail(bad);
      if (said.length > 500 || guess.length > 500) return fail("사유는 칸마다 500자까지 쓸 수 있어요.");
      if (ch.status) { if (!said) return fail("학생(학부모)이 말한 이유를 적어 주세요."); }
      else if (!Object.keys(ch).length) {
        if (!said) return fail("바뀐 것이 없어요.");
        if (r.status !== "휴원" && r.status !== "종료") return fail("사유는 휴원 · 종료 학생에게만 적을 수 있어요.");
        if (r.reason_written !== false) return fail("이미 사유가 적혀 있어요. 고칠 일은 시트에서 해 주세요.");
      } else { said = ""; guess = ""; }
      var e = { id: "demo-prof-" + (d.seq++), member: r.member, changes: ch, said: said || null, guess: guess || null, state: "대기", at: Date.now(), by: who.adm ? "관리자" : t.name };
      d.edits.push(e); save();
      return { ok: true, edit: profEditJson(e), reason_only: !Object.keys(ch).length };
    },
    admin_attendance_ping: function () { return { ok: true }; },
    // 담당 학생 맨 위: 미결제 학생 (3일 안 레슨) + 받은 바꾸기 요청 (2027-01-02, 체험용 값)
    teacher_today: function (a, uid) {
      lrSeed();
      var t = myTeacher(uid), today = nowKst().today;
      if (!t) return fail("선생님 연결이 필요해요.");
      var mine = db.members.filter(function (m) { return m.status === "재원" && teaches(t, m.id); }).slice(0, 3), left = [0, 1, 3], cls = ["오디션반", "입시반", "취미반"], tm = ["18:10", "17:00", "16:30"];
      return { ok: true, at: new Date().toISOString(), stale: false, swaps: lrSwaps({ t: t, adm: false, dir: false }).filter(function (x) { return x.dir === "in"; }).length,
        unpaid: mine.map(function (m, i) { return { id: m.id, name: m.name, "class": cls[i], day: addDays(today, left[i]), left: left[i], start: tm[i], paid_in: i === 1 }; }) };
    },
    lesson_room_swap: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err || !(who.adm || who.dir || db.lr.open)) return fail("선생님 · 관리자만 할 수 있어요.");
      var get = function (id) { return db.lr.bookings.filter(function (x) { return x.id === id && x.status === "확정"; })[0]; }, x = get(a.p_a), y = get(a.p_b);
      if (!x || !y || x === y) return fail("이미 취소됐거나 없는 예약이에요. 새로고침해 주세요.");
      if (!who.adm && x.teacher !== who.t.id) return fail("내 수업만 바꿀 수 있어요.");
      var direct = who.adm || y.teacher === who.t.id, keep = JSON.stringify(db.lr);
      var r = lrSwapDo(x, a.p_a_day, y, a.p_b_day, a.p_mode);
      if (r.err) { db.lr = JSON.parse(keep); return fail(r.err); }
      if (direct) { save(); return { ok: true, done: true, a: r.a, b: r.b, skips: 0 }; }
      db.lr = JSON.parse(keep); db.lr.swaps = db.lr.swaps || [];
      db.lr.swaps.push({ id: db.lr.next++, a: x.id, ad: a.p_a_day, b: y.id, bd: a.p_b_day, mode: a.p_mode, from: x.teacher, to: y.teacher, memo: a.p_memo || null, state: "대기" });
      save();
      return { ok: true, done: false, request: db.lr.next - 1 };
    },
    lesson_swap_decide: function (a, uid) {
      lrSeed();
      var who = lrActor(uid), r = (db.lr.swaps || []).filter(function (x) { return x.id === a.p_id && x.state === "대기"; })[0];
      if (who.err || !r) return fail("이미 처리된 요청이에요.");
      if (!a.p_yes) { r.state = "거절"; save(); return { ok: true, status: "거절" }; }
      if (!who.dir && who.t.id !== r.to) return fail("상대 선생님이 수락해야 바뀌어요.");
      var get = function (id) { return db.lr.bookings.filter(function (x) { return x.id === id && x.status === "확정"; })[0]; }, keep = JSON.stringify(db.lr);
      var z = get(r.a) && get(r.b) ? lrSwapDo(get(r.a), r.ad, get(r.b), r.bd, r.mode) : { err: "요청한 뒤에 수업 시간이 바뀌었어요. 다시 요청해 주세요." };
      if (z.err) { db.lr = JSON.parse(keep); return fail(z.err); }
      r.state = "수락"; save();
      return { ok: true, status: "수락" };
    },
    lesson_room_view: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err) return fail(who.err);
      var can = who.adm || who.dir || !!db.lr.open;
      var today = nowKst().today, from = lrDate(a.p_from) || today, n = Math.min(Math.max(Number(a.p_days) || 7, 1), 14), items = [];
      for (var i = 0; i < n; i++) {
        var d = addDays(from, i);
        db.lr.bookings.forEach(function (b) {
          if (b.status !== "확정" || b.weekday !== wdOf(d) || b.first > d || (b.last && b.last < d)) return;
          if (db.lr.skips.some(function (k) { return k.id === b.id && k.day === d; })) return;
          var mine = !!(who.t && b.teacher === who.t.id), see = who.dir || mine, tt = db.teachers.filter(function (x) { return x.id === b.teacher; })[0];
          items.push({ id: b.id, room: b.room, kind: b.kind, date: d, start: hhmm(b.st), end: hhmm(b.en), st: b.st, en: b.en, mine: mine, edit: can && (who.adm || mine),
            name: see ? b.name : null, member: see ? b.member : null, teacher: see && tt ? tt.name : null, memo: see ? b.memo : null, first: b.first, last: b.last, source: b.source });
        });
      }
      items.sort(function (x, y) { return x.date === y.date ? (x.room === y.room ? x.st - y.st : x.room < y.room ? -1 : 1) : x.date < y.date ? -1 : 1; });
      return { ok: true, today: today, from: from, days: n, admin: who.adm, director: who.dir, me: who.t ? who.t.name : null, open: !!db.lr.open, can_edit: can, swaps: can ? lrSwaps(who) : [],
        rooms: LR_ROOMS.map(function (r, i) { return { id: i + 1, name: r }; }), items: items,
        students: !can ? [] : db.members.filter(function (m) { return (m.status === "재원" || m.status === "외부") && (who.adm || teaches(who.t, m.id)); })
          .map(function (m) { var d = /담당\s*([^\s·,]+)/.exec(m.memo || ""); return { id: m.id, name: m.name, teacher: d ? d[1] : null }; }),
        // 정규 레슨실 예약이 없는 재원생 (선생님 = 내 담당만)
        auto_ends: !who.dir ? [] : [
          { id: 1, at: new Date(Date.now() - 2 * 86400000).toISOString(), member: "S903", name: "강도윤", teacher: "이하섬", room: "A2", kind: "정규", weekday: 2,
            start: "18:00", end: "18:50", first: addDays(today, -60), action: "정규 종료", new_last: addDays(today, -3), reason: "퇴원 보관으로 자동 종료", status: "종료" },
          { id: 2, at: new Date(Date.now() - 2 * 86400000).toISOString(), member: "S903", name: "강도윤", teacher: "이하섬", room: "A1", kind: "보강", weekday: 5,
            start: "15:00", end: "15:50", first: addDays(today, 3), action: "취소", new_last: null, reason: "퇴원 보관으로 자동 종료", status: "종료" },
          { id: 3, at: new Date(Date.now() - 6 * 86400000).toISOString(), member: "S905", name: "윤하린", teacher: "이수빈", room: "A3", kind: "정규", weekday: 4,
            start: "20:00", end: "20:50", first: addDays(today, -40), action: "정규 종료", new_last: addDays(today, -7), reason: "휴원 보관으로 자동 종료", status: "재원" }],
        skipped: !who.dir ? [] : (db.lr.missSkip || []).map(function (id) {
          var m = db.members.filter(function (x) { return x.id === id; })[0] || { id: id, name: id }, d = /담당\s*([^\s·,]+)/.exec(m.memo || "");
          return { id: id, name: m.name, teacher: d ? d[1] : null, memo: null, status: m.status };
        }),
        missing: db.members.filter(function (m) {
          return m.status === "재원" && m.id !== "DEMO" && (who.dir || teaches(who.t, m.id)) && (db.lr.missSkip || []).indexOf(m.id) < 0
            && !db.lr.bookings.some(function (b) { return b.member === m.id && b.status === "확정" && b.kind === "정규" && (!b.last || b.last >= today); });
        }).map(function (m) {
          var d = /담당\s*([^\s·,]+)/.exec(m.memo || "");
          return { id: m.id, name: m.name, teacher: d ? d[1] : null,
            makeup: db.lr.bookings.some(function (b) { return b.member === m.id && b.status === "확정" && b.kind === "보강" && b.first >= today; }), ended: null };
        }) };
    },
    lesson_missing_skip_set: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err || !who.dir) return fail("관리자 · 원장님만 할 수 있어요.");
      var m = db.members.filter(function (x) { return x.id === a.p_member; })[0];
      if (!m) return fail("학생을 찾을 수 없어요.");
      db.lr.missSkip = (db.lr.missSkip || []).filter(function (id) { return id !== m.id; });
      if (a.p_skip) db.lr.missSkip.push(m.id);
      save();
      return { ok: true, skip: !!a.p_skip, name: m.name };
    },
    teacher_free: function (a, uid) {
      lrSeed(); hoursSeed();
      var who = lrActor(uid);
      if (who.err) return fail(who.err);
      var n = nowKst(), today = n.today, days = Math.min(Math.max(Number(a.p_days) || 14, 1), 28);
      var list = db.teachers.filter(function (t) { return t.active && ["양유경", "오은지"].indexOf(t.name) < 0 && (who.dir || (who.t && t.id === who.t.id)) && (!a.p_teacher || t.id === a.p_teacher); })
        .sort(function (x, y) { return x.name === "원장님" ? -1 : y.name === "원장님" ? 1 : x.name < y.name ? -1 : 1; });
      return { ok: true, today: today, director: who.dir, me: who.t ? who.t.id : null, teachers: list.map(function (t) {
        var h = db.thours[t.id];
        var lessonsAt = function (o) {
          return db.lr.bookings.filter(function (b) { return b.teacher === t.id && b.status === "확정" && b.weekday === wdOf(o.day) && b.first <= o.day && (!b.last || b.last >= o.day)
            && !db.lr.skips.some(function (k) { return k.id === b.id && k.day === o.day; }) && b.st < (o.e == null ? 1440 : o.e) && (o.s == null ? 0 : o.s) < b.en; }).length;
        };
        var offOut = function (o) { return { id: o.id, day: o.day, wd: wdOf(o.day), start: o.s == null ? null : hhmm(o.s), end: o.e == null ? null : hhmm(o.e), memo: o.memo, by: o.by, lessons: lessonsAt(o) }; };
        return { id: t.id, name: t.name, set: !!h, hours: h ? [0, 1, 2, 3, 4, 5, 6].map(function (w) { return h[w]; }) : [], updated: null,
          offs: (db.toffs || []).filter(function (o) { return o.teacher === t.id && o.day >= today && o.day <= addDays(today, 60); })
            .sort(function (x, y) { return x.day < y.day ? -1 : x.day > y.day ? 1 : (x.s || 0) - (y.s || 0); }).map(offOut),
          weekly: [1, 2, 3, 4, 5, 6, 0].map(function (w) {
            var work = workOf(t.id, w), busy = db.lr.bookings.filter(function (b) { return b.teacher === t.id && b.status === "확정" && b.kind === "정규" && b.weekday === w && (!b.last || b.last >= today); })
              .map(function (b) { return [b.st, b.en]; });
            return { wd: w, off: !work.length, free: freeOf(work, busy) };
          }),
          days: Array.from({ length: days }, function (_, i) {
            var d = addDays(today, i), w = wdOf(d), work = workOf(t.id, w);
            var busy = db.lr.bookings.filter(function (b) { return b.teacher === t.id && b.status === "확정" && b.weekday === w && b.first <= d && (!b.last || b.last >= d)
              && !db.lr.skips.some(function (k) { return k.id === b.id && k.day === d; }); }).map(function (b) { return [b.st, b.en]; });
            if (d === today) busy.push([0, Math.max(n.min, 1)]);
            var offs = offsOf(t.id, d);
            offs.forEach(function (o) { busy.push([o.s == null ? 0 : o.s, o.e == null ? 1440 : o.e]); });
            return { date: d, wd: w, off: !work.length || offs.some(function (o) { return o.s == null; }), offs: offs.map(function (o) { return { id: o.id, start: o.s == null ? null : hhmm(o.s), end: o.e == null ? null : hhmm(o.e), memo: o.memo }; }), free: freeOf(work, busy) };
          }) };
      }) };
    },
    teacher_off_add: function (a, uid) {
      lrSeed(); hoursSeed();
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 할 수 있어요.");
      var tid = a.p_teacher || (who.t && who.t.id), today = nowKst().today;
      if (!who.dir && tid !== (who.t && who.t.id)) return fail("내 휴무만 넣을 수 있어요.");
      var d = lrDate(a.p_day);
      if (!d) return fail("날짜를 골라 주세요.");
      if (d < today) return fail("지난 날짜는 넣을 수 없어요.");
      var s0 = a.p_start ? toMin(a.p_start) : null, e0 = a.p_end ? toMin(a.p_end) : null;
      if ((s0 == null) !== (e0 == null)) return fail("시작과 끝을 둘 다 고르거나, 하루 종일로 골라 주세요.");
      if (s0 != null && s0 >= e0) return fail("끝 시간이 시작보다 늦어야 해요 (10분 단위).");
      db.toffs = db.toffs || []; db.toffNext = (db.toffNext || 0) + 1;
      var o = { id: db.toffNext, teacher: tid, day: d, s: s0, e: e0, memo: (a.p_memo || "").trim() || null, by: who.adm ? "관리자" : who.t.name };
      db.toffs.push(o); save();
      var n = db.lr.bookings.filter(function (b) { return b.teacher === tid && b.status === "확정" && b.weekday === wdOf(d) && b.first <= d && (!b.last || b.last >= d)
        && b.st < (e0 == null ? 1440 : e0) && (s0 == null ? 0 : s0) < b.en; }).length;
      return { ok: true, id: o.id, lessons: n };
    },
    teacher_off_delete: function (a, uid) {
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 할 수 있어요.");
      var o = (db.toffs || []).filter(function (x) { return x.id === a.p_id; })[0];
      if (!o) return fail("이미 지워졌어요. 새로고침해 주세요.");
      if (!who.dir && o.teacher !== (who.t && who.t.id)) return fail("내 휴무만 지울 수 있어요.");
      db.toffs = db.toffs.filter(function (x) { return x !== o; }); save();
      return { ok: true };
    },
    teacher_hours_save: function (a, uid) {
      lrSeed(); hoursSeed();
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 할 수 있어요.");
      var tid = a.p_teacher || (who.t && who.t.id);
      if (!who.dir && tid !== (who.t && who.t.id)) return fail("내 근무 시간만 고칠 수 있어요.");
      var rows = {}, WDN = ["일", "월", "화", "수", "목", "금", "토"];
      for (var w = 0; w < 7; w++) rows[w] = { wd: w, s1: null, e1: null, s2: null, e2: null, memo: null };
      for (var i = 0; i < (a.p_rows || []).length; i++) {
        var r = a.p_rows[i], s1 = r.s1 || null, e1 = r.e1 || null, s2 = r.s2 || null, e2 = r.e2 || null;
        if (!s1 && s2) { s1 = s2; e1 = e2; s2 = e2 = null; }
        if (!!s1 !== !!e1 || !!s2 !== !!e2) return fail(WDN[r.wd] + "요일: 시작과 끝을 둘 다 골라 주세요.");
        if ((s1 && toMin(s1) >= toMin(e1)) || (s2 && toMin(s2) >= toMin(e2))) return fail(WDN[r.wd] + "요일: 끝 시간이 시작보다 늦어야 해요.");
        if (s2 && toMin(e1) > toMin(s2)) return fail(WDN[r.wd] + "요일: 두 번째 구간은 첫 번째가 끝난 뒤로 골라 주세요.");
        rows[r.wd] = { wd: r.wd, s1: s1, e1: e1, s2: s2, e2: e2, memo: (r.memo || "").trim().slice(0, 200) || null };
      }
      db.thours[tid] = rows; save();
      return { ok: true };
    },
    admin_lesson_rooms_set: function (a, uid) {
      if (uid) return fail("관리자만 할 수 있어요.");
      lrSeed(); db.lr.open = !!a.p_open; save();
      return { ok: true, open: db.lr.open };
    },
    lesson_room_book: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 예약할 수 있어요.");
      if (!(who.adm || who.dir || db.lr.open)) return fail("레슨실 예약은 아직 준비 중이에요.");
      if (["정규", "보강", "촬영"].indexOf(a.p_kind) < 0) return fail("정규 수업 · 보강 수업 · 촬영 중에 골라주세요.");
      if (LR_ROOMS.indexOf(a.p_room) < 0) return fail("레슨실을 골라주세요.");
      var shot = a.p_kind === "촬영", m = shot ? { id: null, name: "촬영", status: "재원", memo: "" } : db.members.filter(function (x) { return x.id === a.p_member; })[0];
      if (!m) return fail("학생을 골라주세요.");
      if (m.status !== "재원" && m.status !== "외부") return fail(m.name + " 학생은 지금 " + m.status + " 상태라 예약할 수 없어요.");
      if (!shot && !who.adm && !teaches(who.t, m.id)) return fail("내 담당 학생만 예약할 수 있어요.");
      var d = lrDate(a.p_date), today = nowKst().today;
      if (!d) return fail("날짜를 골라주세요.");
      if (d < today) return fail("지난 날짜는 예약할 수 없어요.");
      if (diffDays(today, d) > 365) return fail("1년 안의 날짜만 예약할 수 있어요.");
      var u = a.p_kind === "정규" ? lrDate(a.p_until) : d;
      if (u && u < d) return fail("마지막 날짜는 첫 수업 날보다 뒤여야 해요.");
      var tm = lrTime(a.p_start, a.p_minutes);
      if (tm.err) return fail(tm.err);
      if (d === today && tm.st <= nowKst().min) return fail("이미 지난 시간은 예약할 수 없어요.");
      if (a.p_memo && a.p_memo.length > 500) return fail("메모는 500자까지예요.");
      var dm = /담당\s*([^\s·,]+)/.exec(m.memo || ""), tt = dm && db.teachers.filter(function (x) { return x.name === dm[1]; })[0];
      var tid = who.t && (shot || teaches(who.t, m.id)) ? who.t.id : tt ? tt.id : null;
      var c = lrClash(a.p_room, m.id, tid, wdOf(d), d, u, tm.st, tm.en, null, who);
      if (c) return fail("겹치는 예약이 있어요: " + c);
      if (a.p_kind === "보강" && tid) { var oh = lrOffHit(tid, d, tm.st, tm.en); if (oh) return fail(oh); }
      var id = db.lr.next++;
      db.lr.bookings.push({ id: id, room: a.p_room, member: m.id, name: m.name, teacher: tid,
        kind: a.p_kind, weekday: wdOf(d), first: d, last: u, st: tm.st, en: tm.en, status: "확정", memo: (a.p_memo || "").trim() || null, source: "site" });
      save();
      return { ok: true, id: id };
    },
    lesson_room_cancel: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 할 수 있어요.");
      if (!(who.adm || who.dir || db.lr.open)) return fail("레슨실 예약은 아직 준비 중이에요. 바꿀 일은 원장님 · 실장님께 말씀해 주세요.");
      var b = db.lr.bookings.filter(function (x) { return x.id === a.p_id && x.status === "확정"; })[0];
      if (!b) return fail("이미 취소됐거나 없는 예약이에요. 새로고침해 주세요.");
      if (!who.adm && !(who.t && b.teacher === who.t.id)) return fail("내 예약만 취소할 수 있어요.");
      var nk = nowKst(), today = nk.today;
      if (b.kind !== "정규") {
        if (b.first < today) return fail("지난 보강은 취소할 수 없어요.");
        if (b.first === today && b.st <= nk.min) return fail("이미 시작한 보강은 취소할 수 없어요.");
        b.status = "취소"; save(); return { ok: true, done: "all" };
      }
      var keep = b.weekday === wdOf(today) && b.first <= today && (!b.last || b.last >= today) && b.st <= nk.min;
      if (a.p_mode === "all") {
        if (b.first > today || (b.first === today && !keep)) { b.status = "취소"; save(); return { ok: true, done: "all" }; }
        if (b.last && b.last < today) return fail("이미 끝난 정규 수업이에요.");
        b.last = keep ? today : addDays(today, -1); save(); return { ok: true, done: "ended", last: b.last };
      }
      var d = lrDate(a.p_on);
      if (d && d < today) return fail("지난 수업은 바꿀 수 없어요.");
      if (!d || wdOf(d) !== b.weekday || d < b.first || (b.last && d > b.last)) return fail("그날은 이 정규 수업이 있는 날이 아니에요.");
      if (a.p_mode === "once") {
        if (d === today && keep) return fail("오늘 수업은 이미 시작해서 뺄 수 없어요.");
        db.lr.skips.push({ id: b.id, day: d }); save(); return { ok: true, done: "once" };
      }
      if (a.p_mode === "from") { if (d === today && keep) d = addDays(today, 1); if (d <= b.first) b.status = "취소"; else b.last = addDays(d, -1); save(); return { ok: true, done: "from" }; }
      return fail("취소 방법을 골라주세요.");
    },
    lesson_room_move: function (a, uid) {
      lrSeed();
      var who = lrActor(uid);
      if (who.err) return fail("선생님 · 관리자만 할 수 있어요.");
      if (!(who.adm || who.dir || db.lr.open)) return fail("레슨실 예약은 아직 준비 중이에요. 바꿀 일은 원장님 · 실장님께 말씀해 주세요.");
      var b = db.lr.bookings.filter(function (x) { return x.id === a.p_id && x.status === "확정"; })[0];
      if (!b) return fail("이미 취소됐거나 없는 예약이에요. 새로고침해 주세요.");
      if (!who.adm && !(who.t && b.teacher === who.t.id)) return fail("내 예약만 옮길 수 있어요.");
      if (LR_ROOMS.indexOf(a.p_room) < 0) return fail("레슨실을 골라주세요.");
      var d = lrDate(a.p_date), now = nowKst();
      if (!d) return fail("새 날짜를 골라주세요.");
      if (d < now.today) return fail("지난 날짜로는 옮길 수 없어요.");
      var tm = lrTime(a.p_start, a.p_minutes);
      if (tm.err) return fail(tm.err);
      if (d === now.today && tm.st <= now.min) return fail("이미 지난 시간으로는 옮길 수 없어요.");
      var c, id;
      if (b.kind !== "정규") {
        if (b.first < now.today) return fail("지난 보강은 옮길 수 없어요.");
        if (b.first === now.today && b.st <= now.min) return fail("이미 시작한 보강은 옮길 수 없어요.");
        c = lrClash(a.p_room, b.member, b.teacher, wdOf(d), d, d, tm.st, tm.en, b.id, who);
        if (c) return fail("겹치는 예약이 있어요: " + c);
        if (b.teacher && lrOffHit(b.teacher, d, tm.st, tm.en)) return fail(lrOffHit(b.teacher, d, tm.st, tm.en));
        b.room = a.p_room; b.weekday = wdOf(d); b.first = b.last = d; b.st = tm.st; b.en = tm.en; save();
        return { ok: true, id: b.id };
      }
      if (a.p_mode === "once") {
        var o = lrDate(a.p_on);
        if (!o || wdOf(o) !== b.weekday || o < b.first || (b.last && o > b.last)) return fail("옮길 수업 날짜가 이 정규 수업 날이 아니에요.");
        if (o < now.today) return fail("지난 수업은 옮길 수 없어요.");
        if (o === now.today && b.st <= now.min) return fail("오늘 수업은 이미 시작해서 옮길 수 없어요.");
        db.lr.skips.push({ id: b.id, day: o });
        c = lrClash(a.p_room, b.member, b.teacher, wdOf(d), d, d, tm.st, tm.en, null, who);
        if (c) { db.lr.skips.pop(); return fail("겹치는 예약이 있어요: " + c); }
        if (b.teacher && lrOffHit(b.teacher, d, tm.st, tm.en)) { db.lr.skips.pop(); return fail(lrOffHit(b.teacher, d, tm.st, tm.en)); }
        id = db.lr.next++;
        db.lr.bookings.push({ id: id, room: a.p_room, member: b.member, name: b.name, teacher: b.teacher, kind: "보강", weekday: wdOf(d), first: d, last: d,
          st: tm.st, en: tm.en, status: "확정", memo: Number(o.slice(5, 7)) + "/" + Number(o.slice(8)) + " 정규에서 옮김", source: b.source });
        save();
        return { ok: true, id: id };
      }
      if (a.p_mode === "from") {
        if (b.last && b.last < d) return fail("이 정규 수업은 " + Number(b.last.slice(5, 7)) + "/" + Number(b.last.slice(8)) + "에 끝나서 그 뒤로는 옮길 수 없어요. 새 예약으로 넣어주세요.");
        c = lrClash(a.p_room, b.member, b.teacher, wdOf(d), d, b.last, tm.st, tm.en, b.id, who);
        if (c) return fail("겹치는 예약이 있어요: " + c);
        var keep = b.last && b.last >= d ? b.last : null;
        var cut = lrDate(a.p_on) && lrDate(a.p_on) < d ? lrDate(a.p_on) : d;
        if (cut < now.today) cut = now.today;
        if (cut === now.today && b.st <= now.min) cut = addDays(now.today, 1);
        if (cut <= b.first) b.status = "취소"; else if (!b.last || b.last >= cut) b.last = addDays(cut, -1);
        id = db.lr.next++;
        db.lr.bookings.push({ id: id, room: a.p_room, member: b.member, name: b.name, teacher: b.teacher, kind: "정규", weekday: wdOf(d), first: d, last: keep,
          st: tm.st, en: tm.en, status: "확정", memo: b.memo, source: b.source });
        save();
        return { ok: true, id: id };
      }
      return fail("옮기는 방법을 골라주세요.");
    },
    teacher_rooms: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("승인된 선생님만 예약할 수 있어요.");
      var s = db.settings, n = nowKst(), d = a.p_date || n.today, ahead = diffDays(n.today, d);
      if (isNaN(ahead) || ahead < 0 || ahead > 365) return fail("오늘부터 1년 안의 날짜를 골라주세요.");
      return {
        ok: true, date: d, today: n.today, last: addDays(n.today, 365), now: ahead === 0 ? n.min : null, unit: s.unit_min, maxHours: s.max_minutes / 60,
        rooms: db.rooms.filter(function (r) { return r.active; }).sort(function (x, y) { return x.sort - y.sort || x.id - y.id; }).map(function (r) {
          var free = [];
          for (var g = s.open_min; g + s.unit_min <= s.close_min; g += s.unit_min) {
            if (ahead === 0 && g <= n.min) continue;
            if (!live().some(function (b) { return b.room_id === r.id && b.day === d && b.start_min < g + s.unit_min && g < b.end_min; })) free.push(hhmm(g));
          }
          return { name: r.name, type: r.kind, free: free };
        }),
        mine: live().filter(function (b) { return b.teacher_id === t.id && (b.day > n.today || (b.day === n.today && b.end_min > n.min)); })
          .sort(function (x, y) { return x.day === y.day ? x.start_min - y.start_min : (x.day < y.day ? -1 : 1); })
          .map(function (b) { return { id: b.id, room: room(b.room_id).name, date: b.day, start: hhmm(b.start_min), end: hhmm(b.end_min) }; })
      };
    },
    teacher_booking_create: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("승인된 선생님만 예약할 수 있어요.");
      var s = db.settings, n = nowKst(), d = a.p_date, ahead = diffDays(n.today, d);
      if (isNaN(ahead)) return fail("날짜 형식이 올바르지 않습니다.");
      if (ahead < 0) return fail("지난 날짜는 예약할 수 없습니다.");
      if (ahead > 365) return fail("1년 안의 날짜만 예약할 수 있어요.");
      var r = db.rooms.filter(function (x) { return x.name === a.p_room && x.active; })[0];
      if (!r) return fail("선택한 연습실을 찾을 수 없습니다.");
      var st = toMin(a.p_start), h = Number(a.p_hours);
      if (st == null || !(h >= 1)) return fail("시간을 골라주세요.");
      if (h * 60 > s.max_minutes) return fail("한 번에 최대 " + s.max_minutes / 60 + "시간까지 예약할 수 있어요. 더 필요하면 이어서 한 번 더 예약해주세요.");
      var en = st + h * 60;
      if (en > s.close_min) return fail("운영 시간 안에서만 예약할 수 있습니다.");
      if (ahead === 0 && st <= n.min) return fail("이미 시작한 시간이에요. 다음 시간부터 예약할 수 있어요.");
      var sameDay = live().filter(function (b) { return b.day === d; });
      if (sameDay.some(function (b) { return b.teacher_id === t.id && b.start_min < en && st < b.end_min; })) return fail("같은 시간에 이미 다른 방을 예약하셨어요.");
      if (sameDay.some(function (b) { return b.room_id === r.id && b.start_min < en && st < b.end_min; })) return fail("그 시간에 이미 예약이 있어요. 다른 시간을 골라주세요.");
      var b = { id: ++db.next, room_id: r.id, member_id: null, teacher_id: t.id, day: d, start_min: st, end_min: en, status: "확정", memo: t.name + " 선생님" };
      db.bookings.push(b);
      save();
      return { ok: true, booking: { id: b.id, room: r.name, date: d, start: hhmm(st), end: hhmm(en) } };
    },
    teacher_booking_cancel: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("승인된 선생님만 취소할 수 있어요.");
      var n = nowKst();
      var b = live().filter(function (x) { return x.id === a.p_booking && x.teacher_id === t.id; })[0];
      if (!b) return fail("취소할 예약을 찾을 수 없습니다.");
      if (b.day < n.today || (b.day === n.today && b.start_min <= n.min)) return fail("이미 시작한 예약은 취소할 수 없어요. 학원에 연락해주세요.");
      b.status = "취소"; b.memo = (b.memo ? b.memo + " / " : "") + "선생님 취소";
      save();
      return { ok: true, cancelled: b.id };
    },
    // 선생님 화면 (teacher.html)
    teacher_me: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      var t = myTeacher(uid);
      if (!t) {
        var r = db.teacher_requests.filter(function (x) { return x.user_id === uid; })[0];
        return { ok: true, linked: false, request: r ? { name: r.name, status: r.status } : null,
          names: db.teachers.filter(function (x) { return x.active; }).map(function (x) { return x.name; }).sort() };
      }
      return { ok: true, linked: true, name: t.name, students: db.members.filter(function (m) { return teaches(t, m.id); })
        .map(function (m) {
          var last = db.lesson_notes.filter(function (n) { return n.member_id === m.id; }).map(function (n) { return n.lesson_date; }).sort().pop() || null;
          return { id: m.id, name: m.name, status: m.status, birth: demoBirth(m.id), last: last };
        }).sort(function (x, y) { return x.name < y.name ? -1 : 1; }) };
    },
    teacher_request: function (a, uid) {
      if (!uid) return fail("카카오 로그인이 필요해요.");
      if (!db.teachers.some(function (x) { return x.name === a.p_name && x.active; })) return fail("선생님 이름을 골라주세요.");
      var r = db.teacher_requests.filter(function (x) { return x.user_id === uid; })[0];
      if (!r) { r = { id: ++db.next, user_id: uid, kakao_name: "체험 카카오" }; db.teacher_requests.push(r); }
      Object.assign(r, { name: a.p_name, status: "대기", teacher_id: null, created_at: new Date().toISOString(), decided_at: null });
      save();
      return { ok: true };
    },
    teacher_student: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님으로 연결된 계정만 볼 수 있어요.");
      if (!teaches(t, a.p_member)) return fail("담당 학생만 볼 수 있어요.");
      var m = db.members.filter(function (x) { return x.id === a.p_member; })[0];
      return { ok: true, student: { id: m.id, name: m.name, status: m.status, birth: demoBirth(m.id) },
        notes: db.lesson_notes.filter(function (n) { return n.member_id === m.id; })
          .sort(function (x, y) { return x.lesson_date < y.lesson_date ? 1 : x.lesson_date > y.lesson_date ? -1 : y.id - x.id; })
          .map(function (n) { return { id: n.id, date: n.lesson_date, teacher: n.teacher, did: n.did, songs: n.songs, practice: n.practice,
            audition: n.audition, recommend: n.recommend, memo: n.memo, rich: !!n.rich, sheet: n.sheet || null, mine: n.teacher_id === t.id,
            src: !!n.src_file, srcTitle: n.src_title || null, siteEdited: !!n.site_edited, title: n.title || null, tabPos: n.tab_pos == null ? null : n.tab_pos }; }),
        sheets: (db.lesson_sheets || []).filter(function (x) { return x.member_id === m.id; }).sort(function (x, y) { return x.pos - y.pos; })
          .map(function (x) { return { id: x.id, title: x.title, teacher: t.name, pos: x.pos || 0, tabPos: x.tab_pos == null ? null : x.tab_pos, src: !!x.src_file, siteEdited: !!x.site_edited, staffOnly: !!x.staff_only }; }),
        logs: db.practice_logs.filter(function (l) { return l.member_id === m.id; }).map(function (l) { return { id: l.id, day: l.day, minutes: l.minutes, song: l.song, did: l.did }; }),
        repertoire: db.repertoire.filter(function (r) { return r.member_id === m.id; }).map(function (r) { return { title: r.title, artist: r.artist, status: r.status, purpose: r.purpose }; }) };
    },
    teacher_note_save: function (a, uid) {
      var t = myTeacher(uid);
      if (!t) return fail("선생님으로 연결된 계정만 쓸 수 있어요.");
      if (!teaches(t, a.p_member)) return fail("담당 학생만 쓸 수 있어요.");
      var keys = ["did", "songs", "practice", "audition", "recommend", "memo"], v = {};
      keys.forEach(function (k) { v[k] = a.p_sheet ? null : String(a["p_" + k] || "").trim() || null; });
      v.sheet = a.p_sheet || null;
      if (!keys.some(function (k) { return v[k]; }) && !(v.sheet && window.LeeshGrid && LeeshGrid.text(v.sheet))) return fail("한 칸 이상 적어주세요.");
      v.rich = !!a.p_rich || !!v.sheet;
      var n;
      if (!a.p_note && a.p_key) {
        var dup = db.lesson_notes.filter(function (x) { return x.client_key === a.p_key && x.teacher_id === t.id; })[0];
        if (dup) a.p_note = dup.id;
      }
      if (a.p_title != null) v.title = String(a.p_title).trim() || null;
      if (a.p_note) {
        n = db.lesson_notes.filter(function (x) { return x.id === a.p_note && x.teacher_id === t.id; })[0];
        if (!n) return fail("내가 쓴 일지만 고칠 수 있어요.");
        if (n.src_file && JSON.stringify(n.sheet) !== JSON.stringify(v.sheet)) n.site_edited = true;
      } else {
        n = { id: ++db.next, member_id: a.p_member, teacher: t.name, teacher_id: t.id, created_at: new Date().toISOString(), client_key: a.p_key || null };
        db.lesson_notes.push(n);
      }
      Object.assign(n, v, { lesson_date: a.p_date });
      save();
      return { ok: true, id: n.id };
    },
    teacher_lesson_sheet: function (a, uid) {
      var t = myTeacher(uid), x = (db.lesson_sheets || []).filter(function (y) { return y.id === a.p_id; })[0];
      if (!t || !x || !teaches(t, x.member_id)) return fail("담당 학생 것만 볼 수 있어요.");
      return { ok: true, id: x.id, title: x.title, sheet: x.sheet, syncedAt: x.synced_at, src: !!x.src_file, siteEdited: !!x.site_edited, staffOnly: !!x.staff_only };
    },
    // 시트 탭: 이름 · 순서 · 곡·자료 고치기 · 신입생 OT · 양식 (2026-11-04)
    teacher_note_title: function (a, uid) {
      var t = myTeacher(uid), n = t && db.lesson_notes.filter(function (x) { return x.id === a.p_note && x.teacher_id === t.id; })[0];
      if (!n) return fail("내가 쓴 일지만 바꿀 수 있어요.");
      n.title = String(a.p_title || "").trim() || null;
      save();
      return { ok: true };
    },
    teacher_sheet_save: function (a, uid) {
      var t = myTeacher(uid);
      if (!t || !teaches(t, a.p_member)) return fail("담당 학생만 쓸 수 있어요.");
      db.lesson_sheets = db.lesson_sheets || [];
      var x = a.p_id ? db.lesson_sheets.filter(function (y) { return y.id === a.p_id && y.member_id === a.p_member; })[0]
        : a.p_key ? db.lesson_sheets.filter(function (y) { return y.client_key === a.p_key; })[0] : null;
      var title = a.p_title == null ? null : String(a.p_title).trim();
      if (!x) {
        if (a.p_id) return fail("이 학생의 탭이 아니에요.");
        if (!title) return fail("탭 이름을 적어주세요.");
        x = { id: ++db.next, member_id: a.p_member, teacher_id: t.id, title: title, pos: 0, sheet: a.p_sheet || { v: 1, n: 100, c: {} }, site_edited: true, client_key: a.p_key || null };
        db.lesson_sheets.push(x);
      } else {
        if (title === "") return fail("탭 이름을 적어주세요.");
        if (title) x.title = title;
        if (a.p_sheet) x.sheet = a.p_sheet;
        if (x.src_file || x.src_kind) x.site_edited = true;
      }
      save();
      return { ok: true, id: x.id };
    },
    teacher_sheet_delete: function (a, uid) {
      var x = (db.lesson_sheets || []).filter(function (y) { return y.id === a.p_id; })[0];
      if (!x) return fail("담당 학생 것만 지울 수 있어요.");
      if (x.src_file) return fail("구글시트에서 가져온 탭은 구글시트에서 지워주세요.");
      if (x.src_kind && (myTeacher(uid) || {}).name !== "원장님") return fail("원장님이 옮겨 준 컨설팅 시트는 원장님 · 관리자만 뺄 수 있어요.");
      db.lesson_sheets = db.lesson_sheets.filter(function (y) { return y !== x; });
      save();
      return { ok: true };
    },
    teacher_tab_order: function (a, uid) {
      var t = myTeacher(uid);
      if (!t || !teaches(t, a.p_member)) return fail("담당 학생만 할 수 있어요.");
      (a.p_order || []).forEach(function (e, i) {
        var id = Number(String(e).slice(1));
        var list = e[0] === "n" ? db.lesson_notes.filter(function (x) { return x.id === id && x.teacher_id === t.id; }) : (db.lesson_sheets || []).filter(function (x) { return x.id === id; });
        list.forEach(function (x) { x.tab_pos = i; });
      });
      save();
      return { ok: true };
    },
    teacher_starter: function (a, uid) {
      var t = myTeacher(uid);
      if (!t || !teaches(t, a.p_member)) return fail("담당 학생만 할 수 있어요.");
      db.lesson_sheets = db.lesson_sheets || [];
      if (db.lesson_notes.some(function (n) { return n.member_id === a.p_member; }) || db.lesson_sheets.some(function (x) { return x.member_id === a.p_member; })) return { ok: true, made: false };
      db.lesson_sheets.push({ id: ++db.next, member_id: a.p_member, teacher_id: t.id, title: "OT", pos: 0, tab_pos: 0, sheet: a.p_ot, site_edited: true });
      db.lesson_sheets.push({ id: ++db.next, member_id: a.p_member, teacher_id: t.id, title: "양식", pos: 1, tab_pos: 1, sheet: a.p_form, site_edited: true });
      save();
      return { ok: true, made: true };
    },
    // 선생님 구글시트 → 레슨 노트 (관리자 → 선생님): 체험 모드는 연결된 척
    admin_lesson_sync_status: function () {
      return { ok: true, connected: true, lastAt: new Date(Date.now() - 1200000).toISOString(),
        last: { files: 2, fetched: 1, notes: 1, sheets: 2, errors: [] }, sources: db.lesson_sources || [] };
    },
    admin_lesson_sync_open: function () { return { ok: true }; },
    admin_lesson_source_set: function (a) {
      var x = (db.lesson_sources || []).filter(function (y) { return y.file === a.p_file; })[0];
      if (!x) return fail("그 파일을 못 찾았어요.");
      var m = a.p_member && db.members.filter(function (y) { return y.id === a.p_member; })[0];
      if (m) Object.assign(x, { status: "ok", member: m.id, name: m.name, by: "admin", why: null });
      else if (a.p_ignore) Object.assign(x, { status: "ignore", member: null, name: null, by: "admin", why: "가져오지 않기로 함" });
      else Object.assign(x, { by: "auto" });
      save();
      return { ok: true };
    },
    teacher_note_delete: function (a, uid) {
      var t = myTeacher(uid);
      var n = t && db.lesson_notes.filter(function (x) { return x.id === a.p_note && x.teacher_id === t.id; })[0];
      if (!n) return fail("내가 쓴 일지만 지울 수 있어요.");
      db.lesson_notes = db.lesson_notes.filter(function (x) { return x !== n; });
      save();
      return { ok: true };
    },
    admin_teacher_decide: function (a) {
      var r = db.teacher_requests.filter(function (x) { return x.id === a.p_request; })[0];
      if (!r) return fail("요청을 찾을 수 없어요.");
      if (!a.p_approve) { r.status = "거절"; save(); return { ok: true, status: "거절" }; }
      var t = db.teachers.filter(function (x) { return x.id === a.p_teacher; })[0];
      if (!t) return fail("선생님을 골라주세요.");
      t.kakao_user = r.user_id;
      r.status = "승인";
      r.teacher_id = t.id;
      save();
      return { ok: true, status: "승인" };
    },
    admin_instagram_status: function () {
      return { ok: true, connected: !!db.ig_connected, count: db.ig_posts.length, lastSync: new Date().toISOString(), error: null };
    },
    admin_instagram_connect: function (a) {
      if (String(a.p_token || "").trim().length < 40) return fail("토큰을 다시 복사해서 붙여넣어 주세요.");
      db.ig_connected = true;
      save();
      return { ok: true, count: db.ig_posts.length };
    },
    admin_instagram_sync: function () { return { ok: true, count: db.ig_posts.length }; },
    is_admin: function () { return true; }
  };

  function rvSort(x, y) { return x.audition_date < y.audition_date ? 1 : x.audition_date > y.audition_date ? -1 : y.id - x.id; }
  function rvPhotos(id) { return (db.review_photos || []).filter(function (p) { return p.review_id === id; }).map(function (p) { return { id: p.id, path: p.path, w: p.w, h: p.h }; }); }
  function rvJson(r) { return { id: r.id, date: r.audition_date, company: r.company, kind: r.kind || null, gender: r.gender, birth: r.birth, height: r.height, weight: r.weight, songVocal: r.song_vocal, songDance: r.song_dance, songVocal2: r.song_vocal2 || null, songDance2: r.song_dance2 || null, asked: r.asked, tip: r.tip, process: r.process, note: r.note, at: r.created_at, updated: r.updated_at,
    by: r.written_by ? ((db.teachers.filter(function (x) { return x.id === r.written_by; })[0] || {}).name || null) : null }; }
  /* 레슨실 예약 (체험, 원장님 2026-11-24): 서버 lesson_room_* 와 같은 규칙. 정규 = 매주, 보강 = 한 번, 10분 단위, 24시간. */
  var LR_ROOMS = ["A1", "A2", "A3", "A4"];
  function wdOf(d) { return new Date(d + "T00:00:00Z").getUTCDay(); }
  function lrSeed() {
    if (db.lr && db.lr.v === 2) return;
    var base = addDays(nowKst().today, -35);
    function on(w) { var d = base; while (wdOf(d) !== w) d = addDays(d, 1); return d; }
    function tid(n) { return (db.teachers.filter(function (x) { return x.name === n; })[0] || {}).id; }
    db.lr = { v: 2, next: 1, open: true, bookings: [], skips: [] };
    // [방, 수강 ID, 이름, 담당, 요일, 시작(분), 길이]
    [["A2", "S002", "이하늘", "안유정", 1, 1090, 50], ["A2", "S004", "정다온", "안유정", 3, 1020, 50], ["A1", "S001", "김시우", "원장님", 2, 900, 50],
     ["A3", null, "박서진", "이수빈", 4, 1140, 50], ["A3", null, "윤하린", "이수빈", 4, 1200, 50], ["A4", null, "최유나", "최홍주", 5, 960, 50],
     ["A1", null, "강도윤", "이하섬", 6, 780, 50], ["A4", null, "한서윤", "이윤지", 1, 1020, 30]].forEach(function (r) {
      db.lr.bookings.push({ id: db.lr.next++, room: r[0], member: r[1], name: r[2], teacher: tid(r[3]), kind: "정규", weekday: r[4], first: on(r[4]), last: null,
        st: r[5], en: r[5] + r[6], status: "확정", memo: null, source: "site" });
    });
    // 다른 선생님(이수빈)이 안유정 선생님께 보낸 바꾸기 요청 하나
    (function () {
      var hy = db.lr.bookings.filter(function (b) { return b.name === "정다온"; })[0], ps = db.lr.bookings.filter(function (b) { return b.name === "박서진"; })[0];
      var nx = function (b) { var d = addDays(nowKst().today, 7); while (wdOf(d) !== b.weekday) d = addDays(d, 1); return d; };
      db.lr.swaps = [{ id: db.lr.next++, a: ps.id, ad: nx(ps), b: hy.id, bd: nx(hy), mode: "once", from: ps.teacher, to: hy.teacher, memo: "학생이 그날만 수요일이 된대요. 부탁드려요!", state: "대기" }];
    })();
    var fri = addDays(nowKst().today, (5 - wdOf(nowKst().today) + 7) % 7);
    db.lr.bookings.push({ id: db.lr.next++, room: "A1", member: "S002", name: "이하늘", teacher: tid("안유정"), kind: "보강", weekday: 5, first: fri, last: fri,
      st: 840, en: 890, status: "확정", memo: "체험 보강", source: "site" });
  }
  // 선생님 근무 시간 (시트 "가능시간 입력"과 같은 모양, 체험용 값)
  function hoursSeed() {
    if (db.thours) return;
    function tid(n) { return (db.teachers.filter(function (x) { return x.name === n; })[0] || {}).id; }
    var H = {
      안유정: [[1, "14:00", "15:50", "16:30", "20:40"], [2, "14:50", "17:30", "18:00", "20:40", "7시 50분 가능 바로"], [3, "14:40", "16:50", "17:00", "20:30"], [4, "14:00", "16:40", "17:00", "20:40"], [5, "12:00", "15:30", "", "", "1시40분, 2시 30분 가능"]],
      이수빈: [[2, "15:00", "21:00"], [3, "15:00", "21:00"], [4, "15:00", "21:00"], [5, "13:00", "17:00"], [6, "12:00", "15:00", "15:30", "19:20"]],
      이윤지: [[1, "13:00", "16:00", "16:30", "19:20"], [2, "13:00", "16:00", "16:30", "19:20", "12/1 부터 가능"], [5, "13:00", "16:00", "16:30", "19:20"], [6, "13:00", "16:00", "16:20", "19:10"]],
      최홍주: [[1, "16:00", "18:00", "18:30", "20:30"], [4, "16:00", "21:00"], [5, "15:00", "18:00", "18:30", "20:30"], [6, "13:00", "17:00", "17:30", "21:30"], [0, "12:00", "16:00", "16:30", "19:30"]],
      이하섬: [[3, "17:30", "21:30"], [4, "17:00", "20:30"], [5, "16:00", "16:30", "17:00", "21:20"], [6, "14:00", "18:30"], [0, "13:00", "14:30", "15:00", "20:20"]]
    };
    db.thours = {};
    Object.keys(H).forEach(function (n) {
      var rows = {}; for (var w = 0; w < 7; w++) rows[w] = { wd: w, s1: null, e1: null, s2: null, e2: null, memo: null };
      H[n].forEach(function (r) { rows[r[0]] = { wd: r[0], s1: r[1] || null, e1: r[2] || null, s2: r[3] || null, e2: r[4] || null, memo: r[5] || null }; });
      db.thours[tid(n)] = rows;
    });
  }
  function toMin(t) { if (!t) return null; var p = String(t).split(":"); return Number(p[0]) * 60 + Number(p[1]); }
  function freeOf(work, busy) {
    var out = [];
    work.forEach(function (w) {
      var segs = [[w[0], w[1]]];
      busy.forEach(function (b) {
        var nx = [];
        segs.forEach(function (s) { if (b[1] <= s[0] || b[0] >= s[1]) nx.push(s); else { if (b[0] > s[0]) nx.push([s[0], b[0]]); if (b[1] < s[1]) nx.push([b[1], s[1]]); } });
        segs = nx;
      });
      out = out.concat(segs);
    });
    return out.filter(function (s) { return s[1] - s[0] >= 30; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (s) { return [hhmm(s[0]), hhmm(s[1])]; });
  }
  function offsOf(tid, d) { return (db.toffs || []).filter(function (o) { return o.teacher === tid && o.day === d; }); }
  function workOf(tid, wd) {
    var h = db.thours[tid];
    if (!h) return [[600, 1320]];
    var r = h[wd], w = [];
    if (r && r.s1) w.push([toMin(r.s1), toMin(r.e1)]);
    if (r && r.s2) w.push([toMin(r.s2), toMin(r.e2)]);
    return w;
  }
  function lrActor(uid) {
    var t = myTeacher(uid), adm = !uid;
    if (!adm && !t) return { err: "선생님 · 관리자만 볼 수 있어요." };
    return { t: t, adm: adm, dir: adm || (t && t.name === "원장님") };
  }
  function lrOffHit(teacher, d, st, en) {
    var o = (db.toffs || []).filter(function (x) { return x.teacher === teacher && x.day === d && (x.s == null ? 0 : x.s) < en && st < (x.e == null ? 1440 : x.e); })[0];
    if (!o) return null;
    var t = db.teachers.filter(function (x) { return x.id === teacher; })[0] || {};
    return (t.name === "원장님" ? "원장님" : t.name + " 선생님") + "은 " + Number(d.slice(5, 7)) + "/" + Number(d.slice(8)) + " " + (o.s == null ? "하루 휴무" : hhmm(o.s) + "~" + hhmm(o.e) + " 불가") + (o.memo ? " (" + o.memo + ")" : "") + "예요. 다른 시간으로 골라 주세요.";
  }
  function lrClash(room, member, teacher, wd, first, last, st, en, ex) {
    var hit = db.lr.bookings.filter(function (b) {
      return b.status === "확정" && b.id !== ex && (b.room === room || (member && b.member === member) || (teacher && b.teacher === teacher)) && b.weekday === wd
        && b.st < en && st < b.en && b.first <= (last || "9999-12-31") && (b.last || "9999-12-31") >= first
        && !(first === last && db.lr.skips.some(function (k) { return k.id === b.id && k.day === first; }));
    }).sort(function (x, y) { return (y.room === room) - (x.room === room) || (y.member === member) - (x.member === member) || x.st - y.st; })[0];
    if (!hit) return null;
    return (hit.room === room ? "" : member && hit.member === member ? "이 학생은 " : "이 선생님은 ") + hit.room + " · " + hit.kind + " · "
      + (hit.member === member || (teacher && hit.teacher === teacher) ? hit.name + " · " : "다른 선생님 수업 · ")
      + (hit.kind === "정규" ? "매주 " + WD[hit.weekday] + " " : Number(hit.first.slice(5, 7)) + "/" + Number(hit.first.slice(8)) + " ") + hhmm(hit.st) + "~" + hhmm(hit.en);
  }
  // 서로 바꾸기 (체험): 서버 private.lesson_swap_do 와 같은 규칙
  function lrSwapDo(x, xd, y, yd, mode) {
    var n = nowKst(), from = { x: { room: x.room, st: x.st }, y: { room: y.room, st: y.st } };
    function dead(b, d) { return d < n.today || (d === n.today && b.st <= n.min); }
    if (dead(x, xd) || dead(y, yd)) return { err: "이미 시작했거나 지난 수업은 바꿀 수 없어요." };
    if (mode === "from" && (x.kind !== "정규" || y.kind !== "정규")) return { err: "계속 바꾸기는 정규 수업끼리만 돼요. 이번 한 번만 바꿔 주세요." };
    function put(b, d, slot, nd) {
      var len = b.en - b.st;
      if (b.kind !== "정규") { b.room = slot.room; b.weekday = wdOf(nd); b.first = b.last = nd; b.st = slot.st; b.en = slot.st + len; return b; }
      if (mode === "once") db.lr.skips.push({ id: b.id, day: d }); else if (d <= b.first) b.status = "취소"; else b.last = addDays(d, -1);
      var z = { id: db.lr.next++, room: slot.room, member: b.member, name: b.name, teacher: b.teacher, kind: mode === "once" ? "보강" : "정규", weekday: wdOf(nd), first: nd, last: mode === "once" ? nd : null,
        st: slot.st, en: slot.st + len, status: "확정", memo: mode === "once" ? "서로 바꿈" : b.memo, source: "site" };
      db.lr.bookings.push(z); return z;
    }
    var p = put(x, xd, from.y, yd), q = put(y, yd, from.x, xd);
    var c = [p, q].map(function (b) { return lrClash(b.room, b.member, b.teacher, b.weekday, b.first, b.last, b.st, b.en, b.id); }).filter(Boolean)[0];
    return c ? { err: "바꾸면 겹치는 예약이 있어요: " + c } : { a: p.id, b: q.id };
  }
  function lrSwaps(who) {
    return (db.lr.swaps || []).filter(function (r) { return r.state === "대기" && (who.dir || (who.t && (r.from === who.t.id || r.to === who.t.id))); }).map(function (r) {
      var nm = function (id) { return (db.teachers.filter(function (x) { return x.id === id; })[0] || {}).name || null; }, me = who.t && who.t.id;
      var side = function (id, d, see) { var b = db.lr.bookings.filter(function (x) { return x.id === id; })[0] || {}; return { room: b.room, day: d, start: hhmm(b.st), end: hhmm(b.en), name: see ? b.name : null }; };
      return { id: r.id, mode: r.mode, memo: r.memo, dir: r.to === me ? "in" : r.from === me ? "out" : "all", from: nm(r.from), to: who.dir || r.to === me ? nm(r.to) : null,
        a: side(r.a, r.ad, who.dir || r.from === me), b: side(r.b, r.bd, who.dir || r.to === me) };
    });
  }
  function lrTime(p_start, p_minutes) {
    var st = toMin(p_start), n = Number(p_minutes);
    if (st == null || st % 10 || st >= 1440) return { err: "시작 시간은 10분 단위로 골라주세요." };
    if (!(n >= 10 && n <= 120 && n % 10 === 0)) return { err: "수업 시간은 10분 단위로 10분 ~ 2시간 안에서 골라주세요." };
    if (st + n > 1440) return { err: "밤 12시를 넘기는 수업은 넣을 수 없어요." };
    return { st: st, en: st + n };
  }
  function lrDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : null; }
  /* 상담 리스트 현황 체험 데이터 (가짜 이름) */
  function clCan(uid) { if (!uid) return true; var t = myTeacher(uid); return !!(t && t.name === "원장님"); }
  function clState(r) { r = String(r || "").trim(); return /^[Oㅇ○o]/.test(r) ? "등록" : /^[xX]/.test(r) ? "안 함" : /등록/.test(r) ? "등록" : "미정"; }
  function clLog(l) { return { id: l.id, month: l.month, day: l.day, kind: l.kind, reg: l.reg, state: clState(l.reg), name: l.name, class: l.class, teacher: l.teacher, assign: l.assign, memo: l.memo, source: "site", by: l.by || "실장님" }; }
  function clWait(w) { return { id: w.id, list: w.list, done: w.done, day: w.day, name: w.name, class: w.class, status: w.status, hope: w.hope, memo: w.memo, sort: w.sort }; }
  function clSeed() {
    if (db.cl) return;
    var t = todayStr(), m0 = t.slice(0, 7), d = function (n) { return addDays(t, -n); };
    var prev = function (k) { var p = m0.split("-"), y = +p[0], mo = +p[1] - k; while (mo < 1) { mo += 12; y--; } return y + "-" + (mo < 10 ? "0" : "") + mo; };
    var names = ["김하린", "박도윤", "이서아", "최지호", "정유나", "한소율", "오민재", "윤채아", "서지안", "임다온", "강예린", "조하준"];
    var kinds = ["방문", "전화", "방문", "바로등록", "전화", "카톡"], regs = ["O", "", "X", "O", "대기", "O"], cls = ["오디션반", "취미반", "입시반", "오디션반", "전문반", "오디션심화반"];
    var tch = ["실장님", "실장님", "안유정쌤", "원장님", "실장님", "이수빈쌤"];
    var logs = [], id = 900;
    [0, 1, 2, 3].forEach(function (k) {
      var mo = prev(k), n = [5, 9, 7, 11][k];
      for (var i = 0; i < n; i++) {
        var day = mo + "-" + ((i * 3 % 27) + 1 < 10 ? "0" : "") + ((i * 3 % 27) + 1);
        if (k === 0 && day > t) day = d(i % 5);
        logs.push({ id: ++id, month: mo, day: day, kind: kinds[i % 6], reg: k === 0 && i > 2 ? "" : regs[i % 6], name: names[(i + k * 3) % 12],
          class: cls[i % 6], teacher: tch[i % 6], assign: regs[i % 6] === "O" ? Number(mo.slice(5)) + "/" + (i + 2) + " 등록" : "", memo: i === 1 ? "어머님과 통화 후 다시 연락 주기로 함" : "" });
      }
    });
    db.cl = { logs: logs, waits: [
      { id: ++id, list: "원장님", done: false, day: d(200), name: "문가온", class: "오디션반", status: "대기", hope: "평일 5시 이후", memo: "", sort: 1 },
      { id: ++id, list: "원장님", done: false, day: d(120), name: "배시우", class: "오디션반", status: "안유정쌤(수강중)", hope: "금요일 6시 이후", memo: "", sort: 2 },
      { id: ++id, list: "수석트레이너", done: false, day: d(60), name: "노은별", class: "", status: "", hope: "토 2~4시", memo: "", sort: 1 },
      { id: ++id, list: "수석트레이너", done: false, day: d(20), name: "유하람", class: "", status: "", hope: "월수금 8시 이후", memo: d(3).slice(5).replace("-", "/") + " 안유정쌤 수 8시 문자안내", sort: 2 },
      { id: ++id, list: "재대기", done: false, day: d(300), name: "신다인", class: "오디션반", status: "대기", hope: "월 4시 이후", memo: "", sort: 1 },
      { id: ++id, list: "수석트레이너", done: true, day: d(90), name: "장루아", class: "", status: "", hope: "토요일 시간 상관없음", memo: "이수빈쌤 토 12시 - 문자완 - 배정완", sort: 1 }
    ] };
    save();
  }
  var payStuLast = null, payHisLast = null;
  var payActsLast = null; // 체험: 마지막으로 보여 준 입금 줄 (입금 등록 요청 검사용)
  // 레슨 시트로 옮긴 컨설팅 (곡·자료 시트 한 장, staff_only)
  function movedRow(kind, ref) { return (db.lesson_sheets || []).filter(function (x) { return x.src_kind === kind && x.src_ref === ref; })[0] || null; }
  function movedOf(kind, ref) { var x = movedRow(kind, ref); return x ? { id: x.id, at: x.updated_at || null, edited: !!x.site_edited } : null; }
  function movedDrop(kind, ref) {
    var n = (db.lesson_sheets || []).length;
    db.lesson_sheets = (db.lesson_sheets || []).filter(function (x) { return !(x.src_kind === kind && x.src_ref === ref); });
    return n - db.lesson_sheets.length;
  }
  function movedTitle(kind, day) { var p = String(day || "").split("-"); return (kind === "ipsi" ? "📝 입시 컨설팅 · " : "🎯 원장 컨설팅 · ") + (p.length === 3 ? Number(p[1]) + "/" + Number(p[2]) : ""); }
  function ipsiSeed() {
    if (db.ipsi) return;
    db.ipsi = [{ id: ++db.next, member: "S002", name: "이하늘", day: addDays(todayStr(), -3), updated: new Date().toISOString(), data: {
      info: { school: "○○중 3", year: "2027", month: "10", teacher: "안유정", kind: ["예고 입시", "오디션 병행"] },
      targets: [{ school: "○○예고 실용음악과", p1: true, p2: true, s: true }, { school: "△△예고 뮤지컬과", p1: true, t: true }, { school: "□□예대 실용음악과", p: true }],
      diag: { "음정": "강점", "박자 · 리듬": "보통", "발성 · 호흡": "보완", "내추럴 보이스": "강점", "고음": "보완", "톤 메이킹": "보통", "감정 표현": "강점", "표정": "보통", "스피치": "보완", "의상": "보통" },
      strong: "음정이 정확하고 목소리 결이 자연스러워요. 감정 전달이 좋아요.", grow: "호흡을 먼저 채우고 고음에서 턱 힘 빼기. 시창 · 청음 기초부터.",
      base: { "시창": "보완", "청음": "보통", "화성학 · 기초이론": "보완", "피아노 · 미디": "보통" }, special: ["댄스"], specialEtc: "",
      classes: ["must:입시 모의실기", "pick:건반화성학", "extra:멘탈 관리"], road: "상시 레슨",
      memo: "1지망 실기곡 2곡 정하기 (발라드 1 · 미디엄 1).\n12월부터 시창 · 청음 주 1회." } }];
    save();
  }
  function todayStr() { return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); }
  function ipsiCan(r, uid) {
    if (!uid) return true;
    return (myTeacher(uid) || {}).name === "원장님";
  }
  function ipsiJson(r) {
    var m = db.members.filter(function (x) { return x.id === r.member; })[0];
    return { id: r.id, member: r.member, name: r.name, day: r.day, updated: r.updated, status: m ? m.status : null,
      teacher: m && /담당\s*(\S+)/.test(m.memo || "") ? RegExp.$1 : null, kind: (r.data && r.data.info && r.data.info.kind) || [], school: (r.data && r.data.info && r.data.info.school) || "" };
  }
  function myTeacher(uid) { return uid ? db.teachers.filter(function (x) { return x.kakao_user === uid && x.active; })[0] || null : null; }
  function teaches(t, mid) {
    var m = db.members.filter(function (x) { return x.id === mid; })[0];
    var d = m && /담당\s*([^\s·,]+)/.exec(m.memo || "");
    return !!(m && (m.status === "재원" || m.status === "휴원") && d && d[1] === t.name);
  }

  /* ---------------- 카카오로 로그인 (pretend) ----------------
     No real Kakao here: the button makes up a new Kakao account for this browser and comes back
     signed in, so the first-time flow (이름 알려주기 → 원장님 승인) can be clicked through. */
  var FAKE = "kakao:";
  function kakaoUid(init) {
    var h = (init && init.headers && init.headers.Authorization) || "";
    return h.indexOf("Bearer " + FAKE) === 0 ? h.slice(7 + FAKE.length) : null;
  }
  function fakeKakao() {
    var k = window.LeeshAPI && window.LeeshAPI.kakao;
    if (!k) return;
    k.available = function () { return true; };
    k.start = function () {
      k.save({ access: FAKE + "demo-" + Date.now().toString(36), refresh: "demo", expires: Math.floor(Date.now() / 1000) + 3650 * 86400 });
      location.reload();
    };
  }

  /* ---------------- table requests from the admin page ---------------- */

  function parse(path) {
    var q = path.split("?"), params = {};
    (q[1] || "").split("&").forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf("=");
      params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
    });
    return { table: q[0], params: params };
  }

  function select(rows, params) {
    Object.keys(params).forEach(function (k) {
      var v = params[k];
      // gt./gte. (dates as ISO text) and is.false: the admin page's "new since" badges
      if (/^gte?\./.test(v)) {
        var eq = v.charAt(2) === "e", d = v.slice(eq ? 4 : 3);
        rows = rows.filter(function (r) { return r[k] != null && (eq ? String(r[k]) >= d : String(r[k]) > d); });
        return;
      }
      if (v.indexOf("is.") === 0) { var want = v.slice(3); rows = rows.filter(function (r) { return want === "null" ? r[k] == null : String(!!r[k]) === want; }); return; }
      if (v.indexOf("in.(") === 0) { var vals = v.slice(4, -1).split(","); rows = rows.filter(function (r) { return vals.indexOf(String(r[k])) !== -1; }); return; }
      if (v.indexOf("eq.") !== 0) return;
      v = v.slice(3);
      rows = rows.filter(function (r) { return String(r[k]) === v; });
    });
    if (params.order) {
      var keys = params.order.split(",");
      rows = rows.slice().sort(function (x, y) {
        for (var i = 0; i < keys.length; i++) {
          var p = keys[i].split("."), f = p[0], desc = p[1] === "desc";
          if (p.indexOf("nullslast") > 0 && (x[f] == null) !== (y[f] == null)) return x[f] == null ? 1 : -1;
          if (x[f] < y[f]) return desc ? 1 : -1;
          if (x[f] > y[f]) return desc ? -1 : 1;
        }
        return 0;
      });
    }
    if (params.limit) rows = rows.slice(0, Number(params.limit));
    return rows;
  }

  function table(method, path, body) {
    var p = parse(path), rows = db[p.table];
    if (!rows) return { status: 404, data: { message: "not found" } };
    var list = Array.isArray(rows) ? rows : [rows];
    if (method === "GET") {
      var out = select(list, p.params).map(function (r) {
        var c = Object.assign({}, r);
        delete c.pin;
        if (p.table === "bookings") {
          var m = db.members.filter(function (x) { return x.id === r.member_id; })[0];
          c.members = m ? { name: m.name, phone: m.phone } : null;
        }
        if (p.table === "messages") {
          var mm = db.members.filter(function (x) { return x.id === r.to_member; })[0];
          var tt = db.teachers.filter(function (x) { return x.id === r.to_teacher; })[0];
          var pp = db.parents.filter(function (x) { return x.id === r.to_parent; })[0];
          c.member = mm ? { name: mm.name } : null;
          c.teacher = tt ? { name: tt.name } : null;
          c.parent = pp ? { name: pp.name } : null;
        }
        if (p.table === "admin_inbox") {
          var it = db.teachers.filter(function (x) { return x.id === r.teacher_id; })[0];
          c.teachers = it ? { name: it.name } : null;
        }
        if (p.table === "parents") {
          c.parent_links = db.parent_links.filter(function (l) { return l.parent_id === r.id; }).map(function (l) {
            var m = db.members.filter(function (x) { return x.id === l.member_id; })[0];
            return { member_id: l.member_id, members: m ? { name: m.name, status: m.status, memo: m.memo } : null };
          });
        }
        return c;
      });
      return { status: 200, data: out };
    }
    if (method === "PATCH") {
      var hit = select(list, p.params);
      hit.forEach(function (r) { Object.assign(r, body); });
      save();
      return { status: 200, data: hit };
    }
    if (method === "DELETE") {
      var gone = select(list, p.params);
      db[p.table] = rows.filter(function (r) { return gone.indexOf(r) === -1; });
      save();
      return { status: 200, data: gone };
    }
    if (method === "POST" && p.params.on_conflict) {
      var keys = p.params.on_conflict.split(",");
      var same = rows.filter(function (r) { return keys.every(function (k) { return String(r[k]) === String(body[k]); }); })[0];
      if (same) { Object.assign(same, body); save(); return { status: 200, data: [same] }; }
    }
    if (method === "POST" && Array.isArray(body)) {
      // 여러 줄 한 번에 (메시지 여러 명에게): 같은 시각으로
      var at = new Date().toISOString();
      var made = body.map(function (b) { var r = Object.assign({ id: ++db.next, created_at: at, read_at: null }, b); rows.push(r); return r; });
      save();
      return { status: 201, data: made };
    }
    if (method === "POST") {
      if (p.table === "bookings") {
        var clash = live().some(function (b) {
          return b.room_id === body.room_id && b.day === body.day && b.start_min < body.end_min && body.start_min < b.end_min;
        });
        if (clash) return { status: 409, data: { message: "bookings_no_room_overlap" } };
        if (body.member_id && !db.members.some(function (m) { return m.id === body.member_id; })) {
          return { status: 409, data: { message: "bookings_member_id_fkey" } };
        }
        body = Object.assign({ status: "확정", memo: null }, body);
      }
      if (p.table === "rooms" && db.rooms.some(function (r) { return r.name === body.name; })) {
        return { status: 409, data: { message: "duplicate key" } };
      }
      var row = Object.assign({ id: ++db.next }, p.table === "audition_news" || p.table === "interviews" || p.table === "notices" || p.table === "song_recs" ? { created_at: new Date().toISOString(), published: true } : {}, body);
      rows.push(row);
      save();
      return { status: 201, data: [row] };
    }
    return { status: 405, data: null };
  }

  function respond(res) {
    return Promise.resolve({ status: res.status, ok: res.status < 300, data: res.data });
  }

  function install() {
    if (!window.LeeshAPI) return;
    window.LeeshAPI.request = function (path, init) {
      var body = init && init.body ? JSON.parse(init.body) : {};
      if (path.indexOf("/auth/v1/token") === 0) {
        return respond({ status: 200, data: { access_token: "demo", refresh_token: "demo", expires_in: 86400, user: { email: body.email || "demo@leesh" } } });
      }
      if (path.indexOf("/auth/v1/") === 0) return respond({ status: 204, data: null });
      var rest = path.replace(/^\/rest\/v1\//, "");
      if (rest.indexOf("rpc/") === 0) {
        var fn = fns[rest.slice(4)];
        return respond(fn ? { status: 200, data: fn(body, kakaoUid(init)) } : { status: 404, data: null });
      }
      return respond(table((init && init.method) || "GET", rest, body));
    };
  }

  /* ---------------- banner ---------------- */

  function banner() {
    var css = document.createElement("style");
    css.textContent =
      ".demo-bar{position:fixed;z-index:999;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom, 0px));" +
      "display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;max-width:760px;margin:0 auto;padding:10px 14px;" +
      "border-radius:12px;background:#2B2522;color:#F6EBDD;font:13px/1.45 'Jost','Noto Sans KR',sans-serif;" +
      "box-shadow:0 6px 20px rgba(0,0,0,.25);}" +
      ".demo-bar b{color:#E6CF9E;font-weight:500;}.demo-bar span{flex:1 1 220px;}" +
      ".demo-bar a,.demo-bar button{color:#F6EBDD;background:none;border:1px solid rgba(246,235,221,.5);border-radius:999px;" +
      "padding:5px 12px;font:inherit;text-decoration:none;cursor:pointer;white-space:nowrap;}" +
      ".demo-bar a:hover,.demo-bar button:hover{background:rgba(246,235,221,.12);}" +
      ".demo-bar[data-min] span,.demo-bar[data-min] a,.demo-bar[data-min] .demo-reset,.demo-bar[data-min] .demo-student,.demo-bar[data-min] .demo-teacher,.demo-bar[data-min] .demo-parent,.demo-bar[data-min] .demo-intro{display:none;}" +
      "body{padding-bottom:84px;}" +
      "body:has(.scene:not([hidden])) .demo-bar{display:none;}";
    document.head.appendChild(css);
    var bar = document.createElement("div");
    bar.className = "demo-bar";
    // 설명용 (원장님 2026-11-07, build_preview.py --explain): 학생 · 선생님 · 학부모만, 관리자 링크 없음
    var explain = !!(window.LEESH && window.LEESH.demoExplain);
    bar.innerHTML = (explain
      ? "<span><b>설명용 체험 화면</b> · 가짜 계정 · 가짜 데이터라 실제 홈페이지와 연결되지 않아요. 눌러 보고 써 봐도 괜찮아요.</span>" +
        "<button type=\"button\" class=\"demo-student\">학생으로 보기</button><button type=\"button\" class=\"demo-teacher\">선생님으로 보기</button><button type=\"button\" class=\"demo-parent\">학부모로 보기</button><button type=\"button\" class=\"demo-intro\">인트로 다시 보기</button><button type=\"button\" class=\"demo-reset\">처음 상태로</button>"
      : "<span><b>체험 모드</b> · 가짜 데이터라 실제로 저장되지 않아요. 카카오 버튼은 새 가짜 계정 (처음 연결 요청 체험) · 관리자는 아무 이메일</span>" +
        "<button type=\"button\" class=\"demo-student\">학생(김시우)으로 보기</button><button type=\"button\" class=\"demo-teacher\">선생님(안유정)으로 보기</button><button type=\"button\" class=\"demo-parent\">학부모로 보기</button><a href=\"admin.html\">관리자 화면</a><button type=\"button\" class=\"demo-ny\">" + (nyOn() ? "🎄 크리스마스 화면으로" : "🐑 새해(1월) 화면 보기") + "</button><button type=\"button\" class=\"demo-intro\">인트로 다시 보기</button><button type=\"button\" class=\"demo-reset\">데이터 초기화</button>") +
      "<button type=\"button\" class=\"demo-min\" aria-label=\"안내 접기\">접기</button>";
    var nyb = bar.querySelector(".demo-ny");
    if (nyb) nyb.addEventListener("click", function () {
      var on = nyOn();
      try { if (on) localStorage.removeItem("leesh_ny_preview"); else localStorage.setItem("leesh_ny_preview", "1"); } catch (e) { /* ignore */ }
      location.href = on ? "index.html" : "index.html?ny=1";
    });
    bar.querySelector(".demo-intro").addEventListener("click", function () {
      try { localStorage.removeItem("leesh_intro"); } catch (e) { /* ignore */ }
      location.href = "index.html";
    });
    bar.querySelector(".demo-student").addEventListener("click", function () {
      window.LeeshAPI.kakao.save({ access: FAKE + "kakao-sample", refresh: "demo", expires: Math.floor(Date.now() / 1000) + 3650 * 86400 });
      // open 내 폴더 on the desktop (js/scene.js reads #me when the page loads)
      if (/\/(index\.html)?$/.test(location.pathname)) { location.hash = "me"; location.reload(); } else location.href = "index.html#me";
    });
    bar.querySelector(".demo-teacher").addEventListener("click", function () {
      window.LeeshAPI.kakao.save({ access: FAKE + "kakao-teacher", refresh: "demo", expires: Math.floor(Date.now() / 1000) + 3650 * 86400 });
      if (/teacher\.html$/.test(location.pathname)) location.reload(); else location.href = "teacher.html";
    });
    bar.querySelector(".demo-parent").addEventListener("click", function () {
      window.LeeshAPI.kakao.save({ access: FAKE + "kakao-parent", refresh: "demo", expires: Math.floor(Date.now() / 1000) + 3650 * 86400 });
      if (/parent\.html$/.test(location.pathname)) location.reload(); else location.href = "parent.html";
    });
    bar.querySelector(".demo-reset").addEventListener("click", function () {
      db = seed();
      save();
      try { sessionStorage.clear(); localStorage.removeItem("leesh_who"); localStorage.removeItem("leesh_kakao"); } catch (e) { /* ignore */ }
      location.reload();
    });
    bar.querySelector(".demo-min").addEventListener("click", function () {
      var min = !bar.hasAttribute("data-min");
      if (min) bar.setAttribute("data-min", ""); else bar.removeAttribute("data-min");
      this.textContent = min ? "체험 모드" : "접기";
    });
    document.body.appendChild(bar);
  }

  /* 평가지 사진: uploads stay in this tab only; seeded reports get a sample page */
  var pictures = {};
  function samplePage(path) {
    var n = /\/(\d+)\.webp$/.exec(path), page = n ? n[1] : "1";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="620" height="877" viewBox="0 0 620 877">' +
      '<rect width="620" height="877" fill="#FFFDF8"/><rect x="30" y="30" width="560" height="817" fill="none" stroke="#C9B49A" stroke-width="2"/>' +
      '<text x="310" y="120" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#6E3B28">MONTHLY EVALUATION</text>' +
      '<text x="310" y="170" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#2B2522">월말평가 리포트 ' + page + '쪽</text>' +
      '<text x="310" y="440" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#8A7564">체험용 예시 그림이에요</text>' +
      '<text x="310" y="476" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#8A7564">실제로는 원장님이 올린 평가지가 보여요</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function fakeStorage() {
    var st = window.LeeshAPI && window.LeeshAPI.storage;
    if (!st) return;
    st.upload = function (path, blob) { pictures[path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    st.image = function (path) {
      if (pictures[path]) return Promise.resolve(pictures[path]);
      var p = path.split("/"), r = db.eval_reports.filter(function (x) { return x.member_id === p[0] && x.month.slice(0, 7) === p[1]; })[0];
      return Promise.resolve(r && Number(p[2].replace(/\D/g, "")) <= r.pages ? samplePage(path) : null);
    };
    st.uploadNews = function (path, blob) { pictures["news/" + path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    var realUrl = st.newsUrl;
    st.newsUrl = function (path) { return pictures["news/" + path] || realUrl(path); };
    st.remove = function (paths) { paths.forEach(function (x) { delete pictures[x]; }); return Promise.resolve(true); };
    // 노래 녹음: kept in this tab; the seeded one is a second of silence
    st.uploadSong = function (path, blob) { pictures["song/" + path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    st.song = function (path) { return Promise.resolve(pictures["song/" + path] || silence()); };
    st.removeSongs = function (paths) { paths.forEach(function (x) { delete pictures["song/" + x]; }); return Promise.resolve(true); };
    st.uploadVisit = function (path, blob) { pictures["visit/" + path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    st.visitMusic = function (path) { return Promise.resolve(pictures["visit/" + path] || silence()); };
    st.removeVisit = function (paths) { paths.forEach(function (x) { delete pictures["visit/" + x]; }); return Promise.resolve(true); };
    st.uploadPhoto = function (path, blob) { pictures["photo/" + path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    st.photo = function (path) { return Promise.resolve(pictures["photo/" + path] || samplePhoto()); };
    st.removePhotos = function (paths) { paths.forEach(function (x) { delete pictures["photo/" + x]; }); return Promise.resolve(true); };
    st.uploadReviewPhoto = function (path, blob) { pictures["rv/" + path] = URL.createObjectURL(blob); return Promise.resolve(true); };
    st.reviewPhoto = function (path) { return Promise.resolve(pictures["rv/" + path] || samplePhoto()); };
    st.removeReviewPhotos = function (paths) { paths.forEach(function (x) { delete pictures["rv/" + x]; }); return Promise.resolve(true); };
  }
  function samplePhoto() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#F6EBDD"/>' +
      '<rect x="60" y="60" width="680" height="480" fill="#fff" stroke="#C9B49A" stroke-width="3"/>' +
      '<g stroke="#2B2522" stroke-width="2">' + [0, 1, 2, 3, 4].map(function (i) { return '<line x1="110" x2="690" y1="' + (200 + i * 18) + '" y2="' + (200 + i * 18) + '"/>'; }).join("") + '</g>' +
      '<text x="400" y="420" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#6E3B28">체험용 레슨 사진 (악보 자리)</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function silence() {
    var rate = 8000, n = rate, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    str(36, "data"); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }

  install(); // demo.js loads right after api.js, before the page scripts
  fakeStorage();
  fakeKakao();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
  // 미리보기에서는 관리자 "오락실 이벤트" 탭도 보이게 (실제 관리자 화면은 이벤트를 켤 때까지 숨김)
  function showEventTab() { var t = document.querySelector('[data-tab="gameevent"]'); if (t) t.hidden = false; }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showEventTab); else showEventTab();
})();
