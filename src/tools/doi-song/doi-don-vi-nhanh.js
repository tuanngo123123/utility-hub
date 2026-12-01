// Đổi đơn vị nhanh — độ dài, khối lượng (yến/tạ), diện tích (sào/mẫu), dung lượng, nhiệt độ, thể tích.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; ví dụ thành link chữ "Điền vào công cụ ↑". Nút
// "Đổi chiều ⇄" giữ lại (tính năng, không phải nút Tính). Bảng GROUPS,
// fillSelects, convertTemp, fmt giữ nguyên trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung
// qua UH.m2.
export const meta = {
  id: 'doi-don-vi-nhanh',
  name: 'Đổi đơn vị nhanh',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Đổi độ dài, khối lượng (cả yến, tạ), diện tích (sào, mẫu Bắc Bộ), dung lượng, nhiệt độ và thể tích.',
  keywords: 'đổi đơn vị, 1 yến bằng bao nhiêu kg, 1 sào bao nhiêu m², đổi độ F sang độ C, đổi inch sang cm',
  icon: '📏',
  seoTitle: 'Đổi đơn vị nhanh — Yến, tạ, sào, mẫu, độ F, inch',
  seoDesc: 'Đổi nhanh độ dài, khối lượng (yến, tạ, tấn), diện tích (sào, mẫu, hecta), dung lượng, nhiệt độ và thể tích.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Đổi độ dài, khối lượng, diện tích, dung lượng, nhiệt độ, thể tích — có cả yến, tạ, sào, mẫu.</p>
      <div class="field m2-field">
        <label for="ddv-cat">Loại đơn vị</label>
        <select id="ddv-cat" class="m2-select">
          <option value="length">Độ dài</option>
          <option value="mass">Khối lượng</option>
          <option value="area">Diện tích</option>
          <option value="data">Dung lượng</option>
          <option value="temp">Nhiệt độ</option>
          <option value="volume">Thể tích</option>
        </select>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="ddv-val">Giá trị</label>
          <input id="ddv-val" class="m2-num" type="text" inputmode="decimal" value="1" placeholder="Ví dụ: 1">
        </div>
        <div class="field m2-field">
          <label for="ddv-from">Từ đơn vị</label>
          <select id="ddv-from" class="m2-select"></select>
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="ddv-to">Sang đơn vị</label>
          <select id="ddv-to" class="m2-select"></select>
        </div>
        <div class="field m2-field">
          <label aria-hidden="true">&nbsp;</label>
          <button type="button" class="btn btn-ghost" id="ddv-swap">Đổi chiều ⇄</button>
        </div>
      </div>
      <p class="muted">Ví dụ: 1 m = 100 cm. <button type="button" class="m2-example-link" id="ddv-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="ddv-result-card">
      <div id="ddv-out"></div>
    </div>
  </div>
  <p class="note">Quy ước Việt Nam: 1 yến = 10 kg, 1 tạ = 100 kg, 1 sào Bắc Bộ = 360 m², 1 mẫu = 10 sào = 3.600 m².</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ddv-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ddv-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Hệ số quy về đơn vị gốc của từng nhóm.
  const GROUPS = {
    length: { base: 'm', units: [['mm', 'Milimét (mm)', 0.001], ['cm', 'Xentimét (cm)', 0.01], ['m', 'Mét (m)', 1], ['km', 'Kilômét (km)', 1000], ['inch', 'Inch (in)', 0.0254], ['feet', 'Feet (ft)', 0.3048], ['mile', 'Dặm (mile)', 1609.344]] },
    mass: { base: 'kg', units: [['g', 'Gam (g)', 0.001], ['kg', 'Kilôgam (kg)', 1], ['yen', 'Yến (10 kg)', 10], ['ta', 'Tạ (100 kg)', 100], ['tan', 'Tấn', 1000]] },
    area: { base: 'm2', units: [['m2', 'Mét vuông (m²)', 1], ['sao', 'Sào Bắc Bộ (360 m²)', 360], ['mau', 'Mẫu (3.600 m²)', 3600], ['ha', 'Hecta (10.000 m²)', 10000]] },
    data: { base: 'MB', units: [['KB', 'Kilobyte (KB)', 1 / 1024], ['MB', 'Megabyte (MB)', 1], ['GB', 'Gigabyte (GB)', 1024], ['TB', 'Terabyte (TB)', 1024 * 1024]] },
    volume: { base: 'l', units: [['ml', 'Mililít (ml)', 0.001], ['l', 'Lít (l)', 1]] },
    temp: { base: 'C', units: [['C', 'Độ C (°C)', 0], ['F', 'Độ F (°F)', 0], ['K', 'Kelvin (K)', 0]] },
  };
  const CAT_LABELS = { length: 'Độ dài', mass: 'Khối lượng', area: 'Diện tích', data: 'Dung lượng', temp: 'Nhiệt độ', volume: 'Thể tích' };

  function fillSelects() {
    const g = GROUPS[$('ddv-cat').value];
    const opts = g.units.map(u => `<option value="${u[0]}">${u[1]}</option>`).join('');
    $('ddv-from').innerHTML = opts;
    $('ddv-to').innerHTML = opts;
    // Mặc định chọn cặp hay dùng.
    const def = { length: ['m', 'cm'], mass: ['yen', 'kg'], area: ['sao', 'm2'], data: ['GB', 'MB'], temp: ['F', 'C'], volume: ['l', 'ml'] };
    const d = def[$('ddv-cat').value];
    if (d) { $('ddv-from').value = d[0]; $('ddv-to').value = d[1]; }
  }

  function convertTemp(v, from, to) {
    let c;
    if (from === 'C') c = v;
    else if (from === 'F') c = (v - 32) * 5 / 9;
    else c = v - 273.15;
    if (to === 'C') return c;
    if (to === 'F') return c * 9 / 5 + 32;
    return c + 273.15;
  }
  function fmt(n) {
    if (Math.abs(n) >= 1e12 || (Math.abs(n) < 0.0001 && n !== 0)) return n.toExponential(4).replace('.', ',');
    const r = Math.round(n * 1000000) / 1000000;
    return r.toLocaleString('vi-VN', { maximumFractionDigits: 6 });
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ddv-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi đơn vị',
  });

  function render(v, out, cat, from, to) {
    const g = GROUPS[cat];
    const fromLabel = g.units.find(u => u[0] === from)[1];
    const toLabel = g.units.find(u => u[0] === to)[1];
    const baseLabel = g.units.find(u => u[0] === g.base)[1];
    const equation = fmt(v) + ' ' + fromLabel + ' = ' + fmt(out) + ' ' + toLabel;
    let steps;
    let rows = [
      { label: 'Giá trị nhập', value: fmt(v) + ' ' + fromLabel },
      { label: 'Loại đơn vị', value: CAT_LABELS[cat] },
    ];
    if (cat === 'temp') {
      let c;
      let toCSub;
      if (from === 'C') { c = v; toCSub = 'Đã là độ C'; }
      else if (from === 'F') { c = (v - 32) * 5 / 9; toCSub = '(' + fmt(v) + ' − 32) × 5 ÷ 9'; }
      else { c = v - 273.15; toCSub = fmt(v) + ' − 273,15'; }
      let fromCSub;
      if (to === 'C') fromCSub = 'Đã là độ C';
      else if (to === 'F') fromCSub = fmt(c) + ' × 9 ÷ 5 + 32';
      else fromCSub = fmt(c) + ' + 273,15';
      steps = [
        { label: 'Đổi về độ C', sub: toCSub, amount: fmt(c) + ' °C' },
        { label: 'Đổi sang ' + toLabel, sub: fromCSub, amount: fmt(out) + ' ' + toLabel },
      ];
    } else {
      const fu = g.units.find(u => u[0] === from);
      const tu = g.units.find(u => u[0] === to);
      const inBase = v * fu[2];
      steps = [
        { label: 'Quy về ' + baseLabel, sub: fmt(v) + ' ' + fromLabel + ' × ' + fmt(fu[2]), amount: fmt(inBase) + ' ' + baseLabel },
        { label: 'Đổi sang ' + toLabel, sub: fmt(inBase) + ' ' + baseLabel + ' ÷ ' + fmt(tu[2]), amount: fmt(out) + ' ' + toLabel },
      ];
      rows.push({ label: 'Hệ số đổi', value: '1 ' + from + ' = ' + fmt(fu[2] / tu[2]) + ' ' + to });
    }
    lastCopyText = equation;
    M2.renderResult($('ddv-out'), {
      label: 'Kết quả đổi',
      value: fmt(out) + ' ' + toLabel,
      pctLine: equation,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi đơn vị',
      shareTitle: 'Đổi đơn vị nhanh',
      image: {
        title: 'ĐỔI ĐƠN VỊ NHANH',
        file: 'doi-don-vi-nhanh.png',
        heroLabel: 'Kết quả đổi',
        heroValue: fmt(out) + ' ' + toLabel,
        pctLine: equation,
        rows: [
          ['Giá trị nhập', fmt(v) + ' ' + fromLabel, false],
          ['Kết quả', fmt(out) + ' ' + toLabel, true],
        ],
      },
    }, stepsState);
    sticky.update('Kết quả đổi', fmt(out) + ' ' + toLabel);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const cat = $('ddv-cat').value;
    const g = GROUPS[cat];
    const v = parseNum($('ddv-val').value);
    if (isNaN(v)) {
      if (showErrors) {
        markErr($('ddv-val'), 'Vui lòng nhập giá trị là số.');
        focusEl($('ddv-val'));
      }
      M2.renderEmpty($('ddv-out'), 'Nhập giá trị để xem kết quả đổi đơn vị.');
      return false;
    }
    const from = $('ddv-from').value, to = $('ddv-to').value;
    let out;
    if (cat === 'temp') {
      out = convertTemp(v, from, to);
    } else {
      const fu = g.units.find(u => u[0] === from);
      const tu = g.units.find(u => u[0] === to);
      out = v * fu[2] / tu[2];
    }
    render(v, out, cat, from, to);
    return true;
  }

  $('ddv-cat').addEventListener('change', function () {
    fillSelects();
    tryRender(false);
  });
  $('ddv-swap').addEventListener('click', function () {
    const f = $('ddv-from').value;
    $('ddv-from').value = $('ddv-to').value;
    $('ddv-to').value = f;
    tryRender(false);
  });
  $('ddv-example').addEventListener('click', function () {
    $('ddv-cat').value = 'length';
    fillSelects();
    $('ddv-val').value = '1';
    $('ddv-from').value = 'm';
    $('ddv-to').value = 'cm';
    tryRender(false);
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ddv-val', 'ddv-from', 'ddv-to'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  fillSelects();
  tryRender(true);
}
