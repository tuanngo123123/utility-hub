// Tính điểm thi THPT — điểm xét tốt nghiệp (TT 24/2024/TT-BGDĐT, sửa đổi bởi
// TT 13/2026/TT-BGDĐT) + điểm xét tuyển đại học theo tổ hợp (TT 06/2026/TT-BGDĐT).
// Bố cục MẪU 2: 2 tab trong 1 thẻ nhập, 1 thẻ kết quả chung theo tab đang mở,
// tính trực tiếp khi nhập, không nút Tính; 2 note dài đặt dưới bố cục,
// mỗi note theo đúng tab của nó. Công thức giữ trong init(), thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'tinh-diem-thi-thpt',
  name: 'Tính điểm thi THPT',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Tính điểm xét tốt nghiệp THPT (50% điểm thi + 50% học bạ 3 năm) và điểm xét tuyển đại học theo tổ hợp 3 môn cộng điểm ưu tiên khu vực, đối tượng.',
  keywords: 'tính điểm thi THPT, điểm xét tốt nghiệp, ĐXTN, điểm xét tuyển đại học, tổ hợp xét tuyển, điểm ưu tiên KV1 KV2, điểm khuyến khích, học bạ 3 năm, đỗ tốt nghiệp bao nhiêu điểm',
  icon: '🎓',
  seoTitle: 'Tính điểm thi THPT 2026 — điểm xét tốt nghiệp & điểm xét tuyển đại học',
  seoDesc: 'Tính điểm xét tốt nghiệp THPT theo công thức mới (50% điểm thi + 50% học bạ lớp 10, 11, 12) và điểm xét tuyển đại học theo tổ hợp 3 môn cộng điểm ưu tiên, kèm công thức giảm dần từ 22,5 điểm.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="m2-toggle" role="group" aria-label="Chọn cách tính điểm thi THPT">
          <button type="button" class="m2-toggle-btn m2-toggle-active" id="dt-tab-tn">Điểm xét tốt nghiệp</button>
          <button type="button" class="m2-toggle-btn" id="dt-tab-dh">Điểm xét tuyển đại học</button>
        </div>
        <div id="dt-pane-tn">
          <div class="grid-2">
            <div class="field m2-field"><label for="dt-van">Ngữ văn</label><input id="dt-van" type="text" inputmode="decimal" value="7,5"></div>
            <div class="field m2-field"><label for="dt-toan">Toán</label><input id="dt-toan" type="text" inputmode="decimal" value="7"></div>
            <div class="field m2-field"><label for="dt-tc1">Môn tự chọn 1</label><input id="dt-tc1" type="text" inputmode="decimal" value="6"></div>
            <div class="field m2-field"><label for="dt-tc2">Môn tự chọn 2</label><input id="dt-tc2" type="text" inputmode="decimal" value="6,5"></div>
          </div>
          <p class="hint">Điểm thi thang 10. Môn được miễn thi (Ví dụ: ngoại ngữ có chứng chỉ) thì bỏ trống — môn đó không tính vào trung bình điểm thi.</p>
          <div class="grid-3">
            <div class="field m2-field"><label for="dt-l10">ĐTB lớp 10</label><input id="dt-l10" type="text" inputmode="decimal" value="7,2"></div>
            <div class="field m2-field"><label for="dt-l11">ĐTB lớp 11</label><input id="dt-l11" type="text" inputmode="decimal" value="7,5"></div>
            <div class="field m2-field"><label for="dt-l12">ĐTB lớp 12</label><input id="dt-l12" type="text" inputmode="decimal" value="8,1"></div>
          </div>
          <div class="grid-2">
            <div class="field m2-field"><label for="dt-kk">Điểm khuyến khích (giải cao nhất)</label><select id="dt-kk" class="m2-select"><option value="0">Không có giải</option><option value="1">Giải ba cấp tỉnh — 1,0 điểm</option><option value="1.5">Giải khuyến khích quốc gia / giải nhì cấp tỉnh — 1,5 điểm</option><option value="2">Giải nhất, nhì, ba quốc gia / giải nhất cấp tỉnh — 2,0 điểm</option></select></div>
            <div class="field m2-field"><label for="dt-ut">Diện ưu tiên xét tốt nghiệp</label><select id="dt-ut" class="m2-select"><option value="0">Diện 1 — không được cộng</option><option value="0.25">Diện 2 — cộng 0,25 điểm</option><option value="0.5">Diện 3 — cộng 0,5 điểm</option></select></div>
          </div>
        </div>
        <div id="dt-pane-dh" style="display:none">
          <div class="grid-3">
            <div class="field m2-field"><label for="dt-m1">Môn 1</label><input id="dt-m1" type="text" inputmode="decimal" value="8"></div>
            <div class="field m2-field"><label for="dt-m2">Môn 2</label><input id="dt-m2" type="text" inputmode="decimal" value="8"></div>
            <div class="field m2-field"><label for="dt-m3">Môn 3</label><input id="dt-m3" type="text" inputmode="decimal" value="8"></div>
          </div>
          <div class="grid-3">
            <div class="field m2-field"><label for="dt-hs">Môn nhân hệ số 2 (nếu có)</label><select id="dt-hs" class="m2-select"><option value="0">Không nhân hệ số</option><option value="1">Môn 1 × 2</option><option value="2">Môn 2 × 2</option><option value="3">Môn 3 × 2</option></select></div>
            <div class="field m2-field"><label for="dt-kv">Ưu tiên khu vực</label><select id="dt-kv" class="m2-select"><option value="0">KV3 — không cộng</option><option value="0.25">KV2 — 0,25 điểm</option><option value="0.5">KV2-NT — 0,5 điểm</option><option value="0.75" selected>KV1 — 0,75 điểm</option></select></div>
            <div class="field m2-field"><label for="dt-dt">Ưu tiên đối tượng</label><select id="dt-dt" class="m2-select"><option value="0">Không thuộc đối tượng ưu tiên</option><option value="1">Nhóm ưu tiên 2 (UT2) — 1,0 điểm</option><option value="2">Nhóm ưu tiên 1 (UT1) — 2,0 điểm</option></select></div>
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="dt-result-card">
      <div id="dt-out"></div>
    </div>
  </div>
  <p class="note" id="dt-note-tn">Công thức (Điều 44 Quy chế thi tốt nghiệp THPT, TT 24/2024/TT-BGDĐT): ĐXTN = [(trung bình điểm thi + điểm khuyến khích ÷ 4) + ĐTB các năm học] ÷ 2 + điểm ưu tiên. ĐTB các năm học = (ĐTB lớp 10 × 1 + ĐTB lớp 11 × 2 + ĐTB lớp 12 × 3) ÷ 6. Điểm khuyến khích chia cho 4 (số cố định), không phải số môn dự thi; chỉ tính giải cao nhất, không còn cộng điểm chứng chỉ nghề. Diện ưu tiên (Điều 42): Diện 1 không cộng, Diện 2 cộng 0,25, Diện 3 cộng 0,5; có nhiều tiêu chuẩn chỉ hưởng mức cao nhất. Đỗ tốt nghiệp khi mọi môn thi đều trên 1,0 điểm và ĐXTN từ 5,0 trở lên (Điều 45). Kết quả chỉ mang tính tham khảo — kết quả chính thức do phần mềm của Bộ GD&amp;ĐT tính và sở GD&amp;ĐT công bố.</p>
  <p class="note" id="dt-note-dh" style="display:none">Điểm xét tuyển = tổng điểm 3 môn tổ hợp (quy về thang 30) + điểm ưu tiên. Ưu tiên khu vực (Điều 7 Quy chế tuyển sinh, TT 06/2026/TT-BGDĐT): KV1 0,75; KV2-NT 0,5; KV2 0,25; KV3 0. Ưu tiên đối tượng: nhóm UT1 2,0 điểm, nhóm UT2 1,0 điểm (thuộc nhiều diện chỉ hưởng mức cao nhất). Từ tổng điểm 22,5 trở lên, điểm ưu tiên giảm dần theo công thức: điểm ưu tiên thực tế = [(30 − tổng điểm) ÷ 7,5] × mức ưu tiên ban đầu. Môn nhân hệ số 2: tổng điểm = (môn chính × 2 + 2 môn còn lại) × 3 ÷ 4 để quy về thang 30. Một số trường có cách tính riêng (điểm thưởng, quy đổi chứng chỉ) — đối chiếu đề án tuyển sinh của trường. Kết quả chỉ mang tính tham khảo.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const parseNum = U.parseNum || (s => { const v = parseFloat(String(s == null ? '' : s).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; });
  const $ = id => root.querySelector('#' + id);
  const round2 = n => Math.round(n * 100) / 100;
  const fmtScore = n => n.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const markErr = U.markFieldError || function (el, msg) { $('dt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let mode = 'tn';
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép điểm thi THPT',
  });

  // Đọc điểm thi: ô bỏ trống = môn được miễn, không tính vào trung bình.
  function readExam(id) {
    const raw = String($('dt-' + id).value == null ? '' : $('dt-' + id).value).trim();
    if (raw === '') return null;
    return parseNum(raw);
  }

  function renderTN(scores, l10, l11, l12, kk, ut) {
    const avgExam = scores.reduce((a, b) => a + b, 0) / scores.length;
    const dtbYears = round2((l10 + l11 * 2 + l12 * 3) / 6);
    const dxtn = round2((avgExam + kk / 4 + dtbYears) / 2 + ut);
    const liet = scores.some(s => s <= 1);
    const pass = !liet && dxtn >= 5;
    const verdict = liet
      ? 'Chưa đỗ — có môn thi từ 1,0 điểm trở xuống (điểm liệt).'
      : dxtn < 5
        ? 'Chưa đỗ — điểm xét tốt nghiệp dưới 5,0.'
        : 'Đủ điều kiện đỗ tốt nghiệp (mọi môn trên 1,0 và ĐXTN từ 5,0 trở lên).';
    const pctLine = 'Trung bình điểm thi ' + fmtScore(avgExam) + ' (' + scores.length + ' môn) · ĐTB các năm học ' + fmtScore(dtbYears) + ' · ' + (pass ? 'Đủ điều kiện đỗ tốt nghiệp' : 'Chưa đỗ tốt nghiệp');
    lastCopyText = 'Điểm xét tốt nghiệp (ĐXTN): trung bình điểm thi ' + fmtScore(avgExam) + ' (' + scores.length + ' môn)'
      + ' · ĐTB các năm học ' + fmtScore(dtbYears)
      + ' · khuyến khích ' + fmtScore(kk) + ' ÷ 4 = ' + fmtScore(kk / 4)
      + ' · ưu tiên +' + fmtScore(ut)
      + ' → ĐXTN ' + fmtScore(dxtn) + ' · ' + verdict;
    M2.renderResult($('dt-out'), {
      label: 'Điểm xét tốt nghiệp (ĐXTN)',
      value: fmtScore(dxtn),
      pctLine,
      rows: [
        { label: 'Trung bình điểm thi (' + scores.length + ' môn)', value: fmtScore(avgExam) },
        { label: 'ĐTB các năm học (lớp 10 × 1, lớp 11 × 2, lớp 12 × 3)', value: fmtScore(dtbYears) },
        { label: 'Điểm khuyến khích', value: fmtScore(kk) + ' ÷ 4 = ' + fmtScore(kk / 4) },
        { label: 'Điểm ưu tiên', value: '+' + fmtScore(ut) },
      ],
      steps: [
        { label: 'Trung bình điểm thi', sub: '(' + scores.map(fmtScore).join(' + ') + ') ÷ ' + scores.length, amount: fmtScore(avgExam) },
        { label: 'ĐTB các năm học', sub: '(' + fmtScore(l10) + ' × 1 + ' + fmtScore(l11) + ' × 2 + ' + fmtScore(l12) + ' × 3) ÷ 6', amount: fmtScore(dtbYears) },
        { label: 'Điểm khuyến khích ÷ 4', sub: fmtScore(kk) + ' ÷ 4', amount: fmtScore(kk / 4) },
        { label: 'Điểm xét tốt nghiệp (ĐXTN)', sub: '[(' + fmtScore(avgExam) + ' + ' + fmtScore(kk / 4) + ') + ' + fmtScore(dtbYears) + '] ÷ 2 + ' + fmtScore(ut), amount: fmtScore(dxtn) },
      ],
      note: verdict,
      copyText: lastCopyText,
      copyMsg: 'Đã chép điểm xét tốt nghiệp',
      shareTitle: 'Tính điểm thi THPT',
      image: {
        title: 'ĐIỂM XÉT TỐT NGHIỆP THPT',
        file: 'tinh-diem-thi-thpt-tot-nghiep.png',
        heroLabel: 'Điểm xét tốt nghiệp (ĐXTN)',
        heroValue: fmtScore(dxtn),
        pctLine,
        rows: [
          ['Trung bình điểm thi (' + scores.length + ' môn)', fmtScore(avgExam), false],
          ['ĐTB các năm học', fmtScore(dtbYears), false],
          ['Điểm khuyến khích ÷ 4', fmtScore(kk / 4), false],
          ['Điểm ưu tiên', '+' + fmtScore(ut), false],
          ['Điểm xét tốt nghiệp (ĐXTN)', fmtScore(dxtn), true],
        ],
      },
    }, stepsState);
    sticky.update('ĐXTN', fmtScore(dxtn));
  }

  function renderDH(m, hs, kv, dt) {
    let total30 = m[0] + m[1] + m[2];
    let hsNote = '';
    if (hs >= 1 && hs <= 3) {
      total30 = (m[hs - 1] * 2 + m.filter((_, i) => i !== hs - 1).reduce((a, b) => a + b, 0)) * 3 / 4;
      hsNote = ' (môn ' + hs + ' nhân hệ số 2, quy về thang 30)';
    }
    const pri0 = round2(kv + dt);
    const scaled = total30 >= 22.5;
    const pri = scaled ? round2((30 - total30) / 7.5 * pri0) : pri0;
    const total = round2(total30 + pri);
    const kvShort = $('dt-kv').options[$('dt-kv').selectedIndex].text.split(' — ')[0];
    const dtShort = $('dt-dt').options[$('dt-dt').selectedIndex].text.split(' — ')[0];
    const pctLine = (hs ? 'Môn ' + hs + ' × 2 · ' : '') + 'Tổng 3 môn ' + fmtScore(total30) + ' · ưu tiên thực tế ' + fmtScore(pri) + (scaled ? ' (giảm dần vì tổng từ 22,5 trở lên)' : ' (cộng đủ vì tổng dưới 22,5)');
    lastCopyText = 'Điểm xét tuyển đại học: tổng 3 môn ' + fmtScore(total30) + hsNote
      + ' + ưu tiên thực tế ' + fmtScore(pri) + ' (ban đầu ' + fmtScore(pri0)
      + (scaled ? ', giảm dần vì tổng từ 22,5 trở lên' : ', cộng đủ vì tổng dưới 22,5')
      + ') = ' + fmtScore(total);
    const totalSub = hs >= 1 && hs <= 3
      ? '(' + fmtScore(m[hs - 1]) + ' × 2 + ' + m.filter((_, i) => i !== hs - 1).map(fmtScore).join(' + ') + ') × 3 ÷ 4'
      : fmtScore(m[0]) + ' + ' + fmtScore(m[1]) + ' + ' + fmtScore(m[2]);
    M2.renderResult($('dt-out'), {
      label: 'Điểm xét tuyển',
      value: fmtScore(total),
      pctLine,
      rows: [
        { label: 'Tổng điểm 3 môn (thang 30)', value: fmtScore(total30) },
        { label: 'Điểm ưu tiên ban đầu (khu vực + đối tượng)', value: fmtScore(pri0) },
        { label: 'Điểm ưu tiên thực tế', value: fmtScore(pri) },
      ],
      steps: [
        { label: 'Tổng điểm 3 môn (thang 30)', sub: totalSub, amount: fmtScore(total30) },
        { label: 'Điểm ưu tiên ban đầu', sub: kvShort + ' + ' + dtShort, amount: fmtScore(pri0) },
        { label: 'Điểm ưu tiên thực tế', sub: scaled ? '[(30 − ' + fmtScore(total30) + ') ÷ 7,5] × ' + fmtScore(pri0) : 'Cộng đủ vì tổng điểm dưới 22,5', amount: fmtScore(pri) },
        { label: 'Điểm xét tuyển', sub: fmtScore(total30) + ' + ' + fmtScore(pri), amount: fmtScore(total) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép điểm xét tuyển đại học',
      shareTitle: 'Tính điểm thi THPT',
      image: {
        title: 'ĐIỂM XÉT TUYỂN ĐẠI HỌC',
        file: 'tinh-diem-thi-thpt-dai-hoc.png',
        heroLabel: 'Điểm xét tuyển',
        heroValue: fmtScore(total),
        pctLine,
        rows: [
          ['Tổng điểm 3 môn (thang 30)', fmtScore(total30), false],
          ['Điểm ưu tiên ban đầu', fmtScore(pri0), false],
          ['Điểm ưu tiên thực tế', fmtScore(pri), false],
          ['Điểm xét tuyển', fmtScore(total), true],
        ],
      },
    }, stepsState);
    sticky.update('Điểm xét tuyển', fmtScore(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (mode === 'tn') {
      const examIds = ['van', 'toan', 'tc1', 'tc2'];
      const examLabels = ['Ngữ văn', 'Toán', 'Môn tự chọn 1', 'Môn tự chọn 2'];
      const scores = [];
      for (let i = 0; i < examIds.length; i++) {
        const v = readExam(examIds[i]);
        if (v === null) continue; // Ô bỏ trống = môn được miễn, không tính, không báo lỗi.
        if (!(v >= 0 && v <= 10)) {
          if (showErrors) {
            markErr($('dt-' + examIds[i]), 'Ô ' + examLabels[i] + ' chưa đúng — nhập điểm từ 0 đến 10, ví dụ 7,5.');
            focusEl($('dt-' + examIds[i]));
          }
          M2.renderEmpty($('dt-out'), 'Nhập ít nhất 1 môn thi để xem điểm xét tốt nghiệp.');
          return false;
        }
        scores.push(v);
      }
      if (!scores.length) {
        if (showErrors) {
          markErr($('dt-van'), 'Chưa có môn thi nào — nhập ít nhất 1 môn (môn được miễn thì bỏ trống).');
          focusEl($('dt-van'));
        }
        M2.renderEmpty($('dt-out'), 'Nhập ít nhất 1 môn thi để xem điểm xét tốt nghiệp.');
        return false;
      }
      const yearIds = ['l10', 'l11', 'l12'];
      const yearLabels = ['ĐTB lớp 10', 'ĐTB lớp 11', 'ĐTB lớp 12'];
      const years = [];
      for (let i = 0; i < yearIds.length; i++) {
        const v = parseNum($('dt-' + yearIds[i]).value);
        if (!(v >= 0 && v <= 10)) {
          if (showErrors) {
            markErr($('dt-' + yearIds[i]), 'Ô ' + yearLabels[i] + ' chưa đúng — nhập điểm từ 0 đến 10, ví dụ 7,5.');
            focusEl($('dt-' + yearIds[i]));
          }
          M2.renderEmpty($('dt-out'), 'Nhập ít nhất 1 môn thi để xem điểm xét tốt nghiệp.');
          return false;
        }
        years.push(v);
      }
      const kk = parseFloat($('dt-kk').value) || 0;
      const ut = parseFloat($('dt-ut').value) || 0;
      renderTN(scores, years[0], years[1], years[2], kk, ut);
      return true;
    }
    const dhIds = ['m1', 'm2', 'm3'];
    const dhLabels = ['Môn 1', 'Môn 2', 'Môn 3'];
    const m = [];
    for (let i = 0; i < dhIds.length; i++) {
      const el = $('dt-' + dhIds[i]);
      const raw = String(el.value == null ? '' : el.value).trim();
      if (raw === '') {
        if (showErrors) {
          markErr(el, 'Ô ' + dhLabels[i] + ' chưa đúng — nhập điểm từ 0 đến 10, ví dụ 8.');
          focusEl(el);
        }
        M2.renderEmpty($('dt-out'), 'Nhập đủ điểm 3 môn để xem điểm xét tuyển.');
        return false;
      }
      const v = parseNum(raw);
      if (!(v >= 0 && v <= 10)) {
        if (showErrors) {
          markErr(el, 'Ô ' + dhLabels[i] + ' chưa đúng — nhập điểm từ 0 đến 10, ví dụ 8.');
          focusEl(el);
        }
        M2.renderEmpty($('dt-out'), 'Nhập đủ điểm 3 môn để xem điểm xét tuyển.');
        return false;
      }
      m.push(v);
    }
    const hs = parseInt($('dt-hs').value, 10) || 0;
    const kv = parseFloat($('dt-kv').value) || 0;
    const dt = parseFloat($('dt-dt').value) || 0;
    renderDH(m, hs, kv, dt);
    return true;
  }

  // Đổi tab: đổi cả pane nhập, note dưới layout và kết quả (tính lại
  // ngay với số của tab đó, mỗi tab giữ số riêng của mình).
  function setMode(k) {
    mode = k;
    $('dt-tab-tn').classList.toggle('m2-toggle-active', k === 'tn');
    $('dt-tab-dh').classList.toggle('m2-toggle-active', k === 'dh');
    $('dt-pane-tn').style.display = k === 'tn' ? '' : 'none';
    $('dt-pane-dh').style.display = k === 'dh' ? '' : 'none';
    $('dt-note-tn').style.display = k === 'tn' ? '' : 'none';
    $('dt-note-dh').style.display = k === 'dh' ? '' : 'none';
    clearErrs(root);
    tryRender(true);
  }
  $('dt-tab-tn').addEventListener('click', function () { setMode('tn'); });
  $('dt-tab-dh').addEventListener('click', function () { setMode('dh'); });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dt-van', 'dt-toan', 'dt-tc1', 'dt-tc2', 'dt-l10', 'dt-l11', 'dt-l12', 'dt-kk', 'dt-ut',
   'dt-m1', 'dt-m2', 'dt-m3', 'dt-hs', 'dt-kv', 'dt-dt'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
