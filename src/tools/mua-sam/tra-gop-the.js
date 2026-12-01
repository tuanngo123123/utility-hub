// Tính trả góp thẻ tín dụng — phí chuyển đổi (trả 1 lần) hoặc lãi phẳng
// %/tháng, bảng từng kỳ đặt dưới bố cục 2 cột (rộng hết khung 1120px).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2. Công thức giữ trong init() (không có trong
// money-formulas.js).
export const meta = {
  id: 'tra-gop-the',
  name: 'Tính trả góp thẻ tín dụng',
  category: 'Mua sắm',
  categorySlug: 'mua-sam',
  desc: 'Tính tiền trả góp thẻ tín dụng theo kỳ hạn: tiền trả mỗi tháng, tổng lãi hoặc phí chuyển đổi, bảng từng kỳ.',
  keywords: ['trả góp', 'thẻ tín dụng', 'trả góp 0%', 'phí chuyển đổi', 'lãi suất', 'kỳ hạn'],
  icon: '💳',
  seoTitle: 'Tính trả góp thẻ tín dụng — Trả mỗi tháng bao nhiêu?',
  seoDesc: 'Tính trả góp thẻ tín dụng 3/6/9/12 tháng: tiền trả mỗi tháng, tổng lãi hoặc phí chuyển đổi, bảng chi tiết từng kỳ.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="tgt-tien">Giá trị trả góp (₫)</label>
          <span class="input-unit"><input id="tgt-tien" class="m2-salary" type="text" inputmode="numeric" value="12.000.000" placeholder="Ví dụ: 12.000.000"><span class="unit">₫</span></span>
          <p class="hint">Nhập giá trị trả góp và kỳ hạn để biết mỗi tháng trả bao nhiêu, tổng cộng hết bao nhiêu tiền lãi/phí.</p>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tgt-ky">Kỳ hạn</label>
            <select id="tgt-ky" class="m2-select">
              <option value="3">3 tháng</option>
              <option value="6">6 tháng</option>
              <option value="9">9 tháng</option>
              <option value="12" selected>12 tháng</option>
            </select>
          </div>
          <div class="field m2-field">
            <label for="tgt-chedo">Cách tính lãi/phí</label>
            <select id="tgt-chedo" class="m2-select">
              <option value="phi" selected>Phí chuyển đổi trả góp % (trả 1 lần)</option>
              <option value="lai">Lãi suất %/tháng (tính trên dư nợ gốc)</option>
            </select>
          </div>
        </div>
        <div class="field m2-field">
          <label for="tgt-tyle">Phí chuyển đổi (%) hoặc lãi suất (%/tháng)</label>
          <input id="tgt-tyle" class="m2-num" type="text" inputmode="decimal" value="3" placeholder="Ví dụ: 3">
          <p class="hint">Phí chuyển đổi thường 2–6% giá trị giao dịch tùy ngân hàng và kỳ hạn.</p>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tgt-result-card">
      <div id="tgt-out"></div>
    </div>
  </div>
  <div id="tgt-schedule"></div>
  <p class="note">Phí chuyển đổi trả góp thường 2–6% giá trị giao dịch tùy ngân hàng và kỳ hạn; nhiều chương trình "0% lãi suất" vẫn thu phí chuyển đổi. Lãi suất %/tháng ở đây tính trên dư nợ gốc (lãi phẳng) — ngân hàng của bạn có thể tính trên dư nợ giảm dần, nên đối chiếu sao kê.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tgt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tgt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tgt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả trả góp thẻ',
  });

  function render(amount, term, mode, rate) {
    const principalPerMonth = amount / term;
    let feeTotal = 0;
    let interestPerMonth = 0;
    if (mode === 'phi') feeTotal = amount * rate / 100;
    else interestPerMonth = amount * rate / 100;
    const monthly = mode === 'phi' ? (amount + feeTotal) / term : principalPerMonth + interestPerMonth;
    const totalInterest = mode === 'phi' ? feeTotal : interestPerMonth * term;
    const total = amount + totalInterest;
    // Hiển thị tỷ lệ không làm tròn (gõ 2,5% phải hiện 2,5%, không thành 3%).
    const rateStr = (Math.round(rate * 100) / 100).toLocaleString('vi-VN');
    const feeLabel = mode === 'phi'
      ? 'Phí chuyển đổi (' + rateStr + '% — 1 lần)'
      : 'Lãi mỗi tháng (' + rateStr + '%/tháng)';
    const feeValue = fmtVND(mode === 'phi' ? feeTotal : interestPerMonth);
    const pctLine = fmtVND(amount) + ' · ' + term + ' tháng · ' + (mode === 'phi' ? 'Phí chuyển đổi ' + rateStr + '%' : 'Lãi ' + rateStr + '%/tháng');
    const steps = [
      { label: 'Giá trị trả góp', sub: '', amount: fmtVND(amount) },
      { label: 'Kỳ hạn', sub: '', amount: term + ' tháng' },
      mode === 'phi'
        ? { label: 'Phí chuyển đổi', sub: rateStr + '% × ' + fmtVND(amount), amount: fmtVND(feeTotal) }
        : { label: 'Lãi mỗi tháng', sub: rateStr + '% × ' + fmtVND(amount), amount: fmtVND(interestPerMonth) },
      mode === 'phi'
        ? { label: 'Tiền trả mỗi tháng', sub: '(' + fmtVND(amount) + ' + ' + fmtVND(feeTotal) + ') ÷ ' + term + ' tháng', amount: fmtVND(monthly) }
        : { label: 'Tiền trả mỗi tháng', sub: fmtVND(principalPerMonth) + ' gốc + ' + fmtVND(interestPerMonth) + ' lãi', amount: fmtVND(monthly) },
      { label: 'Tổng phải trả', sub: '', amount: fmtVND(total) },
    ];
    lastCopyText = 'Trả góp ' + fmtVND(amount) + ' · Kỳ hạn ' + term + ' tháng · ' + (mode === 'phi' ? 'Phí chuyển đổi ' + rateStr + '%' : 'Lãi ' + rateStr + '%/tháng')
      + ' · Trả mỗi tháng: ' + fmtVND(monthly)
      + ' · Tổng phải trả: ' + fmtVND(total)
      + ' · Tổng lãi/phí: ' + fmtVND(totalInterest);
    M2.renderResult($('tgt-out'), {
      label: 'Tiền trả mỗi tháng',
      value: fmtVND(monthly),
      pctLine,
      rows: [
        { label: 'Tiền gốc mỗi tháng', value: fmtVND(principalPerMonth) },
        { label: feeLabel, value: feeValue },
        { label: 'Tổng tiền phải trả (' + term + ' tháng)', value: fmtVND(total) },
        { label: 'Tổng lãi/phí phải chịu', value: fmtVND(totalInterest) },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả trả góp thẻ',
      shareTitle: 'Tính trả góp thẻ tín dụng',
      image: {
        title: 'TRẢ GÓP THẺ TÍN DỤNG',
        file: 'tra-gop-the.png',
        heroLabel: 'Tiền trả mỗi tháng',
        heroValue: fmtVND(monthly),
        pctLine,
        rows: [
          ['Giá trị trả góp', fmtVND(amount), false],
          [feeLabel, feeValue, false],
          ['Tổng tiền phải trả', fmtVND(total), false],
          ['Tiền trả mỗi tháng', fmtVND(monthly), true],
        ],
      },
    }, stepsState);
    sticky.update('Trả/tháng', fmtVND(monthly));
    // Bảng từng kỳ: kỳ hạn tối đa 12 tháng nên hiện đủ, không rút gọn.
    // Chế độ phí: phí thu 1 lần, chỉ hiện ở kỳ 1 kèm chú thích.
    let rowsHtml = '';
    for (let i = 1; i <= term; i++) {
      const feeCell = mode === 'phi' ? (i === 1 ? fmtVND(feeTotal) + ' (trả cùng kỳ 1)' : '—') : fmtVND(interestPerMonth);
      rowsHtml += '<tr><td>Kỳ ' + i + '</td><td>' + fmtVND(principalPerMonth) + '</td><td>' + feeCell + '</td><td><strong>' + fmtVND(monthly) + '</strong></td></tr>';
    }
    $('tgt-schedule').innerHTML = '<h3 class="m2-schedule-title">Bảng trả góp từng kỳ</h3>'
      + '<p class="m2-schedule-hint">Bảng có 4 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Kỳ</th><th>Gốc</th><th>' + (mode === 'phi' ? 'Phí' : 'Lãi') + '</th><th>Phải trả</th></tr></thead><tbody>'
      + rowsHtml + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const amount = parseNum($('tgt-tien').value);
    const term = Math.round(parseNum($('tgt-ky').value));
    const mode = $('tgt-chedo').value;
    const rate = parseNum($('tgt-tyle').value);
    if (!(amount > 0)) {
      if (showErrors) {
        markErr($('tgt-tien'), 'Ô Giá trị trả góp chưa đúng — nhập số lớn hơn 0, ví dụ 12.000.000.');
        focusEl($('tgt-tien'));
      }
      M2.renderEmpty($('tgt-out'), 'Nhập giá trị trả góp để xem tiền trả mỗi tháng.');
      $('tgt-schedule').innerHTML = '';
      return false;
    }
    if (isNaN(term) || term < 1) {
      if (showErrors) {
        markErr($('tgt-ky'), 'Ô Kỳ hạn chưa đúng — chọn kỳ hạn từ 3 đến 12 tháng.');
        focusEl($('tgt-ky'));
      }
      M2.renderEmpty($('tgt-out'), 'Nhập giá trị trả góp để xem tiền trả mỗi tháng.');
      $('tgt-schedule').innerHTML = '';
      return false;
    }
    if (isNaN(rate) || rate < 0) {
      if (showErrors) {
        markErr($('tgt-tyle'), 'Ô Phí chuyển đổi hoặc lãi suất chưa đúng — nhập số từ 0 trở lên, ví dụ 3.');
        focusEl($('tgt-tyle'));
      }
      M2.renderEmpty($('tgt-out'), 'Nhập giá trị trả góp để xem tiền trả mỗi tháng.');
      $('tgt-schedule').innerHTML = '';
      return false;
    }
    render(amount, term, mode, rate);
    return true;
  }

  M2.bindMoneyFormat($('tgt-tien'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tgt-tien', 'tgt-ky', 'tgt-chedo', 'tgt-tyle'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
