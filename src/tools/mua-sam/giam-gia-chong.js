export const meta = {
  id: 'giam-gia-chong',
  name: 'Tính giảm giá chồng',
  category: 'Mua sắm',
  categorySlug: 'mua-sam',
  desc: 'Tính giá cuối khi giảm giá nhiều lần liên tiếp (giảm % rồi thêm voucher): giảm chồng không cộng dồn phần trăm.',
  keywords: ['giảm giá', 'giảm chồng', 'voucher', 'sale', 'khuyến mãi', 'tính giá cuối'],
  icon: '🏷️',
  seoTitle: 'Tính giảm giá chồng — Giảm 30% rồi 10% không phải 40%',
  seoDesc: 'Tính giá cuối khi giảm giá nhiều lần liên tiếp: giảm 30% rồi thêm voucher 10% thì còn bao nhiêu? Giảm chồng không cộng dồn %.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Giảm giá nhiều lần liên tiếp thì mỗi lần giảm tính trên giá đã giảm trước đó — <strong>không cộng dồn %</strong>.</p>
      <div class="field m2-field">
        <label for="gg-gia">Giá gốc</label>
        <span class="input-unit"><input id="gg-gia" class="m2-salary" type="text" inputmode="decimal" value="1.000.000" placeholder="Ví dụ: 1.000.000"><span class="unit">₫</span></span>
      </div>
      <p class="muted">Các mức giảm liên tiếp (%):</p>
      <div id="gg-rows"></div>
      <button class="btn btn-ghost" id="gg-add" type="button">+ Thêm một lần giảm</button>
    </div>
    <div class="m2-result-card" id="gg-result-card">
      <div id="gg-out"></div>
    </div>
  </div>
  <div id="gg-extra">
    <p class="note">Ví dụ: giảm 30% rồi thêm voucher 10% thì tổng giảm là 37% (còn 63% giá gốc), không phải 40% — vì voucher 10% chỉ tính trên giá sau khi đã giảm 30%.</p>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || ((n, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }).format(n));
  const parseNum = U.parseNum || (v => { const s = String(v == null ? '' : v).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('gg-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('gg-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  const rowsEl = $('gg-rows');

  const sticky = M2.setupSticky({
    root,
    resultEl: $('gg-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả giảm giá chồng',
  });

  function render(price, pcts, current, saved, effective, sumPct) {
    const steps = [];
    let running = price;
    pcts.forEach(function (p, idx) {
      const before = running;
      running = running * (1 - p / 100);
      steps.push({ label: 'Lần ' + (idx + 1) + ': giảm ' + fmtNum(p, 2) + '%', sub: 'từ ' + fmtVND(before), amount: fmtVND(running) });
    });
    const pctList = pcts.map(function (p) { return fmtNum(p, 2) + '%'; }).join(' rồi ');
    const pctLine = 'Giá gốc ' + fmtVND(price) + ' · Giảm ' + pctList;
    lastCopyText = pctLine + ' · Giá cuối phải trả: ' + fmtVND(current)
      + ' · Tổng tiền đã giảm: ' + fmtVND(saved) + ' (thực tế giảm ' + fmtNum(effective, 2) + '%)';
    M2.renderResult($('gg-out'), {
      label: 'Giá cuối phải trả',
      value: fmtVND(current),
      pctLine,
      rows: [
        { label: 'Tổng tiền đã giảm', value: fmtVND(saved) },
        { label: 'Tỷ lệ giảm thực tế', value: fmtNum(effective, 2) + '%' },
      ],
      steps,
      note: sumPct !== effective
        ? 'Lưu ý: cộng dồn các mức giảm được ' + fmtNum(sumPct, 2) + '% nhưng thực tế chỉ giảm ' + fmtNum(effective, 2) + '% — vì mỗi lần giảm tính trên giá đã giảm trước đó.'
        : '',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả giảm giá chồng',
      shareTitle: 'Tính giảm giá chồng',
      image: {
        title: 'GIẢM GIÁ CHỒNG',
        file: 'giam-gia-chong.png',
        heroLabel: 'Giá cuối phải trả',
        heroValue: fmtVND(current),
        pctLine,
        rows: [
          ['Giá gốc', fmtVND(price), false],
          ['Tổng tiền đã giảm', fmtVND(saved), false],
          ['Tỷ lệ giảm thực tế', fmtNum(effective, 2) + '%', false],
          ['Giá cuối phải trả', fmtVND(current), true],
        ],
      },
    }, stepsState);
    sticky.update('Giá cuối', fmtVND(current));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const price = parseNum($('gg-gia').value);
    if (isNaN(price) || price < 0) {
      if (showErrors) {
        markErr($('gg-gia'), 'Ô Giá gốc chưa đúng — nhập số từ 0 trở lên, ví dụ 1.000.000.');
        focusEl($('gg-gia'));
      }
      M2.renderEmpty($('gg-out'), 'Nhập giá gốc để tính giá cuối.');
      return false;
    }
    const pcts = [];
    let firstBad = null;
    const inputs = rowsEl.querySelectorAll('[data-gg-pct]');
    for (let i = 0; i < inputs.length; i++) {
      const p = parseNum(inputs[i].value);
      if (isNaN(p) || p < 0 || p > 100) {
        if (!firstBad) firstBad = inputs[i];
        if (showErrors) markErr(inputs[i], 'Mỗi mức giảm phải từ 0% đến 100%, ví dụ 30.');
      } else {
        pcts.push(p);
      }
    }
    if (firstBad) {
      if (showErrors) focusEl(firstBad);
      M2.renderEmpty($('gg-out'), 'Nhập các mức giảm để tính giá cuối.');
      return false;
    }
    if (pcts.length === 0) {
      M2.renderEmpty($('gg-out'), 'Nhập ít nhất 1 mức giảm để tính giá cuối.');
      return false;
    }
    let current = price;
    pcts.forEach(function (p) { current = current * (1 - p / 100); });
    const saved = price - current;
    const effective = price > 0 ? saved / price * 100 : 0;
    let sumPct = 0;
    pcts.forEach(function (p) { sumPct += p; });
    render(price, pcts, current, saved, effective, sumPct);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);

  function addRow(val) {
    const div = document.createElement('div');
    div.className = 'grid-2';
    div.setAttribute('data-gg-row', '');
    div.innerHTML = '<div class="field"><input type="number" data-gg-pct min="0" max="100" step="0.5" placeholder="Ví dụ: 30" value="' + (val == null ? '' : val) + '"></div>'
      + '<button class="btn btn-ghost" data-gg-xoa type="button">Xóa</button>';
    div.querySelector('[data-gg-pct]').addEventListener('input', liveCalc);
    div.querySelector('[data-gg-pct]').addEventListener('change', liveCalc);
    div.querySelector('[data-gg-xoa]').addEventListener('click', function () { div.remove(); liveCalc(); });
    rowsEl.appendChild(div);
    return div;
  }
  addRow(30);
  addRow(10);

  M2.bindMoneyFormat($('gg-gia'));
  $('gg-gia').addEventListener('input', liveCalc);
  $('gg-gia').addEventListener('change', liveCalc);
  $('gg-add').addEventListener('click', function () {
    const row = addRow('');
    const input = row.querySelector('[data-gg-pct]');
    if (input) input.focus();
    liveCalc();
  });

  tryRender(true);
}
