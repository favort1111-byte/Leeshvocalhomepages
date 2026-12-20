/* 눈 내리는 첫 화면 · 8비트판 (원장님 2026-12-04 올림, 12/26까지 · 12/27 0시(한국)부터 저절로 안 나옴 (원장님 2026-12-20 "26일까지 운영")):
   네모 눈송이 + 아이콘 위 계단 모양 눈 모자 + 굴뚝 · 산타 · 고양이 + 썰매 + 오른쪽 아래 소원나무(누르면 js/wish3d.js 마을) */
(function () {
  if (Date.now() >= Date.parse('2026-12-27T00:00:00+09:00') || window.LEESH_NY_PREVIEW) return; // 체험 모드 새해 미리보기 중엔 안 나옴
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 아이콘 위 눈 모자: 18칸 × 5칸 (아이콘은 16칸 그림)
  var CAP = [
    '....WWWW...WWWW...',
    '..WWWWWWWWWWWWWW..',
    '.WWWWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWWWW',
    'SSWSSWWSSSWSSWWSSS',
    '.S..S......S....S.'
  ];
  var col = { W: '#FFFFFF', S: '#C9D6E6' };
  var r = '';
  CAP.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (col[row[x]]) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + col[row[x]] + '"/>'; });
  var capSvg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 6" shape-rendering="crispEdges">' + r + '</svg>');
  var st = document.createElement('style');
  st.textContent =
    '#xsnow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9000;image-rendering:pixelated}' +
    '.icon__img{position:relative}' +
    '.icon__img.x-cap::after{content:"";position:absolute;z-index:2;left:-6.25%;width:112.5%;top:-12%;height:37.5%;' +
    'background:url("' + capSvg + '") center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none;' +
    'filter:drop-shadow(0 2px 0 rgba(40,30,30,.18))}' +
    '#xdrift{position:fixed;left:0;bottom:0;width:100%;height:60px;pointer-events:none;z-index:8999;image-rendering:pixelated}' +
    '#xsnowbtn{position:fixed;right:12px;bottom:66px;z-index:9001;font:600 13px/1 "Gmarket Sans",sans-serif;padding:9px 13px;border-radius:0;border:0;' +
    'background:#1D4948;color:#fff;box-shadow:3px 3px 0 #0E2524;cursor:pointer}';
  document.head.appendChild(st);
  var cv = document.createElement('canvas'); cv.id = 'xsnow'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var dc = document.createElement('canvas'); dc.id = 'xdrift'; dc.setAttribute('aria-hidden', 'true'); document.body.appendChild(dc);
  var btn = document.createElement('button'); btn.id = 'xsnowbtn'; btn.type = 'button'; document.body.appendChild(btn);
  var cx = cv.getContext('2d'), dx2 = dc.getContext('2d'), flakes = [], W = 0, H = 0, on = true, mouse = { x: -999, y: -999 }, T = 0, last = 0;
  var P = 4; // 한 칸 = 4px
  function label() { btn.textContent = on ? '❄ 눈 끄기' : '❄ 눈 내리기'; }
  label();
  btn.addEventListener('click', function () { on = !on; if (!on) cx.clearRect(0, 0, W, H); label(); });
  // 큰 눈송이 (8비트 결정 모양 7×7)
  var BIG = ['...X...', '.X.X.X.', '..XXX..', 'XXXXXXX', '..XXX..', '.X.X.X.', '...X...'];
  function make(any) {
    var q = Math.random(), l = q < 0.55 ? 0 : q < 0.94 ? 1 : 2;
    return { x: Math.random() * W, y: any ? Math.random() * H : -20, l: l, v: (l === 0 ? 0.35 : l === 1 ? 0.7 : 1.1) + Math.random() * 0.4,
      a: Math.random() * 6.28, w: Math.random() * 0.012 + 0.004, o: l === 0 ? 0.55 : l === 1 ? 0.9 : 0.85, s: l === 0 ? 2 : l === 1 ? (Math.random() < 0.5 ? 3 : 4) : 3 };
  }
  // 바닥에 칸칸이 쌓인 눈
  function drift() {
    var w = innerWidth, h = 60, n = Math.ceil(w / P);
    dc.width = n; dc.height = h / P; dc.style.width = (n * P) + 'px';
    var seed = 7, hts = [], base = 6;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    var cur = 5;
    for (var i = 0; i < n; i++) {
      if (i % 3 === 0) { cur += rnd() < 0.5 ? -1 : 1; if (rnd() < 0.15) cur += rnd() < 0.5 ? -2 : 2; cur = Math.max(3, Math.min(11, cur)); }
      hts.push(cur);
    }
    var rows = h / P; dx2.clearRect(0, 0, n, rows);
    for (i = 0; i < n; i++) {
      var top = rows - hts[i];
      dx2.fillStyle = '#E3EAF3'; dx2.fillRect(i, top + 1, 1, hts[i]);
      dx2.fillStyle = '#FFFFFF'; dx2.fillRect(i, top, 1, Math.max(1, hts[i] - 3));
      if (i % 7 === 3) { dx2.fillStyle = '#C9D6E6'; dx2.fillRect(i, rows - 2, 1, 1); }
    }
    void base;
  }
  function size() {
    W = innerWidth; H = innerHeight; cv.width = Math.ceil(W / 2); cv.height = Math.ceil(H / 2);
    cx.setTransform(0.5, 0, 0, 0.5, 0, 0); cx.imageSmoothingEnabled = false;
    var want = Math.min(170, Math.round(W * H / 9000)); while (flakes.length < want) flakes.push(make(true)); flakes.length = want;
    drift();
  }
  function snap(v, g) { return Math.round(v / g) * g; }
  function frame(ts) {
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; T += dt;
    if (on && !document.documentElement.classList.contains('scene-lock')) { // 내 폴더가 열려 있으면 쉼 (렉 줄이기)
      var s = dt * 60, wind = Math.sin(T * 0.25) * 0.35;
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.a += f.w * s; f.y += f.v * s; f.x += (Math.sin(f.a) * 0.45 + wind * (0.5 + f.l * 0.5)) * s;
        var ddx = f.x - mouse.x, ddy = f.y - mouse.y, dd = ddx * ddx + ddy * ddy;
        if (dd < 8100 && dd > 1) { dd = Math.sqrt(dd); f.x += ddx / dd * (90 - dd) * 0.05 * s; f.y += ddy / dd * (90 - dd) * 0.02 * s; }
        if (f.y > H + 20 || f.x < -30 || f.x > W + 30) { flakes[i] = make(false); if (f.x < -30 || f.x > W + 30) flakes[i].y = Math.random() * H; continue; }
        cx.globalAlpha = f.o; cx.fillStyle = '#FFFFFF';
        var px = snap(f.x, 2), py = snap(f.y, 2);
        if (f.l === 2) {
          var u = f.s;
          for (var yy = 0; yy < 7; yy++) for (var xx = 0; xx < 7; xx++) if (BIG[yy][xx] === 'X') cx.fillRect(px + (xx - 3) * u, py + (yy - 3) * u, u, u);
        } else {
          cx.fillRect(px, py, f.s * 2, f.s * 2);
        }
      }
      cx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }

  // 오른쪽 아래 8비트 트리 (23칸 × 32칸): 별 · 3단 잎 · 가지 끝 눈 · 반짝이는 전구 · 나무 밑동
  (function () {
    var Wd = 23, Hd = 32, cells = [], mid = 11;
    function put(x, y, c, k) { cells.push([x, y, c, k || '']); }
    // 별
    [[11,0],[10,1],[11,1],[12,1],[9,2],[10,2],[11,2],[12,2],[13,2],[10,3],[11,3],[12,3],[10,4],[12,4]].forEach(function (q) { put(q[0], q[1], '#FFD23F', 'star'); });
    put(11, 1, '#FFF4B0', 'star');
    // 잎 3단: [시작 줄, 줄 수, 맨 위 반폭, 맨 아래 반폭]
    var tiers = [[5, 7, 1, 6], [11, 8, 3, 8], [18, 9, 4, 11]];
    tiers.forEach(function (t) {
      for (var j = 0; j < t[1]; j++) {
        var y = t[0] + j, hw = Math.round(t[2] + (t[3] - t[2]) * j / (t[1] - 1));
        for (var x = mid - hw; x <= mid + hw; x++) {
          var shade = x > mid + hw * 0.35 ? '#1E6B3A' : x < mid - hw * 0.6 ? '#3FA45B' : '#2E8B4A';
          put(x, y, shade);
        }
        if (j === t[1] - 1) { // 가지 끝 눈
          for (var x2 = mid - hw; x2 <= mid + hw; x2++) if ((x2 + y) % 3 !== 0) put(x2, y, '#FFFFFF');
        }
      }
      // 맨 윗줄 눈
      put(mid, t[0], '#FFFFFF');
    });
    // 전구 (깜빡임 그룹 a / b)
    [[9,8,'#FF4D4D','a'],[13,9,'#4DA6FF','b'],[11,10,'#FFD23F','a'],[8,13,'#FFD23F','b'],[14,14,'#FF4D4D','a'],[11,15,'#4DA6FF','b'],[6,16,'#FF4D4D','b'],[16,16,'#FFD23F','a'],
     [9,19,'#4DA6FF','a'],[13,20,'#FF4D4D','b'],[5,22,'#FFD23F','a'],[17,22,'#4DA6FF','a'],[11,22,'#FF4D4D','a'],[8,24,'#FF4D4D','b'],[15,24,'#FFD23F','b'],[3,25,'#4DA6FF','b'],[19,25,'#FF4D4D','b']
    ].forEach(function (q) { put(q[0], q[1], q[2], 'l' + q[3]); });
    // 밑동
    for (var y = 27; y < 31; y++) for (var x = 9; x <= 13; x++) put(x, y, x === 13 ? '#5A3420' : '#7A4A2A');
    for (x = 7; x <= 15; x++) put(x, 31, '#FFFFFF');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Wd + ' ' + Hd + '" shape-rendering="crispEdges">' +
      cells.map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="1" height="1" fill="' + c[2] + '"' + (c[3] ? ' class="' + c[3] + '"' : '') + '/>'; }).join('') + '</svg>';
    var tw = document.createElement('button'); tw.id = 'xtree'; tw.type = 'button'; tw.setAttribute('aria-label', '연말 소원나무 열기'); tw.innerHTML = svg +
      '<span class="xtree__say">소원 남기기 ♡</span>';
    document.body.appendChild(tw);
    tw.addEventListener('click', function () { var w = window.LeeshWish3D || window.LeeshWishTree; if (w) w.open(tw.getBoundingClientRect()); });
    var ts = document.createElement('style');
    ts.textContent =
      '#xtree{position:fixed;right:max(18px,3vw);bottom:22px;z-index:9002;width:92px;height:128px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(3px 3px 0 rgba(30,20,20,.25))}' +
      '#xtree:hover svg,#xtree:focus-visible svg{transform:translateY(-3px)}#xtree svg{transition:transform .15s steps(2)}' +
      '.xtree__say{position:absolute;right:62%;bottom:88%;white-space:nowrap;font:700 13px/1 "Gmarket Sans",sans-serif;color:#1D2A2A;background:#fff;padding:8px 10px;' +
      'box-shadow:0 -3px 0 #fff,0 3px 0 #fff,-3px 0 0 #fff,3px 0 0 #fff,3px 3px 0 3px rgba(30,20,20,.25);animation:xbob 1.6s steps(2) infinite}' +
      '.xtree__say::after{content:"";position:absolute;right:6px;bottom:-12px;width:9px;height:9px;background:#fff;box-shadow:3px 3px 0 #fff;clip-path:polygon(0 0,100% 0,100% 100%)}' +
      '@keyframes xbob{0%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
      '.xtree__orn{position:absolute;width:6px;height:6px;margin:-3px 0 0 -3px;background:#FFD23F;box-shadow:0 0 6px #FFE98A;animation:xblink 1s steps(1) infinite}' +
      '#xscene{position:fixed;inset:0;z-index:9050;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,10,12,.72)}' +
      '#xscene[hidden]{display:none}' +
      '.xscene__frame{position:relative;width:min(960px,100%,calc((100vh - 32px) * 1.327));aspect-ratio:1168/880;' +
      'box-shadow:0 -4px 0 #FBF8F3,0 4px 0 #FBF8F3,-4px 0 0 #FBF8F3,4px 0 0 #FBF8F3,10px 10px 0 4px rgba(0,0,0,.35);animation:xpop .35s steps(4)}' +
      '@keyframes xpop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}' +
      '.xscene__frame img{display:block;width:100%;height:100%;image-rendering:pixelated}' +
      '.xscene__title{position:absolute;left:0;right:0;top:3.5%;text-align:center;color:#FBF8F3;font-family:"Gmarket Sans",sans-serif;text-shadow:3px 3px 0 #2A1C1E;pointer-events:none}' +
      '.xscene__title b{display:block;font-size:clamp(22px,4.6vw,42px);letter-spacing:-.02em}' +
      '.xscene__title span{display:block;margin-top:6px;font-size:clamp(12px,1.7vw,16px)}' +
      '.xscene__go{position:absolute;left:35.2%;width:29.6%;top:89.6%;height:7.4%;border:0;background:transparent;color:#3E2C2E;cursor:pointer;' +
      'font:700 clamp(12px,2.1vw,20px) "Gmarket Sans",sans-serif}' +
      '.xscene__go:hover,.xscene__go:focus-visible{color:#1D4948;transform:translateY(-2px)}' +
      '.xscene__x{position:absolute;right:10px;top:10px;width:40px;height:40px;border:0;background:#FBF8F3;color:#3E2C2E;font:700 18px sans-serif;cursor:pointer;box-shadow:3px 3px 0 rgba(0,0,0,.35)}' +
      '.xscene__tag{position:absolute;width:2.2%;aspect-ratio:3/4;margin:-1% 0 0 -1.1%;background:#FFF4C9;box-shadow:0 0 0 2px #C9A56A,0 0 10px #FFE98A;animation:xpop .3s steps(3)}' +
      '.xscene__tag::before{content:"";position:absolute;left:50%;top:-60%;width:1px;height:60%;background:#E8D7A8}' +
      '#xwish{position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,20,20,.55)}' +
      '#xwish[hidden]{display:none}' +
      '.xwish__box{width:min(380px,100%);background:#FBF8F3;color:#1D2A2A;padding:20px;font-family:"Gmarket Sans",sans-serif;' +
      'box-shadow:0 -4px 0 #1D4948,0 4px 0 #1D4948,-4px 0 0 #1D4948,4px 0 0 #1D4948,8px 8px 0 4px rgba(0,0,0,.3)}' +
      '.xwish__t{margin:0 0 6px;font-size:20px;font-weight:700}.xwish__t span{font-size:14px;color:#4A5656}' +
      '.xwish__s{margin:0 0 12px;font-size:13px;line-height:1.5;color:#4A5656}' +
      '#xwishText{width:100%;box-sizing:border-box;font:16px/1.5 "Gmarket Sans",sans-serif;padding:10px;border:3px solid #1D4948;border-radius:0;background:#fff;color:#1D2A2A;resize:none}' +
      '.xwish__row{display:flex;gap:8px;margin-top:12px}.xwish__row button{flex:1;min-height:44px;font:700 15px "Gmarket Sans",sans-serif;border:0;border-radius:0;cursor:pointer}' +
      '.xwish__no{background:#E3E0DA;color:#1D2A2A}.xwish__go{background:#1D4948;color:#fff;box-shadow:3px 3px 0 #0E2524}' +
      '.xwish__done{margin:10px 0 0;font-size:14px;font-weight:700;color:#1D4948;text-align:center}' +
      '.xwish__star{position:fixed;z-index:9200;width:14px;height:14px;margin:-7px 0 0 -7px;background:#FFD23F;box-shadow:0 0 12px #FFE98A;' +
      'clip-path:polygon(50% 0,62% 38%,100% 38%,69% 60%,80% 100%,50% 76%,20% 100%,31% 60%,0 38%,38% 38%);transition:transform 1.4s cubic-bezier(.3,.7,.4,1)}' +
      '#xtree svg{width:100%;height:100%;display:block}' +
      '#xtree .la{animation:xblink 1.2s steps(1) infinite}' +
      '#xtree .lb{animation:xblink 1.2s steps(1) -.6s infinite}' +
      '#xtree .star{animation:xstar 1.6s steps(2) infinite}' +
      '@keyframes xblink{0%{opacity:1}50%{opacity:.25}}' +
      '@keyframes xstar{0%{opacity:1}50%{opacity:.75}}' +
      '@media (max-width:600px){#xtree{width:69px;height:96px;bottom:18px}.xtree__say{font-size:12px;padding:6px 8px}}' +
      '@media (prefers-reduced-motion:reduce){#xtree *{animation:none!important}}' +
      '#xsnowbtn{right:auto!important;left:12px}';
    document.head.appendChild(ts);
  })();
  // 아이콘마다 다르게: 절반쯤만 눈 모자 · 두 곳은 굴뚝(연기) · 한 곳은 산타 · 한 곳은 고양이가 빼꼼
  (function () {
    function px(rows, colr) {
      var w = rows[0].length, h = rows.length, o = '';
      rows.forEach(function (row, y) { for (var x = 0; x < w; x++) if (colr[row[x]]) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + colr[row[x]] + '"/>'; });
      return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + o + '</svg>') + '")';
    }
    var C = { R: '#D62B35', r: '#A81E28', W: '#FFFFFF', w: '#DCE4EE', S: '#F3D2B5', K: '#2A1C1E', P: '#E79A9A', B: '#B5523B', b: '#8E3B2A', G: '#C9D6E6', O: '#F2A65A', o: '#D9803A', p: '#F6B3BE' };
    var CHIM = px(['WWWWWWWW', 'WWWWWWWW', 'GWWWWWWG', '.BBbBBB.', '.BBBBbB.', '.bBBBBB.', '.BBBbBB.', '.BbBBBB.', '.BBBBBb.', '.BBbBBB.'], C);
    var SANTA = px(['.......RRR......', '......RRRRR..W..', '.....RRRRRRRWWW.', '....RRRRRRRR.W..', '...WWWWWWWWWW...', '...WSSSSSSSSW...', '...SSKSSSSKSS...', '...SSSSPPSSSS...',
      '...WWSSSSSSWW...', '...WWWWWWWWWW...', '....WWWWWWWW....', '..RRRWWWWWWRRR..', '.RRRRRRWWRRRRRR.', 'RRRRRRRWWRRRRRRR'], C);
    var ARM = px(['.WW.', 'WWWW', 'WWWW', '.RR.', '.RR.', '.RR.', '.RR.', 'RRR.'], C);
    var CAT = px(['.O...........O.', 'OOO.........OOO', 'OpOO.......OOpO', 'OOOOOOoOoOOOOOO', 'OOOOOOOOOOOOOOO', 'OOKKOOOOOOOKKOO', 'OOKWOOOOOOOKWOO', 'OOOOOOpppOOOOOO', 'OOOOOOOpOOOOOOO', '.OOOOOOOOOOOOO.', '..OOOOOOOOOOO..'], C);
    var PAW = px(['..OOO.....OOO..', '.OOOOO...OOOOO.', '.OoOoO...OoOoO.'], C);
    var TAIL = px(['.OO', 'OOo', 'OO.', 'oO.', 'OO.', 'Oo.', 'OO.', 'oO.', 'OO.'], C);
    var PLAN = ['cap', '', 'chim', 'santa', 'cap', '', 'cap', 'cat', 'cap', '', 'chim', '', 'cap', 'cap'], launchers = [];
    document.querySelectorAll('.icons .icon').forEach(function (a, i) {
      var im = a.querySelector('.icon__img'); if (!im) return;
      var k = PLAN[i % PLAN.length];
      if (!k) launchers.push(im);
      if (k === 'cap' || k === 'chim') im.classList.add('x-cap');
      if (k === 'chim') { var c = document.createElement('span'); c.className = 'x-chim'; c.innerHTML = '<i></i><i></i><i></i>'; im.appendChild(c); }
      if (k === 'santa') { var s2 = document.createElement('span'); s2.className = 'x-peek x-peek--santa'; s2.innerHTML = '<span class="x-santa"><b></b></span>'; im.appendChild(s2); }
      if (k === 'cat') { var c2 = document.createElement('span'); c2.className = 'x-peek x-peek--cat'; c2.innerHTML = '<span class="x-cat"></span>'; im.appendChild(c2); var pw = document.createElement('span'); pw.className = 'x-paw'; im.appendChild(pw); var tl = document.createElement('span'); tl.className = 'x-tail'; im.appendChild(tl); }
    });
    var cs = document.createElement('style');
    cs.textContent =
      '.x-chim{position:absolute;z-index:3;right:6%;bottom:80%;width:34%;aspect-ratio:8/10;background:' + CHIM + ' center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none}' +
      '.x-chim i{position:absolute;left:30%;bottom:90%;width:40%;aspect-ratio:1;background:#EEF1F5;opacity:0;animation:xsmoke 3.6s steps(6) infinite}' +
      '.x-chim i:nth-child(2){animation-delay:-1.2s}.x-chim i:nth-child(3){animation-delay:-2.4s}' +
      '@keyframes xsmoke{0%{transform:translate(0,0) scale(.6);opacity:.9}100%{transform:translate(70%,-260%) scale(1.3);opacity:0}}' +
      '.x-peek{position:absolute;bottom:100%;overflow:hidden;pointer-events:none}' +
      '.x-peek--santa{left:6%;width:88%;aspect-ratio:16/16}' +
      '.x-santa{position:absolute;left:0;right:0;bottom:0;aspect-ratio:16/14;background:' + SANTA + ' center/100% 100% no-repeat;image-rendering:pixelated;animation:xpeek 5s ease-in-out infinite}' +
      '.x-santa b{position:absolute;right:-2%;bottom:6%;width:22%;aspect-ratio:4/8;background:' + ARM + ' center/100% 100% no-repeat;image-rendering:pixelated;transform-origin:30% 100%;animation:xwave .5s steps(2) infinite alternate}' +
      '.x-peek--santa{aspect-ratio:16/17}' +
      '@keyframes xpeek{0%,8%{transform:translateY(100%)}22%,78%{transform:translateY(0)}92%,100%{transform:translateY(100%)}}' +
      '@keyframes xwave{from{transform:rotate(-20deg)}to{transform:rotate(25deg)}}' +
      '.x-peek--cat{left:8%;width:84%;aspect-ratio:15/11}' +
      '.x-cat{position:absolute;inset:0;background:' + CAT + ' center/100% 100% no-repeat;image-rendering:pixelated;animation:xcat 6s ease-in-out infinite}' +
      '@keyframes xcat{0%,70%{transform:translateY(8%) rotate(0)}76%{transform:translateY(8%) rotate(-6deg)}82%{transform:translateY(8%) rotate(5deg)}88%{transform:translateY(70%)}94%,100%{transform:translateY(8%)}}' +
      '.x-paw{position:absolute;z-index:3;left:8%;width:84%;top:-4%;aspect-ratio:15/3;background:' + PAW + ' center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none}' +
      '.x-tail{position:absolute;z-index:0;right:-14%;bottom:40%;width:12%;aspect-ratio:3/9;background:' + TAIL + ' center/100% 100% no-repeat;image-rendering:pixelated;transform-origin:20% 100%;animation:xtail 1.6s ease-in-out infinite alternate;pointer-events:none}' +
      '@keyframes xtail{from{transform:rotate(-12deg)}to{transform:rotate(16deg)}}' +
      // 휴대폰(아이콘이 3줄 격자): 위 아이콘 이름을 가리지 않게 작게
      '@media (max-width:760px){.x-peek--santa{left:30%;width:40%}.x-peek--cat{left:27%;width:46%}.x-paw{left:27%;width:46%;top:-2%}.x-tail{right:-8%;width:9%}.x-chim{width:26%;bottom:84%}}' +
      '@media (prefers-reduced-motion:reduce){.x-chim i,.x-santa,.x-santa b,.x-cat,.x-tail{animation:none}.x-chim i{opacity:.6}}';
    document.head.appendChild(cs);

    // 아무 장식 없는 아이콘에서 루돌프 썰매 산타가 출발해 오른쪽으로 날아감 (번갈아 가며)
    function sleighSvg() {
      var R = [], add = function (x, y, w, h, c, cl) { R.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (cl ? ' class="' + cl + '"' : '') + '/>'); };
      // 썰매 · 산타 · 선물 자루
      add(2, 4, 3, 4, '#9A6A44'); add(3, 3, 1, 1, '#7A4E30');
      add(5, 0, 4, 2, '#D62B35'); add(9, 1, 1, 1, '#FFFFFF'); add(5, 2, 4, 1, '#FFFFFF'); add(5, 3, 3, 2, '#F3D2B5'); add(6, 3, 1, 1, '#2A1C1E'); add(5, 5, 3, 1, '#FFFFFF'); add(4, 6, 6, 2, '#D62B35');
      add(9, 3, 1, 3, '#D62B35', 'sw'); add(9, 2, 1, 1, '#FFFFFF', 'sw');
      add(1, 8, 13, 3, '#D62B35'); add(1, 8, 13, 1, '#FFD23F'); add(12, 6, 2, 2, '#D62B35'); add(13, 5, 1, 1, '#FFD23F');
      add(1, 12, 14, 1, '#FFD23F'); add(14, 11, 1, 1, '#FFD23F'); add(3, 11, 1, 1, '#B8862B'); add(11, 11, 1, 1, '#B8862B');
      // 고삐
      add(14, 7, 5, 1, '#5A3A2E');
      // 루돌프
      add(18, 6, 8, 3, '#9A6A44'); add(17, 6, 1, 1, '#FFFFFF'); add(26, 3, 2, 4, '#9A6A44'); add(27, 2, 4, 3, '#9A6A44'); add(31, 3, 1, 1, '#FF3344'); add(29, 2, 1, 1, '#2A1C1E');
      add(27, 0, 1, 2, '#5A3A2E'); add(26, 0, 1, 1, '#5A3A2E'); add(29, 0, 1, 2, '#5A3A2E'); add(30, 0, 1, 1, '#5A3A2E'); add(20, 7, 4, 1, '#FFD23F');
      add(19, 9, 1, 2, '#7A4E30', 'fa'); add(25, 9, 1, 2, '#7A4E30', 'fa'); add(18, 9, 1, 1, '#7A4E30', 'fb'); add(20, 9, 1, 1, '#7A4E30', 'fb'); add(24, 9, 1, 1, '#7A4E30', 'fb'); add(26, 9, 1, 1, '#7A4E30', 'fb');
      return '<svg viewBox="0 0 32 13" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' + R.join('') + '</svg>';
    }
    var fs = document.createElement('style');
    fs.textContent =
      '.x-fly{position:fixed;z-index:8998;left:0;top:0;pointer-events:none;will-change:transform;filter:drop-shadow(2px 3px 0 rgba(30,20,30,.25))}' +
      '.x-fly svg{display:block;width:100%;height:auto;image-rendering:pixelated}' +
      '.x-fly .fb{opacity:0}.x-fly .fa,.x-fly .fb{animation:xgal .36s steps(1) infinite}.x-fly .fb{animation-delay:-.18s}' +
      '@keyframes xgal{0%{opacity:1}50%{opacity:0}}' +
      '.x-fly .sw{animation:xsw .4s steps(1) infinite}@keyframes xsw{50%{transform:translateY(-1px)}}' +
      '.x-spark{position:fixed;z-index:8997;width:5px;height:5px;background:#FFD23F;pointer-events:none;box-shadow:0 0 6px #FFE98A;animation:xsp 0.9s steps(4) forwards}' +
      '.x-spark:nth-child(3n){background:#FFFFFF}@keyframes xsp{to{transform:translateY(10px) scale(.3);opacity:0}}' +
      '.x-launch{animation:xhop .5s steps(4)}@keyframes xhop{40%{transform:translateY(-8px) scale(1.06)}}';
    document.head.appendChild(fs);
    var li = 0;
    function launch() {
      if (document.hidden || !launchers.length || document.documentElement.classList.contains('scene-lock')) return;
      var im = launchers[li++ % launchers.length], b = im.getBoundingClientRect();
      if (b.width < 4 || b.bottom < 0 || b.top > innerHeight) return;
      im.classList.remove('x-launch'); void im.offsetWidth; im.classList.add('x-launch');
      var el = document.createElement('div'); el.className = 'x-fly'; el.innerHTML = sleighSvg();
      var w = Math.max(54, b.width * 1.5); el.style.width = w + 'px'; document.body.appendChild(el);
      var x0 = b.left + b.width / 2 - w * 0.35, y0 = b.top + b.height * 0.2, t0 = performance.now(), lastSp = 0;
      (function step(t) {
        var k = (t - t0) / 1000, x = x0 + k * k * 60 + k * (innerWidth * 0.2), rise = Math.min(1, k / 0.8), y = y0 - rise * (b.height * 0.9 + 30) - k * 18 + Math.sin(k * 5) * 6;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (-8 + Math.sin(k * 5) * 3).toFixed(1) + 'deg)';
        if (t - lastSp > 70) { lastSp = t; var sp = document.createElement('span'); sp.className = 'x-spark'; sp.style.left = (x + w * 0.05) + 'px'; sp.style.top = (y + w * 0.3 + Math.random() * 8) + 'px'; document.body.appendChild(sp); setTimeout(function () { sp.remove(); }, 950); }
        if (x < innerWidth + 40 && k < 9) requestAnimationFrame(step); else el.remove();
      })(t0);
    }
    if (!reduce && launchers.length) { setTimeout(function tick() { launch(); setTimeout(tick, 4200 + Math.random() * 2600); }, 2200); }
  })();
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
  addEventListener('resize', size); size(); requestAnimationFrame(frame);
})();
