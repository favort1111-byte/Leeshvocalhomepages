/* 선생님 "내 학생" (원장님 2026-12-05): 선생님 화면 · 관리자 화면이 같이 씀.
   시트 '학생 현황'이 원본. 화면은 서버의 거울(student_profile)을 보여 주고, 고치면 대기 줄로 쌓임 →
   학생관리 쪽이 가져가 시트에 적고 결과(반영됨 / 확인 필요)를 돌려줌. 휴원 · 종료로 바꿀 때는 사유를 꼭 적음.
   LeeshMyStudents.render(box, call, { admin: true }) — call(fn, args) → Promise<{ ok, … }> */
(function () {
  var DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  var KINDS = ['오디션', '입시', '취미', '심화', '전문', '온라인', '기타'];
  var TIMES = (function () { var o = []; for (var m = 540; m <= 1380; m += 10) o.push(('0' + (m / 60 | 0)).slice(-2) + ':' + ('0' + m % 60).slice(-2)); return o; })();
  var KEY_KO = { status: '상태', day1: '요일', time1: '시간', class_kind: '수업구분', memo: '메모' };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls) { var b = el('button', cls || 'sys-link', text); b.type = 'button'; return b; }
  function when(iso) {
    if (!iso) return '';
    var k = new Date(new Date(iso).getTime() + 9 * 36e5);
    return (k.getUTCMonth() + 1) + '/' + k.getUTCDate() + ' ' + k.getUTCHours() + ':' + ('0' + k.getUTCMinutes()).slice(-2);
  }
  function select(values, cur, blank) {
    var s = el('select');
    if (blank != null || values.indexOf(cur) < 0) { var o0 = el('option', null, cur ? cur + ' (지금 값)' : (blank || '고르기')); o0.value = cur || ''; s.appendChild(o0); }
    values.forEach(function (v) { var o = el('option', null, v); o.value = v; s.appendChild(o); });
    s.value = cur || '';
    return s;
  }
  function field(label, node, note) {
    var l = el('label', 'ms__f'); l.appendChild(el('span', 'ms__fl', label)); l.appendChild(node);
    if (note) l.appendChild(el('small', 'ms__fn', note));
    return l;
  }
  function gone(st) { return st === '휴원' || st === '종료'; }
  // 수업 중인 학생인데 비어 있는 칸 (원장님 2026-12-05 "미작성된 것도 사유 미작성처럼 보이게")
  function blanks(it) {
    if (gone(it.status)) return [];
    var m = [];
    if (!it.birth) m.push('출생연도'); // 원장님 2026-12-22
    if (!it.day1) m.push('요일'); if (!it.time1) m.push('시간'); if (!it.class_kind) m.push('수업구분');
    return m;
  }

  function render(box, call, opts) {
    opts = opts || {};
    var st = { teacher: null, data: null, timer: 0, gen: 0, open: null, jump: null };
    box.textContent = '';
    var wrap = el('div', 'ms');
    // 맨 위 이름 찾기 (원장님 2026-12-22): 8초마다 다시 그려도 적던 글이 남게 목록 밖에 둬요
    var find = el('input', 'tch__find ms__find');
    find.type = 'search';
    find.placeholder = '🔍 학생 이름으로 찾기';
    find.setAttribute('aria-label', '학생 이름으로 찾기');
    var none = el('p', 'att__empty', '찾는 학생이 없어요.');
    none.hidden = true;
    box.appendChild(find);
    box.appendChild(none);
    box.appendChild(wrap);
    function filter() {
      var q = find.value.replace(/\s/g, '').toLowerCase(), hit = 0;
      wrap.querySelectorAll('.ms__card').forEach(function (c) {
        var ok = !q || c.getAttribute('data-find').indexOf(q) >= 0;
        c.hidden = !ok;
        if (ok) hit++;
      });
      var out = wrap.querySelector('.ms__gone');
      if (out && q) { out.hidden = !out.querySelector('.ms__card:not([hidden])'); if (!out.hidden) out.open = true; }
      else if (out) out.hidden = false;
      wrap.querySelectorAll('.ms__miss, .ms__hint').forEach(function (x) { x.hidden = !!q; });
      none.hidden = !q || hit > 0;
    }
    find.addEventListener('input', filter);

    function load() {
      var gen = ++st.gen, args = {};
      if (opts.admin && st.teacher) args.p_teacher = st.teacher;
      return call('student_profile_view', args).then(function (r) {
        if (gen !== st.gen) return;
        st.data = r; draw(); filter();
      }, function () { if (gen === st.gen) { wrap.textContent = ''; wrap.appendChild(el('p', 'ms__err', '인터넷 연결이 잠깐 끊겼어요. 다시 열어 주세요.')); } });
    }

    function draw() {
      clearTimeout(st.timer);
      var r = st.data;
      wrap.textContent = '';
      if (!r || !r.ok) { wrap.appendChild(el('p', 'ms__err', (r && r.error) || '불러오지 못했어요.')); return; }
      if (opts.admin && (r.teachers || []).length) {
        var pick = el('label', 'att__pick');
        pick.appendChild(el('span', null, '선생님 '));
        var sel = el('select');
        r.teachers.forEach(function (t) { var o = el('option', null, t.name); o.value = t.id; sel.appendChild(o); });
        sel.value = r.teacher ? r.teacher.id : r.teachers[0].id;
        sel.addEventListener('change', function () { st.teacher = +sel.value; st.open = null; load(); });
        pick.appendChild(sel);
        pick.appendChild(el('small', null, ' 반 화면을 보고 대신 고쳐요 (시트에는 "관리자"가 고쳤다고 가요)'));
        wrap.appendChild(pick);
      }
      if (!r.enabled) { wrap.appendChild(el('p', 'att__off', '아직 이 반은 홈페이지에서 학생 정보를 고치지 않아요. 시트 \'학생 현황\'에서 고쳐 주세요.')); return; }
      if (!r.link) wrap.appendChild(el('p', 'att__off', '⏸ 지금은 시트에서 고쳐 주세요. (홈페이지에서 고치기가 잠깐 꺼져 있어요)'));
      if (r.trial) wrap.appendChild(el('p', 'att__trial', '🧪 지금은 시험 중이라 정해진 학생만 고칠 수 있어요. 다른 학생은 보기만 돼요.'));
      var items = r.items || [];
      // 맨 위 알림: 사유 미작성 · 정보 미작성 (이름을 누르면 그 학생이 펼쳐져요)
      function missLine(text, list, tail) {
        var pm = el('p', 'ms__miss'); pm.appendChild(el('span', null, text));
        list.forEach(function (x) {
          var nb = btn((x.name || x.member) + (tail ? ' (' + tail(x) + ')' : ''), 'ms__misschip');
          nb.addEventListener('click', function () { st.open = x.member; st.jump = x.member; draw(); filter(); });
          pm.appendChild(nb);
        });
        wrap.appendChild(pm);
      }
      var noReason = items.filter(function (x) { return gone(x.status) && x.reason_written === false; });
      if (noReason.length) missLine('⚠️ 퇴원 사유 미작성 ' + noReason.length + '명 — 이름을 눌러 "사유 적기"를 해 주세요.', noReason, function (x) { return x.status; });
      var noInfo = items.filter(function (x) { return blanks(x).length; });
      if (noInfo.length) missLine('⚠️ 학생 정보 미작성 ' + noInfo.length + '명 — 이름을 눌러 빈칸을 채워 주세요.', noInfo, function (x) { return blanks(x).join(' · ') + ' 없음'; });

      if (!items.length) {
        wrap.appendChild(el('p', 'att__empty', '아직 학생 정보가 들어오지 않았어요. 시트에서 3시간마다 들어와요.'));
        return;
      }
      var live = items.filter(function (x) { return !gone(x.status); }), out = items.filter(function (x) { return gone(x.status); });
      var pending = false;
      wrap.appendChild(el('p', 'ms__hint', '학생을 누르면 고칠 수 있어요. 고친 내용은 학생관리 시트에 저절로 적히고, 시트에 들어가면 "반영됨"으로 바뀌어요. 결제 · 회차는 여기서 고치지 않아요.'));
      var list = el('div', 'ms__list');
      live.forEach(function (it) { list.appendChild(card(it, r)); if (it.edit && it.edit.state === '대기') pending = true; });
      if (!live.length) list.appendChild(el('p', 'att__empty', '수업 중인 학생이 없어요.'));
      wrap.appendChild(list);
      if (out.length) {
        var d = el('details', 'ms__gone');
        d.open = out.some(function (x) { return x.member === st.open || x.reason_written === false || (x.edit && x.edit.state !== '반영됨'); });
        d.appendChild(el('summary', null, '휴원 · 종료 학생 ' + out.length + '명'));
        var l2 = el('div', 'ms__list');
        out.forEach(function (it) { l2.appendChild(card(it, r)); if (it.edit && it.edit.state === '대기') pending = true; });
        d.appendChild(l2);
        wrap.appendChild(d);
      }
      if (st.jump) {
        var target = wrap.querySelector('.ms__card.is-open'); st.jump = null;
        if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center' });
      }
      if (pending && document.body.contains(wrap)) st.timer = setTimeout(function () { if (document.body.contains(wrap)) load(); }, 8000);
    }

    function stateLine(e) {
      if (!e) return null;
      var what = e.changes && Object.keys(e.changes).length
        ? Object.keys(e.changes).map(function (k) { return KEY_KO[k] || k; }).join(' · ') + (e.has_reason ? ' · 사유' : '')
        : '사유';
      if (e.state === '대기') {
        var late = Date.now() - Date.parse(e.created_at) > 120000;
        return ['att__st--wait', '⏳ ' + what + ' ' + (late ? '— 조금 늦어지고 있어요. 닫아도 반영돼요.' : '보내는 중…')];
      }
      if (e.state === '반영됨') {
        if (Date.now() - Date.parse(e.synced_at || e.created_at) > 3 * 864e5) return null;
        return ['att__st--ok', '✅ ' + what + ' 반영됨 (' + when(e.synced_at) + ')'];
      }
      return ['att__st--chk', '⚠️ 확인 필요: ' + (e.message || '시트에서 확인해 주세요.') + ' (' + what + ')'];
    }

    function card(it, r) {
      var c = el('article', 'ms__card' + (gone(it.status) ? ' is-gone' : '') + (st.open === it.member ? ' is-open' : ''));
      c.setAttribute('data-find', ((it.name || '') + ' ' + it.member).replace(/\s/g, '').toLowerCase());
      var head = btn('', 'ms__head');
      var top = el('span', 'ms__top');
      top.appendChild(el('b', 'ms__name', it.name || it.member));
      top.appendChild(el('span', 'ms__birth' + (it.birth ? '' : ' is-none'), it.birth ? it.birth + '년생' : '출생연도 없음')); // 원장님 2026-12-22
      top.appendChild(el('span', 'ms__status ms__status--' + (it.status || '빈칸').replace(/\s/g, ''), it.status || '상태 없음'));
      var t1 = it.day1 || it.time1 ? (it.day1 || '?') + ' ' + (it.time1 || '') : '', t2 = it.day2 || it.time2 ? (it.day2 || '?') + ' ' + (it.time2 || '') : '';
      top.appendChild(el('span', 'ms__when', t1 ? t1 + (t2 ? ' · ' + t2 : '') : '요일 · 시간 없음'));
      if (it.class_label || it.class_kind) top.appendChild(el('span', 'ms__kind', it.class_label || it.class_kind));
      if (it.cycle_now) top.appendChild(el('span', 'ms__cycle', it.cycle_now + '회차'));
      top.appendChild(el('span', 'ms__more', st.open === it.member ? '닫기 ▴' : (it.why || !r.link ? '자세히 ▾' : '눌러서 고치기 ▾')));
      head.appendChild(top);
      if (it.memo) head.appendChild(el('span', 'ms__memo', '📝 ' + it.memo));
      head.setAttribute('aria-expanded', st.open === it.member ? 'true' : 'false');
      head.addEventListener('click', function () { st.open = st.open === it.member ? null : it.member; draw(); filter(); });
      c.appendChild(head);
      var s = stateLine(it.edit);
      if (s) c.appendChild(el('p', 'att__st ' + s[0], s[1]));
      if (gone(it.status) && it.reason_written === false && !(it.edit && it.edit.state === '대기')) {
        c.appendChild(el('p', 'ms__noreason', '⚠️ ' + it.status + ' 사유가 아직 없어요.'));
      }
      var bl = blanks(it);
      if (bl.length) c.appendChild(el('p', 'ms__noreason', '⚠️ ' + bl.join(' · ') + '이(가) 비어 있어요. 눌러서 채워 주세요.'));
      if (st.open === it.member) c.appendChild(form(it, r));
      return c;
    }

    function reasonBox(statusWord) {
      var b = el('div', 'ms__reason');
      b.appendChild(el('p', 'ms__reasont', '📌 ' + statusWord + ' 사유 (꼭 적어 주세요 · 시트 "퇴원·휴원 학생" 탭에 적혀요)'));
      var said = el('textarea'); said.rows = 3; said.maxLength = 500; said.placeholder = '예: 학업 때문에 잠깐 쉬고 싶다고 함';
      var guess = el('textarea'); guess.rows = 2; guess.maxLength = 500; guess.placeholder = '예: 흥미가 조금 줄어든 것 같음 (선택)';
      b.appendChild(field('학생(학부모)이 말한 이유 (필수)', said));
      b.appendChild(field('선생님 생각 (선택)', guess));
      return { box: b, said: said, guess: guess };
    }

    function send(it, r, changes, said, guess, lockEls, msgEl) {
      lockEls.forEach(function (x) { x.disabled = true; });
      var args = { p_member: it.member, p_changes: changes, p_said: said || null, p_guess: guess || null };
      if (opts.admin && r.teacher) args.p_teacher = r.teacher.id;
      call('student_profile_save', args).then(function (res) {
        if (!res || !res.ok) { lockEls.forEach(function (x) { x.disabled = false; }); msgEl.textContent = (res && res.error) || '저장하지 못했어요. 다시 눌러 주세요.'; return; }
        load();
      }, function () { lockEls.forEach(function (x) { x.disabled = false; }); msgEl.textContent = '인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.'; });
    }

    // 출생연도는 시트가 아니라 홈페이지가 원본 (원장님 2026-12-22): 누르면 바로 저장, 시트 반영을 기다리지 않아요
    function birthBox(it) {
      var b = el('div', 'ms__birthbox'), inp = el('input'), sv = btn('출생연도 저장', 'sys-btn ms__birthsave'), out = el('p', 'ms__msg');
      inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 4; inp.placeholder = '예) 2012'; inp.value = it.birth || '';
      out.setAttribute('role', 'status');
      function save() {
        var v = inp.value.trim();
        if (v && !/^(19|20)\d\d$/.test(v)) { out.textContent = '출생연도는 2012처럼 네 자리로 적어 주세요.'; inp.focus(); return; }
        if (v === String(it.birth || '')) { out.textContent = '바뀐 것이 없어요.'; return; }
        sv.disabled = true; out.textContent = '';
        call('member_birth_set', { p_member: it.member, p_year: v ? +v : null }).then(function (res) {
          sv.disabled = false;
          if (!res || !res.ok) { out.textContent = (res && res.error) || '저장하지 못했어요. 다시 눌러 주세요.'; return; }
          it.birth = res.birth;
          draw(); filter();
        }, function () { sv.disabled = false; out.textContent = '인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.'; });
      }
      sv.addEventListener('click', save);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
      b.appendChild(field('출생연도 (네 자리)', inp));
      b.appendChild(sv);
      b.appendChild(out);
      return b;
    }

    function form(it, r) {
      var f = el('div', 'ms__form');
      var ro = el('p', 'ms__ro');
      ro.textContent = '수강 ID ' + it.member + ' · 지금 회차 ' + (it.cycle_now || '—') + ' · 고정 요일 2 ' + (it.day2 || '—') + ' ' + (it.time2 || '') +
        (it.synced_at ? ' · 시트 기준 ' + when(it.synced_at) : '');
      f.appendChild(ro);
      f.appendChild(birthBox(it));
      if (it.why) { f.appendChild(el('p', 'att__note', it.why)); return f; }
      if (!r.link) { f.appendChild(el('p', 'att__note', '지금은 시트에서 고쳐 주세요.')); return f; }
      if (it.edit && it.edit.state === '대기') { f.appendChild(el('p', 'att__note', '앞의 변경이 반영된 뒤에 다시 고칠 수 있어요. 잠깐만 기다려 주세요.')); return f; }
      var msg = el('p', 'ms__msg'); msg.setAttribute('role', 'alert');

      // 이미 휴원 · 종료이고 사유가 없으면: 사유만 적기
      if (gone(it.status) && it.reason_written === false) {
        var rb = reasonBox(it.status);
        var rsave = btn('사유 적기', 'sys-btn ms__save');
        rsave.addEventListener('click', function () {
          var said = rb.said.value.trim();
          if (!said) { msg.textContent = '학생(학부모)이 말한 이유를 적어 주세요.'; rb.said.focus(); return; }
          send(it, r, {}, said, rb.guess.value.trim(), [rsave, rb.said, rb.guess], msg);
        });
        f.appendChild(rb.box); f.appendChild(rsave);
      }

      // 상태
      var nexts = it.status === '신규 등록' || it.status === '재원' ? ['휴원', '종료'] : it.status === '휴원' ? ['종료'] : [];
      var stSel = el('select');
      var keep = el('option', null, (it.status || '상태 없음') + ' (그대로)'); keep.value = ''; stSel.appendChild(keep);
      nexts.forEach(function (v) { var o = el('option', null, v + '(으)로 바꾸기'); o.value = v; stSel.appendChild(o); });
      var stNote = gone(it.status) ? '복귀(재원으로)는 관리자에게 말씀해 주세요.' : it.status === '확인 필요' ? '상태가 "확인 필요"예요. 관리자에게 말씀해 주세요.' : '';
      if (!nexts.length) stSel.disabled = true;
      var daySel = select(DAYS, it.day1, DAYS.indexOf(it.day1) < 0 ? '요일 고르기' : null);
      var timeSel = select(TIMES, it.time1, TIMES.indexOf(it.time1) < 0 ? '시간 고르기' : null);
      var kindSel = select(KINDS, it.class_kind, KINDS.indexOf(it.class_kind) < 0 ? '수업구분 고르기' : null);
      var memo = el('textarea'); memo.rows = 2; memo.maxLength = 300; memo.value = it.memo || ''; memo.placeholder = '선생님 → 관리자 전달 메모 (300자 안)';
      var grid = el('div', 'ms__grid');
      grid.appendChild(field('상태', stSel, stNote));
      grid.appendChild(field('고정 요일 1', daySel));
      grid.appendChild(field('시작시간 1', timeSel));
      grid.appendChild(field('수업구분', kindSel, it.class_kind ? '바꾸면 관리자에게 알림이 가요 (급여 단가)' : ''));
      f.appendChild(grid);
      f.appendChild(field('메모', memo));
      f.appendChild(el('p', 'ms__fn', '주 2회 변경(고정 요일 2)은 관리자에게 말씀해 주세요.'));
      var rbox = reasonBox('');
      rbox.box.hidden = true;
      stSel.addEventListener('change', function () {
        rbox.box.hidden = !stSel.value;
        rbox.box.querySelector('.ms__reasont').textContent = '📌 ' + stSel.value + ' 사유 (꼭 적어 주세요 · 시트 "퇴원·휴원 학생" 탭에 적혀요)';
      });
      f.appendChild(rbox.box);
      var save = btn('저장', 'sys-btn ms__save');
      save.addEventListener('click', function () {
        msg.textContent = '';
        var ch = {};
        if (stSel.value) ch.status = stSel.value;
        if (daySel.value && daySel.value !== (it.day1 || '')) ch.day1 = daySel.value;
        if (timeSel.value && timeSel.value !== (it.time1 || '')) ch.time1 = timeSel.value;
        if (kindSel.value && kindSel.value !== (it.class_kind || '')) ch.class_kind = kindSel.value;
        if (memo.value.trim() !== (it.memo || '').trim()) ch.memo = memo.value.trim();
        if (!Object.keys(ch).length) { msg.textContent = '바뀐 것이 없어요.'; return; }
        var said = '', guess = '';
        if (ch.status) {
          said = rbox.said.value.trim(); guess = rbox.guess.value.trim();
          if (!said) { msg.textContent = '학생(학부모)이 말한 이유를 적어 주세요.'; rbox.said.focus(); return; }
          // 마지막 수업 출석을 먼저 (원장님 2026-12-09): 종료 · 휴원으로 바뀐 뒤엔 그 학생 출석이 시트에 안 들어가요
          if (!window.confirm('⚠️ 오늘(또는 마지막) 수업 출석을 먼저 눌렀나요?\n종료 · 휴원으로 바꾼 뒤에는 그 학생 출석이 시트에 들어가지 않아요.\n\n출석을 이미 눌렀으면 [확인], 아직이면 [취소]를 누르고 "✅ 오늘 수업 · 출석"에서 먼저 눌러 주세요.')) return;
          if (!window.confirm((it.name || it.member) + ' 학생을 ' + ch.status + '(으)로 바꿉니다. 맞나요?')) return;
        }
        if (ch.class_kind && it.class_kind) {
          if (!window.confirm('수업구분을 ' + it.class_kind + ' → ' + ch.class_kind + '(으)로 바꿉니다. 급여 단가가 달라질 수 있어서 관리자에게 알림이 가요. 맞나요?')) return;
        }
        send(it, r, ch, said, guess, [save, stSel, daySel, timeSel, kindSel, memo, rbox.said, rbox.guess], msg);
      });
      f.appendChild(msg);
      f.appendChild(save);
      return f;
    }

    wrap.appendChild(el('p', 'sys-note', '불러오는 중…'));
    load();
    return { reload: load };
  }
  window.LeeshMyStudents = { render: render };
})();
