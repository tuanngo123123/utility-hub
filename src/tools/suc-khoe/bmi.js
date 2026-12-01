// Tính BMI & cân nặng lý tưởng.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức giữ trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung
// qua UH.m2.
export const meta = {
  id: 'bmi',
  name: 'Tính BMI & cân nặng lý tưởng',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính chỉ số BMI từ cân nặng và chiều cao, phân loại thiếu cân / bình thường / thừa cân / béo phì, và gợi ý khoảng cân nặng lý tưởng.',
  keywords: 'tính bmi, chỉ số bmi, cân nặng lý tưởng, bmi bao nhiêu là bình thường, tính bmi online',
  icon: '⚖️',
  seoTitle: 'Tính BMI & cân nặng lý tưởng — chỉ số khối cơ thể online',
  seoDesc: 'Tính BMI miễn phí: nhập cân nặng, chiều cao để biết chỉ số BMI, phân loại thể trạng và khoảng cân nặng lý tưởng của bạn.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="bmi-w">Cân nặng (kg)</label>
            <input id="bmi-w" class="m2-num" type="text" inputmode="decimal" value="70" placeholder="Ví dụ: 70">
          </div>
          <div class="field m2-field">
            <label for="bmi-h">Chiều cao (cm)</label>
            <input id="bmi-h" class="m2-num" type="text" inputmode="decimal" value="175" placeholder="Ví dụ: 175">
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="bmi-age">Tuổi</label>
            <input id="bmi-age" class="m2-num" type="text" inputmode="decimal" value="30" placeholder="Ví dụ: 30">
          </div>
          <div class="field m2-field">
            <label for="bmi-sex">Giới tính</label>
            <select id="bmi-sex" class="m2-select">
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
            <p class="hint">Giới tính không ảnh hưởng công thức BMI — chỉ để tham khảo.</p>
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="bmi-result-card">
      <div id="bmi-out"></div>
    </div>
  </div>
  <p class="note">BMI = cân nặng (kg) ÷ chiều cao (m)². Phân loại theo WHO: thiếu cân &lt; 18,5; bình thường 18,5–24,9; thừa cân 25–29,9; béo phì ≥ 30. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế. BMI chưa phản ánh tỷ lệ cơ/mỡ — người tập thể hình, vận động viên nên tham khảo thêm chỉ số khác.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('bmi-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('bmi-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const f1 = n => n.toFixed(1).replace('.', ',');
  const fmtV = n => (Math.round(n * 10) / 10).toLocaleString('vi-VN');
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('bmi-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả BMI',
  });

  function render(bmi, cls, advice, minW, maxW, delta, ageNoteText, w, hCm, age) {
    const pctLine = fmtV(w) + ' kg · ' + fmtV(hCm) + ' cm' + (age > 0 ? ' · ' + age + ' tuổi' : '');
    const steps = [
      { label: 'Cân nặng', sub: '', amount: fmtV(w) + ' kg' },
      { label: 'Chiều cao', sub: fmtV(hCm) + ' cm = ' + f1(hCm / 100) + ' m', amount: f1(hCm / 100) + ' m' },
      { label: 'Chỉ số BMI', sub: fmtV(w) + ' ÷ (' + f1(hCm / 100) + ' × ' + f1(hCm / 100) + ')', amount: f1(bmi) },
      { label: 'Cân nặng lý tưởng', sub: '18,5 × h² – 24,9 × h²', amount: f1(minW) + ' – ' + f1(maxW) + ' kg' },
    ];
    lastCopyText = 'BMI ' + f1(bmi) + ' — ' + cls
      + ' · Cân nặng ' + fmtV(w) + ' kg, chiều cao ' + fmtV(hCm) + ' cm'
      + ' · Cân nặng lý tưởng: ' + f1(minW) + ' – ' + f1(maxW) + ' kg'
      + ' · ' + delta;
    M2.renderResult($('bmi-out'), {
      label: 'Chỉ số BMI của bạn',
      value: f1(bmi),
      pctLine,
      rows: [
        { label: 'Phân loại', value: cls },
        { label: 'Cân nặng lý tưởng', value: f1(minW) + ' – ' + f1(maxW) + ' kg' },
        { label: 'Nhận xét', value: delta },
      ],
      steps,
      note: advice + (ageNoteText ? ' ' + ageNoteText : ''),
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả BMI',
      shareTitle: 'Tính BMI & cân nặng lý tưởng',
      image: {
        title: 'BMI & CÂN NẶNG LÝ TƯỞNG',
        file: 'bmi.png',
        heroLabel: 'Chỉ số BMI của bạn',
        heroValue: f1(bmi),
        pctLine,
        rows: [
          ['Cân nặng', fmtV(w) + ' kg', false],
          ['Chiều cao', fmtV(hCm) + ' cm', false],
          ['Phân loại', cls, false],
          ['Cân nặng lý tưởng', f1(minW) + ' – ' + f1(maxW) + ' kg', true],
        ],
      },
    }, stepsState);
    sticky.update('BMI', f1(bmi));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const w = parseNum($('bmi-w').value);
    const hCm = parseNum($('bmi-h').value);
    const age = parseInt($('bmi-age').value, 10);
    if (!(w > 0)) {
      if (showErrors) {
        markErr($('bmi-w'), 'Ô Cân nặng chưa đúng — nhập số lớn hơn 0, ví dụ 70.');
        focusEl($('bmi-w'));
      }
      M2.renderEmpty($('bmi-out'), 'Nhập cân nặng và chiều cao để xem chỉ số BMI.');
      return false;
    }
    if (!(hCm > 0)) {
      if (showErrors) {
        markErr($('bmi-h'), 'Ô Chiều cao chưa đúng — nhập số lớn hơn 0, ví dụ 175.');
        focusEl($('bmi-h'));
      }
      M2.renderEmpty($('bmi-out'), 'Nhập cân nặng và chiều cao để xem chỉ số BMI.');
      return false;
    }
    const h = hCm / 100;
    const bmi = w / (h * h);
    let cls, advice;
    if (bmi < 18.5) { cls = 'Thiếu cân'; advice = 'Bạn đang nhẹ cân so với chiều cao. Hãy ăn đủ chất và theo dõi sức khỏe định kỳ.'; }
    else if (bmi < 25) { cls = 'Bình thường'; advice = 'Cân nặng của bạn đang trong khoảng khỏe mạnh. Hãy duy trì chế độ ăn và vận động hiện tại.'; }
    else if (bmi < 30) { cls = 'Thừa cân'; advice = 'Bạn đang thừa cân nhẹ. Giảm vài kg bằng ăn uống hợp lý và vận động đều sẽ tốt cho sức khỏe.'; }
    else { cls = 'Béo phì'; advice = 'BMI của bạn ở mức béo phì. Nên tham khảo ý kiến bác sĩ hoặc chuyên gia dinh dưỡng để có kế hoạch giảm cân an toàn.'; }
    const minW = 18.5 * h * h;
    const maxW = 24.9 * h * h;
    let delta;
    if (w < minW) delta = 'Bạn cần tăng khoảng ' + f1(minW - w) + ' kg để vào khoảng lý tưởng.';
    else if (w > maxW) delta = 'Bạn cần giảm khoảng ' + f1(w - maxW) + ' kg để vào khoảng lý tưởng.';
    else delta = 'Cân nặng của bạn đang nằm trong khoảng lý tưởng.';
    const ageNoteText = (age > 0 && age < 18)
      ? 'Lưu ý: với trẻ em và thanh thiếu niên dưới 18 tuổi, BMI được đánh giá theo biểu đồ tăng trưởng theo tuổi, không dùng ngưỡng người lớn ở trên.'
      : '';
    render(bmi, cls, advice, minW, maxW, delta, ageNoteText, w, hCm, age);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['bmi-w', 'bmi-h', 'bmi-age', 'bmi-sex'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
