// Tính giờ chấm công — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng giờ làm từng ngày đặt dưới bố cục 2 cột (rộng
// hết khung 1120px). Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'cham-cong',
  name: 'Tính giờ chấm công',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Cộng giờ làm từ bảng chấm công nhiều ngày, trừ giờ nghỉ trưa, so với chuẩn 8 giờ/ngày.',
  keywords: 'chấm công, tính giờ làm, giờ công, timesheet, giờ thiếu thừa',
  icon: '🕐',
  seoTitle: 'Tính giờ chấm công — tổng giờ làm & giờ thiếu/thừa',
  seoDesc: 'Nhập giờ vào — giờ ra nhiều ngày, tự trừ giờ nghỉ trưa và tính tổng giờ làm, giờ thiếu hoặc thừa so với chuẩn 8 giờ/ngày.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="cc-lines">Bảng chấm công (mỗi dòng 1 ngày: giờ vào-giờ ra)</label>
          <textarea id="cc-lines" rows="6" placeholder="08:00-17:30&#10;08:05-17:45&#10;08:00-12:00"></textarea>
          <p class="hint">Mỗi dòng một ngày, dạng giờ vào-giờ ra, ví dụ 08:00-17:30.</p>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="cc-lunch">Trừ giờ nghỉ trưa mỗi ngày (giờ)</label>
            <input id="cc-lunch" class="m2-num" type="number" min="0" max="4" step="0.5" value="1" inputmode="decimal">
          </div>
          <div class="field m2-field">
            <label for="cc-standard">Chuẩn giờ làm / ngày (giờ)</label>
            <input id="cc-standard" class="m2-num" type="number" min="1" max="12" step="0.5" value="8" inputmode="decimal">
          </div>
        </div>
        <p class="muted">Ví dụ: 3 ngày 08:00-17:30, 08:05-17:45, 08:00-12:00; trừ trưa 1 giờ, chuẩn 8 giờ/ngày. <button type="button" class="m2-example-link" id="cc-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="cc-result-card">
      <div id="cc-out"></div>
    </div>
  </div>
  <div id="cc-schedule"></div>
  <p class="note">Ngày làm dưới 5 giờ (ví dụ chỉ làm buổi sáng) sẽ không bị trừ giờ nghỉ trưa.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Number(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (s => { const v = parseFloat(String(s == null ? '' : s).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; });
  // Giữ đúng cách hiển thị số của bản gốc (tối đa 2 chữ số thập phân,
  // không ép đủ 2 chữ số): UH.fmtNum mặc định 0 chữ số thập phân.
  const fmtDec = (n, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n);
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('cc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('cc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('cc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả chấm công',
  });

  function toMin(t) {
    const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = +m[1], mi = +m[2];
    if (h > 23 || mi > 59) return null;
    return h * 60 + mi;
  }
  function fmtH(mins) {
    const sign = mins < 0 ? '-' : '';
    const a = Math.abs(mins);
    return sign + Math.floor(a / 60) + ' giờ ' + String(Math.round(a % 60)).padStart(2, '0') + ' phút';
  }

  function render(o) {
    const heroValue = fmtH(o.totalWork) + ' (' + (o.totalWork / 60).toFixed(2) + ' giờ)';
    const diffWord = o.diff >= 0 ? 'Thừa' : 'Thiếu';
    const pctLine = 'Chuẩn ' + fmtNum(o.rows.length) + ' ngày × ' + fmtDec(o.standard / 60) + ' giờ · ' + diffWord + ' ' + fmtH(Math.abs(o.diff));
    lastCopyText = 'Chấm công: Tổng giờ làm thực tế ' + heroValue
      + ' · Chuẩn ' + fmtNum(o.rows.length) + ' ngày × ' + fmtDec(o.standard / 60) + ' giờ: ' + fmtH(o.expected)
      + ' · ' + diffWord + ' so với chuẩn ' + fmtH(Math.abs(o.diff))
      + (o.bad ? ' · Dòng không đọc được: ' + fmtNum(o.bad) + ' dòng' : '');
    const rows = [
      { label: 'Chuẩn ' + fmtNum(o.rows.length) + ' ngày × ' + fmtDec(o.standard / 60) + ' giờ', value: fmtH(o.expected) },
      { label: diffWord + ' so với chuẩn', value: fmtH(Math.abs(o.diff)) },
    ];
    if (o.bad) rows.push({ label: 'Dòng không đọc được (đã bỏ qua)', value: fmtNum(o.bad) + ' dòng' });
    const steps = o.rows.map(function (r) {
      return {
        label: 'Ngày ' + r.day + ' — ' + r.line,
        sub: 'Giờ làm ' + fmtH(r.gross) + (r.lunchCut ? ' − nghỉ trưa ' + fmtDec(r.lunchCut / 60) + ' giờ' : ' (dưới 5 giờ, không trừ trưa)'),
        amount: fmtH(r.work),
      };
    });
    M2.renderResult($('cc-out'), {
      label: 'Tổng giờ làm thực tế',
      value: heroValue,
      pctLine,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả chấm công',
      shareTitle: 'Tính giờ chấm công',
      image: {
        title: 'GIỜ CHẤM CÔNG',
        file: 'cham-cong.png',
        heroLabel: 'Tổng giờ làm thực tế',
        heroValue,
        pctLine,
        rows: [
          ['Chuẩn ' + fmtNum(o.rows.length) + ' ngày × ' + fmtDec(o.standard / 60) + ' giờ', fmtH(o.expected), false],
          [diffWord + ' so với chuẩn', fmtH(Math.abs(o.diff)), true],
        ],
      },
    }, stepsState);
    sticky.update('Tổng giờ làm', heroValue);
    // Bảng giờ làm từng ngày: đặt dưới bố cục 2 cột (mẫu bảng lịch trả
    // nợ của lai-vay), giữ nguyên từng cột và câu chữ của bản gốc.
    let html = '<h3 class="m2-schedule-title">Giờ làm từng ngày</h3>'
      + '<p class="m2-schedule-hint">Bảng có 4 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Ngày</th><th>Giờ vào — ra</th><th>Giờ làm</th><th>Thừa / thiếu</th></tr></thead><tbody>';
    o.rows.forEach(function (r) {
      html += '<tr><td>Ngày ' + r.day + '</td><td>' + r.line + '</td><td>' + fmtH(r.work) + '</td><td>' + (r.diff >= 0 ? '+' : '−') + fmtH(Math.abs(r.diff)) + '</td></tr>';
    });
    html += '</tbody></table>';
    $('cc-schedule').innerHTML = html;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const lunch = Math.max(0, parseNum($('cc-lunch').value)) * 60;
    const standard = Math.max(0, parseNum($('cc-standard').value)) * 60;
    const lines = $('cc-lines').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    // Textarea trống: chỉ hiện thẻ trống, không báo đỏ (kể cả lần tính đầu).
    if (!lines.length) {
      M2.renderEmpty($('cc-out'), 'Nhập bảng chấm công để xem tổng giờ làm.');
      $('cc-schedule').innerHTML = '';
      return false;
    }
    const rows = [];
    let bad = 0, totalWork = 0;
    lines.forEach(function (line, i) {
      const parts = line.split(/[-–—~]/);
      if (parts.length !== 2) { bad++; return; }
      const a = toMin(parts[0]), b = toMin(parts[1]);
      if (a === null || b === null || b <= a) { bad++; return; }
      const gross = b - a;
      const lunchCut = gross >= 300 ? lunch : 0;
      const work = gross - lunchCut;
      totalWork += work;
      rows.push({ day: i + 1, line, gross, lunchCut, work, diff: work - standard });
    });
    if (!rows.length) {
      if (showErrors) {
        markErr($('cc-lines'), 'Không có dòng nào hợp lệ. Mỗi dòng dạng 08:00-17:30.');
        focusEl($('cc-lines'));
      }
      M2.renderEmpty($('cc-out'), 'Nhập bảng chấm công để xem tổng giờ làm.');
      $('cc-schedule').innerHTML = '';
      return false;
    }
    const expected = standard * rows.length;
    const diff = totalWork - expected;
    render({ rows, bad, totalWork, expected, diff, standard });
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['cc-lines', 'cc-lunch', 'cc-standard'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('cc-example').addEventListener('click', function () {
    $('cc-lines').value = '08:00-17:30\n08:05-17:45\n08:00-12:00';
    $('cc-lunch').value = '1';
    $('cc-standard').value = '8';
    ['cc-lines', 'cc-lunch', 'cc-standard'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
