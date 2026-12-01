// Tính công suất điều hòa (BTU) phù hợp theo diện tích phòng, hướng
// nắng, số người, kèm điện tiêu thụ ước tính mỗi tháng.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức giữ trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng
// chung qua UH.m2.
export const meta = {
  id: 'dieu-hoa-btu',
  name: 'Tính công suất điều hòa (BTU)',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Tính công suất điều hòa (BTU) phù hợp theo diện tích phòng, hướng nắng, số người, kèm điện tiêu thụ ước tính mỗi tháng.',
  keywords: ['điều hòa', 'BTU', 'công suất điều hòa', 'máy lạnh', '9000 BTU', '12000 BTU'],
  icon: '❄️',
  seoTitle: 'Tính công suất điều hòa (BTU) theo diện tích phòng',
  seoDesc: 'Phòng bao nhiêu m² thì dùng máy lạnh bao nhiêu BTU? Tính BTU gợi ý theo diện tích, hướng nắng, số người và điện tiêu thụ mỗi tháng.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <p class="muted">Nhập thông tin phòng để biết nên mua máy lạnh công suất bao nhiêu BTU.</p>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dh-dt">Diện tích phòng (m²)</label>
            <input id="dh-dt" class="m2-num" type="number" min="1" step="0.5" value="20" inputmode="decimal">
          </div>
          <div class="field m2-field">
            <label for="dh-nang">Hướng nắng / vị trí phòng</label>
            <select id="dh-nang" class="m2-select">
              <option value="600" selected>Phòng thường, ít nắng trực tiếp (~600 BTU/m²)</option>
              <option value="700">Nắng nhiều, hướng Tây, nhiều kính (~700 BTU/m²)</option>
              <option value="800">Phòng áp mái, trần thấp, rất nóng (~800 BTU/m²)</option>
            </select>
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dh-nguoi">Số người thường xuyên trong phòng</label>
            <input id="dh-nguoi" class="m2-num" type="number" min="1" step="1" value="2" inputmode="numeric">
          </div>
          <div class="field m2-field">
            <label for="dh-nhiet">Thiết bị tỏa nhiệt nhiều (bếp, máy tính, tủ lạnh…)</label>
            <select id="dh-nhiet" class="m2-select">
              <option value="0" selected>Không / ít</option>
              <option value="1000">Có (+1.000 BTU)</option>
            </select>
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dh-gio">Số giờ bật máy mỗi ngày (để ước tính tiền điện)</label>
            <input id="dh-gio" class="m2-num" type="number" min="0" step="0.5" value="8" inputmode="decimal">
          </div>
          <div class="field m2-field">
            <label for="dh-giadien">Giá điện (₫/kWh) — sửa theo giá địa phương</label>
            <span class="input-unit"><input id="dh-giadien" class="m2-salary" type="text" inputmode="numeric" value="3000" autocomplete="off"><span class="unit">₫</span></span>
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="dh-result-card">
      <div id="dh-out"></div>
    </div>
  </div>
  <p class="note">Quy tắc tham khảo: phòng thường ~600 BTU/m², phòng nắng nhiều ~700 BTU/m²; mỗi người thêm (từ người thứ 3) cộng ~500 BTU. Điện tiêu thụ ước tính theo máy Inverter chạy trung bình 70% công suất danh định.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || ((n, d) => n.toLocaleString('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  // Số thập phân: tối đa 2 chữ số, không ép số 0 ở cuối — UH.fmtNum(x)
  // làm tròn về số nguyên ("184,8" thành "185") trong khi code gốc hiện
  // "184,8 kWh/tháng".
  const fmtDec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const markErr = U.markFieldError || function (el, msg) { $('dh-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dh-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const SIZES = [
    { btu: 9000, kw: 0.85, label: '9.000 BTU (1 HP)' },
    { btu: 12000, kw: 1.1, label: '12.000 BTU (1,5 HP)' },
    { btu: 18000, kw: 1.7, label: '18.000 BTU (2 HP)' },
    { btu: 24000, kw: 2.3, label: '24.000 BTU (2,5 HP)' }
  ];

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dh-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả công suất điều hòa',
  });

  function render(area, rate, people, heat, hours, price) {
    const extraPeople = Math.max(0, people - 2) * 500;
    const needed = area * rate + extraPeople + (isNaN(heat) ? 0 : heat);
    let pick = null;
    for (let i = 0; i < SIZES.length; i++) {
      if (SIZES[i].btu >= needed) { pick = SIZES[i]; break; }
    }
    const hasHours = !isNaN(hours) && hours > 0;
    const kwhMonth = pick && hasHours ? pick.kw * hours * 30 * 0.7 : NaN;
    const hasPrice = !isNaN(price) && price > 0;
    const heroValue = pick ? pick.label : 'Trên 24.000 BTU';
    const rows = [{ label: 'BTU cần thiết', value: fmtNum(needed, 0) + ' BTU' }];
    if (pick && hasHours) {
      rows.push({ label: 'Điện tiêu thụ', value: fmtDec(kwhMonth) + ' kWh/tháng (' + fmtDec(hours) + ' giờ/ngày)' });
      if (hasPrice) rows.push({ label: 'Tiền điện', value: fmtVND(kwhMonth * price) + '/tháng' });
    }
    const steps = [
      { label: 'Diện tích × mức BTU/m²', sub: fmtDec(area) + ' m² × ' + fmtNum(rate, 0) + ' BTU/m²', amount: fmtNum(area * rate, 0) + ' BTU' },
      { label: 'Người thêm (từ người thứ 3)', sub: (extraPeople / 500) + ' người × 500 BTU', amount: fmtNum(extraPeople, 0) + ' BTU' },
      { label: 'Thiết bị tỏa nhiệt', sub: '', amount: fmtNum(isNaN(heat) ? 0 : heat, 0) + ' BTU' },
      { label: 'BTU cần thiết', sub: '', amount: fmtNum(needed, 0) + ' BTU' },
      { label: 'Máy gợi ý', sub: '', amount: heroValue },
    ];
    if (pick && hasHours) {
      steps.push({ label: 'Điện tiêu thụ/tháng', sub: fmtDec(pick.kw) + ' kW × ' + fmtDec(hours) + ' giờ/ngày × 30 ngày × 70%', amount: fmtDec(kwhMonth) + ' kWh' });
      if (hasPrice) steps.push({ label: 'Tiền điện/tháng', sub: fmtDec(kwhMonth) + ' kWh × ' + fmtVND(price) + '/kWh', amount: fmtVND(kwhMonth * price) });
    }
    lastCopyText = 'Phòng ' + fmtDec(area) + ' m² · ' + fmtNum(rate, 0) + ' BTU/m² · ' + people + ' người'
      + ' · BTU cần thiết: ' + fmtNum(needed, 0) + ' BTU'
      + ' · Máy gợi ý: ' + heroValue
      + (pick && hasHours ? ' · Điện tiêu thụ: ' + fmtDec(kwhMonth) + ' kWh/tháng' + (hasPrice ? ' · Tiền điện: ' + fmtVND(kwhMonth * price) + '/tháng' : '') : '');
    M2.renderResult($('dh-out'), {
      label: 'Máy gợi ý',
      value: heroValue,
      pctLine: 'Phòng ' + fmtDec(area) + ' m² · Cần ' + fmtNum(needed, 0) + ' BTU',
      rows,
      steps,
      note: pick
        ? 'Máy công suất vừa đủ làm lạnh nhanh và tiết kiệm điện hơn máy quá nhỏ (chạy hết công suất liên tục) hay quá lớn (bật/tắt liên tục).'
        : 'Trên 24.000 BTU — nên dùng 2 máy hoặc máy công suất lớn, hỏi thêm thợ lắp đặt',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả công suất điều hòa',
      shareTitle: 'Tính công suất điều hòa (BTU)',
      image: {
        title: 'CÔNG SUẤT ĐIỀU HÒA',
        file: 'dieu-hoa-btu.png',
        heroLabel: 'Máy gợi ý',
        heroValue,
        pctLine: 'Phòng ' + fmtDec(area) + ' m² · Cần ' + fmtNum(needed, 0) + ' BTU',
        rows: [
          ['BTU cần thiết', fmtNum(needed, 0) + ' BTU', false],
          pick && hasHours ? ['Điện tiêu thụ', fmtDec(kwhMonth) + ' kWh/tháng', false] : null,
          pick && hasHours && hasPrice ? ['Tiền điện', fmtVND(kwhMonth * price) + '/tháng', true] : null,
        ].filter(Boolean),
      },
    }, stepsState);
    sticky.update('Máy gợi ý', heroValue);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const area = parseNum($('dh-dt').value);
    const rate = parseNum($('dh-nang').value);
    const people = parseNum($('dh-nguoi').value);
    const heat = parseNum($('dh-nhiet').value);
    const hours = parseNum($('dh-gio').value);
    const price = parseNum($('dh-giadien').value);
    if (isNaN(area) || area <= 0) {
      if (showErrors) {
        markErr($('dh-dt'), 'Ô Diện tích phòng chưa đúng — nhập số lớn hơn 0, ví dụ 20.');
        focusEl($('dh-dt'));
      }
      M2.renderEmpty($('dh-out'), 'Nhập diện tích phòng và số người để xem máy gợi ý.');
      return false;
    }
    if (isNaN(people) || people < 1) {
      if (showErrors) {
        markErr($('dh-nguoi'), 'Ô Số người chưa đúng — nhập số từ 1 trở lên, ví dụ 2.');
        focusEl($('dh-nguoi'));
      }
      M2.renderEmpty($('dh-out'), 'Nhập diện tích phòng và số người để xem máy gợi ý.');
      return false;
    }
    render(area, rate, people, heat, hours, price);
    return true;
  }

  M2.bindMoneyFormat($('dh-giadien'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dh-dt', 'dh-nang', 'dh-nguoi', 'dh-nhiet', 'dh-gio', 'dh-giadien'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
