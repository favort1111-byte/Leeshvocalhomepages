"""Build a 체험 모드 copy of the site: every page gets js/demo.js, so booking,
consult and admin work on fake data in the browser with no database.
    python3 tools/build_preview.py OUT_DIR
Used for private previews before launch; the real pages are never touched.
    python3 tools/build_preview.py OUT_DIR --explain
builds the 설명용 copy (원장님 2026-11-07): same fake data, but the bar only offers
학생 · 선생님 · 학부모 (no 관리자 link) so it can be shown to students and teachers."""
import os, re, shutil, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ["welcome.html", "interview.html", "schools.html", "index.html", "about.html", "about-director.html", "about-teachers.html", "about-lesson.html", "about-rules.html", "about-why.html", "about-care.html", "about-results.html", "about-rooms.html", "about-tips.html", "contact.html", "consult.html", "booking.html", "games.html", "audition.html", "results.html", "tips.html", "post.html", "privacy.html", "apply.html", "teacher.html", "parent.html", "guide.html", "admin.html"]
API = '<script src="js/api.js"></script>\n'
BLOG_BASE = "https://raw.githubusercontent.com/favort1111-byte/Leeshvocalhomepages/claude/dazzling-bardeen-mw08yt/"

out = sys.argv[1]
EXPLAIN = "--explain" in sys.argv[2:]
os.makedirs(out, exist_ok=True)
for page in PAGES:
    html = open(os.path.join(REPO, page)).read()
    html = re.sub(r'((?:href|src)="(?:css|js)/[^"?]+)\?v=[0-9a-f]+"', r'\1"', html)  # the preview copy is always fresh
    assert API in html, page
    html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")  # 미리보기(아티팩트)는 설치 대상 아님
    html = re.sub(r'<!-- naver analytics -->.*?<!-- /naver analytics -->\n', "", html, flags=re.S)  # 미리보기는 방문자 통계에 안 셈
    html = html.replace(API, API + '<script src="js/demo.js"></script>\n')
    # 800 moved blog posts + pictures don't fit in the preview: post.html and 내 폴더 read them from GitHub
    html = html.replace('<script src="js/config.js"></script>\n', '<script src="js/config.js"></script>\n<script>window.LEESH.blogBase = "' + BLOG_BASE + '";' + (' window.LEESH.demoExplain = true;' if EXPLAIN else '') + '</script>\n')
    if page not in ("admin.html", "teacher.html", "parent.html") and not EXPLAIN:  # 2027 정미년 새해 화면 시안 (js/newyear.js): 실제 홈페이지엔 아직 안 넣음 (원장님 2026-12-05), 작업 현황 미리보기에만 · 첫 화면은 크게, 다른 메뉴는 가볍게 (원장님 2026-12-08)
        html = html.replace("</body>", '<script src="js/newyear.js"></script>\n</body>', 1)
        if page == "index.html":  # 해돋이 언덕 해 → 3D 설날 마을 (js/newyear3d.js, 원장님 2026-12-08)
            html = html.replace("</body>", '<script src="js/newyear3d.js"></script>\n</body>', 1)
    if page == "index.html" and not EXPLAIN:  # 기본기 연습 (js/drills.js, 원장님 2026-12-11): 실제 홈페이지엔 아직 안 넣음 → 작업 현황 미리보기의 내 폴더에만 탭 · 칸 · 스크립트
        for a, b in (('          <button type="button" role="tab" aria-selected="false" data-book-tab="logs">', '          <button type="button" role="tab" aria-selected="false" data-book-tab="drills">기본기 연습</button>\n'),
                     ('        <div class="book__page" data-book-page="logs" id="myLogs" hidden></div>', '        <div class="book__page" data-book-page="drills" id="myDrills" hidden></div>\n'),
                     ('<script src="js/mynotes.js"></script>', '<script src="js/drills.js"></script>\n')):
            assert html.count(a) == 1, a
            html = html.replace(a, b + a, 1)
    if page == "index.html":  # names the preview in the artifact gallery
        html = html.replace("<title>이송희보컬레슨 | 강남 선릉역 1:1 보컬학원</title>", "<title>" + ("이송희보컬레슨 체험 (설명용)" if EXPLAIN else "이송희보컬레슨 작업 현황") + "</title>")
    open(os.path.join(out, page), "w").write(html)
for folder in ["css", "js", os.path.join("assets", "img"), os.path.join("assets", "fonts")]:  # (assets/blog-posts and data/blog stay on GitHub)
    shutil.copytree(os.path.join(REPO, folder), os.path.join(out, folder), dirs_exist_ok=True)
os.makedirs(os.path.join(out, "data"), exist_ok=True)
shutil.copy(os.path.join(REPO, "data", "schools.json"), os.path.join(out, "data", "schools.json"))  # 입시 학교 찾기
for f in ["favicon.ico"]:  # 탭 아이콘
    shutil.copy(os.path.join(REPO, f), os.path.join(out, f))
print("preview written to", out)
