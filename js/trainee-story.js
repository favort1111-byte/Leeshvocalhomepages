// 아이돌 연습생 키우기 — 이야기 (원장님 2026-12-25 "재미가 없으면 말짱 도루묵 · 장기 게임이니까 치밀하게").
// 하루 = 장면 여러 개. 장면마다 저장돼서 중간에 나가도 이어짐. 고른 것은 S.story.f(일) · r(사이) · t(성격)에 남고 나중 장면이 읽음.
// 설계도: 이야기 12장 · 등장인물 표는 드라이브가 아니라 Claude 문서 "1년 설계도"
(function (root) {
  "use strict";
  var W = function (top, bottom, shoes, more) { var o = { top: top, bottom: bottom, shoes: shoes }, k; for (k in more || {}) o[k] = more[k]; return o; };
  var CAST = {
    moka: { n: "모카", girl: true, hair: "bob", color: "red", eye: "#a8653a", wear: W(["leather", "black", "plain"], ["shorts", "red", "plain"], ["high", "white"], { neck: ["choker", "black"] }) },
    kong: { n: "콩이", girl: true, hair: "bun", color: "honey", eye: "#6e4650", s: .86, wear: W(["hoodie", "green", "plain"], ["jogger", "beige", "plain"], ["sneakers", "yellow"], { bag: ["backpack", "orange"] }) },
    zero: { n: "제로", girl: false, hair: "wolf", color: "ash", eye: "#3b62b5", s: 1.03, wear: W(["hoodie", "black", "plain"], ["wide", "gray", "plain"], ["high", "black"], { head: ["phones", "white"] }) },
    haru: { n: "하루", girl: true, hair: "braid", color: "navy", eye: "#2a2b3d", s: .98, wear: W(["blazer", "teal", "plain"], ["pleat", "gray", "check"], ["loafers", "black"], { eyes: ["round", "brown"], neck: ["tie", "yellow"] }) },
    boss: { n: "원장님", girl: true, hair: "wave", color: "brown", eye: "#6e4650", s: 1.07, wear: W(["cardigan", "teal", "plain"], ["slim", "black", "plain"], ["loafers", "brown"], { neck: ["necklace", "yellow"] }) },
    dan: { n: "단이", girl: true, hair: "pony", color: "black", eye: "#3a2a2a", s: .78, wear: W(["sweat", "yellow", "plain"], ["jogger", "navy", "plain"], ["sneakers", "white"], {}) },
    rio: { n: "리오", girl: false, hair: "curl", color: "honey", eye: "#3b7a62", s: 1, wear: W(["tee", "white", "stripe"], ["wide", "beige", "plain"], ["sneakers", "blue"], { bag: ["guitar", "brown"] }) },
    nagi: { n: "나기", girl: true, hair: "bob", color: "black", eye: "#3b5a7a", s: .82, wear: W(["coat", "yellow", "plain"], ["shorts", "navy", "plain"], ["boots", "yellow"], { head: ["cap", "yellow"] }) },
    seori: { n: "서리", girl: true, hair: "long", color: "silver", eye: "#6b7fa8", s: 1.01, wear: W(["knit", "white", "plain"], ["long", "gray", "plain"], ["loafers", "white"], { neck: ["scarf", "blue"] }) }
  };
  var TR = { bold: "당당함", steady: "꾸준함", warm: "다정함" };

  function make(a) {
    var f, N; // f = 이때까지 고른 것
    function J(w, x, y) { return a.josa(w, x, y); }
    var DAY = [
      { t: "문 앞에 선 아이", next: "아무도 없는 연습실", s: [
        async function () { // 1-1 문 앞
          await a.black("저녁 여덟 시.\n비가 온다.");
          a.scene("door", { expr: "sad", pose: "shy" }, [], { rain: 1 });
          await a.say("", "연습실 불을 끄려는데, 문 앞에 누가 서 있다.");
          await a.say("", "운동화가 다 젖었다. 손에는 구겨진 종이 한 장. ‘불합격’이라고 적혀 있다.");
          var k = await a.pick("", "첫마디를 뭐라고 할까?", [
            ["“들어와. 비 다 맞겠다.”", "in", { t: "warm" }],
            ["“노래하러 왔니?”", "sing", { t: "bold" }],
            ["아무 말 없이 문을 열어 둔다", "open", { t: "steady" }]]);
          f.hello = k;
          if (k === "in") { await a.say("me", "…저 돈 없는데요."); await a.say("", "따뜻한 물은 공짜라고 하자, 아이가 처음으로 고개를 들었다."); }
          else if (k === "sing") { a.look("calm", "stand"); await a.say("me", "네. …아니요. 이제 안 하려고요."); await a.say("", "그런데 발은 돌아서지 않았다."); }
          else await a.say("", "한참 뒤, 젖은 발자국이 하나씩 안으로 들어왔다.");
        },
        async function () { // 1-2 아홉 번째
          a.scene("vocal", { expr: "sad", pose: "shy" });
          await a.say("me", "저 " + J(N, "이에요", "예요") + ". 오늘 떨어졌어요. 아홉 번째요.");
          await a.say("me", "심사위원이 그랬어요. ‘잘하는데… 기억에 안 남아요.’");
          var k = await a.pick("me", "선생님. 기억에 안 남는 목소리면, 그만해야 되는 거죠?", [
            ["“기억하게 만들면 되지.”", "bold", { t: "bold" }],
            ["“아홉 번이나 간 게 더 대단한데?”", "warm", { t: "warm" }],
            ["“한 소절만 불러 봐. 듣고 말해 줄게.”", "steady", { t: "steady" }]]);
          a.look("wow", "stand");
          await a.say("me", { bold: "…그런 말 해 준 사람, 처음이에요.", warm: "대단하다고요? 다들 이제 그만하라고 했는데.", steady: "지금요? 여기서요? …웃으시면 안 돼요." }[k]);
          await a.say("", J(N, "이는", "는") + " 눈을 감았다. 창밖에는 빗소리뿐이다.");
          a.look("sing", "sing2", { mic: 1 });
          var v = await a.game("비 오는 밤, 첫 노래. 박자를 놓치지 않게 도와주세요.", 0, 9); f.first = v;
          if (v >= .6) { a.look("calm", "stand"); await a.say("", "마지막 음이 빗소리보다 오래 남았다."); a.fx({ base: 5, conf: 4 }); }
          else { a.look("tired", "shy"); await a.say("", "목소리가 떨렸다. 두 번이나 갈라졌다. 그래도 끝까지 불렀다."); a.fx({ base: 3, conf: 2, b: 4 }); }
        },
        async function () { // 1-3 사흘
          a.scene("vocal", { expr: "wow", pose: "stand" }, ["boss"]);
          await a.say("boss", "방금 그 목소리, 누구예요?");
          await a.say("", "문이 열려 있었다. 원장님이 우산도 안 접고 서 있다.");
          await a.say("boss", "모레 저녁에 작은 무대가 있어요. 자리가 딱 하나 비었는데… 어때요?");
          a.look("fire", "fight");
          await a.say("me", "모레요?! 저 오늘 떨어진 애인데요?");
          await a.say("boss", "그러니까요. 오늘 떨어진 사람만 부를 수 있는 노래가 있거든요.");
          a.scene("vocal", { expr: "calm", pose: "shy" });
          var k = await a.pick("me", "선생님. 저 할게요. 대신 하나만 약속해 주세요. …뭐든지요.", [
            ["“망쳐도 끝까지 옆에 있을게.”", "stay", { t: "warm" }],
            ["“박수받게 해 줄게. 꼭.”", "clap", { t: "bold" }],
            ["“힘들면 멈춰도 돼. 내가 말해 줄게.”", "stop", { t: "steady" }]], { mem: "약속" });
          f.promise = k; a.look("happy", "fight"); await a.say("me", "약속한 거예요. 저 그런 거 안 잊어버려요.");
        },
        async function () { // 1-4 모카
          a.scene("dance", { expr: "calm", pose: "stand" }, ["moka"]);
          await a.say("", "복도 끝 연습실. 누가 거울 앞에서 우산을 털고 있다.");
          await a.say("moka", "어? 너 오늘 그 오디션 떨어진 애 아니야?");
          a.look("sad", "shy"); await a.say("", J(N, "이의", "의") + " 어깨가 굳었다. 저 아이는 오늘 붙은 아이다.");
          var k = await a.pick("", J(N, "이가", "가") + " 선생님을 본다. 뭐라고 받아칠까?", [
            ["“떨어진 애 말고, 이름이 있어.”", "name", { t: "bold", r: { moka: 1 } }],
            ["“합격 축하해. 진짜 잘하더라.”", "nice", { t: "warm", r: { moka: 2 } }],
            ["아무 말도 하지 않는다", "mute", { r: { moka: -1 } }]], { sec: 9, mute: 2 });
          f.meet = k;
          if (k === "name") { a.look("fire", "stand"); await a.say("moka", "…그래? 그럼 모레 그 이름, 한번 들어 보자."); }
          else if (k === "nice") { await a.say("moka", "뭐야. …그런 말 하는 애는 처음 보네."); a.look("sad", "stand"); await a.say("me", "(작게) 선생님… 저도 붙고 싶었는데."); }
          else await a.say("moka", "대답도 안 하네. 재미없어.");
          await a.say("moka", "나도 그 무대 나가. 내 바로 다음 순서만 아니면 좋겠다, 너.");
          a.scene("dance", { expr: "calm", pose: "stand" });
          await a.say("", "모카가 나간 자리에 뭔가 떨어져 있다. 귀 한쪽이 닳은 토끼 열쇠고리.");
          k = await a.pick("", "어떻게 할까?", [
            ["뛰어가서 바로 돌려준다", "now", { r: { moka: 1 } }],
            ["주머니에 잘 챙겨 둔다", "keep", {}],
            ["못 본 척한다", "no", {}]]);
          f.key = k;
          if (k === "now") await a.say("", "모카는 낚아채듯 받아 들었다. “…봤어? 아무한테도 말하지 마.”");
          else if (k === "keep") await a.say("", "꽤 오래 들고 다닌 물건이다. 언젠가 돌려줄 날이 오겠지.");
          else await a.say("", "토끼는 불 꺼진 바닥에 혼자 남았다.");
        },
        async function () { // 1-5 밤
          a.scene("room", { expr: "calm", pose: "stand" }, [], { night: 1 });
          var i = await a.phone("하루", [["l", "야"], ["l", "야야야"], ["l", "오디션 어떻게 됐어???"], ["l", "나 지금 밥도 못 먹음"]], ["떨어졌어… ㅎㅎ", "나중에 말해 줄게"], N + " · 뭐라고 답할까?");
          f.haru1 = i ? "hide" : "true"; a.rel("haru", i ? -1 : 1);
          if (i) await a.phone("하루", [["l", "?"], ["l", "뭐야 무섭게"], ["l", "알았어… 잘 자"]], null);
          else await a.phone("하루", [["l", "헐"], ["l", "그 심사위원 귀에 뭐 들어간 거 아님?"], ["l", "내가 볼 땐 니가 1등이야"], ["l", "내일 매점 내가 쏨"]], null);
          a.look("calm", "shy"); await a.say("", "불을 끄려는데, 휴대폰이 한 번 더 울렸다.");
          await a.phone("모르는 번호", [["l", "내일 연습실 오지 마."]], null, null, 1);
          a.look("wow", "stand"); await a.say("me", "선생님… 이거, 누구예요?");
        }] },
      { t: "아무도 없는 연습실", next: "불이 꺼진 무대", s: [
        async function () { // 2-1 문자
          a.scene("room", { expr: "tired", pose: "stand" });
          await a.say("me", "한숨도 못 잤어요. 모카일까요? 아니면… 저를 싫어하는 사람?");
          var k = await a.pick("", "무대는 내일이다. 연습실은 오늘 아침 열 시다.", [
            ["그래도 간다. 숨을 이유가 없어", "go", { t: "bold" }],
            ["“누구세요?” 하고 답장부터 보낸다", "ask", { t: "steady" }],
            ["오늘은 다른 방에서 조용히 연습한다", "away", {}]]);
          f.msg = k;
          if (k === "ask") {
            await a.phone("모르는 번호", [["r", "누구세요?"], ["l", "…"], ["l", "죄송해요"], ["l", "저 콩이예요"], ["l", "제가 어제 큰일을 냈어요"]], null);
          }
          if (k === "away") {
            a.scene("write", { expr: "calm", pose: "stand" }); await a.say("", "작은 방은 조용했다. 목은 편했지만, 소리가 벽에 부딪혀 답답했다."); a.fx({ base: 3, t: 6 });
            await a.say("", "복도에서 누가 뛰어가는 소리가 났다. 훌쩍이는 소리 같기도 했다."); f.kong = "unknown"; return;
          }
          a.scene("practice", { expr: "wow", pose: "stand" }, ["kong"]);
          if (k === "go") { await a.say("", "바닥이 흥건하다. 스피커 뒤에서 뭔가 부스럭거린다."); await a.say("kong", "으악! 오, 오지 말라고 했잖아요!"); a.look("calm", "stand"); }
          await a.say("kong", "제가… 어제 스피커에 물을 쏟았어요. 만지면 위험할까 봐… 오지 말라고 한 거예요.");
          await a.say("kong", "저 들어온 지 이틀 됐는데… 쫓겨나면 어떡해요?");
          k = await a.pick("", "콩이 눈에 눈물이 그렁그렁하다.", [
            ["“같이 말하러 가자. 내가 옆에 있을게.”", "together", { t: "warm", r: { kong: 2, boss: 1 } }],
            ["“전원부터 끄고, 우리끼리 말려 보자. 비밀로 해 줄게.”", "secret", { r: { kong: 2 } }],
            ["“네가 한 일은 네가 말해야지.”", "alone", { t: "steady", r: { kong: -1 } }]], { mem: "콩이" });
          f.kong = k;
          if (k === "together") { a.scene("vocal", { expr: "smile", pose: "stand" }, ["kong", "boss"]); await a.say("boss", "안 다쳤으면 됐어요. 스피커는 내가 알아볼게요. …그 말 하는 데 얼마나 무서웠어요?"); await a.say("kong", "(엉엉) 선배님… 저 평생 갚을게요!"); a.fx({ kind: 6 }); }
          else if (k === "secret") { await a.say("", "수건 열 장으로 닦고, 선풍기를 틀었다. 전원을 넣자 소리가 났다. ‘지직’ 하는 소리가 조금 섞였다."); await a.say("kong", "됐다! 진짜 됐어요! 우리 비밀이에요!"); a.fx({ kind: 3, s: 5 }); }
          else await a.say("kong", "…네. 말할게요. 이따가요. 꼭이요.");
        },
        async function () { // 2-2 여섯 시
          a.scene("park", { expr: "smile", pose: "stand" });
          await a.phone("하루", f.haru1 === "hide" ? [["l", "너 어제 떨어졌다며"], ["l", "딴 애 계정에서 봤어"], ["l", "나한테는 왜 말 안 했어?"], ["l", "…됐고"], ["l", "오늘 내 생일이야. 여섯 시에 올 거지?"]] : [["l", "오늘 무슨 날인지 알지"], ["l", "내 생일!!!!"], ["l", "여섯 시에 떡볶이집. 안 오면 절교"], ["l", "케이크도 있음"]], null);
          a.look("sad", "think"); await a.say("me", "여섯 시… 무대 전에 큰 방을 쓸 수 있는 시간도 딱 여섯 시뿐이에요.");
          var k = await a.pick("me", "선생님이라면 어떻게 하실 거예요?", [
            ["하루에게 간다", "haru", { t: "warm", r: { haru: 3 } }],
            ["연습실에 간다", "prac", { t: "steady", r: { haru: -2 } }],
            ["반씩 나눠서 둘 다 간다", "both", { r: { haru: -1 } }]], { mem: "여섯 시" });
          f.six = k;
          if (k === "haru") {
            a.scene("cafe", { expr: "happy", pose: "wave" }, ["haru"]); await a.say("haru", "왔다!! 봐, 온다고 했지? 자, 소원은 네가 빌어. 내 거 양보하는 거야.");
            await a.say("", J(N, "이는", "는") + " 눈을 감고 빌었다. 무슨 소원인지는 끝까지 말해 주지 않았다."); a.fx({ s: -20, conf: 5, b: 3 });
          } else if (k === "prac") {
            a.scene("practice", { expr: "fire", pose: "sing", pose2: "d1", mic: 1 }); var v = await a.game("혼자 쓰는 큰 방. 끝까지 맞춰 봐요.", 1, 12);
            a.fx(v >= .6 ? { base: 9, tech: 7, conf: 5, s: 6, t: -8 } : { base: 6, tech: 4, s: 9, t: -8 });
            a.scene("practice", { expr: "calm", pose: "stand" }); await a.phone("하루", [["r", "미안. 연습이 늦게 끝났어"], ["l", "괜찮아 ㅎㅎ"], ["l", "케이크는 다 먹었어"]], null); await a.say("me", "…‘ㅎㅎ’가 두 개뿐이에요. 하루는 원래 다섯 개 쓰는데.");
          } else {
            a.scene("cafe", { expr: "tired", pose: "stand" }, ["haru"]); await a.say("haru", "십 분 만에 간다고? …그럴 거면 그냥 못 온다고 하지."); 
            a.scene("practice", { expr: "tired", pose: "sing", mic: 1 }); await a.say("", "뛰어왔지만 남은 시간은 이십 분. 목을 풀다가 불이 꺼졌다."); a.fx({ base: 3, s: 10 });
          }
        },
        async function () { // 2-3 댓글
          a.scene("room", { expr: "wow", pose: "stand" });
          await a.say("me", "선생님, 이거 보세요! 누가 어제 제 노래를 찍어서 올렸어요. 문밖에서요!");
          var good = f.first >= .6;
          var i = await a.feed("비 오는 밤 연습실 앞에서 들은 목소리", "조회 " + (good ? "212" : "37"), [
            ["감자튀김", good ? "마지막 음에서 소름…" : "떨리는데 왜 계속 듣게 되지"],
            ["새벽두시", "누군지 아는 사람?"],
            ["ㅇㅇ", good ? "이 정도는 우리 반에도 있음" : "이걸 왜 올려 ㅋㅋ"],
            ["1열", "끝까지 들었어요. 다음에도 꼭 듣고 싶어요."]],
            ["나쁜 댓글을 자꾸 다시 읽는다", "‘1열’이라는 사람에게 하트를 누른다", "휴대폰을 덮고 잠깐 쉰다", "원장님께 영상부터 보여 드린다"]);
          f.feed = ["bad", "fan", "rest", "boss"][i];
          if (i === 0) { a.look("sad", "shy"); a.fx({ s: 12, tech: 4 }); await a.say("me", "맞는 말이라서 더 화나요. 저, 저 사람 입 다물게 할 거예요."); a.trait("bold"); }
          else if (i === 1) { a.look("happy", "wave"); a.fx({ conf: 6, f: 6 }); await a.say("me", "‘다음에도 꼭 듣고 싶어요’래요. …한 명은 있네요. 제 노래 기다리는 사람."); a.trait("warm"); }
          else if (i === 3) { a.look("calm", "stand"); a.fx({ s: -14, conf: 8, b: 4 }); a.rel("boss", 1); await a.say("boss", "허락 없이 찍은 영상은 내려 달라고 할 수 있어요. 내가 바로 연락할게요. 말해 줘서 고마워요."); await a.say("me", "휴… 말하고 나니까 하나도 안 무서워요."); a.trait("steady"); }
          else { a.look("calm", "stand"); a.fx({ s: -12, t: 8 }); await a.say("me", "좋은 말도 나쁜 말도, 무대 끝나고 읽을래요."); a.trait("steady"); }
        },
        async function () { // 2-4 우는 모카
          a.scene("practice", { expr: "calm", pose: "stand" }, ["moka:sad"], { night: 1 });
          await a.say("", "저녁 아홉 시. 불 꺼진 연습실에서 소리가 난다. 노래가 아니다.");
          await a.say("", "모카가 벽에 이마를 대고 울고 있다.");
          var L = [["문을 두드린다", "knock", { t: "bold", r: { moka: 1 } }], ["따뜻한 물을 문 앞에 두고 간다", "water", { t: "warm", r: { moka: 2 } }], ["그냥 지나간다", "pass", {}]];
          if (f.key === "keep") L.splice(1, 0, ["토끼 열쇠고리를 내민다", "key", { t: "warm", r: { moka: 3 } }]);
          var k = await a.pick("", "모카는 아직 이쪽을 못 봤다.", L, { mem: "모카" }); f.cry = k;
          if (k === "pass") { await a.say("", "발소리를 죽였다. 하지만 그 소리는 집에 갈 때까지 귀에 남았다."); a.fx({ s: 5 }); return; }
          if (k === "water") { await a.say("", "한참 뒤 돌아보니 컵이 없다. 대신 문틈으로 목소리가 나왔다. “…누군지 알아. 고맙다고는 안 할 거야.”"); return; }
          a.scene("practice", { expr: "calm", pose: "stand" }, ["moka"], { night: 1 });
          if (k === "key") { await a.say("moka", "그거… 어디 있었어? 하루 종일 찾았는데."); await a.say("moka", "언니가 준 거야. 언니는 세 번 만에 데뷔했거든."); }
          else { await a.say("moka", "뭐야! …봤으면 못 본 척 좀 해."); await a.say("moka", "우리 언니는 세 번 만에 데뷔했어. 나는?"); }
          await a.say("moka", "열한 번째야. 어제 붙은 거. 너는 아홉 번 떨어졌다며. …나는 그보다 더.");
          a.look("wow", "stand"); await a.say("", "이긴 줄 알았던 아이가, 나보다 더 많이 떨어진 아이였다.");
        },
        async function () { // 2-5 순서표
          a.scene("hall", { expr: "wow", pose: "stand" });
          await a.say("", "집에 가는 길, 벽에 내일 순서표가 붙어 있다.");
          await a.board([["1", "루나"], ["2", "번개"], ["3", "모카"], ["4", N, 1], ["", "제로"]]);
          a.look("sad", "shy"); await a.say("me", "선생님. 제 이름에… 줄이 그어져 있어요.");
        }] },
      { t: "불이 꺼진 무대", next: "이름은 둘, 자리는 하나", s: [
        async function () { // 3-1 제로
          a.scene("hall", { expr: "fire", pose: "stand" }, ["zero"]);
          await a.say("", "무대 두 시간 전. 순서표 앞에 처음 보는 아이가 펜을 들고 서 있다.");
          await a.say("zero", "…미안. 내 이름을 지우려고 했는데, 한 칸 위에 그었어.");
          a.look("wow", "stand"); await a.say("me", "네 이름을? 왜?");
          await a.say("zero", "작년에 무대에서 도망쳤거든. 노래 중간에. …또 그럴 것 같아서.");
          var k = await a.pick("", "제로의 기타 가방에 먼지가 앉아 있다.", [
            ["“그럼 같이 서자. 너는 기타만 쳐.”", "duo", { t: "warm", r: { zero: 3 } }],
            ["“네 자리는 비워 둘게. 마음 바뀌면 와.”", "wait", { t: "steady", r: { zero: 1 } }],
            ["“도망치면 평생 그 무대에 서 있는 거야.”", "push", { t: "bold", r: { zero: 1 } }]], { mem: "제로" });
          f.zero = k;
          await a.say("zero", { duo: "…기타만? 진짜 기타만이다?", wait: "비워 둔다고? 바보 아니야? …고마워.", push: "…알아. 그래서 매일 밤 꿈에 나와." }[k]);
        },
        async function () { // 3-2 십 분
          a.scene("style", { expr: "tired", pose: "stand" });
          await a.say("", "무대까지 십 분. 할 일은 네 가지, 시간은 두 가지 할 만큼뿐이다.");
          var A = [["목을 푼다", "warmup"], ["옷매무새를 다듬는다", "dress"], ["떨고 있는 콩이 손을 잡아 준다", "kong"], ["가사를 한 번 더 본다", "lyric"]], got = [];
          for (var i = 0; i < 2; i++) { var k = await a.pick("", i ? "하나 더 할 수 있다." : "먼저 뭘 할까?", A.filter(function (x) { return got.indexOf(x[1]) < 0; }).map(function (x) { return [x[0], x[1], {}]; })); got.push(k);
            if (k === "warmup") a.fx({ t: 15 }); if (k === "dress") a.fx({ style: 5 }); if (k === "kong") { a.rel("kong", 1); a.trait("warm"); } if (k === "lyric") a.fx({ base: 4, conf: 2 }); }
          f.ten = got;
          if (got.indexOf("lyric") < 0) await a.say("me", "2절 첫 줄이 뭐였더라… 아니야, 기억나요. 아마도요.");
          else if (got.indexOf("warmup") < 0) await a.say("me", "목이 아직 덜 풀렸어요. 첫 음을 조금 작게 시작할게요.");
          else await a.say("me", "목도 풀었고, 가사도 봤어요. 이제 떨리는 것만 남았어요.");
        },
        async function () { // 3-3 모카의 무대와 약속
          a.scene("stage", { expr: "calm", pose: "stand" }, ["moka:sing"]);
          await a.say("", "모카의 무대는 완벽했다. 박수가 끝나지 않는다. 그리고 다음 순서는 " + J(N, "이다", "다") + ".");
          a.scene("hall", { expr: "sad", pose: "shy" }); await a.say("me", "못 하겠어요. 저 다음에 뭘 불러도… 아무도 기억 못 할 거예요.");
          var k = await a.pick("", { stay: "망쳐도 끝까지 옆에 있겠다고 약속했다.", clap: "꼭 박수받게 해 주겠다고 약속했다.", stop: "힘들면 멈춰도 된다고 말해 주겠다고 약속했다." }[f.promise], [
            [{ stay: "“봐, 나 여기 있어.” 무대 옆에 선다", clap: "“첫 박수는 내가 칠게.”", stop: "“멈춰도 돼. 진짜야. 어떻게 할래?”" }[f.promise], "kept", { t: { stay: "warm", clap: "bold", stop: "steady" }[f.promise] }],
            ["“지금 그런 말 할 때가 아니야. 나가!”", "broke", {}]], { sec: 12, mute: 1, mem: "약속" });
          f.kept = k === "kept";
          if (f.kept) { a.look("fire", "fight"); a.fx({ conf: 9, b: 10, s: -10 }); await a.say("me", { stay: "…진짜 있네요. 그럼 됐어요. 다녀올게요.", clap: "하나만 있어도 돼요. 하나면 충분해요.", stop: "…아니요. 멈춰도 된다니까, 하고 싶어졌어요." }[f.promise]); }
          else { a.look("calm", "stand"); a.fx({ b: -8, s: 8 }); await a.say("me", "…네. 약속, 기억하고 계실 줄 알았어요."); }
        },
        async function () { // 3-4 무대
          var duo = f.zero === "duo";
          a.scene("stage", { expr: "sing", pose: "sing2", mic: 1 }, duo ? ["zero:guitar"] : []);
          var v1 = await a.game(duo ? "제로의 기타가 시작됐다. 첫 소절!" : "객석이 조용해졌다. 첫 소절!", 1, 10);
          await a.black("불이 꺼졌다.");
          a.scene("stage", { expr: "wow", pose: "stand", mic: 1 }, duo ? ["zero:guitar"] : [], { dark: 1 });
          if (f.kong === "together") await a.say("", "비 때문에 동네 전기가 나갔다. 마이크도 불도 모두 꺼졌다.");
          else if (f.kong === "secret") await a.say("", "‘지직—’ 어제 말린 그 스피커에서 연기가 났다. 전기가 통째로 내려갔다. 비밀로 하자고 한 그 스피커였다.");
          else await a.say("", "‘지직—’ 물에 젖은 스피커가 터지듯 꺼졌다. 아무한테도 말하지 못한 콩이가 무대 뒤에서 얼어붙었다.");
          var H = [], r = a.r();
          if (f.kong === "together") H.push(["kong", "콩이가 새 스피커를 끌고 뛰어왔다. “배터리로 되는 거예요! 원장님이 어제 사 오셨어요!”"]);
          else if (f.kong === "secret" && r.kong >= 3) H.push(["kong", "콩이가 울면서 손전등을 들고 뛰어나왔다. “제 잘못이에요! 그러니까 제가 비출게요!”"]);
          if (duo) H.push(["zero", "기타는 전기가 필요 없었다. 제로는 도망치지 않았다. 한 줄, 또 한 줄. 노래가 끊기지 않았다."]);
          else if (f.zero === "wait") H.push(["zero", "객석 끝 문이 열렸다. 기타를 멘 제로다. “자리… 비워 뒀지?”"]);
          if (r.moka >= 3) H.push(["moka", "객석에서 누가 휴대폰 불을 켰다. 모카다. “뭐 해. 계속해. 네 이름, 아직 못 들었잖아.”"]);
          if (f.six === "haru") H.push(["haru", "“" + N + "!!!” 저 목소리는 하루다. 생일 초를 들고 흔들고 있다."]);
          f.help = H.map(function (x) { return x[0]; });
          if (H.length) { for (var i = 0; i < H.length; i++) { a.scene("stage", { expr: "wow", pose: "stand", mic: 1 }, f.help.slice(0, i + 1).slice(-2), { dark: 1, light: i + 1 }); await a.say("", H[i][1], { up: 1 }); } }
          else await a.say("", "아무도 움직이지 않았다. 어둠 속에 " + N + " 혼자 서 있다.");
          var k = await a.pick("", "불은 돌아오지 않는다.", [
            ["마이크 없이 다시 부른다", "voice", { t: "bold" }],
            ["객석에 박수로 박자를 부탁한다", "clap", { t: "warm" }],
            ["숨을 고르고, 처음부터 천천히", "slow", { t: "steady" }]], { sec: 10, mute: 2 });
          f.dark = k;
          a.scene("stage", { expr: "sing", pose: "sing2" }, f.help.slice(-2), { dark: 1, light: Math.max(1, H.length) });
          var v2 = await a.game(H.length ? "불빛이 " + H.length + "개 켜졌다. 끝까지 가자!" : "혼자다. 그래도 끝까지.", 2, 12);
          var sc = Math.round(38 + v1 * 18 + v2 * 24 + H.length * 5 + (f.kept ? 6 : -4) + (f.ten.indexOf("warmup") >= 0 ? 3 : 0) + (f.ten.indexOf("lyric") >= 0 ? 3 : 0) + (f.first >= .6 ? 2 : 0)); f.score = Math.min(100, sc);
        },
        async function () { // 3-5 결과
          var hi = f.score >= 80, mid = f.score >= 62, r = a.r(), t = a.top();
          a.scene("stage", { expr: hi ? "happy" : "calm", pose: hi ? "cheer" : "bow" }, f.help.slice(-2), { light: 3 });
          await a.say("", hi ? "마지막 음이 끝났다. 잠깐 아무 소리도 없다가, 객석이 터졌다." : mid ? "노래가 끝났다. 어둠 속에서 박수가 하나, 둘, 천천히 커졌다." : "두 번 틀렸다. 그래도 아무도 자리를 뜨지 않았다. 마지막에 누가 작게 박수를 쳤다.");
          a.sfx("big"); f.nick = { bold: f.dark === "voice" ? "꺼지지 않는 목소리" : "겁 없는 신입", steady: f.dark === "slow" ? "끝까지 부르는 아이" : "흔들리지 않는 박자", warm: f.help.length >= 2 ? "불빛을 모으는 아이" : "다정한 목소리" }[t];
          a.scene("stage", { expr: "happy", pose: "stand" }, ["boss"]);
          await a.say("boss", "불 꺼진 무대에서 끝까지 부른 아이는 우리 학원에서 처음이에요. 오늘부터 다들 이렇게 부를걸요?");
          await a.badge(f.nick, "가장 많이 보인 모습은 ‘" + TR[t] + "’. 별명은 앞으로도 바뀔 수 있어요.");
          a.fx({ f: 20 + f.score, c: 60 + f.score, conf: hi ? 12 : 7, act: 6, base: 6, s: -12, b: 5 });
          if (f.kong !== "together") { a.scene("hall", { expr: "calm", pose: "stand" }, ["kong:sad"]); await a.say("kong", f.kong === "secret" ? "선배님… 우리가 그냥 말했으면, 불이 안 꺼졌을까요?" : f.kong === "alone" ? "원장님께 말하려고 했는데… 문 앞까지 갔다가 못 했어요. 무서워서요." : "그 문자, 제가 보낸 거예요. 스피커도 제가 그랬어요. 말하려고 했는데… 무서워서요."); var k = await a.pick("", "콩이가 고개를 못 든다.", [["“다음엔 먼저 말해 줘. 같이 갈게.”", "ok", { t: "warm", r: { kong: 2 } }], ["“오늘 일은 꼭 기억해.”", "cold", { t: "steady" }]]); f.kong2 = k; }
          a.scene("hall", { expr: "smile", pose: "stand" }, ["moka"]);
          await a.say("moka", r.moka >= 3 ? N + "… 라고 했지. 이제 안 잊어버리겠네. 짜증 나게." : r.moka >= 1 ? "뭐, 나쁘지 않았어. 다음엔 불 켜진 데서 붙자." : "운이 좋았네. 불 꺼진 덕에 다들 너만 기억하겠어.");
          a.scene("room", { expr: "smile", pose: "stand" }, [], { night: 1 });
          await a.feed("불 꺼진 무대에서 끝까지 부른 연습생", "조회 " + (hi ? "8,412" : mid ? "2,930" : "744"), [["1열", "오늘도 여기 있었어요. 어두워서 더 잘 들렸어요."], ["감자튀김", "그 비 오는 날 걔 아님???"], [f.six === "haru" ? "하루하루" : "새벽두시", f.six === "haru" ? "제 친구예요!!! 제 친구라고요!!!" : "이 사람 이름 뭐예요"]], ["저장해 둔다"]);
        },
        async function () { // 3-6 편지
          a.scene("vocal", { expr: "wow", pose: "stand" }, ["boss"]);
          await a.say("boss", "아침에 편지가 왔어요. ‘새 얼굴 무대’래요. 큰 회사들이 다 보러 오는 무대예요. 우리 학원에서는 한 명만 추천하래요.");
          await a.board([["", "추천할 수 있는 사람: 1명"], ["", N], ["", "모카"]]);
          a.look("calm", "think"); await a.say("me", "모카도… 이 편지, 알아요?");
          await a.say("boss", "아직요. " + N + "하고 선생님이 정해 줘요.");
          var k = await a.pick("", "이름은 둘, 자리는 하나.", [
            ["모카에게 편지를 보여 준다", "show", { t: "warm", r: { moka: 2 } }],
            ["먼저 손을 든다. “제가 갈게요.”", "me", { t: "bold", r: { moka: -2 } }],
            ["둘이 겨뤄서 정하자고 한다", "duel", { t: "steady", r: { moka: 1 } }]], { mem: "편지" });
          f.letter = k;
          await a.say("me", { show: "숨기고 가면… 그 자리에서 노래 못 할 것 같아요.", me: "미안하지만, 저도 아홉 번 떨어졌거든요.", duel: "그래야 이긴 사람도, 진 사람도 고개를 들 수 있으니까요." }[k]);
          await a.recap();
        }] }
    ];
    return { DAY: DAY, set: function (flags, name) { f = flags; N = name; if (!f.keep) f.keep = []; } };
  }

  // 사흘을 되돌아보는 표: [고른 자리, 고른 것에 따른 말]
  var RECAP = [
    ["hello", "비 오는 날 첫마디", { in: "들어오라고 했다", sing: "노래하러 왔냐고 물었다", open: "말없이 문을 열어 뒀다" }],
    ["promise", "약속", { stay: "끝까지 옆에 있기로", clap: "박수받게 해 주기로", stop: "멈춰도 된다고 말해 주기로" }],
    ["key", "토끼 열쇠고리", { now: "바로 돌려줬다", keep: "챙겨 뒀다", no: "못 본 척했다" }],
    ["kong", "콩이의 스피커", { together: "같이 말하러 갔다", secret: "비밀로 했다", alone: "혼자 말하게 했다", unknown: "끝까지 몰랐다" }],
    ["six", "여섯 시", { haru: "하루의 생일에 갔다", prac: "연습실에 갔다", both: "둘 다 반만 갔다" }],
    ["cry", "우는 모카", { knock: "문을 두드렸다", water: "따뜻한 물을 두고 갔다", pass: "지나쳤다", key: "열쇠고리를 건넸다" }],
    ["zero", "도망치려던 제로", { duo: "같이 섰다", wait: "자리를 비워 뒀다", push: "등을 떠밀었다" }],
    ["letter", "편지 한 통", { show: "모카에게 보여 줬다", me: "먼저 손을 들었다", duel: "겨루기로 했다" }]
  ];
  // 기본 화면에서 하는 말: 성격마다 말투가 다름
  var LINE = {
    bold: ["오늘 누구 이기면 돼요?", "떨리긴 한데요, 떨리는 게 좋아요.", "저 이제 이름으로 불리고 싶어요. 아주 크게요."],
    steady: ["어제보다 반 박자만 더 정확하게요.", "연습 시간 적어 뒀어요. 빠진 날은 없어요.", "천천히 가도 돼요. 안 멈추면 되니까."],
    warm: ["콩이가 오늘 웃었어요. 저도 덩달아 웃었고요.", "노래하면요, 누가 옆에 앉아 있는 것 같아요.", "선생님은 오늘 밥 드셨어요?"],
    tired: ["…오늘은 노래가 목에 걸려요.", "저 조금만 앉아 있어도 돼요?"]
  };
  root.TraineeStory = { CAST: CAST, TR: TR, RECAP: RECAP, LINE: LINE, make: make };
})(window);
