// Đổi HbA1c sang đường huyết trung bình (eAG) — công thức chuẩn ADA, kèm bảng tham chiếu.
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết định
// ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ kết quả.
// Tính trực tiếp khi nhập, không nút Tính / Đặt lại / Điền ví dụ; giá trị
// mặc định của các ô nhập chính là ví dụ tính sẵn. Công thức giữ trong
// init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung
// qua UH.m2.
export const meta = {
  id: 'hba1c-duong-huyet',
  name: 'Đổi HbA1c sang đường huyết trung bình (eAG)',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Nhập chỉ số HbA1c (%) để ra đường huyết trung bình ước tính eAG (mg/dL và mmol/L) theo công thức chuẩn, kèm bảng tham chiếu và phân loại.',
  keywords: 'hba1c, đường huyết trung bình, eag, đổi hba1c sang đường huyết, chỉ số đường huyết, tiểu đường hba1c bao nhiêu, a1c to eag',
  icon: '🩸',
  seoTitle: 'Đổi HbA1c sang đường huyết trung bình (eAG) — Bảng tham chiếu',
  seoDesc: 'Chuyển HbA1c (%) sang đường huyết trung bình ước tính eAG theo công thức chuẩn eAG = 28,7 × HbA1c − 46,7, kèm phân loại bình thường / tiền tiểu đường / tiểu đường.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="hb-tab-a1c">HbA1c → eAG</button>
      <button type="button" class="tab" id="hb-tab-eag">eAG → HbA1c</button>
    </div>
    <p class="muted">HbA1c phản ánh đường huyết trung bình 2–3 tháng qua. Công cụ đổi sang con số đường huyết quen thuộc để bạn dễ hình dung.</p>
  </div>

  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="hb-pane-a1c">
        <div class="field m2-field"><label for="hb-a1c">HbA1c (%)</label><input id="hb-a1c" class="m2-num" type="text" inputmode="decimal" value="6,5" placeholder="Ví dụ: 6,5"></div>
      </div>
      <div id="hb-pane-eag" style="display:none">
        <div class="field m2-field"><label for="hb-eag">Đường huyết trung bình eAG (mg/dL)</label><input id="hb-eag" class="m2-num" type="text" inputmode="decimal" value="140" placeholder="Ví dụ: 140"></div>
      </div>
    </div>
    <div class="m2-result-card" id="hb-result-card">
      <div id="hb-out"></div>
    </div>
  </div>

  <p class="note">⚠️ Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế. HbA1c có thể sai lệch khi thiếu máu, bệnh thận, bệnh hemoglobin… Hãy hỏi bác sĩ để hiểu đúng chỉ số của mình.</p>
  <div class="field"><label>Bảng tham chiếu (theo Hiệp hội Tiểu đường Hoa Kỳ — ADA)</label></div>
  <table class="tbl"><thead><tr><th>HbA1c</th><th>eAG (mg/dL)</th><th>eAG (mmol/L)</th><th>Phân loại</th></tr></thead><tbody>
    <tr><td>5,0%</td><td>97</td><td>5,4</td><td>Bình thường</td></tr>
    <tr><td>5,5%</td><td>111</td><td>6,2</td><td>Bình thường</td></tr>
    <tr><td>6,0%</td><td>126</td><td>7,0</td><td>Tiền tiểu đường</td></tr>
    <tr><td>6,5%</td><td>140</td><td>7,8</td><td>Tiểu đường</td></tr>
    <tr><td>7,0%</td><td>154</td><td>8,6</td><td>Tiểu đường</td></tr>
    <tr><td>8,0%</td><td>183</td><td>10,2</td><td>Tiểu đường</td></tr>
    <tr><td>9,0%</td><td>212</td><td>11,8</td><td>Tiểu đường</td></tr>
    <tr><td>10,0%</td><td>240</td><td>13,4</td><td>Tiểu đường</td></tr>
  </tbody></table>
  <p class="note">Công thức chuẩn (ADA): eAG (mg/dL) = 28,7 × HbA1c − 46,7. Đổi mg/dL sang mmol/L: chia cho 18. Phân loại theo ADA: dưới 5,7% bình thường; 5,7–6,4% tiền tiểu đường; từ 6,5% trở lên thuộc ngưỡng tiểu đường.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('hb-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('hb-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function fmt(n, digits) {
    return n.toFixed(digits).replace('.', ',');
  }
  function classify(a1c) {
    if (a1c < 5.7) return 'Bình thường (dưới 5,7%)';
    if (a1c < 6.5) return 'Tiền tiểu đường (5,7–6,4%)';
    return 'Ngưỡng tiểu đường (từ 6,5% trở lên)';
  }
  function classifyShort(a1c) {
    if (a1c < 5.7) return 'Bình thường';
    if (a1c < 6.5) return 'Tiền tiểu đường';
    return 'Ngưỡng tiểu đường';
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 'a1c';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('hb-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi HbA1c',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('hb-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab HbA1c → eAG
  function renderTabA1c(showErrors) {
    const raw = $('hb-a1c').value.trim();
    if (!raw) {
      M2.renderEmpty($('hb-out'), 'Nhập HbA1c để tính đường huyết trung bình (eAG).');
      return false;
    }
    const a1c = parseNum(raw);
    if (isNaN(a1c) || a1c < 3 || a1c > 20) {
      if (showErrors) {
        markErr($('hb-a1c'), 'Ô HbA1c chưa đúng — nhập số từ 3% đến 20%, ví dụ 6,5.');
        focusEl($('hb-a1c'));
      }
      M2.renderEmpty($('hb-out'), 'Nhập HbA1c để tính đường huyết trung bình (eAG).');
      return false;
    }
    const eag = (287 * a1c - 467) / 10; // = 28,7 × a1c − 46,7, viết dạng này để tránh sai số số thực ở biên .5 (Ví dụ: A1c 6,0% phải ra 126, không phải 125).
    const mmol = eag / 18;
    const eag0 = fmt(eag, 0);
    const eag1 = fmt(eag, 1);
    const mmol1 = fmt(mmol, 1);
    const a1c1 = fmt(a1c, 1);
    showResult({
      label: 'Đường huyết trung bình (eAG)',
      value: eag0 + ' mg/dL',
      pctLine: mmol1 + ' mmol/L · ' + classifyShort(a1c),
      rows: [
        { label: 'HbA1c', value: a1c1 + '%' },
        { label: 'eAG (mmol/L)', value: mmol1 + ' mmol/L' },
        { label: 'Phân loại (ADA)', value: classify(a1c) },
      ],
      steps: [
        { label: 'Công thức chuẩn (ADA)', sub: 'eAG = 28,7 × ' + a1c1 + ' − 46,7', amount: eag1 + ' mg/dL' },
        { label: 'Đổi sang mmol/L', sub: eag1 + ' ÷ 18', amount: mmol1 + ' mmol/L' },
        { label: 'Phân loại (ADA)', sub: 'Dưới 5,7% bình thường; 5,7–6,4% tiền tiểu đường; từ 6,5% ngưỡng tiểu đường', amount: classify(a1c) },
      ],
      copyText: 'HbA1c ' + a1c1 + '% → eAG ' + eag0 + ' mg/dL (' + mmol1 + ' mmol/L) · ' + classify(a1c),
      copyMsg: 'Đã chép kết quả đổi HbA1c',
      shareTitle: 'Đổi HbA1c sang đường huyết trung bình (eAG)',
      image: {
        title: 'ĐỔI HBA1C SANG ĐƯỜNG HUYẾT (EAG)',
        file: 'hba1c-duong-huyet.png',
        heroLabel: 'Đường huyết trung bình (eAG)',
        heroValue: eag0 + ' mg/dL',
        pctLine: mmol1 + ' mmol/L · ' + classifyShort(a1c),
        rows: [
          ['HbA1c', a1c1 + '%', false],
          ['eAG (mmol/L)', mmol1 + ' mmol/L', false],
          ['Phân loại (ADA)', classifyShort(a1c), false],
          ['Đường huyết trung bình (eAG)', eag0 + ' mg/dL', true],
        ],
      },
    }, 'eAG', eag0 + ' mg/dL');
    return true;
  }

  // Tab eAG → HbA1c
  function renderTabEag(showErrors) {
    const raw = $('hb-eag').value.trim();
    if (!raw) {
      M2.renderEmpty($('hb-out'), 'Nhập eAG để tính HbA1c ước tính.');
      return false;
    }
    const eag = parseNum(raw);
    if (isNaN(eag) || eag < 40 || eag > 530) {
      if (showErrors) {
        markErr($('hb-eag'), 'Ô eAG chưa đúng — nhập số từ 40 đến 530 mg/dL, ví dụ 140.');
        focusEl($('hb-eag'));
      }
      M2.renderEmpty($('hb-out'), 'Nhập eAG để tính HbA1c ước tính.');
      return false;
    }
    const a1c = (eag + 46.7) / 28.7;
    const mmol = eag / 18;
    const a1c1 = fmt(a1c, 1);
    const mmol1 = fmt(mmol, 1);
    showResult({
      label: 'HbA1c ước tính',
      value: a1c1 + '%',
      pctLine: fmt(eag, 0) + ' mg/dL (' + mmol1 + ' mmol/L) · ' + classifyShort(a1c),
      rows: [
        { label: 'eAG', value: fmt(eag, 0) + ' mg/dL' },
        { label: 'Đường huyết (mmol/L)', value: mmol1 + ' mmol/L' },
        { label: 'Phân loại (ADA)', value: classify(a1c) },
      ],
      steps: [
        { label: 'Công thức ngược', sub: 'HbA1c = (' + fmt(eag, 0) + ' + 46,7) ÷ 28,7', amount: a1c1 + '%' },
        { label: 'Đổi sang mmol/L', sub: fmt(eag, 0) + ' ÷ 18', amount: mmol1 + ' mmol/L' },
        { label: 'Phân loại (ADA)', sub: 'Dưới 5,7% bình thường; 5,7–6,4% tiền tiểu đường; từ 6,5% ngưỡng tiểu đường', amount: classify(a1c) },
      ],
      copyText: 'eAG ' + fmt(eag, 0) + ' mg/dL (' + mmol1 + ' mmol/L) → HbA1c ước tính ' + a1c1 + '% · ' + classify(a1c),
      copyMsg: 'Đã chép kết quả đổi HbA1c',
      shareTitle: 'Đổi HbA1c sang đường huyết trung bình (eAG)',
      image: {
        title: 'ĐỔI HBA1C SANG ĐƯỜNG HUYẾT (EAG)',
        file: 'hba1c-duong-huyet.png',
        heroLabel: 'HbA1c ước tính',
        heroValue: a1c1 + '%',
        pctLine: fmt(eag, 0) + ' mg/dL (' + mmol1 + ' mmol/L) · ' + classifyShort(a1c),
        rows: [
          ['eAG', fmt(eag, 0) + ' mg/dL', false],
          ['Đường huyết (mmol/L)', mmol1 + ' mmol/L', false],
          ['Phân loại (ADA)', classifyShort(a1c), false],
          ['HbA1c ước tính', a1c1 + '%', true],
        ],
      },
    }, 'HbA1c', a1c1 + '%');
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 'a1c') return renderTabA1c(showErrors);
    return renderTabEag(showErrors);
  }

  $('hb-tab-a1c').addEventListener('click', () => {
    if (activeTab === 'a1c') return;
    activeTab = 'a1c';
    $('hb-tab-a1c').classList.add('tab-active');
    $('hb-tab-eag').classList.remove('tab-active');
    $('hb-pane-a1c').style.display = '';
    $('hb-pane-eag').style.display = 'none';
    tryRender(true);
  });
  $('hb-tab-eag').addEventListener('click', () => {
    if (activeTab === 'eag') return;
    activeTab = 'eag';
    $('hb-tab-eag').classList.add('tab-active');
    $('hb-tab-a1c').classList.remove('tab-active');
    $('hb-pane-eag').style.display = '';
    $('hb-pane-a1c').style.display = 'none';
    tryRender(true);
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['hb-a1c', 'hb-eag'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
