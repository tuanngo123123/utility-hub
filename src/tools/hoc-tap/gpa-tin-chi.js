// Tính GPA theo tín chỉ (quy đổi điểm hệ 10 sang hệ 4).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Tính; nút "+ Thêm môn" giữ lại trong input-card (thêm dòng động,
// như nút "Thêm vào bữa" của calo-mon-an); bảng chi tiết từng môn
// đặt dưới bố cục 2 cột như bảng lịch trả nợ của lai-vay. Công thức
// giữ trong init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'gpa-tin-chi',
  name: 'Tính GPA theo tín chỉ',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Tính điểm trung bình GPA hệ 4 và hệ 10 theo tín chỉ từng môn, kèm xếp loại học lực: xuất sắc, giỏi, khá, trung bình.',
  keywords: 'tính gpa, tính điểm trung bình đại học, gpa theo tín chỉ, quy đổi điểm hệ 4, xếp loại học lực',
  icon: '🎓',
  seoTitle: 'Tính GPA theo tín chỉ — điểm trung bình hệ 4 & hệ 10',
  seoDesc: 'Tính GPA hệ 4 và điểm trung bình hệ 10 theo tín chỉ từng môn học, kèm xếp loại xuất sắc / giỏi / khá / trung bình.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập từng môn học: tên môn, số tín chỉ và điểm hệ 10. Bấm "+ Thêm môn" để nhập thêm môn khác.</p>
      <div id="gpa-rows"></div>
      <button type="button" class="btn btn-ghost" id="gpa-add">+ Thêm môn</button>
    </div>
    <div class="m2-result-card" id="gpa-result-card">
      <div id="gpa-out"></div>
    </div>
  </div>
  <div id="gpa-table"></div>
  <p class="note">Quy đổi hệ 10 sang hệ 4: 8,5–10 → 4,0; 7,0–8,4 → 3,0; 5,5–6,9 → 2,0; 4,0–5,4 → 1,0; dưới 4,0 → 0. Xếp loại theo GPA hệ 4: xuất sắc ≥ 3,6; giỏi ≥ 3,2; khá ≥ 2,5; trung bình ≥ 2,0; dưới 2,0 là yếu. Thang quy đổi có thể khác nhau giữa các trường — hãy đối chiếu quy chế đào tạo của trường bạn.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('gpa-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('gpa-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Điểm giữ đúng 2 chữ số thập phân như bản gốc ("7,00", "3,14").
  const f2 = n => n.toFixed(2).replace('.', ',');

  function toGPA4(score10) {
    if (score10 >= 8.5) return 4.0;
    if (score10 >= 7.0) return 3.0;
    if (score10 >= 5.5) return 2.0;
    if (score10 >= 4.0) return 1.0;
    return 0;
  }

  function rowHTML(name, credits, score) {
    return '<div class="grid-3" data-gpa-row="1">'
      + '<div class="field"><label>Tên môn</label><input type="text" data-gpa-f="name" value="' + esc(name || '') + '" placeholder="Ví dụ: Toán cao cấp"></div>'
      + '<div class="field"><label>Số tín chỉ</label><input type="number" data-gpa-f="credits" min="1" max="10" step="1" value="' + credits + '"></div>'
      + '<div class="field"><label>Điểm hệ 10</label><input type="number" data-gpa-f="score" min="0" max="10" step="0.1" value="' + score + '"></div>'
      + '</div>';
  }

  function addRow(name, credits, score) {
    const wrap = document.createElement('div');
    wrap.innerHTML = rowHTML(name, credits, score);
    $('gpa-rows').appendChild(wrap.firstElementChild);
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('gpa-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả GPA',
  });

  function render(avg10, gpa, rank, totalCredits, count, detail) {
    const pctLine = 'Xếp loại: ' + rank + ' · ' + totalCredits + ' tín chỉ (' + count + ' môn)';
    const steps = detail.map(d => ({
      label: d.name,
      sub: d.credits + ' tín chỉ · ' + f2(d.score) + ' (hệ 10)',
      amount: f2(d.g4) + ' (hệ 4)',
    }));
    lastCopyText = 'GPA hệ 4: ' + f2(gpa) + ' (xếp loại ' + rank + ') · Điểm trung bình hệ 10: ' + f2(avg10) + ' · Tổng ' + totalCredits + ' tín chỉ (' + count + ' môn).';
    M2.renderResult($('gpa-out'), {
      label: 'GPA hệ 4',
      value: f2(gpa),
      pctLine,
      rows: [
        { label: 'Điểm trung bình hệ 10', value: f2(avg10) },
        { label: 'Tổng số tín chỉ', value: totalCredits + ' tín chỉ (' + count + ' môn)' },
        { label: 'Xếp loại', value: rank },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả GPA',
      shareTitle: 'Tính GPA theo tín chỉ',
      image: {
        title: 'GPA THEO TÍN CHỈ',
        file: 'gpa-tin-chi.png',
        heroLabel: 'GPA hệ 4',
        heroValue: f2(gpa),
        pctLine,
        rows: [
          ['Điểm trung bình hệ 10', f2(avg10), false],
          ['Tổng số tín chỉ', totalCredits + ' tín chỉ', false],
          ['Xếp loại', rank, true],
        ],
      },
    }, stepsState);
    sticky.update('GPA hệ 4', f2(gpa));
    const tableRows = detail.map(d => '<tr><td>' + esc(d.name) + '</td><td>' + d.credits + '</td><td>' + f2(d.score) + '</td><td>' + f2(d.g4) + '</td></tr>').join('');
    $('gpa-table').innerHTML = '<h3 class="m2-schedule-title">Chi tiết từng môn</h3>'
      + '<p class="m2-schedule-hint">Bảng có 4 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Môn</th><th>Tín chỉ</th><th>Điểm hệ 10</th><th>Điểm hệ 4</th></tr></thead><tbody>'
      + tableRows + '</tbody></table>';
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const rows = root.querySelectorAll('[data-gpa-row]');
    let totalCredits = 0;
    let sum10 = 0;
    let sum4 = 0;
    let count = 0;
    const detail = [];
    for (const row of rows) {
      const nameEl = row.querySelector('[data-gpa-f="name"]');
      const creditsEl = row.querySelector('[data-gpa-f="credits"]');
      const scoreEl = row.querySelector('[data-gpa-f="score"]');
      const name = nameEl.value.trim() || ('Môn ' + (count + 1));
      const credits = parseInt(creditsEl.value, 10);
      const score = parseFloat(String(scoreEl.value).replace(',', '.'));
      if (isNaN(credits) || isNaN(score)) continue;
      if (!(credits > 0) || score < 0 || score > 10) {
        const badEl = !(credits > 0) ? creditsEl : scoreEl;
        if (showErrors) {
          markErr(badEl, 'Môn "' + name + '" có số tín chỉ hoặc điểm không hợp lệ (tín chỉ > 0, điểm 0–10).');
          focusEl(badEl);
        }
        M2.renderEmpty($('gpa-out'), 'Nhập tín chỉ (> 0) và điểm (0–10) hợp lệ cho từng môn.');
        $('gpa-table').innerHTML = '';
        return false;
      }
      const g4 = toGPA4(score);
      totalCredits += credits;
      sum10 += score * credits;
      sum4 += g4 * credits;
      count++;
      detail.push({ name, credits, score, g4 });
    }
    if (count === 0 || totalCredits === 0) {
      if (showErrors && rows.length) {
        markErr(rows[0].querySelector('[data-gpa-f="credits"]'), 'Vui lòng nhập ít nhất 1 môn học với đầy đủ tín chỉ và điểm.');
      }
      M2.renderEmpty($('gpa-out'), 'Nhập ít nhất 1 môn học với đầy đủ tín chỉ và điểm để xem GPA.');
      $('gpa-table').innerHTML = '';
      return false;
    }
    const avg10 = sum10 / totalCredits;
    const gpa = sum4 / totalCredits;
    let rank;
    if (gpa >= 3.6) rank = 'Xuất sắc';
    else if (gpa >= 3.2) rank = 'Giỏi';
    else if (gpa >= 2.5) rank = 'Khá';
    else if (gpa >= 2.0) rank = 'Trung bình';
    else rank = 'Yếu';
    render(avg10, gpa, rank, totalCredits, count, detail);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  const rowsEl = $('gpa-rows');
  rowsEl.addEventListener('input', liveCalc);
  rowsEl.addEventListener('change', liveCalc);
  $('gpa-add').addEventListener('click', () => { addRow('', 3, ''); tryRender(false); });

  addRow('Toán cao cấp', 3, '9');
  addRow('Vật lý đại cương', 2, '7.5');
  addRow('Ngữ văn', 2, '6');
  tryRender(true);
}
