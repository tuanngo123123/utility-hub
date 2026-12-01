// Tính ngân sách chuyến đi — 5 khoản chi cố định (vé, ở, ăn, đi lại,
// vui chơi) + % dự phòng.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng từng khoản đặt dưới bố cục 2 cột (rộng hết
// khung 1120px) như bảng lịch trả nợ của lai-vay. Thẻ kết quả, bảng từng
// bước, 3 nút, thanh dính đáy dùng chung qua UH.m2. Công thức giữ nguyên
// trong init(), không thêm vào money-formulas.js.
export const meta = {
  id: 'ngan-sach-chuyen-di',
  name: 'Tính ngân sách chuyến đi',
  category: 'Du lịch',
  categorySlug: 'du-lich',
  desc: 'Tính tổng ngân sách chuyến đi theo số ngày, số người và từng khoản chi: vé, ở, ăn, đi lại, vui chơi, dự phòng.',
  keywords: ['ngân sách du lịch', 'chi phí chuyến đi', 'du lịch bao nhiêu tiền', 'ngân sách', 'tiền đi chơi'],
  icon: '🧳',
  seoTitle: 'Tính ngân sách chuyến đi — Đi chơi hết bao nhiêu tiền?',
  seoDesc: 'Tính tổng ngân sách chuyến đi theo số ngày và số người: vé, chỗ ở, ăn uống, đi lại, vui chơi, dự phòng — kèm chi phí mỗi người mỗi ngày.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập số ngày, số người và từng khoản chi dự kiến (cho cả đoàn) để biết tổng ngân sách cần chuẩn bị.</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="ns-ngay">Số ngày đi</label>
          <input id="ns-ngay" class="m2-num" type="number" min="1" step="1" value="3" inputmode="numeric">
        </div>
        <div class="field m2-field">
          <label for="ns-nguoi">Số người</label>
          <input id="ns-nguoi" class="m2-num" type="number" min="1" step="1" value="2" inputmode="numeric">
        </div>
      </div>
      <div class="field m2-field">
        <label for="ns-ve">Vé di chuyển (máy bay/tàu/xe) — cả đoàn</label>
        <span class="input-unit"><input id="ns-ve" class="m2-salary" type="text" inputmode="decimal" value="4.000.000" placeholder="Ví dụ: 4.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="ns-o">Chỗ ở — cả đoàn</label>
        <span class="input-unit"><input id="ns-o" class="m2-salary" type="text" inputmode="decimal" value="3.000.000" placeholder="Ví dụ: 3.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="ns-an">Ăn uống — cả đoàn</label>
        <span class="input-unit"><input id="ns-an" class="m2-salary" type="text" inputmode="decimal" value="3.000.000" placeholder="Ví dụ: 3.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="ns-dilai">Đi lại tại điểm đến — cả đoàn</label>
        <span class="input-unit"><input id="ns-dilai" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="ns-choi">Vui chơi, tham quan, mua sắm — cả đoàn</label>
        <span class="input-unit"><input id="ns-choi" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="ns-duphong">Quỹ dự phòng</label>
        <span class="input-unit"><input id="ns-duphong" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 10"><span class="unit">%</span></span>
      </div>
      <p class="muted">Ví dụ: 3 ngày, 2 người, vé 4 triệu, ở 3 triệu, ăn 3 triệu, đi lại 1 triệu, vui chơi 1 triệu, dự phòng 10%. <button type="button" class="m2-example-link" id="ns-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="ns-result-card">
      <div id="ns-out"></div>
    </div>
  </div>
  <div id="ns-table"></div>
  <p class="note">Quỹ dự phòng nên để 10–15% để lo phát sinh (vé tăng giá, ốm đau, đổi lịch). Giá cả thay đổi theo mùa và địa điểm — sửa theo giá bạn tra được.</p>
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
  const markErr = U.markFieldError || function (el, msg) { $('ns-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ns-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ns-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả ngân sách chuyến đi',
  });

  const ITEM_FIELDS = [
    { id: 'ns-ve', label: 'Vé di chuyển' },
    { id: 'ns-o', label: 'Chỗ ở' },
    { id: 'ns-an', label: 'Ăn uống' },
    { id: 'ns-dilai', label: 'Đi lại tại điểm đến' },
    { id: 'ns-choi', label: 'Vui chơi, tham quan, mua sắm' },
  ];

  function render(o) {
    const pctLine = fmtDec(o.days, 0) + ' ngày · ' + fmtDec(o.people, 0) + ' người · Gốc ' + fmtVND(o.base) + ' · Dự phòng ' + fmtDec(o.reserveRate) + '%';
    const cashNote = 'Gợi ý mang tiền mặt khoảng ' + fmtVND(o.cash) + ' (30% tổng ngân sách) để trả những nơi không nhận thẻ; phần còn lại để trong thẻ/tài khoản cho an toàn. Đổi ngoại tệ trước khi đi nếu ra nước ngoài.';
    lastCopyText = 'Ngân sách chuyến đi ' + fmtDec(o.days, 0) + ' ngày · ' + fmtDec(o.people, 0) + ' người'
      + ' · Tổng ngân sách: ' + fmtVND(o.total)
      + ' · Mỗi người: ' + fmtVND(o.perPerson)
      + ' · Mỗi người mỗi ngày: ' + fmtVND(o.perDay)
      + ' · Gợi ý mang tiền mặt: ' + fmtVND(o.cash);
    M2.renderResult($('ns-out'), {
      label: 'Tổng ngân sách cần chuẩn bị',
      value: fmtVND(o.total),
      pctLine,
      rows: [
        { label: 'Tổng chi gốc (chưa dự phòng)', value: fmtVND(o.base) },
        { label: 'Quỹ dự phòng (' + fmtDec(o.reserveRate) + '%)', value: fmtVND(o.reserve) },
        { label: 'Chi phí mỗi người', value: fmtVND(o.perPerson) },
        { label: 'Chi phí mỗi người mỗi ngày', value: fmtVND(o.perDay) },
      ],
      steps: [
        { label: 'Tổng chi gốc', sub: 'Vé + ở + ăn + đi lại + vui chơi', amount: fmtVND(o.base) },
        { label: 'Quỹ dự phòng', sub: fmtDec(o.reserveRate) + '% × ' + fmtVND(o.base), amount: fmtVND(o.reserve) },
        { label: 'Tổng ngân sách', sub: fmtVND(o.base) + ' + ' + fmtVND(o.reserve), amount: fmtVND(o.total) },
        { label: 'Chi phí mỗi người', sub: fmtVND(o.total) + ' ÷ ' + fmtDec(o.people, 0) + ' người', amount: fmtVND(o.perPerson) },
        { label: 'Chi phí mỗi người mỗi ngày', sub: fmtVND(o.perPerson) + ' ÷ ' + fmtDec(o.days, 0) + ' ngày', amount: fmtVND(o.perDay) },
        { label: 'Gợi ý mang tiền mặt', sub: '30% tổng ngân sách, làm tròn nghìn', amount: fmtVND(o.cash) },
      ],
      note: cashNote,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả ngân sách chuyến đi',
      shareTitle: 'Tính ngân sách chuyến đi',
      image: {
        title: 'NGÂN SÁCH CHUYẾN ĐI',
        file: 'ngan-sach-chuyen-di.png',
        heroLabel: 'Tổng ngân sách cần chuẩn bị',
        heroValue: fmtVND(o.total),
        pctLine,
        rows: [
          ['Tổng chi gốc', fmtVND(o.base), false],
          ['Dự phòng (' + fmtDec(o.reserveRate) + '%)', fmtVND(o.reserve), false],
          ['Tổng ngân sách', fmtVND(o.total), true],
          ['Mỗi người', fmtVND(o.perPerson), false],
          ['Mỗi người mỗi ngày', fmtVND(o.perDay), false],
        ],
      },
    }, stepsState);
    sticky.update('Tổng ngân sách', fmtVND(o.total));
    // Bảng từng khoản đặt dưới bố cục 2 cột, như bảng lịch trả nợ của lai-vay.
    let rows = '';
    o.items.forEach(function (it) {
      rows += '<tr><td>' + it.label + '</td><td>' + fmtVND(it.val) + '</td><td>' + (o.total > 0 ? fmtDec(it.val / o.total * 100) + '%' : '—') + '</td></tr>';
    });
    rows += '<tr><td>Dự phòng (' + fmtDec(o.reserveRate) + '%)</td><td>' + fmtVND(o.reserve) + '</td><td>' + (o.total > 0 ? fmtDec(o.reserve / o.total * 100) + '%' : '—') + '</td></tr>';
    $('ns-table').innerHTML = '<h3 class="m2-schedule-title">Chi tiết từng khoản chi</h3>'
      + '<p class="m2-schedule-hint">Bảng có 3 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Khoản chi</th><th>Số tiền</th><th>Tỉ trọng</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const days = parseNum($('ns-ngay').value);
    const people = parseNum($('ns-nguoi').value);
    const reserveRateRaw = parseNum($('ns-duphong').value);
    const items = ITEM_FIELDS.map(function (f) {
      return { label: f.label, id: f.id, val: parseNum($(f.id).value) };
    });
    if (isNaN(days) || days < 1) {
      if (showErrors && $('ns-ngay').value.trim() !== '') {
        markErr($('ns-ngay'), 'Ô Số ngày đi chưa đúng — nhập số ngày từ 1 trở lên, ví dụ 3.');
        focusEl($('ns-ngay'));
      }
      M2.renderEmpty($('ns-out'), 'Nhập số ngày, số người và từng khoản chi để xem ngân sách chuyến đi.');
      $('ns-table').innerHTML = '';
      return false;
    }
    if (isNaN(people) || people < 1) {
      if (showErrors && $('ns-nguoi').value.trim() !== '') {
        markErr($('ns-nguoi'), 'Ô Số người chưa đúng — nhập số người từ 1 trở lên, ví dụ 2.');
        focusEl($('ns-nguoi'));
      }
      M2.renderEmpty($('ns-out'), 'Nhập số ngày, số người và từng khoản chi để xem ngân sách chuyến đi.');
      $('ns-table').innerHTML = '';
      return false;
    }
    const badItem = items.find(function (it) { return isNaN(it.val) || it.val < 0; });
    if (badItem) {
      if (showErrors && $(badItem.id).value.trim() !== '') {
        markErr($(badItem.id), 'Ô ' + badItem.label + ' chưa đúng — nhập số tiền từ 0 trở lên.');
        focusEl($(badItem.id));
      }
      M2.renderEmpty($('ns-out'), 'Nhập số ngày, số người và từng khoản chi để xem ngân sách chuyến đi.');
      $('ns-table').innerHTML = '';
      return false;
    }
    // Giữ nguyên hành vi bản gốc: dự phòng không hợp lệ thì tính là 0%.
    const reserveRate = (isNaN(reserveRateRaw) || reserveRateRaw < 0) ? 0 : reserveRateRaw;
    let base = 0;
    items.forEach(function (it) { base += it.val; });
    const reserve = Math.round(base * reserveRate / 100);
    const total = base + reserve;
    const perPerson = total / people;
    const perDay = perPerson / days;
    const cash = Math.round(total * 0.3 / 1000) * 1000;
    render({ days, people, reserveRate, items, base, reserve, total, perPerson, perDay, cash });
    return true;
  }

  ['ns-ve', 'ns-o', 'ns-an', 'ns-choi', 'ns-dilai'].forEach(function (id) {
    M2.bindMoneyFormat($(id));
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ns-ngay', 'ns-nguoi', 'ns-ve', 'ns-o', 'ns-an', 'ns-dilai', 'ns-choi', 'ns-duphong'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('ns-example').addEventListener('click', function () {
    const vals = {
      'ns-ngay': '3', 'ns-nguoi': '2',
      'ns-ve': '4.000.000', 'ns-o': '3.000.000', 'ns-an': '3.000.000',
      'ns-dilai': '1.000.000', 'ns-choi': '1.000.000', 'ns-duphong': '10',
    };
    Object.keys(vals).forEach(function (id) {
      const el = $(id);
      el.value = vals[id];
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
