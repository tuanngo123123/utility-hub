// Quy đổi điểm hệ 10 ↔ hệ 4 ↔ điểm chữ theo thang VN phổ biến.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Quy đổi / Đặt lại / Điền ví dụ; bảng tra cứu đặt dưới bố cục 2 cột.
// Công thức + bảng SCALE giữ trong init() (không có trong M2_CALC);
// thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'quy-doi-diem',
  name: 'Quy đổi điểm số',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Quy đổi điểm qua lại giữa hệ 10, hệ 4 và điểm chữ (A, B+, B, C+, C, D+, D, F) theo thang điểm Việt Nam phổ biến, kèm bảng tra cứu.',
  keywords: 'quy đổi điểm hệ 10 sang hệ 4, điểm chữ a b c, thang điểm đại học, đổi điểm gpa, điểm b+ là bao nhiêu',
  icon: '🔄',
  seoTitle: 'Quy đổi điểm hệ 10 ↔ hệ 4 ↔ điểm chữ (A, B+, B, C, D, F)',
  seoDesc: 'Quy đổi điểm số qua lại giữa hệ 10, hệ 4 và điểm chữ A/B+/B/C+/C/D+/D/F theo thang điểm Việt Nam phổ biến.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Chọn loại điểm bạn có rồi nhập điểm để quy đổi sang các hệ còn lại.</p>
      <div class="field m2-field">
        <label for="qd-type">Tôi muốn quy đổi từ</label>
        <select id="qd-type" class="m2-select">
          <option value="10">Điểm hệ 10</option>
          <option value="4">Điểm hệ 4</option>
          <option value="letter">Điểm chữ (A, B+, B…)</option>
        </select>
      </div>
      <div class="field m2-field" id="qd-num-wrap">
        <label for="qd-num">Điểm số</label>
        <input id="qd-num" class="m2-num" type="number" min="0" max="10" step="0.1" value="8.5" placeholder="Ví dụ: 8.5">
      </div>
      <div class="field m2-field" id="qd-letter-wrap" hidden>
        <label for="qd-letter">Điểm chữ</label>
        <select id="qd-letter" class="m2-select">
          <option value="A">A</option>
          <option value="B+">B+</option>
          <option value="B">B</option>
          <option value="C+">C+</option>
          <option value="C">C</option>
          <option value="D+">D+</option>
          <option value="D">D</option>
          <option value="F">F</option>
        </select>
      </div>
    </div>
    <div class="m2-result-card" id="qd-result-card">
      <div id="qd-out"></div>
    </div>
  </div>
  <table class="tbl">
    <thead><tr><th>Điểm hệ 10</th><th>Điểm hệ 4</th><th>Điểm chữ</th><th>Xếp loại</th></tr></thead>
    <tbody>
      <tr><td>8,5 – 10</td><td>4,0</td><td>A</td><td>Giỏi</td></tr>
      <tr><td>8,0 – 8,4</td><td>3,5</td><td>B+</td><td>Khá giỏi</td></tr>
      <tr><td>7,0 – 7,9</td><td>3,0</td><td>B</td><td>Khá</td></tr>
      <tr><td>6,5 – 6,9</td><td>2,5</td><td>C+</td><td>Trung bình khá</td></tr>
      <tr><td>5,5 – 6,4</td><td>2,0</td><td>C</td><td>Trung bình</td></tr>
      <tr><td>5,0 – 5,4</td><td>1,5</td><td>D+</td><td>Trung bình yếu</td></tr>
      <tr><td>4,0 – 4,9</td><td>1,0</td><td>D</td><td>Yếu</td></tr>
      <tr><td>Dưới 4,0</td><td>0</td><td>F</td><td>Kém (trượt)</td></tr>
    </tbody>
  </table>
  <p class="note">Thang quy đổi trên là thang phổ biến ở nhiều trường đại học Việt Nam. Một số trường dùng thang khác (ví dụ không có B+, C+, D+), hãy đối chiếu quy chế đào tạo của trường bạn.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('qd-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('qd-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Điểm luôn hiện đúng 1 chữ số thập phân như code gốc (f1): 4,0 / 8,5 /
  // 10,0 — khớp bảng tra dưới layout. Không dùng fmtDec tối đa 1 chữ
  // số ở đây vì nó hiện "4" thay vì "4,0".
  const fmtDec1 = n => n.toFixed(1).replace('.', ',');

  const SCALE = [
    { min10: 8.5, max10: 10, g4: 4.0, letter: 'A', rank: 'Giỏi' },
    { min10: 8.0, max10: 8.4, g4: 3.5, letter: 'B+', rank: 'Khá giỏi' },
    { min10: 7.0, max10: 7.9, g4: 3.0, letter: 'B', rank: 'Khá' },
    { min10: 6.5, max10: 6.9, g4: 2.5, letter: 'C+', rank: 'Trung bình khá' },
    { min10: 5.5, max10: 6.4, g4: 2.0, letter: 'C', rank: 'Trung bình' },
    { min10: 5.0, max10: 5.4, g4: 1.5, letter: 'D+', rank: 'Trung bình yếu' },
    { min10: 4.0, max10: 4.9, g4: 1.0, letter: 'D', rank: 'Yếu' },
    { min10: 0, max10: 3.9, g4: 0, letter: 'F', rank: 'Kém (trượt)' },
  ];

  function findBy10(v) { return SCALE.find(s => v >= s.min10 && v <= s.max10 + 0.049); }
  function findBy4(v) { return SCALE.find(s => Math.abs(s.g4 - v) < 0.01); }
  function findByLetter(l) { return SCALE.find(s => s.letter === l); }

  function range10(s) {
    return s.min10 === 0 ? 'Dưới 4,0' : fmtDec1(s.min10) + ' – ' + fmtDec1(s.max10);
  }

  function toggleInputs() {
    const t = $('qd-type').value;
    $('qd-letter-wrap').hidden = t !== 'letter';
    $('qd-num-wrap').hidden = t === 'letter';
    const numInput = $('qd-num');
    if (t === '10') { numInput.max = '10'; numInput.value = '8.5'; }
    if (t === '4') { numInput.max = '4'; numInput.value = '3.5'; }
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('qd-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả quy đổi điểm',
  });

  function render(s, inputLabel, inputValue) {
    const r10 = range10(s);
    const g4 = fmtDec1(s.g4);
    lastCopyText = 'Điểm hệ 10: ' + r10 + ' · Điểm hệ 4: ' + g4 + ' · Điểm chữ: ' + s.letter + ' · Xếp loại: ' + s.rank;
    M2.renderResult($('qd-out'), {
      label: 'Điểm chữ',
      value: s.letter,
      pctLine: 'Xếp loại: ' + s.rank,
      rows: [
        { label: 'Điểm hệ 10', value: r10 },
        { label: 'Điểm hệ 4', value: g4 },
        { label: 'Xếp loại', value: s.rank },
      ],
      steps: [
        { label: 'Điểm bạn nhập', sub: inputLabel, amount: inputValue },
        { label: 'Điểm hệ 10', sub: 'Theo bảng quy đổi', amount: r10 },
        { label: 'Điểm hệ 4', sub: 'Theo bảng quy đổi', amount: g4 },
        { label: 'Điểm chữ', sub: 'Xếp loại: ' + s.rank, amount: s.letter },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả quy đổi điểm',
      shareTitle: 'Quy đổi điểm số',
      image: {
        title: 'QUY ĐỔI ĐIỂM SỐ',
        file: 'quy-doi-diem.png',
        heroLabel: 'Điểm chữ',
        heroValue: s.letter,
        pctLine: 'Xếp loại: ' + s.rank,
        rows: [
          ['Điểm hệ 10', r10, false],
          ['Điểm hệ 4', g4, false],
          ['Xếp loại', s.rank, true],
        ],
      },
    }, stepsState);
    sticky.update('Điểm chữ', s.letter);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const t = $('qd-type').value;
    if (t === '10') {
      const v = parseFloat(String($('qd-num').value).replace(',', '.'));
      if (isNaN(v) || v < 0 || v > 10) {
        if (showErrors) {
          markErr($('qd-num'), 'Ô Điểm số chưa đúng — nhập điểm hệ 10 từ 0 đến 10, ví dụ 8.5.');
          focusEl($('qd-num'));
        }
        M2.renderEmpty($('qd-out'), 'Nhập điểm hệ 10 từ 0 đến 10 để quy đổi.');
        return false;
      }
      const s = findBy10(v);
      if (!s) {
        if (showErrors) {
          markErr($('qd-num'), 'Ô Điểm số chưa đúng — điểm hệ 10 này không nằm trong thang quy đổi, ví dụ 8.5.');
          focusEl($('qd-num'));
        }
        M2.renderEmpty($('qd-out'), 'Nhập điểm hệ 10 từ 0 đến 10 để quy đổi.');
        return false;
      }
      render(s, 'Điểm hệ 10', fmtDec1(v));
      return true;
    }
    if (t === '4') {
      const v = parseFloat(String($('qd-num').value).replace(',', '.'));
      if (isNaN(v) || v < 0 || v > 4) {
        if (showErrors) {
          markErr($('qd-num'), 'Ô Điểm số chưa đúng — nhập điểm hệ 4 từ 0 đến 4, ví dụ 3.5.');
          focusEl($('qd-num'));
        }
        M2.renderEmpty($('qd-out'), 'Nhập điểm hệ 4 từ 0 đến 4 để quy đổi.');
        return false;
      }
      const s = findBy4(v);
      if (!s) {
        if (showErrors) {
          markErr($('qd-num'), 'Ô Điểm số chưa đúng — điểm hệ 4 hợp lệ là 0 — 1,0 — 1,5 — 2,0 — 2,5 — 3,0 — 3,5 — 4,0. Vui lòng nhập một trong các giá trị này.');
          focusEl($('qd-num'));
        }
        M2.renderEmpty($('qd-out'), 'Nhập điểm hệ 4 từ 0 đến 4 để quy đổi.');
        return false;
      }
      render(s, 'Điểm hệ 4', fmtDec1(v));
      return true;
    }
    const s = findByLetter($('qd-letter').value);
    render(s, 'Điểm chữ', s.letter);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['qd-num', 'qd-type', 'qd-letter'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });
  $('qd-type').addEventListener('change', function () {
    toggleInputs();
    tryRender(true);
  });

  toggleInputs();
  tryRender(true);
}
