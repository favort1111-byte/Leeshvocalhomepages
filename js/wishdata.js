/* 연말 소원나무 소원 (원장님 2026-12-04, 12/25까지): 서버 표 public.wishes.
   보기는 누구나 · 쓰기 · 응원(♡)은 카카오로 로그인한 학원생(재원 · 외부)과 선생님만. 작성자는 화면에 안 나옴(관리자만 앎). */
(function () {
  var items = [], info = { can_write: false, open: true, login: false }, busy = null;
  function api() { return window.LeeshAPI; }
  function norm(x) { return { id: String(x.id), text: x.text, at: Date.parse(x.at) || Date.now(), likes: +x.likes || 0, mine: !!x.mine, liked: !!x.liked }; }
  function find(id) { for (var i = 0; i < items.length; i++) if (items[i].id === String(id)) return items[i]; return null; }
  function refresh() {
    if (!api()) return Promise.resolve({ ok: false });
    if (busy) return busy;
    busy = api().rpc('wish_list', {}, undefined, { retry: 1 }).then(function (r) {
      busy = null;
      if (r && r.ok) { items = (r.items || []).map(norm); info = { can_write: !!r.can_write, open: !!r.open, login: !!r.login }; }
      return r;
    }, function () { busy = null; return { ok: false }; });
    return busy;
  }
  function add(text) {
    return api().rpc('wish_add', { p_text: text }).then(function (r) {
      if (r && r.ok) items.unshift({ id: String(r.id), text: String(text).trim().replace(/\s+/g, ' '), at: Date.now(), likes: 0, mine: true, liked: false });
      return r;
    });
  }
  function like(id) {
    var w = find(id);
    return api().rpc('wish_like', { p_id: +id }).then(function (r) {
      if (r && r.ok && w) { w.liked = !!r.liked; w.likes = +r.likes || 0; }
      return r;
    });
  }
  function del(id) {
    return api().rpc('wish_delete', { p_id: +id }).then(function (r) {
      if (r && r.ok) items = items.filter(function (w) { return w.id !== String(id); });
      return r;
    });
  }
  // 로그인: 마을을 닫고 바탕화면의 "내 폴더"(카카오 로그인)를 엶
  function login() {
    if (window.LeeshWish3D) window.LeeshWish3D.close();
    if (window.LeeshWishTree && window.LeeshWishTree.close) window.LeeshWishTree.close();
    var a = document.querySelector('[data-scene="scene-me"]');
    if (a) a.click(); else location.href = 'index.html#scene-me';
  }
  window.LeeshWishData = { items: function () { return items; }, info: function () { return info; }, find: find, refresh: refresh, add: add, like: like, del: del, login: login };
})();
