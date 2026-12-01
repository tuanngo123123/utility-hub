// Tính tiền nước bậc thang — giá từng bậc sửa được, gồm VAT và phí BVMT.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức giữ trong init() (không có trong M2_CALC —
// tiền điện có, tiền nước không); thẻ kết quả, bảng từng bước, 3 nút, thanh
// dính đáy dùng chung qua UH.m2. Chuyển theo đúng mẫu tien-dien-bac-thang.
export const meta = {
  id: 'tien-nuoc-bac-thang',
  name: 'Tính tiền nước bậc thang',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Tính tiền nước sinh hoạt theo bậc thang lũy tiến, giá từng bậc sửa được theo địa phương, gồm VAT và phí bảo vệ môi trường.',
  keywords: ['tiền nước', 'giá nước', 'bậc thang', 'm3 nước', 'tính tiền nước', 'phí môi trường'],
  icon: '💧',
  seoTitle: 'Tính tiền nước bậc thang — giá nước sinh hoạt theo m³',
  seoDesc: 'Tính tiền nước sinh hoạt theo bậc thang lũy tiến: nhập số m³, sửa giá từng bậc theo địa phương, gồm VAT và phí bảo vệ môi trường.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập số m³ nước đã dùng trong tháng. Giá từng bậc sửa được — mặc định theo giá Hà Nội cho hộ dân cư.</p>
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="tn-m3">Số m³ nước đã dùng (tháng)</label>
          <span class="input-unit"><input id="tn-m3" class="m2-salary" type="text" inputmode="decimal" value="25" placeholder="Ví dụ: 25"><span class="unit">m³</span></span>
          <p class="hint">Xem số m³ trên hóa đơn tiền nước hoặc đồng hồ nước tháng này.</p>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tn-vat">Thuế VAT (%)</label>
            <input id="tn-vat" class="m2-num" type="number" min="0" step="0.1" value="5">
            <p class="hint">Nước sinh hoạt chịu VAT 5%. Để trống thì mặc định 5%.</p>
          </div>
          <div class="field m2-field">
            <label for="tn-bvmt">Phí bảo vệ môi trường (%)</label>
            <input id="tn-bvmt" class="m2-num" type="number" min="0" step="0.1" value="10">
            <p class="hint">Phí bảo vệ môi trường với nước thải sinh hoạt 10%. Để trống thì mặc định 10%.</p>
          </div>
        </div>
        <p class="muted">Giá nước từng bậc (₫/m³, chưa VAT và phí môi trường) — sửa theo giá địa phương:</p>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tn-g1">Bậc 1: 0–10 m³ (₫/m³)</label>
            <input id="tn-g1" class="m2-num" type="text" inputmode="numeric" value="8.500">
          </div>
          <div class="field m2-field">
            <label for="tn-g2">Bậc 2: trên 10–20 m³ (₫/m³)</label>
            <input id="tn-g2" class="m2-num" type="text" inputmode="numeric" value="9.900">
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tn-g3">Bậc 3: trên 20–30 m³ (₫/m³)</label>
            <input id="tn-g3" class="m2-num" type="text" inputmode="numeric" value="16.000">
          </div>
          <div class="field m2-field">
            <label for="tn-g4">Bậc 4: trên 30 m³ (₫/m³)</label>
            <input id="tn-g4" class="m2-num" type="text" inputmode="numeric" value="27.000">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tn-result-card">
      <div id="tn-out"></div>
    </div>
  </div>
  <p class="note">Giá mặc định theo Quyết định 3541/QĐ-UBND của UBND TP Hà Nội (áp dụng từ 01/01/2024 cho hộ dân cư thường; hộ chính sách/hộ nghèo giữ mức 5.973₫/m³ cho 10 m³ đầu). VAT nước sinh hoạt 5%, phí bảo vệ môi trường với nước thải sinh hoạt 10% (Nghị định 53/2020/NĐ-CP). Giá nước mỗi địa phương khác nhau — đối chiếu hóa đơn của bạn và sửa lại cho đúng.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tn-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tn-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Số tối đa 2 chữ số thập phân, không ép số 0 cuối (UH.fmtNum mặc định
  // làm tròn về số nguyên nên không dùng được cho m³ / mức VAT, BVMT lẻ).
  function fmtDec(n) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(n);
  }

  // parseNum của UH không phân biệt được 0 hợp lệ với ô trống nên tự đọc
  // số ở đây (cùng cách làm của tien-dien-bac-thang): 0 m³ là hợp lệ
  // (tiền nước 0₫), ô trống/chữ là không hợp lệ.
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
    resultEl: $('tn-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tiền nước',
  });

  function render(m3, vatRate, bvmtRate, tiers, subtotal, vat, bvmt, total) {
    const avg = m3 > 0 ? total / m3 : 0;
    const steps = tiers.map(t => ({
      label: t.label,
      sub: fmtDec(t.used) + ' m³ × ' + fmtVND(t.price) + '/m³',
      amount: fmtVND(t.amount),
    }));
    steps.push(
      { label: 'Tổng trước thuế, phí', sub: '', amount: fmtVND(subtotal) },
      { label: 'VAT (' + fmtDec(vatRate) + '%)', sub: '', amount: fmtVND(vat) },
      { label: 'Phí bảo vệ môi trường (' + fmtDec(bvmtRate) + '%)', sub: '', amount: fmtVND(bvmt) },
      { label: 'Tổng thanh toán', sub: '', amount: fmtVND(total) },
    );
    lastCopyText = 'Tiền nước ' + fmtDec(m3) + ' m³'
      + ' · Trước thuế, phí: ' + fmtVND(subtotal)
      + ' · VAT (' + fmtDec(vatRate) + '%): ' + fmtVND(vat)
      + ' · Phí BVMT (' + fmtDec(bvmtRate) + '%): ' + fmtVND(bvmt)
      + ' · Tổng thanh toán: ' + fmtVND(total);
    M2.renderResult($('tn-out'), {
      label: 'Tổng thanh toán',
      value: fmtVND(total),
      pctLine: fmtDec(m3) + ' m³ · đã gồm VAT ' + fmtDec(vatRate) + '% + phí BVMT ' + fmtDec(bvmtRate) + '%'
        + (m3 > 0 ? ' · bình quân ' + fmtVND(avg) + '/m³' : ''),
      rows: [
        { label: 'Tiền nước trước thuế, phí', value: fmtVND(subtotal) },
        { label: 'VAT (' + fmtDec(vatRate) + '%)', value: fmtVND(vat) },
        { label: 'Phí bảo vệ môi trường (' + fmtDec(bvmtRate) + '%)', value: fmtVND(bvmt) },
        { label: 'Giá nước bình quân', value: m3 > 0 ? fmtVND(avg) + '/m³' : '—' },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tiền nước',
      shareTitle: 'Tính tiền nước bậc thang',
      image: {
        title: 'TIỀN NƯỚC BẬC THANG',
        file: 'tien-nuoc.png',
        heroLabel: 'Tổng thanh toán',
        heroValue: fmtVND(total),
        pctLine: fmtDec(m3) + ' m³ · đã gồm VAT ' + fmtDec(vatRate) + '% + phí BVMT ' + fmtDec(bvmtRate) + '%',
        rows: [
          ['Số m³', fmtDec(m3) + ' m³', false],
          ['Tiền nước trước thuế, phí', fmtVND(subtotal), false],
          ['VAT (' + fmtDec(vatRate) + '%)', fmtVND(vat), false],
          ['Phí BVMT (' + fmtDec(bvmtRate) + '%)', fmtVND(bvmt), false],
          ['Tổng thanh toán', fmtVND(total), true],
        ],
      },
    }, stepsState);
    sticky.update('Tiền nước', fmtVND(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const m3 = parseLoose($('tn-m3').value);
    let vatRate = parseLoose($('tn-vat').value);
    let bvmtRate = parseLoose($('tn-bvmt').value);
    const prices = [1, 2, 3, 4].map(function (i) { return parseLoose($('tn-g' + i).value); });
    if (isNaN(m3) || m3 < 0) {
      if (showErrors) {
        markErr($('tn-m3'), 'Ô Số m³ chưa đúng — nhập số từ 0 trở lên, ví dụ 25.');
        focusEl($('tn-m3'));
      }
      M2.renderEmpty($('tn-out'), 'Nhập số m³ nước đã dùng để xem tiền nước.');
      return false;
    }
    const priceExamples = ['8.500', '9.900', '16.000', '27.000'];
    for (let i = 0; i < 4; i++) {
      if (isNaN(prices[i]) || prices[i] < 0) {
        if (showErrors) {
          markErr($('tn-g' + (i + 1)), 'Ô Bậc ' + (i + 1) + ' chưa đúng — nhập số từ 0 trở lên, ví dụ ' + priceExamples[i] + '.');
          focusEl($('tn-g' + (i + 1)));
        }
        M2.renderEmpty($('tn-out'), 'Nhập số m³ nước đã dùng để xem tiền nước.');
        return false;
      }
    }
    // VAT / BVMT để trống hoặc sai thì về mặc định như code gốc, không báo lỗi đỏ.
    if (isNaN(vatRate) || vatRate < 0) vatRate = 5;
    if (isNaN(bvmtRate) || bvmtRate < 0) bvmtRate = 10;
    var limits = [10, 10, 10, Infinity];
    var labels = ['Bậc 1 (0–10 m³)', 'Bậc 2 (trên 10–20 m³)', 'Bậc 3 (trên 20–30 m³)', 'Bậc 4 (trên 30 m³)'];
    var remain = m3, subtotal = 0, tiers = [];
    for (var i = 0; i < 4; i++) {
      var used = Math.min(remain, limits[i]);
      if (used <= 0) continue;
      var amount = used * prices[i];
      subtotal += amount;
      remain -= used;
      tiers.push({ label: labels[i], used: used, price: prices[i], amount: amount });
    }
    var vat = Math.round(subtotal * vatRate / 100);
    var bvmt = Math.round(subtotal * bvmtRate / 100);
    var total = subtotal + vat + bvmt;
    render(m3, vatRate, bvmtRate, tiers, subtotal, vat, bvmt, total);
    return true;
  }

  M2.bindMoneyFormat($('tn-g1'));
  M2.bindMoneyFormat($('tn-g2'));
  M2.bindMoneyFormat($('tn-g3'));
  M2.bindMoneyFormat($('tn-g4'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tn-m3', 'tn-vat', 'tn-bvmt', 'tn-g1', 'tn-g2', 'tn-g3', 'tn-g4'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
