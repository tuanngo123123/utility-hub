// Đổi số 1–3999 ↔ số La Mã hai chiều.
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung theo tab đang mở,
// tính trực tiếp khi gõ, không nút Đổi / Đặt lại / Điền ví dụ; bảng
// tra cứu I–XX đặt dưới bố cục 2 cột. Công thức giữ trong init()
// (không có trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút,
// thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'so-la-ma',
  name: 'Đổi số La Mã',
  category: 'Học tập',
  categorySlug: 'hoc-tap',
  desc: 'Chuyển đổi hai chiều giữa số Ả Rập (1–3999) và số La Mã, kèm bảng tra cứu số La Mã từ I đến XX.',
  keywords: 'đổi số la mã, số la mã 2026, roman numeral, XIV là số mấy, bảng số la mã',
  icon: '🏛️',
  seoTitle: 'Đổi số La Mã — số Ả Rập ↔ số La Mã 1–3999',
  seoDesc: 'Chuyển đổi số La Mã online hai chiều: số Ả Rập sang La Mã và ngược lại (1–3999), kèm bảng tra I–XX.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="lm-tab-1">Số → La Mã</button>
      <button type="button" class="tab" id="lm-tab-2">La Mã → số</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="lm-pane-1">
        <div class="field m2-field">
          <label for="lm-num">Số Ả Rập (1–3999)</label>
          <input id="lm-num" class="m2-num" type="number" min="1" max="3999" step="1" value="2026" placeholder="Ví dụ: 2026">
        </div>
      </div>
      <div id="lm-pane-2" style="display:none">
        <div class="field m2-field">
          <label for="lm-roman">Số La Mã</label>
          <input id="lm-roman" class="m2-num" type="text" value="XIV" placeholder="Ví dụ: XIV">
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="lm-result-card">
      <div id="lm-out"></div>
    </div>
  </div>
  <table class="tbl">
    <thead><tr><th>Số</th><th>La Mã</th><th>Số</th><th>La Mã</th><th>Số</th><th>La Mã</th><th>Số</th><th>La Mã</th></tr></thead>
    <tbody>
      <tr><td>1</td><td>I</td><td>6</td><td>VI</td><td>11</td><td>XI</td><td>16</td><td>XVI</td></tr>
      <tr><td>2</td><td>II</td><td>7</td><td>VII</td><td>12</td><td>XII</td><td>17</td><td>XVII</td></tr>
      <tr><td>3</td><td>III</td><td>8</td><td>VIII</td><td>13</td><td>XIII</td><td>18</td><td>XVIII</td></tr>
      <tr><td>4</td><td>IV</td><td>9</td><td>IX</td><td>14</td><td>XIV</td><td>19</td><td>XIX</td></tr>
      <tr><td>5</td><td>V</td><td>10</td><td>X</td><td>15</td><td>XV</td><td>20</td><td>XX</td></tr>
    </tbody>
  </table>
  <p class="note">Ký hiệu: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Số La Mã dùng quy tắc trừ: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. Hệ La Mã cổ điển chỉ biểu diễn được số 1–3999.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('lm-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('lm-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const TABLE = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  const VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const ROMAN_RE = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

  function toRoman(n) {
    let out = '';
    for (const [v, s] of TABLE) {
      while (n >= v) { out += s; n -= v; }
    }
    return out;
  }

  function fromRoman(s) {
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = VALUES[s[i]];
      const next = i + 1 < s.length ? VALUES[s[i + 1]] : 0;
      total += cur < next ? -cur : cur;
    }
    return total;
  }

  function breakdown(n) {
    const parts = [];
    let rest = n;
    for (const [v, s] of TABLE) {
      while (rest >= v) { parts.push(s + ' = ' + v); rest -= v; }
    }
    return parts.join(' + ');
  }

  function breakdownSteps(n) {
    const steps = [];
    let rest = n;
    for (const [v, s] of TABLE) {
      while (rest >= v) {
        rest -= v;
        steps.push({ label: s + ' = ' + v, sub: 'Còn lại ' + rest, amount: s });
      }
    }
    return steps;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 1;

  const sticky = M2.setupSticky({
    root,
    resultEl: $('lm-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đổi số La Mã',
  });

  function renderToRoman(showErrors) {
    const n = parseInt($('lm-num').value, 10);
    if (isNaN(n) || n < 1 || n > 3999) {
      if (showErrors) {
        markErr($('lm-num'), 'Ô Số Ả Rập chưa đúng — nhập số nguyên từ 1 đến 3999, ví dụ 2026.');
        focusEl($('lm-num'));
      }
      M2.renderEmpty($('lm-out'), 'Nhập số từ 1 đến 3999 để đổi sang số La Mã.');
      return false;
    }
    const r = toRoman(n);
    const parts = breakdown(n);
    lastCopyText = n + ' = ' + r + ' (' + parts + ')';
    M2.renderResult($('lm-out'), {
      label: n + ' viết bằng số La Mã',
      value: r,
      rows: [
        { label: 'Cách tách', value: parts },
      ],
      steps: breakdownSteps(n),
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi số La Mã',
      shareTitle: 'Đổi số La Mã',
      image: {
        title: 'ĐỔI SỐ LA MÃ',
        file: 'so-la-ma.png',
        heroLabel: n + ' viết bằng số La Mã',
        heroValue: r,
        pctLine: parts,
        rows: [
          ['Số Ả Rập', String(n), false],
          ['Số La Mã', r, true],
        ],
      },
    }, stepsState);
    sticky.update('Số La Mã', r);
    return true;
  }

  function renderFromRoman(showErrors) {
    const s = $('lm-roman').value.trim().toUpperCase();
    if (!s || !ROMAN_RE.test(s)) {
      if (showErrors) {
        markErr($('lm-roman'), 'Ô Số La Mã chưa đúng — chỉ dùng các ký tự I, V, X, L, C, D, M theo đúng quy tắc (ví dụ: XIV, MMXXVI).');
        focusEl($('lm-roman'));
      }
      M2.renderEmpty($('lm-out'), 'Nhập số La Mã để đổi sang số Ả Rập.');
      return false;
    }
    const n = fromRoman(s);
    const back = toRoman(n);
    lastCopyText = s + ' = ' + n + ' (kiểm tra ngược: ' + n + ' → ' + back + ')';
    M2.renderResult($('lm-out'), {
      label: s + ' viết bằng số Ả Rập',
      value: String(n),
      rows: [
        { label: 'Kiểm tra ngược', value: n + ' → ' + back },
      ],
      steps: [
        { label: 'Số La Mã', sub: 'Theo quy tắc trừ', amount: s },
        { label: 'Cộng/trừ từng ký tự', sub: 'Ký tự đứng trước ký tự lớn hơn thì trừ, còn lại thì cộng', amount: String(n) },
        { label: 'Kiểm tra ngược', sub: n + ' đổi lại thành số La Mã', amount: back },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đổi số La Mã',
      shareTitle: 'Đổi số La Mã',
      image: {
        title: 'ĐỔI SỐ LA MÃ',
        file: 'so-la-ma.png',
        heroLabel: s + ' viết bằng số Ả Rập',
        heroValue: String(n),
        pctLine: 'Kiểm tra ngược: ' + n + ' → ' + back,
        rows: [
          ['Số La Mã', s, false],
          ['Số Ả Rập', String(n), true],
        ],
      },
    }, stepsState);
    sticky.update('Số Ả Rập', String(n));
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 1) return renderToRoman(showErrors);
    return renderFromRoman(showErrors);
  }

  function showTab(n) {
    if (activeTab === n) return;
    activeTab = n;
    $('lm-tab-1').classList.toggle('tab-active', n === 1);
    $('lm-tab-2').classList.toggle('tab-active', n === 2);
    $('lm-pane-1').style.display = n === 1 ? '' : 'none';
    $('lm-pane-2').style.display = n === 2 ? '' : 'none';
    tryRender(true);
  }

  $('lm-tab-1').addEventListener('click', () => showTab(1));
  $('lm-tab-2').addEventListener('click', () => showTab(2));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('lm-num').addEventListener('input', liveCalc);
  $('lm-num').addEventListener('change', liveCalc);
  $('lm-roman').addEventListener('input', function () {
    const el = $('lm-roman');
    const upper = el.value.toUpperCase();
    if (el.value !== upper) el.value = upper;
    liveCalc();
  });
  $('lm-roman').addEventListener('change', liveCalc);

  tryRender(true);
}
