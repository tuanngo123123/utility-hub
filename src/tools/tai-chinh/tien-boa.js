// Tính tiền boa & chia tiền boa — nút nhanh 5/10/15/20%.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; nút nhanh đổi sang dạng .m2-quick. Công thức giữ
// trong init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng
// chung qua UH.m2.
export const meta = {
  id: 'tien-boa',
  name: 'Tính tiền boa & chia tiền boa',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Tính tiền boa theo phần trăm hóa đơn (nút nhanh 5/10/15/20%), tổng phải trả và mỗi người trả bao nhiêu khi chia đều.',
  keywords: 'tính tiền boa, tip bao nhiêu, chia tiền boa, tiền tip nhà hàng',
  icon: '💸',
  seoTitle: 'Tính tiền boa & chia tiền boa — nút nhanh 5/10/15/20%',
  seoDesc: 'Tính tiền boa theo % hóa đơn, tổng phải trả và số tiền mỗi người trả khi chia đều. Nút nhanh 5%, 10%, 15%, 20%.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="tb-total">Tổng hóa đơn (₫)</label>
          <span class="input-unit"><input id="tb-total" class="m2-salary" type="text" inputmode="decimal" value="500.000" placeholder="Ví dụ: 500.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tb-pct">Tỷ lệ boa (%)</label>
            <input id="tb-pct" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 10">
            <div class="m2-quick" aria-label="Chọn nhanh tỷ lệ boa">
              <button type="button" class="m2-quick-btn" data-tb-quick="5">5%</button>
              <button type="button" class="m2-quick-btn" data-tb-quick="10">10%</button>
              <button type="button" class="m2-quick-btn" data-tb-quick="15">15%</button>
              <button type="button" class="m2-quick-btn" data-tb-quick="20">20%</button>
            </div>
          </div>
          <div class="field m2-field">
            <label for="tb-people">Số người chia</label>
            <input id="tb-people" class="m2-num" type="number" min="1" max="100" step="1" value="2">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tb-result-card">
      <div id="tb-out"></div>
    </div>
  </div>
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
  const markErr = U.markFieldError || function (el, msg) { $('tb-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tb-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tb-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tiền boa',
  });

  function render(total, pct, people) {
    const tip = total * pct / 100;
    const grand = total + tip;
    const pctLine = 'Hóa đơn ' + fmtVND(total) + ' · Boa ' + fmtDec(pct) + '% · ' + people + ' người';
    const steps = [
      { label: 'Tiền boa', sub: fmtVND(total) + ' × ' + fmtDec(pct) + '%', amount: fmtVND(tip) },
      { label: 'Tổng phải trả', sub: fmtVND(total) + ' + ' + fmtVND(tip), amount: fmtVND(grand) },
      { label: 'Mỗi người trả', sub: fmtVND(grand) + ' ÷ ' + people + ' người', amount: fmtVND(grand / people) },
      { label: 'Tiền boa mỗi người', sub: fmtVND(tip) + ' ÷ ' + people + ' người', amount: fmtVND(tip / people) },
    ];
    lastCopyText = 'Hóa đơn ' + fmtVND(total) + ' · Boa ' + fmtDec(pct) + '% · ' + people + ' người'
      + ' · Tiền boa: ' + fmtVND(tip) + ' · Tổng phải trả: ' + fmtVND(grand)
      + ' · Mỗi người trả: ' + fmtVND(grand / people) + ' · Tiền boa mỗi người: ' + fmtVND(tip / people);
    M2.renderResult($('tb-out'), {
      label: 'Tổng phải trả',
      value: fmtVND(grand),
      pctLine,
      rows: [
        { label: 'Tiền boa (' + fmtDec(pct) + '%)', value: fmtVND(tip) },
        { label: 'Mỗi người trả (' + people + ' người)', value: fmtVND(grand / people) },
        { label: 'Tiền boa mỗi người', value: fmtVND(tip / people) },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tiền boa',
      shareTitle: 'Tính tiền boa & chia tiền boa',
      image: {
        title: 'TIỀN BOA & CHIA TIỀN',
        file: 'tien-boa.png',
        heroLabel: 'Tổng phải trả',
        heroValue: fmtVND(grand),
        pctLine,
        rows: [
          ['Hóa đơn', fmtVND(total), false],
          ['Tiền boa', fmtVND(tip), false],
          ['Mỗi người trả', fmtVND(grand / people), false],
          ['Tổng phải trả', fmtVND(grand), true],
        ],
      },
    }, stepsState);
    sticky.update('Tổng phải trả', fmtVND(grand));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const total = parseNum($('tb-total').value);
    const pct = parseNum($('tb-pct').value);
    const people = Math.max(1, Math.round(parseNum($('tb-people').value) || 1));
    if (!(total > 0)) {
      if (showErrors) {
        markErr($('tb-total'), 'Vui lòng nhập tổng hóa đơn lớn hơn 0.');
        focusEl($('tb-total'));
      }
      M2.renderEmpty($('tb-out'), 'Nhập tổng hóa đơn để xem tiền boa.');
      return false;
    }
    if (pct < 0) {
      if (showErrors) {
        markErr($('tb-pct'), 'Tỷ lệ boa không được âm.');
        focusEl($('tb-pct'));
      }
      M2.renderEmpty($('tb-out'), 'Nhập tổng hóa đơn để xem tiền boa.');
      return false;
    }
    render(total, pct, people);
    return true;
  }

  M2.bindMoneyFormat($('tb-total'));

  root.querySelectorAll('[data-tb-quick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const el = $('tb-pct');
      el.value = fmtNum(parseInt(btn.getAttribute('data-tb-quick'), 10));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tb-total', 'tb-pct', 'tb-people'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
