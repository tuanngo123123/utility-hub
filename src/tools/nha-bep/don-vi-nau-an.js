// Đổi đơn vị nấu ăn — cup ↔ gram/ml, muỗng ↔ ml, °F ↔ °C.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Tính; cả 3 phép đổi live-calc cùng lúc, thẻ kết quả lấy phép
// cup → gram/ml làm chính, 2 phép còn lại hiện ở dòng phụ + bảng
// từng bước. Công thức + bảng dữ liệu giữ trong init() (không có
// trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'don-vi-nau-an',
  name: 'Đổi đơn vị nấu ăn',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Đổi cup ↔ ml ↔ gram theo từng nguyên liệu, muỗng canh/muỗng cà phê ↔ ml, và độ F ↔ độ C cho lò nướng.',
  keywords: ['đổi đơn vị', 'cup', 'gram', 'ml', 'muỗng canh', 'độ F', 'độ C', 'nấu ăn'],
  icon: '🥄',
  seoTitle: 'Đổi đơn vị nấu ăn — cup, gram, ml, độ F/C',
  seoDesc: 'Đổi cup sang gram/ml theo từng nguyên liệu (bột mì, đường, gạo…), muỗng canh/muỗng cà phê sang ml, độ F sang độ C cho lò nướng.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Đổi cup, gram, ml, muỗng và nhiệt độ lò nướng — theo đúng nguyên liệu bạn dùng.</p>
      <h3>Cup ↔ gram / ml (theo nguyên liệu)</h3>
      <div class="grid-3">
        <div class="field m2-field">
          <label for="dvna-nl">Nguyên liệu</label>
          <select id="dvna-nl" class="m2-select">
            <option value="nuoc">Nước (1 cup = 240 ml = 240 g)</option>
            <option value="botmi" selected>Bột mì (1 cup ≈ 120 g)</option>
            <option value="duongcat">Đường cát (1 cup ≈ 200 g)</option>
            <option value="duongbot">Đường bột (1 cup ≈ 120 g)</option>
            <option value="gao">Gạo (1 cup ≈ 185 g)</option>
            <option value="bo">Bơ (1 cup ≈ 227 g)</option>
            <option value="sua">Sữa tươi (1 cup ≈ 245 g)</option>
            <option value="dauan">Dầu ăn (1 cup ≈ 218 g)</option>
            <option value="matong">Mật ong (1 cup ≈ 340 g)</option>
            <option value="cacao">Bột cacao (1 cup ≈ 85 g)</option>
          </select>
        </div>
        <div class="field m2-field">
          <label for="dvna-so">Số lượng</label>
          <input id="dvna-so" class="m2-num" type="number" min="0" step="0.25" value="2" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="dvna-huong">Đổi từ</label>
          <select id="dvna-huong" class="m2-select">
            <option value="cup-g" selected>Cup → gram</option>
            <option value="g-cup">Gram → cup</option>
            <option value="cup-ml">Cup → ml</option>
            <option value="ml-cup">ml → cup</option>
          </select>
        </div>
      </div>
      <h3>Muỗng ↔ ml</h3>
      <div class="grid-3">
        <div class="field m2-field">
          <label for="dvna-muong">Số lượng</label>
          <input id="dvna-muong" class="m2-num" type="number" min="0" step="0.5" value="3" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="dvna-loai">Đơn vị</label>
          <select id="dvna-loai" class="m2-select">
            <option value="tbsp" selected>Muỗng canh (tbsp, 15 ml)</option>
            <option value="tsp">Muỗng cà phê (tsp, 5 ml)</option>
          </select>
        </div>
        <div class="field m2-field">
          <label for="dvna-huong2">Đổi thành</label>
          <select id="dvna-huong2" class="m2-select">
            <option value="to-ml" selected>Sang ml</option>
            <option value="to-tsp">Sang muỗng cà phê</option>
            <option value="to-tbsp">Sang muỗng canh</option>
          </select>
        </div>
      </div>
      <h3>Nhiệt độ lò nướng (°F ↔ °C)</h3>
      <div class="grid-3">
        <div class="field m2-field">
          <label for="dvna-do">Nhiệt độ</label>
          <input id="dvna-do" class="m2-num" type="number" step="1" value="180" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="dvna-huong3">Đổi từ</label>
          <select id="dvna-huong3" class="m2-select">
            <option value="c-f" selected>°C → °F</option>
            <option value="f-c">°F → °C</option>
          </select>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="dvna-result-card">
      <div id="dvna-out"></div>
    </div>
  </div>
  <p class="note">1 cup chuẩn Mỹ = 240 ml. Khối lượng 1 cup khác nhau theo nguyên liệu vì tỉ trọng khác nhau; số liệu trên là giá trị phổ biến, làm tròn — với bột mì nên cân cho chính xác khi làm bánh.</p>
</div>`;
}

export function init(root) {
  var UH = (typeof window !== 'undefined' && window.UH) || {};
  var M2 = UH.m2 || null;
  var fmtNum = UH.fmtNum || function (n, d) { return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n); };
  var parseNum = UH.parseNum || function (v) { var s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? NaN : n; };
  var $ = function (id) { return root.querySelector('#' + id); };
  var markErr = UH.markFieldError || function (el, msg) { $('dvna-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  var clearErrs = UH.clearFieldErrors || function () {};
  var focusEl = UH.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dvna-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  var GRAMS_PER_CUP = {
    nuoc: 240, botmi: 120, duongcat: 200, duongbot: 120, gao: 185,
    bo: 227, sua: 245, dauan: 218, matong: 340, cacao: 85
  };
  var NAMES = {
    nuoc: 'nước', botmi: 'bột mì', duongcat: 'đường cát', duongbot: 'đường bột', gao: 'gạo',
    bo: 'bơ', sua: 'sữa tươi', dauan: 'dầu ăn', matong: 'mật ong', cacao: 'bột cacao'
  };
  // Số thập phân: tối đa 2 chữ số, không ép số 0 ở cuối — UH.fmtNum(x)
  // mặc định 0 chữ số thập phân ("2,5" thành "3"), như đợt 4 đã gặp
  // với so-gia-100g. Nhiệt độ vẫn dùng fmtNum(x, 0) như code gốc.
  var fmtDec = function (n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); };

  var lastCopyText = '';
  var stepsState = { stepsOpen: false };

  var sticky = M2.setupSticky({
    root: root,
    resultEl: $('dvna-result-card'),
    getCopyText: function () { return lastCopyText; },
    copyMsg: 'Đã chép kết quả đổi đơn vị nấu ăn'
  });

  function cupConv() {
    var key = $('dvna-nl').value;
    var val = parseNum($('dvna-so').value);
    var dir = $('dvna-huong').value;
    if (isNaN(val) || val < 0) return { err: $('dvna-so'), msg: 'Ô Số lượng chưa đúng — nhập số từ 0 trở lên, ví dụ 2.' };
    var g = GRAMS_PER_CUP[key];
    var res, unit, sub, text;
    if (dir === 'cup-g') {
      res = val * g; unit = 'g';
      sub = fmtDec(val) + ' cup × ' + fmtDec(g) + ' g/cup';
      text = fmtDec(val) + ' cup ' + NAMES[key] + ' ≈ ' + fmtDec(res) + ' g';
    } else if (dir === 'g-cup') {
      res = val / g; unit = 'cup';
      sub = fmtDec(val) + ' g ÷ ' + fmtDec(g) + ' g/cup';
      text = fmtDec(val) + ' g ' + NAMES[key] + ' ≈ ' + fmtDec(res) + ' cup';
    } else if (dir === 'cup-ml') {
      res = val * 240; unit = 'ml';
      sub = fmtDec(val) + ' cup × 240 ml/cup';
      text = fmtDec(val) + ' cup ≈ ' + fmtDec(res) + ' ml';
    } else {
      res = val / 240; unit = 'cup';
      sub = fmtDec(val) + ' ml ÷ 240 ml/cup';
      text = fmtDec(val) + ' ml ≈ ' + fmtDec(res) + ' cup';
    }
    var dirLabel = { 'cup-g': 'Cup → gram', 'g-cup': 'Gram → cup', 'cup-ml': 'Cup → ml', 'ml-cup': 'ml → cup' }[dir];
    return {
      label: dirLabel + ((dir === 'cup-g' || dir === 'g-cup') ? ' · ' + NAMES[key] : ''),
      value: fmtDec(res) + ' ' + unit,
      text: text,
      step: { label: dirLabel + ((dir === 'cup-g' || dir === 'g-cup') ? ' (' + NAMES[key] + ')' : ''), sub: sub, amount: fmtDec(res) + ' ' + unit }
    };
  }

  function spoonConv() {
    var val = parseNum($('dvna-muong').value);
    var kind = $('dvna-loai').value;
    var dir = $('dvna-huong2').value;
    if (isNaN(val) || val < 0) return { err: $('dvna-muong'), msg: 'Ô Số lượng (muỗng) chưa đúng — nhập số từ 0 trở lên, ví dụ 3.' };
    var ml = val * (kind === 'tbsp' ? 15 : 5);
    var kindName = kind === 'tbsp' ? 'muỗng canh' : 'muỗng cà phê';
    var label = fmtDec(val) + ' ' + kindName;
    var res, unit, sub;
    if (dir === 'to-ml') {
      res = ml; unit = 'ml';
      sub = fmtDec(val) + ' ' + kindName + ' × ' + (kind === 'tbsp' ? 15 : 5) + ' ml/muỗng';
    } else if (dir === 'to-tsp') {
      res = ml / 5; unit = 'muỗng cà phê';
      sub = fmtDec(val) + ' ' + kindName + ' × ' + (kind === 'tbsp' ? 15 : 5) + ' ml ÷ 5 ml/muỗng cà phê';
    } else {
      res = ml / 15; unit = 'muỗng canh';
      sub = fmtDec(val) + ' ' + kindName + ' × ' + (kind === 'tbsp' ? 15 : 5) + ' ml ÷ 15 ml/muỗng canh';
    }
    return {
      label: 'Muỗng → ' + (dir === 'to-ml' ? 'ml' : dir === 'to-tsp' ? 'muỗng cà phê' : 'muỗng canh'),
      value: fmtDec(res) + ' ' + unit,
      text: label + ' = ' + fmtDec(res) + ' ' + unit,
      step: { label: label + ' → ' + unit, sub: sub, amount: fmtDec(res) + ' ' + unit }
    };
  }

  function tempConv() {
    var val = parseNum($('dvna-do').value);
    var dir = $('dvna-huong3').value;
    if (isNaN(val)) return { err: $('dvna-do'), msg: 'Ô Nhiệt độ chưa đúng — nhập nhiệt độ hợp lệ, ví dụ 180.' };
    var res, unit, sub;
    if (dir === 'c-f') {
      res = val * 9 / 5 + 32; unit = '°F';
      sub = fmtNum(val, 0) + '°C × 9/5 + 32';
    } else {
      res = (val - 32) * 5 / 9; unit = '°C';
      sub = '(' + fmtNum(val, 0) + ' − 32) × 5/9';
    }
    return {
      label: dir === 'c-f' ? '°C → °F' : '°F → °C',
      value: fmtNum(res, 0) + unit,
      text: fmtNum(val, 0) + (dir === 'c-f' ? '°C = ' : '°F = ') + fmtNum(res, 0) + unit,
      step: { label: dir === 'c-f' ? '°C → °F' : '°F → °C', sub: sub, amount: fmtNum(res, 0) + unit }
    };
  }

  function render(cup, spoon, temp) {
    lastCopyText = cup.text + ' · ' + spoon.text + ' · ' + temp.text;
    M2.renderResult($('dvna-out'), {
      label: cup.label,
      value: cup.value,
      pctLine: cup.text,
      rows: [
        { label: 'Muỗng', value: spoon.text },
        { label: 'Nhiệt độ', value: temp.text }
      ],
      steps: [cup.step, spoon.step, temp.step],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi đơn vị nấu ăn',
      shareTitle: 'Đổi đơn vị nấu ăn',
      image: {
        title: 'ĐỔI ĐƠN VỊ NẤU ĂN',
        file: 'don-vi-nau-an.png',
        heroLabel: cup.label,
        heroValue: cup.value,
        pctLine: cup.text,
        rows: [
          [cup.label, cup.value, true],
          [spoon.label, spoon.value, false],
          [temp.label, temp.value, false]
        ]
      }
    }, stepsState);
    sticky.update(cup.label, cup.value);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    var cup = cupConv();
    if (cup.err) {
      if (showErrors) { markErr(cup.err, cup.msg); focusEl(cup.err); }
      M2.renderEmpty($('dvna-out'), 'Nhập số lượng để xem kết quả đổi đơn vị.');
      return false;
    }
    var spoon = spoonConv();
    if (spoon.err) {
      if (showErrors) { markErr(spoon.err, spoon.msg); focusEl(spoon.err); }
      M2.renderEmpty($('dvna-out'), 'Nhập số lượng để xem kết quả đổi đơn vị.');
      return false;
    }
    var temp = tempConv();
    if (temp.err) {
      if (showErrors) { markErr(temp.err, temp.msg); focusEl(temp.err); }
      M2.renderEmpty($('dvna-out'), 'Nhập nhiệt độ để xem kết quả đổi đơn vị.');
      return false;
    }
    render(cup, spoon, temp);
    return true;
  }

  var liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dvna-nl', 'dvna-so', 'dvna-huong', 'dvna-muong', 'dvna-loai', 'dvna-huong2', 'dvna-do', 'dvna-huong3'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
