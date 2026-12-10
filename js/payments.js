/* 결제 현황 (원장님 2026-12-08 · 1단계 = 보기만): 관리자 화면만 씀.
   시트가 원본. 학생관리 쪽이 sheet_sync_payments 로 보낸 값을 그대로 보여 줌 (상태 · 표시 · 기준일을 여기서 다시 계산하지 않음).
   2단계 ① 입금 등록 (원장님 2026-12-09 "출석처럼 · 입금 등록부터 · 반드시 관리자가 한 번 더 확인"): 들어온 돈(미등록) 줄의 [등록] →
   확인 창(입금 묶기 · 학생 · 금액 · 결제수단) → "마지막 확인" 화면에서 [네, 등록합니다]를 눌러야 요청(payment_action_request)이 감.
   홈페이지는 요청만 쌓고 시트 창구가 가져가서 등록 → 결과(등록됨 / 확인 필요 + 사유).
   2단계 ②③④ (같은 날 밤): 수강료 아님 · 이 학생 입금자로 등록 · 카드 청구서 보내기/파기 · 현금영수증 발급 — 모두 ask2() 두 번 확인 → payment_action_make(kind, args).
   켜 둔 기능(register.kinds)의 버튼만 보임 · 맨 아래 "⚙️ 버튼 켜고 끄기".
   ⑤ 현장결제 등록 (2026-12-10): 학원에서 직접 받은 결제(카드 단말기 · 현금) — 결제 받을 학생 · 첫 결제 전 신규 학생 줄의 [현장결제 등록] → ask2() 두 번 확인 → payment_action_make('onsite_register', {member_id, amount, paid_date}).
   LeeshPayments.render(box, call) — call(fn, args) → Promise<{ ok, … }> */
(function () {
  var NOTICE = { '01': '계좌이체 안내', '02': '계좌이체 다시 안내', '07': '카드 안내', '08': '카드 다시 안내' };
  var KIND = { deposit_register: '입금 등록', deposit_dismiss: '수강료 아님', payer_register: '입금자 등록', bill_send: '청구서 보내기', bill_destroy: '청구서 파기', receipt_issue: '현금영수증 발급', onsite_register: '현장결제 등록' };
  var STALE_MIN = 40; // 시트가 5분마다 보고 30분마다는 꼭 보내서 최대 35분쯤 → 40분 넘으면 주황 (2026-12-08 학생관리 쪽 안내)
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls) { var b = el('button', cls || 'sys-chip', text); b.type = 'button'; return b; }
  function won(n) { return n == null || n === '' ? '-' : Number(n).toLocaleString('ko-KR') + '원'; }
  function kst(iso) { return new Date(new Date(iso).getTime() + 9 * 36e5); }
  function md(day) { if (!day) return ''; var p = String(day).slice(0, 10).split('-'); return Number(p[1]) + '/' + Number(p[2]); }
  function mdhm(iso) {
    if (!iso) return '';
    var k = kst(iso);
    return (k.getUTCMonth() + 1) + '/' + k.getUTCDate() + ' ' + k.getUTCHours() + ':' + ('0' + k.getUTCMinutes()).slice(-2);
  }
  function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
  // 이름 옆에는 항상 수강 ID (같은 이름 학생이 있어서)
  function who(x, idKey) {
    var id = x[idKey || 'id'], s = el('span', 'pay__who');
    if (!id) { s.appendChild(el('span', 'pay__unk', '학생 모름')); return s; }
    s.appendChild(el('b', null, x.known ? (x.name || id) : '(명단에 없음)'));
    s.appendChild(el('span', 'pay__id', id));
    return s;
  }
  function cyc(x) { return x.cycle_now == null ? '' : x.cycle_now + '/' + (x.cycle_total == null ? '?' : x.cycle_total); }
  function tags(flags) {
    var w = el('span', 'pay__flags');
    (flags || []).forEach(function (f) { w.appendChild(el('span', 'pay__flag', f)); });
    return w;
  }
  function cell(label, node, cls) {
    var c = el('div', 'pay__c' + (cls ? ' ' + cls : '') + (node === '-' ? ' is-empty' : ''));
    c.setAttribute('data-l', label);
    if (typeof node === 'string') c.textContent = node; else if (node) c.appendChild(node);
    return c;
  }

  function render(box, call) {
    var st = { data: null, view: 'todo', timer: 0, gen: 0, first: true, teacher: '', state: '', q: '', q2: '', more: 100 };
    box.innerHTML = '';
    var wrap = el('div', 'pay'); box.appendChild(wrap);
    wrap.appendChild(el('p', 'sys-note', '불러오는 중…'));

    function load(silent) {
      var g = ++st.gen;
      call('payment_board', { p_log: st.first }).then(function (r) {
        if (g !== st.gen || !wrap.isConnected) return;
        st.first = false;
        if (!r || !r.ok) {
          if (silent && st.data) return; // 저절로 새로 고침이 잠깐 실패하면 보던 화면 그대로
          wrap.innerHTML = '';
          wrap.appendChild(el('p', 'sys-msg is-error', (r && r.error) || '불러오지 못했어요.'));
          var again = btn('다시 불러오기', 'sys-btn'); again.addEventListener('click', function () { load(); }); wrap.appendChild(again);
          return;
        }
        st.data = r; draw();
      });
    }
    clearInterval(box._payTimer);
    box._payTimer = setInterval(function () {
      if (!wrap.isConnected) { clearInterval(box._payTimer); return; }
      if (!document.hidden && wrap.offsetParent !== null) load(true);
    }, 60000);

    function head(d) {
      var h = el('div', 'pay__head');
      if (!d.generated_at) { h.appendChild(el('span', 'pay__sync', '아직 시트에서 받은 자료가 없어요.')); return h; }
      var mins = Math.max(0, Math.round((Date.now() - Date.parse(d.generated_at)) / 60000));
      var ago = mins < 1 ? '방금' : mins < 60 ? mins + '분 전' : mins < 1440 ? Math.floor(mins / 60) + '시간 ' + (mins % 60) + '분 전' : Math.floor(mins / 1440) + '일 전';
      h.appendChild(el('span', 'pay__sync', '시트에서 받은 시각 · ' + mdhm(d.generated_at) + ' · ' + ago));
      if (mins > STALE_MIN) { h.classList.add('is-stale'); h.appendChild(el('b', 'pay__stale', '자료가 오래됐어요 · 시트를 확인해 주세요')); }
      var re = btn('새로 고침', 'sys-link'); re.addEventListener('click', function () { load(); }); h.appendChild(re);
      return h;
    }

    // ① 오늘 처리할 것
    function card(main, sub, right, cls) {
      var c = el('div', 'pay__card' + (cls ? ' ' + cls : ''));
      var body = el('div', 'pay__cardbody');
      var l1 = el('div', 'pay__l1'); main.forEach(function (n) { if (n) l1.appendChild(typeof n === 'string' ? el('span', null, n) : n); }); body.appendChild(l1);
      if (sub && sub.length) { var l2 = el('div', 'pay__l2'); sub.forEach(function (n) { if (n) l2.appendChild(typeof n === 'string' ? el('span', null, n) : n); }); body.appendChild(l2); }
      c.appendChild(body);
      var r = el('div', 'pay__right'); if (right) r.appendChild(right);
      var act = el('div', 'pay__act'); r.appendChild(act); // 2단계 버튼 자리
      c.appendChild(r);
      c._act = act;
      return c;
    }
    function group(title, note, cards) {
      var g = el('section', 'pay__grp');
      var t = el('h4', 'pay__gt', title); t.appendChild(el('span', 'pay__gn', cards.length + '건')); g.appendChild(t);
      if (note) g.appendChild(el('p', 'pay__gnote', note));
      cards.forEach(function (c) { g.appendChild(c); });
      return g;
    }
    function depCard(x, kind) {
      var amt = el('b', 'pay__amt', won(x.amount));
      var sub = [];
      if (x.member_id) {
        sub.push(who({ id: x.member_id, name: x.name, known: x.known }));
        if (x.teacher) sub.push(x.teacher);
        if (cyc(x)) sub.push('지금 ' + cyc(x) + '회차');
        if (x.member_match === '참고') sub.push(el('span', 'pay__flag pay__flag--warn', '이름이 비슷함 · 확인'));
        if (kind === 'new' && x.default_amount != null && x.amount != null && Number(x.default_amount) !== Number(x.amount)) {
          var diff = Number(x.amount) - Number(x.default_amount);
          sub.push(el('span', 'pay__diff', '기본 금액 ' + won(x.default_amount) + '과 ' + (diff > 0 ? '+' : '−') + won(Math.abs(diff)) + ' 차이'));
        }
      }
      if (x.note) sub.push(el('span', 'pay__note', x.note));
      var c = card([el('span', 'pay__dep', x.depositor || '(입금자 없음)'), amt, el('span', 'pay__time', mdhm(x.deposited_at))], sub);
      if (x.state === '미등록') regArea(c, x);
      return c;
    }
    // 입금 등록: 이 입금 줄의 가장 최근 요청 상태 + [등록] 버튼
    function lastAction(depId) {
      var a = (st.data.actions || []).filter(function (y) { return (y.deposit_ids || []).indexOf(depId) >= 0; });
      return a.length ? a[0] : null; // 서버가 최근 순으로 줌
    }
    function has(k) { return (((st.data || {}).register || {}).kinds || []).indexOf(k) >= 0; }
    function isDone(x) { return ['등록됨', '이미 등록됨', '완료', '이미 처리됨'].indexOf(x) >= 0; }
    // 요청 상태 한 줄 (처리 중 / 안 됨 + 사유). 처리 중이면 true
    function statusLine(c, a) {
      if (!a) return false;
      var body = c.querySelector('.pay__cardbody'), name = KIND[a.kind] || '요청';
      if (a.state === '대기') {
        c._act.appendChild(el('span', 'pay__wait', '⏳ ' + name + ' 요청 중…'));
        body.appendChild(el('p', 'pay__actmsg', '처리 중이에요 · 길면 3~4분 걸릴 수 있어요. 닫아도 진행돼요.'));
        return true;
      }
      if (a.state === '확인 필요') {
        body.appendChild(el('p', 'pay__actmsg pay__actmsg--bad', '⚠️ ' + name + ' 안 됐어요: ' + (a.message || '시트에서 확인해 주세요')));
        c.classList.add('is-check');
      } else if (isDone(a.state) && a.kind !== 'deposit_register') {
        body.appendChild(el('p', 'pay__actmsg pay__actmsg--ok', '✅ ' + name + ' ' + a.state + (a.message ? ' · ' + a.message : '')));
      }
      return false;
    }
    function regArea(c, x) {
      var a = lastAction(x.id), act = c._act;
      if (statusLine(c, a)) return;
      if (has('deposit_register')) {
        var b = btn(a && a.kind === 'deposit_register' && a.state === '확인 필요' ? '다시 시도' : '등록', 'sys-btn pay__regbtn');
        b.addEventListener('click', function () { confirmBox(x); });
        act.appendChild(b);
      }
      var more = el('div', 'pay__more');
      if (has('deposit_dismiss')) { var b1 = btn('수강료 아님', 'sys-link'); b1.addEventListener('click', function () { dismissBox(x); }); more.appendChild(b1); }
      if (has('payer_register') && x.member_match !== '단일') { var b2 = btn('이 학생 입금자로 등록', 'sys-link'); b2.addEventListener('click', function () { payerBox(x); }); more.appendChild(b2); }
      if (more.children.length) c.querySelector('.pay__cardbody').appendChild(more);
    }
    function lastBy(test) { var a = (st.data.actions || []).filter(test); return a.length ? a[0] : null; }
    // ③ 카드 청구서: 결제 받을 학생 · 곧 마감 줄
    function billArea(c, x) {
      var a = lastBy(function (y) { return (y.kind === 'bill_send' || y.kind === 'bill_destroy') && y.member_id === x.id; });
      if (statusLine(c, a)) return;
      if (x.bill_state === '미결제') {
        if (!has('bill_destroy')) return;
        var d1 = btn('청구서 파기', 'sys-btn pay__regbtn pay__regbtn--soft'); d1.addEventListener('click', function () { billDestroyBox(x); }); c._act.appendChild(d1);
      } else if (has('bill_send')) {
        var s1 = btn('청구서 보내기', 'sys-btn pay__regbtn'); s1.addEventListener('click', function () { billSendBox(x); }); c._act.appendChild(s1);
      }
    }
    // ⑤ 현장결제 등록: 결제가 필요한 학생(회차를 다 채움) · 첫 결제 전 신규 학생 · (시험 때) 시험 학생
    function isNewUnpaid(x) { return x.status === '신규 등록' && !Number(x.cycle_now) && !x.last_paid_on; }
    function onsiteOk(x) {
      if (x.pay_state === '대상 아님') return false;
      if (x.cycle_now != null && x.cycle_total != null && Number(x.cycle_now) >= Number(x.cycle_total)) return true;
      return x.pay_state === '결제 요청 필요' || isNewUnpaid(x);
    }
    // 처리 중이면 true (그 줄의 다른 버튼은 그리지 않음)
    function onsiteArea(c, x, force) {
      var a = lastBy(function (y) { return y.kind === 'onsite_register' && y.member_id === x.id; });
      if (a && a.state === '대기') { statusLine(c, a); return true; }
      if (a && a.state === '확인 필요') statusLine(c, a);
      if (!has('onsite_register') || !(force || onsiteOk(x))) return false;
      // 같은 학생의 입금 등록이 처리 중이면 기다림 (서버도 막음)
      if (lastBy(function (y) { return y.kind === 'deposit_register' && y.member_id === x.id && y.state === '대기'; })) return false;
      var b = btn(a && a.state === '확인 필요' ? '현장결제 다시 시도' : '현장결제 등록', 'sys-btn pay__regbtn pay__regbtn--site');
      b.addEventListener('click', function () { onsiteBox(x); });
      c._act.appendChild(b);
      return false;
    }
    function onsiteBox(x) {
      var today = String(st.data.today).slice(0, 10);
      var minDay = new Date(Date.parse(today + 'T00:00:00Z') - 45 * 864e5).toISOString().slice(0, 10);
      var amt = x.default_amount != null ? String(x.default_amount) : '', day = today;
      function num() { return Number(String(amt).replace(/[^0-9]/g, '')); }
      function dayText(d) { var w = ['일', '월', '화', '수', '목', '금', '토'][new Date(d + 'T00:00:00Z').getUTCDay()]; return Number(d.slice(5, 7)) + '월 ' + Number(d.slice(8, 10)) + '일 (' + w + ')' + (d === today ? ' · 오늘' : ''); }
      function dayBad() { return !/^\d{4}-\d{2}-\d{2}$/.test(day) ? '결제일을 골라 주세요.' : day > today ? '결제일은 오늘까지만 고를 수 있어요 (내일 이후는 안 돼요).' : day < minDay ? '결제일이 45일보다 오래됐어요. 시트에서 등록해 주세요.' : ''; }
      // 동명이인이 있어서 선생님 이름을 이름 바로 옆에 크게
      function stuNode() {
        var w = el('div', 'pay__mstu');
        w.appendChild(el('b', 'pay__mstuname', (x.name || '(명단에 없음)') + ' (' + x.id + ')'));
        w.appendChild(el('b', 'pay__mstut', x.teacher ? x.teacher + ' 선생님' : '담당 없음'));
        var bits = []; if (x.class_label) bits.push(x.class_label); if (cyc(x)) bits.push(cyc(x) + '회차');
        if (bits.length) w.appendChild(el('small', 'pay__mhint', bits.join(' · ')));
        return w;
      }
      var hasDep = (x.flags || []).indexOf('입금 들어옴') >= 0;
      ask2({ title: '🏫 현장결제 등록',
        top: hasDep ? ['💰 이 학생 이름으로 들어온 입금이 있어요 → 통장 입금이면 이 창을 닫고 "입금 등록"으로 해 주세요.'] : [],
        draw: function (row, redraw) {
          row('학생', stuNode());
          var w = el('div'), i = el('input', 'pay__msel pay__mnum'); i.type = 'text'; i.inputMode = 'numeric'; i.value = amt ? Number(amt).toLocaleString('ko-KR') : ''; i.placeholder = '금액 (숫자만)';
          var hint = el('small', 'pay__mhint', '');
          function show() { var n = num(); hint.textContent = n ? won(n) + (x.default_amount != null && n !== Number(x.default_amount) ? ' · 기본 금액 ' + won(x.default_amount) + '과 달라요' : '') : '10,000원 ~ 3,000,000원'; hint.className = 'pay__mhint' + (n && x.default_amount != null && n !== Number(x.default_amount) ? ' pay__mhint--warn' : ''); }
          i.addEventListener('input', function () { amt = i.value.replace(/[^0-9]/g, ''); show(); });
          i.addEventListener('change', redraw);
          w.appendChild(i); w.appendChild(hint); show();
          row('금액', w);
          var w2 = el('div'), dI = el('input', 'pay__msel'); dI.type = 'date'; dI.min = minDay; dI.max = today; dI.value = day;
          var h2 = el('small', 'pay__mhint', /^\d{4}-\d{2}-\d{2}$/.test(day) ? dayText(day) + ' · 돈을 받은 날' : '돈을 받은 날');
          dI.addEventListener('change', function () { day = dI.value; redraw(); });
          w2.appendChild(dI); w2.appendChild(h2);
          row('결제일', w2);
        },
        notes: ['통장으로 들어온 돈이면 이 버튼이 아니라 "입금 등록"을 써 주세요. 이 버튼은 학원에서 직접 받은 결제(카드 단말기 · 현금)용이에요.',
                '등록하면 결제 이력에 한 줄(현장결제)이 생기고 새 회차가 시작됩니다. 되돌리려면 원장님께 알려 주세요.']
          .concat(x.bill_state === '미결제' ? ['!⚠️ 미결제 카드 청구서가 남아 있어요 · 등록 뒤 청구서를 파기해야 학부모가 또 결제하지 않아요.'] : []),
        block: function () {
          var n = num();
          if (!n || n < 10000 || n > 3000000) return '금액은 10,000원 ~ 3,000,000원 사이로 적어 주세요.';
          return dayBad();
        },
        final: function () {
          return { who: (x.name || '(명단에 없음)') + ' (' + x.id + ') · ' + (x.teacher ? x.teacher + ' 선생님' : '담당 없음'), big: won(num()) + ' · 현장결제',
            lines: ['결제일 ' + dayText(day)], warns: x.bill_state === '미결제' ? ['⚠️ 미결제 카드 청구서가 남아 있어요 · 등록 뒤 꼭 파기해 주세요.'] : [],
            ask: '이 내용으로 등록할까요? 누르면 결제 이력이 생기고 새 회차가 시작돼요.', go: '네, 등록합니다' };
        },
        sending: '시트에 적는 중…',
        send: function () { return make('onsite_register', { member_id: x.id, amount: num(), paid_date: day }); } });
    }
    // 등록은 됐는데 미결제 청구서가 남은 학생 (시트가 ⚠ 를 붙여 돌려줌) → 청구서를 파기할 때까지 눈에 띄게
    function onsiteWarn(d) {
      var byId = {}; (d.students || []).forEach(function (s) { byId[s.id] = s; });
      var seen = {}, list = (d.actions || []).filter(function (a) {
        if (a.kind !== 'onsite_register' || !isDone(a.state) || String(a.message || '').indexOf('⚠') < 0 || seen[a.member_id]) return false;
        seen[a.member_id] = 1;
        var s = byId[a.member_id]; return !s || s.bill_state === '미결제';
      });
      if (!list.length) return null;
      var al = el('div', 'pay__alert');
      al.appendChild(el('b', null, '⚠️ 현장결제는 등록됐어요 · 미결제 카드 청구서가 남아 있어요'));
      al.appendChild(el('p', null, '청구서를 파기하지 않으면 학부모가 또 결제할 수 있어요. 시트(또는 [청구서 파기])에서 파기해 주세요.'));
      var ul = el('ul');
      list.forEach(function (a) { var s = byId[a.member_id] || {}; ul.appendChild(el('li', null, (a.name || '(명단에 없음)') + ' (' + a.member_id + ')' + (s.teacher ? ' · ' + s.teacher + 'T' : '') + ' · ' + won(a.amount) + ' · ' + String(a.message || ''))); });
      al.appendChild(ul);
      return al;
    }
    // ④ 현금영수증: 발급 필요 · 발급 오류 결제
    function receiptCard(x) {
      var c = card([who({ id: x.member_id, name: x.name, known: x.known }), el('b', 'pay__amt', won(x.amount))],
        [x.teacher || '', '결제일 ' + (x.paid_on ? md(x.paid_on) : '-'), x.method || '', el('span', 'pay__flag pay__flag--warn', x.cash_receipt)]);
      var a = lastBy(function (y) { return y.kind === 'receipt_issue' && y.payment_id === x.id; });
      if (statusLine(c, a)) return c;
      if (has('receipt_issue') && x.member_id && !(a && isDone(a.state))) {
        var b = btn('현금영수증 발급', 'sys-btn pay__regbtn'); b.addEventListener('click', function () { receiptBox(x); }); c._act.appendChild(b);
      }
      return c;
    }
    // 두 번 확인하는 창 (공통): 1) 내용 확인 → 2) 마지막 확인에서 한 번 더 눌러야 요청이 감
    function ask2(o) {
      var back = el('div', 'pay__modal'); back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
      var box = el('div', 'pay__mbox'); back.appendChild(box);
      function close() { document.removeEventListener('keydown', onKey); if (back.parentNode) back.parentNode.removeChild(back); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
      function row(labelText, node) { var r = el('div', 'pay__mrow'); r.appendChild(el('span', 'pay__ml', labelText)); var v = el('div', 'pay__mv'); if (typeof node === 'string') v.textContent = node; else v.appendChild(node); r.appendChild(v); box.appendChild(r); return r; }
      function step1() {
        box.innerHTML = '';
        box.appendChild(el('h4', 'pay__mt', o.title));
        (o.top || []).forEach(function (t) { box.appendChild(el('p', 'pay__mblock pay__mtop', t)); });
        box.appendChild(el('p', 'pay__mnote', '아래 내용을 확인해 주세요. 다음 화면에서 한 번 더 확인한 뒤에 진행돼요.'));
        o.draw(row, step1, box);
        (o.notes || []).forEach(function (t) { box.appendChild(el('p', t.charAt(0) === '!' ? 'pay__mwarn' : 'pay__mnote', t.replace(/^!/, ''))); });
        var why = o.block ? o.block() : '';
        if (why) box.appendChild(el('p', 'pay__mblock', why));
        var bar = el('div', 'pay__mbar');
        var no = btn('취소', 'sys-link'); no.addEventListener('click', close); bar.appendChild(no);
        var next = btn(o.next || '다음', 'sys-btn'); next.disabled = !!why; next.addEventListener('click', step2); bar.appendChild(next);
        box.appendChild(bar);
      }
      function step2() {
        var f = o.final();
        box.innerHTML = '';
        box.appendChild(el('h4', 'pay__mt', '✅ 마지막 확인'));
        var sum = el('div', 'pay__mfinal');
        sum.appendChild(el('p', 'pay__mwho', f.who));
        sum.appendChild(el('p', 'pay__mbig', f.big));
        (f.lines || []).forEach(function (t) { sum.appendChild(el('p', null, t)); });
        box.appendChild(sum);
        (f.warns || []).forEach(function (t) { box.appendChild(el('p', 'pay__mwarn', t)); });
        box.appendChild(el('p', 'pay__mask', f.ask));
        var msg = el('p', 'pay__mblock'); msg.hidden = true; box.appendChild(msg);
        var bar = el('div', 'pay__mbar');
        var prev = btn('← 고치기', 'sys-link'); prev.addEventListener('click', step1); bar.appendChild(prev);
        var go = btn(f.go, 'sys-btn pay__mgo');
        go.addEventListener('click', function () {
          if (go.disabled) return;
          go.disabled = true; prev.disabled = true; go.textContent = o.sending || '보내는 중…';
          o.send().then(function (r) {
            if (!r || !r.ok) { msg.hidden = false; msg.textContent = (r && r.error) || '보내지 못했어요. 다시 눌러 주세요.'; go.disabled = false; prev.disabled = false; go.textContent = f.go; return; }
            close(); load(true);
          }, function () { msg.hidden = false; msg.textContent = '연결이 끊겼어요. 새로 고침해서 요청이 들어갔는지 먼저 확인해 주세요.'; prev.disabled = false; go.textContent = f.go; });
        });
        bar.appendChild(go);
        box.appendChild(bar);
      }
      step1();
      document.body.appendChild(back);
    }
    function make(kind, args) { return call('payment_action_make', { p_kind: kind, p_args: args }); }
    function stuLabel(x) { return (x.name || '(명단에 없음)') + ' (' + x.id + ')' + (x.teacher ? ' · ' + x.teacher + 'T' : '') + (cyc(x) ? ' · ' + cyc(x) + '회차' : ''); }
    function depText(x) { return (x.depositor || '(입금자 없음)') + ' · ' + won(x.amount) + ' · ' + mdhm(x.deposited_at); }
    // ② 수강료 아님
    function dismissBox(x) {
      var note = '';
      ask2({ title: '🚫 수강료 아님으로 표시',
        draw: function (row) {
          row('입금', depText(x));
          var i = el('input', 'pay__msel'); i.type = 'text'; i.maxLength = 40; i.placeholder = '메모 (선택 · 40자) 예: 학교 입금'; i.value = note;
          i.addEventListener('input', function () { note = i.value; });
          row('메모', i);
        },
        notes: ['이 입금은 수강료 목록에서 빠집니다.'],
        final: function () { return { who: depText(x), big: '수강료 아님', lines: note.trim() ? ['메모 · ' + note.trim()] : [], ask: '이 입금을 수강료 목록에서 뺄까요?', go: '네, 뺍니다' }; },
        block: function () { return ''; },
        send: function () {
          if (/01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/.test(note)) return Promise.resolve({ ok: false, error: '메모에 전화번호는 적지 말아 주세요.' });
          return make('deposit_dismiss', { deposit_ids: [x.id], note: note.trim() });
        } });
    }
    // ② 이 학생 입금자로 등록
    function payerBox(x) {
      var d = st.data, reg = d.register || {}, only = reg.only || null, stu = (d.students || []).slice(), cur = x.member_id || '';
      (reg.extra || []).forEach(function (e) { stu.push({ id: e.id, name: e.name, known: true, teacher: e.teacher }); });
      var byId = {}; stu.forEach(function (y) { byId[y.id] = y; });
      if (!byId[cur]) cur = '';
      ask2({ title: '👤 이 학생 입금자로 등록',
        draw: function (row, redraw) {
          row('입금', depText(x));
          var sel = el('select', 'pay__msel'), o0 = el('option', null, '학생 고르기…'); o0.value = ''; sel.appendChild(o0);
          var groups = {}; stu.forEach(function (y) { var t = y.teacher || '담당 없음'; (groups[t] = groups[t] || []).push(y); });
          Object.keys(groups).sort().forEach(function (t) {
            var og = el('optgroup'); og.label = t;
            groups[t].sort(function (p1, p2) { return (p1.name || '') < (p2.name || '') ? -1 : 1; }).forEach(function (y) {
              var op = el('option', null, stuLabel(y) + (only && only.indexOf(y.id) < 0 ? ' — 시험 중' : '')); op.value = y.id;
              if (only && only.indexOf(y.id) < 0) op.disabled = true;
              og.appendChild(op);
            });
            sel.appendChild(og);
          });
          sel.value = cur;
          sel.addEventListener('change', function () { cur = sel.value; redraw(); });
          row('학생', sel);
        },
        notes: ['앞으로 "' + (x.depositor || '') + '" 이름으로 들어온 돈은 이 학생으로 짝지어집니다.', '이 입금을 결제로 올리지는 않아요 — 결제는 [등록]을 따로 눌러요.'],
        block: function () { return cur ? '' : '학생을 골라 주세요.'; },
        final: function () { return { who: stuLabel(byId[cur]), big: '입금자 이름 "' + (x.depositor || '') + '" 등록', lines: [depText(x)], ask: '이 이름을 이 학생의 입금자로 등록할까요?', go: '네, 등록합니다' }; },
        send: function () { return make('payer_register', { member_id: cur, deposit_ids: [x.id] }); } });
    }
    // ③ 카드 청구서 보내기
    function billSendBox(x) {
      var amt = x.default_amount != null ? String(x.default_amount) : '', agree = false;
      var notCard = (x.default_method || '') !== '카드결제';
      function num() { var n = Number(String(amt).replace(/[^0-9]/g, '')); return n; }
      ask2({ title: '💳 카드 청구서 보내기',
        draw: function (row, redraw) {
          row('학생', stuLabel(x));
          var w = el('div'), i = el('input', 'pay__msel pay__mnum'); i.type = 'text'; i.inputMode = 'numeric'; i.value = amt ? Number(amt).toLocaleString('ko-KR') : '';
          var hint = el('small', 'pay__mhint', '');
          function show() { var n = num(); hint.textContent = n ? won(n) + (x.default_amount != null && n !== Number(x.default_amount) ? ' · 기본 금액 ' + won(x.default_amount) + '과 달라요' : '') : '10,000원 ~ 3,000,000원'; hint.className = 'pay__mhint' + (n && x.default_amount != null && n !== Number(x.default_amount) ? ' pay__mhint--warn' : ''); }
          i.addEventListener('input', function () { amt = i.value.replace(/[^0-9]/g, ''); show(); });
          i.addEventListener('change', redraw);
          w.appendChild(i); w.appendChild(hint); show();
          row('금액', w);
          if (notCard) {
            var l = el('label', 'pay__mdep'), cb = el('input'); cb.type = 'checkbox'; cb.checked = agree;
            cb.addEventListener('change', function () { agree = cb.checked; redraw(); });
            l.appendChild(cb); l.appendChild(el('span', null, '이 학생의 기본 결제수단은 ' + (x.default_method || '없음') + '입니다 · 그래도 카드 청구서를 보낼게요'));
            row('확인', l);
          }
        },
        notes: ['!📱 보내는 즉시 학부모 휴대폰으로 결제 안내 알림톡이 나갑니다.'].concat(x.prepaid ? ['!⏩ 이 학생은 이미 미리 낸 돈이 있어요. 먼저 확인해 주세요.'] : []),
        block: function () {
          var n = num();
          if (!n || n < 10000 || n > 3000000) return '금액은 10,000원 ~ 3,000,000원 사이로 적어 주세요.';
          if (notCard && !agree) return '기본 결제수단이 카드가 아니에요. 그래도 보내려면 위 확인에 체크해 주세요.';
          return '';
        },
        final: function () { return { who: stuLabel(x), big: won(num()) + ' · 카드 청구서', lines: [], warns: ['📱 누르는 즉시 학부모 휴대폰으로 결제 안내 알림톡이 나갑니다.'], ask: '이 금액으로 청구서를 보낼까요?', go: '네, 보냅니다' }; },
        send: function () { return make('bill_send', { member_id: x.id, amount: num() }); } });
    }
    function billDestroyBox(x) {
      ask2({ title: '🗑 청구서 파기',
        draw: function (row) { row('학생', stuLabel(x)); row('청구 금액', x.unpaid_amount != null ? won(x.unpaid_amount) : '시트에서 확인'); if (x.bill_sent_on) row('보낸 날', md(x.bill_sent_on)); },
        notes: ['!학부모가 받은 결제 링크가 더 이상 열리지 않습니다.', '금액을 바꿔 다시 보내려면 파기가 끝난 뒤 [청구서 보내기]를 눌러요.'],
        block: function () { return ''; },
        final: function () { return { who: stuLabel(x), big: '청구서 파기' + (x.unpaid_amount != null ? ' · ' + won(x.unpaid_amount) : ''), lines: [], warns: ['학부모가 받은 결제 링크가 더 이상 열리지 않습니다.'], ask: '이 학생의 미결제 청구서를 파기할까요?', go: '네, 파기합니다' }; },
        send: function () { return make('bill_destroy', { member_id: x.id }); } });
    }
    // ④ 현금영수증 발급
    function receiptBox(x) {
      var label = (x.name || '(명단에 없음)') + ' (' + x.member_id + ')' + (x.teacher ? ' · ' + x.teacher + 'T' : '');
      ask2({ title: '🧾 현금영수증 발급',
        draw: function (row) { row('학생', label); row('결제일', x.paid_on ? md(x.paid_on) : '-'); row('금액', won(x.amount)); row('지금 상태', x.cash_receipt || '-'); },
        notes: ['!발급하면 국세청에 신고됩니다. 취소는 원장님께 알려 주세요.', '발급 구분(소득공제 · 지출증빙)과 번호는 시트에 있는 값을 써요.'],
        block: function () { return ''; },
        final: function () { return { who: label, big: won(x.amount) + ' · 현금영수증 발급', lines: ['결제일 ' + (x.paid_on ? md(x.paid_on) : '-')], warns: ['발급하면 국세청에 신고됩니다.'], ask: '이 결제의 현금영수증을 발급할까요?', go: '네, 발급합니다' }; },
        send: function () { return make('receipt_issue', { member_id: x.member_id, payment_id: x.id }); } });
    }
    // 확인 창 (화면 전체 위에 뜸 · 저절로 새로 고침에도 안 닫힘). 1) 고르기 → 2) 마지막 확인 → 요청
    function confirmBox(x) {
      var d = st.data, reg = d.register || {}, only = reg.only || null;
      var stu = (d.students || []).slice();
      (reg.extra || []).forEach(function (e) { stu.push({ id: e.id, name: e.name, known: true, teacher: e.teacher, extra: true }); });
      var byId = {}; stu.forEach(function (s) { byId[s.id] = s; });
      var norm = function (t) { return String(t || '').replace(/\s/g, ''); };
      // 같은 입금자의 다른 미등록 줄 (45일 안 · 요청 중인 줄 빼고)
      var mates = (d.deposits || []).filter(function (y) {
        if (y.id === x.id || y.state !== '미등록' || !y.amount || norm(y.depositor) !== norm(x.depositor) || !norm(x.depositor)) return false;
        var la = lastAction(y.id); if (la && la.state === '대기') return false;
        return Math.abs(Date.parse(y.deposited_at) - Date.parse(x.deposited_at)) <= 45 * 864e5;
      }).slice(0, 5);
      var picked = {}; picked[x.id] = true;
      var locked = x.member_match === '단일' && x.member_id ? x.member_id : '';
      var cur = { member: locked || (x.member_id && byId[x.member_id] ? x.member_id : ''), method: '' };

      var back = el('div', 'pay__modal'); back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
      var box = el('div', 'pay__mbox'); back.appendChild(box);
      function close() { document.removeEventListener('keydown', onKey); if (back.parentNode) back.parentNode.removeChild(back); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
      function ids() { return [x].concat(mates).filter(function (y) { return picked[y.id]; }).map(function (y) { return y.id; }); }
      function total() { return [x].concat(mates).filter(function (y) { return picked[y.id]; }).reduce(function (n, y) { return n + Number(y.amount || 0); }, 0); }
      function label(s) { return (s.name || '(명단에 없음)') + ' (' + s.id + ')' + (s.teacher ? ' · ' + s.teacher + 'T' : '') + (cyc(s) ? ' · ' + cyc(s) + '회차' : ''); }
      // 등록을 막는 까닭 (서버 · 시트도 같은 것을 다시 확인해요)
      function blocked() {
        var s = byId[cur.member];
        if (!cur.member || !s) return '학생을 골라 주세요.';
        if (only && only.indexOf(s.id) < 0) return '지금은 시험 중이라 시험 학생만 등록할 수 있어요.';
        if (s.pay_state === '대상 아님') return '휴원 · 종료 학생이라 등록할 수 없어요.';
        if (!s.extra && s.status !== '신규 등록' && s.cycle_now != null && s.cycle_total != null && Number(s.cycle_now) < Number(s.cycle_total))
          return '아직 ' + s.cycle_now + '/' + s.cycle_total + '회입니다 · 미리 낸 돈은 ' + s.cycle_total + '회를 채운 뒤 등록돼요.';
        if (!cur.method) return '결제수단을 골라 주세요.';
        return '';
      }
      function row(labelText, node) { var r = el('div', 'pay__mrow'); r.appendChild(el('span', 'pay__ml', labelText)); var v = el('div', 'pay__mv'); v.appendChild(node); r.appendChild(v); return r; }

      function step1() {
        box.innerHTML = '';
        box.appendChild(el('h4', 'pay__mt', '💰 입금 등록'));
        box.appendChild(el('p', 'pay__mnote', '아래 내용을 확인해 주세요. 다음 화면에서 한 번 더 확인한 뒤에 등록돼요.'));
        // 입금
        var depW = el('div', 'pay__mdeps');
        [x].concat(mates).forEach(function (y, i) {
          var l = el('label', 'pay__mdep');
          var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!picked[y.id]; cb.disabled = i === 0;
          cb.addEventListener('change', function () { picked[y.id] = cb.checked; step1(); });
          l.appendChild(cb);
          l.appendChild(el('span', null, (y.depositor || '(입금자 없음)') + ' · ' + won(y.amount) + ' · ' + mdhm(y.deposited_at)));
          depW.appendChild(l);
        });
        if (mates.length) depW.appendChild(el('small', 'pay__mhint', '같은 입금자가 나눠 낸 돈이면 같이 체크해서 합쳐요.'));
        box.appendChild(row('입금', depW));
        // 학생
        var sel = el('select', 'pay__msel');
        var o0 = el('option', null, '학생 고르기…'); o0.value = ''; sel.appendChild(o0);
        var groups = {};
        stu.forEach(function (s) { var t = s.teacher || '담당 없음'; (groups[t] = groups[t] || []).push(s); });
        Object.keys(groups).sort().forEach(function (t) {
          var og = el('optgroup'); og.label = t;
          groups[t].sort(function (a, b) { return (a.name || '') < (b.name || '') ? -1 : 1; }).forEach(function (s) {
            var o = el('option', null, label(s) + (only && only.indexOf(s.id) < 0 ? ' — 시험 중' : s.pay_state === '대상 아님' ? ' — 휴원 · 종료' : ''));
            o.value = s.id;
            if ((only && only.indexOf(s.id) < 0) || s.pay_state === '대상 아님') o.disabled = true;
            og.appendChild(o);
          });
          sel.appendChild(og);
        });
        sel.value = cur.member; if (sel.value !== cur.member) cur.member = '';
        sel.disabled = !!locked;
        sel.addEventListener('change', function () { cur.member = sel.value; cur.method = ''; step1(); });
        var sw = el('div'); sw.appendChild(sel);
        if (locked) sw.appendChild(el('small', 'pay__mhint', '시트가 이 학생의 입금으로 찾아 둔 줄이에요.'));
        else if (x.member_match === '참고') sw.appendChild(el('small', 'pay__mhint pay__mhint--warn', '이름이 비슷해서 골라 둔 학생이에요 · 맞는지 꼭 확인해 주세요.'));
        box.appendChild(row('학생', sw));
        // 금액
        var s = byId[cur.member], tot = total();
        var am = el('div'); am.appendChild(el('b', 'pay__mamt', won(tot)));
        if (s && s.default_amount != null && Number(s.default_amount) !== tot) am.appendChild(el('p', 'pay__mdiff', '⚠️ 기본 금액 ' + won(s.default_amount) + '과 다릅니다'));
        box.appendChild(row('금액', am));
        // 결제수단
        if (!cur.method && s) cur.method = s.last_method === '현장결제' ? '현장결제' : '현금영수증 발급';
        var mw = el('div', 'pay__mmeth');
        ['현금영수증 발급', '현장결제'].forEach(function (m) {
          var l = el('label'); var rb = el('input'); rb.type = 'radio'; rb.name = 'payMethod'; rb.checked = cur.method === m;
          rb.addEventListener('change', function () { cur.method = m; step1(); });
          l.appendChild(rb); l.appendChild(el('span', null, m)); mw.appendChild(l);
        });
        mw.appendChild(el('small', 'pay__mhint', '현금영수증을 안 받는 학생 · 외국인은 현장결제'));
        box.appendChild(row('결제수단', mw));
        box.appendChild(el('p', 'pay__mnote', '등록하면 결제 이력에 한 줄이 생기고 새 회차가 시작됩니다. 되돌리려면 원장님께 알려 주세요.'));
        var why = blocked();
        if (why) box.appendChild(el('p', 'pay__mblock', why));
        var bar = el('div', 'pay__mbar');
        var no = btn('취소', 'sys-link'); no.addEventListener('click', close); bar.appendChild(no);
        var next = btn('등록하기', 'sys-btn'); next.disabled = !!why; next.addEventListener('click', step2); bar.appendChild(next);
        box.appendChild(bar);
      }
      // 마지막 확인: 한 번 더 눌러야 요청이 감
      function step2() {
        var s = byId[cur.member], tot = total(), n = ids().length;
        box.innerHTML = '';
        box.appendChild(el('h4', 'pay__mt', '✅ 마지막 확인'));
        var sum = el('div', 'pay__mfinal');
        sum.appendChild(el('p', 'pay__mwho', label(s)));
        sum.appendChild(el('p', 'pay__mbig', won(tot) + ' · ' + cur.method));
        sum.appendChild(el('p', null, '입금자 ' + (x.depositor || '(없음)') + (n > 1 ? ' · 입금 ' + n + '줄 합침' : '') + ' · ' + mdhm(x.deposited_at)));
        if (s.default_amount != null && Number(s.default_amount) !== tot) sum.appendChild(el('p', 'pay__mdiff', '⚠️ 기본 금액 ' + won(s.default_amount) + '과 다릅니다'));
        box.appendChild(sum);
        box.appendChild(el('p', 'pay__mask', '이 내용으로 등록할까요? 누르면 결제 이력이 생기고 새 회차가 시작돼요.'));
        var msg = el('p', 'pay__mblock'); msg.hidden = true; box.appendChild(msg);
        var bar = el('div', 'pay__mbar');
        var prev = btn('← 고치기', 'sys-link'); prev.addEventListener('click', step1); bar.appendChild(prev);
        var go = btn('네, 등록합니다', 'sys-btn pay__mgo');
        go.addEventListener('click', function () {
          if (go.disabled) return;
          go.disabled = true; prev.disabled = true; go.textContent = '보내는 중…';
          call('payment_action_request', { p_deposits: ids(), p_member: cur.member, p_method: cur.method, p_amount: tot }).then(function (r) {
            if (!r || !r.ok) { msg.hidden = false; msg.textContent = (r && r.error) || '보내지 못했어요. 다시 눌러 주세요.'; go.disabled = false; prev.disabled = false; go.textContent = '네, 등록합니다'; return; }
            close(); load(true);
          }, function () { msg.hidden = false; msg.textContent = '연결이 끊겼어요. 새로 고침해서 요청이 들어갔는지 먼저 확인해 주세요.'; prev.disabled = false; go.textContent = '네, 등록합니다'; });
        });
        bar.appendChild(go);
        box.appendChild(bar);
      }
      step1();
      document.body.appendChild(back);
    }
    // 버튼 켜고 끄기 (열린 기능): 학생관리(시트) 쪽에서 그 기능을 연 뒤에 켬
    function settings(reg) {
      var g = el('details', 'pay__set');
      g.open = !!st.setOpen;
      g.addEventListener('toggle', function () { st.setOpen = g.open; });
      g.appendChild(el('summary', null, '⚙️ 버튼 켜고 끄기'));
      g.appendChild(el('p', 'pay__mnote', '학생관리(시트) 쪽에서 그 기능을 열었다고 알려 준 뒤에 켜 주세요. 꺼 둔 버튼은 화면에 안 보여요.' + (reg.switch === false ? ' (지금은 전체가 꺼져 있어요)' : '')));
      var cur = (st.setDraft || reg.kinds_set || []).slice(), boxes = el('div', 'pay__setlist');
      Object.keys(KIND).forEach(function (k) {
        var l = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = cur.indexOf(k) >= 0;
        cb.addEventListener('change', function () { var i = cur.indexOf(k); if (cb.checked && i < 0) cur.push(k); if (!cb.checked && i >= 0) cur.splice(i, 1); st.setDraft = cur.slice(); });
        l.appendChild(cb); l.appendChild(el('span', null, KIND[k])); boxes.appendChild(l);
      });
      g.appendChild(boxes);
      var msg = el('span', 'pay__cnt'), sv = btn('저장', 'sys-btn'), armed = false;
      sv.addEventListener('click', function () {
        if (!armed) { armed = true; sv.textContent = '한 번 더 누르면 바꿔요'; setTimeout(function () { armed = false; sv.textContent = '저장'; }, 4000); return; }
        sv.disabled = true;
        call('admin_payment_kinds_set', { p_kinds: cur }).then(function (r) {
          if (!r || !r.ok) { sv.disabled = false; msg.textContent = (r && r.error) || '저장하지 못했어요.'; return; }
          st.setDraft = null; load(true);
        });
      });
      var bar = el('div', 'pay__setbar'); bar.appendChild(msg); bar.appendChild(sv); g.appendChild(bar);
      return g;
    }
    // 최근 결제 요청 (3일)
    function actionList(d) {
      var acts = d.actions || [];
      if (!acts.length) return null;
      var g = el('details', 'pay__acts');
      var wait = acts.filter(function (a) { return a.state === '대기'; }).length;
      g.open = wait > 0;
      g.appendChild(el('summary', null, '📮 결제 요청 기록 (최근 3일) ' + acts.length + '건' + (wait ? ' · 처리 중 ' + wait + '건' : '')));
      acts.forEach(function (a) {
        var r = el('div', 'pay__actrow');
        r.appendChild(el('span', 'pay__time', mdhm(a.created_at)));
        r.appendChild(el('span', 'pay__flag', KIND[a.kind] || a.kind || '요청'));
        if (a.member_id) r.appendChild(el('b', null, (a.name || '(명단에 없음)') + ' (' + a.member_id + ')'));
        var bits = []; if (a.amount != null) bits.push(won(a.amount)); if (a.method) bits.push(a.method); if (a.paid_date) bits.push('결제일 ' + md(a.paid_date)); if (a.note) bits.push('메모 · ' + a.note);
        if (bits.length) r.appendChild(el('span', null, bits.join(' · ')));
        r.appendChild(el('span', 'pay__state pay__state--' + (a.state === '대기' ? 'soon' : a.state === '확인 필요' ? 'due' : 'ok'),
          a.state === '대기' ? '처리 중' : a.state + (a.history_row ? ' · 이력 ' + a.history_row + '행' : '')));
        if (a.message) r.appendChild(el('span', 'pay__note' + (String(a.message).indexOf('⚠') >= 0 ? ' pay__note--warn' : ''), a.message));
        g.appendChild(r);
      });
      return g;
    }
    function stuCard(x, today, due) {
      var main = [who(x), x.teacher || ''], right = null, cls = '';
      if (due) {
        if (x.due_since) {
          var n = daysBetween(String(x.due_since).slice(0, 10), today);
          right = el('span', 'pay__days', n + '일째');
          if (n > 5) cls = 'is-late';
        } else right = el('span', 'pay__days pay__days--soft', '날짜 없음');
      }
      var sub = [];
      if (cyc(x)) sub.push(cyc(x) + '회차');
      sub.push((x.default_method || '수단 없음') + ' · ' + won(x.default_amount));
      if ((x.flags || []).length) sub.push(tags(x.flags));
      if (x.bill_state) sub.push('청구서 ' + x.bill_state);
      var c = card(main, sub, right, cls);
      if (onsiteArea(c, x, false)) return c;
      billArea(c, x);
      return c;
    }
    function todo(d) {
      var w = el('div', 'pay__todo');
      var dep = d.deposits || [], stu = d.students || [];
      var a = dep.filter(function (x) { return x.state === '미등록' && x.member_id; });
      var b = stu.filter(function (x) { return x.pay_state === '결제 요청 필요'; })
        .sort(function (x, y) { return (x.due_since || '9999') < (y.due_since || '9999') ? -1 : (x.due_since || '9999') > (y.due_since || '9999') ? 1 : 0; });
      var c = dep.filter(function (x) { return x.state === '선납 대기'; });
      var e = dep.filter(function (x) { return x.state === '미등록' && !x.member_id; });
      var f = stu.filter(function (x) { return x.pay_state === '다음 수업 후 결제 안내'; });
      var rc = (d.payments || []).filter(function (x) { return x.state === '결제 완료' && (x.cash_receipt === '발급 필요' || x.cash_receipt === '발급 오류'); });
      var al = actionList(d);
      // ⑤ 현장결제 등록이 켜져 있을 때만: 첫 결제 전 신규 학생 · 시험 학생
      var site = has('onsite_register');
      var nw = site ? stu.filter(function (x) { return isNewUnpaid(x) && x.pay_state !== '결제 요청 필요' && x.pay_state !== '대상 아님'; }) : [];
      var ts = site ? ((d.register || {}).test || []) : [];
      function testCard(x) {
        var c2 = card([who(x), x.teacher || ''], [cyc(x) ? cyc(x) + '회차' : '결제 현황에 없는 시험 계정', '시험용 · 회차 조건 없이 눌러 볼 수 있어요']);
        onsiteArea(c2, x, true);
        return c2;
      }
      if (!(a.length + b.length + c.length + e.length + f.length + rc.length + nw.length + ts.length)) {
        w.appendChild(el('p', 'pay__none', d.generated_at ? '✅ 처리할 것 없음' : '아직 시트에서 받은 자료가 없어요. 시트(학생관리)에서 보내기 시작하면 여기에 보여요.'));
        if (al) w.appendChild(al);
        return w;
      }
      if (a.length) w.appendChild(group('💰 들어온 돈 · 아직 등록 안 함', null, a.map(function (x) { return depCard(x, 'new'); })));
      if (b.length) w.appendChild(group('🧾 결제 받을 학생', '오래된 순서 · 5일 넘으면 빨간색' + (site ? ' · 학원에서 직접 받았으면 [현장결제 등록]' : ''), b.map(function (x) { return stuCard(x, d.today, true); })));
      if (nw.length) w.appendChild(group('🆕 첫 결제 전 신규 학생', '학원에서 직접 받았으면 [현장결제 등록] · 통장 입금이면 위 "들어온 돈"에서 [등록]', nw.map(function (x) { return stuCard(x, d.today, false); })));
      if (ts.length) w.appendChild(group('🧪 현장결제 등록 시험 학생', '시험이 끝나면 이 묶음은 사라져요', ts.map(testCard)));
      if (c.length) w.appendChild(group('⏩ 미리 낸 돈', null, c.map(function (x) { return depCard(x, 'pre'); })));
      if (e.length) w.appendChild(group('❓ 누구 입금인지 모름', null, e.map(function (x) { return depCard(x, 'unk'); })));
      if (f.length) w.appendChild(group('⏳ 곧 마감', '다음 수업 뒤에 결제 안내가 나가요', f.map(function (x) { return stuCard(x, d.today, false); })));
      if (rc.length) w.appendChild(group('🧾 현금영수증 발급 필요', null, rc.map(receiptCard)));
      if (al) w.appendChild(al);
      return w;
    }

    // ② 전체 학생
    function all(d) {
      var w = el('div', 'pay__all'), stu = d.students || [];
      var bar = el('div', 'pay__bar');
      var selT = el('select'), selS = el('select'), find = el('input');
      function opts(sel, first, values, cur) {
        var o0 = el('option', null, first); o0.value = ''; sel.appendChild(o0);
        values.forEach(function (v) { var o = el('option', null, v); o.value = v; sel.appendChild(o); });
        sel.value = values.indexOf(cur) >= 0 ? cur : '';
      }
      function uniq(key) { var m = {}; stu.forEach(function (x) { if (x[key]) m[x[key]] = 1; }); return Object.keys(m).sort(); }
      opts(selT, '선생님 전체', uniq('teacher'), st.teacher);
      opts(selS, '결제 상태 전체', uniq('pay_state'), st.state);
      find.type = 'search'; find.placeholder = '이름 · 수강 ID 찾기'; find.value = st.q;
      bar.appendChild(selT); bar.appendChild(selS); bar.appendChild(find);
      var cnt = el('span', 'pay__cnt'); bar.appendChild(cnt);
      w.appendChild(bar);
      var list = el('div', 'pay__tbl pay__tbl--stu'); w.appendChild(list);
      function fill() {
        st.teacher = selT.value; st.state = selS.value; st.q = find.value.trim().toLowerCase();
        list.innerHTML = '';
        var hd = el('div', 'pay__tr pay__tr--head');
        ['학생', '선생님', '회차', '결제 상태', '기본 수단', '기본 금액', '최근 결제일', '청구서', '최근 안내', '표시'].forEach(function (t) { hd.appendChild(el('div', 'pay__c', t)); });
        list.appendChild(hd);
        var rows = stu.filter(function (x) {
          return (!st.teacher || x.teacher === st.teacher) && (!st.state || x.pay_state === st.state) &&
            (!st.q || (x.name || '').toLowerCase().indexOf(st.q) >= 0 || String(x.id).toLowerCase().indexOf(st.q) >= 0);
        });
        cnt.textContent = rows.length + '명';
        rows.forEach(function (x) {
          var tr = el('div', 'pay__tr');
          tr.appendChild(cell('학생', who(x), 'pay__c--main'));
          tr.appendChild(cell('선생님', x.teacher || '-'));
          tr.appendChild(cell('회차', cyc(x) || '-'));
          var ps = el('span', 'pay__state pay__state--' + (x.pay_state === '결제 요청 필요' ? 'due' : x.pay_state === '다음 수업 후 결제 안내' ? 'soon' : 'ok'), x.pay_state || '-');
          tr.appendChild(cell('결제 상태', ps, 'pay__c--state'));
          tr.appendChild(cell('기본 수단', x.default_method || '-'));
          tr.appendChild(cell('기본 금액', won(x.default_amount)));
          tr.appendChild(cell('최근 결제일', x.last_paid_on ? md(x.last_paid_on) : '-'));
          tr.appendChild(cell('청구서', x.bill_state ? x.bill_state + (x.bill_state === '미결제' && x.bill_sent_on ? ' · ' + md(x.bill_sent_on) + ' 보냄' : '') : '-'));
          tr.appendChild(cell('최근 안내', x.notice_code ? (NOTICE[x.notice_code] || x.notice_code) + (x.notice_on ? ' · ' + md(x.notice_on) : '') : '-'));
          tr.appendChild(cell('표시', (x.flags || []).length ? tags(x.flags) : '-', 'pay__c--flags'));
          list.appendChild(tr);
        });
        if (!rows.length) list.appendChild(el('p', 'pay__none', stu.length ? '찾는 학생이 없어요.' : '아직 시트에서 받은 자료가 없어요.'));
      }
      selT.addEventListener('change', fill); selS.addEventListener('change', fill); find.addEventListener('input', fill);
      fill();
      return w;
    }

    // ③ 최근 결제 (90일)
    function recent(d) {
      var w = el('div', 'pay__recent'), pays = d.payments || [], m = d.month || {};
      var sum = el('div', 'pay__sum');
      var label = m.label ? Number(String(m.label).slice(5)) + '월' : '이번 달';
      var big = el('div', 'pay__sumbig'); big.appendChild(el('span', null, label + ' 합계')); big.appendChild(el('b', null, won(m.total || 0))); big.appendChild(el('span', 'pay__sumn', (m.count || 0) + '건'));
      sum.appendChild(big);
      (m.by || []).forEach(function (x) { sum.appendChild(el('span', 'pay__sumchip', (x.method || '수단 없음') + ' ' + won(x.total) + ' · ' + x.count + '건')); });
      sum.appendChild(el('small', 'pay__sumnote', '"결제 완료"만 더했어요 · 테스트 계정(E129 · E137)은 뺐어요'));
      w.appendChild(sum);
      var bar = el('div', 'pay__bar'), find = el('input'); find.type = 'search'; find.placeholder = '이름 · 수강 ID · 선생님 찾기'; find.value = st.q2;
      var cnt = el('span', 'pay__cnt'); bar.appendChild(find); bar.appendChild(cnt); w.appendChild(bar);
      var list = el('div', 'pay__tbl pay__tbl--his'); w.appendChild(list);
      function fill() {
        st.q2 = find.value.trim().toLowerCase();
        list.innerHTML = '';
        var hd = el('div', 'pay__tr pay__tr--head');
        ['결제일', '학생', '선생님', '수단', '금액', '상태', '현금영수증'].forEach(function (t) { hd.appendChild(el('div', 'pay__c', t)); });
        list.appendChild(hd);
        var rows = pays.filter(function (x) {
          return !st.q2 || (x.name || '').toLowerCase().indexOf(st.q2) >= 0 || String(x.member_id || '').toLowerCase().indexOf(st.q2) >= 0 || (x.teacher || '').toLowerCase().indexOf(st.q2) >= 0;
        });
        cnt.textContent = '최근 90일 · ' + rows.length + '건';
        rows.slice(0, st.more).forEach(function (x) {
          var tr = el('div', 'pay__tr' + (x.state === '결제 취소' || x.state === '청구서 파기' ? ' is-void' : ''));
          tr.appendChild(cell('결제일', x.paid_on ? md(x.paid_on) : '-'));
          tr.appendChild(cell('학생', who({ id: x.member_id, name: x.name, known: x.known }), 'pay__c--main'));
          tr.appendChild(cell('선생님', x.teacher || '-'));
          tr.appendChild(cell('수단', x.method || '-'));
          tr.appendChild(cell('금액', won(x.amount), 'pay__c--amt'));
          tr.appendChild(cell('상태', el('span', 'pay__state pay__state--' + (x.state === '결제 완료' ? 'ok' : x.state === '미결제' ? 'due' : 'void'), x.state || '-'), 'pay__c--state'));
          tr.appendChild(cell('현금영수증', x.cash_receipt || '-'));
          list.appendChild(tr);
        });
        if (rows.length > st.more) {
          var more = btn('더 보기 (' + (rows.length - st.more) + '건)', 'sys-link'); more.addEventListener('click', function () { st.more += 100; fill(); }); list.appendChild(more);
        }
        if (!rows.length) list.appendChild(el('p', 'pay__none', pays.length ? '찾는 결제가 없어요.' : '최근 90일 결제가 없어요.'));
      }
      find.addEventListener('input', fill);
      fill();
      return w;
    }

    function draw() {
      var d = st.data, keep = document.activeElement && wrap.contains(document.activeElement) ? document.activeElement : null;
      var keepSel = keep && keep.tagName === 'INPUT' ? { ph: keep.placeholder, at: keep.selectionStart } : null;
      wrap.innerHTML = '';
      wrap.appendChild(head(d));
      var dep = d.deposits || [], stu = d.students || [];
      // 새 회차 확인 필요 (원장님 2026-12-09): 신규 학생 첫 결제가 다음 회차 몫으로 잡힘 → 4회 채우기 전에 막아야 함
      var nc = stu.filter(function (x) { return (x.flags || []).indexOf('새 회차 확인 필요') >= 0; });
      if (nc.length) {
        var al = el('div', 'pay__alert');
        al.appendChild(el('b', null, '🧾 신규 학생 ' + nc.length + '명 · 첫 결제가 다음 회차 몫으로 잡혀 있어요'));
        al.appendChild(el('p', null, '4회를 채우기 전에 원장님(또는 학생관리 담당)께 \'막아 달라\'고 알려 주세요. 시트에서 막으면 이 표시는 저절로 사라져요.'));
        var ul = el('ul');
        nc.forEach(function (x) { ul.appendChild(el('li', null, (x.name || '(명단에 없음)') + ' (' + x.id + ')' + (x.teacher ? ' · ' + x.teacher + 'T' : '') + ' · ' + (x.cycle_now != null ? x.cycle_now + '/' + (x.cycle_total || 4) + '회차' : ''))); });
        al.appendChild(ul);
        wrap.appendChild(al);
      }
      var ow = onsiteWarn(d); if (ow) wrap.appendChild(ow);
      var nTodo = dep.filter(function (x) { return x.state === '미등록' || x.state === '선납 대기'; }).length +
        stu.filter(function (x) { return x.pay_state === '결제 요청 필요' || x.pay_state === '다음 수업 후 결제 안내'; }).length +
        (d.payments || []).filter(function (x) { return x.state === '결제 완료' && (x.cash_receipt === '발급 필요' || x.cash_receipt === '발급 오류'); }).length;
      var nav = el('div', 'sys-chips pay__nav');
      [['todo', '① 오늘 처리할 것' + (nTodo ? ' ' + nTodo : '')], ['all', '② 전체 학생 ' + stu.length], ['recent', '③ 최근 결제']].forEach(function (v) {
        var b = btn(v[1]); b.setAttribute('aria-pressed', st.view === v[0] ? 'true' : 'false');
        b.addEventListener('click', function () { st.view = v[0]; draw(); });
        nav.appendChild(b);
      });
      wrap.appendChild(nav);
      wrap.appendChild(st.view === 'all' ? all(d) : st.view === 'recent' ? recent(d) : todo(d));
      var reg = d.register || {};
      var open = (reg.kinds || []).map(function (k) { return KIND[k]; }).filter(Boolean);
      wrap.appendChild(el('p', 'pay__foot', open.length
        ? '여기서 할 수 있는 것: ' + open.join(' · ') + (reg.only ? ' (지금은 시험 중 · 시험 학생만)' : '') + '. 나머지는 지금처럼 시트에서 해 주세요. 시트가 바뀌면 5분쯤 뒤에 여기도 바뀌어요.'
        : '보기만 하는 화면이에요. 등록 · 청구 · 수정은 지금처럼 시트에서 해 주세요. 시트가 바뀌면 5분쯤 뒤에 여기도 바뀌어요.'));
      wrap.appendChild(settings(reg));
      // 등록 요청이 처리 중이면 8초마다 새로 고침
      clearTimeout(st.poll);
      if ((d.actions || []).some(function (a) { return a.state === '대기'; })) st.poll = setTimeout(function () { if (wrap.isConnected) load(true); }, 8000);
      if (keepSel) { // 찾는 중에 저절로 새로 고쳐져도 글자 치던 칸 그대로
        var again = Array.prototype.filter.call(wrap.querySelectorAll('input[type=search]'), function (i) { return i.placeholder === keepSel.ph; })[0];
        if (again) { again.focus(); try { again.setSelectionRange(keepSel.at, keepSel.at); } catch (e) { /* 일부 브라우저 */ } }
      }
    }
    load();
  }
  window.LeeshPayments = { render: render };
})();
