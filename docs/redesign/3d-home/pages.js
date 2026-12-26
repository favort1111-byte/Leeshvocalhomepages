/* 안쪽 페이지: 위쪽 간판 메뉴 + 그 방의 3D 그림. 내용은 지금 홈페이지 페이지 그대로. */
(function () {
  'use strict';
  var R = window.V3ROOMS, page = document.body.dataset.page || '';
  // 페이지 → [방, 제목 (없으면 방 이름), 설명 (없으면 방 설명)]
  var PAGE = {
    'about': ['about'], 'about-results': ['results'], 'about-tips': ['tips'], 'about-lesson': ['lesson'], 'audition': ['audition'], 'booking': ['booking'],
    'consult': ['consult'], 'schools': ['school'], 'games': ['games'], 'contact': ['contact'],
    'about-director': ['about', '원장님 소개', '대형 기획사 보컬 트레이너 출신 원장입니다.'], 'about-teachers': ['lesson', '선생님 소개', '모든 반은 담임제로 진행합니다.'],
    'about-rules': ['consult', '강의 규정', '보강 신청과 스케줄 변경 규정입니다.'], 'about-why': ['about', '학원 특징', '이송희보컬레슨만의 특징입니다.'],
    'about-care': ['audition', '오디션 케어', '오디션 준비부터 당일까지 함께합니다.'], 'about-rooms': ['booking', '연습실', '보컬 연습실 5개와 춤연습실이 있습니다.'],
    'results': ['results', '합격자 현황', '학생 이름은 이니셜로 표기합니다.'], 'interview': ['tips', '합격자 인터뷰', '합격생이 직접 들려주는 이야기입니다.'],
    'tips': ['tips', '원포인트 레슨 영상', '노래할 때 막히는 곳을 짧은 영상으로 알려 드립니다.'], 'post': ['tips', '학원 글', ''],
    'guide': ['consult', '홈페이지 사용법', '로그인부터 예약까지 차례대로 안내합니다.'], 'privacy': ['consult', '개인정보처리방침', ''], 'welcome': ['consult', '신규 수강 안내', '처음 등록한 학생에게 드리는 안내입니다.'],
    'apply': ['audition', '오디션 신청서', '학원 내방 오디션과 월말평가를 신청합니다.'], 'special': ['audition', '특강 신청', ''],
    'teacher': ['folder', '선생님 화면', ''], 'parent': ['folder', '학부모 화면', '']
  };
  var P = PAGE[page]; if (!P) return;
  var r = R[P[0]], title = P[1] || r[1], desc = P[2] == null ? r[2] : P[2], home = 'index.html#at-' + P[0];
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function link(href, cls, text) { var a = el('a', cls, text); a.href = href; return a; }

  var top = el('header', 'v3top'), brand = link(home, 'v3top__brand', '이송희보컬레슨'), nav = el('nav', 'v3top__nav'); nav.setAttribute('aria-label', '주요 메뉴');
  ['about', 'audition', 'school', 'booking', 'consult', 'contact'].forEach(function (id) { var a = link(R[id][3], '', R[id][1]); if (P[0] === id && !P[1]) a.setAttribute('aria-current', 'page'); nav.appendChild(a); });
  var me = link('index.html#notes', 'v3top__me', '내 폴더'), mb = el('button', 'v3top__menu', '메뉴'); mb.type = 'button'; mb.setAttribute('aria-expanded', 'false');
  top.appendChild(brand); top.appendChild(nav); top.appendChild(me); top.appendChild(mb);

  var hero = el('section', 'v3hero'), img = el('img'), box = el('div', 'v3hero__sign'); img.src = 'rooms/' + P[0] + '.webp'; img.alt = ''; img.width = 1600; img.height = 600;
  box.appendChild(el('p', 'v3hero__floor', r[0])); box.appendChild(el('h1', '', title)); if (desc) box.appendChild(el('p', '', desc));
  box.appendChild(link(home, 'v3hero__back', '건물로 돌아가기')); hero.appendChild(img); hero.appendChild(box);
  document.body.insertBefore(hero, document.body.firstChild); document.body.insertBefore(top, hero);

  // 휴대폰 메뉴: 층별 안내
  var sheet = el('div', 'v3sheet'), inn = el('div', 'v3sheet__in'), shut = el('button', 'v3sheet__x', '닫기'); shut.type = 'button'; sheet.hidden = true; inn.appendChild(shut); inn.appendChild(el('h2', '', '층별 안내'));
  window.V3FLOORS.forEach(function (f) { var row = el('div', 'v3sheet__row'), d = el('div'); row.appendChild(el('b', '', f)); Object.keys(R).forEach(function (id) { if (R[id][0] === f) d.appendChild(link(R[id][3], '', R[id][1])); }); row.appendChild(d); inn.appendChild(row); });
  sheet.appendChild(inn); document.body.appendChild(sheet);
  function show(on) { sheet.hidden = !on; mb.setAttribute('aria-expanded', on); (on ? shut : mb).focus({ preventScroll: true }); }
  mb.onclick = function () { show(true); }; shut.onclick = function () { show(false); };
  sheet.addEventListener('click', function (e) { if (e.target === sheet) show(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) show(false); });

  // 본문 안의 "홈으로" 도 이 방에서 건물로 이어지게
  setTimeout(function () { document.querySelectorAll('a[href="index.html"]').forEach(function (a) { a.href = home; }); }, 0);
})();
