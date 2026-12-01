// Nhân chia khẩu phần nấu ăn — nhân/chia công thức theo số người.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Tính; nút "+ Thêm nguyên liệu" giữ lại trong input-card (nút chức
// năng thêm dòng, như nút "Thêm vào bữa" của calo-mon-an); bảng
// nguyên liệu (gốc → mới) đặt dưới bố cục 2 cột như bảng lịch trả
// nợ của lai-vay. Công thức giữ trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'nhan-chia-khau-phan',
  name: 'Nhân chia khẩu phần nấu ăn',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Nhân/chia công thức nấu ăn theo số người: nhập nguyên liệu gốc và số người mới để có lượng nguyên liệu mới theo tỷ lệ.',
  keywords: ['khẩu phần', 'nhân công thức', 'chia công thức', 'số người', 'nguyên liệu', 'nấu ăn'],
  icon: '🍲',
  seoTitle: 'Nhân chia khẩu phần nấu ăn theo số người',
  seoDesc: 'Công thức 4 người mà nấu cho 6 người thì cần bao nhiêu nguyên liệu? Nhập công thức gốc, đổi số người là có lượng mới theo tỷ lệ.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập công thức gốc (số người + từng nguyên liệu), đổi sang số người mới — lượng nguyên liệu tự tính theo tỷ lệ.</p>
      <div class="grid-2">
        <div class="field m2-field">
          <label for="nckp-cu">Số người của công thức gốc</label>
          <input id="nckp-cu" class="m2-num" type="number" min="1" step="1" value="4" inputmode="numeric">
        </div>
        <div class="field m2-field">
          <label for="nckp-moi">Số người muốn nấu</label>
          <input id="nckp-moi" class="m2-num" type="number" min="1" step="1" value="6" inputmode="numeric">
        </div>
      </div>
      <p class="muted">Nguyên liệu (thêm/bớt dòng tùy ý):</p>
      <div id="nckp-rows"></div>
      <button class="btn btn-ghost" id="nckp-add" type="button">+ Thêm nguyên liệu</button>
    </div>
    <div class="m2-result-card" id="nckp-result-card">
      <div id="nckp-out"></div>
    </div>
  </div>
  <div id="nckp-table"></div>
  <p class="note">Gia vị (muối, đường, nước mắm…) nên nêm nếm lại theo khẩu vị sau khi nhân tỷ lệ — không nên nhân đúng 100% với món nêm nếm đậm. Số lượng đếm theo cái/quả làm tròn theo thực tế khi mua.</p>
</div>`;
}

export function init(root) {
  var UH = (typeof window !== 'undefined' && window.UH) || {};
  var M2 = UH.m2 || null;
  var fmtNum = UH.fmtNum || function (n, d) { return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n); };
  var parseNum = UH.parseNum || function (v) { var s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? NaN : n; };
  var $ = function (id) { return root.querySelector('#' + id); };
  var markErr = UH.markFieldError || function (el, msg) { $('nckp-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  var clearErrs = UH.clearFieldErrors || function () {};
  var focusEl = UH.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('nckp-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // Số lượng: tối đa 1 chữ số thập phân, không ép số 0 ở cuối ("4,5"
  // chứ không phải "4,50"; "600" chứ không phải "600,0" như
  // fmtNum(x, 1) của code gốc). Tỷ lệ nhân cũng dùng helper này để
  // hiện "1,5×" thay vì bị fmtNum(x) làm tròn thành "2×".
  var fmtDec1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 }); };
  var rowsEl = $('nckp-rows');
  var UNITS = ['g', 'kg', 'ml', 'lít', 'cái', 'quả', 'muỗng canh', 'muỗng cà phê', 'cup', 'nhúm'];
  function unitOptions(selected) {
    return UNITS.map(function (u) { return '<option value="' + u + '"' + (u === selected ? ' selected' : '') + '>' + u + '</option>'; }).join('');
  }
  function fmtAmount(n) {
    return fmtDec1(n);
  }
  function addRow(name, amount, unit) {
    var div = document.createElement('div');
    div.className = 'grid-3';
    div.setAttribute('data-nckp-row', '');
    div.innerHTML = '<div class="field"><input type="text" data-nckp-ten placeholder="Tên nguyên liệu" value="' + esc(name || '') + '"></div>'
      + '<div class="field"><input type="number" data-nckp-luong min="0" step="0.1" placeholder="Lượng" inputmode="decimal" value="' + (amount == null ? '' : amount) + '"></div>'
      + '<div class="field"><select data-nckp-donvi>' + unitOptions(unit || 'g') + '</select></div>'
      + '<button class="btn btn-ghost" data-nckp-xoa type="button">Xóa</button>';
    div.querySelector('[data-nckp-xoa]').addEventListener('click', function () { div.remove(); tryRender(false); });
    rowsEl.appendChild(div);
  }
  addRow('Gạo', 400, 'g');
  addRow('Thịt', 300, 'g');
  addRow('Rau', 200, 'g');
  addRow('Nước mắm', 3, 'muỗng canh');
  $('nckp-add').addEventListener('click', function () { addRow('', '', 'g'); tryRender(false); });

  var lastCopyText = '';
  var stepsState = { stepsOpen: false };

  var sticky = M2.setupSticky({
    root: root,
    resultEl: $('nckp-result-card'),
    getCopyText: function () { return lastCopyText; },
    copyMsg: 'Đã chép kết quả nhân chia khẩu phần'
  });

  function readItems() {
    var items = [];
    var rowEls = rowsEl.querySelectorAll('[data-nckp-row]');
    for (var i = 0; i < rowEls.length; i++) {
      var name = rowEls[i].querySelector('[data-nckp-ten]').value.trim();
      var amount = parseNum(rowEls[i].querySelector('[data-nckp-luong]').value);
      var unit = rowEls[i].querySelector('[data-nckp-donvi]').value;
      if (!name || isNaN(amount) || amount < 0) continue;
      items.push({ name: name, amount: amount, unit: unit });
    }
    return items;
  }

  function render(oldP, newP, ratio, items) {
    var ratioText = fmtDec1(ratio) + '×';
    var peopleLine = fmtNum(oldP, 0) + ' người → ' + fmtNum(newP, 0) + ' người';
    var steps = items.map(function (it) {
      return {
        label: it.name,
        sub: fmtAmount(it.amount) + ' ' + it.unit + ' × ' + fmtDec1(ratio),
        amount: fmtAmount(it.amount * ratio) + ' ' + it.unit
      };
    });
    lastCopyText = 'Nhân khẩu phần: ' + peopleLine + ' (tỷ lệ ' + ratioText + ') — '
      + items.map(function (it) { return it.name + ': ' + fmtAmount(it.amount) + ' ' + it.unit + ' → ' + fmtAmount(it.amount * ratio) + ' ' + it.unit; }).join(' · ');
    M2.renderResult($('nckp-out'), {
      label: 'Tỷ lệ nhân',
      value: ratioText,
      pctLine: peopleLine,
      rows: [
        { label: 'Số người gốc', value: fmtNum(oldP, 0) + ' người' },
        { label: 'Số người mới', value: fmtNum(newP, 0) + ' người' },
        { label: 'Số nguyên liệu', value: items.length + ' món' }
      ],
      steps: steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả nhân chia khẩu phần',
      shareTitle: 'Nhân chia khẩu phần nấu ăn',
      image: {
        title: 'NHÂN CHIA KHẨU PHẦN',
        file: 'nhan-chia-khau-phan.png',
        heroLabel: 'Tỷ lệ nhân',
        heroValue: ratioText,
        pctLine: peopleLine,
        rows: [
          ['Số người gốc', fmtNum(oldP, 0) + ' người', false],
          ['Số người mới', fmtNum(newP, 0) + ' người', false],
          ['Tỷ lệ nhân', ratioText, true]
        ]
      }
    }, stepsState);
    sticky.update('Tỷ lệ nhân', ratioText);
    var tableRows = '';
    items.forEach(function (it) {
      tableRows += '<tr><td>' + esc(it.name) + '</td><td>' + fmtAmount(it.amount) + ' ' + esc(it.unit) + '</td><td><strong>' + fmtAmount(it.amount * ratio) + ' ' + esc(it.unit) + '</strong></td></tr>';
    });
    $('nckp-table').innerHTML = '<h3 class="m2-schedule-title">Khẩu phần mới</h3>'
      + '<table class="tbl"><thead><tr><th>Nguyên liệu</th><th>Công thức gốc</th><th>Khẩu phần mới</th></tr></thead><tbody>' + tableRows + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    var oldP = parseNum($('nckp-cu').value);
    var newP = parseNum($('nckp-moi').value);
    if (isNaN(oldP) || oldP < 1) {
      if (showErrors) { markErr($('nckp-cu'), 'Ô Số người của công thức gốc chưa đúng — nhập số từ 1 trở lên, ví dụ 4.'); focusEl($('nckp-cu')); }
      M2.renderEmpty($('nckp-out'), 'Nhập số người hợp lệ (≥ 1) để xem khẩu phần mới.');
      $('nckp-table').innerHTML = '';
      return false;
    }
    if (isNaN(newP) || newP < 1) {
      if (showErrors) { markErr($('nckp-moi'), 'Ô Số người muốn nấu chưa đúng — nhập số từ 1 trở lên, ví dụ 6.'); focusEl($('nckp-moi')); }
      M2.renderEmpty($('nckp-out'), 'Nhập số người hợp lệ (≥ 1) để xem khẩu phần mới.');
      $('nckp-table').innerHTML = '';
      return false;
    }
    var items = readItems();
    if (items.length === 0) {
      M2.renderEmpty($('nckp-out'), 'Vui lòng nhập ít nhất 1 nguyên liệu có tên và lượng hợp lệ.');
      $('nckp-table').innerHTML = '';
      return false;
    }
    render(oldP, newP, newP / oldP, items);
    return true;
  }

  var liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['nckp-cu', 'nckp-moi'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });
  rowsEl.addEventListener('input', liveCalc);
  rowsEl.addEventListener('change', liveCalc);

  tryRender(true);
}
