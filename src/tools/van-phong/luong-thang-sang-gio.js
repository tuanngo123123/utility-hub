// Lương tháng → lương giờ — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2. Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js. Ô lương tháng dùng M2.bindMoneyFormat.
export const meta = {
  id: 'luong-thang-sang-gio',
  name: 'Lương tháng → lương giờ',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Đổi lương tháng ra lương giờ, lương ngày và lương phút theo số ngày làm việc thực tế.',
  keywords: 'lương giờ, lương tháng sang lương giờ, tính lương theo giờ, hourly wage',
  icon: '💰',
  seoTitle: 'Lương tháng → lương giờ | tính lương theo giờ, ngày, phút',
  seoDesc: 'Nhập lương tháng, số ngày làm việc và giờ làm mỗi ngày để biết bạn kiếm được bao nhiêu mỗi giờ, mỗi ngày, mỗi phút.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="ltg-month">Lương tháng</label>
          <span class="input-unit"><input id="ltg-month" class="m2-salary" type="text" inputmode="decimal" value="26.000.000" placeholder="Ví dụ: 26.000.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="ltg-days">Số ngày làm việc / tháng</label>
            <input id="ltg-days" class="m2-num" type="number" min="1" max="31" step="1" value="26">
          </div>
          <div class="field m2-field">
            <label for="ltg-hours">Số giờ làm việc / ngày</label>
            <input id="ltg-hours" class="m2-num" type="number" min="1" max="24" step="0.5" value="8">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="ltg-result-card">
      <div id="ltg-out"></div>
    </div>
  </div>
  <p class="note">Ví dụ: lương 26.000.000₫/tháng, làm 26 ngày × 8 giờ → 125.000₫/giờ. <button type="button" class="m2-example-link" id="ltg-example">Điền vào công cụ ↑</button></p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + ' ₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  // Giữ đúng cách hiển thị số của bản gốc (tối đa 2 chữ số thập phân,
  // không ép đủ 2 chữ số): UH.fmtNum mặc định 0 chữ số thập phân.
  const fmtDec = (n, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n);
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ltg-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ltg-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ltg-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lương giờ',
  });

  function render(month, days, hours, perDay, perHour, perMin) {
    const totalHours = days * hours;
    const pctLine = 'Lương tháng ' + fmtVND(month) + ' · ' + fmtDec(days) + ' ngày × ' + fmtDec(hours) + ' giờ';
    lastCopyText = 'Lương tháng ' + fmtVND(month) + ' · Làm ' + fmtDec(days) + ' ngày × ' + fmtDec(hours) + ' giờ'
      + ' · Lương mỗi giờ: ' + fmtVND(perHour) + '/giờ'
      + ' · Lương mỗi ngày: ' + fmtVND(perDay) + '/ngày'
      + ' · Lương mỗi phút: ' + fmtVND(perMin) + '/phút'
      + ' · Tổng giờ làm/tháng: ' + fmtDec(totalHours) + ' giờ';
    M2.renderResult($('ltg-out'), {
      label: 'Lương mỗi giờ',
      value: fmtVND(perHour) + '/giờ',
      pctLine,
      rows: [
        { label: 'Lương mỗi ngày', value: fmtVND(perDay) + '/ngày' },
        { label: 'Lương mỗi phút', value: fmtVND(perMin) + '/phút' },
        { label: 'Tổng giờ làm / tháng', value: fmtDec(totalHours) + ' giờ' },
      ],
      steps: [
        { label: 'Lương tháng', sub: '', amount: fmtVND(month) },
        { label: 'Lương mỗi ngày', sub: fmtVND(month) + ' ÷ ' + fmtDec(days) + ' ngày', amount: fmtVND(perDay) + '/ngày' },
        { label: 'Lương mỗi giờ', sub: fmtVND(perDay) + ' ÷ ' + fmtDec(hours) + ' giờ', amount: fmtVND(perHour) + '/giờ' },
        { label: 'Lương mỗi phút', sub: fmtVND(perHour) + ' ÷ 60 phút', amount: fmtVND(perMin) + '/phút' },
        { label: 'Tổng giờ làm / tháng', sub: fmtDec(days) + ' ngày × ' + fmtDec(hours) + ' giờ', amount: fmtDec(totalHours) + ' giờ' },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lương giờ',
      shareTitle: 'Lương tháng → lương giờ',
      image: {
        title: 'LƯƠNG THÁNG → LƯƠNG GIỜ',
        file: 'luong-thang-sang-gio.png',
        heroLabel: 'Lương mỗi giờ',
        heroValue: fmtVND(perHour) + '/giờ',
        pctLine,
        rows: [
          ['Lương tháng', fmtVND(month), false],
          ['Lương mỗi ngày', fmtVND(perDay) + '/ngày', false],
          ['Lương mỗi phút', fmtVND(perMin) + '/phút', false],
          ['Tổng giờ làm / tháng', fmtDec(totalHours) + ' giờ', false],
          ['Lương mỗi giờ', fmtVND(perHour) + '/giờ', true],
        ],
      },
    }, stepsState);
    sticky.update('Lương/giờ', fmtVND(perHour) + '/giờ');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const monthRaw = $('ltg-month').value.trim();
    const daysRaw = $('ltg-days').value.trim();
    const hoursRaw = $('ltg-hours').value.trim();
    const month = parseNum(monthRaw);
    const days = parseNum(daysRaw);
    const hours = parseNum(hoursRaw);
    // Ô lương trống → chỉ hiện thẻ trống, không báo đỏ (kể cả ở lần tính đầu).
    if (monthRaw === '') {
      M2.renderEmpty($('ltg-out'), 'Nhập lương tháng để xem lương giờ.');
      return false;
    }
    if (!(month > 0)) {
      if (showErrors) {
        markErr($('ltg-month'), 'Vui lòng nhập lương tháng lớn hơn 0.');
        focusEl($('ltg-month'));
      }
      M2.renderEmpty($('ltg-out'), 'Nhập lương tháng để xem lương giờ.');
      return false;
    }
    // Ô ngày/giờ trống là "chưa nhập" — chỉ hiện thẻ trống, không báo đỏ.
    if (daysRaw === '' || hoursRaw === '') {
      M2.renderEmpty($('ltg-out'), 'Nhập lương tháng để xem lương giờ.');
      return false;
    }
    if (!(days > 0) || !(hours > 0)) {
      if (showErrors) {
        if (!(days > 0)) {
          markErr($('ltg-days'), 'Số ngày và số giờ làm việc phải lớn hơn 0.');
          focusEl($('ltg-days'));
        } else {
          markErr($('ltg-hours'), 'Số ngày và số giờ làm việc phải lớn hơn 0.');
          focusEl($('ltg-hours'));
        }
      }
      M2.renderEmpty($('ltg-out'), 'Nhập lương tháng để xem lương giờ.');
      return false;
    }
    const perDay = month / days;
    const perHour = perDay / hours;
    const perMin = perHour / 60;
    render(month, days, hours, perDay, perHour, perMin);
    return true;
  }

  M2.bindMoneyFormat($('ltg-month'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ltg-month', 'ltg-days', 'ltg-hours'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('ltg-example').addEventListener('click', function () {
    $('ltg-month').value = '26.000.000';
    $('ltg-days').value = '26';
    $('ltg-hours').value = '8';
    ['ltg-month', 'ltg-days', 'ltg-hours'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
