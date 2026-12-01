// Tính phép năm — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2. Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js. Cả ngày vào làm VÀ năm thâm niên đều trống là trạng
// thái mặc định hợp lệ: lúc tải trang chỉ hiện thẻ trống, không báo đỏ
// (bản gốc chỉ toast khi bấm Tính; ở M2 không có nút nên không toast).
export const meta = {
  id: 'phep-nam',
  name: 'Tính phép năm',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Tính số ngày phép năm theo Bộ luật Lao động 2019: theo thâm niên và tính chất công việc.',
  keywords: 'phép năm, ngày nghỉ phép, Bộ luật Lao động 2019, thâm niên, annual leave',
  icon: '🏖️',
  seoTitle: 'Tính phép năm 2026 — theo Bộ luật Lao động 2019',
  seoDesc: 'Tính số ngày nghỉ phép năm của bạn theo thâm niên và tính chất công việc, kèm số ngày phép còn lại sau khi trừ ngày đã nghỉ.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="pn-start">Ngày vào làm</label>
          <input id="pn-start" class="m2-num" type="date">
        </div>
        <div class="field m2-field">
          <label for="pn-type">Tính chất công việc</label>
          <select id="pn-type" class="m2-select">
            <option value="12">Bình thường — 12 ngày/năm</option>
            <option value="14">Nặng nhọc, độc hại, nguy hiểm — 14 ngày/năm</option>
            <option value="16">Đặc biệt nặng nhọc, độc hại, nguy hiểm — 16 ngày/năm</option>
          </select>
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="pn-years">Số năm thâm niên (để trống = tự tính từ ngày vào làm)</label>
          <input id="pn-years" class="m2-num" type="number" min="0" step="1" placeholder="Ví dụ: 7">
        </div>
        <div class="field m2-field">
          <label for="pn-taken">Số ngày phép đã nghỉ trong năm</label>
          <input id="pn-taken" class="m2-num" type="number" min="0" step="0.5" value="0">
        </div>
      </div>
      <p class="muted">Ví dụ: công việc bình thường (12 ngày), thâm niên 7 năm, đã nghỉ 3 ngày → tổng 13 ngày, còn lại 10 ngày. <button type="button" class="m2-example-link" id="pn-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="pn-result-card">
      <div id="pn-out"></div>
    </div>
  </div>
  <p class="note">Quy định: đủ 12 tháng làm việc được hưởng đủ phép năm; cứ đủ 5 năm làm việc cho cùng người sử dụng lao động thì được tăng thêm 1 ngày phép. Người làm chưa đủ 12 tháng được hưởng phép theo tỷ lệ số tháng đã làm.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const parseNum = U.parseNum || (s => { const v = parseFloat(String(s == null ? '' : s).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; });
  // Giữ đúng cách hiển thị số của bản gốc (tối đa 2 chữ số thập phân,
  // không ép đủ 2 chữ số): UH.fmtNum mặc định 0 chữ số thập phân.
  const fmtDec = (n, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n);
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('pn-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('pn-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('pn-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả phép năm',
  });

  function render(o) {
    const totalLabel = 'Tổng phép năm' + (o.prorated ? ' (tính theo tỷ lệ tháng đã làm)' : '');
    const yearsText = fmtDec(o.years) + ' năm' + (o.monthsWorked !== null ? ' (' + fmtDec(o.monthsWorked) + ' tháng)' : '');
    const pctLine = 'Thâm niên ' + yearsText + ' · Phép cơ bản ' + fmtDec(o.base) + ' ngày · Đã nghỉ ' + fmtDec(o.taken) + ' ngày';
    lastCopyText = 'Phép năm: thâm niên ' + yearsText
      + ' · Phép cơ bản theo công việc: ' + fmtDec(o.base) + ' ngày'
      + ' · Cộng thêm do thâm niên: +' + fmtDec(o.bonus) + ' ngày'
      + ' · ' + totalLabel + ': ' + fmtDec(o.total) + ' ngày'
      + ' · Đã nghỉ: ' + fmtDec(o.taken) + ' ngày'
      + ' · Còn lại: ' + fmtDec(o.remain) + ' ngày';
    M2.renderResult($('pn-out'), {
      label: totalLabel,
      value: fmtDec(o.total) + ' ngày',
      pctLine,
      rows: [
        { label: 'Thâm niên', value: yearsText },
        { label: 'Phép cơ bản theo công việc', value: fmtDec(o.base) + ' ngày' },
        { label: 'Cộng thêm do thâm niên (+1 ngày / 5 năm)', value: '+' + fmtDec(o.bonus) + ' ngày' },
        { label: 'Đã nghỉ', value: fmtDec(o.taken) + ' ngày' },
        { label: 'Còn lại', value: fmtDec(o.remain) + ' ngày', strong: true },
      ],
      steps: [
        { label: 'Phép cơ bản theo công việc', sub: '', amount: fmtDec(o.base) + ' ngày' },
        { label: 'Cộng thêm do thâm niên', sub: fmtDec(o.years) + ' năm ÷ 5 năm = ' + fmtDec(o.bonus) + ' ngày', amount: '+' + fmtDec(o.bonus) + ' ngày' },
        { label: totalLabel, sub: o.prorated ? fmtDec(o.base + o.bonus) + ' ngày × ' + fmtDec(o.monthsWorked) + ' tháng ÷ 12' : fmtDec(o.base) + ' ngày + ' + fmtDec(o.bonus) + ' ngày', amount: fmtDec(o.total) + ' ngày' },
        { label: 'Đã nghỉ', sub: '', amount: fmtDec(o.taken) + ' ngày' },
        { label: 'Còn lại', sub: fmtDec(o.total) + ' ngày − ' + fmtDec(o.taken) + ' ngày', amount: fmtDec(o.remain) + ' ngày' },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả phép năm',
      shareTitle: 'Tính phép năm',
      image: {
        title: 'PHÉP NĂM',
        file: 'phep-nam.png',
        heroLabel: totalLabel,
        heroValue: fmtDec(o.total) + ' ngày',
        pctLine,
        rows: [
          ['Thâm niên', yearsText, false],
          ['Phép cơ bản theo công việc', fmtDec(o.base) + ' ngày', false],
          ['Cộng thêm do thâm niên', '+' + fmtDec(o.bonus) + ' ngày', false],
          ['Đã nghỉ', fmtDec(o.taken) + ' ngày', false],
          ['Còn lại', fmtDec(o.remain) + ' ngày', true],
        ],
      },
    }, stepsState);
    sticky.update('Phép năm', fmtDec(o.total) + ' ngày');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const startEl = $('pn-start'), typeEl = $('pn-type'), yearsEl = $('pn-years'), takenEl = $('pn-taken');
    const base = +typeEl.value;
    const taken = Math.max(0, parseNum(takenEl.value));
    let years = parseNum(yearsEl.value);
    let monthsWorked = null;
    if (!yearsEl.value.trim() && startEl.value) {
      const start = new Date(startEl.value + 'T00:00:00');
      const now = new Date();
      monthsWorked = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
      if (now.getDate() < start.getDate()) monthsWorked--;
      if (monthsWorked < 0) {
        if (showErrors) {
          markErr(startEl, 'Ngày vào làm không thể ở tương lai.');
          focusEl(startEl);
        }
        M2.renderEmpty($('pn-out'), 'Nhập ngày vào làm hoặc số năm thâm niên để xem phép năm.');
        return false;
      }
      years = Math.floor(monthsWorked / 12);
    }
    if (!startEl.value && !yearsEl.value.trim()) {
      M2.renderEmpty($('pn-out'), 'Nhập ngày vào làm hoặc số năm thâm niên để xem phép năm.');
      return false;
    }
    const bonus = Math.floor(years / 5);
    let total = base + bonus;
    let prorated = false;
    if (monthsWorked !== null && monthsWorked < 12) {
      total = Math.round(((base + bonus) * monthsWorked / 12) * 10) / 10;
      prorated = true;
    }
    const remain = Math.max(0, total - taken);
    render({ base, years, monthsWorked, bonus, total, prorated, taken, remain });
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['pn-start', 'pn-type', 'pn-years', 'pn-taken'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('pn-example').addEventListener('click', function () {
    $('pn-start').value = '';
    $('pn-type').value = '12';
    $('pn-years').value = '7';
    $('pn-taken').value = '3';
    ['pn-start', 'pn-type', 'pn-years', 'pn-taken'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
