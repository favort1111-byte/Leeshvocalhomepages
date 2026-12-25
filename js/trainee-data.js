// 아이돌 연습생 키우기 — 숫자와 글 (활동 · 등급 · 사건 · 가게). 회사 · 사람 · 노래 이름은 모두 지어낸 것.
(function () {
  "use strict";
  var D = {};
  // 능력치: 앞 4개 = 학원 월말평가 4항목
  D.STATS = [
    ["base", "기본기", "음정 · 박자 · 호흡"], ["tech", "보컬 테크닉", "고음 · 감정 · 끝음 처리"], ["act", "액팅", "표정 · 시선 · 제스처"], ["style", "스타일링", "의상 · 분위기"],
    ["dance", "댄스", "춤선 · 리듬"], ["write", "창작", "작사 · 작곡"], ["body", "체력", "지치지 않는 힘"], ["conf", "자신감", "무대에서 떨지 않기"], ["kind", "인성", "인사 · 배려"], ["study", "공부", "학교 성적 · 상식"]
  ];
  // 등급: 끝이 없음 (9번부터는 레전드 ★2, ★3 …)
  D.RANKS = [
    { n: "새내기 연습생", cap: 120, fan: 0, up: "내방 오디션", place: "hall", say: "회사 분이 학원에 직접 오는 첫 오디션!" },
    { n: "정식 연습생", cap: 200, fan: 60, up: "본사 오디션", place: "hall", say: "회사에 가서 보는 진짜 오디션이에요." },
    { n: "데뷔조", cap: 290, fan: 250, up: "데뷔 쇼케이스", place: "stage", say: "이 무대를 넘으면 데뷔!" },
    { n: "신인 아이돌", cap: 380, fan: 1200, up: "음악 방송 1위 도전", place: "tv", say: "첫 1위 트로피에 도전해요." },
    { n: "라이징 스타", cap: 480, fan: 5000, up: "첫 단독 콘서트", place: "concert", say: "우리만의 무대로 객석을 채워요." },
    { n: "인기 아이돌", cap: 590, fan: 20000, up: "연말 시상식 무대", place: "stage", say: "올해 가장 빛난 가수를 뽑는 밤이에요." },
    { n: "톱 아이돌", cap: 700, fan: 80000, up: "월드 투어", place: "concert", say: "세계 여러 도시를 도는 큰 투어!" },
    { n: "월드 스타", cap: 820, fan: 300000, up: "올해의 아티스트", place: "tv", say: "전 세계에서 단 한 팀만 받는 상이에요." },
    { n: "레전드", cap: 940, fan: 1000000, up: "레전드 무대", place: "concert", say: "새로운 전설을 하나 더 써요." }
  ];
  D.rank = function (r) {
    if (r < 9) return D.RANKS[r];
    var L = D.RANKS[8], k = r - 8;
    return { n: "레전드 ★" + (k + 1), cap: 940 + 110 * k + 7 * k * k, fan: Math.round(1000000 * Math.pow(1.32, k)), up: "레전드 무대 " + (k + 1), place: k % 2 ? "stage" : "concert", say: L.say };
  };
  // 활동: g = 능력치 오르는 양, s = 스트레스, t = 목 상태, c = 코인, f = 팬, r = 열리는 등급
  D.ACTS = {
    vocal: { cat: 0, n: "기본기 레슨", sc: "vocal", pose: "sing", e: "sing", mic: 1, of: "practice", c: -30, g: { base: 11, tech: 2 }, s: 7, t: -7, ok: ["숨이 길어졌어요!", "음정이 딱 맞았어요!", "선생님께 칭찬받았어요!"], no: ["자꾸 숨이 모자라요…", "음이 살짝 떨어졌어요."] },
    tech: { cat: 0, n: "테크닉 레슨", sc: "vocal", pose: "sing2", e: "sing", mic: 1, of: "casual", c: -40, g: { tech: 11, base: 1, conf: 1 }, s: 8, t: -10, ok: ["고음이 시원하게 나왔어요!", "끝음 처리가 깔끔해졌어요!", "비브라토가 예뻐졌어요!"], no: ["고음에서 뒤집혔어요…", "목에 힘이 들어갔어요."] },
    act: { cat: 0, n: "액팅 레슨", sc: "act", pose: "d1", pose2: "wave", e: "happy", of: "casual", c: -30, g: { act: 12, conf: 2 }, s: 5, t: -2, ok: ["표정이 살아 있어요!", "눈빛이 달라졌어요!", "카메라를 딱 찾았어요!"], no: ["쑥스러워서 웃어 버렸어요.", "표정이 굳었어요…"] },
    style: { cat: 0, n: "스타일링 특강", sc: "style", pose: "hips", e: "smile", of: "casual", c: -35, g: { style: 12, conf: 2 }, s: 2, t: 0, ok: ["어울리는 색을 찾았어요!", "분위기가 확 바뀌었어요!", "거울 보고 깜짝 놀랐어요!"], no: ["뭘 입어야 할지 모르겠어요.", "조금 과했나 봐요…"] },
    dance: { cat: 0, n: "댄스 특강", sc: "dance", pose: "d1", pose2: "d2", e: "happy", of: "practice", c: -30, g: { dance: 12, body: 3 }, s: 7, t: -2, ok: ["동작이 딱딱 맞아요!", "춤선이 예뻐졌어요!", "거울 속 내가 멋져요!"], no: ["발이 꼬였어요!", "박자를 놓쳤어요…"] },
    write: { cat: 0, n: "작곡 교실", sc: "write", pose: "write", e: "calm", of: "casual", c: -35, g: { write: 12, tech: 1, study: 1 }, s: 4, t: 0, ok: ["좋은 멜로디가 떠올랐어요!", "가사 한 줄을 완성했어요!", "코드가 예쁘게 이어져요!"], no: ["머릿속이 하얘요…", "지우고 또 지웠어요."] },
    prac: { cat: 1, n: "연습실 연습", sc: "practice", pose: "sing", pose2: "d1", e: "sing", mic: 1, of: "practice", c: 0, g: { base: 5, tech: 3, dance: 4 }, s: 8, t: -7, ok: ["혼자서도 잘해요!", "녹음해서 들어 봤어요!", "어제보다 나아졌어요!"], no: ["집중이 안 돼요…", "휴대폰만 봤어요."] },
    study: { cat: 1, n: "학교 공부", sc: "school", pose: "write", e: "calm", of: "uniform", c: 0, g: { study: 12, write: 2 }, s: 6, t: 1, ok: ["문제가 술술 풀려요!", "영어 가사가 들려요!", "쪽지 시험 100점!"], no: ["꾸벅꾸벅 졸았어요.", "노트에 낙서만 했어요."] },
    run: { cat: 1, n: "아침 운동", sc: "park", pose: "run1", pose2: "run2", e: "fire", of: "practice", c: 0, g: { body: 12, style: 1, base: 1 }, s: 3, t: 2, ok: ["한 바퀴 더 뛰었어요!", "숨이 안 차요!", "아침 공기가 상쾌해요!"], no: ["다리가 무거워요…", "늦잠 잤어요."] },
    movie: { cat: 1, n: "공연 · 영화 보기", sc: "movie", pose: "stand", e: "wow", of: "casual", c: -10, g: { act: 4, write: 5, style: 2 }, s: -8, t: 3, ok: ["명장면에 감동했어요!", "따라 해 보고 싶어요!", "영감이 떠올랐어요!"], no: ["팝콘만 먹었어요.", "졸다가 끝났어요."] },
    busk: { cat: 2, n: "버스킹", sc: "street", pose: "sing2", e: "sing", mic: 1, of: 0, c: 28, g: { conf: 7, base: 2, act: 2 }, s: 6, t: -9, f: 14, ok: ["사람들이 멈춰 섰어요!", "앙코르가 나왔어요!", "박수를 받았어요!"], no: ["바람이 너무 불어요…", "긴장해서 가사를 잊었어요."] },
    cover: { cat: 2, n: "커버 영상 찍기", sc: "cover", pose: "sing", pose2: "wave", e: "happy", mic: 1, of: 0, c: 8, g: { style: 4, act: 4, tech: 1 }, s: 4, t: -4, f: 24, ok: ["조회수가 쑥쑥!", "댓글이 달렸어요!", "영상이 추천에 떴어요!"], no: ["조명이 꺼졌어요…", "NG만 열 번 났어요."] },
    help: { cat: 2, n: "집안일 돕기", sc: "help", pose: "stand", pose2: "fight", e: "smile", of: "casual", c: 45, g: { kind: 6, body: 2 }, s: 4, t: 0, ok: ["반짝반짝 깨끗해요!", "용돈을 받았어요!", "가족이 고마워해요!"], no: ["접시를 깼어요…", "세탁기를 잘못 돌렸어요."] },
    desk: { cat: 2, n: "오디션 도우미", sc: "desk", pose: "wave", e: "smile", of: "denim", c: 62, g: { kind: 4, conf: 4, study: 1 }, s: 7, t: -2, r: 1, ok: ["안내를 척척!", "떨고 있는 친구를 응원했어요!", "오디션 흐름을 배웠어요!"], no: ["이름표를 바꿔 붙였어요…", "전화벨이 계속 울려요."] },
    vol: { cat: 2, n: "봉사 활동", sc: "volunteer", pose: "wave", e: "happy", of: "practice", c: 0, g: { kind: 13, body: 2 }, s: -4, t: 1, f: 4, ok: ["마음이 따뜻해졌어요!", "강아지가 따라와요!", "화단이 예뻐졌어요!"], no: ["길을 잃었어요…", "비가 쏟아졌어요."] },
    tv: { cat: 3, n: "음악 방송", sc: "tv", pose: "sing2", pose2: "d2", e: "sing", mic: 1, of: 0, c: 70, g: { conf: 5, dance: 5, act: 4 }, s: 10, t: -8, f: 80, r: 3, ok: ["엔딩 요정이 됐어요!", "실시간 반응이 뜨거워요!", "무대를 찢었어요!"], no: ["마이크가 안 나왔어요…", "동선이 꼬였어요."] },
    record: { cat: 3, n: "녹음실", sc: "record", pose: "sing", e: "sing", phones: 1, of: "casual", c: -30, g: { tech: 9, base: 5, write: 4 }, s: 7, t: -8, r: 3, ok: ["한 번에 오케이!", "화음이 겹겹이 쌓였어요!", "감정이 제대로 담겼어요!"], no: ["백 번째 다시 불러요…", "목소리가 잠겼어요."] },
    fanm: { cat: 3, n: "팬 미팅", sc: "fan", pose: "wave", pose2: "cheer", e: "happy", of: 0, c: 60, g: { kind: 6, conf: 4, act: 2 }, s: -6, t: -3, f: 60, r: 3, ok: ["팬이 울면서 웃었어요!", "편지를 한 아름 받았어요!", "이름을 다 외웠어요!"], no: ["사인펜이 안 나와요…", "너무 떨려서 말을 더듬었어요."] },
    photo: { cat: 3, n: "화보 촬영", sc: "style", pose: "hips", pose2: "think", e: "fire", of: 0, c: 90, g: { style: 10, act: 5 }, s: 6, t: 0, f: 40, r: 3, ok: ["찍는 컷마다 작품!", "표지로 뽑혔어요!", "눈빛으로 말했어요!"], no: ["눈을 감아 버렸어요…", "구두가 너무 높아요."] },
    show: { cat: 3, n: "예능 출연", sc: "tv", pose: "cheer", pose2: "wave", e: "wow", of: "casual", c: 85, g: { act: 8, study: 3, conf: 4 }, s: 8, t: -4, f: 90, r: 4, ok: ["한마디에 빵 터졌어요!", "개인기가 통했어요!", "검색어에 올랐어요!"], no: ["아무 말도 못 했어요…", "퀴즈를 다 틀렸어요."] },
    abroad: { cat: 3, n: "해외 공연", sc: "world", pose: "wave", pose2: "cheer", e: "happy", of: 0, c: 160, g: { conf: 7, dance: 6, tech: 5, study: 3 }, s: 15, t: -12, f: 200, r: 6, ok: ["떼창이 들려요!", "현지 인사말로 환호를 받았어요!", "표가 매진됐어요!"], no: ["시차 때문에 어지러워요…", "짐이 다른 나라로 갔어요."] },
    rest: { cat: 4, n: "푹 쉬기", sc: "sleep", pose: "stand", e: "sleep", of: "pajama", c: 0, g: {}, s: -30, t: 26, rest: 1, ok: ["꿀잠 잤어요!", "몸이 가벼워졌어요!", "꿈에서 콘서트를 했어요!"], no: [] },
    play: { cat: 4, n: "친구랑 놀기", sc: "cafe", pose: "wave", e: "happy", of: "casual", c: -20, g: { conf: 3, kind: 1 }, s: -40, t: -3, rest: 1, ok: ["배꼽 빠지게 웃었어요!", "속마음을 털어놨어요!", "떡볶이가 최고예요!"], no: [] },
    care: { cat: 4, n: "목 관리", sc: "clinic", pose: "stand", e: "calm", of: "casual", c: -15, g: { base: 2 }, s: -10, t: 55, rest: 1, ok: ["목이 촉촉해졌어요!", "따뜻한 물을 마셨어요!", "소리가 맑아졌어요!"], no: [] },
    trip: { cat: 4, n: "바다 여행", sc: "sea", pose: "cheer", e: "happy", of: "casual", c: -80, g: { kind: 4, conf: 4, write: 3 }, s: -65, t: 30, rest: 1, ok: ["파도 소리가 시원해요!", "사진을 백 장 찍었어요!", "모래성을 쌓았어요!"], no: [] }
  };
  D.CATS = ["레슨", "연습", "활동", "방송", "휴식"];

  D.COMP = [
    { id: "aurora", n: "오로라 엔터", like: "노래 잘하는 사람", buff: "기본기 · 보컬 테크닉 +12%", k: ["base", "tech"] },
    { id: "wave", n: "웨이브온", like: "춤 잘 추는 사람", buff: "댄스 · 체력 +12%", k: ["dance", "body"] },
    { id: "moon", n: "문라이트 레이블", like: "직접 곡을 쓰는 사람", buff: "창작 · 공부 +12%", k: ["write", "study"] },
    { id: "pop", n: "팝콘 미디어", like: "끼 많고 재밌는 사람", buff: "액팅 · 자신감 +12%", k: ["act", "conf"] },
    { id: "rouge", n: "루즈 스튜디오", like: "분위기 있는 사람", buff: "스타일링 · 인성 +12%", k: ["style", "kind"] }
  ];
  // 무대 콘셉트: 어떤 능력치를 보는지
  D.CON = [
    { id: "ballad", n: "감성 발라드", d: "기본기 · 테크닉 · 액팅", w: { base: 4, tech: 4, act: 2 }, of: ["white", "coat"] },
    { id: "dance", n: "파워 댄스", d: "댄스 · 체력 · 기본기", w: { dance: 5, body: 2, base: 3 }, of: ["red", "practice"] },
    { id: "perf", n: "화려한 퍼포먼스", d: "액팅 · 스타일링 · 댄스", w: { act: 4, style: 3, dance: 3 }, of: ["star", "red"] },
    { id: "self", n: "자작곡", d: "창작 · 테크닉 · 자신감", w: { write: 5, tech: 3, conf: 2 }, of: ["casual", "denim"] },
    { id: "fresh", n: "청량한 무대", d: "기본기 · 인성 · 스타일링", w: { base: 4, kind: 3, style: 3 }, of: ["casual", "uniform", "white"] }
  ];
  D.SHOP = {
    snack: [["choco", "달콤한 초콜릿", 25, "스트레스 −20", { s: -20 }], ["tea", "따뜻한 배도라지차", 25, "목 상태 +35", { t: 35 }], ["lunch", "보양 도시락", 60, "스트레스 −30 · 목 +20", { s: -30, t: 20 }]],
    gear: [["mic", "연습 마이크", ["base", "tech"], "기본기 · 테크닉"], ["shoes", "댄스 운동화", ["dance", "body"], "댄스 · 체력"], ["mirror", "전신 거울", ["act", "style"], "액팅 · 스타일링"], ["key", "작곡 건반", ["write", "study"], "창작 · 공부"], ["frame", "응원 편지 액자", ["conf", "kind"], "자신감 · 인성"]]
  };
  D.HAIR = { girl: [["long", "긴 생머리"], ["pony", "포니테일"], ["bob", "단발"], ["twin", "양갈래"], ["wave", "웨이브"], ["bun", "당고 머리"], ["braid", "땋은 머리"]], boy: [["dandy", "댄디 컷"], ["part", "가르마"], ["comma", "쉼표 머리"], ["wolf", "울프 컷"], ["curl", "파마"], ["tied", "반묶음"]] };
  D.COLOR = [["black", "검정"], ["brown", "갈색"], ["honey", "꿀색"], ["blond", "금발"], ["ash", "애쉬"], ["silver", "은색"], ["red", "빨강"], ["pink", "핑크"], ["lilac", "라일락"], ["navy", "네이비"], ["mint", "민트"]];
  D.EYE = [["#6e4650", "갈색"], ["#2a2b3d", "검정"], ["#3b62b5", "파랑"], ["#2f6b66", "초록"], ["#7a5cb0", "보라"], ["#a8653a", "호박색"]];
  D.MAKE = [["none", "맨얼굴"], ["peach", "복숭아"], ["rose", "장미"], ["glitter", "반짝이"], ["smoky", "스모키"], ["freckle", "주근깨"]];
  D.SKIN = [["0", "밝은 피부"], ["1", "중간 피부"], ["2", "건강한 피부"]];
  D.CLOTHC = [["white", "흰색"], ["black", "검정"], ["gray", "회색"], ["beige", "베이지"], ["brown", "갈색"], ["red", "빨강"], ["pink", "분홍"], ["orange", "주황"], ["yellow", "노랑"], ["green", "초록"], ["teal", "청록"], ["mint", "민트"], ["sky", "하늘"], ["blue", "파랑"], ["navy", "남색"], ["purple", "보라"]];
  D.PAT = [["plain", "무늬 없음"], ["stripe", "줄무늬"], ["check", "체크"], ["dot", "물방울"], ["star", "별"], ["heart", "하트"]];
  // 옷: [이름표, 이름, 코인, 열리는 등급, 느낌]  느낌 = cute 귀여움 · pure 청순 · hip 힙 · chic 시크 · classic 단정 · glam 화려
  D.STYLE = { cute: "귀여움", pure: "청순", hip: "힙", chic: "시크", classic: "단정", glam: "화려" };
  D.SLOT = [["top", "상의"], ["bottom", "하의"], ["shoes", "신발"], ["head", "모자 · 머리띠"], ["eyes", "안경 · 얼굴"], ["neck", "목"], ["bag", "가방 · 손"], ["back", "날개"]];
  D.WEAR = {
    top: [["tee", "반팔 티", 0, 0, "hip pure"], ["shirt", "셔츠", 0, 0, "classic pure"], ["blazer", "교복 재킷", 0, 0, "classic"], ["hoodie", "후드티", 0, 0, "hip cute"], ["knit", "니트", 0, 0, "pure cute"], ["cardigan", "카디건", 50, 0, "pure classic"], ["track", "트랙 재킷", 60, 0, "hip"], ["sailor", "세일러 블라우스", 80, 0, "cute pure"], ["denim", "청재킷", 90, 0, "hip classic"], ["ruffle", "프릴 블라우스", 110, 1, "pure glam"], ["coat", "겨울 코트", 140, 1, "classic chic"], ["leather", "가죽 재킷", 180, 1, "chic hip"], ["stage", "무대 재킷", 240, 2, "glam"], ["sequin", "반짝이 재킷", 380, 3, "glam chic"]],
    bottom: [["slim", "일자바지", 0, 0, "classic chic"], ["jogger", "조거 팬츠", 0, 0, "hip"], ["pleat", "주름치마", 0, 0, "classic cute", 1], ["jeans", "청바지", 40, 0, "hip pure"], ["aline", "단추 치마", 40, 0, "cute", 1], ["shorts", "반바지", 40, 0, "cute hip"], ["wide", "와이드 팬츠", 70, 0, "chic hip"], ["long", "롱스커트", 80, 0, "pure classic", 1], ["cargo", "카고 바지", 100, 1, "hip chic"], ["tutu", "풍성한 치마", 200, 2, "glam cute", 1]],
    shoes: [["sneakers", "운동화", 0, 0, "hip cute"], ["loafers", "로퍼", 0, 0, "classic"], ["high", "하이탑", 50, 0, "hip"], ["boots", "발목 부츠", 90, 1, "chic"], ["stageboots", "무대 부츠", 200, 2, "glam"]],
    head: [["none", "없음", 0, 0, ""], ["pin", "별 머리핀", 20, 0, "cute"], ["ribbon", "큰 리본", 30, 0, "cute pure"], ["cap", "야구 모자", 40, 0, "hip"], ["beanie", "비니", 40, 0, "hip cute"], ["flower", "꽃핀", 50, 0, "pure"], ["phones", "헤드폰", 60, 0, "hip"], ["beret", "베레모", 70, 0, "classic chic"], ["cat", "고양이 귀", 90, 1, "cute chic"], ["bunny", "토끼 귀", 90, 1, "cute"], ["crown", "왕관", 0, 0, "glam", 0, 6], ["halo", "천사 고리", 0, 0, "pure glam", 0, 12]],
    eyes: [["none", "없음", 0, 0, ""], ["round", "동그란 안경", 30, 0, "classic cute"], ["square", "네모 안경", 30, 0, "classic chic"], ["mask", "마스크", 20, 0, "hip"], ["sticker", "별 스티커", 30, 0, "cute glam"], ["sun", "선글라스", 90, 1, "chic"], ["heart", "하트 안경", 0, 0, "cute glam", 0, 3]],
    neck: [["none", "없음", 0, 0, ""], ["tie", "넥타이", 0, 0, "classic"], ["towel", "수건", 10, 0, "hip"], ["choker", "초커", 30, 0, "chic"], ["scarf", "목도리", 40, 0, "pure cute"], ["bowtie", "나비넥타이", 40, 0, "classic cute"], ["necklace", "별 목걸이", 90, 1, "glam pure"]],
    bag: [["none", "없음", 0, 0, ""], ["cross", "크로스백", 40, 0, "classic cute"], ["backpack", "책가방", 40, 0, "cute hip"], ["balloon", "하트 풍선", 40, 0, "cute"], ["bear", "곰 인형", 60, 0, "cute"], ["bouquet", "꽃다발", 80, 0, "pure"], ["light", "별 응원봉", 100, 1, "glam hip"], ["guitar", "통기타", 160, 1, "hip classic"]],
    back: [["none", "없음", 0, 0, ""], ["wings", "천사 날개", 0, 0, "pure glam", 0, 9], ["butterfly", "나비 날개", 0, 0, "glam cute", 0, 15]]
  };
  D.TINT = { pink: "cute", mint: "cute", white: "pure", sky: "pure", beige: "classic", navy: "classic", brown: "classic", teal: "classic", black: "chic", gray: "chic", red: "glam", purple: "glam", yellow: "hip", orange: "hip", green: "hip", blue: "hip" };
  // 옷차림 묶음 (처음 옷 · 예전 기록 옮기기)
  D.SET = {
    uniform: function (g) { return { top: ["blazer", "teal", "plain"], bottom: [g ? "pleat" : "slim", "gray", g ? "check" : "plain"], shoes: ["loafers", "black"], neck: ["tie", "yellow"] }; },
    practice: function () { return { top: ["hoodie", "yellow", "plain"], bottom: ["jogger", "black", "plain"], shoes: ["sneakers", "white"] }; },
    casual: function (g) { return { top: ["knit", "sky", "plain"], bottom: [g ? "pleat" : "slim", g ? "white" : "beige", "plain"], shoes: ["sneakers", "red"] }; },
    tee: function () { return { top: ["tee", "white", "plain"], bottom: ["jogger", "navy", "plain"], shoes: ["sneakers", "white"] }; },
    denim: function () { return { top: ["denim", "blue", "plain"], bottom: ["slim", "black", "plain"], shoes: ["sneakers", "white"] }; },
    coat: function () { return { top: ["coat", "beige", "plain"], bottom: ["slim", "brown", "plain"], shoes: ["loafers", "brown"], neck: ["scarf", "red"] }; },
    white: function (g) { return { top: ["stage", "white", "plain"], bottom: [g ? "tutu" : "slim", "white", "plain"], shoes: ["stageboots", "white"] }; },
    red: function () { return { top: ["stage", "red", "plain"], bottom: ["slim", "black", "plain"], shoes: ["stageboots", "black"] }; },
    star: function (g) { return { top: ["sequin", "purple", "plain"], bottom: [g ? "tutu" : "slim", "purple", "plain"], shoes: ["stageboots", "white"] }; }
  };
  D.FIRST = [["casual", "포근한 니트"], ["practice", "노란 후드티"], ["uniform", "교복"], ["tee", "편한 티셔츠"]];
  // 이달의 코디 대결: [제목, 설명, 느낌 둘, 꼭 있으면 좋은 칸, 색]
  D.THEME = [["봄 소풍", "도시락 들고 꽃구경 가는 날", "cute pure", "bag", "pink"], ["공항 패션", "카메라가 기다리는 출국 날", "chic hip", "eyes", "black"], ["첫 방송 출근길", "팬들이 처음 보는 모습", "pure classic", "bag", "white"], ["록 페스티벌", "소리 지를 준비 됐나요?", "hip chic", "neck", "red"], ["도서관 데이트", "조용하지만 눈에 띄게", "classic pure", "eyes", "beige"], ["놀이공원", "하루 종일 뛰어놀 옷", "cute hip", "head", "yellow"], ["시상식 레드 카펫", "오늘 밤 가장 빛나는 사람", "glam chic", "neck", "red"], ["비 오는 날의 버스킹", "흐린 거리에 색을 더해요", "hip pure", "head", "sky"], ["겨울 첫눈", "눈송이가 어울리는 옷", "pure cute", "neck", "white"], ["거리 댄스 배틀", "춤추기 좋고 멋도 있게", "hip chic", "head", "orange"], ["학교 축제", "친구들이 깜짝 놀라게", "cute glam", "head", "purple"], ["가을 화보", "낙엽 색을 입어 보아요", "classic chic", "neck", "brown"], ["바닷가 뮤직비디오", "파도보다 시원하게", "pure hip", "eyes", "mint"], ["동화 속 주인공", "책에서 걸어 나온 것처럼", "glam cute", "back", "pink"], ["면접 보는 날", "단정함이 최고예요", "classic pure", "neck", "navy"], ["할로윈 파티", "아무도 못 알아보게", "glam chic", "eyes", "orange"], ["팬 미팅", "가까이서 봐도 예쁘게", "cute pure", "bag", "mint"], ["우주 콘셉트 앨범", "지구에 없는 스타일", "glam hip", "back", "purple"]];
  D.CONW = { ballad: "pure classic", dance: "hip chic", perf: "glam chic", self: "hip pure", fresh: "cute pure" };
  // 진짜 활동 보너스: 게임만 해도 끝까지 갈 수 있고, 학원에서 실제로 한 일이 있으면 더 빨리 큼 (원장님 2026-12-25)
  // [이름표, 이름, 부스터 달 수, 코인, 바로 받는 것, 설명]  점수는 보지 않고 참여만 봄
  D.REAL = [
    ["eval", "월말평가 참여", 12, 300, { base: 6, tech: 6, act: 6, style: 6, conf: 6 }, "점수와 상관없이 참여만 하면 받아요"],
    ["visit", "내방 오디션 지원", 6, 150, { conf: 8, f: 40 }, "지원할 때마다 받아요"],
    ["lesson", "레슨 받은 날", 3, 80, {}, "레슨 노트가 올라온 날마다 받아요"],
    ["log", "연습 일지 쓴 날", 2, 50, {}, "하루에 한 번 받아요"],
    ["room", "연습실에서 연습", 2, 50, {}, "하루에 한 번 받아요"]
  ];
  D.BOOST = 1.6;
  // 게임하는 법: [탭, [[제목, 설명], …]]
  D.HOW = [
    ["처음 하기", [["한 달에 일정 세 칸", "‘일정 짜기’에서 레슨, 연습, 활동, 휴식 중 세 칸을 골라요. 한 달이 지나면 능력치가 자라요."], ["무리하지 않기", "스트레스가 쌓이거나 목이 상하면 레슨을 망치기 쉬워요. ‘휴식’을 한 칸씩 섞어 주세요."], ["코인 모으기", "레슨과 옷은 코인으로 사요. 집안일 돕기나 버스킹을 하면 코인을 벌어요."]]],
    ["오디션", [["등급 올리기", "팬이 모이면 ‘오디션’에 도전해요. 한 달에 한 번 볼 수 있고, 68점부터 합격이에요. 데뷔한 뒤에는 ‘큰 무대’로 바뀌어요."], ["점수 높이는 법", "능력치가 가장 중요해요. 무대에 어울리는 옷, 좋은 컨디션, 무대 게임도 점수가 돼요."], ["무대 게임", "내려오는 박자가 줄에 닿을 때 눌러요. 자신 없으면 연습생에게 맡겨도 돼요."], ["월말평가", "3 · 6 · 9 · 12월마다 기본기, 보컬 테크닉, 액팅, 스타일링을 10점씩 봐요. 등수가 높으면 코인을 많이 받아요."]]],
    ["꾸미기", [["꾸미기방", "머리, 화장, 옷, 소품을 따로 골라요. 색과 무늬는 무료고, 사기 전에 입어 볼 수 있어요."], ["이달의 코디 대결", "한 달에 한 번, 주제에 맞게 입고 나가요. 1등을 모으면 왕관과 날개가 열려요."], ["포토카드", "꾸미기방의 ‘사진’에서 배경과 포즈를 골라 찍고 앨범에 모아요."]]],
    ["그다음", [["끝이 없어요", "데뷔하고 나면 방송, 콘서트, 월드 투어가 열리고 레전드 뒤에도 계속 올라가요. 떨어져도 다음 달에 또 도전하면 돼요."], ["새 노래", "신인 아이돌이 되면 석 달에 한 번 노래를 내고 순위에 도전해요."], ["후배 연습생", "등급이 오르면 후배를 받아 다섯 명까지 키워요."], ["진짜 활동 보너스", "월말평가, 내방 오디션, 연습 일지처럼 학원에서 진짜로 한 일이 있으면 연습생이 한동안 더 빨리 자라요. 안 해도 끝까지 키울 수 있어요."], ["저장", "지금 쓰는 기기에 저절로 저장돼요. 다른 기기에서는 이어지지 않아요."]]]
  ];
  D.FRAME = [["cream", "크림", "#fff8ec"], ["yellow", "노랑", "#f5c518"], ["green", "초록", "#1d4948"], ["pink", "분홍", "#f9bcd2"], ["night", "밤하늘", "#22305e"], ["mint", "민트", "#86c1ab"]];
  D.PCB = [["room", "내 방", 0], ["park", "공원", 0], ["vocal", "레슨실", 0], ["style", "분장실", 0], ["cafe", "분식집", 0], ["street", "밤거리", 0], ["sea", "바다", 1], ["stage", "무대", 1], ["tv", "방송국", 3], ["concert", "콘서트", 4], ["world", "공항", 6], ["party", "금빛 무대", 2]];
  D.PCP = [["stand", "바르게"], ["hips", "허리 손"], ["wave", "인사"], ["shy", "수줍게"], ["cheer", "만세"], ["fight", "파이팅"], ["think", "생각"], ["d1", "춤 1"], ["d3", "춤 2"], ["sing2", "노래"]];
  D.PCE = [["smile", "미소"], ["happy", "활짝"], ["fire", "자신감"], ["wow", "깜짝"], ["calm", "차분"], ["sad", "아련"]];
  D.TALENT = [["voice", "맑은 목소리", "기본기 · 테크닉이 빨리 늘어요", ["base", "tech"]], ["rhythm", "타고난 리듬감", "댄스 · 체력이 빨리 늘어요", ["dance", "body"]], ["aura", "눈에 띄는 분위기", "액팅 · 스타일링이 빨리 늘어요", ["act", "style"]], ["heart", "풍부한 감수성", "창작 · 인성이 빨리 늘어요", ["write", "kind"]]];
  D.NAMES = { girl: ["별이", "소리", "하나", "보라", "새봄"], boy: ["우주", "마루", "한빛", "바다", "겨울"] };
  D.RIVALS = ["모카", "제로", "콩이", "루나", "치즈", "번개", "구름"];

  /* 사건: w = 언제 (S 전체, T 연습생), sc 배경, who 말하는 사람, tx 글, ch 고르기 [글, 결과 글, 바뀌는 값]
     값: 능력치 이름 · s 스트레스 · t 목 · c 코인 · f 팬(등급에 맞춰 커짐) · b 믿음 */
  D.EV = [
    { id: "sore", w: function (S, T) { return T.throat < 42; }, sc: "room", e: "sad", who: "me", tx: "선생님… 아침부터 목이 까끌까끌해요. 그래도 오늘 연습 가야겠죠?", ch: [["오늘은 말도 아껴요. 쉬자!", "하루 푹 쉬었더니 목소리가 돌아왔어요.", { t: 35, s: -10, b: 4 }], ["따뜻한 물 마시고 살살 해 보자", "조심조심 불렀어요. 작게 부르는 법을 배웠어요.", { t: 6, base: 5, s: 4 }], ["무대는 기다려 주지 않아!", "참고 불렀어요. 목이 더 쉬어 버렸어요…", { t: -18, conf: 4, s: 10, b: -5 }]] },
    { id: "slump", w: function (S, T) { return T.stress > 62; }, sc: "practice", e: "sad", who: "me", tx: "요즘 아무리 해도 안 느는 것 같아요. 저… 재능이 없는 걸까요?", ch: [["첫날 녹음을 같이 들어 보자", "지난 녹음을 듣고 깜짝 놀랐어요. 이렇게 늘었다니!", { s: -22, conf: 8, b: 8 }], ["맛있는 거 먹으러 가자", "떡볶이를 먹으며 실컷 웃었어요.", { s: -30, c: -20, b: 5 }], ["그럴수록 더 연습해야지", "이를 악물고 연습했어요. 마음은 조금 무거워요.", { base: 7, s: 12, b: -4 }]] },
    { id: "rival", w: function (S, T) { return T.rank < 3; }, sc: "dance", e: "fire", who: "모카", tx: "너 요즘 잘한다며? 다음 평가에서 나랑 한판 붙자!", ch: [["좋아, 정정당당하게!", "서로 자극을 받아 밤까지 연습했어요.", { dance: 7, conf: 5, s: 6 }], ["같이 연습하는 건 어때?", "라이벌이 좋은 친구가 됐어요.", { kind: 7, tech: 5, s: -4 }], ["난 내 속도로 갈래", "흔들리지 않고 하던 연습을 계속했어요.", { base: 6, s: -3 }]] },
    { id: "cat", w: function () { return true; }, sc: "park", e: "wow", who: "me", tx: "연습 가는 길에 길 잃은 아기 고양이를 만났어요! 레슨 시간이 다 됐는데 어떡하죠?", ch: [["주인을 찾아 주고 가자", "전단지를 보고 주인을 찾았어요. 주인이 빵집 사장님이었네요!", { kind: 10, c: 25, s: -6 }], ["경비 아저씨께 부탁하고 뛰자", "지각하지 않고 고양이도 무사해요.", { body: 5, kind: 3 }], ["고양이 노래를 만들어 볼까?", "“야옹” 소리로 후렴을 만들었어요. 은근히 중독돼요.", { write: 9, s: -8 }]] },
    { id: "viral", w: function (S, T) { return T.fan > 40; }, sc: "cover", e: "wow", who: "me", tx: "어제 올린 영상 조회수가 갑자기 올라가요! 댓글이 막 달려요!", ch: [["감사 인사 영상을 찍자", "진심이 담긴 인사에 팬이 더 늘었어요.", { f: 60, kind: 5 }], ["비슷한 영상을 하나 더!", "두 번째 영상도 반응이 좋아요.", { f: 80, s: 8, act: 5 }], ["들뜨지 말고 연습하자", "차분하게 기본기를 다졌어요.", { base: 8, s: -4 }]] },
    { id: "mean", w: function (S, T) { return T.fan > 120; }, sc: "room", e: "sad", who: "me", tx: "댓글을 읽다가 나쁜 말을 봤어요… 자꾸 생각나요.", ch: [["댓글 창은 닫고, 산책 가자", "걷다 보니 마음이 가벼워졌어요.", { s: -18, b: 7, body: 3 }], ["응원 댓글만 모아서 읽어 보자", "따뜻한 말이 훨씬 많았어요.", { conf: 8, s: -12 }], ["그 마음을 가사로 써 볼까?", "아픈 마음이 멋진 가사가 됐어요.", { write: 11, s: -5 }]] },
    { id: "exam", w: function (S, T) { return S.month === 4 || S.month === 7 || S.month === 10; }, sc: "school", e: "tired", who: "me", tx: "이번 주가 시험이에요! 연습도 해야 하는데 공부할 시간이 없어요.", ch: [["이번 주는 시험에 집중!", "생각보다 시험을 잘 봤어요.", { study: 14, s: 5 }], ["이동 시간에 단어를 외우자", "버스에서 외운 단어가 시험에 나왔어요!", { study: 7, base: 3 }], ["영어는 팝송으로 끝내자", "가사를 외웠더니 발음까지 좋아졌어요.", { study: 5, tech: 6, s: -3 }]] },
    { id: "gift", w: function (S, T) { return T.bond > 45; }, sc: "room", e: "happy", who: "me", tx: "선생님! 이거… 용돈 모아서 산 거예요. 늘 고마워요.", ch: [["꼭 안아 주며 “내가 더 고마워”", "코끝이 찡했어요.", { b: 10, s: -15, conf: 5 }], ["다음엔 너를 위해 쓰렴", "쑥스럽게 웃으며 고개를 끄덕였어요.", { b: 6, kind: 5, c: 20 }]] },
    { id: "late", w: function (S, T) { return T.stress > 45; }, sc: "vocal", e: "tired", who: "me", tx: "늦어서 죄송해요! 알람을 다섯 개나 맞췄는데 못 들었어요…", ch: [["괜찮아, 요즘 힘들었지?", "눈물이 핑 돌았대요. 한결 편해졌어요.", { s: -14, b: 7 }], ["시간 약속은 실력이야", "다음 날부터 10분 일찍 왔어요.", { kind: 8, s: 5, b: -2 }], ["벌칙은 계단 오르며 노래하기!", "숨이 차도 흔들리지 않는 법을 배웠어요.", { body: 7, base: 4, s: 3 }]] },
    { id: "street", w: function (S, T) { return T.rank < 4; }, sc: "street", e: "wow", who: "낯선 사람", tx: "혹시 가수 해 볼 생각 없어요? 지금 바로 계약하면 특별히 싸게 해 줄게요.", ch: [["회사 이름과 연락처부터 확인!", "찾아보니 없는 회사였어요. 큰일 날 뻔했네요!", { study: 9, conf: 4 }], ["선생님과 부모님께 여쭤볼게요", "그 말에 슬그머니 사라졌어요. 잘했어요!", { kind: 5, study: 6, b: 6 }], ["우와, 정말요?!", "다행히 선생님이 달려와 말렸어요. 다음엔 꼭 확인하기!", { s: 14, study: 4, b: 3 }]] },
    { id: "rain", w: function (S) { return S.month >= 6 && S.month <= 8; }, sc: "street", e: "wow", who: "me", tx: "버스킹 하려는데 비가 와요! 장비를 다 펴 놨는데…", ch: [["지붕 밑에서 마이크 없이!", "빗소리에 맞춰 부른 노래에 큰 박수를 받았어요.", { base: 8, conf: 8, f: 30 }], ["오늘은 철수하고 영상 편집", "지난 영상을 멋지게 손봤어요.", { style: 6, f: 20 }]] },
    { id: "snow", w: function (S) { return S.month === 12 || S.month <= 2; }, sc: "park", e: "happy", who: "me", tx: "눈이 와요! 선생님, 우리 눈사람 만들어요!", ch: [["좋아! 목도리부터 하고", "학원 앞에 눈사람 트레이너가 생겼어요.", { s: -20, b: 6 }], ["눈 오는 날의 노래를 써 보자", "포근한 겨울 노래가 나왔어요.", { write: 10, s: -6 }]] },
    { id: "blossom", w: function (S) { return S.month === 4 || S.month === 5; }, sc: "park", e: "happy", who: "me", tx: "꽃이 정말 예뻐요. 여기서 사진 찍으면 잘 나오겠죠?", ch: [["프로필 사진을 찍어 보자", "자연스러운 표정이 나왔어요!", { style: 9, act: 4 }], ["꽃 보며 천천히 걷자", "바쁜 하루에 쉼표를 찍었어요.", { s: -18, b: 5 }]] },
    { id: "contest", w: function (S) { return S.month === 10; }, sc: "stage", e: "fire", who: "me", tx: "학교 축제에서 무대에 설 사람을 뽑는대요! 나가도 돼요?", ch: [["당연하지, 메인 무대다!", "전교생이 휴대폰 불빛을 흔들었어요.", { conf: 11, f: 60, s: 8, t: -8 }], ["친구들과 팀으로 나가자", "연습 내내 웃음이 끊이지 않았어요.", { kind: 8, dance: 7, s: -5 }], ["무대 뒤에서 도와 보자", "조명과 소리가 어떻게 만들어지는지 배웠어요.", { study: 6, style: 6 }]] },
    { id: "solo", w: function (S, T) { return T.st.write > 70; }, sc: "write", e: "happy", who: "me", tx: "저… 처음으로 한 곡을 끝까지 만들었어요. 들어 주실래요?", ch: [["후렴이 정말 좋다!", "자신 있게 다음 곡을 쓰기 시작했어요.", { write: 9, conf: 8 }], ["가사를 더 다듬어 보자", "한 줄 한 줄 고치며 많이 배웠어요.", { write: 13, s: 4 }], ["영상으로 올려 보자", "자작곡이라는 말에 다들 놀랐어요.", { f: 70, write: 5 }]] },
    { id: "shoes", w: function (S, T) { return T.st.dance > 60; }, sc: "dance", e: "wow", who: "me", tx: "연습하다가 운동화 밑창이 떨어졌어요!", ch: [["새 운동화를 사러 가자", "새 신발로 신나게 뛰었어요.", { c: -40, dance: 10, s: -6 }], ["테이프로 붙여 보자", "웃긴 모습에 다 같이 웃었어요.", { dance: 4, kind: 3, s: -8 }]] },
    { id: "lost", w: function (S, T) { return T.rank >= 1; }, sc: "stage", e: "wow", who: "me", tx: "무대 중에 음악이 뚝 끊겼어요! 관객이 다 쳐다봐요!", ch: [["박수로 박자를 만들자!", "관객과 함께 무반주 무대를 완성했어요.", { conf: 10, base: 6, f: 50 }], ["춤으로 이어 가자", "즉흥 댄스가 화제가 됐어요.", { dance: 9, f: 40 }], ["웃으며 말을 걸자", "재치 있는 한마디에 분위기가 살아났어요.", { act: 9, f: 35 }]] },
    { id: "junior", w: function (S, T) { return T.rank >= 2; }, sc: "vocal", e: "smile", who: "콩이", tx: "선배님! 저 처음 왔는데… 호흡이 너무 어려워요. 비법 좀 알려 주세요!", ch: [["배에 손을 얹고 따라 해 봐", "가르치다 보니 내 기본기도 단단해졌어요.", { base: 9, kind: 8 }], ["첫 무대 때 이야기를 들려줄게", "후배의 눈이 반짝였어요.", { kind: 9, conf: 5, s: -4 }]] },
    { id: "schedule", w: function (S, T) { return T.rank >= 3; }, sc: "tv", e: "tired", who: "매니저", tx: "방송, 화보, 행사까지 같은 날 다 들어왔어요. 어떻게 할까요?", ch: [["다 해내자!", "하루가 48시간 같았어요.", { f: 120, c: 90, s: 24, t: -14 }], ["하나만 제대로 하자", "좋은 무대로 이름을 남겼어요.", { f: 70, act: 7, s: 5 }], ["이번엔 쉬어 가자", "충전도 스케줄이에요.", { s: -26, t: 22, b: 5 }]] },
    { id: "letter", w: function (S, T) { return T.rank >= 3; }, sc: "fan", e: "happy", who: "팬", tx: "“힘들 때 노래를 듣고 용기를 냈어요. 저도 꿈이 생겼어요.”", ch: [["답장을 쓰자", "밤새 쓴 답장이 오래오래 기억될 거예요.", { kind: 10, f: 80, b: 4 }], ["무대에서 이야기를 소개하자", "객석이 눈물과 박수로 가득 찼어요.", { act: 8, f: 100 }], ["그 마음을 노래로 만들자", "팬에게 바치는 노래가 나왔어요.", { write: 14, f: 60 }]] },
    { id: "wear", w: function (S, T) { return T.rank >= 3; }, sc: "style", e: "wow", who: "스타일리스트", tx: "큰일이에요! 무대 의상이 아직 도착을 안 했어요. 30분 뒤가 무대인데!", ch: [["연습복을 멋지게 꾸미자", "그 의상이 오히려 유행이 됐어요!", { style: 13, f: 90 }], ["동료 옷을 빌리자", "소매가 길었지만 무사히 마쳤어요.", { kind: 6, conf: 6 }]] },
    { id: "airport", w: function (S, T) { return T.rank >= 5; }, sc: "world", e: "happy", who: "me", tx: "공항에 외국 팬이 이렇게 많이 왔어요! 뭐라고 인사하죠?", ch: [["그 나라 말로 인사하자", "서툰 발음에 더 큰 환호가 터졌어요.", { study: 9, f: 160 }], ["손 하트를 크게!", "그 사진이 신문에 실렸어요.", { act: 8, f: 150 }], ["즉석에서 한 소절 불러 주자", "공항이 공연장이 됐어요.", { tech: 9, f: 170, t: -6 }]] },
    { id: "award", w: function (S, T) { return T.rank >= 5; }, sc: "stage", e: "happy", who: "사회자", tx: "수상 소감, 한마디 부탁드립니다!", ch: [["함께해 준 사람들 이름을 부른다", "모두가 화면 앞에서 울었대요.", { kind: 11, b: 10 }], ["꿈꾸는 친구들에게 응원을", "그 말이 오래도록 퍼졌어요.", { conf: 9, f: 200 }], ["말 대신 노래로 답한다", "전설의 소감으로 남았어요.", { tech: 11, f: 180 }]] },
    { id: "home", w: function (S, T) { return T.rank >= 4; }, sc: "vocal", e: "smile", who: "me", tx: "바쁜데 갑자기 처음 연습하던 레슨실이 생각났어요. 그래서 왔어요!", ch: [["다시 기본 발성부터 해 볼까?", "처음 마음으로 돌아가니 소리가 달라졌어요.", { base: 13, tech: 6, s: -8 }], ["그때 그 노래, 다시 불러 봐", "그때보다 훨씬 깊은 노래가 됐어요.", { tech: 11, b: 7 }]] },
    { id: "night", w: function () { return true; }, sc: "practice", e: "fire", who: "me", tx: "한 번만 더 하고 갈게요! 지금 막 감이 왔단 말이에요.", ch: [["딱 한 번만이다!", "그 한 번에 완벽하게 성공했어요!", { tech: 8, conf: 4, s: 4 }], ["내일의 나에게 맡기자", "푹 자고 일어나니 정말로 됐어요.", { s: -14, t: 10, b: 4 }]] },
    { id: "food", w: function () { return true; }, sc: "help", e: "happy", who: "me", tx: "오늘은 제가 저녁 할게요! 요리 영상 보고 배웠어요.", ch: [["같이 만들자", "조금 탔지만 세상에서 제일 맛있었어요.", { b: 8, s: -14, kind: 4 }], ["요리 방송처럼 찍어 보자", "뜻밖의 예능감이 터졌어요.", { act: 7, f: 30 }], ["냄비는 내가 볼게…", "부엌이 무사했어요.", { s: -6, body: 3 }]] },
    { id: "duet", w: function (S, T) { return T.st.tech > 60; }, sc: "record", e: "sing", who: "제로", tx: "목소리가 잘 어울릴 것 같은데, 나랑 듀엣 한번 해 볼래?", ch: [["화음은 내가 맡을게", "서로의 소리를 듣는 법을 배웠어요.", { base: 7, tech: 7 }], ["가사는 같이 쓰자", "두 사람의 이야기가 한 곡이 됐어요.", { write: 10, kind: 4 }], ["무대에서 겨뤄 보자!", "팽팽한 대결에 관객이 열광했어요.", { conf: 8, f: 60, s: 5 }]] },
    { id: "dream", w: function (S, T) { return T.months > 5; }, sc: "write", e: "calm", who: "me", tx: "선생님은 제가 어떤 가수가 됐으면 좋겠어요?", ch: [["오래 노래하는 가수", "“그럼 목부터 아껴야겠네요!”", { base: 6, t: 15, b: 6 }], ["누군가에게 힘이 되는 가수", "한참을 말없이 웃었어요.", { kind: 8, b: 8 }], ["네가 되고 싶은 가수!", "수첩에 꿈을 크게 적었어요.", { conf: 10, b: 6 }]] }
  ];
  D.HOLI = [["바다로 떠나자", "sea", "파도 소리에 피로가 싹 풀렸어요.", { s: -50, t: 20, b: 6, c: -40 }], ["합숙 캠프에 간다", "dance", "새벽부터 밤까지! 실력이 부쩍 늘었어요.", { base: 14, dance: 14, body: 8, s: 20 }], ["곡 쓰기 여행", "write", "낯선 동네에서 노래 세 곡을 데려왔어요.", { write: 22, act: 5, s: -10, c: -30 }], ["집에서 뒹굴뒹굴", "sleep", "아무것도 안 하는 것도 재능이에요.", { s: -40, t: 40 }]];
  D.SONG = { a: ["푸른", "달콤한", "한여름의", "마지막", "반짝이는", "비밀의", "새벽", "일곱 번째", "거꾸로", "은하", "하얀", "두근두근", "투명한", "꿈꾸는", "바람의"], b: ["우산", "편지", "주파수", "정류장", "나침반", "신호등", "회전목마", "비행기", "일기장", "소행성", "불꽃", "레모네이드", "발자국", "계단", "파도"] };
  D.PRAISE = ["표정이 정말 좋아졌어요.", "소리에 힘이 생겼어요.", "무대를 즐기는 게 보여요.", "지난번보다 훨씬 단단해졌어요."];
  // 기록장 (끝없이 단계가 오름)
  D.REC = [["months", "함께한 달", "개월", [1, 6, 12, 24, 48, 96]], ["lesson", "받은 레슨", "번", [5, 20, 60, 150, 300, 600]], ["stage", "선 무대", "번", [1, 5, 15, 40, 80, 160]], ["perfect", "완벽! 판정", "개", [10, 50, 150, 400, 1000, 2500]], ["fans", "팬", "명", [50, 500, 5000, 50000, 500000, 5000000]], ["clothes", "모은 옷", "벌", [16, 22, 30, 40, 50, 60]], ["coord", "코디 대결 1등", "번", [1, 3, 6, 9, 12, 15]], ["real", "진짜 활동", "번", [1, 5, 12, 30, 60, 120]], ["photo", "찍은 포토카드", "장", [1, 5, 12, 24, 50, 100]], ["songs", "발표한 노래", "곡", [1, 5, 12, 25, 50, 100]], ["win", "1위 트로피", "개", [1, 3, 8, 20, 40, 80]], ["talk", "나눈 대화", "번", [3, 12, 36, 80, 160, 320]], ["cast", "키운 연습생", "명", [1, 2, 3, 4, 5, 5]], ["day", "놀러 온 날", "일", [1, 3, 7, 14, 30, 100]]];
  window.TraineeData = D;
})();
