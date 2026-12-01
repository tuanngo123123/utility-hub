// Tính tỷ lệ khung hình — rộng × cao → tỷ lệ rút gọn + tính chiều còn lại khi giữ tỷ lệ.
// Bố cục MẪU 2: tính trực tiếp khi gõ (debounce 400ms), không nút Tính;
// kết quả chính (tỷ lệ rút gọn) lên thẻ kết quả, phần "Giữ tỷ lệ" đặt dưới
// bố cục 2 cột như bảng lịch trả nợ của lai-vay.
export const meta = {
  id: 'ti-le-khung-hinh',
  name: 'Tính tỷ lệ khung hình',
  category: 'Dev & web',
  categorySlug: 'dev-web',
  desc: 'Nhập chiều rộng và chiều cao để ra tỷ lệ khung hình rút gọn (Ví dụ 1920×1080 = 16:9), và tính chiều còn lại khi đổi một chiều.',
  keywords: 'tỷ lệ khung hình, aspect ratio, 16:9, tính tỷ lệ ảnh, resize giữ tỷ lệ',
  icon: '🖼️',
  seoTitle: 'Tính tỷ lệ khung hình — 1920×1080 là 16:9',
  seoDesc: 'Tính tỷ lệ khung hình rút gọn từ chiều rộng × chiều cao, và tính chiều còn lại khi đổi kích thước mà vẫn giữ tỷ lệ.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="m2-row2">
          <div class="field m2-field"><label for="tlk-w">Chiều rộng (px)</label><input id="tlk-w" class="m2-num" type="number" min="1" value="1920"></div>
          <div class="field m2-field"><label for="tlk-h">Chiều cao (px)</label><input id="tlk-h" class="m2-num" type="number" min="1" value="1080"></div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tlk-result-card">
      <div id="tlk-out"></div>
    </div>
  </div>
  <div class="m2-keep">
    <h3 class="m2-schedule-title">Giữ tỷ lệ — đổi một chiều, tính chiều còn lại</h3>
    <div class="grid-2">
      <div class="field"><label for="tlk-new-w">Rộng mới (px)</label><input id="tlk-new-w" type="number" min="1" placeholder="Ví dụ: 1280"></div>
      <div class="field"><label for="tlk-new-h">Cao mới (px)</label><input id="tlk-new-h" type="number" min="1" placeholder="Ví dụ: 720"></div>
    </div>
    <div id="tlk-keep-out"></div>
  </div>
  <p class="note">Tỷ lệ rút gọn dùng ước chung lớn nhất (Ví dụ: 1920 và 1080 cùng chia hết cho 120 nên ra 16:9).</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tlk-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tlk-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const COMMON = { '16:9': 'chuẩn video Full HD / YouTube', '4:3': 'chuẩn ảnh/TV cũ', '1:1': 'ảnh vuông', '9:16': 'video dọc (Shorts/Reels/TikTok)', '21:9': 'màn hình siêu rộng', '3:2': 'chuẩn máy ảnh phổ biến' };
  const stepsState = { stepsOpen: false };
  let lastCopyText = '';

  function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
  // Tỷ lệ thập phân: tối đa 3 chữ số sau dấu phẩy, bỏ số 0 cuối
  // (1920/1080 → 1,778; 800/600 → 1,333; 2:1 → 2).
  function fmtRatio(v) {
    return v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
  }
  function readWH() {
    return { w: Math.round(+$('tlk-w').value), h: Math.round(+$('tlk-h').value) };
  }

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tlk-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tỷ lệ khung hình',
  });

  function render(w, h) {
    const g = gcd(w, h);
    const rw = w / g, rh = h / g;
    const ratio = fmtRatio(w / h);
    const key = rw + ':' + rh;
    const common = COMMON[key] || '';
    lastCopyText = w + '×' + h + ' → ' + rw + ':' + rh + ' (' + ratio + ' : 1)' + (common ? ' · ' + common : '');
    const rows = [{ label: 'Tỷ lệ thập phân', value: ratio + ' : 1' }];
    if (common) rows.push({ label: 'Hay dùng cho', value: common });
    const imageRows = [
      ['Kích thước gốc', w + ' × ' + h + ' px', false],
      ['Tỷ lệ thập phân', ratio + ' : 1', false],
      ['Tỷ lệ rút gọn', rw + ':' + rh, true],
    ];
    if (common) imageRows.push(['Hay dùng cho', common, false]);
    M2.renderResult($('tlk-out'), {
      label: 'Tỷ lệ rút gọn',
      value: rw + ':' + rh,
      pctLine: w + ' × ' + h + ' px',
      rows,
      steps: [
        { label: 'Ước chung lớn nhất của ' + w + ' và ' + h, sub: '', amount: String(g) },
        { label: w + ' ÷ ' + g, sub: '', amount: String(rw) },
        { label: h + ' ÷ ' + g, sub: '', amount: String(rh) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tỷ lệ khung hình',
      shareTitle: 'Tính tỷ lệ khung hình',
      image: {
        title: 'TỶ LỆ KHUNG HÌNH',
        file: 'ti-le-khung-hinh.png',
        heroLabel: 'Tỷ lệ rút gọn',
        heroValue: rw + ':' + rh,
        pctLine: w + ' × ' + h + ' px',
        rows: imageRows,
      },
    }, stepsState);
    sticky.update('Tỷ lệ', rw + ':' + rh);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const wh = readWH();
    const w = wh.w, h = wh.h;
    if (!(w > 0)) {
      if (showErrors) {
        markErr($('tlk-w'), 'Ô Chiều rộng chưa đúng — nhập số lớn hơn 0, ví dụ 1920.');
        focusEl($('tlk-w'));
      }
      M2.renderEmpty($('tlk-out'), 'Nhập chiều rộng và chiều cao để xem tỷ lệ khung hình.');
      return false;
    }
    if (!(h > 0)) {
      if (showErrors) {
        markErr($('tlk-h'), 'Ô Chiều cao chưa đúng — nhập số lớn hơn 0, ví dụ 1080.');
        focusEl($('tlk-h'));
      }
      M2.renderEmpty($('tlk-out'), 'Nhập chiều rộng và chiều cao để xem tỷ lệ khung hình.');
      return false;
    }
    render(w, h);
    return true;
  }

  function tryKeep(showErrors) {
    const out = $('tlk-keep-out');
    const wh = readWH();
    const w = wh.w, h = wh.h;
    if (!(w > 0) || !(h > 0)) {
      out.innerHTML = showErrors
        ? '<p class="error">Nhập chiều rộng và chiều cao gốc ở trên trước.</p>'
        : '<p class="muted small">Nhập chiều rộng và chiều cao gốc ở trên trước.</p>';
      return;
    }
    const nw = +$('tlk-new-w').value, nh = +$('tlk-new-h').value;
    const g = gcd(w, h);
    if (nw > 0 && !(nh > 0)) {
      const newH = Math.round(nw * h / w);
      out.innerHTML = `<div class="result"><div class="result-row"><span>Giữ tỷ lệ ${w / g}:${h / g}</span><strong>Rộng ${nw}px → cao ${newH}px</strong></div></div>`;
    } else if (nh > 0 && !(nw > 0)) {
      const newW = Math.round(nh * w / h);
      out.innerHTML = `<div class="result"><div class="result-row"><span>Giữ tỷ lệ ${w / g}:${h / g}</span><strong>Cao ${nh}px → rộng ${newW}px</strong></div></div>`;
    } else if (nw > 0 && nh > 0) {
      out.innerHTML = showErrors
        ? '<p class="error">Chỉ nhập một trong hai ô (rộng mới hoặc cao mới) để tính chiều còn lại.</p>'
        : '<p class="muted small">Chỉ nhập một trong hai ô (rộng mới hoặc cao mới) để tính chiều còn lại.</p>';
    } else {
      out.innerHTML = '<p class="muted small">Nhập rộng mới hoặc cao mới để tính chiều còn lại.</p>';
    }
  }

  const liveCalc = M2.debounce(function () { tryRender(false); tryKeep(false); }, 400);
  ['tlk-w', 'tlk-h', 'tlk-new-w', 'tlk-new-h'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
  tryKeep(true);
}
