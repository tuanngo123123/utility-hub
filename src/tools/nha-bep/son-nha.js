// Tính sơn nhà — lượng sơn, số thùng 18 lít / 5 lít, chi phí ước tính.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức giữ trong init() (không có trong M2_CALC);
// thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'son-nha',
  name: 'Tính sơn nhà',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Tính lượng sơn cần mua theo diện tích tường và số lớp sơn, số thùng 18 lít và 5 lít, kèm chi phí ước tính.',
  keywords: ['sơn nhà', 'tính sơn', 'lít sơn', 'thùng sơn', 'diện tích sơn'],
  icon: '🎨',
  seoTitle: 'Tính sơn nhà — cần bao nhiêu lít sơn, bao nhiêu thùng?',
  seoDesc: 'Tính lượng sơn cần mua theo diện tích tường và số lớp: số lít, số thùng 18 lít và 5 lít, chi phí ước tính.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập diện tích tường cần sơn để biết cần mua bao nhiêu sơn và hết khoảng bao nhiêu tiền.</p>
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="sn-dt">Diện tích tường cần sơn (m²)</label>
          <span class="input-unit"><input id="sn-dt" class="m2-salary" type="text" inputmode="decimal" value="100" placeholder="Ví dụ: 100"><span class="unit">m²</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="sn-lop">Số lớp sơn</label>
            <input id="sn-lop" class="m2-num" type="number" min="1" step="1" value="2">
          </div>
          <div class="field m2-field">
            <label for="sn-phu">Độ phủ (m²/lít/lớp)</label>
            <input id="sn-phu" class="m2-num" type="number" min="1" step="0.5" value="11">
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="sn-gia18">Giá thùng sơn 18 lít (₫) — sửa theo giá địa phương</label>
            <span class="input-unit"><input id="sn-gia18" class="m2-salary" type="text" inputmode="numeric" value="1.200.000"><span class="unit">₫</span></span>
          </div>
          <div class="field m2-field">
            <label for="sn-gia5">Giá thùng sơn 5 lít (₫) — sửa theo giá địa phương</label>
            <span class="input-unit"><input id="sn-gia5" class="m2-salary" type="text" inputmode="numeric" value="450.000"><span class="unit">₫</span></span>
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="sn-result-card">
      <div id="sn-out"></div>
    </div>
  </div>
  <p class="note">Độ phủ sơn thường khoảng 10–12 m²/lít/lớp tùy hãng và bề mặt tường; tường hút sơn hoặc sơn màu đậm có thể cần nhiều hơn. Giá sơn thay đổi theo hãng và địa phương — sửa theo giá nơi bạn mua.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('sn-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('sn-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Số tối đa 2 chữ số thập phân, không ép số 0 cuối (UH.fmtNum mặc định
  // làm tròn về số nguyên nên không dùng được cho lít sơn / độ phủ).
  function fmtDec(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(n);
  }

  // parseNum của UH không phân biệt được 0 hợp lệ với ô trống nên tự đọc
  // số ở đây (cùng cách làm của tien-dien-bac-thang).
  function parseLoose(v) {
    const s = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    if (s === '') return NaN;
    const n = parseFloat(s);
    return isNaN(n) ? NaN : n;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('sn-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tính sơn',
  });

  function render(area, coats, cover, liters, n18, n5, totalLiters, cost, p18, p5, rem0) {
    const buyText = (n18 > 0 ? n18 + ' thùng 18 lít' : '') + (n18 > 0 && n5 > 0 ? ' + ' : '') + (n5 > 0 ? n5 + ' thùng 5 lít' : '');
    const buySub = rem0 > 0.01
      ? (rem0 > 15 ? 'Phần dư ' + fmtDec(rem0) + ' lít → gộp thêm 1 thùng 18 lít' : 'Phần dư ' + fmtDec(rem0) + ' lít → ' + n5 + ' thùng 5 lít')
      : 'Vừa đủ, không dư';
    const totalParts = [];
    if (n18 > 0) totalParts.push(n18 + ' × 18 lít');
    if (n5 > 0) totalParts.push(n5 + ' × 5 lít');
    const hasCost = cost != null;
    const rows = [
      { label: 'Nên mua', value: buyText },
      { label: 'Tổng sơn mua về', value: fmtDec(totalLiters) + ' lít (dư khoảng ' + fmtDec(totalLiters - liters) + ' lít để dặm vá)' },
    ];
    if (hasCost) rows.push({ label: 'Chi phí sơn ước tính', value: fmtVND(cost) });
    const steps = [
      { label: 'Lượng sơn cần', sub: fmtDec(area) + ' m² × ' + fmtDec(coats) + ' lớp ÷ ' + fmtDec(cover) + ' m²/lít', amount: fmtDec(liters) + ' lít' },
      { label: 'Nên mua', sub: buySub, amount: buyText },
      { label: 'Tổng sơn mua về', sub: totalParts.join(' + '), amount: fmtDec(totalLiters) + ' lít' },
    ];
    if (hasCost) {
      const parts = [];
      if (n18 > 0) parts.push(n18 + ' × ' + fmtVND(p18));
      if (n5 > 0) parts.push(n5 + ' × ' + fmtVND(p5));
      steps.push({ label: 'Chi phí sơn ước tính', sub: parts.join(' + '), amount: fmtVND(cost) });
    }
    lastCopyText = 'Sơn nhà ' + fmtDec(area) + ' m² × ' + fmtDec(coats) + ' lớp'
      + ' · Lượng sơn cần: ' + fmtDec(liters) + ' lít'
      + ' · Nên mua: ' + buyText
      + ' · Tổng sơn mua về: ' + fmtDec(totalLiters) + ' lít (dư ' + fmtDec(totalLiters - liters) + ' lít)'
      + (hasCost ? ' · Chi phí ước tính: ' + fmtVND(cost) : '');
    const imageRows = [
      ['Diện tích tường', fmtDec(area) + ' m²', false],
      ['Nên mua', buyText, false],
      ['Tổng sơn mua về', fmtDec(totalLiters) + ' lít', false],
    ];
    if (hasCost) imageRows.push(['Chi phí ước tính', fmtVND(cost), true]);
    M2.renderResult($('sn-out'), {
      label: 'Lượng sơn cần',
      value: fmtDec(liters) + ' lít',
      pctLine: fmtDec(area) + ' m² · ' + fmtDec(coats) + ' lớp · độ phủ ' + fmtDec(cover) + ' m²/lít',
      rows,
      steps,
      note: 'Chưa tính sơn lót, bột trét và công thợ. Nên mua dư một ít để dặm vá sau này.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tính sơn',
      shareTitle: 'Tính sơn nhà',
      image: {
        title: 'TÍNH SƠN NHÀ',
        file: 'son-nha.png',
        heroLabel: 'Lượng sơn cần',
        heroValue: fmtDec(liters) + ' lít',
        pctLine: fmtDec(area) + ' m² · ' + fmtDec(coats) + ' lớp · độ phủ ' + fmtDec(cover) + ' m²/lít',
        rows: imageRows,
      },
    }, stepsState);
    sticky.update('Sơn cần', fmtDec(liters) + ' lít');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const area = parseLoose($('sn-dt').value);
    const coats = parseLoose($('sn-lop').value);
    const cover = parseLoose($('sn-phu').value);
    const p18 = parseLoose($('sn-gia18').value);
    const p5 = parseLoose($('sn-gia5').value);
    if (isNaN(area) || area <= 0) {
      if (showErrors) {
        markErr($('sn-dt'), 'Ô Diện tích tường chưa đúng — nhập số lớn hơn 0, ví dụ 100.');
        focusEl($('sn-dt'));
      }
      M2.renderEmpty($('sn-out'), 'Nhập diện tích tường, số lớp sơn và độ phủ để xem lượng sơn cần mua.');
      return false;
    }
    if (isNaN(coats) || coats < 1) {
      if (showErrors) {
        markErr($('sn-lop'), 'Ô Số lớp sơn chưa đúng — nhập số từ 1 trở lên, ví dụ 2.');
        focusEl($('sn-lop'));
      }
      M2.renderEmpty($('sn-out'), 'Nhập diện tích tường, số lớp sơn và độ phủ để xem lượng sơn cần mua.');
      return false;
    }
    if (isNaN(cover) || cover <= 0) {
      if (showErrors) {
        markErr($('sn-phu'), 'Ô Độ phủ chưa đúng — nhập số lớn hơn 0, ví dụ 11.');
        focusEl($('sn-phu'));
      }
      M2.renderEmpty($('sn-out'), 'Nhập diện tích tường, số lớp sơn và độ phủ để xem lượng sơn cần mua.');
      return false;
    }
    var liters = area * coats / cover;
    var n18 = Math.floor(liters / 18);
    var rem = liters - n18 * 18;
    var n5 = 0;
    if (rem > 0.01) {
      if (rem > 15) { n18 += 1; }
      else { n5 = Math.ceil(rem / 5); }
    }
    var totalLiters = n18 * 18 + n5 * 5;
    var cost = null;
    if (!isNaN(p18) && !isNaN(p5) && (p18 > 0 || p5 > 0)) {
      cost = n18 * (isNaN(p18) ? 0 : p18) + n5 * (isNaN(p5) ? 0 : p5);
    }
    render(area, coats, cover, liters, n18, n5, totalLiters, cost, p18, p5, rem);
    return true;
  }

  M2.bindMoneyFormat($('sn-gia18'));
  M2.bindMoneyFormat($('sn-gia5'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['sn-dt', 'sn-lop', 'sn-phu', 'sn-gia18', 'sn-gia5'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
