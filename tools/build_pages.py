"""Generate the site pages. Image paths come from images.json; all page text lives here."""
import json, math, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import blog_content as blog  # facts from the academy's Naver blog
import privacy
import guide  # 홈페이지 사용법 (guide.html)
import pixel_icons  # 첫 화면 메뉴 8비트 아이콘 (2026-11-24)
import welcome  # 신규 수강 안내 (welcome.html, 첫 레슨 알림톡 버튼이 여는 페이지)
IMG = {int(k): v for k, v in json.load(open(os.path.join(HERE, "images.json"))).items()}

def img(i):
    return IMG.get(i, "")

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>\n'
         # 글씨체는 G마켓 산스 (css/system.css @font-face). Noto Sans KR은 못 불러올 때 대신 쓰는 것
         '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">')

PAGES = [("home", "index.html"), ("about", "about.html"), ("audition", "audition.html"), ("school", "schools.html"), ("contact", "contact.html"),
         ("consult", "consult.html"), ("booking", "booking.html")]
CUR = ' aria-current="page"'
# 영어 메뉴 밑에 작은 한글 (원장님 2026-11-24 "어린 학생이 많아서 영어를 보기 어렵대, 오시는 길처럼 한글을 밑에")
NAV_KO = {"home": "홈", "about": "학원 소개", "audition": "오디션", "school": "입시 학교", "contact": "오시는 길",
          "consult": "상담 신청", "booking": "연습실 예약"}

def nav(current, theme):
    cur = ' aria-current="page"'
    links = "\n".join(
        f'    <a href="{href}"{cur if name == current else ""}><span>{name}</span><small>{NAV_KO[name]}</small></a>'
        for name, href in PAGES)
    return f'  <nav class="nav nav--{theme}" aria-label="주요 메뉴">\n{links}\n  </nav>'

SITE = "https://leeshlesson.com/"
# 카톡·검색 미리보기 (2026-10-31): og:* · 아이콘. {{PAGE}}는 아래 쓰기 단계에서 파일 이름으로 바뀜
def head(title, desc):
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}{{{{PAGE}}}}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="이송희보컬레슨">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}{{{{PAGE}}}}">
<meta property="og:image" content="{SITE}assets/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="assets/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="이송희보컬">
<meta name="theme-color" content="#1D4948">
{{{{LD}}}}{FONTS}
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/system.css">
</head>
<body>
"""

# 검색엔진용 학원 정보 (첫 화면 · contact). 좌표·영업시간은 확인된 게 없어서 넣지 않음
LD = json.dumps({
    "@context": "https://schema.org", "@type": "MusicSchool",
    "name": "이송희보컬레슨", "url": SITE, "image": SITE + "assets/img/share.jpg", "logo": SITE + "assets/img/icon-512.png",
    "description": "강남 선릉역 1:1 보컬학원. 오디션 · 입시 · 전문 · 취미반.",
    "telephone": "+82-10-4458-5448",
    "address": {"@type": "PostalAddress", "addressCountry": "KR", "addressRegion": "서울특별시", "addressLocality": "강남구",
                "streetAddress": blog.DIRECTIONS["address"].replace("서울 강남구 ", "")},
    "sameAs": [blog.YT, blog.YT_AUDITION, blog.INSTA_AUDITION],
}, ensure_ascii=False)
LD_PAGES = {"index.html", "contact.html"}

# 개인정보처리방침 link on every page (the law asks for it to be easy to find, in bold)
LEGAL = ('<footer class="legal"><a href="privacy.html"><b>개인정보처리방침</b></a><a href="guide.html">홈페이지 사용법</a>'
         f'<span>© 이송희 보컬레슨 학원 · {blog.DIRECTIONS["address"]} '
         '<span class="legal__tel">(상담문의 : <a href="tel:01044585448">010-4458-5448</a>)</span></span></footer>\n')

def foot(*extra, season=True):
    # 2027 정미년 새해 화면 (js/newyear.js, 2027-01-01 ~ 01-31 한국 시간에만 저절로 나옴): 관리자 · 선생님 · 학부모 화면 빼고 모두. 2월에 뺄 것
    scripts = ["config", "api"] + list(extra) + ["pagenav", "install"] + (["newyear"] if season else []) + (["newyear3d"] if season and "xsnow" in extra else [])  # 홈으로 · 맨 위로 (skips the desktop by itself)
    return LEGAL + "".join(f'<script src="js/{n}.js"></script>\n' for n in scripts) + "</body>\n</html>\n"


SR = '<h1 class="sr-only">{}</h1>'

# ---------- icon art ----------
def youtube_svg():
    """YouTube's red play button as pixel art, like the Instagram camera (16×16)."""
    corners = {(0, 2), (1, 2), (0, 3), (14, 2), (15, 2), (15, 3), (0, 12), (0, 13), (1, 13), (15, 12), (15, 13), (14, 13)}
    play = {6: (5, 10), 7: (5, 10), 8: (6, 9), 9: (6, 9), 10: (7, 8)}  # column: rows of the white triangle
    rects = []
    for y in range(2, 14):
        for x in range(16):
            if (x, y) in corners:
                continue
            if x in play and play[x][0] <= y <= play[x][1]:
                fill = "#FFFFFF"
            else:
                fill = "#E00000" if y >= 12 else "#FF0000"  # a darker bottom edge, like the other pixel icons
            rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{fill}"/>')
    return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' + "".join(rects) + "</svg>"

FINDER = ('<svg viewBox="0 0 48 48" aria-hidden="true">'
          '<rect x="1" y="1" width="46" height="46" fill="#C8C8C8" stroke="#3B3B3B" stroke-width="2"/>'
          '<path d="M3 45V3h42" fill="none" stroke="#F4F4F4" stroke-width="2"/>'
          '<path d="M3 45h42V3" fill="none" stroke="#7A7A7A" stroke-width="2"/>'
          '<rect x="6" y="6" width="36" height="36" fill="#D9D9D9"/>'
          '<path d="M28 28l10 10" stroke="#2B2B2B" stroke-width="6" stroke-linecap="round"/>'
          '<path d="M28 28l10 10" stroke="#8E8E8E" stroke-width="2.5" stroke-linecap="round"/>'
          '<circle cx="20" cy="19" r="11" fill="#B9F1F6" stroke="#262626" stroke-width="2.6"/>'
          '<path d="M13.5 16.5a7.5 7.5 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'
          '</svg>')

# 게임.exe on the desktop: a pixel game pad
def insta_svg():
    """Pixel camera in Instagram's sunset colours, drawn like the YouTube button (16×16)."""
    stops = [(0xFE, 0xDA, 0x75), (0xFA, 0x7E, 0x1E), (0xD6, 0x29, 0x76), (0x96, 0x2F, 0xBF), (0x4F, 0x5B, 0xD5)]
    def col(t):
        t = max(0.0, min(1.0, t)) * (len(stops) - 1)
        i = min(int(t), len(stops) - 2)
        a, b, f = stops[i], stops[i + 1], t - i
        return "#%02X%02X%02X" % tuple(round(a[k] + (b[k] - a[k]) * f) for k in range(3))
    rects = []
    for y in range(16):
        for x in range(16):
            cx, cy = min(x, 15 - x), min(y, 15 - y)
            if cx + cy < 3 and not (cx >= 2 or cy >= 2):  # rounded corners
                continue
            frame = (x in (3, 12) and 4 <= y <= 11) or (y in (3, 12) and 4 <= x <= 11)
            d = ((x - 7.5) ** 2 + (y - 7.5) ** 2) ** 0.5
            white = frame or 2.0 <= d <= 3.1 or (x, y) == (10, 5)
            rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{"#FFFFFF" if white else col((x + 15 - y) / 30)}"/>')
    return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' + "".join(rects) + "</svg>"

GAME_ICON = ('<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'
             '<path d="M3 4h10v1h1v1h1v5h-1v1h-3v-1h-1v-1H6v1H5v1H2v-1H1V6h1V5h1z" fill="#1E1A18"/>'
             '<path d="M3 5h10v1h1v5h-2v-1h-1V9H5v1H4v1H2V6h1z" fill="#F2C14E"/>'
             '<path d="M4 6h1v1h1v1H5v1H4V8H3V7h1z" fill="#6E3B28"/>'
             '<rect x="11" y="6" width="1" height="1" fill="#C0392B"/><rect x="12" y="7" width="1" height="1" fill="#2E6B45"/>'
             '<rect x="10" y="7" width="1" height="1" fill="#1D6FB8"/><rect x="11" y="8" width="1" height="1" fill="#E07A3F"/>'
             '</svg>')

FOLDER = ('<svg viewBox="0 0 58 48" aria-hidden="true">'
          '<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">'
          '<stop offset="0" stop-color="#6ACCF8"/><stop offset="1" stop-color="#2EA3EE"/></linearGradient></defs>'
          '<path d="M2 6a4 4 0 0 1 4-4h14l5 5h27a4 4 0 0 1 4 4v31a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#2294DD"/>'
          '<path d="M1 15a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" fill="url(#fg)"/>'
          '<path d="M5 13h48" stroke="#A9E4FC" stroke-width="1.2" opacity=".8"/>'
          '</svg>')

CLIP = ('<svg class="clip" viewBox="0 0 26 60" aria-hidden="true">'
        '<path d="M9 44V12a6 6 0 0 1 12 0v36a9 9 0 0 1-18 0V16" fill="none" stroke="#9FA1A3" stroke-width="2.4" stroke-linecap="round"/>'
        '</svg>')

# 아이콘 영어 이름 밑 작은 한글 (원장님 2026-11-24, map · my folder처럼)
ICON_KO = {"YouTube": "유튜브", "Instagram": "인스타그램", "stage": "원장님 소개", "lesson": "레슨 과정",
           "practice room": "연습실 예약", "audition": "오디션 소식", "results": "합격 실적", "vocal": "학원 특징",
           "hobby": "원포인트 레슨", "school": "입시 · 학교", "debut": "오디션 케어", "games.exe": "보컬 오락실"}

def icon(left, top, w, h, label, href, inner, img_class="icon__img", external=False, extra="", scene=None, ko=None):
    if "<small>" not in label and label in ICON_KO:
        label += f"<small>{ICON_KO[label]}</small>"
    target = f' title="{ko}"' if ko else ""  # English names on the desktop, Korean on hover (원장님 2026-10-28)
    if scene == "me":  # the student folder opens in place (js/scene.js); the #anchor keeps it reachable without JS
        href, target = "#scene-me", target + ' data-scene="scene-me" aria-haspopup="dialog"'
    elif scene:
        href, external = ICON_LINKS[scene]
    if external:
        target += ' target="_blank" rel="noopener"'
    return (f'    <a class="icon" href="{href}"{target} style="left:calc({left} * var(--s));top:calc({top} * var(--s));width:calc({w} * var(--s))">\n'
            f'      <span class="{img_class}" style="height:calc({h} * var(--s))">{inner}</span>\n'
            f'      <span class="icon__label">{label}</span>\n'
            f'    </a>')

PIX_OF = {"stage": "stage", "lesson": "lesson", "room": "room", "audition": "audition", "results": "results",
          "voice": "vocal", "hobby": "hobby", "school": "school", "debut": "debut"}
PIX = 44  # 8비트 아이콘 크기 (유튜브 · 인스타 아이콘과 비슷하게)

def thumb(left, top, w, h, i, label, href="about.html", scene=None, ko=None):
    # 예전엔 사진 썸네일(img(i)) → 메뉴 내용이 보이는 8비트 그림으로 (원장님 2026-11-24), 자리는 예전 사진 칸의 가운데
    inner = pixel_icons.svg(PIX_OF[scene])
    return icon(round(left + (w - PIX) / 2, 1), round(top + (h - PIX) / 2, 1), PIX, PIX, label.replace(".jpg", ""), href, inner, scene=scene, ko=ko)

YT = "https://www.youtube.com/@vocallesson1533"
MAP = "https://map.naver.com/p/search/%EC%9D%B4%EC%86%A1%ED%9D%AC%EB%B3%B4%EC%BB%AC%EB%A0%88%EC%8A%A8"
KAKAO = "https://pf.kakao.com/_xgNYbK"


# ---------- where each desktop icon goes ----------
# Icons open their detail straight away (원장님 2026-10-18: no photo scene in between).
# These are the pages the old scenes' "자세히" buttons pointed to.
# 원장님 2026-10-29: vocal → 우리 학원만의 특징, hobby → 원포인트 레슨, exam → 입시 합격 실적.
ICON_LINKS = {
    "results": ("about-results.html", False),
    "stage": ("about-director.html", False),
    "lesson": ("about-lesson.html", False),
    "room": ("booking.html", False),
    "audition": ("audition.html", False),
    "voice": ("about-why.html", False),
    "hobby": ("about-tips.html", False),
    "school": ("schools.html", False),  # 원장님 2026-11-04: exam.jpg 대신 school.jpg → 입시 합격 결과 + 학교 찾기
    "debut": ("about-care.html", False),
    "youtube": (YT, True),
    "map": (MAP, True),
}


# The folder on the desktop is the student's own folder (js/mynotes.js): 내 예약 · 일정·공지 · 월말평가 · 노래 추천 ·
# 영상 추천 · 레퍼토리 · 연습 일지 · 제휴 업체 (레슨 노트 is hidden by js/config.js lessonNotes).
MY_FOLDER = """  <section class="scene scene--book" id="scene-me" role="dialog" aria-label="내 폴더" hidden>
    <div class="scene__photo"></div>
    <button class="scene__back" type="button" data-leave>← 바탕화면</button>
    <div class="book" id="myBook">
      <div class="book__login sys" id="myLogin" aria-live="polite"></div>
      <div class="book__open" id="myOpen" hidden>
        <header class="book__head">
          <h2 class="book__title" id="myTitle"></h2>
          <button class="book__logout" type="button" id="myLogout">로그아웃</button>
        </header>
        <div class="book__tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true" data-book-tab="notes">레슨 노트</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="msgs">메시지<b class="book__badge" id="myMsgBadge" hidden></b></button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="feedback" hidden>원장님 컨설팅</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="bookings">내 예약</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="plans">오디션/월말평가 신청</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="notices">공지</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="evals">월말평가</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="recs">노래 추천</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="videos">영상 추천</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="songs">레퍼토리</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="drills">기본기 연습</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="logs">연습 일지</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="reviews" hidden>오디션 후기</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="partners">제휴 업체</button>
          <button type="button" role="tab" aria-selected="false" data-book-tab="suggest">건의함 🔒</button>
        </div>
        <div class="book__page" data-book-page="notes" id="myNotes"></div>
        <div class="book__page" data-book-page="msgs" id="myMsgs" hidden></div>
        <div class="book__page" data-book-page="feedback" id="myFeedback" hidden></div>
        <div class="book__page" data-book-page="bookings" id="myBookings" hidden></div>
        <div class="book__page" data-book-page="plans" id="myPlans" hidden></div>
        <div class="book__page" data-book-page="notices" id="myNotices" hidden></div>
        <div class="book__page" data-book-page="evals" id="myEvals" hidden></div>
        <div class="book__page" data-book-page="recs" id="myRecs" hidden></div>
        <div class="book__page" data-book-page="videos" id="myVideos" hidden></div>
        <div class="book__page" data-book-page="songs" id="mySongs" hidden></div>
        <div class="book__page" data-book-page="drills" id="myDrills" hidden></div>
        <div class="book__page" data-book-page="logs" id="myLogs" hidden></div>
        <div class="book__page" data-book-page="reviews" id="myReviews" hidden></div>
        <div class="book__page" data-book-page="partners" id="myPartners" hidden></div>
        <div class="book__page" data-book-page="suggest" id="mySuggest" hidden></div>
      </div>
    </div>
  </section>
"""

# 내 폴더를 첫 화면 맨 위로 + 말풍선 설명 (원장님 2026-12-16 "애들이 내 폴더 자체를 모르고, 월말평가 · 오디션 신청이 어디 있는지 몰라요"):
# 컴퓨터는 왼쪽 위 + 오른쪽 말풍선, 휴대폰은 맨 윗줄 한 줄 전체(아이콘 + 말풍선) 아래 점선
FOLDER_MY = FOLDER.replace('</svg>', '<text x="29" y="37" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" letter-spacing="1">MY</text></svg>')
def me_icon():
    a = icon(60, 96, 58, 48.5, "my folder<small>내 폴더</small>", "booking.html", FOLDER_MY, scene="me", ko="내 폴더 · 예약·일정·월말평가")
    bubble = ('      <span class="icon__bubble"><b>내 폴더</b>'
              '<span>오디션 · 월말평가 신청, 공지, 레슨 노트, 연습실 예약 등등 다 여기서 확인할 수 있어요! 😊</span>'
              '<em>👆 눌러서 열기</em></span>\n')
    return a.replace('<a class="icon" ', '<a class="icon icon--me" ', 1).replace('    </a>', bubble + '    </a>')

# ---------- HOME (reference 1600x900 -> 800 units) ----------
home_icons = "\n".join([
    me_icon(),
    icon(674.5, 339.5, 50, 50, "YouTube", YT, youtube_svg(), scene="youtube", ko="유튜브"),
    icon(398, 196, 44, 44, "Instagram", blog.INSTA_AUDITION, insta_svg(), external=True, ko="인스타그램"),
    # 취미반 인스타그램은 지금 운영을 안 해서 뺌 (원장님 2026-10-28, 필요하면 blog.INSTA_HOBBY로 다시)
    thumb(228.5, 214, 37, 37, 1, "stage.jpg", scene="stage", ko="무대 · 원장님 소개"),
    thumb(285.5, 216, 37, 37, 2, "lesson.jpg", scene="lesson", ko="레슨 과정"),
    thumb(169, 263.5, 37, 38, 3, "practice room.jpg", scene="room", ko="연습실 예약"),
    thumb(90, 296, 49, 68, 4, "audition.jpg", scene="audition", ko="오디션 소식"),
    thumb(319, 324, 37, 37, 5, "results.jpg", scene="results", ko="합격 실적"),
    thumb(464, 349.5, 83.5, 46.5, 7, "vocal.jpg", scene="voice", ko="우리 학원만의 특징"),
    icon(504.5, 152.5, 48, 48, "map<small>오시는 길</small>", MAP, FINDER, scene="map", ko="오시는 길 (네이버 지도)"),
    thumb(563, 256.5, 61.5, 47.5, 6, "hobby.jpg", scene="hobby", ko="원포인트 레슨"),
    thumb(637.5, 119.5, 73.5, 43, 9, "school.jpg", scene="school", ko="입시 · 합격 결과 · 학교 찾기"),
    thumb(714, 178, 44, 44, 8, "debut.jpg", scene="debut", ko="데뷔 · 오디션 케어"),
    icon(590, 352, 44, 44, "games.exe", "games.html", GAME_ICON, ko="미니게임"),
])

# Each icon gets --i, which staggers its pop-in after the intro and its float on the desktop.
_n = iter(range(100))
home_icons = re.sub(r'(<a class="icon" [^>]*?style=")', lambda m: m.group(1) + f"--i:{next(_n)};", home_icons)


# ---------- motion: the screen switching on (first visit), then a desktop that breathes ----------
def boot_intro():
    """Old monitor switching on: a line of light opens into the screen, the name, a voice level meter.
    Pure CSS timing (css/style.css .boot); js/intro.js only skips it (seen before, link, tap)."""
    n = 31
    bars = "".join(
        f'<i style="--k:{k};--h:{0.18 + 0.82 * abs(math.sin(k * 0.73) * math.sin(k * 0.21 + 0.4)) * math.sin(math.pi * (k + 0.5) / n) ** 0.6:.2f}"></i>'
        for k in range(n))
    return ('  <div class="boot" id="boot" aria-hidden="true">\n'
            '    <div class="boot__screen">\n'
            '      <p class="boot__en">LEESH VOCAL LESSON</p>\n'
            '      <p class="boot__ko">이송희보컬레슨</p>\n'
            f'      <div class="boot__meter">{bars}</div>\n'
            '      <p class="boot__sub">강남 선릉역 · 1:1 보컬</p>\n'
            '    </div>\n'
            '    <p class="boot__skip">탭하면 넘어가요</p>\n'
            '  </div>\n'
            '  <script src="js/intro.js"></script>\n')


def wave_path(period, amp, phase, env_phase):
    """A voice-like line across 1600 units. Every component repeats within 800 units,
    so sliding it left by half (CSS) loops without a seam."""
    pts = []
    for x in range(0, 1601, 8):
        env = 0.55 + 0.45 * math.sin(2 * math.pi * x / 800 + env_phase)
        y = 60 + amp * env * (math.sin(2 * math.pi * x / period + phase) + 0.35 * math.sin(2 * math.pi * x / 400 + phase * 2))
        pts.append(f"{x},{y:.1f}")
    return "M" + " L".join(pts)


def wavebed():
    layers = [(160, 26, 0.0, 0.0, 22, 7, 0.7), (100, 18, 1.3, 2.1, 15, 5, 0.45), (200, 34, 2.4, 4.0, 31, 9, 0.3)]
    out = []
    for period, amp, ph, eph, dur, breath, op in layers:
        out.append(f'    <div class="wavebed__line" style="--dur:{dur}s;--breath:{breath}s;--o:{op}">'
                   f'<svg viewBox="0 0 1600 120" preserveAspectRatio="none"><path d="{wave_path(period, amp, ph, eph)}"/></svg></div>\n')
    return '  <div class="wavebed" aria-hidden="true">\n' + "".join(out) + "  </div>\n"


home = (head("이송희보컬레슨 | 강남 선릉역 1:1 보컬학원",
             "강남 선릉역 1:1 보컬학원 이송희보컬레슨. 대형 기획사 보컬 트레이너 원장의 오디션·입시·전문·취미반.")
        + f'<main class="stage wall wall--live" style="background-image:url(\'{img(0)}\')">\n'
        + boot_intro()
        + SR.format("이송희보컬레슨 — 강남 선릉역 1:1 보컬학원") + "\n"
        + nav("home", "light") + "\n"
        + wavebed()
        + '  <div class="icons">\n' + home_icons + "\n  </div>\n" + MY_FOLDER + "</main>\n" + foot("scene", "signin", "richtext", "grid", "photos", "evalcard", "visitrules", "roomrules", "drills", "mynotes", "newsbadge", "popup", "wishdata", "wishtree", "wish3d", "xsnow"))

# ---------- ABOUT (reference 800x797) ----------
def ph(left, top, w, h, i, kind, rot, z=1, alt=""):
    return (f'      <div class="ph ph--{kind}" style="left:calc({left} * var(--s));top:calc({top} * var(--s));'
            f'width:calc({w} * var(--s));height:calc({h} * var(--s));transform:rotate({rot}deg);z-index:{z}">'
            f'<img src="{img(i)}" alt="{alt}" loading="lazy"></div>')

def fgroup(n, tab, photos, title, text):
    return (f'  <div class="fblock">\n'
            f'    <div class="fgroup fgroup--{n}" aria-hidden="true">\n'
            f'      <div class="folder-back"></div>\n'
            f'      <div class="folder-tab"><span>{tab}</span></div>\n'
            f'      <div class="folder-front"></div>\n'
            + "\n".join(photos) + "\n"
            f'    </div>\n'
            f'    <div class="fcap fcap--{n}">\n'
            f'      <h2>{title}</h2>\n'
            f'      <p>{text}</p>\n'
            f'    </div>\n'
            f'  </div>')

about_groups = "\n".join([
    fgroup(1, "audition notes", [
        ph(12, 57, 77, 105, 15, "card", -3, 2),
        ph(99, 9, 98, 110, 11, "polaroid", 5, 3),
        ph(74, 149, 90, 86, 13, "white", -2, 4),
        ph(164, 169, 65, 68, 10, "flat", 5, 5),
    ], "Audition", "대형 기획사 연습생 커리큘럼으로 준비하는 오디션·입시반. 월 내방·비공개 오디션까지."),
    fgroup(2, "songs on repeat", [
        ph(31, 22, 59, 85, 4, "white", -3, 2),
        ph(126, 0, 66, 67, 7, "white", 3, 3),
        ph(110, 60, 75, 59, 9, "white", 4, 4),
        ph(20, 130, 80, 100, 14, "card", -4, 5),
        ph(112, 153, 83, 84, 5, "white", 2, 6),
        ph(148, 179, 72, 83, 18, "black", 6, 7),
    ], "Pro Class", "기본기부터 톤 메이킹까지, 4 STEP 담임제로 완성하는 전문반."),
    fgroup(3, "just for fun", [
        ph(25, 27, 68, 80, 19, "white", -3, 2),
        ph(112, 2, 70, 77, 16, "card", 4, 3),
        ph(115, 72, 75, 80, 3, "flat", 8, 4),
        ph(12, 219, 60, 40, 17, "flat", -3, 5),
        ph(60, 125, 65, 94, 12, "flat", 0, 6),
        ph(128, 170, 82, 84, 6, "white", -2, 7),
    ], "Hobby", "노래방에서 바로 써먹는 발성. 고음·호흡·음정을 제대로 배우는 취미반."),
])

# 학원 소개를 주제별 페이지로 나눔 (원장님 2026-11-25 "학원 소개가 길게 쭉 나오고 누를 때마다 내려감 → 원장님 소개 · 레슨 과정 · 오디션 케어 · 원포인트 레슨 등 주제별로")
# (파일, 영어 이름, 한글 이름, 8비트 아이콘, 내용, 예전 about.html#앵커들, 설명)
ABOUT_PAGES = [
    ("about-director.html", "the teacher", "원장님 소개", "stage", blog.teacher_section, ["teacher"], "이송희 원장 소개 · 경력 · 강사진."),
    ("about-teachers.html", "our trainers", "선생님 소개", "trainers", blog.trainers_section, ["trainers"], "보컬 트레이너 선생님 소개 · 학력 · 경력 · 합격생."),
    ("about-lesson.html", "4 steps", "레슨 과정", "lesson", blog.steps_section, ["steps", "advanced"], "반별 커리큘럼 4 STEP과 오디션 심화반 추가 커리큘럼."),
    ("about-rules.html", "lesson rules", "강의 규정", "rules", blog.rules_section, ["rules"], "보강 신청 · 스케줄 변경 · 결석 규정 안내."),
    ("about-why.html", "why us", "학원 특징", "vocal", blog.why_section, ["why"], "이송희보컬레슨만의 특징."),
    ("about-care.html", "audition care", "오디션 케어", "debut", blog.care_section, ["care"], "오디션 코칭 · 매일 관리 · 비주얼 케어 · 오디션 세미나."),
    ("about-results.html", "results", "합격 실적", "results", blog.results_section, ["results"], "기획사 · 방송 · 입시 합격 실적."),
    ("about-rooms.html", "practice rooms", "연습실", "room", blog.rooms_section, ["rooms"], "24시간 개인 연습실 · C hall 안내."),
    ("about-tips.html", "one-point lesson", "원포인트 레슨", "hobby", blog.tips_section, ["tips"], "고음 · 호흡 · 오디션 준비 원포인트 레슨."),
]
ABOUT_OLD = {a: f for f, _, _, _, _, anchors, _ in ABOUT_PAGES for a in anchors}

def about_index(current=None):
    """주제 칩 줄 (모든 주제 페이지 위에 같이). 지금 페이지는 진하게."""
    chips = "".join(
        f'<li><a href="{f}"{CUR if f == current else ""}>{ko}</a></li>' for f, _, ko, *_ in ABOUT_PAGES)
    return (f'  <nav class="scrap__index" aria-label="학원 소개 주제"><ul><li><a href="about.html"{CUR if current is None else ""}>반 소개</a></li>{chips}</ul></nav>\n'
            # 휴대폰: 지금 주제 칩이 줄 밖이면 보이게 옆으로 밀어 둠
            '  <script>(function(){var u=document.querySelector(".scrap__index ul"),a=u&&u.querySelector("[aria-current]");if(a)u.scrollLeft=a.offsetLeft-(u.clientWidth-a.offsetWidth)/2;})();</script>\n')

def about_cards():
    """about.html 아래: 주제 카드 (8비트 아이콘 + 한글 + 영어), 누르면 그 주제 페이지로."""
    cards = "".join(
        f'<li><a class="atopic" href="{f}"><span class="atopic__icon">{pixel_icons.svg(icon)}</span>'
        f'<b>{ko}</b><small>{en}</small><span class="atopic__desc">{desc}</span></a></li>'
        for f, en, ko, icon, _, _, desc in ABOUT_PAGES)
    return ('<section class="scrap" aria-label="학원 소개 주제">\n' + about_index()
            + '  <div class="scrap__block">\n'
            + '    <header class="scrap__head"><p class="scrap__kicker">about us</p><h2 class="scrap__title">더 알아보기</h2></header>\n'
            + f'    <ul class="atopics">{cards}</ul>\n  </div>\n</section>\n'
            # 예전 주소(about.html#rules 등)로 들어오면 그 주제 페이지로
            + '<script>(function(){var m=' + json.dumps(ABOUT_OLD) + ',h=location.hash.slice(1);if(m[h])location.replace(m[h]+"#"+h);})();</script>\n')

about = (head("About | 이송희보컬레슨",
              "이송희보컬레슨의 오디션 심화반, 오디션·입시반, 전문반, 취미반 소개.")
         + '<main class="stage about">\n'
         + nav("about", "cardboard") + "\n"
         +   '  <h1 class="about__title">our vocal<br>classes</h1>\n'
         + about_groups + "\n</main>\n" + about_cards() + foot())

def about_sub(i):
    f, en, ko, icon, body, anchors, desc = ABOUT_PAGES[i]
    prev_ = ABOUT_PAGES[i - 1] if i > 0 else None
    next_ = ABOUT_PAGES[i + 1] if i + 1 < len(ABOUT_PAGES) else None
    pn = '    <nav class="apager" aria-label="다른 주제">'
    pn += f'<a class="apager__prev" href="{prev_[0]}">← {prev_[2]}</a>' if prev_ else '<a class="apager__prev" href="about.html">← 반 소개</a>'
    pn += f'<a class="apager__next" href="{next_[0]}">{next_[2]} →</a>' if next_ else '<a class="apager__next" href="about.html">반 소개 →</a>'
    pn += '</nav>\n'
    return (head(f"{ko} | 이송희보컬레슨", "이송희보컬레슨 " + desc)
            + '<main class="stage about about--sub">\n' + nav("about", "cardboard") + "\n</main>\n"
            + '<section class="scrap scrap--sub" aria-label="' + ko + '">\n' + about_index(f)
            + '  <div class="scrap__block">\n' + body() + pn + '  </div>\n</section>\n'
            + foot(*(["passboard"] if f == "about-results.html" else [])))

# ---------- CONTACT (reference 800x612) ----------
def cph(left, top, w, h, i, kind, rot, z):
    return (f'    <div class="ph ph--{kind}" style="left:calc({left} * var(--s));top:calc({top} * var(--s));'
            f'width:calc({w} * var(--s));height:calc({h} * var(--s));transform:rotate({rot}deg);z-index:{z}">'
            f'<img src="{img(i)}" alt="" loading="lazy"></div>')

RECEIPT = ('    <div class="receipt">'
           '<b>VOCAL&nbsp;LESSON</b>'
           '<i><span>발성 진단</span><span>01</span></i>'
           '<i><span>호흡 · 고음</span><span>02</span></i>'
           '<i><span>톤 메이킹</span><span>03</span></i>'
           '<i><span>디테일 플래닝</span><span>04</span></i>'
           '<hr><i><span>상담</span><span>FREE</span></i>'
           '<hr><i><span>SEOLLEUNG 7</span><span>2F</span></i>'
           '</div>')

collage = "\n".join([
    '    <div class="bigfolder"><div class="bigfolder__back"></div>'
    '<div class="bigfolder__tab"></div><div class="bigfolder__front"></div></div>',
    '    <div class="folder-label">from lessons to stages</div>',
    cph(251, 145, 88, 104, 4, "white", 14, 4),
    RECEIPT,
    cph(137, 270, 190, 175, 1, "polaroid", -12, 6),
    "    " + CLIP.replace('class="clip"', 'class="clip"'),
    cph(331, 358, 122, 98, 3, "flat", -8, 7),
    cph(456, 343, 98, 98, 5, "white", 12, 8),
    cph(581, 382, 92, 66, 9, "white", -6, 8),
    cph(156, 457, 108, 86, 7, "white", -18, 9),
    cph(317, 460, 175, 160, 13, "polaroid", -14, 10),
    cph(484, 497, 92, 125, 18, "black", 8, 11),
])

contact = (head("Contact | 이송희보컬레슨",
                "이송희보컬레슨 상담 안내. 강남 선릉역 7번 출구 도보 2~3분, 카카오톡 24시간 문의.")
           + '<main class="stage contact">\n'
           + nav("contact", "dark") + "\n"
           + '  <div class="contact__text">\n'
           + "    <h1>let's connect</h1>\n"
           + "    <p>상담은 카카오톡 채널(24시간 문의)이나 전화 <a href=\"tel:01044585448\" style=\"white-space:nowrap\">010-4458-5448</a>로 받습니다. "
             "방문 상담은 예약 후 가능합니다. 선릉역 7번 출구 도보 2~3분.</p>\n"
           + f'    <a class="pill-btn" href="{KAKAO}" target="_blank" rel="noopener">contact</a>\n'
           + "  </div>\n"
           + '  <div class="collage" aria-hidden="true">\n' + collage + "\n  </div>\n"
           + "</main>\n" + blog.find_us_section() + foot())

# 상담 신청 = 카카오톡 채널 연결만 (원장님 2026-11-11 "홈페이지에서 내용 적는 거 다 없애고 카카오톡 채널 연결하기만")
CONSULT_FORM = f"""  <section class="modal sys consult__box" aria-labelledby="consultTitle">
    <h1 id="consultTitle">상담 신청</h1>
    <p class="consult__lede">모든 상담은 <b>100% 예약제</b>입니다. 상담은 학원 <b>카카오톡 채널</b>에서 받습니다.</p>
    <a class="sys-btn sys-btn--block consult__kakao" href="{KAKAO}/chat" target="_blank" rel="noopener">💬 카카오톡 채널로 상담 신청하기</a>
    <h2 class="consult__step">채팅으로 보내주실 내용</h2>
    <ol class="consult__what">
      <li>성함 · 생년월일 · 연락처</li>
      <li>상담 유형 (방문 상담 / 전화 상담)</li>
      <li>클래스 (오디션 심화반 · 오디션반 · 입시반 · 전문반 · 취미반) · 온라인 / 오프라인 · 희망 강사 (온라인은 거주 지역도)</li>
      <li>희망하는 상담 요일 · 시간대</li>
    </ol>
    <p class="consult__lede">확인 후 상담 일정을 안내해 드립니다. 전화 문의: <a href="tel:01044585448" style="white-space:nowrap">010-4458-5448</a></p>
    <ul class="consult__notes">
      <li>상담은 1인 1회가 원칙입니다.</li>
      <li>담당 선생님이 직접 상담하므로 레슨 중에는 답장이 늦어질 수 있습니다.</li>
      <li>월 · 일요일과 공휴일은 상담 확정이 늦어질 수 있습니다.</li>
      <li>보강 · 결석 규정은 <a href="about-rules.html">강의 규정 안내</a>에서 확인할 수 있습니다.</li>
    </ul>
  </section>
"""

BOOKING_APP = f"""  <div class="booking__inner">
    <h1 class="booking__title">practice room</h1>
    <p class="booking__note">수강생 전용 · 보컬 연습실 5개와 춤연습실을 365일 24시간 사전예약제로 운영합니다.</p>
    <section class="sys sys-card" id="bookingApp" aria-live="polite">
      <div id="bookingOff" hidden>
        <p>연습실 예약 시스템을 준비하고 있습니다. 그동안은 카카오톡으로 예약해주세요.</p>
        <a class="sys-btn" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 예약하기</a>
      </div>
      <div class="sys-soon" id="bookingSoon" hidden>
        <p class="sys-soon__tag">준비 중</p>
        <h2 class="sys-soon__h">연습실 예약은 11월 16일(월) 0시에 시작해요</h2>
        <p>그때부터 이 화면에서 바로 예약할 수 있어요. (화면을 열어 두면 0시에 저절로 바뀌어요)<br>궁금한 점은 실장님께 문의해주세요.</p>
      </div>
      <div class="sys-board" id="boardWrap">
        <h2 class="sys-h">빈 시간 보기</h2>
        <div class="sys-chips" id="days"></div>
        <div id="board" aria-live="polite"></div>
        <p class="sys-legend" aria-hidden="true"><span class="is-free">빈 시간</span><span class="is-taken">예약됨</span><span class="is-past">지난 시간</span></p>
      </div>
      <div id="whoBox" class="sys-section" aria-live="polite"></div>
      <div id="bookArea" class="sys-section" hidden>
        <p><strong id="hello"></strong> <button class="sys-link" type="button" id="switchUser">로그아웃</button></p>
        <div class="sys-section">
          <h2 class="sys-h">내 예약</h2>
          <ul class="sys-list" id="myList"></ul>
        </div>
        <div class="sys-section" id="newBook">
          <h2 class="sys-h">새 예약</h2>
          <p class="sys-note" id="rules"></p>
          <div id="rooms"></div>
          <div class="sys-pick">
            <span class="sys-pick__label" id="pickLabel">연습실과 시작 시간을 골라주세요.</span>
            <select id="hours" aria-label="이용 시간" disabled></select>
            <button class="sys-btn" type="button" id="bookBtn" disabled>예약하기</button>
          </div>
          <p class="sys-msg" id="bookMsg" role="status"></p>
        </div>
      </div>
    </section>
  </div>
"""

# ---------- CONSULT (reference 800x450) ----------
consult_icons = "\n".join([
    icon(97, 110, 48, 48, "YouTube", YT, youtube_svg(), scene="youtube", ko="유튜브"),
    thumb(70, 248, 37, 37, 1, "stage.jpg", scene="stage", ko="무대 · 원장님 소개"),
    thumb(128, 320, 37, 38, 2, "lesson.jpg", scene="lesson", ko="레슨 과정"),
    thumb(709, 205, 43, 50, 8, "debut.jpg", scene="debut", ko="데뷔 · 오디션 케어"),
    icon(641, 338, 58, 48, "my folder<small>내 폴더</small>", "booking.html", FOLDER, scene="me", ko="내 폴더 · 예약·일정·월말평가"),
])

consult = (head("Consult | 이송희보컬레슨",
                "이송희보컬레슨 상담 신청. 학원 카카오톡 채널에서 상담을 받습니다.")
           + f'<main class="stage wall consult" style="background-image:url(\'{img(0)}\')">\n'
           + nav("consult", "light") + "\n"
           + '  <div class="icons">\n' + consult_icons + "\n  </div>\n"
           + CONSULT_FORM
           + MY_FOLDER
           + "</main>\n" + foot("scene", "signin", "richtext", "grid", "photos", "evalcard", "visitrules", "roomrules", "drills", "mynotes"))

# ---------- BOOKING (practice rooms, paper theme) ----------
booking = (head("Booking | 이송희보컬레슨",
                "이송희보컬레슨 수강생 연습실 예약. 365일 24시간 연습실을 사전예약제로 운영합니다.")
           + '<main class="stage booking">\n'
           + nav("booking", "dark") + "\n"
           + BOOKING_APP
           + "</main>\n" + foot("signin", "booking"))

# ---------- APPLY: 학원 내방 오디션 신청서 (js/apply.js; 학원 구글 폼과 같은 질문) ----------
APPLY_APP = f"""  <div class="booking__inner">
    <h1 class="booking__title">audition apply</h1>
    <p class="booking__note">학원 내방 오디션 신청서 · 학원생만 신청할 수 있어요.</p>
    <section class="sys sys-card" id="applyApp" aria-live="polite">
      <div id="applyOff" hidden>
        <p>신청서를 준비하고 있어요. 그동안은 카카오톡으로 신청해주세요.</p>
        <a class="sys-btn" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 문의하기</a>
      </div>
      <div id="applyWho" class="sys-section"></div>
      <div id="applyArea" class="sys-section" hidden></div>
    </section>
    <p class="news__foot"><a class="pill-btn" href="audition.html">오디션 소식으로</a></p>
  </div>
"""
apply_page = (head("Audition Apply | 이송희보컬레슨", "이송희보컬레슨 학원 내방 오디션 신청서 (학원생 전용).")
              + '<main class="stage booking">\n'
              + nav("audition", "dark") + "\n"
              + APPLY_APP
              + "</main>\n" + foot("signin", "visitrules", "apply"))

# ---------- SPECIAL: 특강 선착순 접수 (js/special.js; 원장님 2026-12-22, 접수 시각은 서버가 기록 · 이름은 성만 보임) ----------
SPECIAL_APP = f"""  <div class="booking__inner">
    <h1 class="booking__title">special class</h1>
    <p class="booking__note">특강 접수 · 학원생만 · 먼저 접수한 순서예요.</p>
    <section class="sys sys-card" id="specialApp" aria-live="polite">
      <div id="specialOff" hidden>
        <p>접수 화면을 준비하고 있어요. 그동안은 카카오톡으로 문의해주세요.</p>
        <a class="sys-btn" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 문의하기</a>
      </div>
      <div id="specialWho" class="sys-section"></div>
      <div id="specialArea" class="sys-section" hidden></div>
    </section>
  </div>
"""
special_page = (head("특강 접수 | 이송희보컬레슨", "이송희보컬레슨 특강 선착순 접수 (학원생 전용).").replace(
                    '<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
                + '<main class="stage booking">\n'
                + nav("audition", "dark") + "\n"
                + SPECIAL_APP
                + "</main>\n" + foot("signin", "special"))

# ---------- TEACHER: 선생님 화면 (js/teacher.js; 카카오 로그인 → 원장님 승인 → 담당 학생 레슨 일지) ----------
TEACHER_APP = """  <div class="booking__inner booking__inner--wide">
    <h1 class="booking__title">teacher</h1>
    <p class="booking__note">선생님 전용 화면 · 담당 학생 레슨 일지 쓰기</p>
    <section class="sys sys-card" id="teacherApp" aria-live="polite"></section>
  </div>
"""
teacher_page = (head("선생님 | 이송희보컬레슨", "이송희보컬레슨 선생님 전용 화면.").replace(
                    '<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
                + '<main class="stage booking">\n'
                + nav("teacher", "dark") + "\n"
                + TEACHER_APP
                + "</main>\n" + foot("richtext", "grid", "photos", "fbstatus", "consultnote", "lessonroom", "dropouts", "consultlist", "ipsireport", "attendance", "mystudents", "reviewco", "teacher", season=False))

# ---------- PARENT: 학부모 화면 (js/parent.js; 원장님 2026-11-05, 부모님 카카오 → 학원 승인 → 자녀 월말평가 · 일정·공지 · 메시지 보기만) ----------
PARENT_APP = """  <div class="booking__inner">
    <h1 class="booking__title">parents</h1>
    <p class="booking__note">학부모 화면 · 자녀의 월말평가 · 학원 일정 · 공지 · 학원 메시지</p>
    <section class="sys sys-card" id="parentApp" aria-live="polite"></section>
  </div>
"""
parent_page = (head("학부모 | 이송희보컬레슨", "이송희보컬레슨 학부모 화면. 자녀의 월말평가 · 학원 일정 · 공지를 확인합니다.").replace(
                    '<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
               + '<main class="stage booking">\n'
               + nav("parent", "dark") + "\n"
               + PARENT_APP
               + "</main>\n" + foot("evalcard", "visitrules", "roomrules", "parent", season=False))

# ---------- GAMES: 보컬 오락실 (js/games.js) ----------
# (id, emoji, name, what, skill, group). fly·pitch·rhythm·breath live in js/games.js, the rest in js/games2.js
# (원장님 2026-10-28: docs/menu-ideas.md 미니게임 아이디어 1~14 전부, 2026-10-29 동요가 들어간 4번·10번은 뺌).
GAME_GROUPS = ["귀 게임", "목소리 게임 🎤", "리듬 게임", "퀴즈 · 이야기"]
GAME_LIST = [
    ("pitch", "🎹", "음정 퀴즈", "두 소리 중 더 높은 쪽은? 맞힐수록 어려워져요.", "귀 훈련", 0),
    ("simon", "🎼", "멜로디 따라치기", "건반이 들려준 멜로디를 순서대로. 맞힐 때마다 한 음씩 길어져요.", "기억력 · 음감", 0),
    ("solfa", "🔤", "계이름 맞히기", "'도'를 듣고, 다음 소리가 무슨 음인지 맞혀요.", "상대 음감", 0),
    ("mood", "☀️", "밝은 소리 / 슬픈 소리", "화음이 밝은 장조일까, 슬픈 단조일까?", "화성 감각", 0),
    ("meter", "💃", "몇 박자?", "3박 · 4박부터 6/8 · 스윙 · 엇박 · 변박까지 5단계!", "박자 감각", 0),
    ("fly", "🎤", "목소리로 날아라", "높은 소리는 위로, 낮은 소리는 아래로. 목소리로 새를 날려요.", "음정 조절", 1),
    ("breath", "💨", "숨 참기 챌린지", "한 음으로 '아~' 얼마나 길게 할 수 있을까?", "호흡", 1),
    ("target", "🎯", "음 맞추기 과녁", "피아노 음을 따라 불러서 과녁 가운데에 2초!", "음정 정확도", 1),
    ("stairs", "🪜", "음계 계단 오르기", "도레미로 한 칸씩. 어디까지 가나 = 내 음역대.", "음역대", 1),
    ("siren", "〰️", "사이렌 따라 그리기", "낮게→높게→낮게, 선을 목소리로 따라 그려요.", "워밍업", 1),
    ("cresc", "📢", "작게→크게", "선을 따라 점점 크게, 다시 점점 작게.", "강약 조절", 1),
    ("rhythm", "🥁", "리듬 탭", "박자에 맞춰 톡톡. 빠른지 늦은지 알려줘요.", "박자감", 2),
    ("echo", "🔁", "리듬 메아리", "들려준 리듬을 똑같이 두드려요. 점점 복잡해져요.", "리듬 기억", 2),
    ("lanes", "🎮", "4줄 리듬 게임", "곡 11개(발라드 · 록 · 힙합 · 트로트 …) · 난이도 4단계 · 롱노트! 떨어지는 화살표를 맞춰 눌러요.", "리듬 반응", 2),
    ("ox", "⭕", "보컬 OX 퀴즈", "고음은 목에 힘을 줘야 한다? 답마다 원포인트 레슨!", "보컬 상식", 3),
    ("sim", "🎬", "오디션 시뮬레이터", "JYP · SM · YG · 하이브 오디션 10문제, 문제마다 15초!", "오디션 연습", 3),
]

def game_window(gid, title, body):
    return (f'    <section class="game" data-panel="{gid}" hidden aria-label="{title}">\n'
            f'      <header class="game__bar"><span class="game__dots" aria-hidden="true"><i></i><i></i><i></i></span>'
            f'<h2>{title}.exe</h2><button type="button" class="game__close" data-close aria-label="닫기">✕</button></header>\n'
            f'      <div class="game__body">\n{body}'
            f'        <div class="game__result" role="status" hidden></div>\n'
            f'      </div>\n    </section>\n')

GAMES_BODY = {
    "fly": """        <div class="game__screen">
          <canvas aria-label="게임 화면"></canvas>
          <div class="game__overlay">
            <p class="game__msg"></p>
            <div class="game__row">
              <button type="button" class="game__btn" data-start="voice">🎤 목소리로 하기</button>
              <button type="button" class="game__btn game__btn--ghost" data-start="tap">👆 터치로 하기</button>
            </div>
          </div>
        </div>
        <p class="game__note">목소리는 녹음 · 전송되지 않아요. 이어폰을 끼면 더 정확해요.</p>
""",
    "pitch": """        <div class="pitch">
          <p class="pitch__lives" aria-label="남은 기회">♥♥♥</p>
          <p class="pitch__level"></p>
          <p class="pitch__status" role="status"></p>
          <div class="game__row pitch__choices">
            <button type="button" class="game__btn pitch__choice" data-answer="1" disabled>첫 번째 소리</button>
            <button type="button" class="game__btn pitch__choice" data-answer="2" disabled>두 번째 소리</button>
          </div>
          <div class="game__row">
            <button type="button" class="game__btn" data-start>시작</button>
            <button type="button" class="game__btn game__btn--ghost" data-replay>🔁 다시 듣기</button>
          </div>
        </div>
""",
    "rhythm": """        <div class="rhythm">
          <fieldset class="game__row rhythm__opts">
            <legend class="sr-only">빠르기</legend>
            <label><input type="radio" name="bpm" value="80"> 느리게</label>
            <label><input type="radio" name="bpm" value="100" checked> 보통</label>
            <label><input type="radio" name="bpm" value="120"> 빠르게</label>
            <label class="rhythm__quiet"><input type="checkbox" name="quiet"> 후반 8박은 소리 끄기 (도전)</label>
          </fieldset>
          <p class="rhythm__grade" aria-live="polite">준비</p>
          <button type="button" class="rhythm__pad" aria-label="박자에 맞춰 누르기">TAP</button>
          <p class="rhythm__dots" aria-hidden="true"></p>
          <div class="game__row">
            <button type="button" class="game__btn" data-start>시작 (4박 세고 시작해요)</button>
          </div>
          <p class="game__note">PC는 스페이스바로도 돼요. 소리가 나는 순간에 맞춰 누르세요.</p>
        </div>
""",
    "breath": """        <div class="breath">
          <p class="breath__secs">0.0</p>
          <p class="breath__unit">초</p>
          <p class="breath__medal">10초면 동메달</p>
          <div class="breath__graph"><canvas aria-label="음높이 그래프"></canvas></div>
          <p class="breath__status" role="status">숨을 크게 들이쉬고, 편한 음으로 '아~' 길게 내 보세요. 선이 평평할수록 안정적이에요.</p>
          <div class="game__row">
            <button type="button" class="game__btn" data-start>🎤 시작</button>
          </div>
          <p class="game__note">🥉 10초 · 🥈 15초 · 🥇 20초 · 👑 25초 · 목소리는 이 기기 안에서만 쓰여요.</p>
        </div>
""",
}

def game_cart(gid, emo, name, desc, tag):
    return (f'      <li><button type="button" class="arcade__cart" data-game="{gid}" aria-pressed="false">'
            f'<span class="arcade__emoji" aria-hidden="true">{emo}</span><b>{name}</b><span>{desc}</span>'
            f'<small class="arcade__tag">{tag}</small><small class="arcade__best" data-best="{gid}"></small>'
            f'<small class="arcade__top" data-top="{gid}" hidden></small></button></li>')
games_menu = "\n".join(
    f'    <h2 class="arcade__group">{grp}</h2>\n    <ul class="arcade__menu">\n'
    + "\n".join(game_cart(*g[:5]) for g in GAME_LIST if g[5] == gi) + "\n    </ul>"
    for gi, grp in enumerate(GAME_GROUPS))

games_page = (head("보컬 오락실 | 이송희보컬레슨", "이송희보컬레슨 미니게임 " + str(len(GAME_LIST)) + "개: " + ", ".join(g[2] for g in GAME_LIST) + ".")
              .replace("</head>", '<link rel="stylesheet" href="css/games.css">\n</head>')
              + '<main class="stage arcade-page">\n'
              + nav("games", "light") + "\n"
              + '  <div class="arcade" id="arcade">\n'
              + '    <header class="arcade__head">\n'
              + '      <p class="arcade__kicker">mini games</p>\n'
              + '      <h1>보컬 오락실</h1>\n'
              + '      <p>귀 · 목소리 워밍업 미니게임. 게임마다 난이도(쉬움 · 보통 · 어려움)를 골라요. 기록은 이 기기에만, 난이도마다 따로 남아요.</p>\n'
              + '      <p class="arcade__who" id="membersWho"></p>\n'
              + '    </header>\n'
              # 수강생 전용 (원장님 2026-10-29): js/gate.js shows the games after a Kakao sign-in
              + '    <section class="sys sys-card arcade__gate" id="membersGate" aria-live="polite"></section>\n'
              + '    <div data-members>\n'
              # 보컬오락실 이벤트 (원장님 2026-11-10): 기간 · 게임별 1등(이*희) · 내 순위, js/gameevent.js가 채움
              + '    <section class="arcade__event" id="arcadeEvent" hidden aria-live="polite"></section>\n'
              + games_menu + "\n"
              + "".join(game_window(g[0], g[2], GAMES_BODY.get(g[0], '        <div class="g2" data-g2></div>\n')) for g in GAME_LIST)
              + '    </div>\n'
              + '    <p class="arcade__more">실력은 레슨에서 → <a href="about-lesson.html">커리큘럼 보기</a> · <a href="consult.html">상담 신청</a></p>\n'
              + "  </div>\n"
              + "</main>\n" + foot("signin", "gate", "gameevent", "games", "games2"))

# ---------- AUDITION NEWS · RESULTS · TIPS: the old blog's posts, moved into the site ----------
# tools/import_blog.py → data/blog/index.json (lists) + data/blog/posts/<id>.json (post.html shows one).
POSTS = json.load(open(os.path.join(REPO, "data", "blog", "index.json"), encoding="utf-8"))
STATIC_KIND = {"내방": "visit", "오디션": "audition", "합격": "results"}
EMOJI = re.compile("[\u2600-\u27bf\U0001F000-\U0001FAFF\ufe0f\u200d]")

def esc(t):
    return (t or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def post_label(p):
    """[WAKEONE 엔터테인먼트] WAKEONE AUDITION → <b>WAKEONE 엔터테인먼트</b> WAKEONE AUDITION; the academy's own tag goes."""
    t = EMOJI.sub("", p["title"]).strip()
    if p["kind"] == "results" and p.get("stages"):
        names = " · ".join(f'{s["stage"]} {", ".join(s["names"])}'.strip() for s in p.get("stages", []))
        return f'<b>{esc(p.get("company") or t)}</b>' + (f' <span class="news__sub">{esc(names)}</span>' if names else "")
    m = re.match(r"\[([^\]]*)\]\s*(.*)", t)
    if m:
        head, rest = m.group(1).strip(), m.group(2).strip()
        if "보컬레슨" in head.replace(" ", ""):
            # [이송희 보컬레슨 2월 기획사 내방오디션 일정] 타이탄콘텐츠 → 타이탄콘텐츠 · 2월 기획사 내방오디션
            what = re.sub(r"^\d{4}\s*|이송희\s*보컬\s*레슨\s*|\s*일정$", "", head).strip()
            if rest and what:
                return f"<b>{esc(rest)}</b> {esc(what)}"
            return esc(rest or head)
        return f"<b>{esc(head)}</b> {esc(rest)}"
    return esc(t)

# 학원 내방 오디션 글은 제목 앞에 🏫 (원장님 2026-11-10 "글 제일 앞에 이모티콘")
VISIT_EMOJI = '<span class="news__emoji" aria-hidden="true">🏫</span>'

def news_card(p):
    return (f'        <li><a class="news__card" href="post.html?id={p["id"]}">'
            f'<time datetime="{p["date"]}">{p["date"].replace("-", ".")}</time><span class="news__what">{VISIT_EMOJI if p["kind"] == "visit" else ""}{post_label(p)}</span>'
            f'<span class="news__go" aria-hidden="true">→</span></a></li>\n')

def news_list(kind, first):
    items = [p for p in POSTS if p["kind"] == STATIC_KIND[kind]]
    if not items:
        return '      <p class="news__empty">아직 올라온 소식이 없습니다.</p>\n'
    out = '      <ul class="news__list">\n' + "".join(news_card(p) for p in items[:first]) + "      </ul>\n"
    if len(items) > first:
        out += ('      <details class="news__more"><summary>지난 소식 ' + str(len(items) - first) + '개 더 보기</summary>\n'
                '      <ul class="news__list">\n' + "".join(news_card(p) for p in items[first:]) + "      </ul></details>\n")
    return out

# Audition has two sub-pages (원장님 2026-10-28): audition news (오디션 소식) and results (합격자 현황).
CUR = ' aria-current="page"'

def subnav(current):
    links = [("news", "audition.html", "audition news", "오디션 소식"), ("results", "results.html", "results", "합격 현황"),
             ("interview", "interview.html", "interview", "합격자 인터뷰")]  # 합격자 인터뷰 (원장님 2026-11-04)
    return ('  <nav class="subnav" aria-label="오디션 메뉴">\n'
            + "".join(f'    <a href="{h}"{CUR if k == current else ""}>{t}<small>{ko}</small></a>\n' for k, h, t, ko in links)
            + "  </nav>\n")

def news_foot():
    # 맨 아래 "오디션 준비 상담하기" = 카카오톡 채널 1:1 채팅으로 바로 (원장님 2026-11-06)
    return ('    <div class="news__consult">\n'
            f'      <a class="news__consultbtn" href="{KAKAO}/chat" target="_blank" rel="noopener">💬 오디션 준비 상담하기</a>\n'
            '      <p>누르면 학원 카카오톡 채널 1:1 채팅으로 바로 연결됩니다.</p>\n'
            '    </div>\n')

# audition news 순서 (원장님 2026-11-06): 이번 달 오디션만 맨 위 → 바로 밑 기획사 오디션 정보 전체 → 학원 내방 오디션 지난 소식 · 인스타그램
NEWS_BODY = (
    '  <div class="booking__inner news">\n'
    '    <h1 class="booking__title">audition news</h1>\n'
    '    <p class="booking__note">학원 내방 오디션 일정과 기획사 오디션 소식입니다. (2020년~)</p>\n'
    # 이번 달 오디션: js/auditions.js가 audition_news에서 이번 달(한국 시간) 일정 · 마감인 것만 채움
    '    <section class="news__sec news__month" id="news-month" aria-labelledby="news-month-h">\n'
    '      <h2 id="news-month-h">이번 달 오디션</h2>\n'
    '      <p class="news__lede">이번 달 학원 내방 오디션과 기획사 오디션 일정입니다.</p>\n'
    '      <p class="news__empty">이번 달 오디션 일정은 정해지는 대로 올라옵니다.</p>\n'
    '    </section>\n'
    '    <section class="news__sec" data-news="오디션" aria-labelledby="news-open">\n'
    '      <h2 id="news-open">기획사 오디션 정보</h2>\n'
    '      <p class="news__lede">기획사 공개 · 온라인 오디션 소식입니다. 지원 전에 마감일을 꼭 확인하세요.</p>\n'
    + news_list("오디션", 8) +
    '    </section>\n'
    '    <section class="news__sec" data-news="내방" aria-labelledby="news-visit">\n'
    '      <h2 id="news-visit">학원 내방 오디션</h2>\n'
    '      <p class="news__lede">매월 기획사 신인개발팀 담당자가 학원에서 직접 심사합니다. 일정은 수업 시간과 카카오톡으로도 안내합니다.</p>\n'
    + news_list("내방", 6) +
    '    </section>\n'
    # 최신 소식은 인스타그램에 먼저 올라와요: 오디션반 계정의 최근 글을 그대로 보여줌 (원장님 2026-10-28)
    '    <section class="news__sec news__insta" aria-labelledby="news-insta">\n'
    '      <h2 id="news-insta">인스타그램 최신 소식</h2>\n'
    '      <p class="news__lede">내방 오디션 · 월말평가 일정은 인스타그램에 가장 먼저 올라옵니다.</p>\n'
    f'      <iframe class="news__instaframe" src="{blog.INSTA_AUDITION}embed/" title="이송희보컬레슨 오디션반 인스타그램 최근 글" loading="lazy"></iframe>\n'
    f'      <p class="news__foot"><a class="pill-btn" href="{blog.INSTA_AUDITION}" target="_blank" rel="noopener">인스타그램에서 전체 보기 ↗</a></p>\n'
    '    </section>\n'
    # 인스타그램에서 가져온 글 중 오디션·합격이 아닌 것 (js/auditions.js가 채우고 보여줌)
    '    <section class="news__sec" data-news="소식" aria-labelledby="news-school-h" id="news-school" hidden>\n'
    '      <h2 id="news-school-h">학원 소식</h2>\n'
    '      <p class="news__lede">월말평가 · 세미나 · 연습실 안내 등 학원 소식입니다.</p>\n'
    '      <p class="news__empty">아직 올라온 소식이 없습니다.</p>\n'
    '    </section>\n'
    + news_foot() +
    '  </div>\n')

RESULTS_BODY = (
    '  <div class="booking__inner news">\n'
    '    <h1 class="booking__title">results</h1>\n'
    '    <p class="booking__note">이송희보컬레슨 학생들의 기획사 · 오디션 합격 소식입니다. 학생 이름은 이니셜로 표기합니다.</p>\n'
    '    <section class="news__sec" data-news="합격" aria-labelledby="news-pass">\n'
    '      <h2 id="news-pass">합격자 현황</h2>\n'
    + news_list("합격", 20) +
    '      <p class="news__lede"><a href="about-results.html">기획사·방송·입시 합격 실적 전체 보기 →</a></p>\n'
    '    </section>\n'
    + news_foot() +
    '  </div>\n')

def audition_like(title, desc, sub, body, script="auditions"):
    return (head(title, desc)
            + '<main class="stage booking">\n'
            + nav("audition", "dark") + "\n"
            + subnav(sub) + body
            + "</main>\n" + foot(script))

# 합격자 인터뷰 (원장님 2026-11-04): 관리자 → 오디션 소식 → 합격자 인터뷰에서 올림 (public.interviews, js/interviews.js)
INTERVIEW_BODY = (
    '  <div class="booking__inner news">\n'
    '    <h1 class="booking__title">interview</h1>\n'
    '    <p class="booking__note">대형 · 유명 기획사 합격생의 선곡, 오디션 꿀팁, 스타일링입니다. 학생 이름은 이니셜로 표기합니다.</p>\n'
    '    <section class="ivv" id="ivVideos" aria-label="합격생 인터뷰 영상" hidden></section>\n'
    '    <ul class="iv-list" id="interviewList" aria-live="polite"><li class="news__empty">불러오는 중…</li></ul>\n'
    + news_foot() +
    '  </div>\n')

_seen_yt = set()
TIP_POSTS = []
for _p in POSTS:  # the same video was often posted again: keep the newest post of each
    if _p["kind"] == "tips" and not (_p.get("yt") and _p["yt"] in _seen_yt):
        _seen_yt.add(_p.get("yt"))
        TIP_POSTS.append(_p)
ACADEMY_POSTS = [p for p in POSTS if p["kind"] in ("academy", "curriculum")]

def tip_card(p):
    thumb = (f'<img src="https://i.ytimg.com/vi/{p["yt"]}/mqdefault.jpg" alt="" loading="lazy">' if p.get("yt")
             else '<span class="tip__noimg" aria-hidden="true">♪</span>')
    return (f'      <li><a class="tip" href="post.html?id={p["id"]}">{thumb}'
            f'<span class="tip__title">{post_label(p)}</span><time datetime="{p["date"]}">{p["date"].replace("-", ".")}</time></a></li>\n')

TIPS_BODY = (
    '  <div class="booking__inner news">\n'
    '    <h1 class="booking__title">one-point lesson</h1>\n'
    f'    <p class="booking__note">이송희 원장의 노래 꿀팁 영상 {len(TIP_POSTS)}개입니다.</p>\n'
    '    <ul class="tips-grid">\n' + "".join(tip_card(p) for p in TIP_POSTS) + '    </ul>\n'
    '    <section class="news__sec" id="academy" aria-labelledby="news-academy">\n'
    '      <h2 id="news-academy">학원 이야기</h2>\n'
    '      <p class="news__lede">예전에 올린 학원 소개 · 커리큘럼 · 시설 안내 글입니다. 최신 내용은 <a href="about.html">about</a>에서 확인하세요.</p>\n'
    '      <ul class="news__list">\n' + "".join(news_card(p) for p in ACADEMY_POSTS) + '      </ul>\n'
    '    </section>\n'
    + news_foot() +
    '  </div>\n')

tips_page = (head("One-point lesson | 이송희보컬레슨", "이송희보컬레슨 원포인트 레슨: 고음, 호흡, 오디션 준비 등 노래 꿀팁 영상 모음.")
             + '<main class="stage booking">\n' + nav("about", "dark") + "\n" + TIPS_BODY + "</main>\n" + foot())

post_page = (head("이송희보컬레슨", "이송희보컬레슨 소식")
             + '<main class="stage booking">\n' + nav("", "dark") + "\n"
             + '  <div class="booking__inner news">\n    <article class="post" id="post" aria-live="polite"><p class="news__empty">불러오는 중…</p></article>\n  </div>\n'
             + "</main>\n" + foot("post"))

audition_page = audition_like("Audition | 이송희보컬레슨",
                              "이송희보컬레슨 오디션 소식: 매월 학원 내방 오디션 일정, 기획사 공개·온라인 오디션 정보.", "news", NEWS_BODY)
results_page = audition_like("Results | 이송희보컬레슨",
                             "이송희보컬레슨 합격자 현황: 기획사·오디션 합격 소식.", "results", RESULTS_BODY)
interview_page = audition_like("Interview | 이송희보컬레슨",
                               "이송희보컬레슨 합격자 인터뷰: 대형 · 유명 기획사 합격생의 선곡, 오디션 꿀팁, 스타일링.", "interview",
                               INTERVIEW_BODY, "interviews")

# ---------- PRIVACY (paper theme, like booking) ----------
privacy_page = (head("개인정보처리방침 | 이송희보컬레슨", "이송희보컬레슨 홈페이지 개인정보처리방침.")
                + '<main class="stage booking">\n'
                + nav("privacy", "dark") + "\n"
                + '  <div class="booking__inner">\n' + privacy.body() + "  </div>\n"
                + "</main>\n" + foot())

# ---------- GUIDE: 홈페이지 사용법 (tools/guide.py; 학생 안내, 카톡 공지 문구는 docs/notice.md) ----------
guide_page = (head("Guide | 이송희보컬레슨", "이송희보컬레슨 홈페이지 사용법: 카카오 로그인, 연습실 예약, 내 폴더, 내방 오디션 신청.")
              + '<main class="stage booking">\n'
              + nav("guide", "dark") + "\n"
              + '  <div class="booking__inner">\n' + guide.body() + "  </div>\n"
              + "</main>\n" + foot())

# ---------- WELCOME: 신규 수강 안내 (tools/welcome.py, 원장님 2026-11-19) — 첫 레슨 알림톡 버튼이 여는 페이지, 검색 · 메뉴에는 없음 ----------
welcome_page = (head("신규 수강 안내 | 이송희보컬레슨", "이송희보컬레슨 신규 수강 안내: 공지 확인 방법, 연습실 예약, 첫 레슨 준비.")
                .replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
                + '<main class="stage booking">\n'
                + nav("welcome", "dark") + "\n"
                + '  <div class="booking__inner">\n' + welcome.body() + "  </div>\n"
                + "</main>\n" + foot())

# ---------- SCHOOLS: 입시 학교 찾기 (js/schools.js + data/schools.json, 원장님 2026-11-04) ----------
SCHOOLS_BODY = (
    '  <div class="booking__inner sch">\n'
    '    <h1 class="booking__title">school</h1>\n'
    '    <p class="booking__note">실용음악 · K-POP · 뮤지컬 입시 · 합격 결과와 학교 찾기</p>\n'
    '    <h2 class="sch-h2" id="pass">입시 합격 결과</h2>\n'
    + blog.school_pass() +
    '    <h2 class="sch-h2" id="finder">입시 학교 찾기 <small id="schoolUpdated">2027학년도 입시</small></h2>\n'
    '    <p class="sch-lede">학교 이름으로 검색하거나, 모집구분과 지역을 고르면 보컬 실기가 있는 학과를 보여줍니다. 원서접수 · 실기 · 합격 발표 일정은 오늘 기준으로 종료 · 접수 중 · D-day를 표시합니다.</p>\n'
    '    <div id="schoolApp" aria-live="polite"></div>\n'
    '    <p class="sch-foot">학교 · 학과 홈페이지, 커리어넷, 입시 경쟁률 사이트, 입시 기사를 모아 정리했습니다. '
    '원서 기간과 실기 내용은 해마다 바뀌므로 지원 전에 반드시 각 학교 모집요강으로 확인하세요.</p>\n'
    '    <p class="news__foot"><a class="pill-btn" href="consult.html">입시 상담 신청</a> '
    f'<a class="pill-btn" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 문의 ↗</a> '
    '<a class="pill-btn" href="results.html">날짜별 합격 소식</a></p>\n'
    '  </div>\n')
schools_page = (head("School · 입시 | 이송희보컬레슨", "이송희보컬레슨 입시 합격 결과와 실용음악과 · K-POP · 뮤지컬 입시 학교 찾기. 4년제 대학 · 전문대학 · 예술고를 지역별로 고르면 보컬 실기 학과와 원서 기간, 실기 내용을 볼 수 있습니다.")
                + '<main class="stage booking">\n'
                + nav("school", "dark") + "\n"
                + SCHOOLS_BODY
                + "</main>\n" + foot("schools", "passboard"))

# ---------- 404: 없는 주소 (GitHub Pages가 어느 주소에서나 이 파일을 보여줌 → 링크는 / 로 시작하게 fill에서 바꿈) ----------
# 예전 홈페이지(qshop) 주소로 들어오면 새 페이지로 보냄: 강사소개 · 온라인 강의 · 문의하기
OLD_URLS = {"/EBH1n": "/about.html", "/aKews": "/about.html", "/pTFHc": "/consult.html"}
notfound_page = (head("페이지를 찾을 수 없습니다 | 이송희보컬레슨", "이송희보컬레슨 · 없는 페이지입니다.").replace(
                     '<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
                 + '<script>(function(){var m=' + json.dumps(OLD_URLS) + ',p=location.pathname.replace(/\\/+$/,"");'
                 'if(m[p])location.replace(m[p]);})();</script>\n'
                 + '<main class="stage booking">\n'
                 + nav("", "dark") + "\n"
                 + '  <div class="booking__inner">\n'
                 '    <h1 class="booking__title">404</h1>\n'
                 '    <p class="booking__note">찾으시는 페이지가 없습니다. 주소가 바뀌었거나 지워진 페이지입니다.</p>\n'
                 '    <p class="news__foot"><a class="pill-btn" href="index.html">첫 화면으로</a> '
                 '<a class="pill-btn" href="audition.html">오디션 소식</a> '
                 '<a class="pill-btn" href="consult.html">상담 신청</a></p>\n'
                 '  </div>\n'
                 + "</main>\n" + foot())

out = {"welcome.html": welcome_page, "interview.html": interview_page, "schools.html": schools_page, "404.html": notfound_page, "guide.html": guide_page, "teacher.html": teacher_page, "parent.html": parent_page, "apply.html": apply_page, "special.html": special_page, "audition.html": audition_page, "results.html": results_page, "tips.html": tips_page, "post.html": post_page, "privacy.html": privacy_page, "index.html": home, "about.html": about, **{p[0]: about_sub(i) for i, p in enumerate(ABOUT_PAGES)}, "contact.html": contact, "consult.html": consult, "booking.html": booking, "games.html": games_page}
# css/js links carry ?v=<content hash>, so a browser never mixes a new script with an old stylesheet
# (2026-10-28: the new home button showed up page-sized while style.css was still the cached one)
ASSET = re.compile(r'((?:href|src)="((?:css|js)/[^"?]+))(?:\?v=[0-9a-f]+)?"')
def stamp(html):
    import hashlib
    def ver(m):
        f = os.path.join(REPO, m.group(2))
        if not os.path.exists(f):
            return m.group(0)
        return m.group(1) + "?v=" + hashlib.sha1(open(f, "rb").read()).hexdigest()[:8] + '"'
    return ASSET.sub(ver, html)

target = sys.argv[1] if len(sys.argv) > 1 else REPO
# 방문자 통계 (원장님 2026-11-10): 네이버 애널리틱스, 원장님 네이버 계정에서만 봄. 발급 ID는 페이지 소스에 원래 보이는 값(비밀 아님).
# 누구나 보는 페이지만 셈 — 관리자 · 선생님 · 학부모 · 예약 · 오락실 · 신청서(학생 · 선생님 도구 화면)는 뺌. 미리보기에서는 build_preview.py가 지움.
NAVER_WA = "1d7488aff4c28c0"
ANALYTICS_PAGES = {"index.html", "about.html", *[p[0] for p in ABOUT_PAGES], "schools.html", "audition.html", "results.html", "interview.html", "tips.html", "post.html",
                   "contact.html", "consult.html", "guide.html", "privacy.html", "404.html"}
ANALYTICS = ('<!-- naver analytics -->\n<script src="https://wcs.pstatic.net/wcslog.js"></script>\n'
             '<script>if (!window.wcs_add) window.wcs_add = {}; wcs_add["wa"] = "' + NAVER_WA + '"; if (window.wcs) wcs_do();</script>\n'
             '<!-- /naver analytics -->\n')
def fill(name, html):
    if name in ANALYTICS_PAGES:
        html = html.replace("</body>", ANALYTICS + "</body>", 1)
    ld = f'<script type="application/ld+json">{LD}</script>\n' if name in LD_PAGES else ""
    if name in ("post.html", "404.html"):  # post.html?id=… 글마다 주소가 달라서 대표 주소를 적지 않음
        html = re.sub(r'<link rel="canonical"[^>]*>\n|<meta property="og:url"[^>]*>\n', "", html)
    html = html.replace("{{PAGE}}", "" if name == "index.html" else name).replace("{{LD}}", ld)
    # 페이지마다 색을 조금씩 다르게 (원장님 2026-11-25 "톤온톤") — css/style.css [data-page]
    html = html.replace("<body>", f'<body data-page="{name[:-5]}">', 1)
    if name == "404.html":  # /a/b/없는주소 에서도 css·그림·링크가 맞게
        html = re.sub(r'((?:href|src)=")(?!https?:|/|#|mailto:|tel:|data:)', r'\1/', html)
        html = html.replace("url('assets/", "url('/assets/")
    return html
for name, html in out.items():
    with open(os.path.join(target, name), "w") as f:
        f.write(fill(name, stamp(html)))
# 검색엔진 안내 (2026-10-31): 관리자·선생님 화면은 빼고, 공개 페이지 + 옮겨온 블로그 글
SITEMAP_PAGES = ["", "about.html", *[p[0] for p in ABOUT_PAGES], "schools.html", "audition.html", "results.html", "interview.html", "tips.html", "contact.html", "consult.html",
                 "guide.html", "games.html", "booking.html", "privacy.html"]
with open(os.path.join(target, "robots.txt"), "w") as f:
    f.write("User-agent: *\nDisallow: /admin.html\nDisallow: /teacher.html\nDisallow: /parent.html\nAllow: /\n\nSitemap: " + SITE + "sitemap.xml\n")
with open(os.path.join(target, "sitemap.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for pth in SITEMAP_PAGES:
        f.write(f"  <url><loc>{SITE}{pth}</loc></url>\n")
    for p in POSTS:
        f.write(f"  <url><loc>{SITE}post.html?id={p['id']}</loc><lastmod>{p['date']}</lastmod></url>\n")
    f.write("</urlset>\n")
# admin.html is written by hand: only its links get the stamp
admin = os.path.join(REPO, "admin.html")
admin_html = open(admin).read()  # read first: opening for "w" empties the file
with open(admin, "w") as f:
    f.write(stamp(admin_html))
missing = sorted(set(range(20)) - set(IMG))
print("wrote", ", ".join(out), "| missing images:", missing or "none")
