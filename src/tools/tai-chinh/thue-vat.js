// Tính thuế VAT & tách hóa đơn — cộng VAT hoặc tách VAT khỏi giá đã có thuế.
// Bố cục MẪU 2: 2 tab nội bộ dùng CHUNG ô số tiền + thuế suất, chỉ khác
// hướng tính; 1 thẻ kết quả chung. Tính trực tiếp khi nhập, không nút
// Tính / Đặt lại / Điền ví dụ; giá trị mặc định của các ô nhập chính
// là ví dụ tính sẵn. Công thức giữ trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng
// chung qua UH.m2.
export const meta = {
  id: 'thue-vat',
  name: 'Tính thuế VAT & tách hóa đơn',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Cộng VAT vào giá chưa thuế hoặc tách VAT ra khỏi giá đã có thuế: xem tiền trước thuế, tiền VAT và tổng thanh toán.',
  keywords: 'tính VAT, thuế giá trị gia tăng, tách VAT, giá chưa VAT, hóa đơn VAT 8% 10%',
  icon: '🧮',
  seoTitle: 'Tính thuế VAT & tách hóa đơn — VAT 8%, 10% hoặc tùy chọn',
  seoDesc: 'Cộng VAT vào giá chưa thuế hoặc tách VAT khỏi giá đã có thuế với thuế suất 8%, 10% hoặc tùy chọn. Tính ngay, miễn phí.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="tvat-tab-add">Chưa VAT → Có VAT</button>
      <button type="button" class="tab" id="tvat-tab-split">Có VAT → Tách ra</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="tvat-amount">Số tiền (₫)</label>
          <span class="input-unit"><input id="tvat-amount" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
        </div>
        <div class="field m2-field">
          <label for="tvat-rate">Thuế suất VAT</label>
          <select id="tvat-rate" class="m2-select">
            <option value="10">10% (mức phổ biến)</option>
            <option value="8">8% (mức giảm)</option>
            <option value="5">5%</option>
            <option value="0">0%</option>
            <option value="custom">Khác…</option>
          </select>
        </div>
      </div>
      <div class="field m2-field" id="tvat-custom-wrap" style="display:none">
        <label for="tvat-custom">Thuế suất tùy chọn (%)</label>
        <span class="input-unit"><input id="tvat-custom" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 7,5"><span class="unit">%</span></span>
      </div>
    </div>
    <div class="m2-result-card" id="tvat-result-card">
      <div id="tvat-out"></div>
    </div>
  </div>
  <p class="note">Tách VAT: tiền trước thuế = giá đã có VAT ÷ (1 + thuế suất). Ví dụ: 1.100.000₫ đã gồm VAT 10% → trước thuế 1.000.000₫, VAT 100.000₫.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tvat-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tvat-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function fmtRate(n) {
    // Hiển thị thuế suất gọn: 7,5 thay vì 7.5000000001
    return (Math.round(n * 100) / 100).toLocaleString('vi-VN');
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let direction = 'add';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tvat-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả VAT',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const amountRaw = $('tvat-amount').value.trim();
    if (!amountRaw) {
      M2.renderEmpty($('tvat-out'), 'Nhập số tiền để tính VAT.');
      return false;
    }
    const amount = parseNum(amountRaw);
    const isCustom = $('tvat-rate').value === 'custom';
    const rate = isCustom ? parseNum($('tvat-custom').value) : parseNum($('tvat-rate').value);
    if (!(amount > 0)) {
      if (showErrors) {
        markErr($('tvat-amount'), 'Ô Số tiền chưa đúng — nhập số lớn hơn 0, ví dụ 1.000.000.');
        focusEl($('tvat-amount'));
      }
      M2.renderEmpty($('tvat-out'), 'Nhập số tiền để tính VAT.');
      return false;
    }
    if (rate < 0 || rate > 100) {
      if (showErrors) {
        const rateEl = isCustom ? $('tvat-custom') : $('tvat-rate');
        markErr(rateEl, 'Ô Thuế suất chưa đúng — nhập từ 0% đến 100%, ví dụ 10.');
        focusEl(rateEl);
      }
      M2.renderEmpty($('tvat-out'), 'Nhập số tiền để tính VAT.');
      return false;
    }
    const r = rate / 100;
    let before, vat, total;
    if (direction === 'add') {
      before = amount;
      vat = amount * r;
      total = amount + vat;
    } else {
      total = amount;
      before = amount / (1 + r);
      vat = total - before;
    }
    const rateLabel = fmtRate(rate) + '%';
    const isAdd = direction === 'add';
    const heroLabel = isAdd ? 'Tổng thanh toán (đã gồm VAT)' : 'Tiền trước thuế';
    const heroValue = fmtVND(isAdd ? total : before);
    const pctLine = (isAdd ? 'Giá chưa VAT ' : 'Giá đã gồm VAT ') + fmtVND(amount) + ' · VAT ' + rateLabel;
    const rows = isAdd
      ? [
        { label: 'Tiền trước thuế', value: fmtVND(before) },
        { label: 'Tiền VAT (' + rateLabel + ')', value: fmtVND(vat) },
      ]
      : [
        { label: 'Tiền VAT (' + rateLabel + ')', value: fmtVND(vat) },
        { label: 'Tổng thanh toán', value: fmtVND(total) },
      ];
    const steps = [
      { label: 'Tiền trước thuế', sub: isAdd ? '' : fmtVND(total) + ' ÷ (1 + ' + rateLabel + ')', amount: fmtVND(before) },
      { label: 'Tiền VAT (' + rateLabel + ')', sub: isAdd ? fmtVND(before) + ' × ' + rateLabel : fmtVND(total) + ' − ' + fmtVND(before), amount: fmtVND(vat) },
      { label: 'Tổng thanh toán', sub: '', amount: fmtVND(total) },
    ];
    lastCopyText = isAdd
      ? 'Giá chưa VAT ' + fmtVND(amount) + ' · VAT ' + rateLabel + ' = ' + fmtVND(vat) + ' · Tổng thanh toán ' + fmtVND(total)
      : 'Giá đã gồm VAT ' + fmtVND(amount) + ' · Trước thuế ' + fmtVND(before) + ' · VAT ' + rateLabel + ' = ' + fmtVND(vat);
    M2.renderResult($('tvat-out'), {
      label: heroLabel,
      value: heroValue,
      pctLine,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả VAT',
      shareTitle: 'Tính thuế VAT & tách hóa đơn',
      image: {
        title: 'THUẾ VAT & TÁCH HÓA ĐƠN',
        file: 'thue-vat.png',
        heroLabel,
        heroValue,
        pctLine,
        rows: [
          ['Tiền trước thuế', fmtVND(before), false],
          ['Tiền VAT (' + rateLabel + ')', fmtVND(vat), false],
          ['Tổng thanh toán', fmtVND(total), true],
        ],
      },
    }, stepsState);
    sticky.update(isAdd ? 'Tổng thanh toán' : 'Trước thuế', heroValue);
    return true;
  }

  $('tvat-rate').addEventListener('change', () => {
    $('tvat-custom-wrap').style.display = $('tvat-rate').value === 'custom' ? '' : 'none';
    tryRender(true);
  });
  $('tvat-tab-add').addEventListener('click', () => {
    if (direction === 'add') return;
    direction = 'add';
    $('tvat-tab-add').classList.add('tab-active');
    $('tvat-tab-split').classList.remove('tab-active');
    tryRender(true);
  });
  $('tvat-tab-split').addEventListener('click', () => {
    if (direction === 'split') return;
    direction = 'split';
    $('tvat-tab-split').classList.add('tab-active');
    $('tvat-tab-add').classList.remove('tab-active');
    tryRender(true);
  });

  M2.bindMoneyFormat($('tvat-amount'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tvat-amount', 'tvat-rate', 'tvat-custom'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
