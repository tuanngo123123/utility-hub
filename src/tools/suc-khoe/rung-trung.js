// Tính ngày rụng trứng và khoảng dễ thụ thai từ ngày đầu kỳ kinh gần nhất.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; ngày đầu kỳ kinh mặc định là hôm nay. Công thức
// giữ trong init() (không có trong M2_CALC); thẻ kết quả, bảng từng bước,
// 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'rung-trung',
  name: 'Tính ngày rụng trứng',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Dự đoán ngày rụng trứng, khoảng thời gian dễ thụ thai và ngày kinh tiếp theo từ ngày đầu kỳ kinh gần nhất và độ dài chu kỳ.',
  keywords: 'tính ngày rụng trứng, ngày dễ thụ thai, chu kỳ kinh nguyệt, ovulation, tính ngày kinh tiếp theo',
  icon: '🌸',
  seoTitle: 'Tính ngày rụng trứng & khoảng dễ thụ thai',
  seoDesc: 'Tính ngày rụng trứng dự kiến, khoảng dễ thụ thai và ngày kinh nguyệt tiếp theo từ chu kỳ của bạn. Miễn phí, tính ngay trên trình duyệt.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập ngày đầu tiên của kỳ kinh gần nhất và độ dài chu kỳ trung bình của bạn.</p>
      <div class="m2-input-top">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="rt-lmp">Ngày đầu kỳ kinh gần nhất</label>
            <input id="rt-lmp" type="date">
          </div>
          <div class="field m2-field">
            <label for="rt-cycle">Độ dài chu kỳ (ngày)</label>
            <input id="rt-cycle" class="m2-num" type="number" min="21" max="45" step="1" value="28" placeholder="Ví dụ: 28">
            <p class="hint">Chu kỳ bình thường là 21–35 ngày, phổ biến nhất là 28 ngày.</p>
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="rt-result-card">
      <div id="rt-out"></div>
    </div>
  </div>
  <p class="note">Ngày rụng trứng dự kiến = ngày đầu kỳ kinh tiếp theo trừ 14 ngày. Khoảng dễ thụ thai gồm 5 ngày trước và 1 ngày sau ngày rụng trứng, vì tinh trùng có thể sống tới 5 ngày trong cơ thể. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — chu kỳ thực tế có thể dao động, KHÔNG dùng kết quả này để tránh thai.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const todayISO = U.todayISO || (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('rt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('rt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('rt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép ngày rụng trứng',
  });

  function parseDate(v) {
    const d = new Date(v + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  function addDays(d, n) {
    const x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return x;
  }

  function fmt(d) {
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    return days[d.getDay()] + ', ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  function render(lmp, cycle, nextPeriod, ovulation, fertileStart, fertileEnd, nextOvulation) {
    const steps = [
      { label: 'Ngày đầu kỳ kinh gần nhất', sub: '', amount: fmt(lmp) },
      { label: 'Ngày kinh tiếp theo', sub: fmt(lmp) + ' + ' + cycle + ' ngày', amount: fmt(nextPeriod) },
      { label: 'Ngày rụng trứng dự kiến', sub: 'Ngày kinh tiếp theo − 14 ngày', amount: fmt(ovulation) },
      { label: 'Khoảng dễ thụ thai', sub: 'Ngày rụng trứng − 5 ngày → + 1 ngày', amount: fmt(fertileStart) + ' — ' + fmt(fertileEnd) },
      { label: 'Ngày rụng trứng của chu kỳ sau', sub: 'Ngày rụng trứng + ' + cycle + ' ngày', amount: fmt(nextOvulation) },
    ];
    lastCopyText = 'Ngày rụng trứng dự kiến: ' + fmt(ovulation)
      + ' · Khoảng dễ thụ thai: ' + fmt(fertileStart) + ' — ' + fmt(fertileEnd)
      + ' · Ngày kinh tiếp theo: ' + fmt(nextPeriod)
      + ' · Ngày rụng trứng chu kỳ sau: ' + fmt(nextOvulation);
    M2.renderResult($('rt-out'), {
      label: 'Ngày rụng trứng dự kiến',
      value: fmt(ovulation),
      pctLine: 'Chu kỳ ' + cycle + ' ngày · Ngày đầu kỳ kinh gần nhất ' + fmt(lmp),
      rows: [
        { label: 'Khoảng dễ thụ thai', value: fmt(fertileStart) + ' — ' + fmt(fertileEnd) },
        { label: 'Ngày kinh tiếp theo', value: fmt(nextPeriod) },
        { label: 'Ngày rụng trứng của chu kỳ sau', value: fmt(nextOvulation) },
      ],
      steps,
      note: 'Ngày rụng trứng là ngày có khả năng thụ thai cao nhất trong chu kỳ. Nếu chu kỳ của bạn không đều, ngày rụng trứng thực tế có thể lệch vài ngày so với dự đoán.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép ngày rụng trứng',
      shareTitle: 'Tính ngày rụng trứng & khoảng dễ thụ thai',
      image: {
        title: 'NGÀY RỤNG TRỨNG & KHOẢNG DỄ THỤ THAI',
        file: 'rung-trung.png',
        heroLabel: 'Ngày rụng trứng dự kiến',
        heroValue: fmt(ovulation),
        pctLine: 'Chu kỳ ' + cycle + ' ngày · Ngày đầu kỳ kinh gần nhất ' + fmt(lmp),
        rows: [
          ['Khoảng dễ thụ thai', fmt(fertileStart) + ' — ' + fmt(fertileEnd), false],
          ['Ngày kinh tiếp theo', fmt(nextPeriod), false],
          ['Ngày rụng trứng chu kỳ sau', fmt(nextOvulation), false],
          ['Ngày rụng trứng dự kiến', fmt(ovulation), true],
        ],
      },
    }, stepsState);
    sticky.update('Rụng trứng', fmt(ovulation));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const lmp = parseDate($('rt-lmp').value);
    const cycle = parseInt($('rt-cycle').value, 10);
    if (!lmp) {
      if (showErrors) {
        markErr($('rt-lmp'), 'Ô Ngày đầu kỳ kinh gần nhất chưa đúng — chọn ngày đầu kỳ kinh gần nhất.');
        focusEl($('rt-lmp'));
      }
      M2.renderEmpty($('rt-out'), 'Chọn ngày đầu kỳ kinh gần nhất để xem ngày rụng trứng.');
      return false;
    }
    if (isNaN(cycle) || cycle < 21 || cycle > 45) {
      if (showErrors) {
        markErr($('rt-cycle'), 'Ô Độ dài chu kỳ chưa đúng — nhập số ngày từ 21 đến 45, ví dụ 28.');
        focusEl($('rt-cycle'));
      }
      M2.renderEmpty($('rt-out'), 'Nhập độ dài chu kỳ từ 21 đến 45 ngày để xem ngày rụng trứng.');
      return false;
    }
    const nextPeriod = addDays(lmp, cycle);
    const ovulation = addDays(nextPeriod, -14);
    const fertileStart = addDays(ovulation, -5);
    const fertileEnd = addDays(ovulation, 1);
    render(lmp, cycle, nextPeriod, ovulation, fertileStart, fertileEnd, addDays(ovulation, cycle));
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['rt-lmp', 'rt-cycle'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('rt-lmp').value = todayISO();
  tryRender(true);
}
