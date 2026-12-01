// Tính gạch lát nền — diện tích sàn + kích thước gạch → số viên, số thùng, chi phí.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính.
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả, 3 nút,
// thanh dính đáy dùng chung qua UH.m2. Câu "Chưa tính keo dán…" giữ dạng
// note trong thẻ kết quả.
export const meta = {
  id: 'gach-lat',
  name: 'Tính gạch lát nền',
  category: 'Nhà & bếp',
  categorySlug: 'nha-bep',
  desc: 'Tính số viên gạch lát nền cần mua theo diện tích sàn và kích thước gạch, đã cộng 5% hao hụt, kèm số thùng và chi phí.',
  keywords: ['gạch lát', 'gạch nền', 'tính gạch', 'lát sàn', 'viên gạch'],
  icon: '🧱',
  seoTitle: 'Tính gạch lát nền — cần bao nhiêu viên, bao nhiêu thùng?',
  seoDesc: 'Tính số viên gạch lát nền cần mua theo diện tích sàn và kích thước viên gạch, đã cộng 5% hao hụt, kèm số thùng và chi phí ước tính.'
};

export function body() {
  return `
  <div class="tool-panel m2-tool" data-uh-no-reset>
    <div class="m2-layout">
      <div class="m2-input-card">
        <div class="m2-input-top">
          <p class="muted">Nhập diện tích sàn và kích thước gạch để biết cần mua bao nhiêu viên, bao nhiêu thùng.</p>
          <div class="m2-row2">
            <div class="field m2-field">
              <label for="gl-dt">Diện tích sàn (m²)</label>
              <input id="gl-dt" class="m2-num" type="text" inputmode="decimal" value="20" placeholder="Ví dụ: 20">
            </div>
            <div class="field m2-field">
              <label for="gl-size">Kích thước viên gạch</label>
              <select id="gl-size" class="m2-select">
                <option value="60x60" selected>60 × 60 cm</option>
                <option value="80x80">80 × 80 cm</option>
                <option value="30x60">30 × 60 cm</option>
                <option value="40x40">40 × 40 cm</option>
                <option value="30x30">30 × 30 cm</option>
                <option value="50x50">50 × 50 cm</option>
                <option value="custom">Kích thước khác…</option>
              </select>
            </div>
          </div>
        </div>
        <div class="m2-input-bottom">
          <div class="m2-row2">
            <div class="field m2-field" id="gl-custom" style="display:none">
              <label for="gl-rong">Chiều rộng viên gạch (cm)</label>
              <input id="gl-rong" class="m2-num" type="text" inputmode="decimal" value="60" placeholder="Ví dụ: 60">
            </div>
            <div class="field m2-field" id="gl-custom2" style="display:none">
              <label for="gl-dai">Chiều dài viên gạch (cm)</label>
              <input id="gl-dai" class="m2-num" type="text" inputmode="decimal" value="60" placeholder="Ví dụ: 60">
            </div>
          </div>
          <div class="m2-row2">
            <div class="field m2-field">
              <label for="gl-thung">Số viên mỗi thùng</label>
              <input id="gl-thung" class="m2-num" type="number" min="1" step="1" value="4" inputmode="numeric">
            </div>
            <div class="field m2-field">
              <label for="gl-gia">Giá mỗi thùng (₫) — sửa theo giá địa phương</label>
              <span class="input-unit"><input id="gl-gia" class="m2-salary" type="text" inputmode="numeric" value="350.000" placeholder="Ví dụ: 350.000"><span class="unit">₫</span></span>
            </div>
          </div>
        </div>
      </div>
      <div class="m2-result-card" id="gl-result-card">
        <div id="gl-out"></div>
      </div>
    </div>
    <p class="note">Đã cộng sẵn 5% hao hụt do cắt gạch và vỡ. Phòng nhiều góc cạnh hoặc lát xéo nên cộng 7–10%. Giá gạch thay đổi theo hãng và địa phương — sửa theo giá nơi bạn mua.</p>
  </div>`;
}

export function init(root) {
  var UH = (typeof window !== 'undefined' && window.UH) || {};
  var M2 = UH.m2 || null;
  var fmtVND = UH.fmtVND || function (n) { return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + '₫'; };
  var fmtNum = UH.fmtNum || function (n, d) { return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n); };
  var parseNum = UH.parseNum || function (v) { var s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? NaN : n; };
  var $ = function (id) { return root.querySelector('#' + id); };
  // Số thập phân: tối đa 2 chữ số, không ép số 0 ở cuối — UH.fmtNum(x)
  // mặc định 0 chữ số thập phân ("0,36 m²" thành "0 m²") trong khi code
  // gốc hiện "0,36 m²", "55,56 viên" (giống quyết định fmtDec đợt 4).
  var fmtDec = function (n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); };
  var markErr = UH.markFieldError || function (el, msg) { $('gl-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  var clearErrs = UH.clearFieldErrors || function () {};
  var focusEl = UH.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('gl-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  var lastCopyText = '';
  var stepsState = { stepsOpen: false };

  var sticky = M2.setupSticky({
    root: root,
    resultEl: $('gl-result-card'),
    getCopyText: function () { return lastCopyText; },
    copyMsg: 'Đã chép kết quả tính gạch',
  });

  function toggleCustom() {
    var isCustom = $('gl-size').value === 'custom';
    $('gl-custom').style.display = isCustom ? 'block' : 'none';
    $('gl-custom2').style.display = isCustom ? 'block' : 'none';
  }

  function render(area, w, h, perBox, price, sizeLabel) {
    var tileArea = (w / 100) * (h / 100);
    // Số viên vừa đủ = diện tích sàn ÷ diện tích 1 viên. Viết thành
    // area × 10000 ÷ (w × h) thay vì area ÷ ((w/100) × (h/100)): hai
    // vế bằng nhau về mặt toán học, nhưng vế sau sai số dấu phẩy động
    // (0,8 × 0,8 = 0,6400000000000001) làm 30 m² gạch 80×80 hiện
    // "46,87 viên" thay vì giá trị đúng "46,88 viên". Số viên cần mua,
    // số thùng và chi phí không đổi (đều qua Math.ceil).
    var exact = area * 10000 / (w * h);
    var tiles = Math.ceil(exact * 1.05);
    var boxes = Math.ceil(tiles / perBox);
    var heroValue = fmtNum(tiles, 0) + ' viên';
    var pctLine = 'Diện tích sàn ' + fmtDec(area) + ' m² · Gạch ' + sizeLabel + ' · ' + fmtNum(perBox, 0) + ' viên/thùng';
    var rows = [
      { label: 'Diện tích 1 viên gạch', value: fmtDec(tileArea) + ' m²' },
      { label: 'Số viên vừa đủ (chưa hao hụt)', value: fmtDec(exact) + ' viên' },
      { label: 'Số thùng cần mua', value: fmtNum(boxes, 0) + ' thùng (' + fmtNum(perBox, 0) + ' viên/thùng)' },
    ];
    var costText = '';
    if (!isNaN(price) && price > 0) {
      rows.push({ label: 'Chi phí gạch ước tính', value: fmtVND(boxes * price), strong: true });
      costText = ' · Chi phí ước tính: ' + fmtVND(boxes * price);
    }
    lastCopyText = 'Tính gạch lát nền: diện tích sàn ' + fmtDec(area) + ' m² · Gạch ' + sizeLabel + ' · 1 viên ' + fmtDec(tileArea) + ' m² · Vừa đủ ' + fmtDec(exact) + ' viên · Cần mua ' + fmtNum(tiles, 0) + ' viên (+5% hao hụt) · ' + fmtNum(boxes, 0) + ' thùng' + costText + '.';
    M2.renderResult($('gl-out'), {
      label: 'Số viên cần mua (+5% hao hụt)',
      value: heroValue,
      pctLine: pctLine,
      rows: rows,
      note: 'Chưa tính keo dán/xi măng, ron gạch và công thợ.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tính gạch',
      shareTitle: 'Tính gạch lát nền',
      image: {
        title: 'GẠCH LÁT NỀN',
        file: 'gach-lat.png',
        heroLabel: 'Số viên cần mua (+5% hao hụt)',
        heroValue: heroValue,
        pctLine: pctLine,
        rows: [
          ['Diện tích 1 viên gạch', fmtDec(tileArea) + ' m²', false],
          ['Số viên vừa đủ', fmtDec(exact) + ' viên', false],
          ['Số thùng cần mua', fmtNum(boxes, 0) + ' thùng', false],
          ['Số viên cần mua', heroValue, true],
        ],
      },
    }, stepsState);
    sticky.update('Số viên cần mua', heroValue);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    var area = parseNum($('gl-dt').value);
    var perBox = parseNum($('gl-thung').value);
    var price = parseNum($('gl-gia').value);
    var w, h, sizeLabel;
    if ($('gl-size').value === 'custom') {
      w = parseNum($('gl-rong').value);
      h = parseNum($('gl-dai').value);
      sizeLabel = fmtNum(w, 0) + ' × ' + fmtNum(h, 0) + ' cm';
    } else {
      var parts = $('gl-size').value.split('x');
      w = parseFloat(parts[0]); h = parseFloat(parts[1]);
      sizeLabel = w + ' × ' + h + ' cm';
    }
    if (isNaN(area) || area <= 0) {
      if (showErrors) {
        markErr($('gl-dt'), 'Ô Diện tích sàn chưa đúng — nhập số m² lớn hơn 0, ví dụ 20.');
        focusEl($('gl-dt'));
      }
      M2.renderEmpty($('gl-out'), 'Nhập diện tích sàn và kích thước gạch để xem số viên cần mua.');
      return false;
    }
    if (isNaN(w) || w <= 0 || isNaN(h) || h <= 0) {
      if (showErrors) {
        var badEl = (isNaN(w) || w <= 0) ? $('gl-rong') : $('gl-dai');
        markErr(badEl, 'Ô kích thước viên gạch chưa đúng — nhập số cm lớn hơn 0, ví dụ 60.');
        focusEl(badEl);
      }
      M2.renderEmpty($('gl-out'), 'Nhập diện tích sàn và kích thước gạch để xem số viên cần mua.');
      return false;
    }
    if (isNaN(perBox) || perBox < 1) {
      if (showErrors) {
        markErr($('gl-thung'), 'Ô Số viên mỗi thùng chưa đúng — nhập số từ 1 trở lên, ví dụ 4.');
        focusEl($('gl-thung'));
      }
      M2.renderEmpty($('gl-out'), 'Nhập diện tích sàn và kích thước gạch để xem số viên cần mua.');
      return false;
    }
    render(area, w, h, perBox, price, sizeLabel);
    return true;
  }

  M2.bindMoneyFormat($('gl-gia'));

  var liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('gl-size').addEventListener('change', function () {
    toggleCustom();
    liveCalc();
  });
  ['gl-dt', 'gl-rong', 'gl-dai', 'gl-thung', 'gl-gia'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  toggleCustom();
  tryRender(true);
}
