// Tính phân số: cộng trừ nhân chia, rút gọn, dạng thập phân, các bước giải.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại; giá trị mặc định của các ô nhập chính là ví dụ tính sẵn.
// Công thức giữ trong init() (gcd/lcm/simplify + các bước giải); thẻ kết
// quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'phan-so',
  name: 'Tính phân số',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Cộng, trừ, nhân, chia hai phân số — kết quả rút gọn tối giản, dạng thập phân và các bước giải từng bước.',
  keywords: 'tính phân số, cộng phân số, trừ phân số, nhân chia phân số, rút gọn phân số, quy đồng mẫu số',
  icon: '➗',
  seoTitle: 'Tính phân số — cộng trừ nhân chia & rút gọn có bước giải',
  seoDesc: 'Tính phân số online: cộng, trừ, nhân, chia hai phân số với kết quả rút gọn, dạng thập phân và các bước giải chi tiết.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <p class="muted">Nhập hai phân số và chọn phép tính để xem kết quả rút gọn, dạng thập phân và các bước giải.</p>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label>Phân số 1</label>
          <div class="grid-2">
            <input id="ps-a" class="m2-num" type="number" step="1" value="1" placeholder="Tử số" aria-label="Tử số phân số 1">
            <input id="ps-b" class="m2-num" type="number" step="1" value="2" placeholder="Mẫu số" aria-label="Mẫu số phân số 1">
          </div>
          <p class="hint">Tử số / mẫu số</p>
        </div>
        <div class="field m2-field">
          <label for="ps-op">Phép tính</label>
          <select id="ps-op" class="m2-select">
            <option value="+">Cộng (+)</option>
            <option value="-">Trừ (−)</option>
            <option value="*">Nhân (×)</option>
            <option value="/">Chia (÷)</option>
          </select>
        </div>
      </div>
      <div class="field m2-field">
        <label>Phân số 2</label>
        <div class="grid-2">
          <input id="ps-c" class="m2-num" type="number" step="1" value="1" placeholder="Tử số" aria-label="Tử số phân số 2">
          <input id="ps-d" class="m2-num" type="number" step="1" value="3" placeholder="Mẫu số" aria-label="Mẫu số phân số 2">
        </div>
        <p class="hint">Tử số / mẫu số</p>
      </div>
    </div>
    <div class="m2-result-card" id="ps-result-card">
      <div id="ps-out"></div>
    </div>
  </div>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ps-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ps-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b !== 0) { const t = b; b = a % b; a = t; }
    return a || 1;
  }

  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

  function simplify(n, d) {
    const g = gcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { n, d };
  }

  function fracStr(n, d) {
    if (d === 1) return String(n);
    return n + '/' + d;
  }

  // Số thập phân tối đa 4 chữ số, không ép số 0 cuối: 0,8333 / 0,5 / 1,875.
  function fmtDec(n, max) {
    const m = max == null ? 4 : max;
    const p = Math.pow(10, m);
    const r = Math.round(n * p) / p;
    return String(r).replace('.', ',');
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ps-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả phân số',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const a = parseInt($('ps-a').value, 10);
    const b = parseInt($('ps-b').value, 10);
    const c = parseInt($('ps-c').value, 10);
    const d = parseInt($('ps-d').value, 10);
    const op = $('ps-op').value;
    const vals = [['ps-a', a], ['ps-b', b], ['ps-c', c], ['ps-d', d]];
    const missing = vals.find(function (v) { return isNaN(v[1]); });
    if (missing) {
      if (showErrors) {
        markErr($(missing[0]), 'Vui lòng nhập đủ tử số và mẫu số của cả hai phân số.');
        focusEl($(missing[0]));
      }
      M2.renderEmpty($('ps-out'), 'Nhập đủ tử số và mẫu số của cả hai phân số để xem kết quả.');
      return false;
    }
    const zeroDen = b === 0 ? 'ps-b' : d === 0 ? 'ps-d' : null;
    if (zeroDen) {
      if (showErrors) {
        markErr($(zeroDen), 'Mẫu số không được bằng 0.');
        focusEl($(zeroDen));
      }
      M2.renderEmpty($('ps-out'), 'Nhập đủ tử số và mẫu số của cả hai phân số để xem kết quả.');
      return false;
    }
    if (op === '/' && c === 0) {
      if (showErrors) {
        markErr($('ps-c'), 'Không thể chia cho phân số bằng 0.');
        focusEl($('ps-c'));
      }
      M2.renderEmpty($('ps-out'), 'Nhập đủ tử số và mẫu số của cả hai phân số để xem kết quả.');
      return false;
    }

    const f1 = simplify(a, b);
    const f2 = simplify(c, d);
    let rn, rd;
    const steps = [];
    const opSym = op === '+' ? '+' : op === '-' ? '−' : op === '*' ? '×' : '÷';
    if (op === '+' || op === '-') {
      const m = lcm(f1.d, f2.d);
      const n1 = f1.n * (m / f1.d);
      const n2 = f2.n * (m / f2.d);
      const res = op === '+' ? n1 + n2 : n1 - n2;
      steps.push({ label: 'Quy đồng mẫu số ' + m, sub: fracStr(f1.n, f1.d) + ' = ' + fracStr(n1, m) + '; ' + fracStr(f2.n, f2.d) + ' = ' + fracStr(n2, m), amount: fracStr(n1, m) + ' ' + opSym + ' ' + fracStr(n2, m) });
      steps.push({ label: (op === '+' ? 'Cộng' : 'Trừ') + ' tử số, giữ nguyên mẫu số', sub: '', amount: fracStr(res, m) });
      const s = simplify(res, m);
      rn = s.n; rd = s.d;
      if (s.n !== res || s.d !== m) steps.push({ label: 'Rút gọn', sub: fracStr(res, m), amount: fracStr(s.n, s.d) });
    } else if (op === '*') {
      const rn0 = f1.n * f2.n;
      const rd0 = f1.d * f2.d;
      steps.push({ label: 'Nhân tử với tử, mẫu với mẫu', sub: fracStr(f1.n, f1.d) + ' × ' + fracStr(f2.n, f2.d), amount: fracStr(rn0, rd0) });
      const s = simplify(rn0, rd0);
      rn = s.n; rd = s.d;
      if (s.n !== rn0 || s.d !== rd0) steps.push({ label: 'Rút gọn', sub: fracStr(rn0, rd0), amount: fracStr(s.n, s.d) });
    } else {
      const rn0 = f1.n * f2.d;
      const rd0 = f1.d * f2.n;
      steps.push({ label: 'Nhân với phân số nghịch đảo', sub: fracStr(f1.n, f1.d) + ' ÷ ' + fracStr(f2.n, f2.d) + ' = ' + fracStr(f1.n, f1.d) + ' × ' + fracStr(f2.d, f2.n), amount: fracStr(rn0, rd0) });
      const s = simplify(rn0, rd0);
      rn = s.n; rd = s.d;
      if (s.n !== rn0 || s.d !== rd0) steps.push({ label: 'Rút gọn', sub: fracStr(rn0, rd0), amount: fracStr(s.n, s.d) });
    }
    const dec = rn / rd;
    const eq = fracStr(f1.n, f1.d) + ' ' + opSym + ' ' + fracStr(f2.n, f2.d) + ' = ' + fracStr(rn, rd) + ' ≈ ' + fmtDec(dec);
    lastCopyText = eq;
    M2.renderResult($('ps-out'), {
      label: 'Kết quả rút gọn',
      value: fracStr(rn, rd),
      pctLine: eq,
      rows: [
        { label: 'Dạng thập phân', value: fmtDec(dec) },
        { label: 'Phép tính', value: eq },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả phân số',
      shareTitle: 'Tính phân số',
      image: {
        title: 'TÍNH PHÂN SỐ',
        file: 'phan-so.png',
        heroLabel: 'Kết quả rút gọn',
        heroValue: fracStr(rn, rd),
        pctLine: eq,
        rows: [
          ['Kết quả rút gọn', fracStr(rn, rd), true],
          ['Dạng thập phân', fmtDec(dec), false],
          ['Phép tính', eq, false],
        ],
      },
    }, stepsState);
    sticky.update('Kết quả', fracStr(rn, rd));
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['ps-a', 'ps-b', 'ps-c', 'ps-d', 'ps-op'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
