// Tính % mỡ cơ thể theo công thức Hải quân Mỹ (US Navy).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; số mặc định chính là ví dụ tính sẵn. Công thức
// giữ nguyên trong init() (không có trong M2_CALC, không thêm vào
// money-formulas.js); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'phan-tram-mo',
  name: 'Tính % mỡ cơ thể (US Navy)',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Ước tính tỷ lệ mỡ cơ thể theo công thức Hải quân Mỹ từ chiều cao, vòng cổ, vòng eo (và vòng hông với nữ), kèm phân loại thể trạng.',
  keywords: 'tính phần trăm mỡ cơ thể, body fat percentage, công thức us navy, đo mỡ cơ thể, tỷ lệ mỡ bao nhiêu là tốt',
  icon: '📏',
  seoTitle: 'Tính % mỡ cơ thể theo công thức Hải quân Mỹ (US Navy)',
  seoDesc: 'Ước tính % mỡ cơ thể miễn phí bằng công thức US Navy: chỉ cần chiều cao, vòng cổ, vòng eo (và vòng hông với nữ).',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="mo-sex">Giới tính</label>
        <select id="mo-sex" class="m2-select">
          <option value="nam">Nam</option>
          <option value="nu">Nữ</option>
        </select>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="mo-h">Chiều cao (cm)</label>
          <input id="mo-h" class="m2-num" type="text" inputmode="decimal" value="175" placeholder="Ví dụ: 175">
        </div>
        <div class="field m2-field">
          <label for="mo-neck">Vòng cổ (cm)</label>
          <input id="mo-neck" class="m2-num" type="text" inputmode="decimal" value="38" placeholder="Ví dụ: 38">
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="mo-waist">Vòng eo (cm)</label>
          <input id="mo-waist" class="m2-num" type="text" inputmode="decimal" value="85" placeholder="Ví dụ: 85">
        </div>
        <div class="field m2-field" id="mo-hip-wrap" hidden>
          <label for="mo-hip">Vòng hông (cm)</label>
          <input id="mo-hip" class="m2-num" type="text" inputmode="decimal" value="95" placeholder="Ví dụ: 95">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="mo-result-card">
      <div id="mo-out"></div>
    </div>
  </div>
  <p class="note">Cách đo: vòng cổ đo ở chỗ nhỏ nhất dưới yết hầu; vòng eo đo ngang rốn, thở ra tự nhiên; vòng hông đo ở chỗ rộng nhất. Công thức US Navy: nam 495 ÷ (1,0324 − 0,19077×log₁₀(eo−cổ) + 0,15456×log₁₀(chiều cao)) − 450; nữ 495 ÷ (1,29579 − 0,35004×log₁₀(eo+hông−cổ) + 0,22100×log₁₀(chiều cao)) − 450 (công thức nữ dùng hệ số riêng của Hải quân Mỹ). Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế hay đo lường y khoa (DEXA, InBody).</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const $ = id => root.querySelector('#' + id);
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const f1 = n => n.toFixed(1).replace('.', ',');
  const f4 = n => n.toFixed(4).replace('.', ',');
  const markErr = U.markFieldError || function (el, msg) { $('mo-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('mo-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('mo-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả % mỡ cơ thể',
  });

  function toggleHip() {
    $('mo-hip-wrap').hidden = $('mo-sex').value !== 'nu';
  }

  function classify(sex, bf) {
    if (sex === 'nam') {
      if (bf < 6) return 'Mỡ thiết yếu — rất thấp, có thể ảnh hưởng sức khỏe nếu duy trì lâu.';
      if (bf <= 13) return 'Vận động viên — tỷ lệ mỡ rất thấp, thường gặp ở người tập luyện cường độ cao.';
      if (bf <= 17) return 'Khỏe mạnh (fitness) — tỷ lệ mỡ tốt, cơ thể săn chắc.';
      if (bf <= 24) return 'Trung bình — trong khoảng bình thường của đa số người trưởng thành.';
      return 'Cao — nên giảm mỡ bằng ăn uống và vận động để tốt cho sức khỏe.';
    }
    if (bf < 14) return 'Mỡ thiết yếu — rất thấp, có thể ảnh hưởng sức khỏe nếu duy trì lâu.';
    if (bf <= 20) return 'Vận động viên — tỷ lệ mỡ rất thấp, thường gặp ở người tập luyện cường độ cao.';
    if (bf <= 24) return 'Khỏe mạnh (fitness) — tỷ lệ mỡ tốt, cơ thể săn chắc.';
    if (bf <= 31) return 'Trung bình — trong khoảng bình thường của đa số người trưởng thành.';
    return 'Cao — nên giảm mỡ bằng ăn uống và vận động để tốt cho sức khỏe.';
  }

  function render(sex, h, neck, waist, hip, bf) {
    const full = classify(sex, bf);
    const shortCat = full.split(' — ')[0];
    const sexLabel = sex === 'nam' ? 'Nam' : 'Nữ';
    const tableRef = sex === 'nam'
      ? 'Bảng tham khảo (nam): thiết yếu < 6% · vận động viên 6–13% · khỏe mạnh 14–17% · trung bình 18–24% · cao > 24%.'
      : 'Bảng tham khảo (nữ): thiết yếu < 14% · vận động viên 14–20% · khỏe mạnh 21–24% · trung bình 25–31% · cao > 31%.';
    let steps;
    let denom;
    if (sex === 'nam') {
      denom = 1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h);
      steps = [
        { label: 'Vòng eo − vòng cổ', sub: fmtNum(waist) + ' − ' + fmtNum(neck) + ' cm', amount: fmtNum(waist - neck) + ' cm' },
        { label: 'Mẫu số', sub: '1,0324 − 0,19077×log₁₀(' + fmtNum(waist - neck) + ') + 0,15456×log₁₀(' + fmtNum(h) + ')', amount: f4(denom) },
        { label: 'Tỷ lệ mỡ cơ thể', sub: '495 ÷ ' + f4(denom) + ' − 450', amount: f1(bf) + '%' },
      ];
    } else {
      denom = 1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(h);
      steps = [
        { label: 'Vòng eo + vòng hông − vòng cổ', sub: fmtNum(waist) + ' + ' + fmtNum(hip) + ' − ' + fmtNum(neck) + ' cm', amount: fmtNum(waist + hip - neck) + ' cm' },
        { label: 'Mẫu số', sub: '1,29579 − 0,35004×log₁₀(' + fmtNum(waist + hip - neck) + ') + 0,22100×log₁₀(' + fmtNum(h) + ')', amount: f4(denom) },
        { label: 'Tỷ lệ mỡ cơ thể', sub: '495 ÷ ' + f4(denom) + ' − 450', amount: f1(bf) + '%' },
      ];
    }
    const rows = [
      { label: 'Phân loại', value: full },
      { label: 'Chiều cao', value: fmtNum(h) + ' cm' },
      { label: 'Vòng cổ', value: fmtNum(neck) + ' cm' },
      { label: 'Vòng eo', value: fmtNum(waist) + ' cm' },
    ];
    if (sex === 'nu') rows.push({ label: 'Vòng hông', value: fmtNum(hip) + ' cm' });
    lastCopyText = sexLabel + ' · Cao ' + fmtNum(h) + ' cm · Cổ ' + fmtNum(neck) + ' cm · Eo ' + fmtNum(waist) + ' cm'
      + (sex === 'nu' ? ' · Hông ' + fmtNum(hip) + ' cm' : '')
      + ' · Tỷ lệ mỡ cơ thể: ' + f1(bf) + '% — ' + shortCat;
    const imageRows = [
      ['Chiều cao', fmtNum(h) + ' cm', false],
      ['Vòng cổ', fmtNum(neck) + ' cm', false],
      ['Vòng eo', fmtNum(waist) + ' cm', false],
    ];
    if (sex === 'nu') imageRows.push(['Vòng hông', fmtNum(hip) + ' cm', false]);
    imageRows.push(['Tỷ lệ mỡ', f1(bf) + '%', true]);
    M2.renderResult($('mo-out'), {
      label: 'Tỷ lệ mỡ cơ thể ước tính',
      value: f1(bf) + '%',
      pctLine: sexLabel + ' · ' + shortCat,
      rows,
      steps,
      note: tableRef,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả % mỡ cơ thể',
      shareTitle: 'Tính % mỡ cơ thể theo công thức Hải quân Mỹ (US Navy)',
      image: {
        title: 'TỶ LỆ MỠ CƠ THỂ (US NAVY)',
        file: 'phan-tram-mo.png',
        heroLabel: 'Tỷ lệ mỡ cơ thể',
        heroValue: f1(bf) + '%',
        pctLine: sexLabel + ' · ' + shortCat,
        rows: imageRows,
      },
    }, stepsState);
    sticky.update('Mỡ cơ thể', f1(bf) + '%');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const sex = $('mo-sex').value;
    const h = parseNum($('mo-h').value);
    const neck = parseNum($('mo-neck').value);
    const waist = parseNum($('mo-waist').value);
    const hip = parseNum($('mo-hip').value);
    if (!(h > 0)) {
      if (showErrors) {
        markErr($('mo-h'), 'Ô Chiều cao chưa đúng — nhập số lớn hơn 0, ví dụ 175.');
        focusEl($('mo-h'));
      }
      M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
      return false;
    }
    if (!(neck > 0)) {
      if (showErrors) {
        markErr($('mo-neck'), 'Ô Vòng cổ chưa đúng — nhập số lớn hơn 0, ví dụ 38.');
        focusEl($('mo-neck'));
      }
      M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
      return false;
    }
    if (!(waist > 0)) {
      if (showErrors) {
        markErr($('mo-waist'), 'Ô Vòng eo chưa đúng — nhập số lớn hơn 0, ví dụ 85.');
        focusEl($('mo-waist'));
      }
      M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
      return false;
    }
    let bf;
    if (sex === 'nam') {
      if (!(waist > neck)) {
        if (showErrors) {
          markErr($('mo-waist'), 'Ô Vòng eo chưa đúng — vòng eo phải lớn hơn vòng cổ, kiểm tra lại số đo.');
          focusEl($('mo-waist'));
        }
        M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
        return false;
      }
      bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
    } else {
      if (!(hip > 0)) {
        if (showErrors) {
          markErr($('mo-hip'), 'Ô Vòng hông chưa đúng — nhập số lớn hơn 0, ví dụ 95.');
          focusEl($('mo-hip'));
        }
        M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
        return false;
      }
      if (!(waist + hip > neck)) {
        if (showErrors) {
          markErr($('mo-waist'), 'Ô Vòng eo chưa đúng — vòng eo + vòng hông phải lớn hơn vòng cổ, kiểm tra lại số đo.');
          focusEl($('mo-waist'));
        }
        M2.renderEmpty($('mo-out'), 'Nhập chiều cao, vòng cổ và vòng eo để xem % mỡ cơ thể.');
        return false;
      }
      bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(h)) - 450;
    }
    render(sex, h, neck, waist, hip, bf);
    return true;
  }

  $('mo-sex').addEventListener('change', toggleHip);

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['mo-sex', 'mo-h', 'mo-neck', 'mo-waist', 'mo-hip'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  toggleHip();
  tryRender(true);
}
