// Tính ngày dự sinh theo công thức Naegele (LMP + 280 ngày).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi đổi ngày, không
// nút Tính / Đặt lại / Điền ví dụ; LMP mặc định trống nên lúc đầu
// hiện ô trống chờ chọn ngày. Công thức giữ trong init(); thẻ kết
// quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'du-sinh',
  name: 'Tính ngày dự sinh',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính ngày dự sinh từ ngày đầu kỳ kinh cuối (công thức Naegele: +280 ngày), tuần thai hiện tại và các mốc tam cá nguyệt.',
  keywords: 'tính ngày dự sinh, naegele, tuần thai, tam cá nguyệt, dự sinh khi nào, tính tuổi thai',
  icon: '🤰',
  seoTitle: 'Tính ngày dự sinh & tuần thai — công thức Naegele',
  seoDesc: 'Tính ngày dự sinh từ ngày đầu kỳ kinh cuối (+280 ngày), xem tuần thai hiện tại và các mốc tam cá nguyệt.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập ngày đầu tiên của kỳ kinh cuối cùng (trước khi mang thai) để tính ngày dự sinh và tuần thai.</p>
      <div class="field m2-field">
        <label for="ds-lmp">Ngày đầu kỳ kinh cuối (LMP)</label>
        <input id="ds-lmp" class="m2-num" type="date">
      </div>
    </div>
    <div class="m2-result-card" id="ds-result-card">
      <div id="ds-out"></div>
    </div>
  </div>
  <p class="note">Ngày dự sinh = ngày đầu kỳ kinh cuối + 280 ngày (40 tuần) theo công thức Naegele. Chỉ khoảng 5% em bé chào đời đúng ngày dự sinh — sinh trong khoảng 2 tuần trước/sau ngày này đều được coi là bình thường. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — ngày dự sinh chính xác nhất dựa trên siêu âm trong 3 tháng đầu.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const todayISO = U.todayISO || (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const $ = id => root.querySelector('#' + id);
  const clearErrs = U.clearFieldErrors || function () {};
  if (!M2) {
    $('ds-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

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

  function fmtShort(d) {
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ds-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả ngày dự sinh',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const lmp = parseDate($('ds-lmp').value);
    if (!lmp) {
      // LMP mặc định trống: chỉ hiện ô trống, không báo lỗi đỏ — kể
      // cả ở lần tính đầu (người dùng chưa chọn ngày thì chưa có gì sai).
      M2.renderEmpty($('ds-out'), 'Chọn ngày đầu kỳ kinh cuối để xem ngày dự sinh.');
      return false;
    }
    const today = parseDate(todayISO());
    const due = addDays(lmp, 280);
    const t1End = addDays(lmp, 13 * 7 + 6);
    const t2Start = addDays(lmp, 14 * 7);
    const t2End = addDays(lmp, 27 * 7 + 6);
    const t3Start = addDays(lmp, 28 * 7);
    const diffDays = Math.floor((today.getTime() - lmp.getTime()) / 86400000);
    let gest;
    if (diffDays < 0) gest = 'Ngày bạn chọn nằm trong tương lai — vui lòng kiểm tra lại.';
    else if (diffDays > 280) gest = 'Đã quá ngày dự sinh (' + Math.floor(diffDays / 7) + ' tuần ' + (diffDays % 7) + ' ngày). Hãy liên hệ bác sĩ để được theo dõi.';
    else gest = 'Tuần thứ ' + (Math.floor(diffDays / 7) + 1) + ' (đã mang thai ' + Math.floor(diffDays / 7) + ' tuần ' + (diffDays % 7) + ' ngày)';
    const remain = Math.max(0, Math.floor((due.getTime() - today.getTime()) / 86400000));
    lastCopyText = 'Ngày đầu kỳ kinh cuối ' + fmtShort(lmp)
      + ' · Ngày dự sinh: ' + fmt(due)
      + ' · Tuần thai hiện tại: ' + gest
      + ' · Còn lại đến ngày dự sinh: ' + remain + ' ngày'
      + ' · Tam cá nguyệt 1 (tuần 1–13): ' + fmt(lmp) + ' — ' + fmt(t1End)
      + ' · Tam cá nguyệt 2 (tuần 14–27): ' + fmt(t2Start) + ' — ' + fmt(t2End)
      + ' · Tam cá nguyệt 3 (tuần 28–40): ' + fmt(t3Start) + ' — ' + fmt(due);
    M2.renderResult($('ds-out'), {
      label: 'Ngày dự sinh (LMP + 280 ngày)',
      value: fmt(due),
      pctLine: 'Ngày đầu kỳ kinh cuối ' + fmtShort(lmp) + ' · Công thức Naegele (+280 ngày)',
      rows: [
        { label: 'Tuần thai hiện tại', value: gest },
        { label: 'Còn lại đến ngày dự sinh', value: remain + ' ngày' },
        { label: 'Tam cá nguyệt 1 (tuần 1–13)', value: fmt(lmp) + ' — ' + fmt(t1End) },
        { label: 'Tam cá nguyệt 2 (tuần 14–27)', value: fmt(t2Start) + ' — ' + fmt(t2End) },
        { label: 'Tam cá nguyệt 3 (tuần 28–40)', value: fmt(t3Start) + ' — ' + fmt(due) },
      ],
      steps: [
        { label: 'Ngày đầu kỳ kinh cuối (LMP)', sub: '', amount: fmt(lmp) },
        { label: 'Ngày dự sinh', sub: 'LMP + 280 ngày (40 tuần)', amount: fmt(due) },
        { label: 'Tam cá nguyệt 1 kết thúc', sub: 'LMP + 13 tuần 6 ngày', amount: fmt(t1End) },
        { label: 'Tam cá nguyệt 2', sub: 'LMP + 14 tuần đến LMP + 27 tuần 6 ngày', amount: fmt(t2Start) + ' — ' + fmt(t2End) },
        { label: 'Tam cá nguyệt 3 bắt đầu', sub: 'LMP + 28 tuần', amount: fmt(t3Start) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả ngày dự sinh',
      shareTitle: 'Tính ngày dự sinh & tuần thai',
      image: {
        title: 'NGÀY DỰ SINH & TUẦN THAI',
        file: 'du-sinh.png',
        heroLabel: 'Ngày dự sinh',
        heroValue: fmt(due),
        pctLine: 'Ngày đầu kỳ kinh cuối ' + fmtShort(lmp) + ' · Công thức Naegele (+280 ngày)',
        rows: [
          ['Ngày đầu kỳ kinh cuối', fmtShort(lmp), false],
          ['Tuần thai hiện tại', gest, false],
          ['Còn lại đến ngày dự sinh', remain + ' ngày', false],
          ['Ngày dự sinh', fmt(due), true],
        ],
      },
    }, stepsState);
    sticky.update('Dự sinh', fmt(due));
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  const lmpEl = $('ds-lmp');
  if (lmpEl) {
    lmpEl.addEventListener('input', liveCalc);
    lmpEl.addEventListener('change', liveCalc);
  }

  tryRender(true);
}
