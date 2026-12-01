// Tính tiền vàng theo giá/lượng bạn nhập: đổi lượng ↔ chỉ ↔ phân,
// tính tiền mua vàng và số vàng mua được với số tiền có sẵn.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Tính / Đặt lại / Điền ví dụ; 2 phép tính chung 1 thẻ kết quả, cùng
// live-calc khi gõ giá/khối lượng/số tiền. Công thức giữ trong init()
// (không có trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'tien-vang',
  name: 'Tính tiền vàng',
  category: 'Mua sắm',
  categorySlug: 'mua-sam',
  desc: 'Tính tiền vàng theo giá/lượng bạn nhập: đổi lượng ↔ chỉ ↔ phân, tính tiền mua vàng và số vàng mua được với số tiền có sẵn.',
  keywords: ['tiền vàng', 'giá vàng', 'lượng vàng', 'chỉ vàng', 'phân vàng', 'mua vàng'],
  icon: '🥇',
  seoTitle: 'Tính tiền vàng — 1 chỉ, 1 lượng vàng bao nhiêu tiền?',
  seoDesc: 'Tính tiền vàng theo giá/lượng bạn nhập: 1 lượng = 10 chỉ = 100 phân; tính tiền mua vàng và số vàng mua được với số tiền có sẵn.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <p class="muted">Nhập giá vàng/lượng hiện tại để tính tiền mua vàng theo chỉ/phân/lượng, hoặc tính số vàng mua được với số tiền bạn có.</p>
        <div class="field m2-field">
          <label for="tv-gia">Giá vàng 1 lượng (₫) — tự nhập giá hiện tại</label>
          <span class="input-unit"><input id="tv-gia" class="m2-salary" type="text" inputmode="numeric" value="150.000.000" autocomplete="off"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tv-luong">Khối lượng muốn mua</label>
            <input id="tv-luong" class="m2-num" type="number" min="0" step="0.1" value="2" inputmode="decimal">
          </div>
          <div class="field m2-field">
            <label for="tv-donvi">Đơn vị</label>
            <select id="tv-donvi" class="m2-select">
              <option value="luong">Lượng (cây)</option>
              <option value="chi" selected>Chỉ</option>
              <option value="phan">Phân</option>
            </select>
          </div>
        </div>
        <div class="field m2-field">
          <label for="tv-tien">Số tiền bạn có (₫)</label>
          <span class="input-unit"><input id="tv-tien" class="m2-salary" type="text" inputmode="numeric" value="75.000.000" autocomplete="off"><span class="unit">₫</span></span>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tv-result-card">
      <div id="tv-out"></div>
    </div>
  </div>
  <p class="note">1 lượng (cây) vàng = 10 chỉ = 100 phân = 37,5 gam; 1 chỉ = 10 phân = 3,75 gam. Giá vàng tự nhập, chỉ mang tính tham khảo — xem giá vàng trực tiếp ở công cụ Giá vàng SJC &amp; tỷ giá trực tiếp. Giá mua vào và bán ra của tiệm vàng thường chênh nhau, nhớ hỏi rõ trước khi giao dịch.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || ((n, d) => n.toLocaleString('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  // Số thập phân: tối đa 2 chữ số, không ép số 0 ở cuối — UH.fmtNum(x, 2)
  // ép đủ 2 chữ số ("2,00 chỉ", "0,50 lượng") trong khi code gốc hiện
  // "2 chỉ", "0,5 lượng".
  const fmtDec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const markErr = U.markFieldError || function (el, msg) { $('tv-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tv-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tv-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tiền vàng',
  });

  function toLuong(amount, unit) {
    if (unit === 'luong') return amount;
    if (unit === 'chi') return amount / 10;
    return amount / 100;
  }

  function render(price, amount, unit, money) {
    const luong = toLuong(amount, unit);
    const total = luong * price;
    const luong2 = money / price;
    const unitLabel = unit === 'luong' ? 'lượng' : unit === 'chi' ? 'chỉ' : 'phân';
    const steps = [
      { label: 'Giá vàng 1 lượng', sub: '', amount: fmtVND(price) },
      { label: 'Khối lượng mua', sub: fmtDec(amount) + ' ' + unitLabel + ' = ' + fmtDec(luong) + ' lượng', amount: fmtDec(luong) + ' lượng' },
      { label: 'Tiền mua vàng', sub: fmtDec(luong) + ' lượng × ' + fmtVND(price) + '/lượng', amount: fmtVND(total) },
      { label: 'Số vàng mua được', sub: fmtVND(money) + ' ÷ ' + fmtVND(price) + '/lượng', amount: fmtDec(luong2) + ' lượng' },
    ];
    lastCopyText = 'Giá vàng ' + fmtVND(price) + '/lượng · Mua ' + fmtDec(amount) + ' ' + unitLabel + ' vàng: ' + fmtVND(total)
      + ' · 1 chỉ: ' + fmtVND(price / 10) + ' · 1 phân: ' + fmtVND(price / 100)
      + ' · ' + fmtVND(money) + ' mua được ' + fmtDec(luong2) + ' lượng (' + fmtDec(luong2 * 10) + ' chỉ)';
    M2.renderResult($('tv-out'), {
      label: 'Tiền mua ' + fmtDec(amount) + ' ' + unitLabel + ' vàng',
      value: fmtVND(total),
      pctLine: 'Giá vàng ' + fmtVND(price) + '/lượng',
      rows: [
        { label: 'Quy đổi', value: fmtDec(luong) + ' lượng = ' + fmtDec(luong * 10) + ' chỉ = ' + fmtDec(luong * 100) + ' phân (' + fmtDec(luong * 37.5) + ' gam)' },
        { label: 'Giá 1 chỉ', value: fmtVND(price / 10) },
        { label: 'Giá 1 phân', value: fmtVND(price / 100) },
        { label: fmtVND(money) + ' mua được', value: fmtDec(luong2) + ' lượng' },
        { label: 'Quy đổi số vàng mua được', value: fmtDec(luong2 * 10) + ' chỉ = ' + fmtDec(luong2 * 100) + ' phân (' + fmtDec(luong2 * 37.5) + ' gam)' },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tiền vàng',
      shareTitle: 'Tính tiền vàng',
      image: {
        title: 'TIỀN VÀNG',
        file: 'tien-vang.png',
        heroLabel: 'Tiền mua ' + fmtDec(amount) + ' ' + unitLabel + ' vàng',
        heroValue: fmtVND(total),
        pctLine: 'Giá vàng ' + fmtVND(price) + '/lượng',
        rows: [
          ['Giá 1 chỉ', fmtVND(price / 10), false],
          ['Giá 1 phân', fmtVND(price / 100), false],
          [fmtVND(money) + ' mua được', fmtDec(luong2) + ' lượng', true],
        ],
      },
    }, stepsState);
    sticky.update('Tiền mua ' + fmtDec(amount) + ' ' + unitLabel, fmtVND(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const price = parseNum($('tv-gia').value);
    const amount = parseNum($('tv-luong').value);
    const unit = $('tv-donvi').value;
    const money = parseNum($('tv-tien').value);
    if (isNaN(price) || price <= 0) {
      if (showErrors) {
        markErr($('tv-gia'), 'Ô Giá vàng 1 lượng chưa đúng — nhập số lớn hơn 0, ví dụ 150.000.000.');
        focusEl($('tv-gia'));
      }
      M2.renderEmpty($('tv-out'), 'Nhập giá vàng 1 lượng để xem kết quả tính.');
      return false;
    }
    if (isNaN(amount) || amount < 0) {
      if (showErrors) {
        markErr($('tv-luong'), 'Ô Khối lượng muốn mua chưa đúng — nhập số từ 0 trở lên, ví dụ 2.');
        focusEl($('tv-luong'));
      }
      M2.renderEmpty($('tv-out'), 'Nhập giá vàng 1 lượng để xem kết quả tính.');
      return false;
    }
    if (isNaN(money) || money < 0) {
      if (showErrors) {
        markErr($('tv-tien'), 'Ô Số tiền bạn có chưa đúng — nhập số từ 0 trở lên, ví dụ 75.000.000.');
        focusEl($('tv-tien'));
      }
      M2.renderEmpty($('tv-out'), 'Nhập giá vàng 1 lượng để xem kết quả tính.');
      return false;
    }
    render(price, amount, unit, money);
    return true;
  }

  M2.bindMoneyFormat($('tv-gia'));
  M2.bindMoneyFormat($('tv-tien'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tv-gia', 'tv-luong', 'tv-donvi', 'tv-tien'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
