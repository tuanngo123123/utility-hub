// Đếm ngày làm việc — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính.
// Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
// Logic đếm (cuối tuần, lễ, checkbox thứ 7) giữ nguyên trong init(),
// không thêm vào money-formulas.js.
export const meta = {
  id: 'dem-ngay-lam-viec',
  name: 'Đếm ngày làm việc',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Đếm số ngày làm việc giữa hai ngày, trừ cuối tuần và ngày nghỉ lễ bạn nhập thêm.',
  keywords: 'đếm ngày làm việc, ngày công, trừ cuối tuần, ngày nghỉ lễ, working days',
  icon: '📅',
  seoTitle: 'Đếm ngày làm việc — trừ thứ 7, chủ nhật & ngày lễ',
  seoDesc: 'Tính số ngày làm việc giữa hai ngày bất kỳ, tự trừ thứ 7, chủ nhật và các ngày nghỉ lễ bạn nhập thêm.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dnl-start">Ngày bắt đầu</label>
            <input id="dnl-start" class="m2-num" type="date">
          </div>
          <div class="field m2-field">
            <label for="dnl-end">Ngày kết thúc</label>
            <input id="dnl-end" class="m2-num" type="date">
          </div>
        </div>
        <div class="field m2-field"><label><input id="dnl-sat" type="checkbox"> Thứ 7 vẫn tính là ngày làm việc (chỉ trừ chủ nhật)</label></div>
        <div class="field m2-field"><label for="dnl-holidays">Ngày nghỉ lễ cần trừ thêm (mỗi dòng 1 ngày, dạng 01/05/2026 hoặc 2026-05-01)</label><textarea id="dnl-holidays" rows="3" placeholder="01/05/2026&#10;02/09/2026"></textarea></div>
      </div>
    </div>
    <div class="m2-result-card" id="dnl-result-card">
      <div id="dnl-out"></div>
    </div>
  </div>
  <p class="note">Ví dụ kiểm tra: từ 02/11/2026 (thứ hai) đến 06/11/2026 (thứ sáu) = 5 ngày làm việc. <button type="button" class="m2-example-link" id="dnl-example">Điền vào công cụ ↑</button></p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Number(n).toLocaleString('vi-VN'));
  const todayISO = U.todayISO || (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('dnl-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dnl-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dnl-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đếm ngày làm việc',
  });

  const startEl = $('dnl-start'), endEl = $('dnl-end'), satEl = $('dnl-sat'), holEl = $('dnl-holidays');
  startEl.value = todayISO();
  endEl.value = todayISO();

  function parseDay(s) {
    s = (s || '').trim();
    if (!s) return null;
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    return null;
  }
  function key(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fmtDate(d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }

  function countDays(start, end, satCounts, holidays) {
    let total = 0, weekend = 0, holidayHit = 0, work = 0;
    const cur = new Date(start);
    while (cur <= end) {
      total++;
      const dow = cur.getDay();
      const isWeekend = satCounts ? dow === 0 : (dow === 0 || dow === 6);
      if (isWeekend) weekend++;
      else if (holidays.has(key(cur))) holidayHit++;
      else work++;
      cur.setDate(cur.getDate() + 1);
    }
    return { total, weekend, holidayHit, work };
  }

  function render(start, end, satCounts, r) {
    const range = fmtDate(start) + ' → ' + fmtDate(end);
    const pctLine = range + ' · Tổng ' + fmtNum(r.total) + ' ngày';
    lastCopyText = 'Từ ' + fmtDate(start) + ' đến ' + fmtDate(end)
      + ' · Số ngày làm việc: ' + fmtNum(r.work) + ' ngày'
      + ' · Tổng số ngày trong khoảng: ' + fmtNum(r.total) + ' ngày'
      + ' · Ngày cuối tuần đã trừ: ' + fmtNum(r.weekend) + ' ngày'
      + ' · Ngày lễ đã trừ: ' + fmtNum(r.holidayHit) + ' ngày';
    M2.renderResult($('dnl-out'), {
      label: 'Số ngày làm việc',
      value: fmtNum(r.work) + ' ngày',
      pctLine,
      rows: [
        { label: 'Tổng số ngày trong khoảng', value: fmtNum(r.total) + ' ngày' },
        { label: 'Ngày cuối tuần đã trừ', value: fmtNum(r.weekend) + ' ngày' },
        { label: 'Ngày lễ đã trừ', value: fmtNum(r.holidayHit) + ' ngày' },
      ],
      steps: [
        { label: 'Tổng số ngày trong khoảng', sub: 'Từ ' + fmtDate(start) + ' đến ' + fmtDate(end), amount: fmtNum(r.total) + ' ngày' },
        { label: 'Ngày cuối tuần đã trừ', sub: satCounts ? 'Chỉ trừ chủ nhật (thứ 7 vẫn tính)' : 'Trừ thứ 7 và chủ nhật', amount: fmtNum(r.weekend) + ' ngày' },
        { label: 'Ngày lễ đã trừ', sub: '', amount: fmtNum(r.holidayHit) + ' ngày' },
        { label: 'Số ngày làm việc', sub: fmtNum(r.total) + ' − ' + fmtNum(r.weekend) + ' − ' + fmtNum(r.holidayHit), amount: fmtNum(r.work) + ' ngày' },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đếm ngày làm việc',
      shareTitle: 'Đếm ngày làm việc',
      image: {
        title: 'ĐẾM NGÀY LÀM VIỆC',
        file: 'dem-ngay-lam-viec.png',
        heroLabel: 'Số ngày làm việc',
        heroValue: fmtNum(r.work) + ' ngày',
        pctLine,
        rows: [
          ['Từ', fmtDate(start), false],
          ['Đến', fmtDate(end), false],
          ['Tổng số ngày', fmtNum(r.total) + ' ngày', false],
          ['Ngày cuối tuần đã trừ', fmtNum(r.weekend) + ' ngày', false],
          ['Ngày lễ đã trừ', fmtNum(r.holidayHit) + ' ngày', false],
          ['Số ngày làm việc', fmtNum(r.work) + ' ngày', true],
        ],
      },
    }, stepsState);
    sticky.update('Ngày làm việc', fmtNum(r.work) + ' ngày');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const emptyText = 'Chọn ngày bắt đầu và ngày kết thúc để đếm ngày làm việc.';
    const start = parseDay(startEl.value), end = parseDay(endEl.value);
    if (!start || !end) {
      if (showErrors) {
        if (!start) {
          markErr(startEl, 'Vui lòng chọn ngày bắt đầu.');
          focusEl(startEl);
        } else {
          markErr(endEl, 'Vui lòng chọn ngày kết thúc.');
          focusEl(endEl);
        }
      }
      M2.renderEmpty($('dnl-out'), emptyText);
      return false;
    }
    if (end < start) {
      if (showErrors) {
        markErr(endEl, 'Ngày kết thúc phải sau ngày bắt đầu.');
        focusEl(endEl);
      }
      M2.renderEmpty($('dnl-out'), emptyText);
      return false;
    }
    const satCounts = satEl.checked;
    const holidays = new Set();
    holEl.value.split('\n').forEach(line => { const d = parseDay(line); if (d) holidays.add(key(d)); });
    render(start, end, satCounts, countDays(start, end, satCounts, holidays));
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dnl-start', 'dnl-end', 'dnl-sat', 'dnl-holidays'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('dnl-example').addEventListener('click', function () {
    startEl.value = '2026-11-02';
    endEl.value = '2026-11-06';
    satEl.checked = false;
    holEl.value = '';
    ['dnl-start', 'dnl-end', 'dnl-sat', 'dnl-holidays'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
