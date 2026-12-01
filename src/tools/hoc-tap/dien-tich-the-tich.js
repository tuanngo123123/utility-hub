// Tính diện tích & thể tích — hình phẳng và khối thường gặp, kèm công thức.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, 1 thẻ kết quả chung theo tab đang mở,
// tính trực tiếp khi nhập, không nút Tính / Đặt lại / Điền ví dụ
// (ví dụ thành link chữ "Điền vào công cụ ↑" theo từng tab); ô nhập
// động theo hình đã chọn; note π đặt dưới bố cục 2 cột. Công thức giữ
// trong init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'dien-tich-the-tich',
  name: 'Tính diện tích & thể tích hình học',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Tính diện tích hình chữ nhật, tam giác, tròn, thang, thoi và thể tích hình hộp, trụ, cầu, nón, chóp — kèm công thức và từng bước tính.',
  keywords: 'tính diện tích, tính thể tích, diện tích hình tròn, thể tích hình trụ, diện tích hình thang, công thức hình học',
  icon: '📐',
  seoTitle: 'Tính diện tích & thể tích — Hình tròn, tam giác, trụ, cầu, nón',
  seoDesc: 'Tính diện tích và thể tích các hình thường gặp: chữ nhật, tam giác, tròn, thang, hộp, trụ, cầu, nón, chóp. Có công thức và từng bước tính.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="dtt-tab-area">Diện tích hình phẳng</button>
      <button type="button" class="tab" id="dtt-tab-vol">Thể tích khối</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="dtt-pane-area">
        <div class="grid-2">
          <div class="field m2-field">
            <label for="dtt-area-shape">Chọn hình</label>
            <select id="dtt-area-shape" class="m2-select">
              <option value="rect">Hình chữ nhật</option>
              <option value="square">Hình vuông</option>
              <option value="triangle">Hình tam giác</option>
              <option value="circle">Hình tròn</option>
              <option value="trapezoid">Hình thang</option>
              <option value="parallelogram">Hình bình hành</option>
              <option value="rhombus">Hình thoi</option>
            </select>
          </div>
          <div class="field m2-field">
            <label for="dtt-area-unit">Đơn vị đo</label>
            <select id="dtt-area-unit" class="m2-select">
              <option value="cm">cm (diện tích: cm²)</option>
              <option value="m">m (diện tích: m²)</option>
            </select>
          </div>
        </div>
        <div id="dtt-area-inputs" class="grid-2"></div>
        <p class="muted">Ví dụ: điền sẵn số đo mẫu của hình đang chọn. <button type="button" class="m2-example-link" id="dtt-area-example">Điền vào công cụ ↑</button></p>
      </div>
      <div id="dtt-pane-vol" style="display:none">
        <div class="grid-2">
          <div class="field m2-field">
            <label for="dtt-vol-shape">Chọn khối</label>
            <select id="dtt-vol-shape" class="m2-select">
              <option value="box">Hình hộp chữ nhật</option>
              <option value="cube">Hình lập phương</option>
              <option value="cylinder">Hình trụ</option>
              <option value="sphere">Hình cầu</option>
              <option value="cone">Hình nón</option>
              <option value="pyramid">Hình chóp (đáy vuông)</option>
            </select>
          </div>
          <div class="field m2-field">
            <label for="dtt-vol-unit">Đơn vị đo</label>
            <select id="dtt-vol-unit" class="m2-select">
              <option value="cm">cm (thể tích: cm³)</option>
              <option value="m">m (thể tích: m³)</option>
            </select>
          </div>
        </div>
        <div id="dtt-vol-inputs" class="grid-2"></div>
        <p class="muted">Ví dụ: điền sẵn số đo mẫu của khối đang chọn. <button type="button" class="m2-example-link" id="dtt-vol-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="dtt-result-card">
      <div id="dtt-out"></div>
    </div>
  </div>
  <p class="note">π lấy ≈ 3,14159. Hình chóp ở đây là chóp có đáy hình vuông; chóp đáy khác thì tính diện tích đáy trước rồi dùng V = ⅓ × S<sub>đáy</sub> × chiều cao.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('dtt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dtt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Số thập phân: tối đa 3 chữ số, không ép số 0 ở cuối ("40" chứ
  // không phải "40,00"; "153,938" giữ đủ 3 chữ số).
  function fmtDec(n) {
    if (!isFinite(n)) return '—';
    const r = Math.round(n * 1000) / 1000;
    return r.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
  }

  // Mỗi hình: nhãn, các ô nhập [id, nhãn], ví dụ, công thức hiển thị, hàm tính.
  const AREA = {
    rect: { label: 'Hình chữ nhật', fields: [['a', 'Chiều dài'], ['b', 'Chiều rộng']], example: { a: '8', b: '5' }, formula: 'S = dài × rộng', solve: v => ({ value: v.a * v.b, steps: 'S = ' + fmtDec(v.a) + ' × ' + fmtDec(v.b) + ' = ' + fmtDec(v.a * v.b) }) },
    square: { label: 'Hình vuông', fields: [['a', 'Cạnh']], example: { a: '6' }, formula: 'S = cạnh × cạnh', solve: v => ({ value: v.a * v.a, steps: 'S = ' + fmtDec(v.a) + ' × ' + fmtDec(v.a) + ' = ' + fmtDec(v.a * v.a) }) },
    triangle: { label: 'Hình tam giác', fields: [['a', 'Đáy'], ['h', 'Chiều cao']], example: { a: '10', h: '6' }, formula: 'S = (đáy × chiều cao) ÷ 2', solve: v => ({ value: v.a * v.h / 2, steps: 'S = (' + fmtDec(v.a) + ' × ' + fmtDec(v.h) + ') ÷ 2 = ' + fmtDec(v.a * v.h / 2) }) },
    circle: { label: 'Hình tròn', fields: [['r', 'Bán kính']], example: { r: '7' }, formula: 'S = π × r²', solve: v => ({ value: Math.PI * v.r * v.r, steps: 'S = 3,14159 × ' + fmtDec(v.r) + '² = ' + fmtDec(Math.PI * v.r * v.r), extra: 'Chu vi: C = 2 × π × r = ' + fmtDec(2 * Math.PI * v.r) }) },
    trapezoid: { label: 'Hình thang', fields: [['a', 'Đáy lớn'], ['b', 'Đáy nhỏ'], ['h', 'Chiều cao']], example: { a: '10', b: '6', h: '4' }, formula: 'S = (đáy lớn + đáy nhỏ) × chiều cao ÷ 2', solve: v => ({ value: (v.a + v.b) * v.h / 2, steps: 'S = (' + fmtDec(v.a) + ' + ' + fmtDec(v.b) + ') × ' + fmtDec(v.h) + ' ÷ 2 = ' + fmtDec((v.a + v.b) * v.h / 2) }) },
    parallelogram: { label: 'Hình bình hành', fields: [['a', 'Đáy'], ['h', 'Chiều cao']], example: { a: '9', h: '5' }, formula: 'S = đáy × chiều cao', solve: v => ({ value: v.a * v.h, steps: 'S = ' + fmtDec(v.a) + ' × ' + fmtDec(v.h) + ' = ' + fmtDec(v.a * v.h) }) },
    rhombus: { label: 'Hình thoi', fields: [['d1', 'Đường chéo 1'], ['d2', 'Đường chéo 2']], example: { d1: '8', d2: '6' }, formula: 'S = (chéo 1 × chéo 2) ÷ 2', solve: v => ({ value: v.d1 * v.d2 / 2, steps: 'S = (' + fmtDec(v.d1) + ' × ' + fmtDec(v.d2) + ') ÷ 2 = ' + fmtDec(v.d1 * v.d2 / 2) }) }
  };
  const VOL = {
    box: { label: 'Hình hộp chữ nhật', fields: [['a', 'Chiều dài'], ['b', 'Chiều rộng'], ['c', 'Chiều cao']], example: { a: '10', b: '6', c: '4' }, formula: 'V = dài × rộng × cao', solve: v => ({ value: v.a * v.b * v.c, steps: 'V = ' + fmtDec(v.a) + ' × ' + fmtDec(v.b) + ' × ' + fmtDec(v.c) + ' = ' + fmtDec(v.a * v.b * v.c) }) },
    cube: { label: 'Hình lập phương', fields: [['a', 'Cạnh']], example: { a: '5' }, formula: 'V = cạnh³', solve: v => ({ value: v.a * v.a * v.a, steps: 'V = ' + fmtDec(v.a) + '³ = ' + fmtDec(v.a * v.a * v.a) }) },
    cylinder: { label: 'Hình trụ', fields: [['r', 'Bán kính đáy'], ['h', 'Chiều cao']], example: { r: '5', h: '12' }, formula: 'V = π × r² × h', solve: v => ({ value: Math.PI * v.r * v.r * v.h, steps: 'V = 3,14159 × ' + fmtDec(v.r) + '² × ' + fmtDec(v.h) + ' = ' + fmtDec(Math.PI * v.r * v.r * v.h) }) },
    sphere: { label: 'Hình cầu', fields: [['r', 'Bán kính']], example: { r: '6' }, formula: 'V = ⁴⁄₃ × π × r³', solve: v => ({ value: 4 / 3 * Math.PI * v.r * v.r * v.r, steps: 'V = ⁴⁄₃ × 3,14159 × ' + fmtDec(v.r) + '³ = ' + fmtDec(4 / 3 * Math.PI * v.r * v.r * v.r) }) },
    cone: { label: 'Hình nón', fields: [['r', 'Bán kính đáy'], ['h', 'Chiều cao']], example: { r: '4', h: '9' }, formula: 'V = ⅓ × π × r² × h', solve: v => ({ value: Math.PI * v.r * v.r * v.h / 3, steps: 'V = ⅓ × 3,14159 × ' + fmtDec(v.r) + '² × ' + fmtDec(v.h) + ' = ' + fmtDec(Math.PI * v.r * v.r * v.h / 3) }) },
    pyramid: { label: 'Hình chóp (đáy vuông)', fields: [['a', 'Cạnh đáy'], ['h', 'Chiều cao']], example: { a: '6', h: '9' }, formula: 'V = ⅓ × cạnh đáy² × chiều cao', solve: v => ({ value: v.a * v.a * v.h / 3, steps: 'V = ⅓ × ' + fmtDec(v.a) + '² × ' + fmtDec(v.h) + ' = ' + fmtDec(v.a * v.a * v.h / 3) }) }
  };

  let activeTab = 'area';
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dtt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả',
  });

  function renderInputs(kind) {
    const defs = kind === 'area' ? AREA : VOL;
    const shape = $('dtt-' + kind + '-shape').value;
    const def = defs[shape];
    const unit = $('dtt-' + kind + '-unit').value;
    const wrap = $('dtt-' + kind + '-inputs');
    wrap.innerHTML = def.fields.map(f => '<div class="field"><label for="dtt-' + kind + '-' + f[0] + '">' + f[1] + ' (' + unit + ')</label>'
      + '<input id="dtt-' + kind + '-' + f[0] + '" class="m2-num" type="text" inputmode="decimal" data-dtt-field="' + f[0] + '" placeholder="Ví dụ: ' + (def.example[f[0]] || '') + '"></div>').join('')
      + '<p class="note">Công thức: ' + escHtml(def.formula) + '</p>';
  }

  function render(kind, def, unit, vals) {
    const res = def.solve(vals);
    const unitOut = kind === 'area' ? unit + '²' : unit + '³';
    const word = kind === 'area' ? 'Diện tích' : 'Thể tích';
    const valueText = fmtDec(res.value) + ' ' + unitOut;
    const circ = res.extra ? fmtDec(2 * Math.PI * vals.r) + ' ' + unit : null;
    const rows = [{ label: 'Cách tính', value: res.steps }];
    const steps = [
      { label: 'Công thức', sub: '', amount: def.formula },
      { label: 'Thay số', sub: res.steps, amount: valueText },
    ];
    const imageRows = [
      [word + ' ' + def.label, valueText, true],
      ['Công thức', def.formula, false],
    ];
    if (circ) {
      rows.push({ label: 'Chu vi', value: circ });
      steps.push({ label: 'Chu vi', sub: 'C = 2 × π × r', amount: circ });
      imageRows.push(['Chu vi', circ, false]);
    }
    lastCopyText = word + ' ' + def.label + ': ' + valueText + ' (' + res.steps + ').';
    M2.renderResult($('dtt-out'), {
      label: word + ' ' + def.label,
      value: valueText,
      pctLine: def.formula,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả',
      shareTitle: 'Tính diện tích & thể tích hình học',
      image: {
        title: 'DIỆN TÍCH & THỂ TÍCH',
        file: 'dien-tich-the-tich.png',
        heroLabel: word + ' ' + def.label,
        heroValue: valueText,
        pctLine: def.formula,
        rows: imageRows,
      },
    }, stepsState);
    sticky.update(word, valueText);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const kind = activeTab;
    const defs = kind === 'area' ? AREA : VOL;
    const shape = $('dtt-' + kind + '-shape').value;
    const def = defs[shape];
    const unit = $('dtt-' + kind + '-unit').value;
    const vals = {};
    for (let i = 0; i < def.fields.length; i++) {
      const fid = def.fields[i][0];
      const label = def.fields[i][1];
      const el = $('dtt-' + kind + '-' + fid);
      const v = parseNum(el.value);
      if (!(v > 0)) {
        if (showErrors) {
          markErr(el, 'Ô ' + label + ' chưa đúng — nhập số lớn hơn 0, ví dụ ' + (def.example[fid] || '5') + '.');
          focusEl(el);
        }
        M2.renderEmpty($('dtt-out'), kind === 'area' ? 'Nhập các số đo lớn hơn 0 để xem diện tích.' : 'Nhập các số đo lớn hơn 0 để xem thể tích.');
        return false;
      }
      vals[fid] = v;
    }
    render(kind, def, unit, vals);
    return true;
  }

  function fillExample(kind) {
    const defs = kind === 'area' ? AREA : VOL;
    const def = defs[$('dtt-' + kind + '-shape').value];
    def.fields.forEach(f => { const el = $('dtt-' + kind + '-' + f[0]); if (el) el.value = def.example[f[0]]; });
    tryRender(true);
  }

  function switchTab(k) {
    activeTab = k;
    ['area', 'vol'].forEach(j => {
      $('dtt-tab-' + j).classList.toggle('tab-active', j === k);
      $('dtt-pane-' + j).style.display = j === k ? '' : 'none';
    });
    tryRender(true);
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  // Ô nhập động theo hình đã chọn: gắn live-calc bằng ủy quyền trên
  // thẻ nhập (ôm cả 2 tab), ô mới vẽ lại vẫn tính trực tiếp khi gõ.
  const inputCard = root.querySelector('.m2-input-card');
  inputCard.addEventListener('input', liveCalc);
  inputCard.addEventListener('change', liveCalc);

  ['area', 'vol'].forEach(k => {
    $('dtt-tab-' + k).addEventListener('click', () => switchTab(k));
    $('dtt-' + k + '-shape').addEventListener('change', () => { renderInputs(k); tryRender(false); });
    $('dtt-' + k + '-unit').addEventListener('change', () => { renderInputs(k); tryRender(false); });
    $('dtt-' + k + '-example').addEventListener('click', () => fillExample(k));
    renderInputs(k);
  });

  tryRender(true);
}
