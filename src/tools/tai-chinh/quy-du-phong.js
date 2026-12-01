// Quỹ dự phòng khẩn cấp — mục tiêu theo số tháng chi tiêu thiết yếu.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng các mốc 3/6/12 tháng đặt dưới bố cục 2 cột.
// Công thức giữ nguyên trong init() (không có trong window.M2_CALC); thẻ
// kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'quy-du-phong',
  name: 'Quỹ dự phòng khẩn cấp',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Tính quỹ dự phòng khẩn cấp cần có theo chi tiêu thiết yếu hằng tháng và số tháng muốn dự phòng (3/6/12), kèm kế hoạch để dành mỗi tháng.',
  keywords: 'quỹ dự phòng, quỹ khẩn cấp, emergency fund, tiết kiệm dự phòng, chi tiêu thiết yếu',
  icon: '🛟',
  seoTitle: 'Quỹ dự phòng khẩn cấp — cần để dành bao nhiêu & trong bao lâu',
  seoDesc: 'Tính mục tiêu quỹ dự phòng khẩn cấp (3, 6 hoặc 12 tháng chi tiêu thiết yếu) và số tiền cần để dành mỗi tháng để đạt mục tiêu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="qdp-expense">Chi tiêu thiết yếu mỗi tháng</label>
          <span class="input-unit"><input id="qdp-expense" class="m2-salary" type="text" inputmode="decimal" value="8.000.000" placeholder="Ví dụ: 8.000.000"><span class="unit">₫</span></span>
          <p class="muted">Chỉ tính khoản bắt buộc: ăn uống, nhà ở, đi lại, hóa đơn, bảo hiểm.</p>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="field m2-field">
          <label for="qdp-have">Số tiền đã có trong quỹ</label>
          <span class="input-unit"><input id="qdp-have" class="m2-money" type="text" inputmode="decimal" value="0" placeholder="Ví dụ: 0"><span class="unit">₫</span></span>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="qdp-months">Số tháng muốn dự phòng</label>
            <select id="qdp-months" class="m2-select">
              <option value="3">3 tháng (tối thiểu)</option>
              <option value="6" selected>6 tháng (khuyên dùng)</option>
              <option value="12">12 tháng (an toàn cao)</option>
            </select>
          </div>
          <div class="field m2-field">
            <label for="qdp-horizon">Muốn đủ quỹ trong bao lâu (tháng)</label>
            <input id="qdp-horizon" class="m2-num" type="number" min="1" max="120" step="1" value="12">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="qdp-result-card">
      <div id="qdp-out"></div>
    </div>
  </div>
  <div id="qdp-table"></div>
  <p class="note">Quy tắc chung: quỹ khẩn cấp nên đủ chi tiêu thiết yếu 3–6 tháng (người làm tự do nên 6–12 tháng). Giữ quỹ ở nơi rút được ngay như tài khoản tiết kiệm không kỳ hạn, không đầu tư vào tài sản rủi ro.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('qdp-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('qdp-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('qdp-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả quỹ dự phòng',
  });

  function render(expense, have, months, horizon, target, remaining, perMonth, progress) {
    const progressText = (Math.round(progress * 10) / 10).toLocaleString('vi-VN') + '%';
    const pctLine = 'Chi tiêu ' + fmtVND(expense) + '/tháng · ' + months + ' tháng dự phòng · đủ quỹ trong ' + horizon + ' tháng';
    const tenPctNote = remaining === 0
      ? 'Nếu để dành ' + fmtVND(expense / 10) + ' mỗi tháng (10% chi tiêu): đã đủ quỹ.'
      : 'Nếu để dành ' + fmtVND(expense / 10) + ' mỗi tháng (10% chi tiêu): đủ quỹ sau ' + Math.ceil(remaining / (expense / 10)) + ' tháng.';
    lastCopyText = 'Mục tiêu quỹ ' + months + ' tháng: ' + fmtVND(target)
      + ' · Còn thiếu: ' + fmtVND(remaining)
      + ' · Để dành mỗi tháng: ' + fmtVND(perMonth) + ' (trong ' + horizon + ' tháng)'
      + ' · Đã có: ' + fmtVND(have) + ' (' + progressText + ' mục tiêu)';
    M2.renderResult($('qdp-out'), {
      label: 'Mục tiêu quỹ (' + months + ' tháng)',
      value: fmtVND(target),
      pctLine,
      rows: [
        { label: 'Còn thiếu', value: fmtVND(remaining) },
        { label: 'Để dành mỗi tháng (' + horizon + ' tháng)', value: fmtVND(perMonth) },
        { label: 'Đã có', value: fmtVND(have) + ' (' + progressText + ' mục tiêu)' },
      ],
      steps: [
        { label: 'Mục tiêu quỹ', sub: fmtVND(expense) + ' × ' + months + ' tháng', amount: fmtVND(target) },
        { label: 'Còn thiếu', sub: fmtVND(target) + ' − ' + fmtVND(have), amount: fmtVND(remaining) },
        { label: 'Để dành mỗi tháng', sub: fmtVND(remaining) + ' ÷ ' + horizon + ' tháng', amount: fmtVND(perMonth) },
        { label: 'Tiến độ đã có', sub: fmtVND(have) + ' ÷ ' + fmtVND(target), amount: progressText },
      ],
      note: tenPctNote,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả quỹ dự phòng',
      shareTitle: 'Quỹ dự phòng khẩn cấp',
      image: {
        title: 'QUỸ DỰ PHÒNG KHẨN CẤP',
        file: 'quy-du-phong.png',
        heroLabel: 'Mục tiêu quỹ (' + months + ' tháng)',
        heroValue: fmtVND(target),
        pctLine,
        rows: [
          ['Mục tiêu quỹ', fmtVND(target), true],
          ['Còn thiếu', fmtVND(remaining), false],
          ['Để dành mỗi tháng', fmtVND(perMonth), false],
          ['Đã có', fmtVND(have) + ' (' + progressText + ')', false],
        ],
      },
    }, stepsState);
    sticky.update('Mục tiêu quỹ', fmtVND(target));
    $('qdp-table').innerHTML = '<h3 class="m2-schedule-title">Các mốc quỹ dự phòng</h3>'
      + '<p class="m2-schedule-hint">Bảng có 2 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Mốc</th><th>Số tiền</th></tr></thead><tbody>'
      + '<tr><td>3 tháng chi tiêu</td><td>' + fmtVND(expense * 3) + '</td></tr>'
      + '<tr><td>6 tháng chi tiêu</td><td>' + fmtVND(expense * 6) + '</td></tr>'
      + '<tr><td>12 tháng chi tiêu</td><td>' + fmtVND(expense * 12) + '</td></tr>'
      + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const expense = parseNum($('qdp-expense').value);
    const have = parseNum($('qdp-have').value);
    const months = Math.max(1, Math.round(parseNum($('qdp-months').value) || 6));
    const horizon = Math.max(1, Math.round(parseNum($('qdp-horizon').value) || 1));
    if (!(expense > 0)) {
      if (showErrors) {
        markErr($('qdp-expense'), 'Ô Chi tiêu thiết yếu chưa đúng — nhập số lớn hơn 0, ví dụ 8.000.000.');
        focusEl($('qdp-expense'));
      }
      M2.renderEmpty($('qdp-out'), 'Nhập chi tiêu thiết yếu mỗi tháng để tính quỹ dự phòng.');
      $('qdp-table').innerHTML = '';
      return false;
    }
    if (have < 0) {
      if (showErrors) {
        markErr($('qdp-have'), 'Ô Số tiền đã có chưa đúng — nhập số từ 0 trở lên, ví dụ 0.');
        focusEl($('qdp-have'));
      }
      M2.renderEmpty($('qdp-out'), 'Số tiền đã có trong quỹ không được âm.');
      $('qdp-table').innerHTML = '';
      return false;
    }
    const target = expense * months;
    const remaining = Math.max(0, target - have);
    const perMonth = remaining / horizon;
    const progress = Math.min(100, have / target * 100);
    render(expense, have, months, horizon, target, remaining, perMonth, progress);
    return true;
  }

  M2.bindMoneyFormat($('qdp-expense'));
  M2.bindMoneyFormat($('qdp-have'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['qdp-expense', 'qdp-have', 'qdp-months', 'qdp-horizon'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
