// apply.html: 학원 내방 오디션 신청서 — the same questions as the academy's Google Form (이름, 성별, 출생년도/나이,
// 키/몸무게, 지원분야 택 1 (오디션마다 택 2도), 특이사항, 댄스 음원). 학원생만: sign in with Kakao (js/signin.js) first. Each 내방 오디션
// the director posts in the admin page (audition_news kind 내방) takes applications until its 마감 (or the day itself);
// sending again changes the application. apply.html?news=<id> opens that audition.
(function () {
  var app = document.getElementById("applyApp");
  if (!app) return;
  var cfg = window.LEESH || {};
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var FIELDS = ["보컬", "랩", "댄스", "라이브퍼포먼스", "연기"];
  var MB = 30;
  var whoBox = document.getElementById("applyWho"), area = document.getElementById("applyArea");
  var want = Number((/[?&]news=(\d+)/.exec(location.search) || [])[1]) || null;
  var who = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function day(d) {
    var dt = new Date(d + "T00:00:00Z");
    return (dt.getUTCMonth() + 1) + "월 " + dt.getUTCDate() + "일 (" + WD[dt.getUTCDay()] + ")";
  }
  // 신청 마감 = 마감일(없으면 오디션 전날) 오후 6시 (원장님 2026-11-25)
  function closeText(a) { return a.deadline ? day(a.deadline) + " 오후 6시" : ""; }
  function nameOf(a) { return a.form === "eval" ? a.title : (a.company ? a.company + " " : "") + a.title; }
  var CLASSES = ["오디션 심화반", "오디션반", "입시반", "전문반", "취미반"];
  function field(label, input, help) {
    var l = el("label", "sys-field");
    l.appendChild(el("span", null, label));
    if (help) l.appendChild(el("small", "apply__help", help));
    l.appendChild(input);
    return l;
  }
  function radios(name, values, value) {
    var box = el("div", "sys-radios apply__radios");
    values.forEach(function (v) {
      var l = el("label"), r = el("input");
      r.type = "radio";
      r.name = name;
      r.value = v;
      r.checked = v === value;
      l.appendChild(r);
      l.appendChild(document.createTextNode(" " + v));
      box.appendChild(l);
    });
    return box;
  }
  function checks(name, values, on) {
    var box = el("div", "sys-radios apply__radios");
    values.forEach(function (v) {
      var l = el("label"), r = el("input");
      r.type = "checkbox";
      r.name = name;
      r.value = v;
      r.checked = on.indexOf(v) !== -1;
      l.appendChild(r);
      l.appendChild(document.createTextNode(" " + v));
      box.appendChild(l);
    });
    return box;
  }
  /** 곡 한 칸 = 가수명 + 제목, 서버에는 "가수명 / 제목"으로 */
  function songBox(label, help, value, ph1, ph2) {
    var box = el("fieldset", "apply__set apply__song");
    box.appendChild(el("legend", null, label + " (필수)"));
    if (help) box.appendChild(el("small", "apply__help", help));
    var row = el("div", "apply__songrow"), cut = String(value || "").indexOf(" / ");
    function cell(name, v, ph) {
      var i = el("input");
      i.maxLength = 70; i.value = v; i.placeholder = ph;
      i.setAttribute("aria-label", label + " " + name);
      var l = el("label", "sys-field");
      l.appendChild(el("span", null, name));
      l.appendChild(i);
      row.appendChild(l);
      return i;
    }
    var artist = cell("가수명", cut > 0 ? value.slice(0, cut) : "", ph1), title = cell("제목", cut > 0 ? value.slice(cut + 3) : value || "", ph2);
    box.appendChild(row);
    return {
      node: box,
      show: function (on) { box.hidden = !on; },
      focus: function () { (artist.value.trim() ? title : artist).focus(); },
      value: function () {
        if (box.hidden) return null;
        var a = artist.value.trim().replace(/\s+\/\s+/g, "/"), t = title.value.trim();
        return a && t ? a + " / " + t : null;
      }
    };
  }
  function pickedAll(form, name) {
    return Array.prototype.map.call(form.querySelectorAll("[name=" + name + "]:checked"), function (r) { return r.value; });
  }
  function picked(form, name) { var r = form.querySelector("[name=" + name + "]:checked"); return r ? r.value : null; }
  function say(node, text, kind) { node.textContent = text || ""; node.className = "sys-msg" + (kind ? " sys-msg--" + kind : ""); }

  if (!window.LeeshAPI || !LeeshAPI.enabled() || !window.LeeshSignIn) {
    document.getElementById("applyOff").hidden = false;
    return;
  }
  var sign = LeeshSignIn.mount(whoBox, {
    title: "학원생 로그인",
    lede: "내방 오디션은 학원생만 신청할 수 있어요. 카카오로 로그인해주세요.",
    onSignedIn: function (res, w) { who = w; load(res.name); }
  });

  function load(name) {
    return LeeshAPI.rpc("member_visit_open", { p_id: who.id, p_pin: who.key }).then(function (res) {
      if (!res.ok) { sign.show(res.error, "error"); whoBox.hidden = false; area.hidden = true; return; }
      whoBox.hidden = true;
      area.hidden = false;
      area.textContent = "";
      var hello = el("p");
      hello.appendChild(el("strong", null, (res.name || name) + "님, 안녕하세요."));
      var out = el("button", "sys-link", "로그아웃");
      out.type = "button";
      out.addEventListener("click", function () { sign.signOut(); who = null; whoBox.hidden = false; area.hidden = true; });
      hello.appendChild(document.createTextNode(" "));
      hello.appendChild(out);
      area.appendChild(hello);
      var list = res.auditions || [];
      if (!list.length) {
        area.appendChild(el("p", "book__empty", "지금 신청받는 내방 오디션이 없어요. 새 오디션이 열리면 오디션 소식과 인스타그램으로 알려드려요."));
        return;
      }
      var open = list.filter(function (a) { return a.id === want; })[0] || list[0];
      if (list.length > 1) {
        var chips = el("div", "sys-chips");
        list.forEach(function (a) {
          var b = el("button", "sys-chip", (a.form === "eval" ? a.title : (a.company || a.title)) + (a.date ? " · " + day(a.date) : ""));
          b.type = "button";
          b.setAttribute("aria-pressed", a === open ? "true" : "false");
          b.addEventListener("click", function () { want = a.id; load(name); });
          chips.appendChild(b);
        });
        area.appendChild(chips);
      }
      area.appendChild(form(open, res.name || name, res.last, res.teacher));
    });
  }

  /* One audition: what the director wrote (일시 · 장소 · 지원자격 · 지원분야 …) and the questions under it. */
  function form(a, name, last, teacher) {
    var mine = a.mine, isEval = a.form === "eval";  // 월말평가 신청서 (원장님 2026-11-25): 담임선생님 · 클래스 · 지원분야 자유 · 비고
    var wrap = el("article", "apply");
    var head = el("header", "apply__head");
    if (a.image) {
      var img = el("img", "apply__poster");
      img.src = LeeshAPI.storage.newsUrl(a.image);
      img.alt = nameOf(a) + " 포스터";
      head.appendChild(img);
    }
    head.appendChild(el("h2", "apply__title", nameOf(a)));
    var facts = el("p", "apply__facts");
    if (a.date) facts.appendChild(el("span", null, (isEval ? "월말평가 " : "오디션 ") + day(a.date)));
    if (a.deadline) facts.appendChild(el("span", "apply__close", "신청 마감 " + closeText(a) + "까지"));
    if (facts.firstChild) head.appendChild(facts);
    if (a.body) head.appendChild(el("p", "apply__body", a.body));
    if (mine) head.appendChild(el("p", "sys-msg sys-msg--ok", "신청했어요. 고칠 게 있으면 아래에서 고쳐서 다시 보내주세요. 못 가게 됐다면 맨 아래 \"신청 취소하기\"를 눌러주세요."));
    // 지난번 신청 내용을 미리 채움 (원장님 2026-11-06): 이름 · 성별 · 출생년도 · 키/몸무게 · 지원분야
    else if (last) head.appendChild(el("p", "sys-note apply__last", "지난번에 쓴 내용(이름 · 성별 · 출생년도/나이 · 키/몸무게 · 지원분야)을 미리 채워 뒀어요. 바뀐 게 있으면 고쳐서 보내주세요."));
    wrap.appendChild(head);
    if (window.LeeshVisitRules && !isEval) wrap.appendChild(LeeshVisitRules.box(true));

    var f = el("form", "sys apply__form");
    var nm = el("input"); nm.name = "name"; nm.maxLength = 30; nm.required = true; nm.value = mine ? mine.name : (last && last.name) || name || "";
    f.appendChild(field("이름", nm));
    var cls = null;
    if (isEval) {
      // 담임선생님은 수강 ID 명단에서 저절로 (고치기 없음), 클래스는 꼭 고르기
      var tch = el("input"); tch.value = teacher || "(명단에 담당 선생님이 없어요 · 비고에 적어주세요)"; tch.readOnly = true; tch.className = "apply__ro";
      f.appendChild(field("담임선생님", tch));
      var cs = el("fieldset", "apply__set");
      cs.appendChild(el("legend", null, "클래스"));
      cls = radios("cls", CLASSES, (mine || last || {}).class || null);
      cs.appendChild(cls);
      f.appendChild(cs);
    }
    var g = el("fieldset", "apply__set");
    g.appendChild(el("legend", null, "성별"));
    var only = a.only_gender || null; // 여학생만 · 남학생만 (원장님 2026-11-25, 서버도 막음)
    if (only) g.appendChild(el("p", "apply__only", (only === "여" ? "👩 " : "👦 ") + "이 오디션은 " + only + "학생만 신청할 수 있어요."));
    g.appendChild(radios("gender", ["남", "여"], only || (mine || last || {}).gender));
    if (only) g.querySelectorAll("[name=gender]").forEach(function (r) { if (r.value !== only) { r.disabled = true; r.parentNode.classList.add("is-off"); } });
    f.appendChild(g);
    var birth = el("input"); birth.name = "birth"; birth.maxLength = 30; birth.placeholder = "예) 10년/17살"; birth.value = (mine || last || {}).birth || "";
    f.appendChild(field(isEval ? "나이 (년생)" : "출생년도/나이", birth, "ex) 10년/17살"));
    var size = el("input"); size.name = "size"; size.maxLength = 30; size.placeholder = "예) 168/48"; size.value = (mine || last || {}).body_size || "";
    f.appendChild(field("키/몸무게", size, "ex) 168/48"));
    var fs = el("fieldset", "apply__set");
    fs.appendChild(el("legend", null, "지원분야"));
    // 오디션마다 고르는 방식 (원장님 2026-11-12): pick '1' 택 1 · '2' 2개까지 · 'vd' 보컬 · 랩 · 댄스 중 1~2개 (2026-11-14: 꼭 2개가 아니라 하나만도 됨)
    var pick = a.pick || "1", prev = (mine || last || {}).field || "";
    if (pick === "all") {
      fs.appendChild(el("p", "apply__pick", "✅ 보컬 · 랩 · 댄스 중 자유롭게 골라요 (여러 개 가능)"));
      fs.appendChild(checks("field", ["보컬", "랩", "댄스"], mine ? mine.field.split(" + ") : prev ? prev.split(" + ").filter(function (x) { return ["보컬", "랩", "댄스"].indexOf(x) !== -1; }) : []));
    } else if (pick === "1") {
      fs.appendChild(el("small", "apply__help", "*보컬, 랩, 댄스, 라이브 퍼포먼스, 연기 중 택 1만 가능"));
      fs.appendChild(radios("field", FIELDS, prev.indexOf(" + ") === -1 ? prev : null));
    } else {
      // 원장님 2026-11-18 "꼭 2개를 골라야 신청된다고 함" → 실제로는 1개만 골라도 되는데(11/14부터) 작은 회색 글씨라 안 보였음
      // → 초록 상자로 크게 + 고를 때마다 "1개 골랐어요 · 이대로 신청돼요" 한 줄
      // vd = 보컬 또는 랩 + 댄스: 보컬과 랩은 같이 못 고름 (원장님 2026-11-25, 레토피아 · 디네이션)
      fs.appendChild(el("p", "apply__pick", pick === "vd"
        ? "✅ 1개만 골라도 신청돼요 · 최대 2개까지 (보컬 또는 랩 + 댄스)"
        : "✅ 1개만 골라도 신청돼요 · 최대 2개까지"));
      if (pick === "vd") fs.appendChild(el("p", "apply__only", "⚠️ 이 오디션은 보컬과 랩을 같이 고를 수 없어요. 보컬 + 댄스 또는 랩 + 댄스로 골라 주세요."));
      var cks = checks("field", pick === "vd" ? ["보컬", "랩", "댄스"] : FIELDS, mine ? mine.field.split(" + ") : []);
      fs.appendChild(cks);
      var cnt = el("p", "apply__picked");
      cnt.setAttribute("role", "status");
      fs.appendChild(cnt);
      var count = function (e) {
        if (pick === "vd") { // 보컬을 고르면 랩이 꺼지고, 랩을 고르면 보컬이 꺼짐
          var v = cks.querySelector('[value="보컬"]'), r = cks.querySelector('[value="랩"]');
          if (v.checked && r.checked) (e && e.target === r ? v : r).checked = false;
        }
        var n = cks.querySelectorAll("input:checked").length;
        cnt.textContent = n === 0 ? "아직 안 골랐어요" : n === 1 ? "1개 골랐어요 · 이대로 신청할 수 있어요" : n === 2 ? "2개 골랐어요 · 신청할 수 있어요" : "2개까지만 고를 수 있어요 · 하나를 빼 주세요";
        cnt.classList.toggle("is-over", n > 2);
        cnt.classList.toggle("is-ok", n === 1 || n === 2);
      };
      cks.addEventListener("change", count);
      count();
    }
    f.appendChild(fs);

    // 월말평가: 고른 분야의 곡(가수명 / 제목)을 꼭 적어야 신청 (원장님 2026-12-22). 신청 마감 전까지는 다시 열어 고칠 수 있어요
    var songV = null, songD = null;
    if (isEval) {
      songV = songBox("보컬 곡", "랩이면 랩 곡을 적어주세요.", mine && mine.song_vocal, "예) 아이유", "예) 밤편지");
      songD = songBox("댄스곡", "", mine && mine.song_dance, "예) aespa", "예) Supernova");
      f.appendChild(songV.node);
      f.appendChild(songD.node);
      var syncSongs = function () {
        var on = pickedAll(f, "field");
        songV.show(!on.length || on.indexOf("보컬") !== -1 || on.indexOf("랩") !== -1);
        songD.show(!on.length || on.indexOf("댄스") !== -1);
      };
      fs.addEventListener("change", syncSongs);
      syncSongs();
    }

    // 특이사항 before 댄스음원 (원장님 2026-10-28: 이름 · 성별 · 출생년도/나이 · 키/몸무게 · 지원분야 · 특이사항 · 댄스음원)
    var note = el("textarea"); note.name = "note"; note.rows = 3; note.maxLength = 1000; note.value = mine && mine.note || "";
    f.appendChild(isEval ? field("비고", note, "전달할 내용이 있으면 적어주세요. ex) 순서 조정")
      : field("특이사항", note, "순서 조정이 필요한 경우 작성해주세요! ex) 학교가 늦게 끝나서 뒷순서로 배정 부탁드립니다(7시 이후) · 지방에 살아서 7시에는 학원에서 나가야 해서 앞순서로 배정 부탁드립니다."));

    // 댄스음원 (always shown, like the Google Form): required for 댄스 (MP3); a big file goes to 실장님 on KakaoTalk
    var dance = el("fieldset", "apply__set apply__music");
    dance.appendChild(el("legend", null, "댄스음원"));
    dance.appendChild(el("small", "apply__help", isEval ? "* 댄스 음원이 있으면 올려주세요 (MP3파일, 선택)" : "* 댄스 지원자의 경우 음원 제출 필수(MP3파일)"));
    dance.appendChild(el("small", "apply__help", "* 댄스곡의 시작점은 본인이 편집해서 제출해주세요. (ex. \"0:10초부터 틀어주세요\"는 안 돼요 ❌)"));
    dance.appendChild(el("small", "apply__help", "* 용량이 클 시 실장님께 카톡으로 제출해주세요-!"));
    if (cfg.visitKakaoId) dance.appendChild(el("small", "apply__help", "카톡아이디 : " + cfg.visitKakaoId));
    dance.appendChild(el("small", "apply__help apply__limit", "소리 파일(audio) 1개를 올려주세요. 최대 " + MB + "MB예요."));
    if (mine && mine.music) dance.appendChild(el("p", "sys-note", "올린 음원: " + (mine.music.name || "음원 파일") + " (새 파일을 고르면 바뀌어요)"));
    var music = el("input"); music.type = "file"; music.name = "music"; music.accept = "audio/*,.mp3,.m4a,.wav";
    dance.appendChild(music);
    var byKakao = el("label", "sys-keep");
    var bk = el("input"); bk.type = "checkbox"; bk.name = "bykakao";
    byKakao.appendChild(bk);
    byKakao.appendChild(document.createTextNode(" 음원은 실장님께 카톡으로 보낼게요"));
    dance.appendChild(byKakao);
    f.appendChild(dance);

    var okBox = el("label", "sys-keep apply__agree");
    var ok = el("input"); ok.type = "checkbox"; ok.name = "agree"; ok.checked = !!mine;
    okBox.appendChild(ok);
    okBox.appendChild(document.createTextNode(" 위 주요 공지 사항을 읽고 확인했어요"));
    if (!isEval) f.appendChild(okBox);

    var btn = el("button", "sys-btn sys-btn--block", mine ? "고친 내용 보내기" : "제출");
    btn.type = "submit";
    f.appendChild(btn);
    var msg = el("p", "sys-msg");
    msg.setAttribute("role", "status");
    f.appendChild(msg);

    // 신청 취소 (원장님 2026-11-12): 신청 마감 전까지 직접, 두 번 눌러야 취소
    if (mine) {
      var cbox = el("div", "apply__cancel");
      cbox.appendChild(el("p", "sys-note", "못 가게 됐다면 신청을 취소해 주세요. 신청 마감" + (a.deadline ? "(" + closeText(a) + ")" : "") + " 뒤에는 학원(실장님)에 연락해 주세요."));
      var cb = el("button", "sys-btn sys-btn--ghost apply__cancelbtn", "신청 취소하기");
      cb.type = "button";
      var cmsg = el("p", "sys-msg");
      cb.addEventListener("click", function () {
        if (cb.getAttribute("data-armed") !== "1") {
          cb.setAttribute("data-armed", "1");
          cb.textContent = "정말 취소할까요? 한 번 더 누르면 취소돼요";
          return;
        }
        cb.disabled = true;
        LeeshAPI.rpc("member_visit_cancel", { p_id: who.id, p_pin: who.key, p_news: a.id }).then(function (res) {
          if (!res.ok) { cb.disabled = false; say(cmsg, res.error, "error"); return; }
          say(cmsg, "신청을 취소했어요.", "ok");
          want = a.id;
          setTimeout(function () { load(name); }, 1000);
        });
      });
      cbox.appendChild(cb);
      cbox.appendChild(cmsg);
      f.appendChild(cbox);
    }

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var gender = picked(f, "gender"), flds = pickedAll(f, "field"), fld = flds.join(" + "), file = music.files[0];
      if (!nm.value.trim()) { say(msg, "이름을 적어주세요.", "error"); return; }
      if (!isEval && !ok.checked) { say(msg, "주요 공지 사항을 읽고 \"확인했어요\"에 체크해주세요.", "error"); return; }
      var clsv = isEval ? picked(f, "cls") : null;
      if (isEval && !clsv) { say(msg, "클래스를 골라주세요.", "error"); return; }
      if (!gender) { say(msg, "성별을 골라주세요.", "error"); return; }
      if (only && gender !== only) { say(msg, "이 오디션은 " + only + "학생만 신청할 수 있어요.", "error"); return; }
      if (!fld) { say(msg, pick === "1" ? "지원분야를 하나 골라주세요." : "지원분야를 골라주세요.", "error"); return; }
      if (pick === "2" && flds.length > 2) { say(msg, "지원분야는 2개까지 고를 수 있어요.", "error"); return; }
      if (pick === "vd" && flds.length > 2) { say(msg, "지원분야는 2개까지 고를 수 있어요.", "error"); return; }
      if (pick === "vd" && flds.indexOf("보컬") !== -1 && flds.indexOf("랩") !== -1) { say(msg, "이 오디션은 보컬과 랩을 같이 고를 수 없어요. 보컬 + 댄스 또는 랩 + 댄스로 골라 주세요.", "error"); return; }
      if (isEval && (flds.indexOf("보컬") !== -1 || flds.indexOf("랩") !== -1) && !songV.value()) { say(msg, "보컬 곡의 가수명과 제목을 모두 적어주세요. (랩이면 랩 곡)", "error"); songV.focus(); return; }
      if (isEval && flds.indexOf("댄스") !== -1 && !songD.value()) { say(msg, "댄스곡의 가수명과 제목을 모두 적어주세요.", "error"); songD.focus(); return; }
      if (!isEval && flds.indexOf("댄스") !== -1 && !file && !(mine && mine.music) && !bk.checked) {
        say(msg, "댄스 지원자는 음원을 올려주세요. 용량이 크면 \"음원은 실장님께 카톡으로 보낼게요\"를 체크해주세요.", "error");
        return;
      }
      if (file && !/^audio\//.test(file.type) && !/\.(mp3|m4a|wav)$/i.test(file.name)) { say(msg, "음원은 MP3 같은 소리 파일로 올려주세요.", "error"); return; }
      if (file && file.size > MB * 1048576) { say(msg, MB + "MB보다 커요. 실장님께 카톡으로 보내고 \"음원은 실장님께 카톡으로 보낼게요\"를 체크해주세요.", "error"); return; }
      btn.disabled = true;
      say(msg, file ? "음원을 올리는 중이에요…" : "보내는 중…");
      var up = Promise.resolve(null);
      if (file) {
        var ext = (/\.([a-z0-9]{2,4})$/i.exec(file.name) || [, "mp3"])[1].toLowerCase();
        var path = who.id + "/" + a.id + "-" + Date.now().toString(36) + "." + ext;
        var blob = file.type ? file : file.slice(0, file.size, "audio/mpeg");
        up = LeeshAPI.kakao.token().then(function (t) { return LeeshAPI.storage.uploadVisit(path, blob, t); }).then(function (ok) {
          if (!ok) throw new Error("upload");
          return { path: path, name: file.name.slice(0, 80), type: blob.type, size: file.size };
        });
      }
      up.then(function (m) {
        var extra = bk.checked && !m && !(mine && mine.music) ? "[음원은 실장님께 카톡으로 보냄] " : "";
        return LeeshAPI.rpc("member_visit_apply", {
          p_id: who.id, p_pin: who.key, p_news: a.id, p_name: nm.value.trim(), p_gender: gender,
          p_birth: birth.value.trim() || null, p_size: size.value.trim() || null, p_field: fld,
          p_music: m, p_note: (extra + note.value.trim()).trim() || null, p_class: clsv,
          p_song_vocal: songV ? songV.value() : null, p_song_dance: songD ? songD.value() : null
        });
      }).then(function (res) {
        btn.disabled = false;
        if (!res.ok) { say(msg, res.error, "error"); return; }
        say(msg, mine ? "고쳤어요." : isEval ? "월말평가 신청했어요! 순서와 안내는 학원에서 따로 알려드려요." : "신청했어요! 순서와 안내는 학원에서 따로 알려드려요.", "ok");
        want = a.id;
        setTimeout(function () { load(name); }, 1200);
      }, function () {
        btn.disabled = false;
        say(msg, "음원을 올리지 못했어요. 다시 해보거나 카카오톡 채널로 보내주세요.", "error");
      });
    });
    wrap.appendChild(f);
    return wrap;
  }

  sign.start().then(function () { if (!who) { whoBox.hidden = false; area.hidden = true; } });
})();
