// Tính chi phí cuộc họp — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính
// chi phí dự kiến. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2. Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js. Ô lương dùng M2.bindMoneyFormat. Đồng hồ đếm tiền
// theo giây giữ nguyên dạng, đặt dưới bố cục 2 cột.
export const meta = {
  id: 'chi-phi-cuoc-hop',
  name: 'Tính chi phí cuộc họp',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Tính cuộc họp tốn bao nhiêu tiền theo số người, lương giờ và thời lượng — có đồng hồ chạy trực tiếp.',
  keywords: 'chi phí cuộc họp, meeting cost, tính tiền họp, lương giờ',
  icon: '⏱️',
  seoTitle: 'Tính chi phí cuộc họp — đồng hồ chạy trực tiếp',
  seoDesc: 'Cuộc họp của bạn tốn bao nhiêu tiền? Nhập số người, lương giờ trung bình và thời lượng để tính ngay, kèm đồng hồ đếm chi phí theo thời gian thực.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="cph-wage">Lương trung bình / giờ / người</label>
          <span class="input-unit"><input id="cph-wage" class="m2-salary" type="text" inputmode="decimal" value="100.000" placeholder="Ví dụ: 100.000"><span class="unit">₫</span></span>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="cph-people">Số người tham gia</label>
            <input id="cph-people" class="m2-num" type="number" min="1" step="1" value="5">
          </div>
          <div class="field m2-field">
            <label for="cph-minutes">Thời lượng dự kiến (phút)</label>
            <input id="cph-minutes" class="m2-num" type="number" min="1" step="1" value="60">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="cph-result-card">
      <div id="cph-out"></div>
    </div>
  </div>
  <p class="note">Ví dụ: 5 người, lương 100.000₫/giờ, họp 60 phút → 500.000₫. <button type="button" class="m2-example-link" id="cph-example">Điền vào công cụ ↑</button></p>
  <div class="field" style="margin-top:16px"><label>Đồng hồ chạy trực tiếp</label>
    <p class="muted">Bấm bắt đầu khi cuộc họp diễn ra, đồng hồ sẽ đếm chi phí tăng theo từng giây.</p>
    <p><span class="stat"><span class="stat-num" id="cph-clock">00:00</span><span class="stat-label">thời gian đã họp</span></span>
    <span class="stat"><span class="stat-num" id="cph-live">0₫</span><span class="stat-label">chi phí đến giờ</span></span></p>
    <p><button class="btn btn-primary" id="cph-start">▶ Bắt đầu</button>
    <button class="btn btn-ghost" id="cph-stop">⏸ Dừng</button>
    <button class="btn btn-ghost" id="cph-reset">↺ Đặt lại</button></p>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Number(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (s => { const v = parseFloat(String(s == null ? '' : s).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? 0 : v; });
  const toast = U.toast || (m => alert(m));
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('cph-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('cph-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('cph-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả chi phí cuộc họp',
  });

  const peopleEl = $('cph-people'), wageEl = $('cph-wage'), minEl = $('cph-minutes');
  const clockEl = $('cph-clock'), liveEl = $('cph-live');

  function inputs() {
    return { people: Math.max(1, Math.floor(parseNum(peopleEl.value))), wage: Math.max(0, parseNum(wageEl.value)), minutes: Math.max(0, parseNum(minEl.value)) };
  }

  function render(v, total, perMin, perPerson) {
    const pctLine = fmtNum(v.people) + ' người × ' + fmtVND(v.wage) + '/giờ × ' + fmtNum(v.minutes) + ' phút';
    lastCopyText = 'Cuộc họp ' + fmtNum(v.people) + ' người · Lương ' + fmtVND(v.wage) + '/giờ · ' + fmtNum(v.minutes) + ' phút'
      + ' · Tổng chi phí: ' + fmtVND(total)
      + ' · Chi phí mỗi phút: ' + fmtVND(perMin) + '/phút'
      + ' · Chi phí mỗi người: ' + fmtVND(perPerson);
    M2.renderResult($('cph-out'), {
      label: 'Tổng chi phí cuộc họp',
      value: fmtVND(total),
      pctLine,
      rows: [
        { label: 'Chi phí mỗi phút', value: fmtVND(perMin) + '/phút' },
        { label: 'Chi phí mỗi người', value: fmtVND(perPerson) },
        { label: 'Quy mô', value: fmtNum(v.people) + ' người × ' + fmtNum(v.minutes) + ' phút' },
      ],
      steps: [
        { label: 'Số người tham gia', sub: '', amount: fmtNum(v.people) + ' người' },
        { label: 'Lương trung bình / giờ / người', sub: '', amount: fmtVND(v.wage) },
        { label: 'Thời lượng dự kiến', sub: '', amount: fmtNum(v.minutes) + ' phút' },
        { label: 'Tổng chi phí cuộc họp', sub: fmtNum(v.people) + ' người × ' + fmtVND(v.wage) + ' × ' + fmtNum(v.minutes) + ' phút ÷ 60', amount: fmtVND(total) },
        { label: 'Chi phí mỗi phút', sub: fmtNum(v.people) + ' người × ' + fmtVND(v.wage) + ' ÷ 60', amount: fmtVND(perMin) + '/phút' },
        { label: 'Chi phí mỗi người', sub: fmtVND(v.wage) + ' × ' + fmtNum(v.minutes) + ' phút ÷ 60', amount: fmtVND(perPerson) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả chi phí cuộc họp',
      shareTitle: 'Tính chi phí cuộc họp',
      image: {
        title: 'CHI PHÍ CUỘC HỌP',
        file: 'chi-phi-cuoc-hop.png',
        heroLabel: 'Tổng chi phí cuộc họp',
        heroValue: fmtVND(total),
        pctLine,
        rows: [
          ['Số người tham gia', fmtNum(v.people) + ' người', false],
          ['Lương trung bình / giờ', fmtVND(v.wage), false],
          ['Thời lượng dự kiến', fmtNum(v.minutes) + ' phút', false],
          ['Chi phí mỗi phút', fmtVND(perMin) + '/phút', false],
          ['Tổng chi phí cuộc họp', fmtVND(total), true],
        ],
      },
    }, stepsState);
    sticky.update('Tổng chi phí', fmtVND(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const peopleRaw = peopleEl.value.trim();
    const wageRaw = wageEl.value.trim();
    const minRaw = minEl.value.trim();
    const emptyText = 'Nhập số người, lương giờ và thời lượng để xem chi phí cuộc họp.';
    // Ô trống là "chưa nhập" — chỉ hiện thẻ trống, không báo đỏ.
    if (peopleRaw === '' || wageRaw === '' || minRaw === '') {
      M2.renderEmpty($('cph-out'), emptyText);
      return false;
    }
    const v = inputs();
    if (!(v.people > 0)) {
      if (showErrors) {
        markErr(peopleEl, 'Ô Số người tham gia chưa đúng — nhập số từ 1 trở lên, ví dụ 5.');
        focusEl(peopleEl);
      }
      M2.renderEmpty($('cph-out'), emptyText);
      return false;
    }
    if (!(v.wage > 0)) {
      if (showErrors) {
        markErr(wageEl, 'Ô Lương trung bình chưa đúng — nhập số lớn hơn 0, ví dụ 100.000.');
        focusEl(wageEl);
      }
      M2.renderEmpty($('cph-out'), emptyText);
      return false;
    }
    if (!(v.minutes > 0)) {
      if (showErrors) {
        markErr(minEl, 'Ô Thời lượng dự kiến chưa đúng — nhập số phút lớn hơn 0, ví dụ 60.');
        focusEl(minEl);
      }
      M2.renderEmpty($('cph-out'), emptyText);
      return false;
    }
    const total = v.people * v.wage * (v.minutes / 60);
    const perMin = v.people * v.wage / 60;
    const perPerson = v.wage * (v.minutes / 60);
    render(v, total, perMin, perPerson);
    return true;
  }

  M2.bindMoneyFormat(wageEl);

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['cph-people', 'cph-wage', 'cph-minutes'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  $('cph-example').addEventListener('click', function () {
    peopleEl.value = '5';
    wageEl.value = '100.000';
    minEl.value = '60';
    ['cph-people', 'cph-wage', 'cph-minutes'].forEach(function (id) {
      const el = $(id);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(true);
  });

  let timer = null, elapsed = 0, lastTick = 0;
  function renderLive() {
    const v = inputs();
    const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const ss = String(elapsed % 60).padStart(2, '0');
    clockEl.textContent = mm + ':' + ss;
    liveEl.textContent = fmtVND(v.people * v.wage * (elapsed / 3600));
  }
  $('cph-start').addEventListener('click', () => {
    if (timer) return;
    if (inputs().wage <= 0) { toast('Vui lòng nhập lương trung bình theo giờ trước.'); return; }
    lastTick = Date.now();
    timer = setInterval(() => { elapsed += Math.round((Date.now() - lastTick) / 1000); lastTick = Date.now(); renderLive(); }, 1000);
  });
  $('cph-stop').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } });
  $('cph-reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } elapsed = 0; renderLive(); });
  renderLive();

  tryRender(true);
}
