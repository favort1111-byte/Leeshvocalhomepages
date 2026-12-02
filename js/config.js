// 사이트 설정. Supabase 프로젝트 주소와 공개 키(anon / publishable)를 넣습니다 (supabase/README.md 참고).
// 공개 키는 홈페이지에 드러나도 되는 키예요. service_role / secret 키는 절대 넣지 마세요.
// 비어 있으면 예약·상담 기능은 꺼지고, 카카오톡 문의 안내로 대신합니다.
window.LEESH = {
  supabaseUrl: "https://lsdmokkecmymtxpmiwbm.supabase.co",
  supabaseKey: "sb_publishable_e65wHiIp1Psl4bNVaeU-cA_Df2VmJ-9",
  kakao: "https://pf.kakao.com/_xgNYbK",
  phone: "010-4458-5448",
  // 내방 오디션 신청서의 댄스음원 안내 "용량이 클 시 실장님께 카톡으로" (학원 구글 폼과 같은 카톡 아이디)
  visitKakaoId: "sjsh54",
  // 카카오 연결 요청 때 학생이 고르는 담당 선생님 (구글시트 수강ID 관리 탭 기준)
  // 레슨 노트 (선생님이 수업마다 적는 기록, 선생님 화면 teacher.html에서 씀). 원장님 2026-10-28 켬 — false면 내 폴더·관리자 화면에서 숨어요.
  lessonNotes: true,
  // 학생 내 폴더에 레슨 노트 보이기. 원장님 2026-10-29: 선생님들과 얘기 끝날 때까지 숨김 (서버도 settings.student_notes = false라 안 보냄).
  // 레슨 노트: 원장님 2026-10-29 숨김 → 2026-11-06 켬. 끄거나 켤 때는 이것과 서버 둘 다 (settings.student_notes).
  studentNotes: true,
  // 레슨실 (A1~A4, 원장님 2026-11-24): true = 선생님 화면에 "🎹 레슨실" 메뉴. 예약 · 바꾸기는 서버 settings.lesson_rooms_open(관리자 → 레슨실 "선생님 예약 열기"), 그 전엔 보기만.
  lessonRooms: true,
  // 입시 컨설팅 리포트 선생님 보기 (2026-12-02 지금은 원장님 · 관리자만 → 열 때 서버 settings.ipsi_teachers도 true)
  ipsiTeachers: false,
  // 연습실 예약 켜기. 원장님 2026-11-05: 학생들 다 가입시킨 뒤 한 번에 시작 → 잠깐 멈춤 ("준비 중", 서버도 settings.booking_open = false라 booking_create가 막음).
  // 다시 열 때는 둘 다: bookingOpen: true + update public.settings set booking_open = true;
  bookingOpen: false,
  // 저절로 여는 시각 (원장님 2026-11-12 "16일 월요일 00:00부터 오픈"): 이 시각이 지나면 화면은 bookingOpen이 true인 것처럼,
  // 서버는 pg_cron leesh_booking_open이 같은 시각에 settings.booking_open = true로 바꿈 (private.booking_open_now).
  bookingOpenAt: "2026-11-16T00:00:00+09:00",
  // 학생 내 폴더에 노래 추천 보이기. 원장님 2026-10-29: 선생님들과 얘기 끝날 때까지 숨김 (서버도 settings.song_recs = false라 새 신청을 막음).
  // 켤 때는 둘 다: songRecs: true + update public.settings set song_recs = true;
  songRecs: false,
  // 학생 로그인 화면의 "학부모님이신가요? → 학부모 화면" 링크. 원장님 2026-11-10: 학부모 화면은 그대로 두되 알리지 않기
  // (부모님이 물어볼 때만 주소 parent.html 알려 주기). 다시 알릴 때는 true + tools/guide.py SHOW_PARENT = True.
  parentLinks: false,
  // 레슨 일지 칸 (선생님들이 쓰던 구글시트 그대로): [칸, 이름, 안내, 최대 글자, 줄 수].
  lessonFields: [
    ["did", "오늘 수업", "예) 호흡 · 발성 연습, ○○ 1절 디테일", 800, 3],
    ["songs", "준비곡 · 곡별 피드백", "예) ○○ - 후렴 음정이 떨어져요. 2절은 힘 빼고 말하듯이", 2000, 4],
    ["practice", "연습 포인트", "아픈 이유 · 고칠 점 · 다음 수업까지 연습할 것", 400, 3],
    ["audition", "오디션 일정", "예) 11/5 ○○엔터 1차 (영상)", 800, 2],
    ["recommend", "노래 추천", "예) 아이유 - 밤편지 (중음 연습용)", 800, 2]
    // 선생님 메모 칸은 뺌 (원장님 2026-10-29: 일지는 선생님과 학생이 수업하면서 같이 씀)
  ],
  // 월말평가 총점 단계 (40점 만점, 평가지 2쪽 "총점 레벨링" 기준): [이 점수부터, 단계, 학생에게 보일 한마디]
  // 한마디는 평가지 2쪽 "총점 레벨링" 문구 그대로 (원장님 2026-10-30 "각색하지 말고 그대로"). 기초 연습 문구는 평가지 글에서 못 찾아 원장님 확인 필요.
  evalLevels: [
    [36, "연습생 계약 임박", "축하드립니다! 연습생 계약의 기회가 눈앞에 있습니다. 노력이 결실을 맺는 순간이에요."],
    [31, "최종 합격 준비", "세부적인 기술과 표현력을 다듬는 마지막 단계. 프로다운 자신감과 무대 매너가 필요해요."],
    [26, "본사 오디션 도전", "1차 합격을 축하합니다! 조금 더 힘을 내면 본사 오디션 합격과 연습생 계약도 가능해요."],
    [21, "1차 합격 가능성", "1차 합격이 코앞입니다. 조금만 더 집중해 26점을 넘기면 1차 합격이 확실해져요."],
    [16, "목표 재설정", "연습은 충분하지만 목표가 흐릿해졌을 수 있어요. 매일 체크리스트로 21점을 넘겨 1차 합격을 목표로!"],
    [0, "기초 연습", "기본기에 더 집중! 연습을 녹음·촬영해서 모니터링하고, 연습 일지를 꾸준히 써봐요."]
  ],
  teachers: ["원장님 (이송희)", "안유정", "양유경", "오은지", "이수빈", "이윤지", "이하섬", "최홍주"]
};
// 여는 시각이 지났으면 열린 것으로 (원장님 2026-11-12)
(function (c) {
  if (c.bookingOpen === false && c.bookingOpenAt && Date.now() >= Date.parse(c.bookingOpenAt)) c.bookingOpen = true;
})(window.LEESH);
