// Tính lương tăng ca — hệ số 150/200/300% theo Bộ luật Lao động.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; ghi chú Điều 98 Bộ luật Lao động 2019 đặt dưới
// bố cục 2 cột. Công thức giữ trong init(); thẻ kết quả, bảng từng bước,
// 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'luong-tang-ca',
  name: 'Tính lương tăng ca',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Tính tiền làm thêm giờ theo luật: ngày thường 150%, ngày nghỉ tuần 200%, ngày lễ Tết 300% lương giờ. Giờ công chuẩn 26 ngày × 8 giờ, cho sửa.',
  keywords: 'tính lương tăng ca, làm thêm giờ, lương OT, hệ số tăng ca 150 200 300',
  icon: '⏰',
  seoTitle: 'Tính lương tăng ca — hệ số 150% / 200% / 300% theo luật',
  seoDesc: 'Tính tiền tăng ca ngày thường 150%, nghỉ tuần 200%, lễ Tết 300% theo Bộ luật Lao động. Giờ công chuẩn 26 ngày × 8 giờ, chỉnh được.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="ltc-salary">Lương tháng (₫)</label>
          <span class="input-unit"><input id="ltc-salary" class="m2-salary" type="text" inputmode="decimal" value="10.400.000" placeholder="Ví dụ: 10.400.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="ltc-days">Số ngày công chuẩn / tháng</label>
            <input id="ltc-days" class="m2-num" type="number" min="1" max="31" step="1" value="26">
          </div>
          <div class="field m2-field">
            <label for="ltc-hours">Số giờ làm việc / ngày</label>
            <input id="ltc-hours" class="m2-num" type="number" min="1" max="24" step="1" value="8">
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="ltc-normal">Giờ tăng ca ngày thường (150%)</label>
            <input id="ltc-normal" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 10">
          </div>
          <div class="field m2-field">
            <label for="ltc-weekend">Giờ tăng ca ngày nghỉ tuần (200%)</label>
            <input id="ltc-weekend" class="m2-num" type="text" inputmode="decimal" value="8" placeholder="Ví dụ: 8">
          </div>
        </div>
        <div class="field m2-field">
          <label for="ltc-holiday">Giờ tăng ca ngày lễ, Tết (300%)</label>
          <input id="ltc-holiday" class="m2-num" type="text" inputmode="decimal" value="8" placeholder="Ví dụ: 8">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="ltc-result-card">
      <div id="ltc-out"></div>
    </div>
  </div>
  <p class="note">Căn cứ Điều 98 Bộ luật Lao động 2019: làm thêm ngày thường ít nhất 150%, ngày nghỉ hằng tuần 200%, ngày nghỉ lễ Tết 300% tiền lương giờ. Lương giờ = lương tháng ÷ (số ngày công chuẩn × số giờ/ngày). Mặc định 26 ngày × 8 giờ = 208 giờ/tháng.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const fmtDec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN');
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ltc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ltc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ltc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lương tăng ca',
  });

  function render(salary, days, hoursDay, hNormal, hWeekend, hHoliday) {
    const stdHours = days * hoursDay;
    const hourly = salary / stdHours;
    const payNormal = hNormal * hourly * 1.5;
    const payWeekend = hWeekend * hourly * 2;
    const payHoliday = hHoliday * hourly * 3;
    const total = payNormal + payWeekend + payHoliday;
    const income = salary + total;
    const pctLine = 'Lương giờ ' + fmtVND(hourly) + ' · ' + fmtNum(stdHours) + ' giờ chuẩn/tháng';
    const steps = [
      { label: 'Lương giờ', sub: fmtVND(salary) + ' ÷ ' + fmtNum(stdHours) + ' giờ chuẩn/tháng', amount: fmtVND(hourly) },
      { label: 'Tăng ca ngày thường', sub: fmtDec(hNormal) + ' giờ × 150% × ' + fmtVND(hourly), amount: fmtVND(payNormal) },
      { label: 'Tăng ca nghỉ tuần', sub: fmtDec(hWeekend) + ' giờ × 200% × ' + fmtVND(hourly), amount: fmtVND(payWeekend) },
      { label: 'Tăng ca lễ, Tết', sub: fmtDec(hHoliday) + ' giờ × 300% × ' + fmtVND(hourly), amount: fmtVND(payHoliday) },
      { label: 'Tổng tiền tăng ca', sub: '', amount: fmtVND(total) },
    ];
    lastCopyText = 'Lương tháng ' + fmtVND(salary) + ' · Lương giờ ' + fmtVND(hourly)
      + ' · Tăng ca thường ' + fmtVND(payNormal) + ' · Nghỉ tuần ' + fmtVND(payWeekend)
      + ' · Lễ Tết ' + fmtVND(payHoliday) + ' · Tổng tiền tăng ca: ' + fmtVND(total)
      + ' · Tổng thu nhập tháng: ' + fmtVND(income);
    M2.renderResult($('ltc-out'), {
      label: 'Tổng tiền tăng ca',
      value: fmtVND(total),
      pctLine,
      rows: [
        { label: 'Tăng ca ngày thường — ' + fmtDec(hNormal) + ' giờ × 150%', value: fmtVND(payNormal) },
        { label: 'Tăng ca nghỉ tuần — ' + fmtDec(hWeekend) + ' giờ × 200%', value: fmtVND(payWeekend) },
        { label: 'Tăng ca lễ, Tết — ' + fmtDec(hHoliday) + ' giờ × 300%', value: fmtVND(payHoliday) },
        { label: 'Tổng thu nhập tháng (lương + tăng ca)', value: fmtVND(income) },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lương tăng ca',
      shareTitle: 'Tính lương tăng ca',
      image: {
        title: 'LƯƠNG TĂNG CA',
        file: 'luong-tang-ca.png',
        heroLabel: 'Tổng tiền tăng ca',
        heroValue: fmtVND(total),
        pctLine,
        rows: [
          ['Lương tháng', fmtVND(salary), false],
          ['Lương giờ', fmtVND(hourly), false],
          ['Tổng thu nhập tháng', fmtVND(income), false],
          ['Tổng tiền tăng ca', fmtVND(total), true],
        ],
      },
    }, stepsState);
    sticky.update('Tăng ca', fmtVND(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const salary = parseNum($('ltc-salary').value);
    const days = parseNum($('ltc-days').value);
    const hoursDay = parseNum($('ltc-hours').value);
    const hNormal = parseNum($('ltc-normal').value);
    const hWeekend = parseNum($('ltc-weekend').value);
    const hHoliday = parseNum($('ltc-holiday').value);
    if (!(salary > 0)) {
      if (showErrors) {
        markErr($('ltc-salary'), 'Vui lòng nhập lương tháng lớn hơn 0.');
        focusEl($('ltc-salary'));
      }
      M2.renderEmpty($('ltc-out'), 'Nhập lương tháng để xem tiền tăng ca.');
      return false;
    }
    if (!(days > 0) || !(hoursDay > 0)) {
      if (showErrors) {
        const badEl = !(days > 0) ? $('ltc-days') : $('ltc-hours');
        markErr(badEl, 'Ngày công chuẩn và giờ/ngày phải lớn hơn 0.');
        focusEl(badEl);
      }
      M2.renderEmpty($('ltc-out'), 'Nhập lương tháng để xem tiền tăng ca.');
      return false;
    }
    if (hNormal < 0 || hWeekend < 0 || hHoliday < 0) {
      if (showErrors) {
        const badEl = hNormal < 0 ? $('ltc-normal') : (hWeekend < 0 ? $('ltc-weekend') : $('ltc-holiday'));
        markErr(badEl, 'Số giờ tăng ca không được âm.');
        focusEl(badEl);
      }
      M2.renderEmpty($('ltc-out'), 'Nhập lương tháng để xem tiền tăng ca.');
      return false;
    }
    render(salary, days, hoursDay, hNormal, hWeekend, hHoliday);
    return true;
  }

  M2.bindMoneyFormat($('ltc-salary'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ltc-salary', 'ltc-days', 'ltc-hours', 'ltc-normal', 'ltc-weekend', 'ltc-holiday'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
