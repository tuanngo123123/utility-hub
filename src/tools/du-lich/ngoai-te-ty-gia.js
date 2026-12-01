// Đổi ngoại tệ (tỷ giá TỰ NHẬP — không fetch, không hardcode).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Quy đổi /
// Đặt lại / Điền ví dụ; ví dụ thành link chữ "Điền vào công cụ ↑". Cả 2
// chiều tính cùng lúc (mỗi chiều 1 dòng); hero = chiều ngoại tệ → VND.
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'ngoai-te-ty-gia',
  name: 'Đổi ngoại tệ (tỷ giá tự nhập)',
  category: 'Du lịch',
  categorySlug: 'du-lich',
  desc: 'Quy đổi ngoại tệ sang VND và ngược lại theo tỷ giá bạn tự nhập — dùng khi đi du lịch, mua hàng nước ngoài.',
  keywords: ['đổi ngoại tệ', 'tỷ giá', 'USD', 'VND', 'đổi tiền', 'du lịch'],
  icon: '💱',
  seoTitle: 'Đổi ngoại tệ sang VND theo tỷ giá tự nhập',
  seoDesc: 'Quy đổi USD, EUR, JPY, KRW… sang VND và ngược lại theo tỷ giá bạn tự nhập. Tỷ giá tham khảo, không phải tỷ giá ngân hàng.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập tỷ giá bạn tra được (Ví dụ: 1 USD = 26.000₫), nhập số tiền để quy đổi 2 chiều.</p>
      <div class="field m2-field">
        <label for="nt-ngoai">Ngoại tệ</label>
        <select id="nt-ngoai" class="m2-select">
          <option value="USD" selected>USD — Đô la Mỹ</option>
          <option value="EUR">EUR — Euro</option>
          <option value="JPY">JPY — Yên Nhật</option>
          <option value="KRW">KRW — Won Hàn Quốc</option>
          <option value="CNY">CNY — Nhân dân tệ</option>
          <option value="THB">THB — Baht Thái</option>
          <option value="SGD">SGD — Đô la Singapore</option>
          <option value="HKD">HKD — Đô la Hồng Kông</option>
          <option value="AUD">AUD — Đô la Úc</option>
          <option value="GBP">GBP — Bảng Anh</option>
        </select>
      </div>
      <div class="field m2-field">
        <label for="nt-tygia">Tỷ giá: 1 đơn vị ngoại tệ = bao nhiêu VND</label>
        <input id="nt-tygia" class="m2-num" type="text" inputmode="decimal" value="26.000" placeholder="Ví dụ: 26.000">
        <p class="hint">Tỷ giá bạn tự tra được, ví dụ 1 USD = 26.000₫.</p>
      </div>
      <div class="field m2-field">
        <label for="nt-tien-ngoai">Số tiền ngoại tệ → VND</label>
        <input id="nt-tien-ngoai" class="m2-num" type="text" inputmode="decimal" value="100" placeholder="Ví dụ: 100">
      </div>
      <div class="field m2-field">
        <label for="nt-tien-vnd">Số tiền VND → ngoại tệ</label>
        <span class="input-unit"><input id="nt-tien-vnd" class="m2-salary" type="text" inputmode="numeric" value="2.600.000" placeholder="Ví dụ: 2.600.000"><span class="unit">₫</span></span>
        <p class="muted">Ví dụ: 100 USD = 2.600.000₫ với tỷ giá 26.000. <button type="button" class="m2-example-link" id="nt-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="nt-result-card">
      <div id="nt-out"></div>
    </div>
  </div>
  <p class="note">Tỷ giá do bạn tự nhập, chỉ mang tính tham khảo — tỷ giá mua/bán thực tế tại ngân hàng và tiệm vàng có thể chênh lệch. Xem tỷ giá trực tiếp ở công cụ Giá vàng SJC &amp; tỷ giá trực tiếp.</p>
</div>`;
}

export function init(root) {
  var UH = (typeof window !== 'undefined' && window.UH) || {};
  var M2 = UH.m2 || null;
  var $ = function (id) { return root.querySelector('#' + id); };
  var markErr = UH.markFieldError || function (el, msg) { $('nt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  var clearErrs = UH.clearFieldErrors || function () {};
  var focusEl = UH.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('nt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  var fmtVND = UH.fmtVND || function (n) { return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + '₫'; };
  var fmtNum = UH.fmtNum || function (n, d) { return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n); };
  var parseNum = UH.parseNum || function (v) { var s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? NaN : n; };

  var lastCopyText = '';
  var stepsState = { stepsOpen: false };

  var sticky = M2.setupSticky({
    root: root,
    resultEl: $('nt-result-card'),
    getCopyText: function () { return lastCopyText; },
    copyMsg: 'Đã chép kết quả đổi ngoại tệ'
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    var cur = $('nt-ngoai').value;
    var rate = parseNum($('nt-tygia').value);
    var foreign = parseNum($('nt-tien-ngoai').value);
    var vnd = parseNum($('nt-tien-vnd').value);
    if (isNaN(rate) || rate <= 0) {
      if (showErrors) {
        markErr($('nt-tygia'), 'Ô Tỷ giá chưa đúng — nhập số lớn hơn 0, ví dụ 26.000.');
        focusEl($('nt-tygia'));
      }
      M2.renderEmpty($('nt-out'), 'Nhập tỷ giá để quy đổi ngoại tệ.');
      return false;
    }
    var foreignOk = !isNaN(foreign) && foreign >= 0;
    var vndOk = !isNaN(vnd) && vnd >= 0;
    if (!foreignOk && !vndOk) {
      M2.renderEmpty($('nt-out'), 'Nhập ít nhất một số tiền để quy đổi.');
      return false;
    }
    var rows = [];
    var steps = [];
    var parts = [];
    var heroLabel = '';
    var heroValue = '';
    if (foreignOk) {
      var toVnd = fmtVND(foreign * rate);
      rows.push({ label: fmtNum(foreign) + ' ' + cur, value: toVnd });
      steps.push({ label: fmtNum(foreign) + ' ' + cur + ' → VND', sub: fmtNum(foreign) + ' × ' + fmtVND(rate), amount: toVnd });
      parts.push(fmtNum(foreign) + ' ' + cur + ' = ' + toVnd);
      heroLabel = 'Ngoại tệ → VND';
      heroValue = toVnd;
    }
    if (vndOk) {
      var toForeign = fmtNum(vnd / rate) + ' ' + cur;
      rows.push({ label: fmtVND(vnd), value: toForeign });
      steps.push({ label: fmtVND(vnd) + ' → ' + cur, sub: fmtVND(vnd) + ' ÷ ' + fmtVND(rate), amount: toForeign });
      parts.push(fmtVND(vnd) + ' = ' + toForeign);
      if (!foreignOk) {
        heroLabel = 'VND → ' + cur;
        heroValue = toForeign;
      }
    }
    var pctLine = 'Tỷ giá áp dụng: 1 ' + cur + ' = ' + fmtVND(rate) + ' (do bạn tự nhập).';
    var copyText = parts.join(' · ') + ' · Tỷ giá: 1 ' + cur + ' = ' + fmtVND(rate) + ' (do bạn tự nhập).';
    lastCopyText = copyText;
    var imageRows = rows.map(function (r) { return [r.label, r.value, false]; });
    imageRows.push([heroLabel, heroValue, true]);
    M2.renderResult($('nt-out'), {
      label: heroLabel,
      value: heroValue,
      pctLine: pctLine,
      rows: rows,
      steps: steps,
      copyText: copyText,
      copyMsg: 'Đã chép kết quả đổi ngoại tệ',
      shareTitle: 'Đổi ngoại tệ (tỷ giá tự nhập)',
      image: {
        title: 'ĐỔI NGOẠI TỆ',
        file: 'ngoai-te-ty-gia.png',
        heroLabel: heroLabel,
        heroValue: heroValue,
        pctLine: pctLine,
        rows: imageRows
      }
    }, stepsState);
    sticky.update(heroLabel, heroValue);
    return true;
  }

  M2.bindMoneyFormat($('nt-tien-vnd'));

  var liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['nt-ngoai', 'nt-tygia', 'nt-tien-ngoai', 'nt-tien-vnd'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });
  $('nt-example').addEventListener('click', function () {
    $('nt-ngoai').value = 'USD';
    $('nt-tygia').value = '26.000';
    $('nt-tien-ngoai').value = '100';
    $('nt-tien-vnd').value = '2.600.000';
    $('nt-tien-ngoai').dispatchEvent(new Event('input', { bubbles: true }));
    $('nt-tien-ngoai').dispatchEvent(new Event('change', { bubbles: true }));
  });

  tryRender(true);
}
