/* 오디션 후기의 회사 이름 버튼 (원장님 2026-12-22 "회사 메뉴가 먼저 나오고, 누르면 그 회사로"): 선생님 화면 · 관리자가 같이 씀.
   회사 이름은 선생님이 손으로 적어서 조금씩 달라요 → "뉴키트" · "뉴키트 엔터테인먼트", "FNC" · "fnc 엔터테인먼트"를 한 버튼으로 묶어요.
   LeeshReviewCo.draw(box, items, picked, onPick) — items[].company, picked = 고른 회사 key(없으면 ""), 돌려주는 값 = 지금 고른 key */
(function () {
  /** 버튼에 보일 짧은 이름: "엔터테인먼트" · "3차" · "오디션" 같은 꼬리를 뺌 (다 빼서 비면 원래 이름) */
  function short(name) {
    var s = String(name || "").trim(), t = s.replace(/\([^)]*\)/g, " ").replace(/엔터(테인먼트|테이먼트)?/g, " ").replace(/\bent(ertainment)?\b\.?/ig, " ")
      .replace(/\d+\s*차/g, " ").replace(/오디션\s*$/, " ").replace(/\s+/g, " ").trim();
    if (/^[a-z0-9]{1,4}$/i.test(t)) t = t.toUpperCase().replace(/^A20$/, "A2O"); // s2 → S2, fnc → FNC, A20은 A2O를 잘못 적은 것
    return t || s || "회사 이름 없음";
  }
  function key(name) { return short(name).toLowerCase().replace(/[\s.·_-]/g, ""); }
  function draw(box, items, picked, onPick) {
    var by = {}, list = [];
    items.forEach(function (r) {
      var k = key(r.company), g = by[k];
      if (!g) { g = by[k] = { key: k, n: 0, name: short(r.company) }; list.push(g); }
      g.n++;
    });
    if (!by[picked]) picked = "";
    list.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
    box.textContent = "";
    box.hidden = list.length < 2 && !picked;
    if (box.hidden) return picked;
    var h = document.createElement("b");
    h.className = "rv__co-h";
    h.textContent = "🏢 회사 바로 가기";
    box.appendChild(h);
    [{ key: "", name: "모든 회사", n: items.length }].concat(list).forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rv__cotab" + (g.key === picked ? " is-on" : "");
      b.setAttribute("aria-pressed", g.key === picked ? "true" : "false");
      b.textContent = g.name + " " + g.n;
      b.addEventListener("click", function () { onPick(g.key === picked ? "" : g.key); });
      box.appendChild(b);
    });
    return picked;
  }
  window.LeeshReviewCo = { draw: draw, key: key };
})();
