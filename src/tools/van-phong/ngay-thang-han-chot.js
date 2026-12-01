// Tính ngày tháng & hạn chót — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 3 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết
// định ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ
// kết quả (mẫu tab nội bộ như phan-tram). Tính trực tiếp khi nhập,
// không nút Tính / Đặt lại / Điền ví dụ; ví dụ tính sẵn thành link chữ
// "Điền vào công cụ ↑" trong tab Cộng / trừ ngày. Thẻ kết quả, bảng
// từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2. Công thức giữ
// nguyên trong init(), không thêm vào money-formulas.js.
export const meta = {
  id: 'ngay-thang-han-chot',
  name: 'Tính ngày tháng & hạn chót',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Khoảng cách giữa hai ngày, cộng/trừ ngày vào một ngày, và đếm ngược tới hạn chót.',
  keywords: 'tính ngày, cộng ngày, đếm ngược hạn chót, khoảng cách ngày, date calculator',
  icon: '⏳',
  seoTitle: 'Tính ngày tháng & hạn chót — cộng ngày, đếm ngược deadline',
  seoDesc: 'Tính khoảng cách giữa hai ngày, cộng hoặc trừ N ngày vào một ngày (kèm thứ trong tuần), và đếm ngược tới hạn chót của bạn.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="nt-tab-diff">Khoảng cách 2 ngày</button>
      <button type="button" class="tab" id="nt-tab-add">Cộng / trừ ngày</button>
      <button type="button" class="tab" id="nt-tab-count">Đếm ngược hạn chót</button>
    </div>
  </div>

  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="nt-pane-diff">
        <div class="m2-row2">
          <div class="field m2-field"><label for="nt-d1">Ngày thứ nhất</label><input id="nt-d1" class="m2-num" type="date"></div>
          <div class="field m2-field"><label for="nt-d2">Ngày thứ hai</label><input id="nt-d2" class="m2-num" type="date"></div>
        </div>
      </div>

      <div id="nt-pane-add" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field"><label for="nt-base">Ngày gốc</label><input id="nt-base" class="m2-num" type="date"></div>
          <div class="field m2-field"><label for="nt-n">Cộng / trừ bao nhiêu ngày (số âm = trừ)</label><input id="nt-n" class="m2-num" type="number" step="1" value="30"></div>
        </div>
        <p class="note">Ví dụ: 01/01/2026 cộng 30 ngày = 31/01/2026, thứ bảy. <button type="button" class="m2-example-link" id="nt-example">Điền vào công cụ ↑</button></p>
      </div>

      <div id="nt-pane-count" style="display:none">
        <div class="field m2-field"><label for="nt-deadline">Hạn chót</label><input id="nt-deadline" class="m2-num" type="date"></div>
      </div>
    </div>
    <div class="m2-result-card" id="nt-result-card">
      <div id="nt-out"></div>
    </div>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Number(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (s => { const v = parseFloat(String(s == null ? '' : s).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; });
  const todayISO = U.todayISO || (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('nt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('nt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

  function parseISO(v) { if (!v) return null; const d = new Date(v + 'T00:00:00'); return isNaN(d) ? null : d; }
  function fmtDate(d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function dayDiff(a, b) { return Math.round((b - a) / 86400000); }

  const today = todayISO();
  $('nt-d1').value = today;
  $('nt-d2').value = today;
  $('nt-base').value = today;
  $('nt-deadline').value = today;

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 'diff';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('nt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tính ngày tháng',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('nt-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab 1: khoảng cách giữa hai ngày
  function renderDiff(showErrors) {
    const a = parseISO($('nt-d1').value), b = parseISO($('nt-d2').value);
    if (!a) {
      if (showErrors) {
        markErr($('nt-d1'), 'Ô Ngày thứ nhất chưa đúng — hãy chọn ngày thứ nhất.');
        focusEl($('nt-d1'));
      }
      M2.renderEmpty($('nt-out'), 'Chọn đủ hai ngày để tính khoảng cách.');
      return false;
    }
    if (!b) {
      if (showErrors) {
        markErr($('nt-d2'), 'Ô Ngày thứ hai chưa đúng — hãy chọn ngày thứ hai.');
        focusEl($('nt-d2'));
      }
      M2.renderEmpty($('nt-out'), 'Chọn đủ hai ngày để tính khoảng cách.');
      return false;
    }
    const days = Math.abs(dayDiff(a, b));
    const weeks = Math.floor(days / 7), remDays = days % 7;
    const months = Math.abs((b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()));
    const weekStr = fmtNum(weeks) + ' tuần' + (remDays ? ' ' + fmtNum(remDays) + ' ngày lẻ' : '') + ' (' + (days / 7).toFixed(1) + ' tuần)';
    showResult({
      label: 'Khoảng cách',
      value: fmtNum(days) + ' ngày',
      rows: [
        { label: 'Quy ra tuần', value: weekStr },
        { label: 'Chênh lệch tháng dương lịch', value: fmtNum(months) + ' tháng' },
        { label: 'Ngày 1 là', value: fmtDate(a) + ', ' + WEEKDAYS[a.getDay()] },
        { label: 'Ngày 2 là', value: fmtDate(b) + ', ' + WEEKDAYS[b.getDay()] },
      ],
      steps: [
        { label: 'Khoảng cách', sub: fmtDate(b) + ' − ' + fmtDate(a), amount: fmtNum(days) + ' ngày' },
        { label: 'Quy ra tuần', sub: fmtNum(days) + ' ngày ÷ 7', amount: weekStr },
        { label: 'Chênh lệch tháng dương lịch', sub: fmtDate(a) + ' → ' + fmtDate(b), amount: fmtNum(months) + ' tháng' },
      ],
      copyText: 'Khoảng cách ' + fmtDate(a) + ' (' + WEEKDAYS[a.getDay()] + ') đến ' + fmtDate(b) + ' (' + WEEKDAYS[b.getDay()] + '): ' + fmtNum(days) + ' ngày · ' + weekStr + ' · Chênh ' + fmtNum(months) + ' tháng',
      copyMsg: 'Đã chép kết quả tính ngày tháng',
      shareTitle: 'Tính ngày tháng & hạn chót',
      image: {
        title: 'TÍNH NGÀY THÁNG & HẠN CHÓT',
        file: 'ngay-thang-han-chot.png',
        heroLabel: 'Khoảng cách',
        heroValue: fmtNum(days) + ' ngày',
        rows: [
          ['Quy ra tuần', weekStr, false],
          ['Chênh lệch tháng dương lịch', fmtNum(months) + ' tháng', false],
          ['Ngày 1 là', fmtDate(a) + ', ' + WEEKDAYS[a.getDay()], false],
          ['Ngày 2 là', fmtDate(b) + ', ' + WEEKDAYS[b.getDay()], false],
          ['Khoảng cách', fmtNum(days) + ' ngày', true],
        ],
      },
    }, 'Khoảng cách', fmtNum(days) + ' ngày');
    return true;
  }

  // Tab 2: cộng / trừ ngày vào một ngày
  function renderAdd(showErrors) {
    const base = parseISO($('nt-base').value);
    if (!base) {
      if (showErrors) {
        markErr($('nt-base'), 'Ô Ngày gốc chưa đúng — hãy chọn ngày gốc.');
        focusEl($('nt-base'));
      }
      M2.renderEmpty($('nt-out'), 'Chọn ngày gốc để cộng hoặc trừ ngày.');
      return false;
    }
    const n = Math.floor(parseNum($('nt-n').value));
    const out = new Date(base);
    out.setDate(out.getDate() + n);
    const sign = n >= 0 ? '+' : '−';
    const calcStr = fmtDate(base) + ' ' + sign + ' ' + fmtNum(Math.abs(n)) + ' ngày';
    const resultStr = fmtDate(out) + ', ' + WEEKDAYS[out.getDay()];
    showResult({
      label: 'Kết quả',
      value: fmtDate(out) + ' — ' + WEEKDAYS[out.getDay()],
      rows: [
        { label: 'Phép tính', value: calcStr },
        { label: 'Ngày gốc là', value: fmtDate(base) + ', ' + WEEKDAYS[base.getDay()] },
      ],
      steps: [
        { label: 'Ngày gốc', sub: '', amount: fmtDate(base) + ', ' + WEEKDAYS[base.getDay()] },
        { label: 'Cộng / trừ', sub: sign + ' ' + fmtNum(Math.abs(n)) + ' ngày', amount: calcStr },
        { label: 'Kết quả', sub: '', amount: resultStr },
      ],
      copyText: calcStr + ' = ' + resultStr,
      copyMsg: 'Đã chép kết quả tính ngày tháng',
      shareTitle: 'Tính ngày tháng & hạn chót',
      image: {
        title: 'TÍNH NGÀY THÁNG & HẠN CHÓT',
        file: 'ngay-thang-han-chot.png',
        heroLabel: 'Kết quả',
        heroValue: fmtDate(out) + ' — ' + WEEKDAYS[out.getDay()],
        rows: [
          ['Ngày gốc', fmtDate(base) + ', ' + WEEKDAYS[base.getDay()], false],
          ['Phép tính', calcStr, false],
          ['Kết quả', resultStr, true],
        ],
      },
    }, 'Kết quả', fmtDate(out));
    return true;
  }

  // Tab 3: đếm ngược tới hạn chót
  function renderCount(showErrors) {
    const dl = parseISO($('nt-deadline').value);
    if (!dl) {
      if (showErrors) {
        markErr($('nt-deadline'), 'Ô Hạn chót chưa đúng — hãy chọn hạn chót.');
        focusEl($('nt-deadline'));
      }
      M2.renderEmpty($('nt-out'), 'Chọn hạn chót để đếm ngược.');
      return false;
    }
    const now = new Date();
    const todayD = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const left = dayDiff(todayD, dl);
    const dlStr = fmtDate(dl) + ', ' + WEEKDAYS[dl.getDay()];
    if (left > 0) {
      showResult({
        label: 'Còn lại',
        value: fmtNum(left) + ' ngày',
        rows: [
          { label: 'Hạn chót', value: dlStr + ' — tức ' + (left / 7).toFixed(1) + ' tuần nữa' },
        ],
        steps: [
          { label: 'Hôm nay', sub: '', amount: fmtDate(todayD) + ', ' + WEEKDAYS[todayD.getDay()] },
          { label: 'Hạn chót', sub: '', amount: dlStr },
          { label: 'Còn lại', sub: dlStr + ' − hôm nay', amount: fmtNum(left) + ' ngày' },
        ],
        copyText: 'Còn ' + fmtNum(left) + ' ngày tới hạn chót ' + dlStr + ' (tức ' + (left / 7).toFixed(1) + ' tuần nữa)',
        copyMsg: 'Đã chép kết quả tính ngày tháng',
        shareTitle: 'Tính ngày tháng & hạn chót',
        image: {
          title: 'TÍNH NGÀY THÁNG & HẠN CHÓT',
          file: 'ngay-thang-han-chot.png',
          heroLabel: 'Còn lại',
          heroValue: fmtNum(left) + ' ngày',
          rows: [
            ['Hôm nay', fmtDate(todayD) + ', ' + WEEKDAYS[todayD.getDay()], false],
            ['Hạn chót', dlStr, false],
            ['Còn lại', fmtNum(left) + ' ngày', true],
          ],
        },
      }, 'Còn lại', fmtNum(left) + ' ngày');
    } else if (left === 0) {
      showResult({
        label: 'Hạn chót',
        value: 'Hôm nay là hạn chót!',
        rows: [
          { label: 'Ngày', value: dlStr },
        ],
        copyText: 'Hôm nay (' + dlStr + ') là hạn chót!',
        copyMsg: 'Đã chép kết quả tính ngày tháng',
        shareTitle: 'Tính ngày tháng & hạn chót',
        image: {
          title: 'TÍNH NGÀY THÁNG & HẠN CHÓT',
          file: 'ngay-thang-han-chot.png',
          heroLabel: 'Hạn chót',
          heroValue: 'Hôm nay là hạn chót!',
          rows: [
            ['Ngày', dlStr, false],
            ['Còn lại', '0 ngày', true],
          ],
        },
      }, 'Hạn chót', 'Hôm nay');
    } else {
      showResult({
        label: 'Đã qua hạn',
        value: fmtNum(-left) + ' ngày',
        rows: [
          { label: 'Hạn chót', value: dlStr },
        ],
        steps: [
          { label: 'Hôm nay', sub: '', amount: fmtDate(todayD) + ', ' + WEEKDAYS[todayD.getDay()] },
          { label: 'Hạn chót', sub: '', amount: dlStr },
          { label: 'Đã qua hạn', sub: 'Hôm nay − ' + dlStr, amount: fmtNum(-left) + ' ngày' },
        ],
        copyText: 'Đã qua hạn chót ' + dlStr + ' được ' + fmtNum(-left) + ' ngày',
        copyMsg: 'Đã chép kết quả tính ngày tháng',
        shareTitle: 'Tính ngày tháng & hạn chót',
        image: {
          title: 'TÍNH NGÀY THÁNG & HẠN CHÓT',
          file: 'ngay-thang-han-chot.png',
          heroLabel: 'Đã qua hạn',
          heroValue: fmtNum(-left) + ' ngày',
          rows: [
            ['Hôm nay', fmtDate(todayD) + ', ' + WEEKDAYS[todayD.getDay()], false],
            ['Hạn chót', dlStr, false],
            ['Đã qua hạn', fmtNum(-left) + ' ngày', true],
          ],
        },
      }, 'Đã qua hạn', fmtNum(-left) + ' ngày');
    }
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 'diff') return renderDiff(showErrors);
    if (activeTab === 'add') return renderAdd(showErrors);
    return renderCount(showErrors);
  }

  const tabs = [['nt-tab-diff', 'nt-pane-diff', 'diff'], ['nt-tab-add', 'nt-pane-add', 'add'], ['nt-tab-count', 'nt-pane-count', 'count']];
  tabs.forEach(([tabId, paneId, key]) => {
    $(tabId).addEventListener('click', () => {
      if (activeTab === key) return;
      activeTab = key;
      tabs.forEach(([t, p, k]) => {
        $(t).classList.toggle('tab-active', k === key);
        $(p).style.display = k === key ? '' : 'none';
      });
      tryRender(true);
    });
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['nt-d1', 'nt-d2', 'nt-base', 'nt-n', 'nt-deadline'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('nt-example').addEventListener('click', function () {
    activeTab = 'add';
    tabs.forEach(([t, p, k]) => {
      $(t).classList.toggle('tab-active', k === 'add');
      $(p).style.display = k === 'add' ? '' : 'none';
    });
    $('nt-base').value = '2026-01-01';
    $('nt-n').value = '30';
    ['nt-base', 'nt-n'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  tryRender(true);
}
