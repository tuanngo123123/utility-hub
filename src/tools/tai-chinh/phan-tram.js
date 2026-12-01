// Tính phần trăm & giá sau giảm — 4 phép tính.
// Bố cục MẪU 2: 4 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết
// định ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ
// kết quả. Tính trực tiếp khi nhập, không nút Tính / Đặt lại / Điền
// ví dụ; giá trị mặc định của các ô nhập chính là ví dụ tính sẵn.
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'phan-tram',
  name: 'Tính phần trăm & giá sau giảm',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Bốn phép tính phần trăm thường dùng: X là bao nhiêu % của Y, X% của Y là bao nhiêu, tăng/giảm bao nhiêu %, và giá sau khi giảm nhiều lần.',
  keywords: 'tính phần trăm, phần trăm của, tăng bao nhiêu phần trăm, giá sau giảm, giảm giá nhiều lần',
  icon: '🔢',
  seoTitle: 'Tính phần trăm & giá sau giảm — 4 phép tính thường dùng',
  seoDesc: 'Tính X là bao nhiêu % của Y, X% của Y, phần trăm tăng/giảm, và giá sau khi giảm giá nhiều lần. Tính ngay, miễn phí.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="pt-tab-1">X là bao nhiêu % của Y</button>
      <button type="button" class="tab" id="pt-tab-2">X% của Y</button>
      <button type="button" class="tab" id="pt-tab-3">Tăng/giảm %</button>
      <button type="button" class="tab" id="pt-tab-4">Giá sau giảm</button>
    </div>
  </div>

  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="pt-pane-1">
        <div class="m2-row2">
          <div class="field m2-field"><label for="pt-1x">X</label><input id="pt-1x" class="m2-num" type="text" inputmode="decimal" value="25"></div>
          <div class="field m2-field"><label for="pt-1y">Y</label><input id="pt-1y" class="m2-num" type="text" inputmode="decimal" value="200"></div>
        </div>
      </div>

      <div id="pt-pane-2" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field"><label for="pt-2x">X (%)</label><span class="input-unit"><input id="pt-2x" class="m2-num" type="text" inputmode="decimal" value="15"><span class="unit">%</span></span></div>
          <div class="field m2-field"><label for="pt-2y">Y</label><span class="input-unit"><input id="pt-2y" class="m2-salary" type="text" inputmode="decimal" value="200.000"><span class="unit">₫</span></span></div>
        </div>
      </div>

      <div id="pt-pane-3" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field"><label for="pt-3a">Giá trị ban đầu (A)</label><input id="pt-3a" class="m2-num" type="text" inputmode="decimal" value="100"></div>
          <div class="field m2-field"><label for="pt-3b">Giá trị sau (B)</label><input id="pt-3b" class="m2-num" type="text" inputmode="decimal" value="120"></div>
        </div>
      </div>

      <div id="pt-pane-4" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field"><label for="pt-4price">Giá gốc (₫)</label><span class="input-unit"><input id="pt-4price" class="m2-salary" type="text" inputmode="decimal" value="500.000"><span class="unit">₫</span></span></div>
          <div class="field m2-field"><label for="pt-4disc">Các lần giảm (%) — cách nhau bằng dấu phẩy</label><input id="pt-4disc" class="m2-num" type="text" inputmode="decimal" value="20, 10" placeholder="Ví dụ: 20, 10"></div>
        </div>
        <p class="note">Giảm nhiều lần tính nối tiếp: giảm 20% rồi giảm 10% trên giá đã giảm (không phải giảm 30% một lúc).</p>
      </div>
    </div>
    <div class="m2-result-card" id="pt-result-card">
      <div id="pt-out"></div>
    </div>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('pt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('pt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function fmtPct(n) {
    // Hiển thị % gọn: 12,5 thay vì 12.5000000001
    return (Math.round(n * 100) / 100).toLocaleString('vi-VN');
  }
  function fmtVal(n) {
    return Number.isInteger(n) ? fmtNum(n) : n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = '1';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('pt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tính phần trăm',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('pt-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab 1: X là bao nhiêu % của Y
  function renderTab1(showErrors) {
    const xRaw = $('pt-1x').value.trim();
    const yRaw = $('pt-1y').value.trim();
    if (!xRaw || !yRaw) {
      M2.renderEmpty($('pt-out'), 'Nhập X và Y để tính X là bao nhiêu % của Y.');
      return false;
    }
    const x = parseNum(xRaw), y = parseNum(yRaw);
    if (y === 0) {
      if (showErrors) {
        markErr($('pt-1y'), 'Ô Y chưa đúng — nhập số khác 0, ví dụ 200.');
        focusEl($('pt-1y'));
      }
      M2.renderEmpty($('pt-out'), 'Nhập X và Y để tính X là bao nhiêu % của Y.');
      return false;
    }
    const pct = x / y * 100;
    showResult({
      label: fmtVal(x) + ' là bao nhiêu % của ' + fmtVal(y),
      value: fmtPct(pct) + '%',
      rows: [
        { label: 'X', value: fmtVal(x) },
        { label: 'Y', value: fmtVal(y) },
      ],
      steps: [
        { label: 'X ÷ Y × 100', sub: fmtVal(x) + ' ÷ ' + fmtVal(y) + ' × 100', amount: fmtPct(pct) + '%' },
      ],
      copyText: fmtVal(x) + ' là ' + fmtPct(pct) + '% của ' + fmtVal(y),
      copyMsg: 'Đã chép kết quả tính phần trăm',
      shareTitle: 'Tính phần trăm & giá sau giảm',
      image: {
        title: 'TÍNH PHẦN TRĂM & GIÁ SAU GIẢM',
        file: 'phan-tram.png',
        heroLabel: fmtVal(x) + ' là bao nhiêu % của ' + fmtVal(y),
        heroValue: fmtPct(pct) + '%',
        rows: [
          ['X', fmtVal(x), false],
          ['Y', fmtVal(y), false],
          ['Kết quả', fmtPct(pct) + '%', true],
        ],
      },
    }, 'Phần trăm', fmtPct(pct) + '%');
    return true;
  }

  // Tab 2: X% của Y
  function renderTab2() {
    const xRaw = $('pt-2x').value.trim();
    const yRaw = $('pt-2y').value.trim();
    if (!xRaw || !yRaw) {
      M2.renderEmpty($('pt-out'), 'Nhập X (%) và Y để tính X% của Y.');
      return false;
    }
    const x = parseNum(xRaw), y = parseNum(yRaw);
    const res = x / 100 * y;
    showResult({
      label: fmtPct(x) + '% của ' + fmtVal(y) + ' là',
      value: fmtVal(res),
      rows: [
        { label: 'Tỷ lệ', value: fmtPct(x) + '%' },
        { label: 'Y', value: fmtVal(y) },
      ],
      steps: [
        { label: 'X% × Y', sub: fmtPct(x) + '% × ' + fmtVal(y), amount: fmtVal(res) },
      ],
      copyText: fmtPct(x) + '% của ' + fmtVal(y) + ' là ' + fmtVal(res),
      copyMsg: 'Đã chép kết quả tính phần trăm',
      shareTitle: 'Tính phần trăm & giá sau giảm',
      image: {
        title: 'TÍNH PHẦN TRĂM & GIÁ SAU GIẢM',
        file: 'phan-tram.png',
        heroLabel: fmtPct(x) + '% của ' + fmtVal(y) + ' là',
        heroValue: fmtVal(res),
        rows: [
          ['Tỷ lệ', fmtPct(x) + '%', false],
          ['Y', fmtVal(y), false],
          ['Kết quả', fmtVal(res), true],
        ],
      },
    }, 'Kết quả', fmtVal(res));
    return true;
  }

  // Tab 3: Tăng/giảm %
  function renderTab3(showErrors) {
    const aRaw = $('pt-3a').value.trim();
    const bRaw = $('pt-3b').value.trim();
    if (!aRaw || !bRaw) {
      M2.renderEmpty($('pt-out'), 'Nhập giá trị ban đầu và giá trị sau để tính % tăng/giảm.');
      return false;
    }
    const a = parseNum(aRaw), b = parseNum(bRaw);
    if (a === 0) {
      if (showErrors) {
        markErr($('pt-3a'), 'Ô Giá trị ban đầu chưa đúng — nhập số khác 0, ví dụ 100.');
        focusEl($('pt-3a'));
      }
      M2.renderEmpty($('pt-out'), 'Nhập giá trị ban đầu và giá trị sau để tính % tăng/giảm.');
      return false;
    }
    const pct = (b - a) / Math.abs(a) * 100;
    const dir = pct > 0 ? 'Tăng' : pct < 0 ? 'Giảm' : 'Không đổi';
    const main = dir + ' ' + fmtPct(Math.abs(pct)) + '%';
    showResult({
      label: 'Thay đổi từ ' + fmtVal(a) + ' thành ' + fmtVal(b),
      value: main,
      rows: [
        { label: 'Chênh lệch tuyệt đối', value: fmtVal(b - a) },
        { label: 'Giá trị ban đầu (A)', value: fmtVal(a) },
        { label: 'Giá trị sau (B)', value: fmtVal(b) },
      ],
      steps: [
        { label: 'Chênh lệch (B − A)', sub: fmtVal(b) + ' − ' + fmtVal(a), amount: fmtVal(b - a) },
        { label: 'Chia cho |A| rồi × 100', sub: fmtVal(b - a) + ' ÷ ' + fmtVal(Math.abs(a)) + ' × 100', amount: fmtPct(pct) + '%' },
      ],
      copyText: 'Từ ' + fmtVal(a) + ' lên ' + fmtVal(b) + ': ' + main + ' (chênh lệch ' + fmtVal(b - a) + ')',
      copyMsg: 'Đã chép kết quả tính phần trăm',
      shareTitle: 'Tính phần trăm & giá sau giảm',
      image: {
        title: 'TÍNH PHẦN TRĂM & GIÁ SAU GIẢM',
        file: 'phan-tram.png',
        heroLabel: 'Thay đổi từ ' + fmtVal(a) + ' thành ' + fmtVal(b),
        heroValue: main,
        rows: [
          ['Giá trị ban đầu (A)', fmtVal(a), false],
          ['Giá trị sau (B)', fmtVal(b), false],
          ['Chênh lệch tuyệt đối', fmtVal(b - a), false],
          ['Thay đổi', main, true],
        ],
      },
    }, 'Thay đổi', main);
    return true;
  }

  // Tab 4: Giá sau giảm nhiều lần
  function renderTab4(showErrors) {
    const priceRaw = $('pt-4price').value.trim();
    const discRaw = $('pt-4disc').value.trim();
    if (!priceRaw && !discRaw) {
      M2.renderEmpty($('pt-out'), 'Nhập giá gốc và các mức giảm để tính giá sau cùng.');
      return false;
    }
    const price = parseNum(priceRaw);
    const discs = discRaw.split(',').map(s => parseFloat(s.trim().replace('%', ''))).filter(n => !isNaN(n) && n >= 0 && n <= 100);
    if (!(price > 0)) {
      if (showErrors) {
        markErr($('pt-4price'), 'Ô Giá gốc chưa đúng — nhập số lớn hơn 0, ví dụ 500.000.');
        focusEl($('pt-4price'));
      }
      M2.renderEmpty($('pt-out'), 'Nhập giá gốc và các mức giảm để tính giá sau cùng.');
      return false;
    }
    if (!discs.length) {
      if (showErrors) {
        markErr($('pt-4disc'), 'Ô Các lần giảm chưa đúng — nhập ít nhất một mức giảm (0–100%), ví dụ: 20, 10.');
        focusEl($('pt-4disc'));
      }
      M2.renderEmpty($('pt-out'), 'Nhập giá gốc và các mức giảm để tính giá sau cùng.');
      return false;
    }
    let cur = price;
    const steps = discs.map(d => { const before = cur; cur = cur * (1 - d / 100); return { d, before, after: cur }; });
    const saved = price - cur;
    const savedPct = (price - cur) / price * 100;
    const discLabel = discs.map(d => fmtPct(d) + '%').join(' rồi ');
    showResult({
      label: 'Giá sau cùng',
      value: fmtVND(cur),
      pctLine: 'Giá gốc ' + fmtVND(price) + ' · Giảm ' + discLabel,
      rows: [
        { label: 'Giá gốc', value: fmtVND(price) },
        { label: 'Tổng tiết kiệm', value: fmtVND(saved) },
        { label: 'Tỷ lệ tiết kiệm', value: fmtPct(savedPct) + '%' },
      ],
      steps: steps.map(s => ({ label: 'Giảm ' + fmtPct(s.d) + '%', sub: 'Từ ' + fmtVND(s.before), amount: fmtVND(s.after) }))
        .concat([{ label: 'Giá sau cùng', sub: 'Sau ' + discs.length + ' lần giảm', amount: fmtVND(cur) }]),
      copyText: 'Giá gốc ' + fmtVND(price) + ', giảm ' + discLabel + ' → giá sau cùng ' + fmtVND(cur) + ', tiết kiệm ' + fmtVND(saved) + ' (' + fmtPct(savedPct) + '%)',
      copyMsg: 'Đã chép kết quả tính phần trăm',
      shareTitle: 'Tính phần trăm & giá sau giảm',
      image: {
        title: 'TÍNH PHẦN TRĂM & GIÁ SAU GIẢM',
        file: 'phan-tram.png',
        heroLabel: 'Giá sau cùng',
        heroValue: fmtVND(cur),
        pctLine: 'Giá gốc ' + fmtVND(price) + ' · Giảm ' + discLabel,
        rows: [
          ['Giá gốc', fmtVND(price), false],
          ['Tổng tiết kiệm', fmtVND(saved) + ' (' + fmtPct(savedPct) + '%)', false],
          ['Giá sau cùng', fmtVND(cur), true],
        ],
      },
    }, 'Giá sau cùng', fmtVND(cur));
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === '1') return renderTab1(showErrors);
    if (activeTab === '2') return renderTab2();
    if (activeTab === '3') return renderTab3(showErrors);
    return renderTab4(showErrors);
  }

  ['1', '2', '3', '4'].forEach(k => {
    $('pt-tab-' + k).addEventListener('click', () => {
      if (activeTab === k) return;
      activeTab = k;
      ['1', '2', '3', '4'].forEach(j => {
        $('pt-tab-' + j).classList.toggle('tab-active', j === k);
        $('pt-pane-' + j).style.display = j === k ? '' : 'none';
      });
      tryRender(true);
    });
  });

  M2.bindMoneyFormat($('pt-2y'));
  M2.bindMoneyFormat($('pt-4price'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['pt-1x', 'pt-1y', 'pt-2x', 'pt-2y', 'pt-3a', 'pt-3b', 'pt-4price', 'pt-4disc'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
