// Tính tuổi & đếm ngược sinh nhật — tuổi chính xác, số ngày đã sống, sinh nhật tới, con giáp.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi đổi ngày, không nút
// Tính / Đặt lại; thẻ kết quả, 3 nút, thanh dính đáy dùng chung qua UH.m2.
// Công thức giữ trong init(), KHÔNG thêm vào money-formulas.js.
// Lệch đã khai báo so với bản gốc: bản gốc báo lỗi bằng <p class="error">
// trong khối out; bản M2 báo lỗi theo từng ô bằng UH.markFieldError + thẻ
// kết quả trống (renderEmpty) — câu chữ lỗi giữ nguyên văn.
export const meta = {
  id: 'tuoi-sinh-nhat',
  name: 'Tính tuổi & đếm ngược sinh nhật',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập ngày sinh để biết tuổi chính xác (năm/tháng/ngày), số ngày đã sống, còn bao nhiêu ngày tới sinh nhật, và tuổi con giáp.',
  keywords: 'tính tuổi, đếm ngược sinh nhật, bao nhiêu tuổi, ngày đã sống, con giáp',
  icon: '🎂',
  seoTitle: 'Tính tuổi & đếm ngược sinh nhật — Bao nhiêu ngày tới sinh nhật',
  seoDesc: 'Tính tuổi chính xác theo năm/tháng/ngày, số ngày đã sống và đếm ngược tới sinh nhật tiếp theo. Miễn phí, tính ngay trên trình duyệt.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập ngày sinh, biết ngay tuổi chính xác và còn bao lâu tới sinh nhật.</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="tsn-birth">Ngày sinh</label>
          <input id="tsn-birth" class="m2-num" type="date" value="2000-01-01">
        </div>
        <div class="field m2-field">
          <label for="tsn-today">Tính tới ngày (để trống = hôm nay)</label>
          <input id="tsn-today" class="m2-num" type="date">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tsn-result-card">
      <div id="tsn-out"></div>
    </div>
  </div>
  <p class="note">Tuổi tính theo dương lịch. Con giáp tính theo năm sinh dương lịch.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tsn-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tsn-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const CHI = ['Tý (Chuột)', 'Sửu (Trâu)', 'Dần (Hổ)', 'Mão (Mèo)', 'Thìn (Rồng)', 'Tỵ (Rắn)', 'Ngọ (Ngựa)', 'Mùi (Dê)', 'Thân (Khỉ)', 'Dậu (Gà)', 'Tuất (Chó)', 'Hợi (Heo)'];

  function parseDate(v) {
    const p = v.split('-').map(Number);
    if (p.length !== 3 || p.some(isNaN)) return null;
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function fmtShort(d) {
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tsn-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tuổi & sinh nhật',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const birth = parseDate($('tsn-birth').value);
    const today = $('tsn-today').value ? parseDate($('tsn-today').value) : new Date();
    if (!birth || isNaN(birth.getTime())) {
      if (showErrors) {
        markErr($('tsn-birth'), 'Vui lòng chọn ngày sinh hợp lệ.');
        focusEl($('tsn-birth'));
      }
      M2.renderEmpty($('tsn-out'), 'Chọn ngày sinh để xem tuổi và sinh nhật tiếp theo.');
      return false;
    }
    if (!today || isNaN(today.getTime())) {
      if (showErrors) {
        markErr($('tsn-today'), 'Ngày tính tới không hợp lệ.');
        focusEl($('tsn-today'));
      }
      M2.renderEmpty($('tsn-out'), 'Chọn ngày sinh để xem tuổi và sinh nhật tiếp theo.');
      return false;
    }
    today.setHours(0, 0, 0, 0);
    if (birth > today) {
      if (showErrors) {
        markErr($('tsn-birth'), 'Ngày sinh nằm sau ngày tính tới. Kiểm tra lại nhé.');
        focusEl($('tsn-birth'));
      }
      M2.renderEmpty($('tsn-out'), 'Chọn ngày sinh để xem tuổi và sinh nhật tiếp theo.');
      return false;
    }

    // Tuổi năm/tháng/ngày.
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) { years -= 1; months += 12; }

    const livedDays = Math.floor((today - birth) / 86400000);
    const livedHours = livedDays * 24;

    // Sinh nhật tiếp theo.
    let next = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (next < today) next = new Date(today.getFullYear() + 1, birth.getMonth(), birth.getDate());
    // Sinh 29/2: năm không nhuận thì tính là 28/2.
    if (birth.getMonth() === 1 && birth.getDate() === 29 && next.getMonth() !== 1) {
      next = new Date(next.getFullYear(), 1, 28);
    }
    const toNext = Math.ceil((next - today) / 86400000);
    const chi = CHI[((birth.getFullYear() + 8) % 12 + 12) % 12];
    const nextStr = next.getDate() + '/' + (next.getMonth() + 1) + '/' + next.getFullYear();
    const ageText = years + ' tuổi ' + months + ' tháng ' + days + ' ngày';
    const nextText = nextStr + ' — còn ' + fmtNum(toNext) + ' ngày nữa' + (toNext === 0 ? ' (hôm nay là sinh nhật! 🎉)' : '');

    lastCopyText = 'Sinh ' + fmtShort(birth) + ' · Tuổi chính xác: ' + ageText
      + ' · Số ngày đã sống: ' + fmtNum(livedDays) + ' ngày (' + fmtNum(livedHours) + ' giờ)'
      + ' · Sinh nhật tiếp theo: ' + nextText
      + ' · Tuổi con giáp: ' + chi;
    M2.renderResult($('tsn-out'), {
      label: 'Tuổi chính xác',
      value: ageText,
      pctLine: 'Sinh ' + fmtShort(birth) + ' · Tính tới ' + fmtShort(today),
      rows: [
        { label: 'Số ngày đã sống', value: fmtNum(livedDays) + ' ngày (' + fmtNum(livedHours) + ' giờ)' },
        { label: 'Sinh nhật tiếp theo', value: nextText },
        { label: 'Tuổi con giáp', value: chi },
      ],
      steps: [
        { label: 'Ngày sinh', sub: '', amount: fmtShort(birth) },
        { label: 'Tuổi chính xác', sub: 'Tính tới ' + fmtShort(today), amount: ageText },
        { label: 'Số ngày đã sống', sub: 'Tính tới ngày − ngày sinh', amount: fmtNum(livedDays) + ' ngày' },
        { label: 'Sinh nhật tiếp theo', sub: 'Còn ' + fmtNum(toNext) + ' ngày nữa', amount: nextStr },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tuổi & sinh nhật',
      shareTitle: 'Tính tuổi & đếm ngược sinh nhật',
      image: {
        title: 'TUỔI & SINH NHẬT',
        file: 'tuoi-sinh-nhat.png',
        heroLabel: 'Tuổi chính xác',
        heroValue: ageText,
        pctLine: 'Sinh ' + fmtShort(birth) + ' · Tính tới ' + fmtShort(today),
        rows: [
          ['Ngày sinh', fmtShort(birth), false],
          ['Số ngày đã sống', fmtNum(livedDays) + ' ngày', false],
          ['Sinh nhật tiếp theo', nextStr + ' (còn ' + fmtNum(toNext) + ' ngày)', false],
          ['Tuổi chính xác', ageText, true],
        ],
      },
    }, stepsState);
    sticky.update('Tuổi', ageText);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tsn-birth', 'tsn-today'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
