// The student folder (home, consult): the icon with data-scene="scene-me" grows its picture from
// the icon's spot to the whole screen and the folder opens on it; leaving shrinks it back.
// The other desktop icons are plain links now. A link straight into the folder (for 카카오톡):
// index.html#notes, #evals or #me.
(function () {
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = null;

  function holeAt(el) {
    var r = el.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
    if (!r.width) return "inset(50% 50% 50% 50%)"; // icon not on screen: grow from the middle
    return "inset(" + Math.max(0, r.top) + "px " + Math.max(0, w - r.right) + "px " +
      Math.max(0, h - r.bottom) + "px " + Math.max(0, r.left) + "px round 2px)";
  }

  // 폴더가 열려 있는 동안 뒤의 첫 화면이 같이 스크롤되지 않게 잠금 (학생 의견 2026-12-08: 레슨 노트를 내리면
  // 뒤의 홈페이지 · 눈 장식까지 같이 움직여 렉). 휴대폰(iOS 포함)에서도 확실하게 body를 그 자리에 고정.
  var lockY = 0, locked = false;
  function lock() {
    if (locked) return;
    locked = true;
    lockY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.style.top = -lockY + "px";
    document.documentElement.classList.add("scene-lock");
  }
  function unlock() {
    if (!locked) return;
    locked = false;
    document.documentElement.classList.remove("scene-lock");
    document.body.style.top = "";
    window.scrollTo(0, lockY);
  }

  function enter(scene, icon, detail) {
    var photo = scene.querySelector(".scene__photo");
    var from = icon.querySelector(".icon__img") || icon;
    current = { scene: scene, icon: icon, from: from };
    scene.hidden = false;
    lock();
    scene.classList.remove("is-done", "is-leaving");
    // restart the handwriting each time the scene opens
    scene.classList.remove("is-open");
    void scene.offsetWidth;
    scene.classList.add("is-open");
    if (!still && photo.animate) {
      photo.animate(
        [{ clipPath: holeAt(from), transform: "scale(1.18)" }, { clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "scale(1)" }],
        { duration: 750, easing: "cubic-bezier(.7,0,.2,1)" });
    }
    scene.querySelector("[data-leave]").focus({ preventScroll: true });
    scene.dispatchEvent(new CustomEvent("scene:open", { detail: detail || {} }));
  }

  function leave() {
    if (!current) return;
    var c = current;
    current = null;
    unlock();
    var done = function () { c.scene.hidden = true; c.scene.classList.remove("is-open", "is-leaving"); c.icon.focus({ preventScroll: true }); };
    var photo = c.scene.querySelector(".scene__photo");
    if (still || !photo.animate) return done();
    c.scene.classList.add("is-leaving");
    photo.animate(
      [{ clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "scale(1)" }, { clipPath: holeAt(c.from), transform: "scale(1.18)" }],
      { duration: 550, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = done;
  }

  document.addEventListener("click", function (e) {
    var icon = e.target.closest("[data-scene]");
    if (icon) {
      var scene = document.getElementById(icon.getAttribute("data-scene"));
      if (scene) { e.preventDefault(); enter(scene, icon); }
      return;
    }
    if (e.target.closest("[data-leave]")) { leave(); return; }
    var inScene = e.target.closest(".scene");
    if (inScene && !e.target.closest("a")) inScene.classList.add("is-done");
  });

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });

  // Deep links. Runs after every page script has hooked up its scene:open listener.
  var LINKS = { me: ["scene-me"], notes: ["scene-me", "notes"], evals: ["scene-me", "evals"], bookings: ["scene-me", "bookings"],
    notices: ["scene-me", "notices"], plans: ["scene-me", "plans"], recs: ["scene-me", "recs"], videos: ["scene-me", "videos"], songs: ["scene-me", "songs"], logs: ["scene-me", "logs"], reviews: ["scene-me", "reviews"], partners: ["scene-me", "partners"], suggest: ["scene-me", "suggest"] };
  function openFromLink() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h) return;
    var to = LINKS[h] || [h.indexOf("scene-") === 0 ? h : "scene-" + h];
    var scene = document.getElementById(to[0]);
    var icon = document.querySelector('[data-scene="' + to[0] + '"]');
    if (!scene || !icon || !scene.classList.contains("scene")) return;
    // drop the hash so closing the folder and refreshing lands on the desktop
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* sandboxed viewer */ }
    enter(scene, icon, { tab: to[1] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", openFromLink); else setTimeout(openFromLink, 0);
})();
