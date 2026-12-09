/* 선생님 출석 버튼 · "오늘 수업" (원장님 2026-12-05): 선생님 화면 · 관리자 화면이 같이 씀.
   버튼(출석 · 결석 · 딜레이, 잘못 누르면 작은 "잘못 눌렀어요(취소)")을 누르면 서버 lesson_attendance 에 저장 → 학생관리 쪽이 가져가 시트 '수업기록'에 적고 결과를 돌려줌.
   LeeshAttendance.render(box, call, { admin: true }) — call(fn, args) → Promise<{ ok, … }> */
(function () {
  // 원장님 2026-12-05: 버튼은 출석 · 결석 · 딜레이 셋 (지각은 출석 + 메모), 취소는 작은 링크로만. 저장 값 · 시트 약속은 그대로
  var ATT = [['출석', '출석'], ['결석', '결석'], ['딜레이', '딜레이']];
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls) { var b = el('button', cls || 'sys-link', text); b.type = 'button'; return b; }
  function label(a) { return a; }
  function hm(m) { return m == null ? '' : (m / 60 | 0) + ':' + ('0' + m % 60).slice(-2); }
  function dayText(iso) { var p = iso.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return (+p[1]) + '/' + (+p[2]) + ' (' + WD[d.getUTCDay()] + ')'; }
  function addDay(iso, n) { var p = iso.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return d.toISOString().slice(0, 10); }

  function render(box, call, opts) {
    opts = opts || {};
    var st = { day: '', teacher: null, data: null, timer: 0, gen: 0 };
    box.textContent = '';
    var wrap = el('div', 'att');
    box.appendChild(wrap);

    function load(day) {
      if (day != null) st.day = day;
      var gen = ++st.gen;
      var args = { p_day: st.day || null };
      if (opts.admin && st.teacher) args.p_teacher = st.teacher;
      return call('lesson_attendance_view', args).then(function (r) {
        if (gen !== st.gen) return;
        st.data = r; draw();
      }, function () { if (gen === st.gen) { wrap.textContent = ''; wrap.appendChild(el('p', 'att__err', '인터넷 연결이 잠깐 끊겼어요. 다시 열어 주세요.')); } });
    }

    function statusLine(holder) {
      call('admin_attendance_status', {}).then(function (s) {
        holder.textContent = '';
        if (!s || !s.ok) { holder.appendChild(el('span', null, (s && s.error) || '연결 상태를 못 불러왔어요.')); return; }
        var t = (s.on ? '🟢 연결 켜짐' : '⚪ 연결 꺼짐 (선생님 화면은 "시트에 직접 적어 주세요")') +
          ' · 대기 ' + s.pending + '건 · 확인 필요 ' + s.check + '건 · 마지막 반영 ' + (s.last_synced ? when(s.last_synced) : '아직 없음') +
          (s.profile_pending != null ? ' / 학생 정보(내 학생) 대기 ' + s.profile_pending + '건 · 확인 필요 ' + s.profile_check + '건' : '') +
          (s.payment_students != null ? ' / 결제 자료 받은 시각 ' + (s.payment_generated ? when(s.payment_generated) : '아직 없음') : '') +
          (s.payment_action_pending != null ? ' / 입금 등록 대기 ' + s.payment_action_pending + '건 · 확인 필요 ' + s.payment_action_check + '건' : '');
        holder.appendChild(el('span', null, t));
        var again = btn('다시 보내기', 'sys-link att__again');
        again.addEventListener('click', function () {
          again.disabled = true;
          call('admin_attendance_ping', {}).then(function (r) {
            again.disabled = false;
            again.textContent = r && r.ok ? '보냈어요 ✓' : ((r && r.error) || '못 보냈어요');
            setTimeout(function () { again.textContent = '다시 보내기'; }, 2500);
          });
        });
        holder.appendChild(again);
      });
    }
    function when(iso) {
      var k = new Date(new Date(iso).getTime() + 9 * 36e5);
      return (k.getUTCMonth() + 1) + '/' + k.getUTCDate() + ' ' + k.getUTCHours() + ':' + ('0' + k.getUTCMinutes()).slice(-2);
    }

    function draw() {
      clearTimeout(st.timer);
      var r = st.data;
      wrap.textContent = '';
      if (opts.admin) { var sl = el('p', 'att__status'); wrap.appendChild(sl); statusLine(sl); }
      if (!r || !r.ok) { wrap.appendChild(el('p', 'att__err', (r && r.error) || '불러오지 못했어요.')); return; }
      if (opts.admin && (r.teachers || []).length) {
        var pick = el('label', 'att__pick');
        pick.appendChild(el('span', null, '선생님 '));
        var sel = el('select');
        r.teachers.forEach(function (t) { var o = el('option', null, t.name); o.value = t.id; sel.appendChild(o); });
        sel.value = r.teacher ? r.teacher.id : r.teachers[0].id;
        sel.addEventListener('change', function () { st.teacher = +sel.value; load(); });
        pick.appendChild(sel);
        pick.appendChild(el('small', null, ' 반 화면을 보고 대신 눌러요 (시트에는 "관리자"가 눌렀다고 가요)'));
        wrap.appendChild(pick);
      }
      if (!r.enabled) { wrap.appendChild(el('p', 'att__off', '아직 이 반은 출석 버튼을 쓰지 않아요. 수업기록은 시트에 직접 적어 주세요.')); return; }
      if (!r.link) wrap.appendChild(el('p', 'att__off', '⏸ 지금은 시트에 직접 적어 주세요. (출석 버튼이 잠깐 꺼져 있어요)'));
      if (r.trial) wrap.appendChild(el('p', 'att__trial', '🧪 지금은 시험 중이라 정해진 학생만 보여요.'));

      // 날짜 넘기기
      var nav = el('div', 'att__nav');
      var prev = btn('◀', 'sys-link att__arrow'), next = btn('▶', 'sys-link att__arrow');
      prev.setAttribute('aria-label', '전날'); next.setAttribute('aria-label', '다음 날');
      var lab = el('b', 'att__day', dayText(r.day) + (r.day === r.today ? ' · 오늘' : ''));
      var inp = el('input'); inp.type = 'date'; inp.value = r.day; inp.max = r.today; inp.className = 'att__date';
      prev.addEventListener('click', function () { load(addDay(r.day, -1)); });
      next.addEventListener('click', function () { load(addDay(r.day, 1)); });
      next.disabled = r.day >= r.today;
      inp.addEventListener('change', function () { if (inp.value) load(inp.value); });
      nav.appendChild(prev); nav.appendChild(lab); nav.appendChild(next); nav.appendChild(inp);
      if (r.day !== r.today) { var tb = btn('오늘로', 'sys-link'); tb.addEventListener('click', function () { load(''); }); nav.appendChild(tb); }
      wrap.appendChild(nav);
      wrap.appendChild(el('p', 'att__hint', '출석 · 결석은 회차가 줄고, 딜레이는 줄지 않아요. 늦게 온 날은 출석을 누르고 메모에 적어 주세요. 잘못 눌렀으면 아래 작은 "잘못 눌렀어요(취소)"를 눌러요 (기록은 지워지지 않아요).'));
      if (r.why) wrap.appendChild(el('p', 'att__why', r.why));

      var list = el('div', 'att__list');
      var items = r.items || [];
      if (!items.length) list.appendChild(el('p', 'att__empty', '이날 내 수업이 없어요.' + (r.why ? '' : ' 예약에 없던 수업은 아래 "+ 수업 추가"로 넣어요.')));
      var pending = false;
      items.forEach(function (it) { list.appendChild(card(it, r)); if (it.att && !it.att.synced) pending = true; });
      wrap.appendChild(list);
      if (!r.why && r.link && (r.students || []).length) wrap.appendChild(addForm(r));
      // 시트에 들어갈 때까지 저절로 새로 고침
      if (pending && document.body.contains(wrap)) st.timer = setTimeout(function () { if (document.body.contains(wrap)) load(); }, 8000);
    }

    function stateText(a) {
      if (!a) return null;
      if (!a.synced) {
        var late = Date.now() - Date.parse(a.updated_at) > 120000;
        return ['att__st--wait', late ? '⏳ 조금 늦어지고 있어요. 닫아도 기록은 들어가요.' : '⏳ 보내는 중…'];
      }
      if (a.state === '기록됨') return ['att__st--ok', '✅ 기록됨' + (a.cycle ? ' · ' + a.cycle + '회차' : '')];
      if (a.state === '시트에 이미 있음') return ['att__st--dup', '📄 시트에 이미 있음' + (a.cycle ? ' · ' + a.cycle + '회차' : '')];
      // 시트 학생 목록에 없는 학생 (종료 · 퇴원으로 막 바뀐 경우 등) → 쉬운 말로 (원장님 2026-12-09)
      if (/데이터 확인 규칙|학생 목록에 없/.test(a.message || '')) return ['att__st--chk', '⚠️ 시트에 안 들어갔어요: 시트 학생 목록에 없는 학생이에요 (종료 · 퇴원으로 바뀌었을 수 있어요). 시트 \'수업기록\'에 직접 적어 주세요.'];
      return ['att__st--chk', '⚠️ 확인 필요' + (a.message ? ': ' + a.message : '')];
    }

    function card(it, r) {
      var a = it.att, c = el('article', 'att__card' + (it.why ? ' is-off' : '') + (a ? ' is-done' : ''));
      var h = el('div', 'att__top');
      h.appendChild(el('b', 'att__time', it.start != null ? hm(it.start) + '~' + hm(it.end) : '추가한 수업'));
      h.appendChild(el('span', 'att__name', it.name || it.member));
      if (it.member) h.appendChild(el('span', 'att__id', it.member));
      h.appendChild(el('span', 'att__kind att__kind--' + it.kind, it.kind));
      if (it.room) h.appendChild(el('span', 'att__room', it.room));
      c.appendChild(h);
      // 지난 수업 날짜 · 지금 회차 (회차는 시트 기준)
      var inf = it.info || {}, sub = el('div', 'att__info');
      sub.appendChild(el('span', null, inf.last_day ? '지난 수업 ' + dayText(inf.last_day) + ' ' + inf.last_att : '지난 수업 기록 없음'));
      sub.appendChild(el('span', 'att__cyc', inf.cycle != null && inf.cycle !== '' ? '지금 ' + inf.cycle + '회차' : '회차 정보 없음'));
      c.appendChild(sub);
      var s = stateText(a);
      if (s) c.appendChild(el('p', 'att__st ' + s[0], (a ? '[' + label(a.attendance) + '] ' : '') + s[1]));
      if (it.why) { c.appendChild(el('p', 'att__note', it.why)); return c; }
      if (!r.link) return c;
      var memo = el('input', 'att__memo'); memo.type = 'text'; memo.maxLength = 200; memo.placeholder = '메모 (선택)'; memo.value = a ? a.memo || '' : '';
      var row = el('div', 'att__btns');
      var undo = null;
      function lock(on) { row.querySelectorAll('button').forEach(function (y) { y.disabled = on; }); if (undo) undo.disabled = on; }
      function press(val, text, ask) {
        var m = memo.value.trim();
        if (ask && !window.confirm(ask)) return;
        if (!ask && a && (a.attendance !== val || (a.memo || '') !== m)) {
          if (!window.confirm(it.name + ' ' + dayText(r.day) + ' 수업을 "' + text + '"(으)로 고칠까요?')) return;
        }
        lock(true);
        var args = { p_attendance: val, p_memo: m };
        if (a && a.id && !it.booking) { args.p_booking = null; args.p_day = null; args.p_id = a.id; }
        else { args.p_booking = it.booking; args.p_day = r.day; }
        if (opts.admin && r.teacher) args.p_teacher = r.teacher.id;
        call('lesson_attendance_set', args).then(function (res) {
          if (!res || !res.ok) { lock(false); window.alert((res && res.error) || '저장하지 못했어요. 다시 눌러 주세요.'); return; }
          load();
        }, function () { lock(false); window.alert('인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.'); });
      }
      ATT.forEach(function (x) {
        var b = btn(x[1], 'att__b att__b--' + x[1] + (a && a.attendance === x[0] ? ' is-on' : ''));
        b.addEventListener('click', function () { press(x[0], x[1]); });
        row.appendChild(b);
      });
      // 잘못 누른 수업 되돌리기 = 작은 링크로 "취소" 저장 (이미 누른 수업에만)
      if (a && a.attendance !== '취소') {
        undo = btn('잘못 눌렀어요(취소)', 'sys-link att__undo');
        undo.addEventListener('click', function () {
          press('취소', '취소', it.name + ' ' + dayText(r.day) + ' 수업을 "잘못 눌렀어요(취소)"로 되돌릴까요?\n시트에는 취소로 들어가고, 회차는 줄지 않아요.');
        });
      }
      c.appendChild(row);
      c.appendChild(memo);
      if (undo) c.appendChild(undo);
      return c;
    }

    function addForm(r) {
      var d = el('details', 'att__add');
      d.appendChild(el('summary', null, '+ 수업 추가 (예약에 없던 수업)'));
      var f = el('div', 'att__addf');
      var who = el('select'); r.students.forEach(function (m) { var o = el('option', null, m.name + ' (' + m.id + ')'); o.value = m.id; who.appendChild(o); });
      var kind = el('select'); ['정규', '보강', '기타'].forEach(function (k) { var o = el('option', null, k); o.value = k; kind.appendChild(o); });
      var memo = el('input', 'att__memo'); memo.type = 'text'; memo.maxLength = 200; memo.placeholder = '메모 (선택)';
      function lbl(t, e) { var l = el('label', 'att__f'); l.appendChild(el('span', null, t)); l.appendChild(e); return l; }
      f.appendChild(lbl('학생', who)); f.appendChild(lbl('구분', kind));
      f.appendChild(el('p', 'att__note', dayText(r.day) + ' 수업으로 넣어요. 날짜를 바꾸려면 위에서 날짜를 먼저 골라 주세요.'));
      var row = el('div', 'att__btns');
      ATT.forEach(function (x) {
        var b = btn(x[1], 'att__b att__b--' + x[1]);
        b.addEventListener('click', function () {
          var name = who.options[who.selectedIndex] ? who.options[who.selectedIndex].textContent.replace(/ \([^)]*\)$/, '') : '';
          if (!window.confirm(name + ' ' + dayText(r.day) + ' ' + kind.value + ' 수업을 "' + x[1] + '"(으)로 넣을까요?')) return;
          row.querySelectorAll('button').forEach(function (y) { y.disabled = true; });
          var args = { p_member: who.value, p_day: r.day, p_kind: kind.value, p_attendance: x[0], p_memo: memo.value.trim() };
          if (opts.admin && r.teacher) args.p_teacher = r.teacher.id;
          call('lesson_attendance_add', args).then(function (res) {
            if (!res || !res.ok) { row.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); window.alert((res && res.error) || '넣지 못했어요.'); return; }
            load();
          }, function () { row.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); window.alert('인터넷 연결이 잠깐 끊겼어요. 다시 눌러 주세요.'); });
        });
        row.appendChild(b);
      });
      f.appendChild(row); f.appendChild(memo);
      d.appendChild(f);
      return d;
    }

    wrap.appendChild(el('p', 'sys-note', '불러오는 중…'));
    load('');
    return { reload: load };
  }
  window.LeeshAttendance = { render: render };
})();
