export const meta = {
  id: 'size-giay-quan-ao',
  name: 'Tra size giày & quần áo',
  category: 'Mua sắm',
  categorySlug: 'mua-sam',
  desc: 'Tra size giày VN/EU/US/UK theo chiều dài bàn chân và size áo/quần S/M/L/XL theo số đo cơ thể, theo bảng phổ biến ở Việt Nam.',
  keywords: ['size giày', 'size áo', 'size quần', 'EU', 'US', 'UK', 'bảng size', 'S M L XL'],
  icon: '👟',
  seoTitle: 'Tra size giày & quần áo — Bảng quy đổi size VN, EU, US, UK',
  seoDesc: 'Tra size giày VN/EU/US/UK theo chiều dài bàn chân (cm) và size áo/quần S/M/L/XL theo vòng ngực, eo, mông.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập số đo của bạn để tra size theo bảng phổ biến ở Việt Nam. Mỗi hãng có thể lệch — nên đối chiếu bảng size của hãng trước khi đặt.</p>
      <h3>Size giày</h3>
      <div class="field m2-field">
        <label for="sz-chan">Chiều dài bàn chân (cm) — đo từ gót đến ngón dài nhất</label>
        <input id="sz-chan" class="m2-num" type="number" min="15" max="35" step="0.1" value="25" inputmode="decimal">
      </div>
      <h3>Size áo / quần</h3>
      <div class="grid-3">
        <div class="field m2-field">
          <label for="sz-nguc">Vòng ngực (cm)</label>
          <input id="sz-nguc" class="m2-num" type="number" min="50" max="150" step="0.5" value="95" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="sz-eo">Vòng eo (cm)</label>
          <input id="sz-eo" class="m2-num" type="number" min="40" max="150" step="0.5" value="80" inputmode="decimal">
        </div>
        <div class="field m2-field">
          <label for="sz-mong">Vòng mông (cm)</label>
          <input id="sz-mong" class="m2-num" type="number" min="50" max="160" step="0.5" value="98" inputmode="decimal">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="sz-result-card">
      <div id="sz-out"></div>
    </div>
  </div>
  <div id="sz-extra">
    <h3 class="m2-schedule-title">Bảng tra size giày</h3>
    <div id="sz-shoe-table"></div>
    <p class="muted">Nên đo chân vào buổi chiều (chân nở to nhất trong ngày) và cộng thêm khoảng 0,5 cm cho tất và khoảng cử động.</p>
    <h3 class="m2-schedule-title">Bảng tra size áo / quần</h3>
    <table class="tbl"><thead><tr><th>Size</th><th>Ngực (cm)</th><th>Eo (cm)</th><th>Mông (cm)</th></tr></thead><tbody><tr><td>S</td><td>84–88</td><td>68–72</td><td>88–92</td></tr><tr><td>M</td><td>88–92</td><td>72–76</td><td>92–96</td></tr><tr><td>L</td><td>92–97</td><td>76–82</td><td>96–101</td></tr><tr><td>XL</td><td>97–102</td><td>82–88</td><td>101–106</td></tr><tr><td>XXL</td><td>102–107</td><td>88–94</td><td>106–111</td></tr></tbody></table>
    <p class="note">Bảng tham khảo phổ biến ở Việt Nam. Size giày VN thường trùng size EU. Size áo/quần mỗi hãng lệch nhau 1–2 cm — khi số đo nằm giữa hai size, nên chọn size lớn hơn nếu thích mặc thoải mái.</p>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || function (n, d) { return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n); };
  const parseNum = U.parseNum || function (v) { var s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? NaN : n; };
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('sz-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('sz-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  var SHOES = [
    { cm: 22.5, eu: 35, usM: '3.5', usW: '5', uk: '2.5' },
    { cm: 23, eu: 36, usM: '4', usW: '5.5', uk: '3' },
    { cm: 23.5, eu: 37, usM: '4.5', usW: '6', uk: '3.5' },
    { cm: 24, eu: 38, usM: '5.5', usW: '7', uk: '4.5' },
    { cm: 24.5, eu: 39, usM: '6', usW: '7.5', uk: '5' },
    { cm: 25, eu: 40, usM: '7', usW: '8.5', uk: '6' },
    { cm: 25.5, eu: 41, usM: '7.5', usW: '9', uk: '6.5' },
    { cm: 26, eu: 42, usM: '8.5', usW: '10', uk: '7.5' },
    { cm: 26.5, eu: 43, usM: '9', usW: '10.5', uk: '8' },
    { cm: 27, eu: 44, usM: '10', usW: '11.5', uk: '9' },
    { cm: 27.5, eu: 45, usM: '10.5', usW: '12', uk: '9.5' },
    { cm: 28, eu: 46, usM: '11.5', usW: '13', uk: '10.5' }
  ];
  var CLOTHES = [
    { size: 'S', chest: [84, 88], waist: [68, 72], hip: [88, 92] },
    { size: 'M', chest: [88, 92], waist: [72, 76], hip: [92, 96] },
    { size: 'L', chest: [92, 97], waist: [76, 82], hip: [96, 101] },
    { size: 'XL', chest: [97, 102], waist: [82, 88], hip: [101, 106] },
    { size: 'XXL', chest: [102, 107], waist: [88, 94], hip: [106, 111] }
  ];
  function sizeFor(val, key) {
    for (var i = 0; i < CLOTHES.length; i++) {
      if (val <= CLOTHES[i][key][1]) return i;
    }
    return CLOTHES.length - 1;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('sz-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tra size',
  });

  function renderShoeTable(pick) {
    const rows = SHOES.map(function (s) {
      return '<tr' + (s === pick ? ' class="tab-active"' : '') + '><td>' + fmtNum(s.cm, 1) + ' cm</td><td>' + s.eu + '</td><td>' + s.usM + '</td><td>' + s.usW + '</td><td>' + s.uk + '</td></tr>';
    }).join('');
    $('sz-shoe-table').innerHTML = '<table class="tbl"><thead><tr><th>Chân (cm)</th><th>VN / EU</th><th>US nam</th><th>US nữ</th><th>UK</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const cm = parseNum($('sz-chan').value);
    const chest = parseNum($('sz-nguc').value);
    const waist = parseNum($('sz-eo').value);
    const hip = parseNum($('sz-mong').value);
    const footOk = !isNaN(cm) && cm >= 15 && cm <= 35;
    const clothesOk = !isNaN(chest) && !isNaN(waist) && !isNaN(hip);
    let pick = null;
    if (footOk) {
      for (let i = 0; i < SHOES.length; i++) {
        if (SHOES[i].cm >= cm - 0.05) { pick = SHOES[i]; break; }
      }
      if (!pick) pick = SHOES[SHOES.length - 1];
    }
    renderShoeTable(pick);
    if (!footOk && !clothesOk) {
      if (showErrors) {
        markErr($('sz-chan'), 'Ô Chiều dài bàn chân chưa đúng — nhập từ 15 đến 35 cm, ví dụ 25.');
        focusEl($('sz-chan'));
      }
      M2.renderEmpty($('sz-out'), 'Nhập chiều dài bàn chân hoặc số đo cơ thể để tra size.');
      return false;
    }
    let shirtIdx = -1;
    let pantsIdx = -1;
    let mismatch = false;
    if (clothesOk) {
      const sChest = sizeFor(chest, 'chest');
      const sWaist = sizeFor(waist, 'waist');
      const sHip = sizeFor(hip, 'hip');
      shirtIdx = sChest;
      pantsIdx = Math.max(sWaist, sHip);
      mismatch = sChest !== sWaist || sWaist !== sHip;
    }
    const mismatchNote = 'Ba số đo rơi vào các size khác nhau — nên chọn theo số đo lớn nhất để mặc vừa, hoặc thử trực tiếp nếu mua tại cửa hàng.';
    if (footOk) {
      const pctLine = 'Chân dài ' + fmtNum(cm, 1) + ' cm';
      const shoeRows = [
        { label: 'US nam', value: pick.usM },
        { label: 'US nữ', value: pick.usW },
        { label: 'UK', value: pick.uk },
      ];
      const imageRows = [
        ['Chân dài', fmtNum(cm, 1) + ' cm', false],
        ['US nam', pick.usM, false],
        ['US nữ', pick.usW, false],
        ['UK', pick.uk, false],
      ];
      let note = '';
      let copyText = pctLine + ' · Size giày VN/EU ' + pick.eu
        + ' · US nam ' + pick.usM + ' · US nữ ' + pick.usW + ' · UK ' + pick.uk;
      if (clothesOk) {
        shoeRows.push({ label: 'Size áo gợi ý', value: CLOTHES[shirtIdx].size });
        shoeRows.push({ label: 'Size quần gợi ý', value: CLOTHES[pantsIdx].size });
        imageRows.push(['Size áo gợi ý', CLOTHES[shirtIdx].size, false]);
        imageRows.push(['Size quần gợi ý', CLOTHES[pantsIdx].size, false]);
        copyText += ' · Size áo ' + CLOTHES[shirtIdx].size + ' · Size quần ' + CLOTHES[pantsIdx].size;
        if (mismatch) note = mismatchNote;
      } else {
        note = 'Nhập thêm số đo ngực, eo, mông để tra size áo/quần.';
      }
      imageRows.push(['Size giày VN/EU', String(pick.eu), true]);
      lastCopyText = copyText;
      M2.renderResult($('sz-out'), {
        label: 'Size giày VN / EU',
        value: String(pick.eu),
        pctLine,
        rows: shoeRows,
        steps: null,
        note,
        copyText: lastCopyText,
        copyMsg: 'Đã chép kết quả tra size',
        shareTitle: 'Tra size giày & quần áo',
        image: {
          title: 'TRA SIZE GIÀY & QUẦN ÁO',
          file: 'size-giay-quan-ao.png',
          heroLabel: 'Size giày VN / EU',
          heroValue: String(pick.eu),
          pctLine,
          rows: imageRows,
        },
      }, stepsState);
      sticky.update('Size giày', 'EU ' + pick.eu);
    } else {
      const pctLine = 'Ngực ' + fmtNum(chest, 1) + ' · Eo ' + fmtNum(waist, 1) + ' · Mông ' + fmtNum(hip, 1) + ' cm';
      let note = 'Nhập thêm chiều dài bàn chân để tra size giày.';
      if (mismatch) note = mismatchNote + ' ' + note;
      lastCopyText = pctLine + ' · Size áo gợi ý: ' + CLOTHES[shirtIdx].size + ' · Size quần gợi ý: ' + CLOTHES[pantsIdx].size;
      M2.renderResult($('sz-out'), {
        label: 'Size áo gợi ý',
        value: CLOTHES[shirtIdx].size,
        pctLine,
        rows: [
          { label: 'Size quần gợi ý', value: CLOTHES[pantsIdx].size },
          { label: 'Theo vòng ngực', value: CLOTHES[shirtIdx].size },
        ],
        steps: null,
        note,
        copyText: lastCopyText,
        copyMsg: 'Đã chép kết quả tra size',
        shareTitle: 'Tra size giày & quần áo',
        image: {
          title: 'TRA SIZE GIÀY & QUẦN ÁO',
          file: 'size-giay-quan-ao.png',
          heroLabel: 'Size áo gợi ý',
          heroValue: CLOTHES[shirtIdx].size,
          pctLine,
          rows: [
            ['Ngực / Eo / Mông', fmtNum(chest, 1) + ' / ' + fmtNum(waist, 1) + ' / ' + fmtNum(hip, 1) + ' cm', false],
            ['Size quần gợi ý', CLOTHES[pantsIdx].size, false],
            ['Size áo gợi ý', CLOTHES[shirtIdx].size, true],
          ],
        },
      }, stepsState);
      sticky.update('Size áo', CLOTHES[shirtIdx].size);
    }
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['sz-chan', 'sz-nguc', 'sz-eo', 'sz-mong'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
