// Tính pace chạy bộ (phút/km) và tốc độ, hai chiều.
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết
// định ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ
// kết quả. Tính trực tiếp khi nhập, không nút Tính / Đặt lại / Điền
// ví dụ; giá trị mặc định của các ô nhập chính là ví dụ tính sẵn.
// Công thức giữ trong init(); thẻ kết quả, bảng từng bước, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'pace-chay',
  name: 'Tính pace chạy bộ',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính pace chạy (phút/km) và tốc độ km/h từ cự ly và thời gian; hoặc tính thời gian dự kiến từ pace mục tiêu và cự ly.',
  keywords: 'tính pace chạy bộ, pace là gì, phút/km, tính tốc độ chạy, chạy 5km bao lâu',
  icon: '🏃',
  seoTitle: 'Tính pace chạy bộ — phút/km & tốc độ km/h',
  seoDesc: 'Tính pace chạy bộ miễn phí: nhập cự ly và thời gian để biết pace phút/km và tốc độ km/h, hoặc tính ngược thời gian từ pace mục tiêu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="pace-tab-1">Cự ly + thời gian → pace</button>
      <button type="button" class="tab" id="pace-tab-2">Pace mục tiêu → thời gian</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="pace-pane-1">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="pace-dist">Cự ly (km)</label>
            <input id="pace-dist" class="m2-num" type="text" inputmode="decimal" value="5" placeholder="Ví dụ: 5">
          </div>
          <div class="field m2-field">
            <label>Thời gian hoàn thành</label>
            <div class="grid-3">
              <input id="pace-h" class="m2-num" type="text" inputmode="decimal" value="0" placeholder="Giờ" aria-label="Giờ">
              <input id="pace-m" class="m2-num" type="text" inputmode="decimal" value="25" placeholder="Phút" aria-label="Phút">
              <input id="pace-s" class="m2-num" type="text" inputmode="decimal" value="0" placeholder="Giây" aria-label="Giây">
            </div>
          </div>
        </div>
      </div>
      <div id="pace-pane-2" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field">
            <label>Pace mục tiêu (phút : giây / km)</label>
            <div class="grid-2">
              <input id="pace-pm" class="m2-num" type="text" inputmode="decimal" value="5" placeholder="Phút" aria-label="Phút pace">
              <input id="pace-ps" class="m2-num" type="text" inputmode="decimal" value="0" placeholder="Giây" aria-label="Giây pace">
            </div>
          </div>
          <div class="field m2-field">
            <label for="pace-dist2">Cự ly (km)</label>
            <input id="pace-dist2" class="m2-num" type="text" inputmode="decimal" value="10" placeholder="Ví dụ: 10">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="pace-result-card">
      <div id="pace-out"></div>
    </div>
  </div>
  <p class="note">Pace = thời gian chạy 1 km. Ví dụ pace 5:00/km nghĩa là bạn chạy mỗi km trong 5 phút. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — hãy khởi động kỹ và lắng nghe cơ thể khi tập luyện.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('pace-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('pace-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const f1 = n => n.toFixed(1).replace('.', ',');
  const pad = n => String(n).padStart(2, '0');

  function fmtPace(secPerKm) {
    const m = Math.floor(secPerKm / 60);
    const s = Math.round(secPerKm % 60);
    if (s === 60) return (m + 1) + ':00';
    return m + ':' + pad(s);
  }

  function fmtDur(totalSec) {
    const total = Math.round(totalSec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return h + ' giờ ' + pad(m) + ' phút ' + pad(s) + ' giây';
    return m + ' phút ' + pad(s) + ' giây';
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = '1';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('pace-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả pace chạy bộ',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('pace-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab 1: cự ly + thời gian → pace
  function renderTab1(showErrors) {
    const dist = parseNum($('pace-dist').value);
    const h = parseInt($('pace-h').value, 10) || 0;
    const m = parseInt($('pace-m').value, 10) || 0;
    const s = parseInt($('pace-s').value, 10) || 0;
    const totalSec = h * 3600 + m * 60 + s;
    if (!(dist > 0)) {
      if (showErrors) {
        markErr($('pace-dist'), 'Ô Cự ly chưa đúng — nhập số lớn hơn 0, ví dụ 5.');
        focusEl($('pace-dist'));
      }
      M2.renderEmpty($('pace-out'), 'Nhập cự ly và thời gian để tính pace.');
      return false;
    }
    if (!(totalSec > 0)) {
      if (showErrors) {
        markErr($('pace-m'), 'Ô Thời gian hoàn thành chưa đúng — nhập thời gian lớn hơn 0, ví dụ 25 phút.');
        focusEl($('pace-m'));
      }
      M2.renderEmpty($('pace-out'), 'Nhập cự ly và thời gian để tính pace.');
      return false;
    }
    const secPerKm = totalSec / dist;
    const kmh = dist / (totalSec / 3600);
    showResult({
      label: 'Pace trung bình của bạn',
      value: fmtPace(secPerKm) + ' /km',
      pctLine: f1(dist) + ' km · ' + fmtDur(totalSec),
      rows: [
        { label: 'Tốc độ trung bình', value: f1(kmh) + ' km/h' },
        { label: 'Thời gian mỗi km', value: fmtPace(secPerKm) + ' phút/km' },
        { label: 'Thời gian 5 km ở pace này', value: fmtDur(secPerKm * 5) },
        { label: 'Thời gian 10 km ở pace này', value: fmtDur(secPerKm * 10) },
      ],
      steps: [
        { label: 'Tổng thời gian', sub: h + ' giờ ' + m + ' phút ' + s + ' giây', amount: totalSec.toLocaleString('vi-VN') + ' giây' },
        { label: 'Pace', sub: totalSec.toLocaleString('vi-VN') + ' giây ÷ ' + f1(dist) + ' km', amount: fmtPace(secPerKm) + ' /km' },
        { label: 'Tốc độ', sub: f1(dist) + ' km ÷ ' + fmtDur(totalSec), amount: f1(kmh) + ' km/h' },
      ],
      copyText: 'Chạy ' + f1(dist) + ' km trong ' + fmtDur(totalSec) + ' · Pace ' + fmtPace(secPerKm) + '/km · Tốc độ ' + f1(kmh) + ' km/h · 5 km: ' + fmtDur(secPerKm * 5) + ' · 10 km: ' + fmtDur(secPerKm * 10),
      copyMsg: 'Đã chép kết quả pace chạy bộ',
      shareTitle: 'Tính pace chạy bộ',
      image: {
        title: 'PACE CHẠY BỘ',
        file: 'pace-chay.png',
        heroLabel: 'Pace trung bình',
        heroValue: fmtPace(secPerKm) + ' /km',
        pctLine: f1(dist) + ' km · ' + fmtDur(totalSec),
        rows: [
          ['Cự ly', f1(dist) + ' km', false],
          ['Thời gian', fmtDur(totalSec), false],
          ['Tốc độ', f1(kmh) + ' km/h', false],
          ['Pace', fmtPace(secPerKm) + ' /km', true],
        ],
      },
    }, 'Pace', fmtPace(secPerKm) + ' /km');
    return true;
  }

  // Tab 2: pace mục tiêu → thời gian
  function renderTab2(showErrors) {
    const pm = parseInt($('pace-pm').value, 10) || 0;
    const ps = parseInt($('pace-ps').value, 10) || 0;
    const secPerKm = pm * 60 + ps;
    const dist = parseNum($('pace-dist2').value);
    if (!(secPerKm > 0)) {
      if (showErrors) {
        markErr($('pace-pm'), 'Ô Pace mục tiêu chưa đúng — nhập pace lớn hơn 0, ví dụ 5 phút.');
        focusEl($('pace-pm'));
      }
      M2.renderEmpty($('pace-out'), 'Nhập pace mục tiêu và cự ly để tính thời gian.');
      return false;
    }
    if (!(dist > 0)) {
      if (showErrors) {
        markErr($('pace-dist2'), 'Ô Cự ly chưa đúng — nhập số lớn hơn 0, ví dụ 10.');
        focusEl($('pace-dist2'));
      }
      M2.renderEmpty($('pace-out'), 'Nhập pace mục tiêu và cự ly để tính thời gian.');
      return false;
    }
    const totalSec = secPerKm * dist;
    const kmh = 3600 / secPerKm;
    showResult({
      label: 'Thời gian dự kiến',
      value: fmtDur(totalSec),
      pctLine: f1(dist) + ' km ở pace ' + fmtPace(secPerKm) + '/km',
      rows: [
        { label: 'Tốc độ tương ứng', value: f1(kmh) + ' km/h' },
        { label: 'Thời gian 5 km', value: fmtDur(secPerKm * 5) },
        { label: 'Thời gian 21,1 km (bán marathon)', value: fmtDur(secPerKm * 21.1) },
        { label: 'Thời gian 42,195 km (marathon)', value: fmtDur(secPerKm * 42.195) },
      ],
      steps: [
        { label: 'Pace mỗi km', sub: pm + ' phút ' + ps + ' giây', amount: fmtPace(secPerKm) + ' /km' },
        { label: 'Thời gian', sub: fmtPace(secPerKm) + ' × ' + f1(dist) + ' km', amount: fmtDur(totalSec) },
        { label: 'Tốc độ', sub: '3.600 ÷ ' + secPerKm + ' giây', amount: f1(kmh) + ' km/h' },
      ],
      copyText: 'Pace ' + fmtPace(secPerKm) + '/km · ' + f1(dist) + ' km: ' + fmtDur(totalSec) + ' · Tốc độ ' + f1(kmh) + ' km/h · 5 km: ' + fmtDur(secPerKm * 5) + ' · 21,1 km: ' + fmtDur(secPerKm * 21.1) + ' · 42,195 km: ' + fmtDur(secPerKm * 42.195),
      copyMsg: 'Đã chép kết quả pace chạy bộ',
      shareTitle: 'Tính pace chạy bộ',
      image: {
        title: 'PACE CHẠY BỘ',
        file: 'pace-chay.png',
        heroLabel: 'Thời gian dự kiến',
        heroValue: fmtDur(totalSec),
        pctLine: f1(dist) + ' km ở pace ' + fmtPace(secPerKm) + '/km',
        rows: [
          ['Cự ly', f1(dist) + ' km', false],
          ['Pace', fmtPace(secPerKm) + ' /km', false],
          ['Tốc độ', f1(kmh) + ' km/h', false],
          ['Thời gian', fmtDur(totalSec), true],
        ],
      },
    }, 'Thời gian', fmtDur(totalSec));
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === '1') return renderTab1(showErrors);
    return renderTab2(showErrors);
  }

  ['1', '2'].forEach(k => {
    $('pace-tab-' + k).addEventListener('click', () => {
      if (activeTab === k) return;
      activeTab = k;
      ['1', '2'].forEach(j => {
        $('pace-tab-' + j).classList.toggle('tab-active', j === k);
        $('pace-pane-' + j).style.display = j === k ? '' : 'none';
      });
      tryRender(true);
    });
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['pace-dist', 'pace-h', 'pace-m', 'pace-s', 'pace-pm', 'pace-ps', 'pace-dist2'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
