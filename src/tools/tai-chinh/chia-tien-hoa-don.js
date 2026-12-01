// Chia tiền hóa đơn nhóm — có tiền boa, phần riêng từng người, làm tròn nghìn.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng từng người đặt dưới bố cục 2 cột (rộng hết
// khung 1120px). Công thức giữ trong init() (không có trong M2_CALC);
// thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'chia-tien-hoa-don',
  name: 'Chia tiền hóa đơn nhóm',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Chia hóa đơn cho cả nhóm: cộng tiền boa, ai gọi thêm món riêng thì trả thêm, ai được bớt thì trả ít hơn. Làm tròn nghìn, chép kết quả gửi nhóm chat.',
  keywords: 'chia tiền hóa đơn, chia tiền nhóm, chia bill, split bill, chia tiền ăn chung',
  icon: '🧾',
  seoTitle: 'Chia tiền hóa đơn nhóm — có boa, phần riêng, làm tròn nghìn',
  seoDesc: 'Chia hóa đơn nhóm công bằng: cộng tiền boa, tính phần riêng từng người, làm tròn nghìn đồng, chép kết quả gửi nhóm chat. Miễn phí.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="cthd-total">Tổng hóa đơn (₫)</label>
          <span class="input-unit"><input id="cthd-total" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="cthd-tip">Tiền boa (%)</label>
            <span class="input-unit"><input id="cthd-tip" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 10"><span class="unit">%</span></span>
          </div>
          <div class="field m2-field">
            <label for="cthd-count">Số người</label>
            <input id="cthd-count" class="m2-num" type="number" min="1" max="50" step="1" value="4">
          </div>
        </div>
        <div class="field m2-field">
          <label>Danh sách người (phần riêng: số dương = trả thêm, số âm = được bớt; để 0 nếu chia đều)</label>
          <div id="cthd-people"></div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="cthd-result-card">
      <div id="cthd-out"></div>
    </div>
  </div>
  <div id="cthd-schedule"></div>
  <p class="note">Cách tính: phần chung = (tổng hóa đơn + tiền boa − tổng phần riêng) chia đều cho mọi người, rồi cộng phần riêng của từng người. Mỗi khoản làm tròn tới nghìn đồng gần nhất.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('cthd-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('cthd-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('cthd-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả chia tiền',
  });

  function fmtPct(n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN') + '%'; }

  function renderPeople() {
    const n = Math.max(1, Math.min(50, Math.round(parseNum($('cthd-count').value) || 1)));
    const existing = Array.from(root.querySelectorAll('[data-cthd-person]')).map(row => ({
      name: row.querySelector('[data-cthd-name]').value,
      extra: row.querySelector('[data-cthd-extra]').value,
    }));
    let html = '';
    for (let i = 0; i < n; i++) {
      const prev = existing[i] || {};
      html += `<div class="grid-2" data-cthd-person style="margin-bottom:6px">
        <input data-cthd-name type="text" value="${(prev.name || ('Người ' + (i + 1))).replace(/"/g, '&quot;')}" placeholder="Tên người ${i + 1}">
        <input data-cthd-extra type="text" inputmode="decimal" value="${prev.extra || '0'}" placeholder="Phần riêng (₫), Ví dụ: 50.000 hoặc -20.000">
      </div>`;
    }
    $('cthd-people').innerHTML = html;
  }

  function render(total, tipPct, tip, grand, sumExtra, shared, results, totalRounded, diff) {
    const tipStr = fmtPct(tipPct);
    const lines = results.map(p => `${p.name}: ${fmtVND(p.pay)}`).join('\n');
    lastCopyText = `Chia tiền hóa đơn — tổng ${fmtVND(grand)} (gồm boa ${tipStr}):\n${lines}`;
    M2.renderResult($('cthd-out'), {
      label: 'Tổng phải trả',
      value: fmtVND(grand),
      pctLine: 'Tổng hóa đơn ' + fmtVND(total) + ' · Boa ' + tipStr + ' · ' + results.length + ' người',
      rows: [
        { label: 'Tổng hóa đơn', value: fmtVND(total) },
        { label: 'Tiền boa ' + tipStr, value: fmtVND(tip) },
        { label: 'Phần chung mỗi người', value: fmtVND(shared) },
        { label: 'Tổng thu được sau làm tròn', value: fmtVND(totalRounded) },
      ],
      steps: [
        { label: 'Tổng hóa đơn', sub: '', amount: fmtVND(total) },
        { label: 'Tiền boa ' + tipStr, sub: fmtVND(total) + ' × ' + tipStr, amount: fmtVND(tip) },
        { label: 'Tổng phải trả', sub: '', amount: fmtVND(grand) },
        { label: 'Tổng phần riêng', sub: '', amount: fmtVND(sumExtra) },
        { label: 'Phần chung mỗi người', sub: '(' + fmtVND(grand) + ' − ' + fmtVND(sumExtra) + ') ÷ ' + results.length + ' người', amount: fmtVND(shared) },
        { label: 'Tổng thu được sau làm tròn', sub: 'Mỗi khoản làm tròn tới nghìn đồng gần nhất', amount: fmtVND(totalRounded) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả chia tiền',
      shareTitle: 'Chia tiền hóa đơn nhóm',
      image: {
        title: 'CHIA TIỀN HÓA ĐƠN NHÓM',
        file: 'chia-tien-hoa-don.png',
        heroLabel: 'Tổng phải trả',
        heroValue: fmtVND(grand),
        pctLine: 'Tổng hóa đơn ' + fmtVND(total) + ' · Boa ' + tipStr + ' · ' + results.length + ' người',
        rows: [
          ['Tổng hóa đơn', fmtVND(total), false],
          ['Tiền boa ' + tipStr, fmtVND(tip), false],
          ['Phần chung mỗi người', fmtVND(shared), false],
          ['Tổng phải trả', fmtVND(grand), true],
        ],
      },
    }, stepsState);
    sticky.update('Tổng phải trả', fmtVND(grand));
    // Bảng từng người đặt dưới bố cục 2 cột (rộng hết khung), như bảng
    // lịch trả nợ của lai-vay.
    $('cthd-schedule').innerHTML = '<h3 class="m2-schedule-title">Từng người phải trả</h3>'
      + '<p class="m2-schedule-hint">Bảng có 3 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Người</th><th>Phần riêng</th><th>Phải trả (làm tròn nghìn)</th></tr></thead><tbody>'
      + results.map(p => `<tr><td>${p.name.replace(/</g, '&lt;')}</td><td>${p.extra === 0 ? '—' : fmtVND(p.extra)}</td><td><strong>${fmtVND(p.pay)}</strong></td></tr>`).join('')
      + '</tbody></table>'
      + (diff !== 0 ? `<p class="note">Do làm tròn nghìn, tổng thu được ${fmtVND(totalRounded)} — ${diff > 0 ? 'dư' : 'thiếu'} ${fmtVND(Math.abs(diff))} so với hóa đơn.</p>` : '');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const total = parseNum($('cthd-total').value);
    const tipPct = parseNum($('cthd-tip').value);
    function fail(el, msg, emptyText) {
      if (showErrors && el) {
        markErr(el, msg);
        focusEl(el);
      }
      M2.renderEmpty($('cthd-out'), emptyText);
      $('cthd-schedule').innerHTML = '';
      return false;
    }
    if (!(total > 0)) {
      return fail($('cthd-total'), 'Ô Tổng hóa đơn chưa đúng — nhập số lớn hơn 0, ví dụ 1.000.000.', 'Nhập tổng hóa đơn để xem kết quả chia tiền.');
    }
    if (tipPct < 0) {
      return fail($('cthd-tip'), 'Ô Tiền boa chưa đúng — nhập số từ 0 trở lên, ví dụ 10.', 'Nhập tổng hóa đơn để xem kết quả chia tiền.');
    }
    const people = Array.from(root.querySelectorAll('[data-cthd-person]')).map(row => ({
      name: row.querySelector('[data-cthd-name]').value.trim() || 'Người',
      extra: parseNum(row.querySelector('[data-cthd-extra]').value),
    }));
    if (!people.length) {
      return fail(null, '', 'Nhập số người để xem kết quả chia tiền.');
    }
    const tip = total * tipPct / 100;
    const grand = total + tip;
    const sumExtra = people.reduce((s, p) => s + p.extra, 0);
    const shared = (grand - sumExtra) / people.length;
    const roundK = v => Math.round(v / 1000) * 1000;
    const results = people.map(p => ({ ...p, pay: roundK(shared + p.extra) }));
    const totalRounded = results.reduce((s, p) => s + p.pay, 0);
    const diff = totalRounded - grand;
    render(total, tipPct, tip, grand, sumExtra, shared, results, totalRounded, diff);
    return true;
  }

  // Ô tiền chính tự thêm dấu chấm phân cách nghìn khi gõ. Ô phần riêng
  // KHÔNG gắn bindMoneyFormat: nó có thể âm (được bớt), mà hàm đó xóa
  // dấu trừ khi gõ.
  M2.bindMoneyFormat($('cthd-total'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['cthd-total', 'cthd-tip'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });
  // Ô số người chỉ dựng lại danh sách khi 'change' — dựng lại khi đang
  // gõ 'input' sẽ làm mất focus.
  $('cthd-count').addEventListener('change', function () {
    renderPeople();
    tryRender(false);
  });
  // Tên/phần riêng từng người tính lại khi gõ (ủy quyền trên khung chứa).
  $('cthd-people').addEventListener('input', liveCalc);

  renderPeople();
  // Tính ngay với số mặc định để mở trang đã thấy kết quả.
  tryRender(true);
}
