// Kiểm tra số nguyên tố + phân tích thừa số nguyên tố + liệt kê số nguyên tố trong khoảng.
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết
// định ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ
// kết quả. Tính trực tiếp khi nhập, không nút Kiểm tra / Liệt kê /
// Đặt lại / Điền ví dụ; danh sách số nguyên tố đặt dưới bố cục 2 cột
// (như bảng lịch trả nợ của lai-vay). Công thức giữ trong init()
// (không có trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'so-nguyen-to',
  name: 'Kiểm tra số nguyên tố',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Kiểm tra một số có phải số nguyên tố không, phân tích thừa số nguyên tố nếu là hợp số, hoặc liệt kê số nguyên tố trong một khoảng.',
  keywords: 'kiểm tra số nguyên tố, phân tích thừa số nguyên tố, số nguyên tố là gì, liệt kê số nguyên tố, 97 có phải số nguyên tố',
  icon: '🔢',
  seoTitle: 'Kiểm tra số nguyên tố & phân tích thừa số nguyên tố',
  seoDesc: 'Kiểm tra số nguyên tố online: nhập một số để biết có phải số nguyên tố không, xem phân tích thừa số, hoặc liệt kê số nguyên tố trong khoảng.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="snt-tab-1">Kiểm tra 1 số</button>
      <button type="button" class="tab" id="snt-tab-2">Liệt kê trong khoảng</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="snt-pane-1">
        <div class="field m2-field">
          <label for="snt-n">Nhập một số nguyên</label>
          <input id="snt-n" class="m2-num" type="number" step="1" value="97" placeholder="Ví dụ: 97">
        </div>
      </div>
      <div id="snt-pane-2" style="display:none">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="snt-from">Từ số</label>
            <input id="snt-from" class="m2-num" type="number" step="1" value="1" placeholder="Ví dụ: 1">
          </div>
          <div class="field m2-field">
            <label for="snt-to">Đến số</label>
            <input id="snt-to" class="m2-num" type="number" step="1" value="100" placeholder="Ví dụ: 100">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="snt-result-card">
      <div id="snt-out"></div>
    </div>
  </div>
  <div id="snt-list"></div>
  <p class="note">Số nguyên tố là số nguyên lớn hơn 1 chỉ chia hết cho 1 và chính nó. Số 2 là số nguyên tố chẵn duy nhất; 1 không phải số nguyên tố cũng không phải hợp số. Danh sách hiển thị tối đa 10.000 số nguyên tố.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('snt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('snt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  const SUPER = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = n => String(n).split('').map(c => SUPER[c] || c).join('');
  // Hiển thị tối đa 2 chữ số thập phân, không ép số 0 cuối (như fmtDec đợt 5).
  const fmtDec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 });

  function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  function factorize(n) {
    const factors = [];
    let rest = n;
    for (let p = 2; p * p <= rest; p += (p === 2 ? 1 : 2)) {
      if (rest % p !== 0) continue;
      let count = 0;
      while (rest % p === 0) { rest /= p; count++; }
      factors.push({ p, count });
    }
    if (rest > 1) factors.push({ p: rest, count: 1 });
    return factors;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 1;

  const sticky = M2.setupSticky({
    root,
    resultEl: $('snt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả kiểm tra số nguyên tố',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('snt-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  function emptyOut(msg) {
    M2.renderEmpty($('snt-out'), msg);
    $('snt-list').innerHTML = '';
  }

  // Tab 1: kiểm tra 1 số.
  function renderTab1(showErrors) {
    const raw = $('snt-n').value.trim();
    const n = parseInt(raw, 10);
    if (raw === '' || isNaN(n)) {
      if (showErrors) {
        markErr($('snt-n'), 'Ô Nhập một số nguyên chưa đúng — nhập một số nguyên, ví dụ 97.');
        focusEl($('snt-n'));
      }
      emptyOut('Nhập một số nguyên để kiểm tra.');
      return false;
    }
    if (n < 0) {
      if (showErrors) {
        markErr($('snt-n'), 'Số âm không được xét là số nguyên tố. Vui lòng nhập số nguyên không âm.');
        focusEl($('snt-n'));
      }
      emptyOut('Nhập một số nguyên để kiểm tra.');
      return false;
    }
    if (n > 1000000000000) {
      if (showErrors) {
        markErr($('snt-n'), 'Số quá lớn — vui lòng nhập số nhỏ hơn 1.000.000.000.000 (10¹²).');
        focusEl($('snt-n'));
      }
      emptyOut('Nhập một số nguyên để kiểm tra.');
      return false;
    }
    $('snt-list').innerHTML = '';
    if (n < 2) {
      showResult({
        label: 'Kết quả kiểm tra',
        value: fmtNum(n) + ' không phải số nguyên tố',
        pctLine: 'Số nguyên tố phải lớn hơn 1',
        rows: [
          { label: 'Số đã nhập', value: fmtNum(n) },
          { label: 'Kết luận', value: 'Không phải số nguyên tố' },
        ],
        steps: [
          { label: 'Điều kiện số nguyên tố', sub: 'Số nguyên tố phải lớn hơn 1', amount: fmtNum(n) + ' ≤ 1' },
        ],
        copyText: fmtNum(n) + ' không phải số nguyên tố (số nguyên tố phải lớn hơn 1).',
        copyMsg: 'Đã chép kết quả kiểm tra số nguyên tố',
        shareTitle: 'Kiểm tra số nguyên tố',
        image: {
          title: 'KIỂM TRA SỐ NGUYÊN TỐ',
          file: 'so-nguyen-to.png',
          heroLabel: 'Kết quả kiểm tra',
          heroValue: fmtNum(n) + ' không phải số nguyên tố',
          pctLine: 'Số nguyên tố phải lớn hơn 1',
          rows: [
            ['Số đã nhập', fmtNum(n), false],
            ['Kết luận', 'Không phải số nguyên tố', true],
          ],
        },
      }, 'Kết quả', fmtNum(n) + ' không phải số nguyên tố');
      return true;
    }
    if (isPrime(n)) {
      showResult({
        label: 'Kết quả kiểm tra',
        value: fmtNum(n) + ' là số nguyên tố',
        pctLine: fmtNum(n) + ' chỉ chia hết cho 1 và chính nó',
        rows: [
          { label: 'Số đã nhập', value: fmtNum(n) },
          { label: 'Kết luận', value: 'Số nguyên tố ✓' },
        ],
        steps: [
          { label: 'Thử chia cho các số tới √' + fmtNum(n), sub: '√' + fmtNum(n) + ' ≈ ' + fmtDec(Math.sqrt(n)), amount: 'Không chia hết số nào' },
        ],
        copyText: fmtNum(n) + ' là số nguyên tố — ' + fmtNum(n) + ' chỉ chia hết cho 1 và chính nó.',
        copyMsg: 'Đã chép kết quả kiểm tra số nguyên tố',
        shareTitle: 'Kiểm tra số nguyên tố',
        image: {
          title: 'KIỂM TRA SỐ NGUYÊN TỐ',
          file: 'so-nguyen-to.png',
          heroLabel: 'Kết quả kiểm tra',
          heroValue: fmtNum(n) + ' là số nguyên tố',
          pctLine: fmtNum(n) + ' chỉ chia hết cho 1 và chính nó',
          rows: [
            ['Số đã nhập', fmtNum(n), false],
            ['Kết luận', 'Số nguyên tố', true],
          ],
        },
      }, 'Kết quả', fmtNum(n) + ' là số nguyên tố');
      return true;
    }
    const factors = factorize(n);
    const expr = factors.map(f => f.count === 1 ? String(f.p) : f.p + sup(f.count)).join(' × ');
    showResult({
      label: 'Kết quả kiểm tra',
      value: fmtNum(n) + ' là hợp số',
      pctLine: fmtNum(n) + ' chia hết cho ' + factors.map(f => f.p).join(', ') + ' (ngoài 1 và chính nó)',
      rows: [
        { label: 'Số đã nhập', value: fmtNum(n) },
        { label: 'Phân tích thừa số nguyên tố', value: fmtNum(n) + ' = ' + expr },
      ],
      steps: factors.map(f => ({
        label: 'Thừa số nguyên tố ' + fmtNum(f.p),
        sub: f.count > 1 ? 'Xuất hiện ' + f.count + ' lần' : 'Xuất hiện 1 lần',
        amount: f.count === 1 ? String(f.p) : f.p + sup(f.count),
      })).concat([
        { label: 'Kết quả phân tích', sub: '', amount: fmtNum(n) + ' = ' + expr },
      ]),
      copyText: fmtNum(n) + ' là hợp số — ' + fmtNum(n) + ' = ' + expr + '.',
      copyMsg: 'Đã chép kết quả kiểm tra số nguyên tố',
      shareTitle: 'Kiểm tra số nguyên tố',
      image: {
        title: 'KIỂM TRA SỐ NGUYÊN TỐ',
        file: 'so-nguyen-to.png',
        heroLabel: 'Kết quả kiểm tra',
        heroValue: fmtNum(n) + ' là hợp số',
        pctLine: fmtNum(n) + ' = ' + expr,
        rows: [
          ['Số đã nhập', fmtNum(n), false],
          ['Phân tích thừa số nguyên tố', fmtNum(n) + ' = ' + expr, false],
          ['Kết luận', 'Hợp số', true],
        ],
      },
    }, 'Kết quả', fmtNum(n) + ' là hợp số');
    return true;
  }

  // Tab 2: liệt kê số nguyên tố trong khoảng.
  function renderTab2(showErrors) {
    const fromRaw = $('snt-from').value.trim();
    const toRaw = $('snt-to').value.trim();
    const from = parseInt(fromRaw, 10);
    const to = parseInt(toRaw, 10);
    if (fromRaw === '' || toRaw === '' || isNaN(from) || isNaN(to)) {
      if (showErrors) {
        const badEl = (fromRaw === '' || isNaN(from)) ? $('snt-from') : $('snt-to');
        markErr(badEl, 'Vui lòng nhập đủ hai đầu của khoảng.');
        focusEl(badEl);
      }
      emptyOut('Nhập đủ hai đầu của khoảng để liệt kê số nguyên tố.');
      return false;
    }
    if (to < 2) {
      if (showErrors) {
        markErr($('snt-to'), 'Khoảng phải chứa số từ 2 trở lên mới có số nguyên tố.');
        focusEl($('snt-to'));
      }
      emptyOut('Nhập đủ hai đầu của khoảng để liệt kê số nguyên tố.');
      return false;
    }
    if (from > to) {
      if (showErrors) {
        markErr($('snt-from'), 'Số bắt đầu phải nhỏ hơn hoặc bằng số kết thúc.');
        focusEl($('snt-from'));
      }
      emptyOut('Nhập đủ hai đầu của khoảng để liệt kê số nguyên tố.');
      return false;
    }
    if (to > 10000000) {
      if (showErrors) {
        markErr($('snt-to'), 'Để trang chạy nhanh, giới hạn đến tối đa là 10.000.000.');
        focusEl($('snt-to'));
      }
      emptyOut('Nhập đủ hai đầu của khoảng để liệt kê số nguyên tố.');
      return false;
    }
    // Sàng Eratosthenes.
    const sieve = new Uint8Array(to + 1);
    sieve.fill(1);
    sieve[0] = 0;
    if (to >= 1) sieve[1] = 0;
    for (let i = 2; i * i <= to; i++) {
      if (!sieve[i]) continue;
      for (let j = i * i; j <= to; j += i) sieve[j] = 0;
    }
    const primes = [];
    for (let i = Math.max(2, from); i <= to; i++) {
      if (sieve[i]) primes.push(i);
    }
    const shown = primes.slice(0, 10000);
    const truncated = primes.length > 10000;
    const lo = Math.max(2, from);
    showResult({
      label: 'Số nguyên tố trong khoảng',
      value: fmtNum(primes.length) + ' số',
      pctLine: 'Khoảng ' + fmtNum(lo) + ' – ' + fmtNum(to) + (truncated ? ' · hiển thị 10.000 số đầu tiên' : ''),
      rows: [
        { label: 'Từ số', value: fmtNum(lo) },
        { label: 'Đến số', value: fmtNum(to) },
        { label: 'Số lượng', value: fmtNum(primes.length) + ' số' },
      ],
      steps: [
        { label: 'Phương pháp', sub: 'Sàng Eratosthenes tới ' + fmtNum(to), amount: fmtNum(primes.length) + ' số' },
      ],
      copyText: 'Số nguyên tố trong khoảng ' + fmtNum(lo) + ' – ' + fmtNum(to) + ': ' + fmtNum(primes.length) + ' số' + (truncated ? ' (hiển thị 10.000 số đầu tiên)' : '') + '.',
      copyMsg: 'Đã chép kết quả kiểm tra số nguyên tố',
      shareTitle: 'Kiểm tra số nguyên tố',
      image: {
        title: 'KIỂM TRA SỐ NGUYÊN TỐ',
        file: 'so-nguyen-to.png',
        heroLabel: 'Số nguyên tố trong khoảng',
        heroValue: fmtNum(primes.length) + ' số',
        pctLine: 'Khoảng ' + fmtNum(lo) + ' – ' + fmtNum(to),
        rows: [
          ['Từ số', fmtNum(lo), false],
          ['Đến số', fmtNum(to), false],
          ['Số lượng', fmtNum(primes.length) + ' số', true],
        ],
      },
    }, 'Số nguyên tố', fmtNum(primes.length) + ' số');
    $('snt-list').innerHTML = '<h3 class="m2-schedule-title">Danh sách số nguyên tố</h3>'
      + '<p class="m2-schedule-hint">Các số nguyên tố trong khoảng ' + fmtNum(lo) + ' – ' + fmtNum(to) + (truncated ? ' (hiển thị 10.000 số đầu tiên)' : '') + '.</p>'
      + '<p>' + shown.join(', ') + '</p>';
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 1) return renderTab1(showErrors);
    return renderTab2(showErrors);
  }

  [1, 2].forEach(function (k) {
    $('snt-tab-' + k).addEventListener('click', function () {
      if (activeTab === k) return;
      activeTab = k;
      [1, 2].forEach(function (j) {
        $('snt-tab-' + j).classList.toggle('tab-active', j === k);
        $('snt-pane-' + j).style.display = j === k ? '' : 'none';
      });
      tryRender(true);
    });
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['snt-n', 'snt-from', 'snt-to'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
