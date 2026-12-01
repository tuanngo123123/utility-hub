// Đổi đơn vị đất đai: m² ↔ sào/mẫu Bắc–Trung–Nam Bộ, hecta; tính tổng
// giá trị lô đất theo giá tiền/m².
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng quy đổi 8 đơn vị đặt dưới bố cục 2 cột
// (rộng hết khung 1120px) như bảng lịch trả nợ của lai-vay. Công thức
// giữ trong init() (không có trong M2_CALC); thẻ kết quả, bảng từng
// bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'dat-dai',
  name: 'Đổi đơn vị đất đai',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Đổi m² ↔ sào Bắc Bộ, sào Trung Bộ, công/mẫu Nam Bộ, hecta; tính tổng giá trị lô đất theo giá tiền/m².',
  keywords: ['sào', 'mẫu', 'công đất', 'hecta', 'm2', 'đổi đơn vị đất', 'giá đất'],
  icon: '🌾',
  seoTitle: 'Đổi đơn vị đất đai — sào, mẫu, công, hecta sang m²',
  seoDesc: 'Đổi 1 sào Bắc Bộ (360 m²), sào Trung Bộ (500 m²), công/mẫu Nam Bộ, hecta sang m² và ngược lại; tính tổng giá trị lô đất.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <p class="muted">Đổi qua lại giữa m², sào, mẫu, công, hecta — và tính giá trị lô đất theo giá tiền/m².</p>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dd-so">Diện tích</label>
            <input id="dd-so" class="m2-num" type="number" min="0" step="0.01" value="1" inputmode="decimal">
          </div>
          <div class="field m2-field">
            <label for="dd-donvi">Đơn vị của diện tích trên</label>
            <select id="dd-donvi" class="m2-select">
              <option value="1">m²</option>
              <option value="360" selected>Sào Bắc Bộ (360 m²)</option>
              <option value="3600">Mẫu Bắc Bộ (3.600 m²)</option>
              <option value="500">Sào Trung Bộ (500 m²)</option>
              <option value="5000">Mẫu Trung Bộ (5.000 m²)</option>
              <option value="1000">Công Nam Bộ (1.000 m²)</option>
              <option value="10000">Mẫu Nam Bộ / hecta (10.000 m²)</option>
            </select>
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="field m2-field">
          <label for="dd-gia">Giá tiền mỗi m² (₫) — để trống nếu chỉ cần đổi đơn vị</label>
          <span class="input-unit"><input id="dd-gia" class="m2-salary" type="text" inputmode="numeric" value="" placeholder="Ví dụ: 50000000" autocomplete="off"><span class="unit">₫</span></span>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="dd-result-card">
      <div id="dd-out"></div>
    </div>
  </div>
  <div id="dd-table"></div>
  <p class="note">Quy đổi chuẩn: 1 sào Bắc Bộ = 360 m²; 1 sào Trung Bộ = 500 m²; 1 công Nam Bộ = 1.000 m²; 1 mẫu = 10 sào (Bắc Bộ 3.600 m², Trung Bộ 5.000 m², Nam Bộ 10.000 m²); 1 hecta = 10.000 m². Giá đất thay đổi theo khu vực — sửa theo giá địa phương.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || ((n, d) => n.toLocaleString('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  // Số thập phân: tối đa 4 chữ số, không ép số 0 ở cuối — UH.fmtNum(x, 4)
  // ép đủ 4 chữ số ("0,1000") trong khi code gốc hiện "0,1".
  const fmtDec4 = n => (Math.round(n * 10000) / 10000).toLocaleString('vi-VN', { maximumFractionDigits: 4 });
  const markErr = U.markFieldError || function (el, msg) { $('dd-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dd-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const UNITS = [
    { label: 'm²', m2: 1 },
    { label: 'Sào Bắc Bộ', m2: 360 },
    { label: 'Mẫu Bắc Bộ', m2: 3600 },
    { label: 'Sào Trung Bộ', m2: 500 },
    { label: 'Mẫu Trung Bộ', m2: 5000 },
    { label: 'Công Nam Bộ', m2: 1000 },
    { label: 'Mẫu Nam Bộ', m2: 10000 },
    { label: 'Hecta (ha)', m2: 10000 }
  ];
  const UNIT_LABELS = { 1: 'm²', 360: 'sào Bắc Bộ', 3600: 'mẫu Bắc Bộ', 500: 'sào Trung Bộ', 5000: 'mẫu Trung Bộ', 1000: 'công Nam Bộ', 10000: 'mẫu Nam Bộ / hecta' };

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dd-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi đơn vị đất',
  });

  function render(val, unit, m2, price) {
    const unitLabel = UNIT_LABELS[unit] || 'm²';
    const hasPrice = !isNaN(price) && price > 0;
    const total = hasPrice ? m2 * price : NaN;
    const rows = hasPrice ? [{ label: 'Tổng giá trị lô đất', value: fmtVND(total) }] : [];
    const steps = [
      { label: 'Diện tích nhập', sub: fmtDec4(val) + ' ' + unitLabel, amount: fmtDec4(m2) + ' m²' },
      { label: 'Quy đổi sang m²', sub: fmtDec4(val) + ' × ' + fmtNum(unit) + ' m²', amount: fmtDec4(m2) + ' m²' },
    ];
    if (hasPrice) {
      steps.push({ label: 'Tổng giá trị lô đất', sub: fmtDec4(m2) + ' m² × ' + fmtVND(price) + '/m²', amount: fmtVND(total) });
    }
    lastCopyText = 'Diện tích: ' + fmtDec4(val) + ' ' + unitLabel + ' = ' + fmtDec4(m2) + ' m²'
      + ' · Mẫu Bắc Bộ: ' + fmtDec4(m2 / 3600)
      + ' · Sào Trung Bộ: ' + fmtDec4(m2 / 500)
      + ' · Công Nam Bộ: ' + fmtDec4(m2 / 1000)
      + ' · Hecta: ' + fmtDec4(m2 / 10000)
      + (hasPrice ? ' · Tổng giá trị lô đất: ' + fmtVND(total) : '');
    M2.renderResult($('dd-out'), {
      label: 'Tổng diện tích',
      value: fmtDec4(m2) + ' m²',
      pctLine: fmtDec4(val) + ' ' + unitLabel + ' = ' + fmtDec4(m2) + ' m²',
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi đơn vị đất',
      shareTitle: 'Đổi đơn vị đất đai',
      image: {
        title: 'ĐỔI ĐƠN VỊ ĐẤT ĐAI',
        file: 'dat-dai.png',
        heroLabel: 'Tổng diện tích',
        heroValue: fmtDec4(m2) + ' m²',
        pctLine: fmtDec4(val) + ' ' + unitLabel + ' = ' + fmtDec4(m2) + ' m²',
        rows: [
          ['Diện tích nhập', fmtDec4(val) + ' ' + unitLabel, false],
          ['Mẫu Bắc Bộ', fmtDec4(m2 / 3600), false],
          ['Sào Trung Bộ', fmtDec4(m2 / 500), false],
          ['Công Nam Bộ', fmtDec4(m2 / 1000), false],
          ['Hecta', fmtDec4(m2 / 10000), false],
          hasPrice ? ['Tổng giá trị lô đất', fmtVND(total), true] : null,
        ].filter(Boolean),
      },
    }, stepsState);
    sticky.update('Tổng diện tích', fmtDec4(m2) + ' m²');
    // Bảng quy đổi 8 đơn vị đặt dưới bố cục 2 cột (như bảng lịch trả nợ
    // của lai-vay) — không nhét vào thẻ kết quả.
    let tableRows = '';
    UNITS.forEach(function (u) {
      tableRows += '<tr><td>' + u.label + '</td><td>' + fmtDec4(m2 / u.m2) + '</td></tr>';
    });
    $('dd-table').innerHTML = '<h3 class="m2-schedule-title">Bảng quy đổi 8 đơn vị</h3>'
      + '<p class="m2-schedule-hint">Bảng có 2 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Đơn vị</th><th>Diện tích tương đương</th></tr></thead><tbody>'
      + tableRows + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const val = parseNum($('dd-so').value);
    const unit = parseNum($('dd-donvi').value);
    const price = parseNum($('dd-gia').value);
    if (isNaN(val) || val < 0 || isNaN(unit) || unit <= 0) {
      if (showErrors) {
        markErr($('dd-so'), 'Ô Diện tích chưa đúng — nhập số từ 0 trở lên, ví dụ 1.');
        focusEl($('dd-so'));
      }
      M2.renderEmpty($('dd-out'), 'Nhập diện tích để xem bảng quy đổi.');
      $('dd-table').innerHTML = '';
      return false;
    }
    render(val, unit, val * unit, price);
    return true;
  }

  M2.bindMoneyFormat($('dd-gia'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dd-so', 'dd-donvi', 'dd-gia'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
