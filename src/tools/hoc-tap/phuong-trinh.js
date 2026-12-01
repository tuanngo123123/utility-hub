// Giải phương trình bậc 1 (ax+b=0) và bậc 2 (ax²+bx+c=0) kèm các bước giải.
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung; tab đang mở quyết
// định ô nhập nào hiện trong thẻ nhập và kết quả nào render vào thẻ
// kết quả. Tính trực tiếp khi nhập, không nút Tính / Đặt lại; giá trị
// mặc định của các ô nhập chính là ví dụ tính sẵn. Công thức giữ trong
// init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung
// qua UH.m2. Note về Δ đặt dưới layout.
export const meta = {
  id: 'phuong-trinh',
  name: 'Giải phương trình',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Giải phương trình bậc nhất ax+b=0 và phương trình bậc hai ax²+bx+c=0 — hiển thị nghiệm, biệt thức delta và các bước giải chi tiết.',
  keywords: 'giải phương trình bậc 2, giải phương trình bậc 1, delta, nghiệm phương trình, ax2+bx+c=0',
  icon: '📐',
  seoTitle: 'Giải phương trình bậc 1 & bậc 2 — có bước giải chi tiết',
  seoDesc: 'Giải phương trình bậc nhất và bậc hai online: hiển thị nghiệm, biệt thức delta và từng bước giải.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="pt-tab-1">Bậc 1: ax + b = 0</button>
      <button type="button" class="tab" id="pt-tab-2">Bậc 2: ax² + bx + c = 0</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="pt-pane-1">
        <div class="grid-2">
          <div class="field m2-field">
            <label for="pt-a1">Hệ số a</label>
            <input id="pt-a1" class="m2-num" type="number" step="any" value="2" placeholder="Ví dụ: 2">
          </div>
          <div class="field m2-field">
            <label for="pt-b1">Hệ số b</label>
            <input id="pt-b1" class="m2-num" type="number" step="any" value="4" placeholder="Ví dụ: 4">
          </div>
        </div>
      </div>
      <div id="pt-pane-2" style="display:none">
        <div class="grid-3">
          <div class="field m2-field">
            <label for="pt-a2">Hệ số a</label>
            <input id="pt-a2" class="m2-num" type="number" step="any" value="1" placeholder="Ví dụ: 1">
          </div>
          <div class="field m2-field">
            <label for="pt-b2">Hệ số b</label>
            <input id="pt-b2" class="m2-num" type="number" step="any" value="-5" placeholder="Ví dụ: -5">
          </div>
          <div class="field m2-field">
            <label for="pt-c2">Hệ số c</label>
            <input id="pt-c2" class="m2-num" type="number" step="any" value="6" placeholder="Ví dụ: 6">
          </div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="pt-result-card">
      <div id="pt-out"></div>
    </div>
  </div>
  <p class="note">Phương trình bậc 2 dùng biệt thức Δ = b² − 4ac: Δ &gt; 0 có 2 nghiệm phân biệt, Δ = 0 có nghiệm kép, Δ &lt; 0 vô nghiệm thực. Công cụ này chỉ giải nghiệm thực.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('pt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('pt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const num = v => { const n = parseFloat(String(v).trim().replace(',', '.')); return isNaN(n) ? NaN : n; };
  // Số thập phân tối đa 4 chữ số, không ép số 0 cuối: 2,5 thay vì 2,5000.
  const fmtDec = n => {
    const r = Math.round(n * 10000) / 10000;
    return String(r).replace('.', ',');
  };
  const sgn = n => (n < 0 ? '− ' + fmtDec(Math.abs(n)) : '+ ' + fmtDec(n));

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 1;

  const sticky = M2.setupSticky({
    root,
    resultEl: $('pt-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả phương trình',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('pt-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  // Tab 1: ax + b = 0
  function renderTab1(showErrors) {
    const a = num($('pt-a1').value);
    const b = num($('pt-b1').value);
    if (isNaN(a) || isNaN(b)) {
      if (showErrors) {
        const bad = isNaN(a) ? $('pt-a1') : $('pt-b1');
        markErr(bad, 'Vui lòng nhập đủ hệ số a và b.');
        focusEl(bad);
      }
      M2.renderEmpty($('pt-out'), 'Nhập hệ số a và b để giải phương trình bậc 1.');
      return false;
    }
    const eq = fmtDec(a) + 'x ' + sgn(b) + ' = 0';
    if (a === 0) {
      const conclusion = b === 0
        ? 'Vô số nghiệm — mọi số thực x đều thỏa mãn (0 = 0).'
        : 'Vô nghiệm (' + fmtDec(b) + ' = 0 là sai).';
      const hero = b === 0 ? 'Vô số nghiệm' : 'Vô nghiệm';
      showResult({
        label: 'Kết luận',
        value: hero,
        pctLine: eq,
        rows: [
          { label: 'Phương trình', value: eq },
          { label: 'Kết luận', value: conclusion },
        ],
        steps: null,
        copyText: eq + ' → ' + conclusion,
        copyMsg: 'Đã chép kết quả phương trình',
        shareTitle: 'Giải phương trình',
        image: {
          title: 'GIẢI PHƯƠNG TRÌNH',
          file: 'phuong-trinh.png',
          heroLabel: 'Kết luận',
          heroValue: hero,
          pctLine: eq,
          rows: [
            ['Phương trình', eq, false],
            ['Kết luận', conclusion, true],
          ],
        },
      }, 'Kết luận', hero);
      return true;
    }
    const x = -b / a;
    showResult({
      label: 'Nghiệm',
      value: 'x = ' + fmtDec(x),
      pctLine: eq,
      rows: [
        { label: 'Phương trình', value: eq },
        { label: 'Nghiệm', value: 'x = ' + fmtDec(x) },
      ],
      steps: [
        { label: 'Chuyển vế', sub: '', amount: fmtDec(a) + 'x = ' + fmtDec(-b) },
        { label: 'Chia hai vế cho ' + fmtDec(a), sub: '', amount: 'x = ' + fmtDec(-b) + ' ÷ ' + fmtDec(a) },
      ],
      copyText: eq + ' → x = ' + fmtDec(x),
      copyMsg: 'Đã chép kết quả phương trình',
      shareTitle: 'Giải phương trình',
      image: {
        title: 'GIẢI PHƯƠNG TRÌNH',
        file: 'phuong-trinh.png',
        heroLabel: 'Nghiệm',
        heroValue: 'x = ' + fmtDec(x),
        pctLine: eq,
        rows: [
          ['Phương trình', eq, false],
          ['Nghiệm', 'x = ' + fmtDec(x), true],
        ],
      },
    }, 'Nghiệm', 'x = ' + fmtDec(x));
    return true;
  }

  // Tab 2: ax² + bx + c = 0
  function renderTab2(showErrors) {
    const a = num($('pt-a2').value);
    const b = num($('pt-b2').value);
    const c = num($('pt-c2').value);
    if (isNaN(a) || isNaN(b) || isNaN(c)) {
      if (showErrors) {
        const bad = isNaN(a) ? $('pt-a2') : isNaN(b) ? $('pt-b2') : $('pt-c2');
        markErr(bad, 'Vui lòng nhập đủ hệ số a, b và c.');
        focusEl(bad);
      }
      M2.renderEmpty($('pt-out'), 'Nhập hệ số a, b và c để giải phương trình bậc 2.');
      return false;
    }
    const eq = fmtDec(a) + 'x² ' + sgn(b) + 'x ' + sgn(c) + ' = 0';
    if (a === 0) {
      const note = 'a = 0 nên đây là phương trình bậc 1: ' + fmtDec(b) + 'x ' + sgn(c) + ' = 0. Hãy dùng tab "Bậc 1" để giải.';
      showResult({
        label: 'Lưu ý',
        value: 'a = 0 — phương trình bậc 1',
        pctLine: eq,
        rows: [
          { label: 'Phương trình', value: eq },
          { label: 'Lưu ý', value: note },
        ],
        steps: null,
        copyText: eq + ' → ' + note,
        copyMsg: 'Đã chép kết quả phương trình',
        shareTitle: 'Giải phương trình',
        image: {
          title: 'GIẢI PHƯƠNG TRÌNH',
          file: 'phuong-trinh.png',
          heroLabel: 'Lưu ý',
          heroValue: 'a = 0 — bậc 1',
          pctLine: eq,
          rows: [
            ['Phương trình', eq, false],
            ['Lưu ý', note, true],
          ],
        },
      }, 'Lưu ý', 'a = 0 — bậc 1');
      return true;
    }
    const delta = b * b - 4 * a * c;
    const deltaStep = { label: 'Tính biệt thức Δ = b² − 4ac', sub: 'Δ = ' + fmtDec(b) + '² − 4 × ' + fmtDec(a) + ' × ' + fmtDec(c), amount: 'Δ = ' + fmtDec(delta) };
    if (delta > 0) {
      const sq = Math.sqrt(delta);
      const x1 = (-b + sq) / (2 * a);
      const x2 = (-b - sq) / (2 * a);
      showResult({
        label: 'Hai nghiệm phân biệt',
        value: 'x₁ = ' + fmtDec(x1) + ', x₂ = ' + fmtDec(x2),
        pctLine: eq + ' · Δ = ' + fmtDec(delta),
        rows: [
          { label: 'Biệt thức Δ', value: 'Δ = ' + fmtDec(delta) },
          { label: 'Nghiệm x₁', value: 'x₁ = ' + fmtDec(x1) },
          { label: 'Nghiệm x₂', value: 'x₂ = ' + fmtDec(x2) },
        ],
        steps: [
          deltaStep,
          { label: 'Nghiệm x₁ = (−b + √Δ) / 2a', sub: '', amount: 'x₁ = ' + fmtDec(x1) },
          { label: 'Nghiệm x₂ = (−b − √Δ) / 2a', sub: '', amount: 'x₂ = ' + fmtDec(x2) },
        ],
        copyText: eq + ' → Δ = ' + fmtDec(delta) + ', x₁ = ' + fmtDec(x1) + ', x₂ = ' + fmtDec(x2),
        copyMsg: 'Đã chép kết quả phương trình',
        shareTitle: 'Giải phương trình',
        image: {
          title: 'GIẢI PHƯƠNG TRÌNH',
          file: 'phuong-trinh.png',
          heroLabel: 'Hai nghiệm phân biệt',
          heroValue: 'x₁ = ' + fmtDec(x1) + ', x₂ = ' + fmtDec(x2),
          pctLine: eq + ' · Δ = ' + fmtDec(delta),
          rows: [
            ['Biệt thức Δ', 'Δ = ' + fmtDec(delta), false],
            ['Nghiệm x₁', 'x₁ = ' + fmtDec(x1), false],
            ['Nghiệm x₂', 'x₂ = ' + fmtDec(x2), true],
          ],
        },
      }, 'Nghiệm', 'x₁ = ' + fmtDec(x1) + ', x₂ = ' + fmtDec(x2));
    } else if (delta === 0) {
      const x = -b / (2 * a);
      showResult({
        label: 'Nghiệm kép',
        value: 'x = ' + fmtDec(x),
        pctLine: eq + ' · Δ = 0',
        rows: [
          { label: 'Biệt thức Δ', value: 'Δ = 0' },
          { label: 'Nghiệm kép', value: 'x = ' + fmtDec(x) },
        ],
        steps: [
          deltaStep,
          { label: 'Nghiệm kép x = −b / 2a', sub: '', amount: 'x = ' + fmtDec(x) },
        ],
        copyText: eq + ' → Δ = 0, nghiệm kép x = ' + fmtDec(x),
        copyMsg: 'Đã chép kết quả phương trình',
        shareTitle: 'Giải phương trình',
        image: {
          title: 'GIẢI PHƯƠNG TRÌNH',
          file: 'phuong-trinh.png',
          heroLabel: 'Nghiệm kép',
          heroValue: 'x = ' + fmtDec(x),
          pctLine: eq + ' · Δ = 0',
          rows: [
            ['Biệt thức Δ', 'Δ = 0', false],
            ['Nghiệm kép', 'x = ' + fmtDec(x), true],
          ],
        },
      }, 'Nghiệm kép', 'x = ' + fmtDec(x));
    } else {
      showResult({
        label: 'Kết luận',
        value: 'Vô nghiệm thực',
        pctLine: eq + ' · Δ = ' + fmtDec(delta),
        rows: [
          { label: 'Biệt thức Δ', value: 'Δ = ' + fmtDec(delta) },
          { label: 'Kết luận', value: 'Δ < 0 — phương trình vô nghiệm thực (chỉ có nghiệm phức).' },
        ],
        steps: [deltaStep],
        copyText: eq + ' → Δ = ' + fmtDec(delta) + ', vô nghiệm thực',
        copyMsg: 'Đã chép kết quả phương trình',
        shareTitle: 'Giải phương trình',
        image: {
          title: 'GIẢI PHƯƠNG TRÌNH',
          file: 'phuong-trinh.png',
          heroLabel: 'Kết luận',
          heroValue: 'Vô nghiệm thực',
          pctLine: eq + ' · Δ = ' + fmtDec(delta),
          rows: [
            ['Biệt thức Δ', 'Δ = ' + fmtDec(delta), false],
            ['Kết luận', 'Vô nghiệm thực', true],
          ],
        },
      }, 'Kết luận', 'Vô nghiệm thực');
    }
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 1) return renderTab1(showErrors);
    return renderTab2(showErrors);
  }

  function showTab(n) {
    if (activeTab === n) return;
    activeTab = n;
    $('pt-tab-1').classList.toggle('tab-active', n === 1);
    $('pt-tab-2').classList.toggle('tab-active', n === 2);
    $('pt-pane-1').style.display = n === 1 ? '' : 'none';
    $('pt-pane-2').style.display = n === 2 ? '' : 'none';
    tryRender(true);
  }

  $('pt-tab-1').addEventListener('click', () => showTab(1));
  $('pt-tab-2').addEventListener('click', () => showTab(2));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['pt-a1', 'pt-b1', 'pt-a2', 'pt-b2', 'pt-c2'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
