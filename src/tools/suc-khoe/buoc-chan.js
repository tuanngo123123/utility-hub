// Đổi số bước chân sang km (sải chân ≈ 0,415 × chiều cao).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đổi sang km / Đặt lại / Điền ví dụ; giá trị mặc định của các ô nhập
// chính là ví dụ tính sẵn. Công thức giữ trong init(); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'buoc-chan',
  name: 'Đổi bước chân sang km',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Quy đổi số bước chân thành quãng đường km theo sải chân ước tính từ chiều cao, kèm calo tiêu hao ước tính.',
  keywords: 'đổi bước chân sang km, 10000 bước bằng bao nhiêu km, tính km từ số bước, calo đi bộ',
  icon: '👟',
  seoTitle: 'Đổi bước chân sang km — 10.000 bước bằng bao nhiêu km?',
  seoDesc: 'Quy đổi số bước chân thành km theo chiều cao của bạn, kèm ước tính calo tiêu hao khi đi bộ.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <p class="muted">Nhập số bước và chiều cao để biết bạn đã đi được bao nhiêu km và đốt khoảng bao nhiêu calo.</p>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="bc-steps">Số bước chân</label>
          <input id="bc-steps" class="m2-num" type="text" inputmode="decimal" value="10000" placeholder="Ví dụ: 10000">
        </div>
        <div class="field m2-field">
          <label for="bc-h">Chiều cao (cm)</label>
          <input id="bc-h" class="m2-num" type="text" inputmode="decimal" value="170" placeholder="Ví dụ: 170">
        </div>
      </div>
      <div class="field m2-field">
        <label for="bc-w">Cân nặng (kg) — để ước tính calo</label>
        <input id="bc-w" class="m2-num" type="text" inputmode="decimal" value="70" placeholder="Ví dụ: 70">
      </div>
    </div>
    <div class="m2-result-card" id="bc-result-card">
      <div id="bc-out"></div>
    </div>
  </div>
  <p class="note">Sải chân ước tính ≈ 0,415 × chiều cao. Calo tiêu hao ≈ 0,04 kcal mỗi bước (với người 70 kg), điều chỉnh theo cân nặng — con số này chỉ là ước tính, calo thực tế còn tùy tốc độ đi và địa hình. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('bc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('bc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const f2 = n => n.toFixed(2).replace('.', ',');
  const fmtShort = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN');

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('bc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi bước chân',
  });

  function render(steps, h, w) {
    const strideM = 0.415 * h / 100;
    const km = steps * strideM / 1000;
    const kcal = steps * 0.04 * (w / 70);
    const stepsPerKm = 1000 / strideM;
    const minutes = Math.round(km / 5 * 60);
    const strideCm = f2(strideM * 100);
    const kmStr = f2(km);
    lastCopyText = fmtNum(steps) + ' bước chân ≈ ' + kmStr + ' km · Sải chân ' + strideCm
      + ' cm/bước · Calo tiêu hao ≈ ' + fmtNum(kcal) + ' kcal · Số bước để đi 1 km ≈ '
      + fmtNum(stepsPerKm) + ' bước · Thời gian đi bộ ≈ ' + minutes + ' phút';
    M2.renderResult($('bc-out'), {
      label: 'Quãng đường đi được',
      value: kmStr + ' km',
      pctLine: fmtNum(steps) + ' bước · Sải chân ' + strideCm + ' cm/bước',
      rows: [
        { label: 'Sải chân ước tính', value: strideCm + ' cm/bước' },
        { label: 'Số bước để đi 1 km', value: '≈ ' + fmtNum(stepsPerKm) + ' bước' },
        { label: 'Calo tiêu hao (ước tính)', value: '≈ ' + fmtNum(kcal) + ' kcal' },
        { label: 'Thời gian đi bộ (tốc độ ~5 km/h)', value: '≈ ' + minutes + ' phút' },
      ],
      steps: [
        { label: 'Sải chân', sub: '0,415 × ' + fmtShort(h) + ' cm ÷ 100', amount: strideCm + ' cm/bước' },
        { label: 'Quãng đường', sub: fmtNum(steps) + ' bước × ' + strideCm + ' cm ÷ 100.000', amount: kmStr + ' km' },
        { label: 'Calo tiêu hao', sub: fmtNum(steps) + ' bước × 0,04 × (' + fmtShort(w) + ' ÷ 70)', amount: '≈ ' + fmtNum(kcal) + ' kcal' },
        { label: 'Số bước để đi 1 km', sub: '100.000 ÷ ' + strideCm + ' cm', amount: '≈ ' + fmtNum(stepsPerKm) + ' bước' },
        { label: 'Thời gian đi bộ', sub: kmStr + ' km ÷ 5 km/h × 60', amount: '≈ ' + minutes + ' phút' },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi bước chân',
      shareTitle: 'Đổi bước chân sang km',
      image: {
        title: 'ĐỔI BƯỚC CHÂN SANG KM',
        file: 'buoc-chan.png',
        heroLabel: 'Quãng đường đi được',
        heroValue: kmStr + ' km',
        pctLine: fmtNum(steps) + ' bước · Sải chân ' + strideCm + ' cm/bước',
        rows: [
          ['Số bước chân', fmtNum(steps) + ' bước', false],
          ['Sải chân ước tính', strideCm + ' cm/bước', false],
          ['Số bước để đi 1 km', '≈ ' + fmtNum(stepsPerKm) + ' bước', false],
          ['Calo tiêu hao (ước tính)', '≈ ' + fmtNum(kcal) + ' kcal', false],
          ['Quãng đường đi được', kmStr + ' km', true],
        ],
      },
    }, stepsState);
    sticky.update('Quãng đường', kmStr + ' km');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const stepsRaw = $('bc-steps').value.trim();
    const hRaw = $('bc-h').value.trim();
    const wRaw = $('bc-w').value.trim();
    const steps = parseNum(stepsRaw);
    const h = parseNum(hRaw);
    const w = parseNum(wRaw);
    if (stepsRaw === '' || isNaN(steps) || !(steps >= 0)) {
      if (showErrors) {
        markErr($('bc-steps'), 'Ô Số bước chân chưa đúng — nhập số từ 0 trở lên, ví dụ 10000.');
        focusEl($('bc-steps'));
      }
      M2.renderEmpty($('bc-out'), 'Nhập số bước, chiều cao và cân nặng để đổi sang km.');
      return false;
    }
    if (hRaw === '' || isNaN(h) || !(h > 0)) {
      if (showErrors) {
        markErr($('bc-h'), 'Ô Chiều cao chưa đúng — nhập số lớn hơn 0, ví dụ 170.');
        focusEl($('bc-h'));
      }
      M2.renderEmpty($('bc-out'), 'Nhập số bước, chiều cao và cân nặng để đổi sang km.');
      return false;
    }
    if (wRaw === '' || isNaN(w) || !(w > 0)) {
      if (showErrors) {
        markErr($('bc-w'), 'Ô Cân nặng chưa đúng — nhập số lớn hơn 0, ví dụ 70.');
        focusEl($('bc-w'));
      }
      M2.renderEmpty($('bc-out'), 'Nhập số bước, chiều cao và cân nặng để đổi sang km.');
      return false;
    }
    render(steps, h, w);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['bc-steps', 'bc-h', 'bc-w'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
