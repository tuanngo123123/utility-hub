// Tính điểm IELTS trung bình — theo quy tắc làm tròn chính thức (.25 lên .5, .75 lên band nguyên).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi đổi bất kỳ ô
// select nào, không nút Tính điểm Overall / Đặt lại / Điền ví dụ;
// bảng thang band + note quy tắc làm tròn đặt dưới bố cục 2 cột.
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'tinh-diem-ielts',
  name: 'Tính điểm IELTS trung bình',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Nhập điểm 4 kỹ năng Nghe, Đọc, Viết, Nói để tính điểm Overall theo quy tắc làm tròn chính thức của IELTS, kèm gợi ý cần bao nhiêu điểm để đạt band mục tiêu.',
  keywords: 'tính điểm ielts, ielts overall, tính điểm trung bình ielts, ielts band score calculator, quy tắc làm tròn ielts, ielts 6.5 cần bao nhiêu điểm',
  icon: '🎓',
  seoTitle: 'Tính điểm IELTS Overall — Quy tắc làm tròn chính thức',
  seoDesc: 'Tính điểm IELTS Overall từ 4 kỹ năng theo quy tắc làm tròn chính thức: trung bình .25 lên .5, .75 lên band nguyên. Xem cần thêm bao nhiêu để đạt band mục tiêu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <p class="muted">Điểm Overall = trung bình 4 kỹ năng, làm tròn theo quy tắc chính thức của IELTS.</p>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field"><label for="ielts-l">Listening (Nghe)</label><select id="ielts-l" class="m2-select"></select></div>
        <div class="field m2-field"><label for="ielts-r">Reading (Đọc)</label><select id="ielts-r" class="m2-select"></select></div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field"><label for="ielts-w">Writing (Viết)</label><select id="ielts-w" class="m2-select"></select></div>
        <div class="field m2-field"><label for="ielts-s">Speaking (Nói)</label><select id="ielts-s" class="m2-select"></select></div>
      </div>
      <div class="field m2-field"><label for="ielts-target">Band mục tiêu của bạn</label><select id="ielts-target" class="m2-select"></select></div>
    </div>
    <div class="m2-result-card" id="ielts-result-card">
      <div id="ielts-out"></div>
    </div>
  </div>
  <p class="note">Quy tắc làm tròn chính thức (IELTS): trung bình kết thúc bằng .25 làm tròn LÊN nửa band (6.25 → 6.5); kết thúc bằng .75 làm tròn LÊN band nguyên (6.75 → 7.0); còn lại làm tròn tới nửa band gần nhất (6.125 → 6.0; 6.375 → 6.5).</p>
  <div class="field"><label>Thang điểm IELTS (0–9)</label></div>
  <table class="tbl"><thead><tr><th>Band</th><th>Mức độ</th></tr></thead><tbody>
    <tr><td>9.0</td><td>Expert user — thành thạo hoàn toàn</td></tr>
    <tr><td>8.0</td><td>Very good user — rất tốt, chỉ sai sót nhỏ</td></tr>
    <tr><td>7.0</td><td>Good user — tốt, thỉnh thoảng sai</td></tr>
    <tr><td>6.0</td><td>Competent user — khá, dùng được dù còn lỗi</td></tr>
    <tr><td>5.0</td><td>Modest user — trung bình, hiểu ý chính</td></tr>
    <tr><td>4.0</td><td>Limited user — hạn chế, chỉ giao tiếp cơ bản</td></tr>
    <tr><td>3.0 trở xuống</td><td>Rất hạn chế trở xuống</td></tr>
  </tbody></table>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  if (!M2) {
    $('ielts-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function bandOptions() {
    let html = '';
    for (let v = 0; v <= 18; v++) {
      const band = (v / 2).toFixed(1);
      html += '<option value="' + band + '">' + band + '</option>';
    }
    return html;
  }
  ['ielts-l', 'ielts-r', 'ielts-w', 'ielts-s'].forEach(id => { $(id).innerHTML = bandOptions(); });
  // Ví dụ chính thức của IELTS: 6.5 + 6.5 + 5.0 + 7.0 = 25 → 6.25 → 6.5.
  $('ielts-l').value = '6.5';
  $('ielts-r').value = '6.5';
  $('ielts-w').value = '5.0';
  $('ielts-s').value = '7.0';

  let targetHtml = '';
  for (let v = 10; v <= 18; v++) {
    const band = (v / 2).toFixed(1);
    targetHtml += '<option value="' + band + '"' + (band === '7.0' ? ' selected' : '') + '>' + band + '</option>';
  }
  $('ielts-target').innerHTML = targetHtml;

  function fmtBand(n) { return n.toFixed(1); }
  function fmtAvg(n) {
    // Trung bình của 4 số bước 0.5 luôn là bội số của 0.125 — hiển thị tối đa 3 số lẻ.
    return (Math.round(n * 1000) / 1000).toString().replace('.', ',');
  }

  // Làm tròn IELTS bằng số nguyên (tránh lỗi số thực): tổng ×2 là số nguyên.
  // Overall = floor(tổng/2 + 0.5) / 2.
  function overallBand(sum) {
    const s2 = Math.round(sum * 2);
    return Math.floor((s2 + 2) / 4) / 2;
  }
  function roundingNote(avg, overall) {
    const frac = Math.round((avg - Math.floor(avg)) * 1000) / 1000;
    if (frac === 0.25) return 'Trung bình kết thúc bằng ,25 nên làm tròn LÊN nửa band theo quy tắc chính thức.';
    if (frac === 0.75) return 'Trung bình kết thúc bằng ,75 nên làm tròn LÊN band nguyên theo quy tắc chính thức.';
    if (frac === 0 || frac === 0.5) return 'Trung bình đã đúng band (nguyên hoặc nửa band), không cần làm tròn.';
    return 'Trung bình làm tròn tới nửa band gần nhất.';
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ielts-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép điểm IELTS',
  });

  function tryRender() {
    sticky.hide();
    const l = +$('ielts-l').value, r = +$('ielts-r').value;
    const w = +$('ielts-w').value, s = +$('ielts-s').value;
    const sum = l + r + w + s;
    const avg = sum / 4;
    const overall = overallBand(sum);
    const target = +$('ielts-target').value;

    // Tổng tối thiểu để đạt band mục tiêu T: trung bình ≥ T − 0.25 → tổng ≥ 4T − 1.
    const minSum = 4 * target - 1;
    const achieved = overall >= target;
    const need = Math.round((minSum - sum) * 10) / 10;
    const steps = Math.round(need / 0.5);
    const targetText = achieved
      ? 'Bạn đã đạt mục tiêu ' + fmtBand(target) + ' (Overall ' + fmtBand(overall) + ' ≥ ' + fmtBand(target) + ')'
      : 'Cần tổng ít nhất ' + fmtAvg(minSum) + ' (hiện ' + fmtAvg(sum) + ' — thiếu ' + fmtAvg(need) + ' điểm, tương đương tăng 0.5 ở ' + steps + ' kỹ năng)';
    const targetRow = achieved
      ? { label: 'Mục tiêu ' + fmtBand(target), value: '✅ Bạn đã đạt (Overall ' + fmtBand(overall) + ' ≥ ' + fmtBand(target) + ').' }
      : { label: 'Để đạt Overall ' + fmtBand(target), value: 'Cần tổng ít nhất ' + fmtAvg(minSum) + ' (hiện ' + fmtAvg(sum) + ' — thiếu ' + fmtAvg(need) + ' điểm, tương đương tăng 0.5 ở ' + steps + ' kỹ năng).' };

    lastCopyText = 'Điểm IELTS Overall: ' + fmtBand(overall)
      + ' (Nghe ' + fmtBand(l) + ', Đọc ' + fmtBand(r) + ', Viết ' + fmtBand(w) + ', Nói ' + fmtBand(s) + ')'
      + ' · Tổng ' + fmtAvg(sum) + ' · Trung bình ' + fmtAvg(avg)
      + ' · Mục tiêu ' + fmtBand(target) + ': ' + targetText + '.';
    M2.renderResult($('ielts-out'), {
      label: 'Điểm Overall',
      value: fmtBand(overall),
      pctLine: 'Nghe ' + fmtBand(l) + ' · Đọc ' + fmtBand(r) + ' · Viết ' + fmtBand(w) + ' · Nói ' + fmtBand(s),
      rows: [
        { label: 'Tổng 4 kỹ năng', value: fmtAvg(sum) },
        { label: 'Trung bình (tổng ÷ 4)', value: fmtAvg(avg) },
        { label: 'Cách làm tròn', value: roundingNote(avg, overall) },
        targetRow,
      ],
      steps: [
        { label: 'Cộng 4 kỹ năng', sub: fmtBand(l) + ' + ' + fmtBand(r) + ' + ' + fmtBand(w) + ' + ' + fmtBand(s), amount: fmtAvg(sum) },
        { label: 'Chia cho 4', sub: fmtAvg(sum) + ' ÷ 4', amount: fmtAvg(avg) },
        { label: 'Làm tròn theo quy tắc IELTS', sub: roundingNote(avg, overall), amount: fmtBand(overall) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép điểm IELTS',
      shareTitle: 'Tính điểm IELTS trung bình',
      image: {
        title: 'ĐIỂM IELTS OVERALL',
        file: 'tinh-diem-ielts.png',
        heroLabel: 'Điểm Overall',
        heroValue: fmtBand(overall),
        pctLine: 'Nghe ' + fmtBand(l) + ' · Đọc ' + fmtBand(r) + ' · Viết ' + fmtBand(w) + ' · Nói ' + fmtBand(s),
        rows: [
          ['Tổng 4 kỹ năng', fmtAvg(sum), false],
          ['Trung bình', fmtAvg(avg), false],
          ['Mục tiêu ' + fmtBand(target), achieved ? 'Đã đạt' : 'Cần tổng ' + fmtAvg(minSum), false],
          ['Điểm Overall', fmtBand(overall), true],
        ],
      },
    }, stepsState);
    sticky.update('Overall', fmtBand(overall));
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(); }, 400);
  ['ielts-l', 'ielts-r', 'ielts-w', 'ielts-s', 'ielts-target'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender();
}
