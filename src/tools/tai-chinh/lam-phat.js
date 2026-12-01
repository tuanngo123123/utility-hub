// Tính lạm phát & giá trị tiền theo thời gian.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng từng năm đặt dưới bố cục 2 cột. Công thức
// giữ nguyên trong init() (không có trong window.M2_CALC); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'lam-phat',
  name: 'Tính lạm phát & giá trị tiền theo thời gian',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Xem lạm phát ăn mòn tiền ra sao: giá trị thực của một khoản tiền sau N năm và số tiền cần có để giữ nguyên sức mua.',
  keywords: 'tính lạm phát, giá trị tiền theo thời gian, sức mua, lạm phát Việt Nam, tiền mất giá',
  icon: '📉',
  seoTitle: 'Tính lạm phát & giá trị tiền theo thời gian — sức mua sau N năm',
  seoDesc: 'Tính giá trị thực của tiền sau N năm lạm phát và số tiền cần có để giữ nguyên sức mua, kèm bảng từng năm. Miễn phí.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="lp-amount">Số tiền hiện tại</label>
          <span class="input-unit"><input id="lp-amount" class="m2-salary" type="text" inputmode="decimal" value="100.000.000" placeholder="Ví dụ: 100.000.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="lp-rate">Tỷ lệ lạm phát</label>
            <span class="input-unit"><input id="lp-rate" class="m2-num" type="text" inputmode="decimal" value="5" placeholder="Ví dụ: 5"><span class="unit">%/năm</span></span>
          </div>
          <div class="field m2-field">
            <label for="lp-years">Số năm</label>
            <input id="lp-years" class="m2-num" type="number" min="1" max="50" step="1" value="10">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="lp-result-card">
      <div id="lp-out"></div>
    </div>
  </div>
  <div id="lp-table"></div>
  <p class="note">Giá trị thực sau N năm = số tiền ÷ (1 + lạm phát)^N. Số tiền cần có để giữ sức mua = số tiền × (1 + lạm phát)^N. Lạm phát trung bình của Việt Nam những năm gần đây khoảng 3–4%/năm.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('lp-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('lp-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('lp-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lạm phát',
  });

  function render(amount, rate, years, factor, realValue, needed, lossPct) {
    const lossText = (Math.round(lossPct * 10) / 10).toLocaleString('vi-VN') + '%';
    const factorText = factor.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
    const rateText = (Math.round(rate * 100) / 100).toLocaleString('vi-VN');
    const pctLine = fmtVND(amount) + ' · lạm phát ' + rateText + '%/năm · ' + years + ' năm';
    lastCopyText = fmtVND(amount) + ' hôm nay, sau ' + years + ' năm lạm phát ' + rateText + '%/năm chỉ còn mua được như ' + fmtVND(realValue) + ' hôm nay'
      + ' · Cần có để giữ sức mua: ' + fmtVND(needed)
      + ' · Sức mua mất đi: ' + lossText;
    M2.renderResult($('lp-out'), {
      label: 'Giá trị thực sau ' + years + ' năm',
      value: fmtVND(realValue),
      pctLine,
      rows: [
        { label: 'Cần có để giữ sức mua', value: fmtVND(needed) },
        { label: 'Sức mua mất đi', value: lossText },
      ],
      steps: [
        { label: 'Hệ số lạm phát (1 + i)^N', sub: '(1 + ' + rateText + '%)^' + years, amount: factorText },
        { label: 'Giá trị thực', sub: fmtVND(amount) + ' ÷ ' + factorText, amount: fmtVND(realValue) },
        { label: 'Cần có để giữ sức mua', sub: fmtVND(amount) + ' × ' + factorText, amount: fmtVND(needed) },
        { label: 'Sức mua mất đi', sub: '(1 − 1 ÷ ' + factorText + ') × 100%', amount: lossText },
      ],
      note: fmtVND(amount) + ' hôm nay, sau ' + years + ' năm lạm phát ' + rateText + '%/năm chỉ còn mua được như ' + fmtVND(realValue) + ' hôm nay.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lạm phát',
      shareTitle: 'Tính lạm phát & giá trị tiền theo thời gian',
      image: {
        title: 'LẠM PHÁT & GIÁ TRỊ TIỀN',
        file: 'lam-phat.png',
        heroLabel: 'Giá trị thực sau ' + years + ' năm',
        heroValue: fmtVND(realValue),
        pctLine,
        rows: [
          ['Số tiền hiện tại', fmtVND(amount), false],
          ['Cần có để giữ sức mua', fmtVND(needed), false],
          ['Sức mua mất đi', lossText, false],
          ['Giá trị thực sau ' + years + ' năm', fmtVND(realValue), true],
        ],
      },
    }, stepsState);
    sticky.update('Giá trị thực sau ' + years + ' năm', fmtVND(realValue));
    const yearRows = [];
    for (let y = 1; y <= years; y++) {
      const f = Math.pow(1 + rate / 100, y);
      yearRows.push({ y, real: amount / f, need: amount * f });
    }
    $('lp-table').innerHTML = '<h3 class="m2-schedule-title">Giá trị tiền từng năm</h3>'
      + '<p class="m2-schedule-hint">Bảng có 3 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Năm</th><th>Giá trị thực còn lại</th><th>Cần có để giữ sức mua</th></tr></thead><tbody>'
      + yearRows.map(x => '<tr><td>' + x.y + '</td><td>' + fmtVND(x.real) + '</td><td>' + fmtVND(x.need) + '</td></tr>').join('')
      + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const amount = parseNum($('lp-amount').value);
    const rate = parseNum($('lp-rate').value);
    const years = Math.max(1, Math.round(parseNum($('lp-years').value) || 0));
    if (!(amount > 0)) {
      if (showErrors) {
        markErr($('lp-amount'), 'Ô Số tiền hiện tại chưa đúng — nhập số lớn hơn 0, ví dụ 100.000.000.');
        focusEl($('lp-amount'));
      }
      M2.renderEmpty($('lp-out'), 'Nhập số tiền để xem giá trị thực sau N năm.');
      $('lp-table').innerHTML = '';
      return false;
    }
    if (rate < 0 || rate >= 100) {
      if (showErrors) {
        markErr($('lp-rate'), 'Ô Tỷ lệ lạm phát chưa đúng — nhập số từ 0% đến dưới 100%, ví dụ 5.');
        focusEl($('lp-rate'));
      }
      M2.renderEmpty($('lp-out'), 'Nhập tỷ lệ lạm phát từ 0% đến dưới 100%.');
      $('lp-table').innerHTML = '';
      return false;
    }
    const i = rate / 100;
    const factor = Math.pow(1 + i, years);
    const realValue = amount / factor;
    const needed = amount * factor;
    const lossPct = (1 - 1 / factor) * 100;
    render(amount, rate, years, factor, realValue, needed, lossPct);
    return true;
  }

  M2.bindMoneyFormat($('lp-amount'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['lp-amount', 'lp-rate', 'lp-years'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
