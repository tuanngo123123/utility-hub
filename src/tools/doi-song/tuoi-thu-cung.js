// Tính tuổi thú cưng — chó/mèo: tuổi thật → tuổi tương đương người + giai đoạn đời.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; giá trị mặc định của các ô nhập chính là ví dụ tính sẵn.
// Công thức giữ trong init() (humanAge + ngưỡng giai đoạn đời); thẻ kết
// quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'tuoi-thu-cung',
  name: 'Tính tuổi thú cưng',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Chó mèo bao nhiêu tuổi theo tuổi người? Năm đầu = 15 tuổi người, năm hai thêm 9, mỗi năm sau chó +5, mèo +4.',
  keywords: 'tuổi chó, tuổi mèo, chó bao nhiêu tuổi người, tuổi thú cưng',
  icon: '🐶',
  seoTitle: 'Tính tuổi thú cưng — Chó mèo bao nhiêu tuổi người',
  seoDesc: 'Đổi tuổi chó, tuổi mèo sang tuổi tương đương người và xem giai đoạn đời: con non, trưởng thành hay tuổi già.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <p class="muted">Chó mèo già nhanh hơn người nhiều — năm đầu đời đã bằng 15 tuổi người.</p>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="ttc-species">Loài</label>
          <select id="ttc-species" class="m2-select"><option value="dog">Chó</option><option value="cat">Mèo</option></select>
        </div>
        <div class="field m2-field">
          <label for="ttc-years">Tuổi (năm)</label>
          <input id="ttc-years" class="m2-num" type="number" min="0" max="30" step="1" value="2">
        </div>
      </div>
      <div class="field m2-field">
        <label for="ttc-months">Thêm (tháng)</label>
        <input id="ttc-months" class="m2-num" type="number" min="0" max="11" step="1" value="0">
        <p class="hint">Ví dụ: chó 2 năm 0 tháng ≈ 24 tuổi người.</p>
      </div>
    </div>
    <div class="m2-result-card" id="ttc-result-card">
      <div id="ttc-out"></div>
    </div>
  </div>
  <p class="note">Cách tính: năm đầu = 15 tuổi người, năm hai thêm 9, mỗi năm sau chó cộng 5, mèo cộng 4. Đây là quy đổi ước tính phổ biến, không phải chẩn đoán thú y.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ttc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ttc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function humanAge(species, age) {
    // age: số năm thực (có thể lẻ). Năm 1 = 15, năm 2 = +9, sau đó chó +5/năm, mèo +4/năm.
    const perYear = species === 'dog' ? 5 : 4;
    if (age <= 0) return 0;
    if (age <= 1) return 15 * age;
    if (age <= 2) return 15 + 9 * (age - 1);
    return 24 + perYear * (age - 2);
  }

  // Tuổi người tối đa 1 chữ số thập phân, không ép số 0 cuối: 7,5 / 24 / 38.
  function fmtHuman(n) {
    return (Math.round(n * 10) / 10).toLocaleString('vi-VN');
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ttc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tuổi thú cưng',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const species = $('ttc-species').value;
    const years = +$('ttc-years').value || 0;
    const months = +$('ttc-months').value || 0;
    const age = years + months / 12;
    if (age <= 0) {
      if (showErrors) {
        markErr($('ttc-years'), 'Vui lòng nhập tuổi lớn hơn 0.');
        focusEl($('ttc-years'));
      }
      M2.renderEmpty($('ttc-out'), 'Nhập tuổi thú cưng lớn hơn 0 để xem tuổi tương đương người.');
      return false;
    }
    const human = humanAge(species, age);
    const humanStr = fmtHuman(human);
    const name = species === 'dog' ? 'chó' : 'mèo';
    const nameCap = species === 'dog' ? 'Chó' : 'Mèo';
    let stage, note;
    if (age < 1) { stage = 'Con non'; note = 'Đang lớn rất nhanh, cần tiêm phòng và dinh dưỡng đầy đủ.'; }
    else if (species === 'dog' && age <= 7) { stage = 'Trưởng thành'; note = 'Đang ở độ tuổi khỏe mạnh nhất, vận động đều mỗi ngày.'; }
    else if (species === 'cat' && age <= 10) { stage = 'Trưởng thành'; note = 'Đang ở độ tuổi khỏe mạnh nhất, vận động đều mỗi ngày.'; }
    else { stage = 'Tuổi già'; note = 'Cần khám sức khỏe định kỳ, chú ý xương khớp và răng miệng.'; }
    const ageLabel = nameCap + ' ' + years + ' năm ' + months + ' tháng tuổi';
    const heroValue = '≈ ' + humanStr + ' tuổi người';
    const perYear = species === 'dog' ? 5 : 4;
    const steps = [];
    if (age <= 1) {
      steps.push({ label: 'Năm đầu đời (chưa đủ 1 năm)', sub: '15 × ' + fmtHuman(age) + ' năm', amount: humanStr });
    } else {
      steps.push({ label: 'Năm đầu đời', sub: '', amount: '15' });
      if (age <= 2) {
        steps.push({ label: 'Năm thứ hai', sub: '9 × ' + fmtHuman(age - 1) + ' năm', amount: fmtHuman(9 * (age - 1)) });
      } else {
        steps.push({ label: 'Năm thứ hai', sub: '', amount: '+9' });
        steps.push({ label: 'Các năm sau', sub: '+' + perYear + '/năm × ' + fmtHuman(age - 2) + ' năm', amount: '+' + fmtHuman(perYear * (age - 2)) });
      }
    }
    lastCopyText = ageLabel + ' ≈ ' + humanStr + ' tuổi người · Giai đoạn đời: ' + stage + ' · ' + note;
    M2.renderResult($('ttc-out'), {
      label: 'Tuổi tương đương người',
      value: heroValue,
      pctLine: ageLabel,
      rows: [
        { label: 'Giai đoạn đời', value: stage },
        { label: 'Lưu ý', value: note },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tuổi thú cưng',
      shareTitle: 'Tính tuổi thú cưng',
      image: {
        title: 'TUỔI THÚ CƯNG',
        file: 'tuoi-thu-cung.png',
        heroLabel: 'Tuổi tương đương người',
        heroValue,
        pctLine: ageLabel,
        rows: [
          ['Tuổi tương đương người', heroValue, true],
          ['Giai đoạn đời', stage, false],
        ],
      },
    }, stepsState);
    sticky.update('Tuổi người', heroValue);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ttc-species', 'ttc-years', 'ttc-months'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
