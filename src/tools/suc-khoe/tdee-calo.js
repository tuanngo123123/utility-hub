// Tính TDEE & calo mỗi ngày (BMR theo Mifflin-St Jeor).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức giữ trong init() (không có trong
// M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung
// qua UH.m2.
export const meta = {
  id: 'tdee-calo',
  name: 'Tính TDEE & calo mỗi ngày',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính BMR theo công thức Mifflin-St Jeor và TDEE theo mức vận động, kèm gợi ý lượng calo để giảm cân, giữ cân hoặc tăng cân.',
  keywords: 'tính tdee, tính bmr, calo mỗi ngày, mifflin st jeor, calo giảm cân, tdee là gì',
  icon: '🔥',
  seoTitle: 'Tính TDEE & calo mỗi ngày — BMR theo Mifflin-St Jeor',
  seoDesc: 'Tính BMR và TDEE miễn phí: nhập cân nặng, chiều cao, tuổi, giới tính và mức vận động để biết bạn cần bao nhiêu calo mỗi ngày.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tdee-w">Cân nặng (kg)</label>
            <input id="tdee-w" class="m2-num" type="text" inputmode="decimal" value="70" placeholder="Ví dụ: 70">
          </div>
          <div class="field m2-field">
            <label for="tdee-h">Chiều cao (cm)</label>
            <input id="tdee-h" class="m2-num" type="text" inputmode="decimal" value="175" placeholder="Ví dụ: 175">
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="tdee-age">Tuổi</label>
            <input id="tdee-age" class="m2-num" type="text" inputmode="decimal" value="30" placeholder="Ví dụ: 30">
          </div>
          <div class="field m2-field">
            <label for="tdee-sex">Giới tính</label>
            <select id="tdee-sex" class="m2-select">
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
          </div>
        </div>
        <div class="field m2-field">
          <label for="tdee-act">Mức vận động</label>
          <select id="tdee-act" class="m2-select">
            <option value="1.2">Ít vận động — ngồi nhiều, ít tập (×1,2)</option>
            <option value="1.375">Vận động nhẹ — tập nhẹ 1–3 ngày/tuần (×1,375)</option>
            <option value="1.55" selected>Vận động vừa — tập vừa 3–5 ngày/tuần (×1,55)</option>
            <option value="1.725">Vận động nhiều — tập nặng 6–7 ngày/tuần (×1,725)</option>
            <option value="1.9">Vận động rất nhiều — tập 2 buổi/ngày, lao động nặng (×1,9)</option>
          </select>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tdee-result-card">
      <div id="tdee-out"></div>
    </div>
  </div>
  <p class="note">BMR theo Mifflin-St Jeor — nam: 10×cân nặng + 6,25×chiều cao − 5×tuổi + 5; nữ: 10×cân nặng + 6,25×chiều cao − 5×tuổi − 161. TDEE = BMR × hệ số vận động. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — nhu cầu calo thực tế còn tùy cơ địa và cường độ tập luyện.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tdee-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tdee-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const fmtV = n => (Math.round(n * 10) / 10).toLocaleString('vi-VN');
  const actText = act => String(act).replace('.', ',');
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tdee-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả TDEE',
  });

  function render(bmr, tdee, cut, bulk, act, sex, w, h, age) {
    const sexLabel = sex === 'nam' ? 'Nam' : 'Nữ';
    const pctLine = fmtV(w) + ' kg · ' + fmtV(h) + ' cm · ' + age + ' tuổi · ' + sexLabel + ' · × ' + actText(act);
    const sexStep = sex === 'nam'
      ? { label: 'Điều chỉnh theo giới tính (nam)', sub: '', amount: '+ 5' }
      : { label: 'Điều chỉnh theo giới tính (nữ)', sub: '', amount: '− 161' };
    const steps = [
      { label: '10 × cân nặng', sub: '10 × ' + fmtV(w) + ' kg', amount: fmtNum(10 * w) },
      { label: '6,25 × chiều cao', sub: '6,25 × ' + fmtV(h) + ' cm', amount: fmtNum(6.25 * h) },
      { label: '5 × tuổi', sub: '5 × ' + age, amount: fmtNum(5 * age) },
      sexStep,
      { label: 'BMR (calo trao đổi chất cơ bản)', sub: '', amount: fmtNum(bmr) + ' kcal' },
      { label: 'TDEE', sub: 'BMR × ' + actText(act), amount: fmtNum(tdee) + ' kcal' },
      { label: 'Để giảm cân', sub: 'TDEE − 500 kcal', amount: fmtNum(cut) + ' kcal' },
      { label: 'Để tăng cân', sub: 'TDEE + 500 kcal', amount: fmtNum(bulk) + ' kcal' },
    ];
    lastCopyText = 'TDEE ' + fmtNum(tdee) + ' kcal/ngày'
      + ' · BMR ' + fmtNum(bmr) + ' kcal/ngày'
      + ' · Giảm cân: ' + fmtNum(cut) + ' kcal · Giữ cân: ' + fmtNum(tdee) + ' kcal · Tăng cân: ' + fmtNum(bulk) + ' kcal';
    M2.renderResult($('tdee-out'), {
      label: 'TDEE — calo bạn đốt mỗi ngày',
      value: fmtNum(tdee) + ' kcal',
      pctLine,
      rows: [
        { label: 'BMR (calo trao đổi chất cơ bản)', value: fmtNum(bmr) + ' kcal/ngày' },
        { label: 'Hệ số vận động', value: '× ' + actText(act) },
        { label: 'Để giảm cân (giảm ~0,5 kg/tuần)', value: fmtNum(cut) + ' kcal/ngày' },
        { label: 'Để giữ cân', value: fmtNum(tdee) + ' kcal/ngày' },
        { label: 'Để tăng cân', value: fmtNum(bulk) + ' kcal/ngày' },
      ],
      steps,
      note: 'Giảm khoảng 500 kcal/ngày so với TDEE thường giúp giảm ~0,5 kg/tuần; tăng 500 kcal/ngày giúp tăng cân từ từ. Không nên ăn dưới 1.200 kcal/ngày (nữ) hoặc 1.500 kcal/ngày (nam) nếu không có chỉ định của bác sĩ.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả TDEE',
      shareTitle: 'Tính TDEE & calo mỗi ngày',
      image: {
        title: 'TDEE & CALO MỖI NGÀY',
        file: 'tdee-calo.png',
        heroLabel: 'TDEE — calo bạn đốt mỗi ngày',
        heroValue: fmtNum(tdee) + ' kcal',
        pctLine,
        rows: [
          ['BMR', fmtNum(bmr) + ' kcal', false],
          ['Hệ số vận động', '× ' + actText(act), false],
          ['Để giảm cân', fmtNum(cut) + ' kcal', false],
          ['Để giữ cân', fmtNum(tdee) + ' kcal', false],
          ['Để tăng cân', fmtNum(bulk) + ' kcal', true],
        ],
      },
    }, stepsState);
    sticky.update('TDEE', fmtNum(tdee) + ' kcal');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const w = parseNum($('tdee-w').value);
    const h = parseNum($('tdee-h').value);
    const age = parseNum($('tdee-age').value);
    const sex = $('tdee-sex').value;
    const act = parseFloat($('tdee-act').value);
    if (!(w > 0)) {
      if (showErrors) {
        markErr($('tdee-w'), 'Ô Cân nặng chưa đúng — nhập số lớn hơn 0, ví dụ 70.');
        focusEl($('tdee-w'));
      }
      M2.renderEmpty($('tdee-out'), 'Nhập cân nặng, chiều cao và tuổi để xem lượng calo mỗi ngày.');
      return false;
    }
    if (!(h > 0)) {
      if (showErrors) {
        markErr($('tdee-h'), 'Ô Chiều cao chưa đúng — nhập số lớn hơn 0, ví dụ 175.');
        focusEl($('tdee-h'));
      }
      M2.renderEmpty($('tdee-out'), 'Nhập cân nặng, chiều cao và tuổi để xem lượng calo mỗi ngày.');
      return false;
    }
    if (!(age > 0)) {
      if (showErrors) {
        markErr($('tdee-age'), 'Ô Tuổi chưa đúng — nhập số lớn hơn 0, ví dụ 30.');
        focusEl($('tdee-age'));
      }
      M2.renderEmpty($('tdee-out'), 'Nhập cân nặng, chiều cao và tuổi để xem lượng calo mỗi ngày.');
      return false;
    }
    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'nam' ? 5 : -161);
    const tdee = bmr * act;
    const cut = Math.max(0, Math.round(tdee - 500));
    const bulk = Math.round(tdee + 500);
    render(bmr, tdee, cut, bulk, act, sex, w, h, age);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tdee-w', 'tdee-h', 'tdee-age', 'tdee-sex', 'tdee-act'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
