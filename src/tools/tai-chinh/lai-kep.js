// Lãi kép & tiết kiệm dài hạn — lãi kép tính theo tháng.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng từng năm đặt dưới bố cục 2 cột (rộng hết
// khung 1120px), giữ đủ tối đa 50 năm như code cũ. Công thức giữ trong
// init() (không có trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'lai-kep',
  name: 'Lãi kép & tiết kiệm dài hạn',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Xem lãi kép làm tiền lớn lên thế nào: vốn ban đầu cộng gửi thêm hằng tháng, lãi kép tính theo tháng, xem tổng tài sản sau từng năm.',
  keywords: 'lãi kép, tiết kiệm dài hạn, lãi suất kép, gửi tiết kiệm hằng tháng, tính lãi kép',
  icon: '📈',
  seoTitle: 'Tính lãi kép & tiết kiệm dài hạn — lãi kép theo tháng',
  seoDesc: 'Tính lãi kép với vốn ban đầu và gửi thêm hằng tháng, lãi kép tính theo tháng. Xem tổng gốc đã gửi, lãi nhận được và tổng tài sản theo từng năm.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="lk-principal">Vốn ban đầu (₫)</label>
          <span class="input-unit"><input id="lk-principal" class="m2-salary" type="text" inputmode="decimal" value="10.000.000" placeholder="Ví dụ: 10.000.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="lk-monthly">Gửi thêm mỗi tháng (₫)</label>
            <span class="input-unit"><input id="lk-monthly" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
          </div>
          <div class="field m2-field">
            <label for="lk-rate">Lãi suất (%/năm)</label>
            <span class="input-unit"><input id="lk-rate" class="m2-num" type="text" inputmode="decimal" value="6" placeholder="Ví dụ: 6"><span class="unit">%/năm</span></span>
          </div>
        </div>
        <div class="field m2-field">
          <label for="lk-years">Số năm gửi</label>
          <input id="lk-years" class="m2-num" type="number" min="1" max="50" step="1" value="10">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="lk-result-card">
      <div id="lk-out"></div>
    </div>
  </div>
  <div id="lk-schedule"></div>
  <p class="note">Lãi kép tính theo tháng: mỗi tháng, lãi được cộng vào gốc rồi tháng sau tính lãi trên tổng mới. Khoản gửi thêm được cộng vào cuối mỗi tháng.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('lk-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('lk-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('lk-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lãi kép',
  });

  function render(P0, monthly, annual, years, yearRows) {
    const last = yearRows[yearRows.length - 1];
    const annualStr = annual.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    const monthlyRate = (annual / 12).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    lastCopyText = 'Lãi kép: vốn ' + fmtVND(P0) + ' + gửi thêm ' + fmtVND(monthly) + '/tháng · Lãi suất ' + annualStr + '%/năm · ' + years + ' năm'
      + ' · Tổng sau ' + years + ' năm: ' + fmtVND(last.total)
      + ' · Tổng gốc đã gửi: ' + fmtVND(last.contributed)
      + ' · Tổng lãi nhận được: ' + fmtVND(last.interest);
    M2.renderResult($('lk-out'), {
      label: 'Tổng sau ' + years + ' năm',
      value: fmtVND(last.total),
      pctLine: 'Vốn ' + fmtVND(P0) + ' · Gửi thêm ' + fmtVND(monthly) + '/tháng · ' + annualStr + '%/năm',
      rows: [
        { label: 'Tổng gốc đã gửi', value: fmtVND(last.contributed) },
        { label: 'Tổng lãi nhận được', value: fmtVND(last.interest) },
        { label: 'Lãi suất tháng', value: monthlyRate + '%/tháng' },
      ],
      steps: [
        { label: 'Vốn ban đầu', sub: '', amount: fmtVND(P0) },
        { label: 'Gửi thêm (' + (years * 12) + ' tháng)', sub: fmtVND(monthly) + '/tháng, cộng cuối mỗi tháng', amount: fmtVND(monthly * years * 12) },
        { label: 'Tổng gốc đã gửi', sub: '', amount: fmtVND(last.contributed) },
        { label: 'Lãi kép tích lũy', sub: 'Lãi tháng ' + monthlyRate + '% — lãi cộng vào gốc mỗi tháng', amount: fmtVND(last.interest) },
        { label: 'Tổng tài sản sau ' + years + ' năm', sub: '', amount: fmtVND(last.total) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lãi kép',
      shareTitle: 'Tính lãi kép & tiết kiệm dài hạn',
      image: {
        title: 'LÃI KÉP & TIẾT KIỆM DÀI HẠN',
        file: 'lai-kep.png',
        heroLabel: 'Tổng sau ' + years + ' năm',
        heroValue: fmtVND(last.total),
        pctLine: 'Vốn ' + fmtVND(P0) + ' · Gửi thêm ' + fmtVND(monthly) + '/tháng · ' + annualStr + '%/năm',
        rows: [
          ['Tổng gốc đã gửi', fmtVND(last.contributed), false],
          ['Tổng lãi nhận được', fmtVND(last.interest), false],
          ['Tổng sau ' + years + ' năm', fmtVND(last.total), true],
        ],
      },
    }, stepsState);
    sticky.update('Tổng sau ' + years + ' năm', fmtVND(last.total));
    // Bảng từng năm đặt dưới bố cục 2 cột (rộng hết khung): tối đa 50
    // năm nên bảng đủ vẫn đọc được, không rút gọn.
    $('lk-schedule').innerHTML = '<h3 class="m2-schedule-title">Tổng tài sản theo từng năm</h3>'
      + '<p class="m2-schedule-hint">Bảng có 4 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Năm</th><th>Gốc đã gửi</th><th>Lãi tích lũy</th><th>Tổng tài sản</th></tr></thead><tbody>'
      + yearRows.map(x => '<tr><td>' + x.y + '</td><td>' + fmtVND(x.contributed) + '</td><td>' + fmtVND(x.interest) + '</td><td>' + fmtVND(x.total) + '</td></tr>').join('')
      + '</tbody></table>';
  }

  function tryRender(showErrors, doFocus) {
    clearErrs(root);
    sticky.hide();
    const P0 = parseNum($('lk-principal').value);
    const monthly = parseNum($('lk-monthly').value);
    const annual = parseNum($('lk-rate').value);
    const yearsRaw = $('lk-years').value.trim();
    const years = Math.max(1, Math.round(parseNum(yearsRaw) || 0));
    function fail(el, msg, emptyText) {
      if (showErrors && el) {
        markErr(el, msg);
        if (doFocus) focusEl(el);
      }
      M2.renderEmpty($('lk-out'), emptyText);
      $('lk-schedule').innerHTML = '';
      return false;
    }
    if (P0 < 0 || monthly < 0 || annual < 0) {
      let badEl = null, badMsg = '';
      if (P0 < 0) { badEl = $('lk-principal'); badMsg = 'Ô Vốn ban đầu chưa đúng — nhập số từ 0 trở lên, ví dụ 10.000.000.'; }
      else if (monthly < 0) { badEl = $('lk-monthly'); badMsg = 'Ô Gửi thêm mỗi tháng chưa đúng — nhập số từ 0 trở lên, ví dụ 1.000.000.'; }
      else { badEl = $('lk-rate'); badMsg = 'Ô Lãi suất chưa đúng — nhập số từ 0 trở lên, ví dụ 6.'; }
      return fail(badEl, badMsg, 'Nhập các số hợp lệ để xem lãi kép.');
    }
    if (P0 === 0 && monthly === 0) {
      return fail($('lk-principal'), 'Cần có vốn ban đầu hoặc khoản gửi thêm hằng tháng — nhập một trong hai ô.', 'Nhập vốn ban đầu hoặc khoản gửi thêm hằng tháng để xem lãi kép.');
    }
    const r = annual / 100 / 12;
    let balance = P0;
    let contributed = P0;
    const yearRows = [];
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + r) + monthly;
        contributed += monthly;
      }
      yearRows.push({ y, contributed, interest: balance - contributed, total: balance });
    }
    render(P0, monthly, annual, years, yearRows);
    return true;
  }

  M2.bindMoneyFormat($('lk-principal'));
  M2.bindMoneyFormat($('lk-monthly'));

  const liveCalc = M2.debounce(function () { tryRender(false, false); }, 400);
  ['lk-principal', 'lk-monthly', 'lk-rate', 'lk-years'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  // Tính ngay với số mặc định để mở trang đã thấy kết quả.
  tryRender(true, true);
}
