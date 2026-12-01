// Tính tiền xăng cho chuyến đi — 2 chế độ (lít/100km, km/lít) giữ nguyên.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2. Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js. Ô giá xăng mặc định TRỐNG — đó là trạng thái mặc định
// hợp lệ: lúc tải trang chỉ hiện thẻ trống, không báo đỏ (mẫu du-sinh đợt 4).
export const meta = {
  id: 'tien-xang-chuyen-di',
  name: 'Tính tiền xăng cho chuyến đi',
  category: 'Du lịch',
  categorySlug: 'du-lich',
  desc: 'Tính lượng xăng cần và tổng tiền xăng cho chuyến đi theo quãng đường, mức tiêu hao và giá xăng hiện tại.',
  keywords: ['tiền xăng', 'xăng xe', 'lít/100km', 'chi phí xăng', 'đi phượt', 'quãng đường'],
  icon: '⛽',
  seoTitle: 'Tính tiền xăng cho chuyến đi — Hết bao nhiêu lít, bao nhiêu tiền?',
  seoDesc: 'Tính tiền xăng cho chuyến đi: nhập quãng đường, mức tiêu hao (lít/100km hoặc km/lít) và giá xăng để biết hết bao nhiêu lít và bao nhiêu tiền.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập quãng đường và mức tiêu hao của xe để biết chuyến đi hết bao nhiêu xăng, bao nhiêu tiền.</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="tx-km">Quãng đường (km)</label>
          <input id="tx-km" class="m2-num" type="number" min="0" step="1" value="300" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="tx-chedo">Mức tiêu hao tính theo</label>
          <select id="tx-chedo" class="m2-select">
            <option value="l100" selected>Lít / 100 km</option>
            <option value="kml">km/lít</option>
          </select>
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="tx-tieuhao">Mức tiêu hao</label>
          <input id="tx-tieuhao" class="m2-num" type="number" min="0" step="0.1" value="7" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="tx-gia">Giá xăng — nhập giá hiện tại nơi bạn đổ</label>
          <span class="input-unit"><input id="tx-gia" class="m2-salary" type="text" inputmode="numeric" value="" placeholder="Ví dụ: 24000"><span class="unit">₫/lít</span></span>
        </div>
      </div>
      <p class="muted">Ví dụ: 300 km, xe tốn 7 lít/100km, giá xăng 24.000 ₫/lít. <button type="button" class="m2-example-link" id="tx-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="tx-result-card">
      <div id="tx-out"></div>
    </div>
  </div>
  <p class="note">Mức tiêu hao thực tế thay đổi theo đường đi (đèo, kẹt xe), tải trọng và cách chạy xe — số liệu trên là ước tính. Giá xăng thay đổi theo kỳ điều hành, nhớ nhập giá mới nhất.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + ' ₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  // Giữ đúng cách hiển thị số của bản gốc (tối đa 2 chữ số thập phân,
  // không ép đủ 2 chữ số): UH.fmtNum mặc định 0 chữ số thập phân.
  const fmtDec = (n, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n);
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tx-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tx-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tx-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tiền xăng',
  });

  function render(o) {
    const modeLabel = o.mode === 'l100' ? fmtDec(o.use) + ' lít/100km' : fmtDec(o.use) + ' km/lít';
    const pctLine = fmtDec(o.km, 0) + ' km · ' + modeLabel + ' · Giá xăng ' + fmtVND(o.price) + '/lít';
    lastCopyText = 'Tiền xăng chuyến đi ' + fmtDec(o.km, 0) + ' km · ' + modeLabel + ' · Giá xăng ' + fmtVND(o.price) + '/lít'
      + ' · Lượng xăng cần: ' + fmtDec(o.liters) + ' lít'
      + ' · Tổng tiền xăng (1 chiều): ' + fmtVND(o.total)
      + ' · Chi phí mỗi km: ' + fmtVND(o.total / o.km) + '/km'
      + ' · Cả đi và về (' + fmtDec(o.km * 2, 0) + ' km): ' + fmtDec(o.liters * 2) + ' lít — ' + fmtVND(o.total * 2);
    M2.renderResult($('tx-out'), {
      label: 'Tổng tiền xăng (1 chiều)',
      value: fmtVND(o.total),
      pctLine,
      rows: [
        { label: 'Lượng xăng cần', value: fmtDec(o.liters) + ' lít' },
        { label: 'Chi phí mỗi km', value: fmtVND(o.total / o.km) + '/km' },
        { label: 'Cả đi và về (' + fmtDec(o.km * 2, 0) + ' km)', value: fmtDec(o.liters * 2) + ' lít — ' + fmtVND(o.total * 2) },
      ],
      steps: o.mode === 'l100'
        ? [
          { label: 'Quãng đường', sub: '', amount: fmtDec(o.km, 0) + ' km' },
          { label: 'Mức tiêu hao', sub: '', amount: fmtDec(o.use) + ' lít/100km' },
          { label: 'Lượng xăng cần', sub: fmtDec(o.km, 0) + ' km × ' + fmtDec(o.use) + ' lít ÷ 100 km', amount: fmtDec(o.liters) + ' lít' },
          { label: 'Tổng tiền xăng (1 chiều)', sub: fmtDec(o.liters) + ' lít × ' + fmtVND(o.price) + '/lít', amount: fmtVND(o.total) },
          { label: 'Chi phí mỗi km', sub: fmtVND(o.total) + ' ÷ ' + fmtDec(o.km, 0) + ' km', amount: fmtVND(o.total / o.km) + '/km' },
          { label: 'Cả đi và về', sub: fmtDec(o.km * 2, 0) + ' km', amount: fmtDec(o.liters * 2) + ' lít — ' + fmtVND(o.total * 2) },
        ]
        : [
          { label: 'Quãng đường', sub: '', amount: fmtDec(o.km, 0) + ' km' },
          { label: 'Mức tiêu hao', sub: '', amount: fmtDec(o.use) + ' km/lít' },
          { label: 'Lượng xăng cần', sub: fmtDec(o.km, 0) + ' km ÷ ' + fmtDec(o.use) + ' km/lít', amount: fmtDec(o.liters) + ' lít' },
          { label: 'Tổng tiền xăng (1 chiều)', sub: fmtDec(o.liters) + ' lít × ' + fmtVND(o.price) + '/lít', amount: fmtVND(o.total) },
          { label: 'Chi phí mỗi km', sub: fmtVND(o.total) + ' ÷ ' + fmtDec(o.km, 0) + ' km', amount: fmtVND(o.total / o.km) + '/km' },
          { label: 'Cả đi và về', sub: fmtDec(o.km * 2, 0) + ' km', amount: fmtDec(o.liters * 2) + ' lít — ' + fmtVND(o.total * 2) },
        ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tiền xăng',
      shareTitle: 'Tính tiền xăng cho chuyến đi',
      image: {
        title: 'TIỀN XĂNG CHUYẾN ĐI',
        file: 'tien-xang-chuyen-di.png',
        heroLabel: 'Tổng tiền xăng (1 chiều)',
        heroValue: fmtVND(o.total),
        pctLine,
        rows: [
          ['Quãng đường', fmtDec(o.km, 0) + ' km', false],
          ['Lượng xăng cần', fmtDec(o.liters) + ' lít', false],
          ['Chi phí mỗi km', fmtVND(o.total / o.km) + '/km', false],
          ['Cả đi và về', fmtDec(o.liters * 2) + ' lít — ' + fmtVND(o.total * 2), true],
        ],
      },
    }, stepsState);
    sticky.update('Tiền xăng', fmtVND(o.total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const kmRaw = $('tx-km').value.trim();
    const useRaw = $('tx-tieuhao').value.trim();
    const priceRaw = $('tx-gia').value.trim();
    const km = parseNum(kmRaw);
    const mode = $('tx-chedo').value;
    const use = parseNum(useRaw);
    const price = parseNum(priceRaw);
    // Ô trống là "chưa nhập" — chỉ hiện thẻ trống, không báo đỏ (kể cả
    // ở lần tính đầu): giá xăng mặc định trống nên lúc tải trang thẻ
    // kết quả trống, không có lỗi đỏ.
    if (kmRaw === '' || useRaw === '' || priceRaw === '') {
      M2.renderEmpty($('tx-out'), 'Nhập quãng đường, mức tiêu hao và giá xăng để xem tiền xăng chuyến đi.');
      return false;
    }
    if (isNaN(km) || km <= 0 || isNaN(use) || use <= 0) {
      if (showErrors) {
        if (isNaN(km) || km <= 0) {
          markErr($('tx-km'), 'Ô Quãng đường chưa đúng — nhập số km lớn hơn 0, ví dụ 300.');
          focusEl($('tx-km'));
        } else {
          markErr($('tx-tieuhao'), 'Ô Mức tiêu hao chưa đúng — nhập số lớn hơn 0, ví dụ 7.');
          focusEl($('tx-tieuhao'));
        }
      }
      M2.renderEmpty($('tx-out'), 'Nhập quãng đường, mức tiêu hao và giá xăng để xem tiền xăng chuyến đi.');
      return false;
    }
    if (isNaN(price) || price <= 0) {
      if (showErrors) {
        markErr($('tx-gia'), 'Ô Giá xăng chưa đúng — nhập giá xăng hiện tại, ví dụ 24000.');
        focusEl($('tx-gia'));
      }
      M2.renderEmpty($('tx-out'), 'Nhập quãng đường, mức tiêu hao và giá xăng để xem tiền xăng chuyến đi.');
      return false;
    }
    const liters = mode === 'l100' ? km * use / 100 : km / use;
    const total = liters * price;
    render({ km, mode, use, price, liters, total });
    return true;
  }

  M2.bindMoneyFormat($('tx-gia'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tx-km', 'tx-chedo', 'tx-tieuhao', 'tx-gia'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('tx-example').addEventListener('click', function () {
    $('tx-km').value = '300';
    $('tx-chedo').value = 'l100';
    $('tx-tieuhao').value = '7';
    $('tx-gia').value = '24.000';
    ['tx-km', 'tx-chedo', 'tx-tieuhao', 'tx-gia'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
