"""3D 홈페이지 가안 묶음 만들기 (미리보기용, 실제 홈페이지 파일은 읽기만 함).
    python3 docs/redesign/3d-home/build.py OUT_DIR
1) tools/build_preview.py --explain 으로 지금 홈페이지의 체험 모드 사본(가짜 데이터)을 만들고
2) 첫 화면을 3D 건물(index.html · app.js · world.js)로 바꾸고, 내 폴더는 3D 위에 펼치게 붙이고
3) 안쪽 페이지마다 간판 메뉴와 그 방의 3D 그림(pages.js · pages.css · rooms/)을 붙이고
4) 갈색 계열 색을 3D 건물의 청록 계열로 바꿈."""
import colorsys, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
out = os.path.abspath(sys.argv[1])
shutil.rmtree(out, ignore_errors=True)
subprocess.run([sys.executable, os.path.join(REPO, "tools", "build_preview.py"), out, "--explain"], check=True)
P = lambda *a: os.path.join(out, *a)
read = lambda f: open(f, encoding="utf-8").read()


def write(f, s):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, "w", encoding="utf-8").write(s)


# 가안에서 안 쓰는 것: 관리자 화면, 첫 화면 계절 장식, 새해 시안
for f in ["admin.html", "css/admin.css", "js/admin.js", "js/specialadmin.js", "js/practicetools.js", "js/payments.js", "js/fbstatus.js", "js/newyear.js",
          "js/newyear3d.js", "js/xsnow.js", "js/wish3d.js", "js/wishtree.js", "js/wishdata.js", "js/popup.js", "js/newsbadge.js", "js/intro.js", "js/install.js"]:
    if os.path.exists(P(f)) and not any('"' + f + '"' in read(P(h)) for h in ("teacher.html", "parent.html") if f not in ("js/install.js",)):
        os.remove(P(f))
shutil.rmtree(P("assets", "img", "xmas"), ignore_errors=True)


# ---- 색: 갈색 · 크림색 → 청록 · 흰색 (빨강 · 노랑 · 파랑처럼 뜻이 있는 색은 그대로) ----
def teal(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    d = h * 360
    if s < .04 or not (d <= 52 or d >= 345):
        return None
    if l > .8:
        return None if s > .97 and l < .9 else (.45, l, .22)
    if l > .55:
        return None if s > .62 else (.48, l, min(s, .26))
    return None if s > .52 else (.49, l, min(max(s, .3), .42))


def swap_hex(m):
    v = m.group(1)
    t = teal(*(int(v[i:i + 2], 16) for i in (0, 2, 4)))
    return m.group(0) if not t else "#%02x%02x%02x" % tuple(round(c * 255) for c in colorsys.hls_to_rgb(*t))


def swap_rgba(m):
    t = teal(*(int(x) for x in m.group(1, 2, 3)))
    return m.group(0) if not t else "rgba(%d,%d,%d," % tuple(round(c * 255) for c in colorsys.hls_to_rgb(*t))


KEEP = re.compile(r"\.dr__|\.g2__|kakao|\.rt-|\.gs__|\.photo|yt|\.g3__")  # 그래프 · 게임 · 색 고르기 판은 색이 곧 뜻
for f in ["css/style.css", "css/system.css", "css/games.css"]:
    lines = read(P(f)).split("\n")
    s = "\n".join(l if KEEP.search(l) else re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,", swap_rgba, re.sub(r"#([0-9A-Fa-f]{6})\b", swap_hex, l)) for l in lines)
    # 굵은 글씨체는 미리보기에서 막힌 주소라, 있는 글씨를 굵게 그리게 함
    s = re.sub(r'@font-face\{[^}]*jsdelivr[^}]*\}\n?', "", s)
    write(P(f), s)

# ---- 안쪽 페이지 ----
HEAD, FOOT = '<link rel="stylesheet" href="css/pages.css">\n</head>', '<script src="js/rooms.js"></script>\n<script src="js/pages.js"></script>\n'
SAMPLE = """<script>
// 가안: 처음 열면 가짜 학생(김시우)으로 로그인된 상태. 로그아웃하면 로그인 화면도 볼 수 있음
(function () { try { if (!localStorage.getItem("v3-first")) { localStorage.setItem("v3-first", "1"); window.LeeshAPI.kakao.save({ access: "demo:kakao-sample", refresh: "demo", expires: Math.floor(Date.now() / 1000) + 3650 * 86400 }); } } catch (e) { /* 저장이 막힌 기기 */ } })();
</script>
"""
# 공용 컴퓨터 안내 띠는 가안에서 안 보이게
HOMEPC = ' try { localStorage.setItem("leesh_public", "0"); } catch (e) { /* 저장이 막힌 기기 */ }'
MIN = '<script>document.addEventListener("DOMContentLoaded", function () { setTimeout(function () { var b = document.querySelector(".demo-bar .demo-min"); if (b) b.click(); }, 0); });</script>\n'
fake = re.search(r'FAKE\s*=\s*"([^"]+)"', read(P("js", "demo.js"))).group(1)
SAMPLE = SAMPLE.replace("demo:", fake)
desk = read(P("index.html"))
for page in sorted(f for f in os.listdir(out) if f.endswith(".html") and f != "index.html"):
    s = read(P(page))
    s = re.sub(r'<script src="js/(?:install|popup|newsbadge|intro|xsnow|wish\w+)\.js"></script>\n?', "", s)
    s = s.replace('<script src="js/demo.js"></script>\n', '<script src="js/demo.js"></script>\n' + SAMPLE, 1)
    s = re.sub(r'window\.LEESH\.blogBase = "[^"]*";', 'window.LEESH.blogBase = "";' + HOMEPC, s)
    s = s.replace("</head>", HEAD, 1).replace("</body>", FOOT + MIN + "</body>", 1)
    if page in ("about.html", "contact.html", "consult.html"):  # 3D 그림으로 대신한 예전 사진 꾸밈
        s = re.sub(r'<div class="ph [^>]*><img [^>]*></div>', "", s).replace("background-image:url('assets/img/00.webp')", "")
    write(P(page), s)

# ---- 첫 화면: 3D 건물 + 지금 홈페이지의 내 폴더 ----
folder = re.search(r'  <section class="scene scene--book" id="scene-me".*?\n  </section>\n', desk, re.S).group(0).replace("← 바탕화면", "건물로 돌아가기")
scripts = re.findall(r'<script src="js/(?:config|api|demo|scene|signin|richtext|grid|photos|evalcard|visitrules|roomrules|drills|mynotes)\.js"></script>', desk)
scripts.insert(1, '<script>window.LEESH.blogBase = ""; window.LEESH.demoExplain = true;' + HOMEPC + '</script>')
at = scripts.index('<script src="js/demo.js"></script>')
scripts.insert(at + 1, SAMPLE.strip())
home = re.sub(r"<!-- FOLDER:.*?-->\n", lambda m: folder + "\n".join(scripts) + "\n" + MIN, read(os.path.join(HERE, "index.html")))
for f in ["rooms.js", "world.js", "app.js"]:
    home = home.replace('src="%s"' % f, 'src="js/%s"' % f)
write(P("index.html"), home)
for f in ["rooms.js", "world.js", "app.js", "pages.js"]:
    shutil.copy(os.path.join(HERE, f), P("js", f))
shutil.copy(os.path.join(HERE, "pages.css"), P("css", "pages.css"))
if os.path.isdir(os.path.join(HERE, "rooms")):
    shutil.copytree(os.path.join(HERE, "rooms"), P("rooms"), dirs_exist_ok=True)

# CCTV 동의서는 이미 낸 것으로 (폴더를 누르면 바로 안쪽이 보이게)
demo = read(P("js", "demo.js"))
assert "(db.cctv || {})[who.id] || null" in demo
write(P("js", "demo.js"), demo.replace("(db.cctv || {})[who.id] || null", "(db.cctv || {})[who.id] || { agree: true, at: new Date(Date.now() - 864e5).toISOString(), minor: false }"))

# ---- 옮긴 블로그 글: 목록마다 최근 글만 (전부는 800개라 미리보기에 안 들어감) ----
posts = []
for page, n in (("about-tips.html", 12), ("tips.html", 16), ("audition.html", 10), ("results.html", 8)):
    ids = list(dict.fromkeys(re.findall(r"post\.html\?id=(\d+)", read(P(page)))))[:n]
    posts += [i for i in ids if i not in posts]
os.makedirs(P("data", "blog"), exist_ok=True)
shutil.copy(os.path.join(REPO, "data", "blog", "index.json"), P("data", "blog", "index.json"))
pack = {}  # 글마다 파일 하나 대신 한 파일로 (미리보기에 올리는 파일 수를 줄임)
for i in posts:
    pack[i] = json.loads(read(os.path.join(REPO, "data", "blog", "posts", i + ".json")))
    if os.path.isdir(os.path.join(REPO, "assets", "blog-posts", i)):
        shutil.copytree(os.path.join(REPO, "assets", "blog-posts", i), P("assets", "blog-posts", i))
write(P("data", "blog", "posts.json"), json.dumps(pack, ensure_ascii=False))
one = 'fetch(BASE + "data/blog/posts/" + id + ".json").then(function (r) { if (!r.ok) throw r; return r.json(); })'
assert one in read(P("js", "post.js"))
write(P("js", "post.js"), read(P("js", "post.js")).replace(one, 'fetch("data/blog/posts.json").then(function (r) { return r.json(); }).then(function (all) { if (!all[id]) throw id; return all[id]; })'))
write(P("js", "post.js"), read(P("js", "post.js")).replace("글을 찾을 수 없습니다.", "이 가안에는 최근 글만 넣었습니다."))

# 이 가안에서는 post.html의 유튜브 창이 안 열려서, 누르면 유튜브로 넘어가게 · 유튜브 표지 그림도 막혀서 재생 표시 그림으로
PLAY = "rooms/play.webp"
s = read(P("js", "post.js"))
assert 'el("button", "post__yt")' in s and 'b.addEventListener("click", function () {\n      var f = el("iframe"' in s
s = s.replace('el("button", "post__yt")', 'el("a", "post__yt")').replace('b.addEventListener("click", function () {\n      var f = el("iframe"', 'b.href = "https://www.youtube.com/watch?v=" + vid; b.target = "_blank"; b.rel = "noopener";\n    b.addEventListener("v3-off", function () {\n      var f = el("iframe"')
s = s.replace('"https://i.ytimg.com/vi/" + vid + "/hqdefault.jpg"', '"%s"' % PLAY)
write(P("js", "post.js"), s)
for f in ["tips.html", "js/mynotes.js"]:
    s = read(P(f))
    s = re.sub(r'src="https://i\.ytimg\.com/[^"]+"', 'src="%s"' % PLAY, s)
    s = re.sub(r'"https://i\.ytimg\.com/vi/" \+ [\w.]+ \+ "/\w+\.jpg"', '"%s"' % PLAY, s)
    write(P(f), s)
# 합격자 인터뷰 영상: 가벼운 3개만
vids = json.load(open(os.path.join(REPO, "data", "interview_videos.json"), encoding="utf-8"))
vids["videos"] = [{k: v for k, v in x.items() if k != "drive"} for x in vids["videos"] if x["key"] in ("v1", "v3", "v4")]
os.makedirs(P("assets", "interviews"), exist_ok=True)
for v in vids["videos"]:
    for k in ("file", "poster"):
        shutil.copy(os.path.join(REPO, v[k]), P(v[k]))
write(P("data", "interview_videos.json"), json.dumps({"videos": vids["videos"]}, ensure_ascii=False))

# 아무 데서도 안 부르는 그림 · 스크립트는 뺌
CARDS = set(re.findall(r"'([\w-]+)'\]", read(os.path.join(HERE, "rooms.js"))))  # 방 카드 사진은 이름만 적혀 있음
texts = {f: read(f) for d, _, fs in os.walk(out) for f in (os.path.join(d, x) for x in fs) if f.endswith((".html", ".js", ".css", ".json"))}
for d, _, fs in os.walk(out):
    for f in fs:
        rel = os.path.relpath(os.path.join(d, f), out)
        if rel.startswith(("assets/img/", "js/")) and f.rsplit(".", 1)[0] not in CARDS and not any(f in t for k, t in texts.items() if k != os.path.join(d, f)):
            os.remove(os.path.join(d, f))

for v in ["fflate", "pdfjs", "soundtouch"]:  # 관리자 화면에서만 쓰는 것
    shutil.rmtree(P("js", "vendor", v), ignore_errors=True)
for f in ["icon-180.png", "icon-192.png", "icon-512.png", "share.jpg"]:
    if os.path.exists(P("assets", "img", f)):
        os.remove(P("assets", "img", f))
for page in (f for f in os.listdir(out) if f.endswith(".html")):
    write(P(page), re.sub(r'<(?:link rel="(?:apple-touch-)?icon"|meta (?:property="og:|name="twitter:))[^>]*>\n', lambda m: m.group(0) if "favicon.ico" in m.group(0) else "", read(P(page))))

files = [os.path.join(d, f) for d, _, fs in os.walk(out) for f in fs]
print(len(files), "files", round(sum(map(os.path.getsize, files)) / 1e6, 1), "MB →", out)
