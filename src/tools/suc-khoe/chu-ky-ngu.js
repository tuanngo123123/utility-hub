// Tính chu kỳ ngủ 90 phút: giờ dậy ↔ giờ đi ngủ lý tưởng.
// Bố cục MẪU 2: 2 tab nội bộ trong thẻ nhập, 1 thẻ kết quả chung;
// tab đang mở quyết định ô nhập nào hiện và kết quả nào render.
// Tính trực tiếp khi nhập, không nút Tính / Đặt lại / Điền ví dụ;
// giá trị mặc định của ô giờ chính là ví dụ tính sẵn. Công thức
// giữ trong init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'chu-ky-ngu',
  name: 'Tính chu kỳ ngủ',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính giờ đi ngủ hoặc giờ dậy lý tưởng theo chu kỳ ngủ 90 phút để thức dậy tỉnh táo, không mệt mỏi.',
  keywords: 'tính chu kỳ ngủ, giờ ngủ lý tưởng, ngủ bao nhiêu tiếng, dậy lúc mấy giờ, sleep cycle',
  icon: '😴',
  seoTitle: 'Tính chu kỳ ngủ 90 phút — giờ ngủ & giờ dậy lý tưởng',
  seoDesc: 'Tính giờ đi ngủ và giờ dậy lý tưởng theo chu kỳ ngủ 90 phút: thức dậy đúng lúc hết chu kỳ để tỉnh táo cả ngày.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="tabs">
        <button type="button" class="tab tab-active" id="ngu-tab-1">Tôi muốn dậy lúc…</button>
        <button type="button" class="tab" id="ngu-tab-2">Tôi đi ngủ lúc…</button>
      </div>
      <div id="ngu-pane-1">
        <div class="field m2-field">
          <label for="ngu-wake">Giờ bạn muốn dậy</label>
          <input id="ngu-wake" class="m2-num" type="time" value="06:00">
        </div>
      </div>
      <div id="ngu-pane-2" hidden>
        <div class="field m2-field">
          <label for="ngu-bed">Giờ bạn đi ngủ</label>
          <input id="ngu-bed" class="m2-num" type="time" value="23:00">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="ngu-result-card">
      <div id="ngu-out"></div>
    </div>
  </div>
  <div id="ngu-extra"></div>
  <p class="note">Một chu kỳ ngủ kéo dài khoảng 90 phút. Thức dậy đúng lúc kết thúc một chu kỳ (thay vì giữa chu kỳ) giúp bạn tỉnh táo hơn. Công thức đã cộng thêm 15 phút ru ngủ — thời gian trung bình để chìm vào giấc ngủ. Người trưởng thành nên ngủ 5–6 chu kỳ (7,5–9 giờ) mỗi đêm. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ngu-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ngu-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const pad = n => String(n).padStart(2, '0');

  function parseTime(v) {
    const parts = String(v).split(':');
    if (parts.length < 2) return NaN;
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return NaN;
    return h * 60 + m;
  }

  function fmt(mins) {
    const total = ((mins % 1440) + 1440) % 1440;
    return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
  }

  function fmtHours(cycles) {
    const mins = cycles * 90;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? h + ' giờ' : h + ' giờ ' + m + ' phút';
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 1;

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ngu-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả chu kỳ ngủ',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('ngu-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab 1: muốn dậy lúc X → đi ngủ lúc nào (trừ N chu kỳ + 15 phút ru ngủ).
  function renderTab1(showErrors) {
    const wake = parseTime($('ngu-wake').value);
    if (isNaN(wake)) {
      if (showErrors) {
        markErr($('ngu-wake'), 'Ô Giờ bạn muốn dậy chưa đúng — chọn giờ dậy, ví dụ 06:00.');
        focusEl($('ngu-wake'));
      }
      M2.renderEmpty($('ngu-out'), 'Chọn giờ bạn muốn dậy để xem giờ đi ngủ lý tưởng.');
      $('ngu-extra').innerHTML = '';
      return false;
    }
    const times = [6, 5, 4, 3].map(n => ({ n, time: fmt(wake - n * 90 - 15) }));
    const hero = times.find(t => t.n === 5);
    const others = times.filter(t => t.n !== 5);
    const stepOf = t => ({
      label: 'Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')',
      sub: 'Dậy ' + fmt(wake) + ' − ' + t.n + ' × 90 phút − 15 phút ru ngủ' + (t.n === 6 || t.n === 5 ? ' · Khuyên dùng' : ''),
      amount: t.time,
    });
    showResult({
      label: 'Nên đi ngủ lúc',
      value: hero.time,
      pctLine: 'Dậy lúc ' + fmt(wake) + ' · 5 chu kỳ (' + fmtHours(5) + ') · Đã tính 15 phút ru ngủ',
      rows: others.map(t => ({ label: 'Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')' + (t.n === 6 ? ' · Khuyên dùng' : ''), value: 'Đi ngủ lúc ' + t.time })),
      steps: times.map(stepOf),
      copyText: 'Muốn dậy lúc ' + fmt(wake) + ': ngủ 5 chu kỳ (' + fmtHours(5) + ') thì đi ngủ lúc ' + hero.time + ' (đã tính 15 phút ru ngủ). Các phương án khác: ' + others.map(t => t.n + ' chu kỳ → ' + t.time).join('; ') + '.',
      copyMsg: 'Đã chép kết quả chu kỳ ngủ',
      shareTitle: 'Tính chu kỳ ngủ 90 phút',
      image: {
        title: 'CHU KỲ NGỦ 90 PHÚT',
        file: 'chu-ky-ngu.png',
        heroLabel: 'Nên đi ngủ lúc (dậy ' + fmt(wake) + ')',
        heroValue: hero.time,
        pctLine: 'Dậy lúc ' + fmt(wake) + ' · 5 chu kỳ (' + fmtHours(5) + ') · Đã tính 15 phút ru ngủ',
        rows: times.map(t => ['Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')', t.time, t.n === 5]),
      },
    }, 'Đi ngủ lúc', hero.time);
    $('ngu-extra').innerHTML = '<p class="muted">Ví dụ: dậy lúc ' + fmt(wake) + ' mà ngủ 5 chu kỳ (7,5 giờ) thì nên lên giường lúc ' + hero.time + ' (đã tính 15 phút ru ngủ).</p>';
    return true;
  }

  // Tab 2: đi ngủ lúc X → dậy lúc nào (cộng 15 phút ru ngủ + N chu kỳ).
  function renderTab2(showErrors) {
    const bed = parseTime($('ngu-bed').value);
    if (isNaN(bed)) {
      if (showErrors) {
        markErr($('ngu-bed'), 'Ô Giờ bạn đi ngủ chưa đúng — chọn giờ đi ngủ, ví dụ 23:00.');
        focusEl($('ngu-bed'));
      }
      M2.renderEmpty($('ngu-out'), 'Chọn giờ bạn đi ngủ để xem giờ dậy lý tưởng.');
      $('ngu-extra').innerHTML = '';
      return false;
    }
    const times = [3, 4, 5, 6].map(n => ({ n, time: fmt(bed + 15 + n * 90) }));
    const hero = times.find(t => t.n === 5);
    const others = times.filter(t => t.n !== 5);
    const stepOf = t => ({
      label: 'Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')',
      sub: 'Đi ngủ ' + fmt(bed) + ' + 15 phút ru ngủ + ' + t.n + ' × 90 phút' + (t.n === 6 || t.n === 5 ? ' · Khuyên dùng' : ''),
      amount: t.time,
    });
    showResult({
      label: 'Nên dậy lúc',
      value: hero.time,
      pctLine: 'Đi ngủ lúc ' + fmt(bed) + ' · 5 chu kỳ (' + fmtHours(5) + ') · Đã tính 15 phút ru ngủ',
      rows: others.map(t => ({ label: 'Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')' + (t.n === 6 ? ' · Khuyên dùng' : ''), value: 'Dậy lúc ' + t.time })),
      steps: times.map(stepOf),
      copyText: 'Đi ngủ lúc ' + fmt(bed) + ': ngủ 5 chu kỳ (' + fmtHours(5) + ') thì dậy lúc ' + hero.time + ' (đã tính 15 phút ru ngủ). Các phương án khác: ' + others.map(t => t.n + ' chu kỳ → ' + t.time).join('; ') + '.',
      copyMsg: 'Đã chép kết quả chu kỳ ngủ',
      shareTitle: 'Tính chu kỳ ngủ 90 phút',
      image: {
        title: 'CHU KỲ NGỦ 90 PHÚT',
        file: 'chu-ky-ngu.png',
        heroLabel: 'Nên dậy lúc (đi ngủ ' + fmt(bed) + ')',
        heroValue: hero.time,
        pctLine: 'Đi ngủ lúc ' + fmt(bed) + ' · 5 chu kỳ (' + fmtHours(5) + ') · Đã tính 15 phút ru ngủ',
        rows: times.map(t => ['Ngủ ' + t.n + ' chu kỳ (' + fmtHours(t.n) + ')', t.time, t.n === 5]),
      },
    }, 'Dậy lúc', hero.time);
    $('ngu-extra').innerHTML = '<p class="muted">Đặt báo thức vào một trong các giờ trên để thức dậy đúng cuối chu kỳ, tránh cảm giác mệt mỏi vì bị đánh thức giữa giấc ngủ sâu.</p>';
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 1) return renderTab1(showErrors);
    return renderTab2(showErrors);
  }

  [1, 2].forEach(n => {
    $('ngu-tab-' + n).addEventListener('click', () => {
      if (activeTab === n) return;
      activeTab = n;
      [1, 2].forEach(j => {
        $('ngu-tab-' + j).classList.toggle('tab-active', j === n);
        $('ngu-pane-' + j).hidden = j !== n;
      });
      tryRender(true);
    });
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ngu-wake', 'ngu-bed'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
