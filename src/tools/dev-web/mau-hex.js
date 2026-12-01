// Chuyển đổi màu HEX — HEX ↔ RGB/HSL, xem màu, copy từng định dạng, bảng màu gợi ý.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút "Xem
// màu" / "Đổi RGB → HEX" / "Đặt lại" / "Điền ví dụ". Gõ HEX đổi ngay, gõ
// R/G/B đổi ngay, color picker đổi ngay. hexToRgb / rgbToHex / rgbToHsl
// giữ nguyên trong init(), không thêm vào money-formulas.js. Thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2; swatch màu
// + nút Chép từng định dạng nằm trong thẻ kết quả, bảng màu gợi ý đặt
// dưới bố cục 2 cột.
export const meta = {
  id: 'mau-hex',
  name: 'Chuyển đổi màu HEX',
  category: 'Dev & web',
  categorySlug: 'dev-web',
  desc: 'Nhập mã HEX để xem màu và đổi sang RGB, HSL; hoặc nhập RGB để đổi ngược sang HEX. Kèm bảng màu gợi ý.',
  keywords: 'hex sang rgb, rgb sang hex, chuyển đổi màu, mã màu, hex to rgb, hsl',
  icon: '🎨',
  seoTitle: 'Chuyển đổi màu HEX ↔ RGB, HSL — Xem màu trực tiếp',
  seoDesc: 'Nhập mã HEX để đổi sang RGB và HSL, xem màu trực tiếp, chép từng định dạng. Có chiều ngược RGB sang HEX và bảng màu gợi ý.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="grid-2">
          <div class="field m2-field">
            <label for="mh-hex">Mã HEX</label>
            <input id="mh-hex" type="text" value="#1a5276" placeholder="#1a5276" autocomplete="off" spellcheck="false">
            <p class="hint">Dạng #RRGGBB hoặc #RGB, Ví dụ: #1a5276.</p>
          </div>
          <div class="field m2-field">
            <label for="mh-picker">Chọn màu trực tiếp</label>
            <input id="mh-picker" type="color" value="#1a5276">
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="field m2-field"><label>RGB → HEX</label></div>
        <div class="grid-3">
          <div class="field m2-field"><label for="mh-r">R (0–255)</label><input id="mh-r" type="number" min="0" max="255" step="1" value="26"></div>
          <div class="field m2-field"><label for="mh-g">G (0–255)</label><input id="mh-g" type="number" min="0" max="255" step="1" value="82"></div>
          <div class="field m2-field"><label for="mh-b">B (0–255)</label><input id="mh-b" type="number" min="0" max="255" step="1" value="118"></div>
        </div>
        <p class="hint">Gõ HEX, gõ R/G/B hay chọn màu — kết quả đổi ngay.</p>
      </div>
    </div>
    <div class="m2-result-card" id="mh-result-card">
      <div id="mh-swatch" class="result" style="display:none"><div class="result-row"><span>Màu đã chọn</span><strong id="mh-preview" style="display:inline-block;width:120px;height:48px;border-radius:8px;border:1px solid #ccc"></strong></div></div>
      <div id="mh-out"></div>
      <div id="mh-copy-formats"></div>
    </div>
  </div>
  <div class="field"><label>Bảng màu gợi ý — bấm để dùng</label></div>
  <div id="mh-palette"></div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const toast = U.toast || (() => {});
  const copyText = U.copyText || (t => (navigator.clipboard && navigator.clipboard.writeText) ? navigator.clipboard.writeText(t) : Promise.reject(new Error('no clipboard')));
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('mh-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('mh-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  // Nguồn nhập cuối cùng: 'hex' (ô HEX / picker / bảng màu) hay 'rgb' (ô R/G/B).
  let mode = 'hex';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('mh-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi màu',
  });

  function hexToRgb(hex) {
    let h = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), hex: '#' + h.toLowerCase() };
  }
  function rgbToHex(r, g, b) {
    const p = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return '#' + p(r) + p(g) + p(b);
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  function copyButton(text, label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-ghost copy-btn';
    b.textContent = label || 'Chép';
    b.addEventListener('click', () => copyText(text).then(() => toast('Đã chép ' + text)).catch(() => toast('Không chép được.')));
    return b;
  }
  function hideExtras() {
    $('mh-swatch').style.display = 'none';
    $('mh-copy-formats').innerHTML = '';
  }
  function show(c, source) {
    const hsl = rgbToHsl(c.r, c.g, c.b);
    const rgbStr = 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')';
    const hslStr = 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
    // Đồng bộ các ô còn lại (không chạm vào ô đang gõ).
    if (source !== 'hex') $('mh-hex').value = c.hex;
    if (source !== 'rgb') { $('mh-r').value = c.r; $('mh-g').value = c.g; $('mh-b').value = c.b; }
    $('mh-picker').value = c.hex;
    $('mh-swatch').style.display = '';
    $('mh-preview').style.background = c.hex;
    const pctLine = rgbStr + ' · ' + hslStr;
    lastCopyText = 'Màu ' + c.hex + ' · ' + rgbStr + ' · ' + hslStr;
    M2.renderResult($('mh-out'), {
      label: 'Mã HEX',
      value: c.hex,
      pctLine,
      rows: [
        { label: 'HEX', value: c.hex },
        { label: 'RGB', value: rgbStr },
        { label: 'HSL', value: hslStr },
      ],
      steps: [
        { label: 'HEX → RGB', sub: c.hex + ' → từng cặp ký tự hệ 16', amount: rgbStr },
        { label: 'RGB → HSL', sub: 'Đổi RGB (0–255) sang thang 0–1 rồi tính sắc độ', amount: hslStr },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi màu',
      shareTitle: 'Chuyển đổi màu HEX',
      image: {
        title: 'CHUYỂN ĐỔI MÀU HEX',
        file: 'mau-hex.png',
        heroLabel: 'Mã HEX',
        heroValue: c.hex,
        pctLine,
        rows: [
          ['HEX', c.hex, false],
          ['RGB', rgbStr, false],
          ['HSL', hslStr, false],
          ['Mã HEX', c.hex, true],
        ],
      },
    }, stepsState);
    sticky.update('Mã HEX', c.hex);
    // Nút Chép từng định dạng (giữ nguyên từ bản gốc).
    const box = $('mh-copy-formats');
    box.innerHTML = '';
    box.appendChild(copyButton(c.hex, 'Chép HEX'));
    box.appendChild(document.createTextNode(' '));
    box.appendChild(copyButton(rgbStr, 'Chép RGB'));
    box.appendChild(document.createTextNode(' '));
    box.appendChild(copyButton(hslStr, 'Chép HSL'));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (mode === 'rgb') {
      const raws = [$('mh-r').value.trim(), $('mh-g').value.trim(), $('mh-b').value.trim()];
      const labels = ['R', 'G', 'B'];
      const ids = ['mh-r', 'mh-g', 'mh-b'];
      // Còn ô trống (đang gõ dở): chỉ hiện thẻ trống, không lỗi đỏ.
      if (raws.some(v => v === '')) {
        hideExtras();
        M2.renderEmpty($('mh-out'), 'Nhập đủ 3 số R, G, B (0–255) hoặc nhập mã HEX để xem màu.');
        return false;
      }
      const vals = raws.map(v => Number(v));
      let bad = -1;
      vals.forEach(function (n, i) { if (isNaN(n) || n < 0 || n > 255) bad = i; });
      if (bad !== -1) {
        if (showErrors) {
          markErr($(ids[bad]), 'Ô ' + labels[bad] + ' chưa đúng — nhập số từ 0 đến 255.');
          focusEl($(ids[bad]));
        }
        hideExtras();
        M2.renderEmpty($('mh-out'), 'Nhập đủ 3 số R, G, B (0–255) hoặc nhập mã HEX để xem màu.');
        return false;
      }
      show(hexToRgb(rgbToHex(vals[0], vals[1], vals[2])), 'rgb');
      return true;
    }
    const raw = $('mh-hex').value;
    // Ô HEX trống (đang gõ dở): chỉ hiện thẻ trống, không lỗi đỏ.
    if (!raw.trim()) {
      hideExtras();
      M2.renderEmpty($('mh-out'), 'Nhập mã HEX (Ví dụ: #1a5276) hoặc nhập R, G, B để xem màu.');
      return false;
    }
    const c = hexToRgb(raw);
    if (!c) {
      if (showErrors) {
        markErr($('mh-hex'), 'Ô Mã HEX chưa đúng — nhập dạng #RRGGBB, Ví dụ: #1a5276.');
        focusEl($('mh-hex'));
      }
      hideExtras();
      M2.renderEmpty($('mh-out'), 'Nhập mã HEX (Ví dụ: #1a5276) hoặc nhập R, G, B để xem màu.');
      return false;
    }
    show(c, 'hex');
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('mh-hex').addEventListener('input', function () { mode = 'hex'; liveCalc(); });
  $('mh-hex').addEventListener('change', function () { mode = 'hex'; liveCalc(); });
  $('mh-picker').addEventListener('input', function () {
    $('mh-hex').value = $('mh-picker').value;
    mode = 'hex';
    liveCalc();
  });
  ['mh-r', 'mh-g', 'mh-b'].forEach(function (id) {
    $(id).addEventListener('input', function () { mode = 'rgb'; liveCalc(); });
    $(id).addEventListener('change', function () { mode = 'rgb'; liveCalc(); });
  });

  // Bảng màu gợi ý.
  const PALETTE = [
    ['Navy', '#1a5276'], ['Teal', '#148f77'], ['Vàng', '#f1c40f'], ['Cam', '#e67e22'],
    ['Đỏ', '#c0392b'], ['Xanh lá', '#27ae60'], ['Tím', '#8e44ad'], ['Hồng', '#e91e63'],
    ['Nâu', '#795548'], ['Xám', '#7f8c8d'], ['Đen', '#222222'], ['Trắng', '#ffffff'],
  ];
  $('mh-palette').innerHTML = PALETTE.map(p =>
    `<button type="button" class="chip" data-mh-color="${p[1]}" style="background:${p[1]};color:${p[1] === '#ffffff' || p[1] === '#f1c40f' ? '#222' : '#fff'}">${p[0]} ${p[1]}</button>`
  ).join(' ');
  root.querySelectorAll('[data-mh-color]').forEach(b => {
    b.addEventListener('click', () => {
      $('mh-hex').value = b.getAttribute('data-mh-color');
      mode = 'hex';
      tryRender(false);
    });
  });

  tryRender(true);
}
