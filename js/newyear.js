/* 2027 정미년(붉은 양의 해) 새해 첫 화면 (원장님 2026-12-05 "크리스마스 끝나고 정미년 홈페이지 준비", 1월 1일 ~ 1월 31일만):
   빨강 · 금색 8비트 꽃잎 + 아이콘 복주머니 + 하늘의 방패연 + 오른쪽 아래 붉은 양(누르면 새해 창)
   새해 창 = 🔮 보컬 새해 운세(이 기기에 하루 한 번, 저장 안 함) · 🎯 2027 내 목표(익명 한 줄, 서버 goal_*, 쓰기 · ♡는 학원생 · 선생님만)
   기간 밖에는 아무것도 안 함. 미리보기는 window.LEESH_NY_PREVIEW = true */
(function () {
  var now = Date.now();
  var on = (now >= Date.parse('2027-01-01T00:00:00+09:00') && now < Date.parse('2027-02-01T00:00:00+09:00')) || window.LEESH_NY_PREVIEW;
  if (!on) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function px(rows, colr) {
    var w = rows[0].length, h = rows.length, o = '';
    rows.forEach(function (row, y) { for (var x = 0; x < w; x++) if (colr[row[x]]) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + colr[row[x]] + '"/>'; });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + o + '</svg>';
  }
  function url(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var C = { R: '#D63A2F', r: '#A3261F', W: '#FFD9CF', F: '#F7E6CC', K: '#2A1C1E', P: '#F09A92', H: '#E8B23A', h: '#B5821A', L: '#4A2C2A', B: '#2A1C1E',
    G: '#E8B23A', g: '#B5821A', N: '#1D4948', n: '#143534', Y: '#FFE79A', w: '#FFFFFF', p: '#F6B3BE', b: '#2F6FB5' };

  // 양 (원장님 2026-12-05 고른 ① 하얀 양 + 빨간 댕기 · 빨간 목도리, 26칸 × 21칸, 두 걸음): 몽실몽실 하얀 털 · 동그란 얼굴 · 큰 눈 · 분홍 볼 · 갈색 뿔
  var GC = { O: '#4A3A36', R: '#FBF7F1', Q: '#FFFFFF', r: '#E3D9CC', F: '#FFE1CF', f: '#F4C9B2', K: '#2A1C1E', w: '#FFFFFF', P: '#FF9FAE', m: '#D0545A',
    H: '#C9A27A', h: '#9C7653', L: '#6B5048', B: '#2A1C1E', S: '#E5484D', T: '#C7353A', k: '#8E2428' };
  var GOAT = ['....................OO.OO.', '...................OSSOSSO', '...............OOOOOSTkTSO', '..............ORRQQROOOOO.', '.............ORQRRRRRQRO..', '............OHHRRRRRRRHHO.', '............OHhRRFFFRRhHO.', '..OOO.OOO.OOOOOFFFFFFFOO..', '.ORQROQRROQRROFFFFFFFFFO..', 'ORQRRRRRRRRRROFwKFFFwKFO..', 'ORRRRRRRRRRRROFKKFFFKKFO..', 'ORRRQRRRRRRRROPPFFFFFPPO..', 'ORRRRRRRRQRRROFFFmFmFFFO..', 'ORRRRRRRRRRRRROfffmfffO...', '.OrRRRRRRRRRROTSTSTSTSTO..', '.OrrrrrrrrrrrrOOSTOOOOO...', '..OrrrOrrrOrrrOOTSO.......', '...OOO.OOO.OOO..OO........'];
  var LEGA = ['...LL..LL.LL.LL...........', '...LL..LL.LL.LL...........', '...BB..BB.BB.BB...........'], LEGB = ['..LL..LL.LL...LL..........', '..LL..LL.LL...LL..........', '..BB..BB.BB...BB..........'];
  var goatA = px(GOAT.concat(LEGA), GC), goatB = px(GOAT.concat(LEGB), GC);
  // 정면 양 ⑤ 설빔 (원장님 2026-12-08 "1번이랑 5번이 마음에 들어"): 빨간 댕기 + 색동 소매 한복, 22칸 × 21칸
  var FC = { U: '#FFFFFF', W: '#FFE7A8', Y: '#F7C948', V: '#3FA66B', a: '#E5484D', b: '#F7C948', c: '#3FA66B', d: '#4F86D9', e: '#F48FB1' };
  for (var gk in GC) if (!FC[gk]) FC[gk] = GC[gk];
  var FRONT = ['...............OO.OO......', '...........OOOOSSOSSO.....', '.........OORQROSTkTSO.....', '.......OORRQRRQOOOOO......', '......OHHRRRRRRRRHHO......', '......OHRRRRRRRRRRHO......', '......OhRRRFFFFRRRhO......', '......OOFFFFFFFFFFOO......', '.....OPOFFFFFFFFFFOPO.....', '.....OOOFwKFFFFwKFOOO.....', '.......OFKKFFFFKKFO.......', '.......OPPFFFFFFPPO.......', '........OFFmFmFFFO........', '.......OSOOfmffOOSO.......', '......ObSSSOOOOSSSbO......', '......OcSSSSUUSSSScO......', '......OdSSSSSSTTSSdO......', '......OeSSSSSSSTTSeO......', '.......OSSSSSSSTSSO.......', '........OOOSSSSOOO........', '........BB.OOOO.BB........'];
  var front = px(FRONT, FC);
  // 첫 화면(아이콘이 있는 곳)은 크게, 다른 메뉴는 가볍게 (원장님 2026-12-08 "다른 메뉴들도 다 한번")
  var home = !!document.querySelector('.icons .icon');
  if (!home) document.documentElement.classList.add('ny-lite');
  // 복주머니 (9 × 10)
  var POUCH = url(px(['...GGG...', '..G.g.G..', '...RRR...', '..RRRRR..', '.RRGGGRR.', 'RRRGRGRRR', 'RRRGGGRRR', 'RRRRRRRRR', '.RRRRRRR.', '..rrrrr..'], C));
  // 방패연 (11 × 13 + 꼬리)
  var KITE = px(['wwwwwwwwwww', 'wRRRRwbbbbw', 'wRRRRwbbbbw', 'wRRRwwwbbbw', 'wRRwRRRwbbw', 'wwwRRRRRwww', 'wGGwRRRwGGw', 'wGGGwwwGGGw', 'wGGGGwGGGGw', 'wGGGGwGGGGw', 'wwwwwwwwwww',
    '.....R.....', '....R......', '.....R.....', '......R....', '.....R.....'], C);

  // 아기 양 (17 × 10, 두 걸음): 하얀 털 · 분홍 귀 · 볼
  var LC = { O: '#4A3A36', W: '#FFF8EE', w: '#EBD9C7', F: '#FFE9D6', K: '#2A1C1E', P: '#FF9AA2', E: '#F7A6A0', m: '#C2463F', L: '#5A2E29', R: '#E0483B' };
  var LAMB = ['..OO.OO.OO.OOOO..', '.OWWOWWOWWOWWWWO.', 'OWWWWWWWWEOFFFFFO', 'OWWWWwWWWWOFKFKFO', 'OWWWWWWWWWOPFFFPO', 'OWWwWWWWWWOFFmFFO', '.OwwwwwwwwwOFFFO.', '..OOOOOOOOORRO...'];
  var LLA = ['...LL..LL.LL.LL..', '...OO..OO.OO.OO..'], LLB = ['..LL..LL...LL.LL.', '..OO..OO...OO.OO.'];
  var lambA = px(LAMB.concat(LLA), LC), lambB = px(LAMB.concat(LLB), LC);
  // 아이콘 뒤에서 빼꼼 (아기 양 얼굴 9 × 8)
  var PEEK = px(['.OO.OOOO.', 'OWWOWWWWO', 'OWFFFFFWO', 'EFKFFFKFE', 'OFFFFFFFO', 'OPFFmFFPO', '.OFFFFFO.', '..OOOOO..'], LC);
  // 제목 옆에 앉은 아기 양 (11 × 13, 다리 흔들기 두 장)
  var SIT = ['.OO.OOO.OO.', 'OWWOWWWOWWO', 'OWFFFFFFFWO', 'EFFKFFFKFFE', 'OFFFFFFFFFO', 'OPFFFmFFFPO', '.OFFFFFFFO.', 'OWWOOOOOWWO', 'OWWWWRWWWWO', 'OWWWWWWWWWO', '.OOOOOOOOO.'];
  var sitA = px(SIT.concat(['..LL...LL..', '..OO...OO..']), LC), sitB = px(SIT.concat(['...LL.LL...', '...OO.OO...']), LC);
  var POUCHSVG = px(['...GGG...', '..G.g.G..', '...RRR...', '..RRRRR..', '.RRGGGRR.', 'RRRGRGRRR', 'RRRGGGRRR', 'RRRRRRRRR', '.RRRRRRR.', '..rrrrr..'], C);
  // 아이콘 장식: 복건(남자아이 검은 두건) · 조바위(여자아이 겨울 모자) · 작은 방패연 · 떡국 그릇
  var BOKGEON = px(['.....KK.....', '....KkkK....', '...KkkkkK...', '..KkkkkkkK..', '.KkkkkkkkkK.', 'KkkkkkkkkkkK', 'YYYYYYYYYYYY', 'K..........K', 'K..........K'], { K: '#22222E', k: '#3A3A4C', Y: '#E8B23A' });
  var JOBAWI = px(['......RR......', '.....RYYR.....', '..KKKKRRKKKK..', '.KkYkkkkkkYkK.', 'KkkkkkkkkkkkkK', 'Kp..........pK', 'Kp..........pK', '.R..........R.'], { K: '#3A2A4A', k: '#5A3E7A', Y: '#E8B23A', R: '#E5484D', p: '#F48FB1' });
  var MINIKITE = px(['wwwwwwwww', 'wRRRwbbbw', 'wRRwwwbbw', 'wwwwKwwww', 'wGGwwwGGw', 'wGGGwGGGw', 'wwwwwwwww', '...R.....', '....R....', '...R.....'], { w: '#FFF8EC', R: '#E5484D', b: '#4F86D9', G: '#3FA66B', K: '#3E2C2E' });
  var BOWL = px(['.WYWwGWYW..', 'OWWWWWWWWO.', 'OBBBBBBBBO.', '.OBBBBBBO..', '..OBBBBO...', '...OOOO....'], { O: '#3E2C2E', W: '#FFFFFF', w: '#F4EEE2', Y: '#F7C948', G: '#3FA66B', B: '#4F86D9' });
  // 해돋이 언덕 (첫 화면 오른쪽 아래, 엄마 양이 서 있는 곳): 8비트 눈 덮인 언덕
  var HILLSVG = px(['...........wwwwwww..........', '........wwwgggggggww........', '......wwggggGggggggggw......', '....wwgggGggggggggGgggww....', '..wwgggggggggGggggggggggww..', '.wgggGggggggggggggGggggggw..', 'wggggggggggGgggggggggggggggw', 'gggGgggggggggggggGgggggggggg', 'gggggggggGgggggggggggggGgggg'], { w: '#F7F3EC', g: '#5E9C62', G: '#4E8A56' });
  // 다른 메뉴 설날 옷 (원장님 2026-12-08 "1월 1일인데 기존 홈페이지랑 달라야"): 기와 처마 · 청사초롱 · 노리개 · 현판 · 해 뜨는 산 · 메뉴마다 소품 든 양
  var GIWA = url(px(['WWWWWWWWWWWW', 'WwWWWWWwWWWW', 'KKKKKKKKKKKK', 'SsSSSsSSSsSS', 'SsSSSsSSSsSS', 'SsSSSsSSSsSS', 'SsSSSsSSSsSS', 'KKKKKKKKKKKK', '.KK..KK..KK.', '.Kk..Kk..Kk.'],
    { W: '#F7F3EC', w: '#E6DED2', K: '#2E3742', S: '#4F5B69', s: '#3B4552', k: '#E8B23A' }));
  var LANTERN = px(['....K....', '...KKK...', '.YYYYYYY.', 'RRRRRRRRR', 'RRrRRRRRR', 'RRrRRRRRR', 'BBBBBBBBB', 'BBbBBBBBB', 'BBBBBBBBB', '.YYYYYYY.', '...RRR...', '...R.R...', '..R...R..'],
    { K: '#2E3742', Y: '#E8B23A', R: '#E5484D', r: '#FF8A80', B: '#3F6FC0', b: '#7FA6E8' });
  var TASSEL = function (c) { return px(['.KK.', 'KYYK', '.KK.', '.cc.', 'cccc', 'cccc', 'cccc', 'c.cc', 'c..c'], { K: '#4A3A36', Y: '#E8B23A', c: c }); };
  var PROPS = { // 메뉴마다 양이 드는 소품 (8 × 8)
    mic: px(['..KK....', '.KYYK...', '.KYYK...', '..KK....', '...K....', '...K....', '...K....', '..KKK...'], { K: '#3A3A44', Y: '#F7C948' }),
    phones: px(['.KKKKKK.', 'K......K', 'K......K', 'RR....RR', 'RRR..RRR', 'RRR..RRR', 'RR....RR', '........'], { K: '#3A3A44', R: '#E5484D' }),
    cap: px(['...KK...', '.KKKKKK.', 'KKKKKKKK', '.KKKKKK.', '..KKKK.Y', '..KKKK.Y', '.......Y', '......YY'], { K: '#2A2A36', Y: '#F7C948' }),
    pad: px(['........', '.KKKKKK.', 'KKWKKRKK', 'KWWWKKGK', 'KKWKKBKK', '.KKKKKK.', '.K....K.', '........'], { K: '#4A3A36', W: '#FFFFFF', R: '#E5484D', G: '#3FA66B', B: '#4F86D9' }),
    pin: px(['..RRRR..', '.RRRRRR.', '.RRWWRR.', '.RRWWRR.', '.RRRRRR.', '..RRRR..', '...RR...', '....R...'], { R: '#E5484D', W: '#FFFFFF' }),
    chat: px(['YYYYYYYY', 'YKKYYKKY', 'YYYYYYYY', 'YKKKKKYY', 'YYYYYYYY', '.YY.....', 'YY......', '........'], { Y: '#FEE500', K: '#3A1D1D' }),
    book: px(['RRRRRRR.', 'RWWWWWR.', 'RWKKKWR.', 'RWWWWWR.', 'RWKKKWR.', 'RWWWWWR.', 'RRRRRRR.', '.YYYYYYY'], { R: '#3F6FC0', W: '#FFF8EC', K: '#9A8A7A', Y: '#E8B23A' })
  };
  // 하트 · 복 동전
  var HEART = px(['.RR.RR.', 'RYRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], { R: '#E0483B', Y: '#FFC2BA' });
  var COIN = px(['..GGG..', '.GgggG.', 'GgGGGgG', 'GgGgGgG', 'GgGGGgG', '.GgggG.', '..GGG..'], { G: '#F2C14E', g: '#B5821A' });
  // "2027" 8비트 숫자 (3 × 5 글꼴)
  var DIG = { '0': ['111', '101', '101', '101', '111'], '2': ['111', '001', '111', '100', '111'], '7': ['111', '001', '001', '010', '010'] };
  function pixNum(txt) {
    var cols = txt.length * 4 - 1, o = '';
    [['#F4C9B2', 1], ['#E5484D', 0]].forEach(function (lay) {
      txt.split('').forEach(function (ch, k) {
        DIG[ch].forEach(function (row, y) { for (var x = 0; x < 3; x++) if (row[x] === '1') o += '<rect x="' + (k * 4 + x + lay[1] * 0.35) + '" y="' + (y + lay[1] * 0.35) + '" width="1" height="1" fill="' + lay[0] + '"/>'; });
      });
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (cols + 0.4) + ' 5.4" shape-rendering="crispEdges">' + o + '</svg>';
  }

  var st = document.createElement('style');
  st.textContent =
    '#nyfall{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9000;image-rendering:pixelated}' +
    '#nybtn{position:fixed;right:12px;top:12px;z-index:9001;font:600 13px/1 "Gmarket Sans",sans-serif;padding:9px 13px;border:0;background:#A3261F;color:#fff;box-shadow:3px 3px 0 #5E1712;cursor:pointer}' +
    '.icon__img{position:relative}' +
    '.ny-pouch{position:absolute;z-index:3;right:-10%;top:-14%;width:30%;aspect-ratio:9/10;background:' + POUCH + ' center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none;transform-origin:50% 0;animation:nyswing 2.4s ease-in-out infinite alternate;filter:drop-shadow(2px 2px 0 rgba(40,20,20,.22))}' +
    '@keyframes nyswing{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}' +
    '.ny-kite{position:fixed;z-index:8998;top:12vh;left:0;width:54px;pointer-events:none;filter:drop-shadow(3px 4px 0 rgba(30,20,30,.2))}' +
    '.ny-kite svg{display:block;width:100%;height:auto;image-rendering:pixelated}' +
    '#nygoat{position:fixed;right:max(18px,3vw);bottom:20px;z-index:9002;width:170px;height:137px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(3px 3px 0 rgba(30,20,20,.25))}' +
    '#nygoat svg{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated}' +
    '#nygoat .b{visibility:hidden}#nygoat.is-step .a{visibility:hidden}#nygoat.is-step .b{visibility:visible}' +
    '#nygoat:hover,#nygoat:focus-visible{transform:translateY(-3px)}' +
    '#nygoat.is-hop{animation:nyhop .5s steps(5)}@keyframes nyhop{40%{transform:translateY(-22px)}70%{transform:translateY(-6px)}}' +
    '#nygoat::before{content:"";position:absolute;left:4%;right:-2%;bottom:-6px;height:12px;background:radial-gradient(ellipse at center,rgba(255,211,77,.55),rgba(255,211,77,0) 70%);pointer-events:none}' +
    '.nygoat__say{position:absolute;right:94%;bottom:34%;white-space:nowrap;font:700 13px/1.25 "Gmarket Sans",sans-serif;color:#3A1F1C;background:#FFF6E6;padding:8px 10px;box-shadow:3px 3px 0 #A3261F;text-align:left}' +
    '.nygoat__say small{display:block;font-weight:500;font-size:11px;color:#A3261F}' +
    '@media (max-width:600px){#nybtn{top:auto;bottom:132px;right:8px;font-size:12px;padding:7px 10px}#nygoat{width:124px;height:100px;bottom:14px;right:8px}.nygoat__say{font-size:12px;padding:6px 8px}.ny-kite{width:40px}}' +
    // 새해 배너 (컴퓨터: 위 가운데 · 휴대폰: 왼쪽 아래)
    '.ny-banner{position:fixed;z-index:8999;left:50%;top:146px;transform:translateX(-50%);width:300px;box-sizing:border-box;padding:22px 16px 12px;text-align:center;background:#FFF8EC;color:#4A3A36;border:3px solid #4A3A36;box-shadow:5px 5px 0 #4A3A36;font-family:"Gmarket Sans",sans-serif;cursor:pointer;animation:nyfloat 3.2s ease-in-out infinite alternate}' +
    '@keyframes nyfloat{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-5px)}}' +
    '.ny-banner::before{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:linear-gradient(90deg,#E5484D 0 20%,#F2C14E 20% 40%,#5BB36A 40% 60%,#4C8DDC 60% 80%,#F59BB6 80%);border-bottom:3px solid #4A3A36}' +
    '.ny-banner small{display:block;font-size:11px;letter-spacing:.32em;color:#C7353A;margin:2px 0 6px}' +
    '.ny-banner__num{display:block;width:150px;height:54px;margin:0 auto 6px}.ny-banner__num svg{display:block;width:100%;height:100%}' +
    '.ny-banner b{display:block;font-size:14px;letter-spacing:.04em;color:#4A3A36;white-space:nowrap}' +
    '.ny-banner__lamb{position:absolute;right:-22px;top:-38px;width:94px;height:55px;animation:nypeek 2.6s steps(2) infinite}' +
    '.ny-banner__lamb svg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.ny-banner__lamb .b{visibility:hidden}.ny-banner.is-step .ny-banner__lamb .a{visibility:hidden}.ny-banner.is-step .ny-banner__lamb .b{visibility:visible}' +
    '.ny-banner__tassel{position:absolute;bottom:-26px;width:12px;height:24px;background:linear-gradient(#E5484D 0 6px,#4A3A36 6px 9px,#E5484D 9px);box-shadow:2px 2px 0 rgba(58,31,28,.35)}.ny-banner__tassel--l{left:18px}.ny-banner__tassel--r{right:18px}' +
    '.ny-banner__p{position:absolute;left:-30px;top:-22px;width:36px;height:40px;background:' + POUCH + ' center/100% 100% no-repeat;image-rendering:pixelated;transform-origin:50% 0;animation:nyswing 2s ease-in-out infinite alternate}' +
    // 아이콘에서 빼꼼 · 하트 · 아기 양 행진 · 누르면 반짝
    '.ny-peek{position:absolute;z-index:2;left:-18%;top:-24%;width:40%;aspect-ratio:9/8;pointer-events:none;animation:nybob 1.6s steps(2) infinite}' +
    '.ny-peek svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '@keyframes nybob{50%{transform:translateY(-3px)}}' +
    '.icon:hover .ny-peek{animation:nyhop .5s steps(5)}' +
    '.ny-cap{position:absolute;z-index:3;left:50%;top:-4%;transform:translate(-50%,-62%);pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.25))}.ny-cap svg{display:block;width:100%;height:auto;image-rendering:pixelated}' +
    '.ny-cap--hat{width:44%}.ny-cap--jo{width:52%;transform:translate(-50%,-48%)}.icon:hover .ny-cap{animation:nyhop .5s steps(5)}' +
    '.ny-tied{position:absolute;z-index:3;right:-26%;top:-46%;width:30%;pointer-events:none;transform-origin:0% 100%;animation:nytied 2.2s ease-in-out infinite alternate}.ny-tied svg{display:block;width:100%;height:auto;image-rendering:pixelated}' +
    '.ny-tied i{position:absolute;left:-60%;top:60%;width:90%;height:0;border-top:2px dotted rgba(62,44,46,.7);transform:rotate(38deg);transform-origin:100% 0}' +
    '@keyframes nytied{0%{transform:rotate(-8deg) translateY(0)}100%{transform:rotate(9deg) translateY(-6px)}}' +
    '.ny-bowl{position:absolute;z-index:3;left:-12%;bottom:-6%;width:30%;pointer-events:none}.ny-bowl svg{display:block;width:100%;height:auto;image-rendering:pixelated;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.2))}' +
    '.ny-bowl i{position:absolute;left:30%;bottom:90%;width:3px;height:8px;background:rgba(255,255,255,.85);animation:nysteam 1.6s steps(4) infinite}.ny-bowl i+i{left:62%;animation-delay:-.8s}' +
    '@keyframes nysteam{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translate(3px,-12px);opacity:0}}' +
    '#nysun{position:fixed;right:0;bottom:0;z-index:9000;width:420px;height:160px;padding:0;border:0;background:none;cursor:pointer}' +
    '#nysun .nysun__sky{position:absolute;right:196px;bottom:46px;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle,#FFE9A8 0 38%,#FFC870 39% 52%,#FF9F55 53% 64%,rgba(255,159,85,0) 65%);image-rendering:pixelated;animation:nysunup 6s ease-in-out infinite alternate}' +
    '#nysun .nysun__ray{position:absolute;right:164px;bottom:14px;width:176px;height:176px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,120,.38) 0 8deg,rgba(255,214,120,0) 8deg 22.5deg);animation:nyspin 26s linear infinite;pointer-events:none}' +
    '#nysun .nysun__hill{position:absolute;left:0;right:0;bottom:0;height:108px}#nysun .nysun__hill svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '#nysun .nysun__tag{position:absolute;right:300px;bottom:118px;white-space:nowrap;font:700 13px/1.2 "Gmarket Sans",sans-serif;color:#3A1F1C;background:#FFF6E6;padding:7px 10px;box-shadow:3px 3px 0 #D9A35A;text-align:left;animation:nybob 1.6s steps(2) infinite}' +
    '#nysun .nysun__tag em{font-style:normal}#nysun .nysun__tag small{display:block;font-weight:500;font-size:11px;color:#9A5A2A}' +
    '#nysun:hover .nysun__sky,#nysun:focus-visible .nysun__sky{filter:brightness(1.08)}' +
    '@keyframes nysunup{0%{transform:translateY(14px)}100%{transform:translateY(-4px)}}@keyframes nyspin{to{transform:rotate(360deg)}}' +
    '@media (max-width:600px){#nysun{width:220px;height:112px}#nysun .nysun__sky{right:104px;bottom:34px;width:72px;height:72px}#nysun .nysun__ray{right:82px;bottom:12px;width:116px;height:116px}#nysun .nysun__hill{height:72px}#nysun .nysun__tag{right:86px;bottom:104px;font-size:11px;padding:5px 7px}#nysun .nysun__tag small{display:none}#nysun .nysun__tag em{display:none}}' +
    'body.has-nysun .nygoat__say{display:none}' +
    '@media (prefers-reduced-motion:reduce){#nysun .nysun__sky,#nysun .nysun__ray,#nysun .nysun__tag,.ny-tied,.ny-bowl i{animation:none}}' +
    '.ny-pop{position:fixed;z-index:9003;width:20px;height:18px;pointer-events:none;image-rendering:pixelated;animation:nyup 1.6s steps(8) forwards}' +
    '.ny-pop svg{display:block;width:100%;height:100%}' +
    '@keyframes nyup{to{transform:translate(var(--dx,0),-70px);opacity:0}}' +
    '.ny-bit{position:fixed;z-index:9003;width:14px;height:14px;pointer-events:none;animation:nyburst .7s steps(5) forwards}.ny-bit svg{display:block;width:100%;height:100%}' +
    '@keyframes nyburst{to{transform:translate(var(--dx),var(--dy));opacity:0}}' +
    '.ny-lamb{position:fixed;z-index:9001;bottom:22px;left:0;width:68px;height:40px;pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.25))}' +
    '.ny-lamb svg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.ny-lamb .b{visibility:hidden}.ny-lamb.is-step .a{visibility:hidden}.ny-lamb.is-step .b{visibility:visible}' +
    '.ny-lamb__flag{position:absolute;left:44px;bottom:30px;font:700 11px/1 "Gmarket Sans",sans-serif;color:#fff;background:#C8372D;padding:4px 5px;border:2px solid #3A1F1C;white-space:nowrap}' +
    '.ny-lamb__flag::after{content:"";position:absolute;left:-4px;top:-3px;width:2px;height:34px;background:#3A1F1C}' +
    '@media (max-width:999px),(max-height:620px){.ny-banner{left:12px;top:auto;bottom:16px;transform:none;width:178px;padding:16px 8px 9px;animation:none}.ny-banner::before{height:7px}.ny-banner small{font-size:9px;letter-spacing:.22em;margin:0 0 4px}.ny-banner__num{width:104px;height:37px;margin-bottom:4px}.ny-banner b{font-size:10px;letter-spacing:0}.ny-banner__lamb{width:63px;height:37px;right:-14px;top:-28px}.ny-banner__tassel{display:none}.ny-banner__p{width:26px;height:29px;left:-12px;top:-16px}.nygoat__say{display:none}.ny-lamb{bottom:120px;width:52px;height:31px}}' +
    'html.scene-lock #nysun,html.scene-lock .ny-banner,html.scene-lock .ny-lamb,html.scene-lock .ny-pop,html.scene-lock .ny-bit{display:none!important}' +
    '@media (prefers-reduced-motion:reduce){.ny-banner,.ny-banner__lamb,.ny-peek,.ny-banner__p{animation:none}}' +
    // 정면 양(⑤)이 현판 위에서 폴짝
    '.ny-banner__front{position:absolute;right:-20px;top:-56px;width:64px;height:61px;animation:nyhop2 2.8s steps(6) infinite;transform-origin:50% 100%}.ny-banner__front svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '@keyframes nyhop2{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-12px)}80%{transform:translateY(0) scaleY(.92)}}' +
    '@media (max-width:999px),(max-height:620px){.ny-banner__front{width:44px;height:42px;right:-10px;top:-38px}}' +
    // 다른 메뉴 (가볍게): 위 색동 띠 · 메뉴 위에 앉은 양 · 오른쪽 아래 설빔 양
    'html.ny-lite #nygoat,html.ny-lite .ny-banner,html.ny-lite #nybtn,html.ny-lite #nysun{display:none!important}' +
    '.ny-strip{position:fixed;left:0;right:0;top:0;height:6px;z-index:9004;pointer-events:none;background:linear-gradient(90deg,#E5484D 0 20%,#F7C948 20% 40%,#3FA66B 40% 60%,#4F86D9 60% 80%,#F48FB1 80%);box-shadow:0 1px 0 rgba(58,31,28,.25)}' +
    '.ny-navsheep{position:fixed;z-index:9004;left:0;top:5px;width:52px;height:42px;pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.25))}.ny-navsheep svg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.ny-navsheep .b{visibility:hidden}.ny-navsheep.is-step .a{visibility:hidden}.ny-navsheep.is-step .b{visibility:visible}' +
    '#nymascot{position:fixed;right:max(12px,2vw);bottom:18px;z-index:9002;width:84px;height:80px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(3px 3px 0 rgba(30,20,20,.25));animation:nyhop2 3.4s steps(6) infinite;transform-origin:50% 100%}' +
    '#nymascot svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '.nymascot__say{position:absolute;right:88%;bottom:70%;white-space:nowrap;font:700 12px/1.3 "Gmarket Sans",sans-serif;color:#3A1F1C;background:#FFF8EC;padding:6px 9px;border:2px solid #4A3A36;box-shadow:2px 2px 0 #E5484D;opacity:0;transform:translateY(4px);transition:opacity .3s,transform .3s;pointer-events:none}' +
    '#nymascot.is-say .nymascot__say,#nymascot:hover .nymascot__say{opacity:1;transform:none}' +
    '.nymascot__x{position:fixed;right:max(6px,calc(2vw - 6px));bottom:92px;z-index:9003;width:22px;height:22px;padding:0;border:2px solid #4A3A36;background:#FFF8EC;color:#4A3A36;font:700 12px/1 "Gmarket Sans",sans-serif;cursor:pointer}' +
    '#nyback{position:fixed;right:10px;bottom:16px;z-index:9002;width:34px;height:34px;padding:2px;border:2px solid #4A3A36;background:#FFF8EC;cursor:pointer}#nyback svg{display:block;width:100%;height:100%}' +
    'html.ny-off .ny-strip,html.ny-off .ny-navsheep,html.ny-off #nymascot,html.ny-off .nymascot__x,html.ny-off #nyfall,html.ny-off .ny-lamb{display:none!important}html:not(.ny-off) #nyback{display:none}' +
    '@media (max-width:600px){#nymascot{width:62px;height:59px;bottom:12px;right:8px}.nymascot__x{bottom:70px;right:4px}.ny-navsheep{display:none}.nymascot__say{font-size:11px}}' +
    'html.scene-lock .ny-strip,html.scene-lock #nymascot,html.scene-lock .nymascot__x{display:none!important}' +
    '.ny-top{position:absolute;left:0;right:0;top:0;height:110px;overflow:hidden;z-index:19;pointer-events:none}html.ny-off .ny-top{display:none}' +
    '.ny-roof{position:absolute;left:0;right:0;top:0;height:40px;z-index:19;pointer-events:none;background:' + GIWA + ' 0 0/48px 40px repeat-x;image-rendering:pixelated;filter:drop-shadow(0 3px 0 rgba(30,20,20,.22))}' +
    '.ny-lantern{position:absolute;top:38px;z-index:19;width:27px;height:39px;pointer-events:none;transform-origin:50% -10px;animation:nyswing 2.6s ease-in-out infinite alternate}' +
    '.ny-lantern::before{content:"";position:absolute;left:50%;top:-10px;width:2px;height:10px;margin-left:-1px;background:#2E3742}' +
    '.ny-lantern::after{content:"";position:absolute;left:-22px;right:-22px;top:-6px;bottom:-14px;z-index:-1;background:radial-gradient(circle,rgba(255,200,120,.55),rgba(255,200,120,0) 62%);animation:nyglow 2.2s ease-in-out infinite alternate}' +
    '.ny-lantern svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '@keyframes nyglow{from{opacity:.55}to{opacity:1}}' +
    'html.ny-lite .ny-navsheep{position:absolute;top:0;z-index:21}' +
    'html.ny-lite .nav a{position:relative;overflow:visible}' +
    '.ny-tassel{position:absolute;left:50%;top:100%;width:10px;height:22px;margin-left:-5px;pointer-events:none;transform-origin:50% 0;animation:nyswing 1.9s ease-in-out infinite alternate}.ny-tassel svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    'html.ny-lite:not(.ny-off) body{padding-bottom:64px}' +
    '#nydawn{position:fixed;left:0;right:0;bottom:0;width:100%;height:64px;z-index:8990;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 -2px 0 rgba(30,20,20,.12))}' +
    '.nymascot__prop{position:absolute;right:-6px;bottom:18%;width:30px;height:30px;transform:rotate(12deg);animation:nyswing 1.6s ease-in-out infinite alternate}.nymascot__prop svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    'html.ny-off .ny-roof,html.ny-off .ny-lantern,html.ny-off .ny-tassel,html.ny-off #nydawn{display:none!important}' +
    'html.scene-lock #nydawn{display:none!important}' +
    '@media (max-width:600px){.ny-roof{height:20px;background-size:24px 20px}.ny-lantern{display:none}.ny-tassel{width:7px;height:15px;margin-left:-3.5px}#nydawn{height:44px}html.ny-lite:not(.ny-off) body{padding-bottom:44px}.nymascot__prop{width:22px;height:22px}}' +
    '@media (prefers-reduced-motion:reduce){.ny-lantern,.ny-tassel,.nymascot__prop,.ny-lantern::after{animation:none}}' +
    // 다른 메뉴 양 놀이터: 땅의 아기 양 · 연 타는 양 · 빼꼼 양 · 제목 옆 양
    '.nyp{position:fixed;left:0;bottom:6px;z-index:8995;width:60px;height:35px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.22));-webkit-tap-highlight-color:transparent}' +
    '.nyp svg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.nyp .b{visibility:hidden}.nyp.is-step .a{visibility:hidden}.nyp.is-step .b{visibility:visible}' +
    '.nyp__in{position:absolute;inset:0;transform-origin:70% 100%}.nyp.is-graze .nyp__in{animation:nygraze .9s steps(2) infinite}@keyframes nygraze{50%{transform:rotate(7deg) translateY(2px)}}' +
    '.nyp__bag{position:absolute;left:14px;top:-17px;width:22px;height:24px;image-rendering:pixelated;animation:nyswing 1s ease-in-out infinite alternate}.nyp__bag svg{position:static}' +
    '.nysay{position:fixed;z-index:9004;pointer-events:none;font:700 12px/1 "Gmarket Sans",sans-serif;color:#3A1F1C;background:#FFF8EC;padding:5px 7px;border:2px solid #4A3A36;box-shadow:2px 2px 0 #E5484D;white-space:nowrap;transform:translate(-50%,-100%);animation:nysay 1.4s steps(7) forwards}@keyframes nysay{0%{opacity:0}15%,75%{opacity:1}100%{opacity:0;margin-top:-14px}}' +
    '.nykite{position:fixed;left:0;top:0;z-index:8996;width:44px;height:118px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.nykite__k{position:absolute;left:0;top:0;width:44px;height:64px;image-rendering:pixelated;transform-origin:50% 20%;animation:nyswing 1.3s ease-in-out infinite alternate}.nykite__k svg,.nykite__l svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '.nykite__s{position:absolute;left:21px;top:40px;width:2px;height:48px;background:#4A3A36}' +
    '.nykite__l{position:absolute;left:4px;top:84px;width:40px;height:24px;transform:rotate(-14deg);filter:drop-shadow(2px 2px 0 rgba(30,20,20,.2))}' +
    '.nydrop{position:fixed;left:0;top:0;z-index:8994;width:22px;height:24px;pointer-events:none;image-rendering:pixelated}.nydrop svg{display:block;width:100%;height:100%}' +
    '.nypeek{position:fixed;top:40%;z-index:8996;width:48px;height:43px;padding:0;border:0;background:none;cursor:pointer;transition:transform .45s steps(5);-webkit-tap-highlight-color:transparent}' +
    '.nypeek svg{display:block;width:100%;height:100%;image-rendering:pixelated}.nypeek.is-l{left:0;transform:translateX(-100%) rotate(90deg)}.nypeek.is-r{right:0;transform:translateX(100%) rotate(-90deg)}' +
    '.nypeek.is-l.is-in{transform:translateX(-22%) rotate(90deg)}.nypeek.is-r.is-in{transform:translateX(22%) rotate(-90deg)}' +
    '.nysit{position:absolute;z-index:18;width:33px;height:36px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(2px 2px 0 rgba(30,20,20,.2));-webkit-tap-highlight-color:transparent}' +
    '.nysit svg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}.nysit .b{visibility:hidden}.nysit.is-step .a{visibility:hidden}.nysit.is-step .b{visibility:visible}.nysit.is-flip svg{transform:scaleX(-1)}' +
    '.nyp.is-hop,.nysit.is-hop,.nypeek.is-hop{animation:nyhop .5s steps(5)}' +
    'html.ny-off .nyp,html.ny-off .nykite,html.ny-off .nydrop,html.ny-off .nypeek,html.ny-off .nysit,html.ny-off .nysay,html.scene-lock .nyp,html.scene-lock .nykite,html.scene-lock .nydrop,html.scene-lock .nypeek,html.scene-lock .nysay{display:none!important}' +
    '@media (max-width:600px){.nyp{width:44px;height:26px;bottom:4px}.nyp__bag{left:9px;top:-12px;width:16px;height:18px}.nykite{width:34px;height:92px}.nykite__k{width:34px;height:50px}.nykite__s{left:16px;top:31px;height:38px}.nykite__l{left:2px;top:66px;width:32px;height:19px}.nypeek{width:38px;height:34px}.nysit{width:26px;height:28px}}' +
    // 내 폴더 안 작은 설빔 양 스티커
    '.ny-bookpin{position:absolute;z-index:3;right:16px;top:-30px;width:48px;height:46px;pointer-events:none;transform:rotate(6deg);filter:drop-shadow(2px 2px 0 rgba(30,20,20,.25))}.ny-bookpin svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
    '.ny-bookband{position:absolute;left:0;right:0;top:0;height:5px;border-radius:4px 12px 0 0;pointer-events:none;background:linear-gradient(90deg,#E5484D 0 20%,#F7C948 20% 40%,#3FA66B 40% 60%,#4F86D9 60% 80%,#F48FB1 80%)}' +
    '@media (prefers-reduced-motion:reduce){#nymascot,.ny-banner__front{animation:none}}' +
    // 새해 창
    '#ny{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(40,16,14,.55)}' +
    '#ny[hidden]{display:none}' +
    '.ny__box{position:relative;width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FFF6E6;color:#3A1F1C;font-family:"Gmarket Sans",sans-serif;box-shadow:6px 6px 0 #A3261F;border:3px solid #3A1F1C}' +
    '.ny__head{position:relative;padding:18px 52px 14px 18px;background:#C8372D;color:#fff;border-bottom:3px solid #3A1F1C}' +
    '.ny__hg{display:inline-block;vertical-align:middle;width:46px;height:40px;margin:-4px 8px 0 0;padding:3px 4px;background:#FFF6E6;box-shadow:2px 2px 0 #3A1F1C}.ny__hg svg{display:block;width:100%;height:100%}' +
    '.ny__head p{margin:0;font-size:12px;letter-spacing:.08em;color:#FFE79A}.ny__head h2{margin:4px 0 2px;font-size:22px;line-height:1.25}.ny__head span{font-size:13px;opacity:.95}' +
    '.ny__x{position:absolute;right:10px;top:10px;width:36px;height:36px;border:0;background:#3A1F1C;color:#fff;font-size:18px;cursor:pointer}' +
    '.ny__tabs{display:flex;border-bottom:3px solid #3A1F1C}' +
    '.ny__tab{flex:1;min-height:46px;border:0;background:#F2DCC0;color:#3A1F1C;font:700 15px "Gmarket Sans",sans-serif;cursor:pointer}' +
    '.ny__tab+.ny__tab{border-left:3px solid #3A1F1C}.ny__tab.is-on{background:#FFF6E6;color:#A3261F}' +
    '.ny__pane{padding:18px}.ny__pane[hidden]{display:none}' +
    // 운세
    '.ny__fbox{text-align:center}' +
    '.ny__draw{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 26px;border:3px solid #3A1F1C;background:#E8B23A;color:#3A1F1C;font:700 17px "Gmarket Sans",sans-serif;box-shadow:4px 4px 0 #3A1F1C;cursor:pointer}' +
    '.ny__draw:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #3A1F1C}' +
    '.ny__pouch{width:92px;height:102px;margin:6px auto 14px;background:' + POUCH + ' center/100% 100% no-repeat;image-rendering:pixelated}' +
    '.ny__pouch.is-shake{animation:nyshake .12s steps(2) 7}@keyframes nyshake{50%{transform:rotate(8deg)}}' +
    '.ny__card{text-align:left;border:3px solid #3A1F1C;background:#fff;box-shadow:4px 4px 0 #C8372D;padding:16px;animation:nyin .35s steps(4)}' +
    '@keyframes nyin{from{transform:scale(.85);opacity:0}}' +
    '.ny__grade{display:inline-block;padding:5px 10px;background:#C8372D;color:#fff;font-weight:700;font-size:14px}' +
    '.ny__card h3{margin:10px 0 6px;font-size:19px;line-height:1.35}.ny__card p{margin:0 0 12px;line-height:1.7;font-size:15px}' +
    '.ny__row{display:flex;gap:8px;margin-top:8px;font-size:14px;line-height:1.55}.ny__row b{flex:none;color:#A3261F}' +
    '.ny__small{margin:12px 0 0;font-size:12px;color:#7A5A50;line-height:1.6;text-align:center}' +
    // 목표
    '.ny__ginfo{margin:0 0 12px;font-size:13px;line-height:1.6;color:#5A3A30}' +
    '.ny__tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}' +
    '.ny__tag{min-height:36px;padding:0 12px;border:2px solid #3A1F1C;background:#fff;font:600 14px "Gmarket Sans",sans-serif;color:#3A1F1C;cursor:pointer}' +
    '.ny__tag.is-on{background:#3A1F1C;color:#FFE79A}' +
    '.ny__ta{display:block;width:100%;box-sizing:border-box;min-height:64px;padding:10px;border:2px solid #3A1F1C;font:16px/1.5 "Gmarket Sans",sans-serif;resize:vertical;background:#fff}' +
    '.ny__wrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}.ny__cnt{font-size:12px;color:#7A5A50}' +
    '.ny__go{min-height:42px;padding:0 18px;border:2px solid #3A1F1C;background:#C8372D;color:#fff;font:700 15px "Gmarket Sans",sans-serif;box-shadow:3px 3px 0 #3A1F1C;cursor:pointer}' +
    '.ny__err{margin:8px 0 0;color:#B4232A;font-size:13px;font-weight:700}.ny__err[hidden]{display:none}' +
    '.ny__login{margin-top:8px;min-height:42px;padding:0 16px;border:2px solid #3A1F1C;background:#FEE500;color:#191600;font:700 14px "Gmarket Sans",sans-serif;cursor:pointer}' +
    '.ny__login[hidden]{display:none}' +
    '.ny__lh{margin:18px 0 8px;font-size:15px}' +
    '.ny__list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.ny__note{position:relative;min-width:0;padding:12px 12px 10px;border:2px solid #3A1F1C;box-shadow:3px 3px 0 rgba(58,31,28,.35);font-size:14px;line-height:1.55;overflow-wrap:anywhere}' +
    '.ny__note:nth-child(odd){transform:rotate(-1deg)}.ny__note:nth-child(even){transform:rotate(1deg)}' +
    '.ny__note--보컬{background:#FFE3DC}.ny__note--오디션{background:#FFF0B8}.ny__note--입시{background:#DDEBFF}.ny__note--생활{background:#DFF3DF}' +
    '.ny__nt{display:block;font-size:12px;font-weight:700;color:#A3261F;margin-bottom:4px}' +
    '.ny__nf{display:flex;align-items:center;justify-content:space-between;margin-top:8px;gap:6px}' +
    '.ny__like{min-height:32px;padding:0 10px;border:2px solid #3A1F1C;background:#fff;font:600 13px "Gmarket Sans",sans-serif;cursor:pointer}.ny__like.is-on{background:#C8372D;color:#fff}' +
    '.ny__del{border:0;background:none;color:#7A5A50;font:12px "Gmarket Sans",sans-serif;text-decoration:underline;cursor:pointer}' +
    '.ny__empty{grid-column:1/-1;padding:18px;text-align:center;color:#7A5A50;font-size:14px;border:2px dashed #C9A98E}' +
    '@media (max-width:420px){.ny__list{grid-template-columns:1fr}.ny__head h2{font-size:19px}.ny__pane{padding:14px}}' +
    '@media (prefers-reduced-motion:reduce){.ny-pouch,.ny__pouch,.ny__card{animation:none}}';
  document.head.appendChild(st);

  /* ---------- 떨어지는 빨강 · 금 꽃잎 ---------- */
  var cv = document.createElement('canvas'); cv.id = 'nyfall'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var tb = document.createElement('button'); tb.id = 'nybtn'; tb.type = 'button'; document.body.appendChild(tb);
  var cx = cv.getContext('2d'), bits = [], W = 0, H = 0, fall = !reduce, T = 0, last = 0;
  var COLS = ['#E5484D', '#F7C948', '#3FA66B', '#4F86D9', '#F48FB1', '#FFFFFF']; // 색동 (빨강 · 금만 쓰면 중국풍이라)
  function label() { tb.textContent = fall ? '✦ 장식 끄기' : '✦ 장식 켜기'; }
  label();
  tb.addEventListener('click', function () { fall = !fall; if (!fall) cx.clearRect(0, 0, W, H); label(); });
  function make(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -10, v: 0.35 + Math.random() * 0.45, a: Math.random() * 6.28, w: 0.01 + Math.random() * 0.02, s: Math.random() < 0.7 ? 3 : 4, c: COLS[(Math.random() * COLS.length) | 0], star: Math.random() < 0.12 }; }
  function size() {
    W = innerWidth; H = innerHeight; cv.width = Math.ceil(W / 2); cv.height = Math.ceil(H / 2);
    cx.setTransform(0.5, 0, 0, 0.5, 0, 0); cx.imageSmoothingEnabled = false;
    var want = Math.min(home ? 60 : 26, Math.round(W * H / (home ? 26000 : 52000))); while (bits.length < want) bits.push(make(true)); bits.length = want;
  }
  function frame(ts) {
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; T += dt;
    if (fall && !document.documentElement.classList.contains('scene-lock')) { // 내 폴더가 열려 있으면 쉼
      var s = dt * 60; cx.clearRect(0, 0, W, H);
      for (var i = 0; i < bits.length; i++) {
        var b = bits[i]; b.a += b.w * s; b.y += b.v * s; b.x += Math.sin(b.a) * 0.6 * s;
        if (b.y > H + 10) bits[i] = make(false);
        var x = Math.round(b.x / 2) * 2, y = Math.round(b.y / 2) * 2;
        cx.fillStyle = b.c;
        if (b.star) { cx.fillRect(x - 4, y, 10, 2); cx.fillRect(x, y - 4, 2, 10); }
        else if (Math.sin(b.a * 2) > 0) cx.fillRect(x, y, b.s * 2, b.s); else cx.fillRect(x, y, b.s, b.s * 2);
      }
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', size); size(); if (!reduce) requestAnimationFrame(frame);

  /* ---------- 아이콘 복주머니 · 하늘의 방패연 ---------- */
  // 아이콘마다 다른 설날 장식 (크리스마스 눈 모자처럼): 복건 · 빼꼼 양 · 묶인 연 · 복주머니 · 조바위 · 떡국
  var DECO = ['hat', 'peek', 'kite', 'pouch', 'jobawi', 'bowl', 'peek', 'hat', 'kite', 'pouch', 'bowl', 'jobawi'];
  document.querySelectorAll('.icons .icon').forEach(function (a, i) {
    var im = a.querySelector('.icon__img'); if (!im) return;
    var kind = DECO[i % DECO.length], e = document.createElement('span'); e.setAttribute('aria-hidden', 'true');
    if (kind === 'pouch') { e.className = 'ny-pouch'; e.style.animationDelay = (-i * 0.37) + 's'; }
    else if (kind === 'peek') { e.className = 'ny-peek'; e.style.animationDelay = (-i * 0.29) + 's'; e.innerHTML = PEEK; }
    else if (kind === 'hat') { e.className = 'ny-cap ny-cap--hat'; e.innerHTML = BOKGEON; }
    else if (kind === 'jobawi') { e.className = 'ny-cap ny-cap--jo'; e.innerHTML = JOBAWI; }
    else if (kind === 'kite') { e.className = 'ny-tied'; e.style.animationDelay = (-i * 0.41) + 's'; e.innerHTML = '<i></i>' + MINIKITE; }
    else if (kind === 'bowl') { e.className = 'ny-bowl'; e.innerHTML = BOWL + '<i></i><i></i>'; }
    im.appendChild(e);
  });
  if (!reduce && home) {
    var kite = document.createElement('div'); kite.className = 'ny-kite'; kite.setAttribute('aria-hidden', 'true'); kite.innerHTML = KITE; document.body.appendChild(kite);
    var k0 = performance.now();
    (function fly(t) {
      var k = (t - k0) / 1000, span = innerWidth + 120, x = ((k * 22) % span) - 60, y = Math.sin(k * 0.7) * 18 + Math.sin(k * 1.9) * 6;
      kite.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (Math.sin(k * 1.3) * 8).toFixed(1) + 'deg)';
      requestAnimationFrame(fly);
    })(k0);
  }

  /* ---------- 해돋이 언덕: 해를 누르면 3D 설날 마을 (원장님 2026-12-08 "크리스마스처럼 뭔가 달라야") ---------- */
  if (home) {
    var sun = document.createElement('button'); sun.id = 'nysun'; sun.type = 'button'; sun.setAttribute('aria-label', '해돋이 언덕 · 설날 마을로 들어가기');
    sun.innerHTML = '<i class="nysun__ray" aria-hidden="true"></i><i class="nysun__sky" aria-hidden="true"></i><span class="nysun__hill" aria-hidden="true">' + HILLSVG + '</span><span class="nysun__tag">☀ <em>해를 누르면 </em>설날 마을로<small>🐑 양을 누르면 새해 운세 · 내 목표</small></span>';
    document.body.appendChild(sun); document.body.classList.add('has-nysun');
    sun.addEventListener('click', function () { var r = sun.querySelector('.nysun__sky').getBoundingClientRect(); if (window.LeeshNewYear3D) window.LeeshNewYear3D.open(r); else open('g'); });
  }
  /* ---------- 붉은 양 (누르면 새해 창) ---------- */
  var goat = document.createElement('button'); goat.id = 'nygoat'; goat.type = 'button'; goat.setAttribute('aria-label', '정미년 새해 운세 · 2027 내 목표 열기');
  goat.innerHTML = goatA.replace('<svg ', '<svg class="a" ') + goatB.replace('<svg ', '<svg class="b" ') + '<span class="nygoat__say">새해 운세 · 내 목표 ✦<small>2027 붉은 양의 해</small></span>';
  document.body.appendChild(goat);
  if (!reduce) setInterval(function () { goat.classList.toggle('is-step'); }, 420);

  /* ---------- 새해 배너 (아기 양이 올라탐) ---------- */
  var ban = document.createElement('div'); ban.className = 'ny-banner'; ban.setAttribute('role', 'button'); ban.tabIndex = 0; ban.setAttribute('aria-label', '2027 정미년 새해 운세 · 내 목표 열기');
  ban.innerHTML = '<i class="ny-banner__p" aria-hidden="true"></i><i class="ny-banner__front" aria-hidden="true">' + front + '</i>' +
    '<small>HAPPY NEW YEAR</small><span class="ny-banner__num" aria-hidden="true">' + pixNum('2027') + '</span><b>새해 복 많이 받으세요 · 정미년</b>' +
    '<i class="ny-banner__tassel ny-banner__tassel--l" aria-hidden="true"></i><i class="ny-banner__tassel ny-banner__tassel--r" aria-hidden="true"></i>';
  document.body.appendChild(ban);
  ban.addEventListener('click', function () { open('f'); });
  ban.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('f'); } });
  if (!reduce) setInterval(function () { ban.classList.toggle('is-step'); }, 650);

  function locked() { return document.documentElement.classList.contains('scene-lock') || !root.hidden; }
  function pop(x, y, svg, cls, dx, dy, ms) {
    var e = document.createElement('span'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = svg;
    e.style.left = x + 'px'; e.style.top = y + 'px'; if (dx != null) e.style.setProperty('--dx', dx + 'px'); if (dy != null) e.style.setProperty('--dy', dy + 'px');
    document.body.appendChild(e); setTimeout(function () { e.remove(); }, ms);
  }
  /* ---------- 엄마 양: 가끔 폴짝 + 하트 ---------- */
  if (!reduce && home) setInterval(function () {
    if (locked() || document.hidden) return;
    var r = goat.getBoundingClientRect();
    goat.classList.remove('is-hop'); void goat.offsetWidth; goat.classList.add('is-hop');
    for (var n = 0; n < 3; n++) (function (n) { setTimeout(function () { pop(r.left + r.width * (0.62 + Math.random() * 0.2), r.top + r.height * 0.15, n === 1 ? COIN : HEART, 'ny-pop', (Math.random() * 30 - 15).toFixed(0), null, 1700); }, n * 220); })(n);
  }, 4200);
  /* ---------- 아기 양 3마리 행진 (크리스마스 썰매처럼 가끔 지나감) ---------- */
  function parade() {
    if (locked() || document.hidden || document.documentElement.classList.contains('ny-off')) return;
    var span = innerWidth + 240, t0 = performance.now(), dur = Math.max(9000, span * 11);
    var lambs = [0, 1, 2].map(function (k) {
      var l = document.createElement('div'); l.className = 'ny-lamb'; l.setAttribute('aria-hidden', 'true');
      l.innerHTML = lambA.replace('<svg ', '<svg class="a" ') + lambB.replace('<svg ', '<svg class="b" ') + (k === 0 ? '<span class="ny-lamb__flag">복 받으세요!</span>' : '');
      document.body.appendChild(l); return l;
    });
    var gap = innerWidth < 600 ? 58 : 78, lastC = 0;
    (function step(t) {
      var k = (t - t0) / dur, x = k * span - 120;
      lambs.forEach(function (l, i) {
        var hop = Math.abs(Math.sin((t / 140) + i)) * 7;
        l.style.transform = 'translate(' + (x - i * gap).toFixed(1) + 'px,' + (-hop).toFixed(1) + 'px)';
        l.classList.toggle('is-step', Math.floor(t / 180 + i) % 2 === 0);
      });
      if (t - lastC > 900 && x > 40 && x < innerWidth - 40) { lastC = t; var b = lambs[2].getBoundingClientRect(); pop(b.left + 10, b.top - 4, COIN, 'ny-pop', 0, null, 1700); }
      if (k < 1 && !document.documentElement.classList.contains('scene-lock')) requestAnimationFrame(step); else lambs.forEach(function (l) { l.remove(); });
    })(t0);
  }
  if (!reduce && home) { setTimeout(parade, 2500); setInterval(parade, 32000); }
  /* ---------- 아무 데나 누르면 하트 · 복 동전이 톡톡 ---------- */
  if (!reduce && home) document.addEventListener('pointerdown', function (e) {
    if (!root.hidden || document.documentElement.classList.contains('scene-lock')) return;
    for (var n = 0; n < 6; n++) {
      var a = n / 6 * 6.283 + Math.random() * 0.5, d = 34 + Math.random() * 22;
      pop(e.clientX - 7, e.clientY - 7, n % 2 ? COIN : HEART, 'ny-bit', Math.cos(a) * d, Math.sin(a) * d, 750);
    }
  }, { passive: true });

  /* ---------- 다른 메뉴 (가볍게): 색동 띠 · 메뉴 위 양 · 설빔 양 ---------- */
  function offNow() { try { return localStorage.getItem('leesh_ny_off') === '1'; } catch (e) { return false; } }
  function setOff(v) { try { if (v) localStorage.setItem('leesh_ny_off', '1'); else localStorage.removeItem('leesh_ny_off'); } catch (e) { /* 저장 안 돼도 괜찮음 */ } document.documentElement.classList.toggle('ny-off', v); if (v) cx.clearRect(0, 0, W, H); }
  if (!home) {
    if (offNow()) { document.documentElement.classList.add('ny-off'); fall = false; }
    var topw = document.createElement('div'); topw.className = 'ny-top'; topw.setAttribute('aria-hidden', 'true'); document.body.appendChild(topw);
    var roof = document.createElement('div'); roof.className = 'ny-roof'; topw.appendChild(roof);
    [0.025, 0.075, 0.925, 0.975].forEach(function (f, i) { var L = document.createElement('i'); L.className = 'ny-lantern'; L.innerHTML = LANTERN; L.style.left = 'calc(' + (f * 100) + '% - 13px)'; L.style.animationDelay = (-i * 0.7) + 's'; topw.appendChild(L); });
    var TC = ['#E5484D', '#F7C948', '#3FA66B', '#4F86D9', '#F48FB1'];
    document.querySelectorAll('.nav a').forEach(function (a, i) { var t = document.createElement('i'); t.className = 'ny-tassel'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = TASSEL(TC[i % TC.length]); t.style.animationDelay = (-i * 0.4) + 's'; a.appendChild(t); });
    var pageName = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
    // 해 뜨는 눈 덮인 산 (화면 맨 아래, 글 뒤)
    var dawn = document.createElement('canvas'); dawn.id = 'nydawn'; dawn.setAttribute('aria-hidden', 'true'); document.body.appendChild(dawn);
    function drawDawn() {
      var Wd = Math.ceil(innerWidth / 4), Hd = innerWidth < 600 ? 11 : 16; dawn.width = Wd; dawn.height = Hd; var g = dawn.getContext('2d'); g.clearRect(0, 0, Wd, Hd);
      var sx = Math.round(Wd * 0.5), sy = Math.round(Hd * 0.72), sr = Math.round(Hd * 0.6);
      for (var yy = -sr; yy <= sr; yy++) for (var xx = -sr; xx <= sr; xx++) { var d = Math.sqrt(xx * xx + yy * yy); if (d <= sr) { g.fillStyle = d < sr * 0.6 ? '#FFE9A8' : d < sr * 0.85 ? '#FFC870' : '#FF9F55'; g.fillRect(sx + xx, sy + yy, 1, 1); } }
      function ridge(base, amp, freq, col, snow, seed) {
        for (var x = 0; x < Wd; x++) {
          var h = Math.round(base + Math.sin(x * freq + seed) * amp + Math.sin(x * freq * 2.7 + seed * 2) * amp * 0.4), top = Hd - h;
          g.fillStyle = col; g.fillRect(x, top, 1, h);
          if (snow) { g.fillStyle = '#F7F3EC'; g.fillRect(x, top, 1, Math.max(1, Math.round(h * 0.18))); }
        }
      }
      ridge(Hd * 0.62, Hd * 0.2, 0.09, '#6B83B8', true, 1);
      ridge(Hd * 0.42, Hd * 0.16, 0.13, '#4F5B69', true, 4);
      ridge(Hd * 0.18, Hd * 0.06, 0.2, '#F1EBE1', false, 7);
    }
    drawDawn(); addEventListener('resize', drawDawn);
    // 컴퓨터: 붉은 띠 아래를 하얀 양(①)이 천천히 왔다 갔다 (휴대폰은 메뉴와 겹쳐서 안 나옴)
    var ns = document.createElement('i'); ns.className = 'ny-navsheep'; ns.setAttribute('aria-hidden', 'true');
    ns.innerHTML = goatA.replace('<svg ', '<svg class="a" ') + goatB.replace('<svg ', '<svg class="b" ');
    document.body.appendChild(ns);
    var nx = 40, ndir = 1, nlast = 0;
    if (!reduce) setInterval(function () { ns.classList.toggle('is-step'); }, 420);
    (function walk(t) {
      var dt = nlast ? Math.min(0.05, (t - nlast) / 1000) : 0; nlast = t;
      var max = innerWidth - 64;
      if (!reduce) { nx += ndir * 26 * dt; if (nx > max) { nx = max; ndir = -1; } if (nx < 8) { nx = 8; ndir = 1; } }
      ns.style.transform = 'translateX(' + nx.toFixed(1) + 'px)' + (ndir < 0 ? ' scaleX(-1)' : '');
      requestAnimationFrame(walk);
    })(0);
    var mas = document.createElement('button'); mas.id = 'nymascot'; mas.type = 'button'; mas.setAttribute('aria-label', '새해 운세 · 2027 내 목표 열기');
    var PROP_OF = { about: 'mic', 'about-director': 'mic', 'about-teachers': 'mic', 'about-lesson': 'book', 'about-rules': 'book', 'about-why': 'mic', 'about-care': 'mic', 'about-results': 'mic', 'about-rooms': 'phones', 'about-tips': 'mic',
      audition: 'mic', results: 'mic', interview: 'mic', tips: 'mic', post: 'book', booking: 'phones', schools: 'cap', games: 'pad', contact: 'pin', consult: 'chat', guide: 'book', privacy: 'book', welcome: 'book', apply: 'mic' };
    var SAY_OF = { booking: '새해 첫 연습은 여기서 예약! 🎧', 'about-rooms': '새해 첫 연습은 여기서 예약! 🎧', schools: '2027 입시 꼭 합격해요! 🎓', games: '새해 첫 게임 한 판? 🎮', contact: '새해에도 선릉역에서 만나요 🗺', consult: '새해 상담은 카톡으로! 💬',
      audition: '2027 오디션 합격 가즈아! 🎬', results: '올해 합격 소식도 기대해요! 🏆', interview: '올해 인터뷰 주인공은 나! 🎤', apply: '새해 첫 내방 오디션 신청! 🎤' };
    mas.innerHTML = front + '<i class="nymascot__prop" aria-hidden="true">' + PROPS[PROP_OF[pageName] || 'mic'] + '</i><span class="nymascot__say">' + (SAY_OF[pageName] || '새해 복 많이 받으세요! 🐑') + '</span>';
    document.body.appendChild(mas);
    mas.addEventListener('click', function () { open('f'); });
    var mx = document.createElement('button'); mx.className = 'nymascot__x'; mx.type = 'button'; mx.textContent = '✕'; mx.setAttribute('aria-label', '새해 장식 끄기'); document.body.appendChild(mx);
    var back = document.createElement('button'); back.id = 'nyback'; back.type = 'button'; back.setAttribute('aria-label', '새해 장식 다시 켜기'); back.innerHTML = front; document.body.appendChild(back);
    mx.addEventListener('click', function () { setOff(true); fall = false; });
    back.addEventListener('click', function () { setOff(false); fall = !reduce; });
    var says = [SAY_OF[pageName] || '새해 복 많이 받으세요! 🐑', '새해 복 많이 받으세요! 🐑', '눌러서 새해 운세 뽑기 🔮', '2027 목표 적어 볼까요? 🎯'], si = 0;
    if (!reduce) setInterval(function () {
      if (document.hidden) return;
      mas.querySelector('.nymascot__say').textContent = says[si++ % says.length];
      mas.classList.add('is-say'); setTimeout(function () { mas.classList.remove('is-say'); }, 3200);
    }, 9000);
  }

  /* ---------- 다른 메뉴 양 놀이터 (원장님 2026-12-08 "현판 말고 크리스마스처럼 양이 돌아다니게") ----------
     땅(해돋이 산 띠) 위 아기 양들이 걷고 · 풀 뜯고 · 폴짝 / 가끔 양이 방패연에 매달려 하늘을 지나가며 복주머니를 떨어뜨리면
     가까운 양이 달려가 등에 메고 돌아다니다 펑(복 동전) / 화면 옆에서 빼꼼 / 제목 옆에 앉아 다리 흔드는 양. 누르면 폴짝 + "메에~" */
  if (!home && !reduce) {
    var mobile = innerWidth < 600;
    var paused = function () { var c = document.documentElement.classList; return c.contains('ny-off') || c.contains('scene-lock') || document.hidden || (root && !root.hidden); };
    function say(x, y, txt) { var e = document.createElement('span'); e.className = 'nysay'; e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 1400); }
    function burst(x, y, n) { for (var i = 0; i < n; i++) { var a = i / n * 6.283 + Math.random() * 0.4, d = 26 + Math.random() * 18; pop(x - 7, y - 7, i % 2 ? COIN : HEART, 'ny-bit', Math.cos(a) * d, Math.sin(a) * d, 750); } }
    function hop(el) { el.classList.remove('is-hop'); void el.offsetWidth; el.classList.add('is-hop'); }
    var BAAS = ['메에~', '메에에~ 🐑', '새해 복 많이 받아요!', '음매~?', '폴짝!', '2027 화이팅!'];
    // --- 땅의 아기 양 ---
    var LW = mobile ? 44 : 60, flock = [];
    function rightEdge() { return innerWidth - (mobile ? 84 : 120) - LW; }
    for (var fi = 0; fi < (mobile ? 2 : 3); fi++) (function (fi) {
      var el = document.createElement('button'); el.type = 'button'; el.className = 'nyp'; el.setAttribute('aria-label', '아기 양');
      el.innerHTML = '<span class="nyp__in">' + lambA.replace('<svg ', '<svg class="a" ') + lambB.replace('<svg ', '<svg class="b" ') + '</span>';
      document.body.appendChild(el);
      var L = { el: el, x: 20 + Math.random() * Math.max(40, rightEdge() - 20), dir: Math.random() < 0.5 ? -1 : 1, st: 'idle', until: 0, sp: 0, tx: 0, bag: null, bagAt: 0 };
      el.addEventListener('click', function () { hop(el); var r = el.getBoundingClientRect(); say(r.left + r.width / 2, r.top - 4, BAAS[(Math.random() * BAAS.length) | 0]); burst(r.left + r.width / 2, r.top + 6, 5); });
      flock.push(L);
    })(fi);
    function pick(L, t) {
      var r = Math.random();
      if (r < 0.45) { L.st = 'walk'; L.dir = Math.random() < 0.5 ? -1 : 1; L.sp = 14 + Math.random() * 12; L.until = t + 2500 + Math.random() * 4000; }
      else if (r < 0.75) { L.st = 'graze'; L.until = t + 1800 + Math.random() * 2500; }
      else if (r < 0.9) { L.st = 'idle'; L.until = t + 1200 + Math.random() * 1800; }
      else { L.st = 'run'; L.dir = Math.random() < 0.5 ? -1 : 1; L.sp = 55; L.until = t + 1200; hop(L.el); }
    }
    // --- 복주머니 떨어뜨리기 ---
    var drops = [];
    function dropBag(x, y) {
      var d = document.createElement('i'); d.className = 'nydrop'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = POUCHSVG; document.body.appendChild(d);
      x = Math.max(10, Math.min(x, rightEdge() + LW / 2 - 11));
      drops.push({ el: d, x: x, y: y, vy: 0, a: Math.random() * 6, landed: false, born: performance.now(), taker: null });
    }
    function groundY() { return innerHeight - (mobile ? 28 : 34); }
    // --- 연 타는 양 ---
    var kite = null;
    function launchKite() {
      if (paused() || kite) return;
      var el = document.createElement('button'); el.type = 'button'; el.className = 'nykite'; el.setAttribute('aria-label', '연 타는 양');
      el.innerHTML = '<i class="nykite__k">' + KITE + '</i><i class="nykite__s"></i><i class="nykite__l">' + lambA + '</i>';
      document.body.appendChild(el);
      var ltr = Math.random() < 0.5;
      kite = { el: el, ltr: ltr, t0: performance.now(), dur: Math.max(11000, innerWidth * 12), y0: innerHeight * (0.16 + Math.random() * 0.14), dropAt: 0.25 + Math.random() * 0.5, dropped: 0 };
      el.addEventListener('click', function () { var r = el.getBoundingClientRect(); dropBag(r.left + 8, r.top + r.height - 20); say(r.left + 20, r.top + 70, '복 받으세요~!'); kite.dropped++; });
    }
    setTimeout(launchKite, 4000); setInterval(launchKite, mobile ? 26000 : 21000);
    // --- 옆에서 빼꼼 ---
    var peek = document.createElement('button'); peek.type = 'button'; peek.className = 'nypeek is-l'; peek.setAttribute('aria-label', '빼꼼 양'); peek.innerHTML = PEEK; document.body.appendChild(peek);
    function peekaboo() {
      if (paused()) return;
      var l = Math.random() < 0.5; peek.className = 'nypeek ' + (l ? 'is-l' : 'is-r'); peek.style.top = (22 + Math.random() * 46) + '%';
      requestAnimationFrame(function () { requestAnimationFrame(function () { peek.classList.add('is-in'); }); });
      setTimeout(function () { peek.classList.remove('is-in'); }, 2600);
    }
    peek.addEventListener('click', function () { var r = peek.getBoundingClientRect(); say(r.left + r.width / 2, r.top - 4, '까꿍!'); burst(r.left + r.width / 2, r.top + r.height / 2, 6); peek.classList.remove('is-in'); });
    setTimeout(peekaboo, 9000); setInterval(peekaboo, 17000);
    // --- 제목 옆에 앉은 양 (글자 옆 빈자리에만) ---
    var sits = [];
    function placeSits() {
      sits.forEach(function (s) { s.remove(); }); sits = [];
      var want = mobile ? 2 : 3, lastY = -1e9, SW = mobile ? 26 : 33, SH = mobile ? 28 : 36;
      Array.prototype.some.call(document.querySelectorAll('main h1, main h2, h2, h1'), function (h) {
        if (sits.length >= want || h.closest('.ny, #n3, .nav, header')) return sits.length >= want;
        var box = h.getBoundingClientRect(); if (box.width < 120 || box.height < 14 || box.height > 160) return false;
        var y = box.top + scrollY; if (y < 120 || y - lastY < (mobile ? 500 : 700)) return false;
        var rg = document.createRange(); rg.selectNodeContents(h); var rs = rg.getClientRects(); if (!rs.length) return false;
        var last = rs[rs.length - 1], left = last.right + 8;
        if (left + SW > Math.min(box.right + 40, innerWidth - 8)) return false;
        var s = document.createElement('button'); s.type = 'button'; s.className = 'nysit'; s.setAttribute('aria-label', '앉아 있는 아기 양');
        s.innerHTML = sitA.replace('<svg ', '<svg class="a" ') + sitB.replace('<svg ', '<svg class="b" ');
        s.style.left = (left + scrollX) + 'px'; s.style.top = (last.bottom + scrollY - SH + 2) + 'px';
        s.addEventListener('click', function () { hop(s); var r = s.getBoundingClientRect(); say(r.left + r.width / 2, r.top - 4, BAAS[(Math.random() * BAAS.length) | 0]); burst(r.left + r.width / 2, r.top + 8, 5); });
        document.body.appendChild(s); sits.push(s); lastY = y; return false;
      });
    }
    setTimeout(placeSits, 900); setTimeout(placeSits, 3500);
    var rsT; addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(placeSits, 300); });
    setInterval(function () { if (paused()) return; sits.forEach(function (s) { s.classList.toggle('is-step'); if (Math.random() < 0.08) s.classList.toggle('is-flip'); }); }, 520);
    // --- 컴퓨터: 화면 아래쪽으로 마우스를 가져가면 가까운 양이 따라옴 ---
    var mouseX = null, mouseT = 0;
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', function (e) { if (e.clientY > innerHeight * 0.72) { mouseX = e.clientX; mouseT = performance.now(); } }, { passive: true });
    // --- 빨리 내리면 양들이 폴짝 ---
    var lastSY = scrollY, lastHop = 0;
    addEventListener('scroll', function () { var t = performance.now(); if (Math.abs(scrollY - lastSY) > 260 && t - lastHop > 1500 && !paused()) { lastHop = t; flock.forEach(function (L, i) { setTimeout(function () { hop(L.el); }, i * 120); }); } lastSY = scrollY; }, { passive: true });
    // --- 한 번에 움직이기 ---
    var lastT = 0;
    (function loop(t) {
      requestAnimationFrame(loop);
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
      if (paused()) return;
      var maxX = rightEdge(), gy = groundY();
      flock.forEach(function (L) {
        // 땅에 떨어진 복주머니가 있으면 달려감
        if (!L.bag && L.st !== 'go') { var free = drops.filter(function (d) { return d.landed && !d.taker; })[0]; if (free && flock.every(function (o) { return o === L || o.target !== free || o.st !== 'go'; })) { var near = flock.filter(function (o) { return !o.bag && o.st !== 'go'; }).sort(function (a, b) { return Math.abs(a.x - free.x) - Math.abs(b.x - free.x); })[0]; if (near === L) { L.st = 'go'; L.target = free; free.taker = L; } } }
        if (L.st === 'go') {
          var d = L.target; if (!d || !d.el.isConnected) { L.st = 'idle'; L.until = t; }
          else { var gx = d.x - LW / 2 + 11; L.dir = gx > L.x ? 1 : -1; L.x += L.dir * 70 * dt; if (Math.abs(gx - L.x) < 4) { d.el.remove(); drops.splice(drops.indexOf(d), 1); L.bag = document.createElement('i'); L.bag.className = 'nyp__bag'; L.bag.innerHTML = POUCHSVG; L.el.querySelector('.nyp__in').appendChild(L.bag); L.bagAt = t; L.st = 'walk'; L.sp = 30; L.until = t + 2500; hop(L.el); } }
        } else if (mouseX != null && t - mouseT < 2500 && Math.abs(mouseX - (L.x + LW / 2)) > 30 && flock.filter(function (o) { return o.st !== 'go'; }).sort(function (a, b) { return Math.abs(a.x - mouseX) - Math.abs(b.x - mouseX); })[0] === L) {
          L.dir = mouseX > L.x + LW / 2 ? 1 : -1; L.x += L.dir * 48 * dt; L.st = 'walk'; L.until = t + 600;
        } else {
          if (t > L.until) pick(L, t);
          if (L.st === 'walk' || L.st === 'run') L.x += L.dir * L.sp * dt;
        }
        if (L.x < 6) { L.x = 6; L.dir = 1; } if (L.x > maxX) { L.x = maxX; L.dir = -1; }
        // 등에 멘 복주머니: 7초 뒤 펑!
        if (L.bag && t - L.bagAt > 7000) { var r = L.el.getBoundingClientRect(); L.bag.remove(); L.bag = null; burst(r.left + LW / 2, r.top - 6, 8); say(r.left + LW / 2, r.top - 10, '복 터졌다! 🎉'); hop(L.el); }
        var moving = L.st === 'walk' || L.st === 'run' || L.st === 'go';
        if (moving) L.el.classList.toggle('is-step', Math.floor(t / (L.st === 'walk' ? 220 : 120)) % 2 === 0);
        L.el.classList.toggle('is-graze', L.st === 'graze');
        L.el.style.transform = 'translateX(' + L.x.toFixed(1) + 'px)' + (L.dir < 0 ? ' scaleX(-1)' : '');
      });
      // 떨어지는 복주머니
      drops.slice().forEach(function (d) {
        if (!d.landed) { d.vy = Math.min(d.vy + 260 * dt, 160); d.y += d.vy * dt; d.a += dt * 3; if (d.y >= gy) { d.y = gy; d.landed = true; } }
        d.el.style.transform = 'translate(' + (d.x + (d.landed ? 0 : Math.sin(d.a) * 8)).toFixed(1) + 'px,' + d.y.toFixed(1) + 'px) rotate(' + (d.landed ? 0 : Math.sin(d.a) * 14).toFixed(0) + 'deg)';
        if (t - d.born > 16000) { d.el.remove(); drops.splice(drops.indexOf(d), 1); if (d.taker && d.taker.target === d) d.taker.st = 'idle'; }
      });
      // 연 타는 양
      if (kite) {
        var k = (t - kite.t0) / kite.dur, span = innerWidth + 140, x = kite.ltr ? k * span - 70 : innerWidth + 70 - k * span;
        var y = kite.y0 + Math.sin(k * 9) * 26;
        kite.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (Math.sin(k * 9 + 1) * 8 * (kite.ltr ? 1 : -1)).toFixed(1) + 'deg)';
        if (!kite.dropped && k > kite.dropAt && x > 30 && x < innerWidth - 60) { kite.dropped = 1; dropBag(x + 10, y + (mobile ? 70 : 90)); }
        if (k >= 1) { kite.el.remove(); kite = null; }
      }
    })(0);
  }
  /* ---------- 내 폴더 안 작은 설빔 양 · 색동 띠 ---------- */
  var book = document.getElementById('myBook');
  if (book) {
    var bp = document.createElement('i'); bp.className = 'ny-bookpin'; bp.setAttribute('aria-hidden', 'true'); bp.innerHTML = front; book.appendChild(bp);
    var bb = document.createElement('i'); bb.className = 'ny-bookband'; bb.setAttribute('aria-hidden', 'true'); book.appendChild(bb);
  }

  /* ---------- 새해 창 ---------- */
  var TAGS = [['보컬', '🎤'], ['오디션', '🎬'], ['입시', '🎓'], ['생활', '🌱']];
  var root = document.createElement('div'); root.id = 'ny'; root.hidden = true;
  root.innerHTML =
    '<div class="ny__box" role="dialog" aria-modal="true" aria-labelledby="nyT">' +
      '<div class="ny__head"><p>HAPPY NEW YEAR 2027</p><h2 id="nyT"><i class="ny__hg" aria-hidden="true">' + goatA + '</i>정미년, 붉은 양의 해</h2><span>새해 복 많이 받으세요! · 이송희보컬레슨</span>' +
        '<button type="button" class="ny__x" aria-label="닫기">✕</button></div>' +
      '<div class="ny__tabs" role="tablist"><button type="button" class="ny__tab is-on" data-t="f" role="tab">🔮 보컬 새해 운세</button><button type="button" class="ny__tab" data-t="g" role="tab">🎯 2027 내 목표</button></div>' +
      '<div class="ny__pane" data-p="f"><div class="ny__fbox"></div></div>' +
      '<div class="ny__pane" data-p="g" hidden>' +
        '<p class="ny__ginfo">올해 이루고 싶은 목표를 <b>한 줄</b>로 남겨요. 작성자는 <b>익명</b>으로 보이고, 친구 목표에 ♡로 응원할 수 있어요. (1월 31일까지)</p>' +
        '<div class="ny__tags">' + TAGS.map(function (t, i) { return '<button type="button" class="ny__tag' + (i ? '' : ' is-on') + '" data-tag="' + t[0] + '">' + t[1] + ' ' + t[0] + '</button>'; }).join('') + '</div>' +
        '<textarea class="ny__ta" maxlength="60" rows="2" placeholder="예) 고음에서 목 안 조이고 편하게 부르기"></textarea>' +
        '<div class="ny__wrow"><span class="ny__cnt">0 / 60</span><button type="button" class="ny__go">목표 남기기 ✦</button></div>' +
        '<p class="ny__err" hidden></p><button type="button" class="ny__login" hidden>💛 카카오로 로그인하러 가기</button>' +
        '<h3 class="ny__lh">💌 모두의 2027 목표 <span class="ny__n"></span></h3><ul class="ny__list"></ul>' +
      '</div>' +
    '</div>';
  document.body.appendChild(root);
  function q(s) { return root.querySelector(s); }

  function open(tab) { root.hidden = false; show(tab || 'f'); q('.ny__x').focus(); }
  function close() { root.hidden = true; goat.focus(); }
  goat.addEventListener('click', function () { open('f'); });
  q('.ny__x').addEventListener('click', close);
  root.addEventListener('click', function (e) { if (e.target === root) close(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.hidden) close(); });
  function show(t) {
    root.querySelectorAll('.ny__tab').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-t') === t); b.setAttribute('aria-selected', b.getAttribute('data-t') === t); });
    root.querySelectorAll('.ny__pane').forEach(function (p) { p.hidden = p.getAttribute('data-p') !== t; });
    if (t === 'f') drawFortune(); else loadGoals();
  }
  root.querySelectorAll('.ny__tab').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-t')); }); });

  /* ---- 보컬 새해 운세 (재미로 · 이 기기에 하루 한 번) ---- */
  var F = [
    ['대길', '고음의 문이 활짝 열리는 해', '올해는 그동안 막혀 있던 고음이 한결 편해져요. 힘을 빼는 만큼 소리가 더 멀리 가요.', '립트릴로 낮은 음에서 높은 음까지 5번 미끄러지기', '미지근한 물 한 병'],
    ['대길', '무대 체질이 깨어나는 해', '떨리던 무대가 점점 즐거워져요. 오디션장에서 내 매력이 또렷하게 보이는 한 해예요.', '거울 보고 한 곡을 처음부터 끝까지 표정까지 연습하기', '좋아하는 향의 립밤'],
    ['대길', '합격 소식이 들려오는 해', '꾸준히 쌓아 온 연습이 결과로 돌아와요. 준비한 만큼 기회가 찾아와요.', '오디션 곡 1절을 녹음하고 다시 들어 보기', '노래 가사를 적은 작은 수첩'],
    ['대길', '내 목소리를 찾는 해', '누구를 따라 하지 않아도 되는 나만의 음색이 자리 잡아요.', '좋아하는 곡을 내 말투로 말하듯 불러 보기', '나만의 연습 플레이리스트'],
    ['대길', '노력이 반짝이는 해', '작은 연습이 모여 큰 변화가 돼요. 하루 10분이 한 해를 바꿔요.', '연습 일지에 오늘 연습한 것 한 줄 쓰기', '알람 하나 (연습 시간)'],
    ['중길', '호흡이 단단해지는 해', '숨이 길어지면 노래가 여유로워져요. 긴 프레이즈도 거뜬해요.', '"스-" 소리로 숨 길게 내쉬기 3번 (보컬 오락실 숨 길게!)', '편한 운동화'],
    ['중길', '리듬감이 살아나는 해', '박자를 몸으로 타는 순간 노래가 훨씬 멋있어져요.', '메트로놈에 맞춰 손뼉 치며 한 곡 따라 부르기', '좋아하는 이어폰'],
    ['중길', '감정이 전해지는 해', '가사 한 줄 한 줄이 마음에 닿게 부를 수 있어요. 듣는 사람이 먼저 알아봐요.', '가사를 소리 내어 읽고 가장 중요한 단어에 동그라미', '따뜻한 차 한 잔'],
    ['중길', '꾸준함이 무기가 되는 해', '조금씩이라도 매일 하는 사람이 결국 앞서가요. 올해는 그 사람이 바로 나예요.', '연습실 예약 한 번 잡아 두기', '달력 스티커'],
    ['중길', '좋은 선생님 말씀이 쏙쏙 들어오는 해', '레슨에서 들은 한마디가 노래를 확 바꿔 줘요.', '지난 레슨 노트 다시 읽고 한 가지 연습하기', '형광펜'],
    ['중길', '음정이 또렷해지는 해', '흔들리던 음이 자리를 잡아요. 귀가 좋아지는 만큼 노래도 좋아져요.', '보컬 오락실 "음 맞추기 과녁" 한 판', '조용한 연습 시간 20분'],
    ['중길', '자신감이 쑥 자라는 해', '"나도 할 수 있다"는 마음이 목소리에 실려요. 자신 있는 소리가 제일 멋져요.', '오늘 잘한 점 3가지 적어 보기', '좋아하는 옷 한 벌'],
    ['중길', '새로운 장르와 친해지는 해', '안 불러 본 장르에서 내 새로운 매력을 발견해요.', '평소에 안 듣던 장르 노래 한 곡 들어 보기', '새 노래 한 곡'],
    ['중길', '친구와 함께 크는 해', '같이 연습하는 친구가 큰 힘이 돼요. 서로 응원하면 둘 다 성장해요.', '친구 목표에 ♡ 응원 한 번 누르기', '함께 먹을 간식'],
    ['길', '목 관리가 잘 되는 해', '컨디션이 좋으면 노래도 좋아요. 목을 아끼는 습관이 실력이 돼요.', '오늘은 물 8잔 마시기', '가습기 또는 젖은 수건'],
    ['길', '발음이 또렷해지는 해', '가사가 또렷하게 들리면 노래가 훨씬 프로처럼 들려요.', '펜을 가볍게 물고 가사 읽기 3번', '거울'],
    ['길', '고민이 풀리는 해', '혼자 끙끙대던 고민도 선생님께 말하면 금방 풀려요. 물어보는 게 실력이에요.', '레슨 때 물어볼 질문 하나 적어 두기', '메모 앱'],
    ['길', '작은 무대가 큰 경험이 되는 해', '월말평가, 내방 오디션 하나하나가 다 소중한 경험이 돼요.', '다음 무대에서 입을 옷 미리 골라 보기', '편한 무대 신발'],
    ['길', '소리가 편안해지는 해', '애써 밀어내지 않아도 소리가 자연스럽게 나와요. 편한 소리가 좋은 소리예요.', '하품하듯 목 열고 "아~" 길게 내기', '스트레칭 5분'],
    ['길', '기록이 쌓이는 해', '녹음 하나하나가 성장 일기가 돼요. 한 달 뒤의 내가 깜짝 놀라요.', '오늘 노래 30초 녹음해 두기', '휴대폰 녹음 앱'],
    ['길', '좋은 습관이 생기는 해', '일찍 자고 따뜻한 물 마시는 작은 습관이 목소리를 지켜 줘요.', '자기 전 휴대폰 30분 일찍 내려놓기', '따뜻한 목도리'],
    ['길', '노래가 더 즐거워지는 해', '잘 부르려는 마음보다 즐기는 마음이 앞설 때 노래가 제일 좋아요.', '제일 좋아하는 노래 신나게 한 곡 부르기', '좋아하는 가수 사진'],
    ['소길', '천천히, 그러나 확실하게', '빨리 가지 않아도 괜찮아요. 한 걸음씩 가는 길이 제일 단단해요.', '어려운 부분 4마디만 천천히 10번', '타이머'],
    ['소길', '쉬어 가는 것도 연습', '목이 피곤한 날은 쉬는 게 최고의 연습이에요. 쉰 만큼 다시 힘이 나요.', '오늘은 노래 대신 좋은 노래 3곡 듣기', '푹신한 베개'],
    ['소길', '기초가 튼튼해지는 해', '화려한 기술보다 기초가 탄탄할 때 노래가 무너지지 않아요.', '"마-메-미-모-무" 발성 5분', '연습 일지'],
    ['소길', '귀가 열리는 해', '잘 듣는 사람이 잘 불러요. 많이 들을수록 노래가 깊어져요.', '좋아하는 곡의 코러스 소리만 찾아 들어 보기', '헤드폰']
  ];
  function today() { var d = new Date(Date.now() + 9 * 36e5); return d.toISOString().slice(0, 10); }
  function getF() { try { var v = JSON.parse(localStorage.getItem('leesh_ny_fortune') || 'null'); return v && v.d === today() && F[v.i] ? v.i : -1; } catch (e) { return -1; } }
  function setF(i) { try { localStorage.setItem('leesh_ny_fortune', JSON.stringify({ d: today(), i: i })); } catch (e) { /* 저장 안 돼도 괜찮음 */ } }
  function card(i) {
    var f = F[i];
    return '<div class="ny__card"><span class="ny__grade">' + esc(f[0]) + '</span><h3>' + esc(f[1]) + '</h3><p>' + esc(f[2]) + '</p>' +
      '<div class="ny__row"><b>🎤 오늘의 연습</b><span>' + esc(f[3]) + '</span></div>' +
      '<div class="ny__row"><b>🍀 행운의 아이템</b><span>' + esc(f[4]) + '</span></div></div>' +
      '<p class="ny__small">재미로 보는 운세예요 · 하루에 한 번 뽑을 수 있어요 · 내일 다시 뽑아 보세요 🐑</p>';
  }
  function drawFortune() {
    var box = q('.ny__fbox'), i = getF();
    if (i >= 0) { box.innerHTML = card(i); return; }
    box.innerHTML = '<div class="ny__pouch" aria-hidden="true"></div><p style="margin:0 0 14px;line-height:1.6">복주머니를 흔들어 <b>올해의 보컬 운세</b>를 뽑아 보세요!</p>' +
      '<button type="button" class="ny__draw">🔮 운세 뽑기</button><p class="ny__small">재미로 보는 운세예요 · 하루에 한 번</p>';
    box.querySelector('.ny__draw').addEventListener('click', function () {
      var b = this; b.disabled = true;
      var p = box.querySelector('.ny__pouch'); p.classList.add('is-shake');
      setTimeout(function () { var k = Math.floor(Math.random() * F.length); setF(k); box.innerHTML = card(k); }, reduce ? 0 : 900);
    });
  }

  /* ---- 2027 내 목표 (서버) ---- */
  var tag = '보컬', goals = [], info = { can_write: false, login: false }, busy = false;
  function api() { return window.LeeshAPI; }
  root.querySelectorAll('.ny__tag').forEach(function (b) {
    b.addEventListener('click', function () { tag = b.getAttribute('data-tag'); root.querySelectorAll('.ny__tag').forEach(function (x) { x.classList.toggle('is-on', x === b); }); });
  });
  var ta = q('.ny__ta'), err = q('.ny__err'), loginBtn = q('.ny__login');
  ta.addEventListener('input', function () { q('.ny__cnt').textContent = ta.value.length + ' / 60'; });
  function fail(msg) { err.textContent = msg; err.hidden = false; loginBtn.hidden = info.can_write; }
  loginBtn.addEventListener('click', function () {
    close();
    var a = document.querySelector('[data-scene="scene-me"]');
    if (a) a.click(); else location.href = 'index.html#scene-me';
  });
  function tagIcon(t) { for (var i = 0; i < TAGS.length; i++) if (TAGS[i][0] === t) return TAGS[i][1]; return '✦'; }
  function drawGoals() {
    var ul = q('.ny__list');
    q('.ny__n').textContent = goals.length ? goals.length + '개' : '';
    if (!goals.length) { ul.innerHTML = '<li class="ny__empty">아직 남긴 목표가 없어요. 첫 번째 목표를 남겨 보세요! 🐑</li>'; return; }
    ul.innerHTML = goals.map(function (g) {
      var t = TAGS.some(function (x) { return x[0] === g.tag; }) ? g.tag : '보컬';
      return '<li class="ny__note ny__note--' + t + '"><span class="ny__nt">' + tagIcon(t) + ' ' + esc(t) + '</span>' + esc(g.text) +
        '<div class="ny__nf"><button type="button" class="ny__like' + (g.liked ? ' is-on' : '') + '" data-like="' + g.id + '" aria-label="응원하기">♡ ' + g.likes + '</button>' +
        (g.mine ? '<button type="button" class="ny__del" data-del="' + g.id + '">지우기</button>' : '') + '</div></li>';
    }).join('');
  }
  function loadGoals() {
    if (!api()) { goals = []; drawGoals(); return; }
    api().rpc('goal_list', {}, undefined, { retry: 1 }).then(function (r) {
      if (r && r.ok) { goals = r.items || []; info = { can_write: !!r.can_write, login: !!r.login }; }
      if (!info.can_write) { err.textContent = '목표는 학원생 · 선생님만 남길 수 있어요. 내 폴더에서 카카오로 로그인해 주세요.'; err.hidden = false; loginBtn.hidden = false; }
      else { err.hidden = true; loginBtn.hidden = true; }
      drawGoals();
    }, function () { fail('인터넷 연결이 잠깐 끊겼어요. 다시 열어 주세요.'); });
  }
  q('.ny__go').addEventListener('click', function () {
    var v = ta.value.trim();
    if (busy) return;
    if (!v) { fail('목표를 한 줄이라도 적어 주세요.'); return; }
    if (!api()) { fail('잠시 뒤에 다시 해 주세요.'); return; }
    busy = true;
    api().rpc('goal_add', { p_text: v, p_tag: tag }).then(function (r) {
      busy = false;
      if (r && r.ok) { ta.value = ''; q('.ny__cnt').textContent = '0 / 60'; err.hidden = true; loadGoals(); }
      else fail((r && r.error) || '남기지 못했어요. 다시 해 주세요.');
    }, function () { busy = false; fail('인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.'); });
  });
  q('.ny__list').addEventListener('click', function (e) {
    var lk = e.target.closest('[data-like]'), dl = e.target.closest('[data-del]');
    if (lk) {
      api().rpc('goal_like', { p_id: +lk.getAttribute('data-like') }).then(function (r) {
        if (r && r.ok) { goals.forEach(function (g) { if (String(g.id) === lk.getAttribute('data-like')) { g.liked = !!r.liked; g.likes = +r.likes || 0; } }); drawGoals(); }
        else fail((r && r.error) || '응원하지 못했어요.');
      });
    }
    if (dl) {
      if (dl.getAttribute('data-sure') !== '1') { dl.setAttribute('data-sure', '1'); dl.textContent = '한 번 더 누르면 지워요'; return; }
      api().rpc('goal_delete', { p_id: +dl.getAttribute('data-del') }).then(function (r) { if (r && r.ok) loadGoals(); else fail((r && r.error) || '지우지 못했어요.'); });
    }
  });

  /* ---------- 첫 화면 가운데 "새해 소원 연 날리기" (원장님 2026-12-19 "첫 화면에서 가운데 소원을 넣어서 연을 날릴 수 있도록") ----------
     소원 = 새해 창 · 설날 마을과 같은 목표(goal_* · 익명 · 쓰기는 학원생 · 선생님). 날린 연은 화면 위 하늘에 떠 있고 설날 마을 하늘에도 뜸. */
  if (home) (function () {
    var HUE = { '보컬': 0, '오디션': 200, '입시': 110, '생활': 45 }, wtag = '보컬', wbusy = false, sky = [];
    var st = document.createElement('style');
    st.textContent =
      '.ny-wish{position:fixed;z-index:8998;left:50%;top:292px;transform:translateX(-50%);width:330px;box-sizing:border-box;padding:12px 12px 10px;background:#FFF8EC;color:#4A3A36;border:3px solid #4A3A36;box-shadow:5px 5px 0 #4A3A36;font-family:"Gmarket Sans",sans-serif;text-align:center}' +
      '.ny-wish__t{display:block;width:100%;margin:0 0 8px;padding:0;border:0;background:none;font:700 15px "Gmarket Sans",sans-serif;color:#A3261F;cursor:default}.ny-wish__t span{display:block;margin-top:3px;font-size:11px;font-weight:500;color:#8A6A5A}' +
      '.ny-wish__x{position:absolute;right:4px;top:4px;width:30px;height:30px;border:0;background:none;color:#8A6A5A;font:700 15px sans-serif;cursor:pointer}' +
      '.ny-wish.is-fold{width:260px;padding:0;animation:nywishbob 2.4s ease-in-out infinite alternate}.ny-wish.is-fold .ny-wish__body,.ny-wish.is-fold .ny-wish__x,.ny-wish.is-fold .ny-wish__t span{display:none}.ny-wish.is-fold .ny-wish__t{margin:0;padding:9px 8px;cursor:pointer;font-size:14px}.ny-wish.is-fold .ny-wish__t:hover{background:#FFF0D2}' +
      '@keyframes nywishbob{to{transform:translateX(-50%) translateY(4px)}}' +
      '.ny-wish__tags{display:flex;gap:4px;margin-bottom:6px}.ny-wish__tag{flex:1;min-height:30px;padding:0 2px;border:2px solid #4A3A36;background:#FFF;color:#4A3A36;font:700 11.5px "Gmarket Sans",sans-serif;cursor:pointer}.ny-wish__tag.is-on{background:#E5484D;color:#fff}' +
      '.ny-wish__row{display:flex;gap:6px}.ny-wish__in{flex:1;min-width:0;height:42px;box-sizing:border-box;padding:0 10px;border:2px solid #4A3A36;background:#FFFDF6;color:#3A1F1C;font:500 14px "Gmarket Sans",sans-serif;border-radius:0}' +
      '.ny-wish__go{flex:none;height:42px;padding:0 12px;border:0;background:#C8473B;color:#fff;font:700 14px "Gmarket Sans",sans-serif;cursor:pointer;box-shadow:0 3px 0 #7E2A22}.ny-wish__go:active{transform:translateY(2px);box-shadow:none}.ny-wish__go:disabled{opacity:.6}' +
      '.ny-wish__msg{margin:7px 0 0;font-size:12px;line-height:1.5;color:#5A3E3F}.ny-wish__msg[hidden]{display:none}.ny-wish__msg.is-err{color:#C8473B}.ny-wish__msg button{margin-left:4px;padding:3px 8px;border:0;background:#FEE500;color:#3A1F1C;font:700 11.5px "Gmarket Sans",sans-serif;cursor:pointer}' +
      '.ny-wish__fly{position:fixed;z-index:9001;width:44px;height:60px;pointer-events:none}.ny-wish__fly svg,.ny-skykite svg{display:block;width:100%;height:100%;image-rendering:pixelated}' +
      '.ny-skykite{position:fixed;z-index:8997;width:28px;height:38px;padding:0;border:0;background:none;cursor:pointer;animation:nykite 5s ease-in-out infinite alternate}' +
      '.ny-skykite i{position:absolute;left:50%;top:100%;width:1px;height:60px;background:linear-gradient(rgba(74,58,54,.55),rgba(74,58,54,0));transform-origin:0 0;transform:rotate(14deg)}' +
      '.ny-skykite.is-mine{filter:drop-shadow(0 0 6px #FFE27A)}@keyframes nykite{0%{transform:translate(0,0) rotate(-6deg)}100%{transform:translate(10px,-8px) rotate(7deg)}}' +
      '.ny-skysay{position:fixed;z-index:9002;max-width:220px;padding:7px 10px;background:#FFF8EC;color:#3A1F1C;border:2px solid #4A3A36;box-shadow:3px 3px 0 #4A3A36;font:500 12.5px/1.5 "Gmarket Sans",sans-serif;pointer-events:none;transform:translate(-50%,-100%)}' +
      '@media (max-width:999px),(max-height:620px){.ny-wish,.ny-wish.is-fold{position:relative;left:auto;top:auto;transform:none;width:min(360px,calc(100% - 28px));margin:14px auto 10px;padding:12px 12px 10px;animation:none}.ny-wish.is-fold .ny-wish__body,.ny-wish.is-fold .ny-wish__t span{display:block}.ny-wish.is-fold .ny-wish__t{margin:0 0 8px;padding:0;cursor:default}.ny-wish__x{display:none!important}}' +
      'html.scene-lock .ny-wish,html.scene-lock .ny-skykite,html.scene-lock .ny-skysay,html.scene-lock .ny-wish__fly,html.ny-off .ny-skykite{display:none!important}' +
      '@media (prefers-reduced-motion:reduce){.ny-skykite{animation:none}}';
    document.head.appendChild(st);
    var card = document.createElement('div'); card.className = 'ny-wish';
    card.innerHTML = '<button type="button" class="ny-wish__t">🪁 새해 소원 연 날리기 ✍️<span>소원을 적어 연에 실어 하늘로! (이름 없이 · 60자)</span></button><button type="button" class="ny-wish__x" aria-label="접기">✕</button><div class="ny-wish__body">' +
      '<div class="ny-wish__tags">' + TAGS.map(function (t, i) { return '<button type="button" class="ny-wish__tag' + (i ? '' : ' is-on') + '" data-tag="' + t[0] + '">' + t[1] + ' ' + t[0] + '</button>'; }).join('') + '</div>' +
      '<div class="ny-wish__row"><input class="ny-wish__in" maxlength="60" placeholder="예) 오디션 1차 합격! · 고음 시원하게" aria-label="새해 소원"><button type="button" class="ny-wish__go">🪁 날리기</button></div>' +
      '<p class="ny-wish__msg" hidden></p></div>';
    // 컴퓨터 첫 화면은 아이콘이 많아서 처음엔 접힌 띠 (누르면 펼쳐짐) · 휴대폰은 늘 펼쳐 둠
    card.classList.add('is-fold');
    function wide() { return innerWidth >= 1000 && innerHeight > 620; }
    card.querySelector('.ny-wish__t').addEventListener('click', function () { if (card.classList.contains('is-fold')) { card.classList.remove('is-fold'); if (wide()) setTimeout(function () { inp.focus(); }, 30); } });
    card.querySelector('.ny-wish__x').addEventListener('click', function () { card.classList.add('is-fold'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.classList.contains('is-fold') && wide()) card.classList.add('is-fold'); });
    var icons = document.querySelector('.icons');
    if (icons && icons.parentNode) icons.parentNode.insertBefore(card, icons.nextSibling); else document.body.appendChild(card);
    var inp = card.querySelector('.ny-wish__in'), go = card.querySelector('.ny-wish__go'), msg = card.querySelector('.ny-wish__msg');
    function say(html, bad) { msg.innerHTML = html; msg.classList.toggle('is-err', !!bad); msg.hidden = false; }
    card.querySelector('.ny-wish__tags').addEventListener('click', function (e) { var b = e.target.closest('[data-tag]'); if (!b) return; wtag = b.getAttribute('data-tag'); card.querySelectorAll('.ny-wish__tag').forEach(function (x) { x.classList.toggle('is-on', x === b); }); });
    msg.addEventListener('click', function (e) {
      if (e.target.closest('.ny-wish__login')) { var a = document.querySelector('[data-scene="scene-me"]'); if (a) a.click(); }
      if (e.target.closest('.ny-wish__village') && window.LeeshNewYear3D) window.LeeshNewYear3D.open(card.getBoundingClientRect());
    });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    go.addEventListener('click', send);
    function kiteSvg() { return KITE; }
    function fly(text, tag, done) {
      var r = go.getBoundingClientRect(), el = document.createElement('div'); el.className = 'ny-wish__fly'; el.innerHTML = kiteSvg(); el.style.filter = 'hue-rotate(' + (HUE[tag] || 0) + 'deg)';
      el.style.left = (r.left + r.width / 2 - 22) + 'px'; el.style.top = (r.top - 30) + 'px'; document.body.appendChild(el);
      var dx = (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 140), up = Math.max(160, r.top + 20);
      if (reduce || !el.animate) { el.remove(); done(); return; }
      var an = el.animate([{ transform: 'translate(0,0) rotate(0deg) scale(1)' }, { transform: 'translate(' + dx * 0.3 + 'px,' + (-up * 0.35) + 'px) rotate(-14deg) scale(.95)', offset: 0.35 }, { transform: 'translate(' + dx * 0.7 + 'px,' + (-up * 0.7) + 'px) rotate(12deg) scale(.8)', offset: 0.7 }, { transform: 'translate(' + dx + 'px,' + (-up) + 'px) rotate(-6deg) scale(.6)' }], { duration: 2600, easing: 'cubic-bezier(.3,.55,.45,1)' });
      an.onfinish = function () { el.remove(); done(); };
    }
    function send() {
      var v = inp.value.trim();
      if (wbusy) return;
      if (!v) { say('소원을 한 줄이라도 적어 주세요 🐑', true); inp.focus(); return; }
      if (!api()) { say('잠시 뒤에 다시 해 주세요.', true); return; }
      wbusy = true; go.disabled = true;
      api().rpc('goal_add', { p_text: v, p_tag: wtag }).then(function (r) {
        wbusy = false; go.disabled = false;
        if (r && r.ok) {
          inp.value = ''; var tg = wtag;
          fly(v, tg, function () { addSky({ id: r.id || ('n' + Date.now()), text: v, tag: tg, mine: true }, true); });
          if (wide()) setTimeout(function () { if (!inp.value) card.classList.add('is-fold'); }, 6500);
          say('🎉 소원 연이 하늘 높이 날아갔어요! 해돋이 언덕의 <b>설날 마을</b> 하늘에도 떠 있어요.' + (window.LeeshNewYear3D ? '<button type="button" class="ny-wish__village">마을 가 보기</button>' : ''));
        } else if (r && /로그인|학원생|선생님/.test(r.error || '')) say(esc(r.error) + '<button type="button" class="ny-wish__login">카카오 로그인</button>', true);
        else say(esc((r && r.error) || '날리지 못했어요. 다시 눌러 주세요.'), true);
      }, function () { wbusy = false; go.disabled = false; say('인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.', true); });
    }
    // 하늘에 떠 있는 모두의 연 (최근 것 몇 개 · 누르면 소원이 보여요)
    var tip = null;
    function addSky(g, fresh) {
      var max = innerWidth < 700 ? 4 : 7; if (sky.length >= max) { var old = sky.shift(); old.remove(); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ny-skykite' + (g.mine ? ' is-mine' : ''); b.setAttribute('aria-label', '모두의 소원 연: ' + g.text);
      b.innerHTML = KITE + '<i aria-hidden="true"></i>'; b.querySelector('svg').style.filter = 'hue-rotate(' + (HUE[g.tag] || 0) + 'deg)';
      var lane = sky.length, w = innerWidth;
      b.style.left = Math.round(w * (0.08 + ((lane * 0.37 + (fresh ? 0.5 : 0)) % 0.84))) + 'px'; b.style.top = Math.round(104 + (lane % 3) * 14 + Math.random() * 10) + 'px';
      b.style.animationDelay = (-Math.random() * 5) + 's';
      b.addEventListener('click', function (e) {
        e.stopPropagation(); if (tip) tip.remove();
        var r = b.getBoundingClientRect(); tip = document.createElement('div'); tip.className = 'ny-skysay'; tip.innerHTML = tagIcon(g.tag) + ' ' + esc(g.text);
        tip.style.left = Math.min(innerWidth - 120, Math.max(120, r.left + r.width / 2)) + 'px'; tip.style.top = (r.top - 6) + 'px'; document.body.appendChild(tip);
        var t2 = tip; setTimeout(function () { t2.remove(); if (tip === t2) tip = null; }, 3200);
      });
      document.body.appendChild(b); sky.push(b);
    }
    function loadSky() {
      if (!api()) return;
      api().rpc('goal_list', {}, undefined, { retry: 1 }).then(function (r) {
        if (!(r && r.ok)) return;
        (r.items || []).slice(0, innerWidth < 700 ? 4 : 7).reverse().forEach(function (g) { addSky(g, false); });
      }, function () {});
    }
    setTimeout(loadSky, 1200);
  })();
  window.LeeshNewYear = { open: open, close: close };
})();
