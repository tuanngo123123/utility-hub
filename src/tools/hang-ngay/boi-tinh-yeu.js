// Bói tình yêu — % hợp nhau xác định từ hàm băm tên (cùng cặp tên luôn ra cùng kết
// quả) + lời nhận xét vui theo khoảng điểm.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Xem độ hợp nhau; ví dụ thành link chữ "Điền vào công cụ ↑". Hàm băm
// FNV-1a (normalizeName/hashStr), MESSAGES, hearts, cách sort tên để
// A+B = B+A, seed = hash(pair + '#' + dob), pct = 35 + (seed % 63) giữ
// nguyên trong init(). Thẻ kết quả, 3 nút, thanh dính đáy dùng chung qua
// UH.m2; nút Chép/Chia sẻ riêng của bản gốc bỏ (thẻ M2 đã có sẵn 4 nút).
export const meta = {
  id: 'boi-tinh-yeu',
  name: 'Bói tình yêu',
  category: 'Hằng ngày',
  categorySlug: 'hang-ngay',
  desc: 'Bói độ hợp nhau của hai người theo tên (và ngày sinh nếu có): % hợp nhau, lời nhận xét vui, nút chép và chia sẻ kết quả.',
  keywords: 'bói tình yêu, độ hợp nhau, bói tên, tình yêu, cặp đôi',
  icon: '💘',
  seoTitle: 'Bói tình yêu — Xem độ hợp nhau của hai người | Tiện Ích Hub',
  seoDesc: 'Nhập tên hai người để xem % hợp nhau kèm lời nhận xét vui. Kết quả cố định theo tên, có nút chép và chia sẻ.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhập tên hai người — kết quả chỉ để vui, đừng tin quá nhé!</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="bt-name1">Tên người thứ nhất</label>
          <input id="bt-name1" type="text" maxlength="50" placeholder="Ví dụ: Minh Tuấn">
        </div>
        <div class="field m2-field">
          <label for="bt-name2">Tên người thứ hai</label>
          <input id="bt-name2" type="text" maxlength="50" placeholder="Ví dụ: Thu Hương">
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="bt-dob1">Ngày sinh người 1 (không bắt buộc)</label>
          <input id="bt-dob1" type="date">
        </div>
        <div class="field m2-field">
          <label for="bt-dob2">Ngày sinh người 2 (không bắt buộc)</label>
          <input id="bt-dob2" type="date">
        </div>
      </div>
      <p class="muted">Ví dụ: Minh Tuấn ❤️ Thu Hương. <button type="button" class="m2-example-link" id="bt-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="bt-result-card">
      <div id="bt-out"></div>
    </div>
  </div>
  <p class="note">Chỉ mang tính giải trí. Tình cảm thật do hai người vun đắp, không do con số quyết định.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('bt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('bt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const MESSAGES = [
    { min: 90, text: 'Trời sinh một cặp! Hai bạn hiểu nhau như đã quen từ kiếp trước — giữ lấy nhau nhé.' },
    { min: 75, text: 'Hợp nhau lắm đấy! Có vài khác biệt nhỏ nhưng chính khác biệt đó làm hai bạn thú vị hơn.' },
    { min: 60, text: 'Khá hợp! Hai bạn có nền tảng tốt — chịu khó lắng nghe nhau một chút là tình cảm càng bền.' },
    { min: 45, text: 'Ở mức vừa phải. Hai bạn cần kiên nhẫn và chia sẻ nhiều hơn để hiểu nhau.' },
    { min: 30, text: 'Hơi khắc một chút — nhưng khắc khẩu cũng là một kiểu duyên. Cười nhiều hơn, giận ít đi nhé!' },
    { min: 0, text: 'Hai bạn là hai thái cực! Nếu vượt qua được khác biệt thì tình cảm sẽ rất đặc biệt đấy.' },
  ];

  function normalizeName(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/[^a-z ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function hearts(pct) {
    const n = Math.max(1, Math.round(pct / 20));
    return '❤️'.repeat(n) + '🤍'.repeat(5 - n);
  }

  let lastShareText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('bt-result-card'),
    getCopyText: () => lastShareText,
    copyMsg: 'Đã chép kết quả bói tình yêu',
  });

  function render(n1, n2, pct, msg) {
    lastShareText = n1 + ' ❤️ ' + n2 + ': ' + pct + '% hợp nhau! ' + msg + ' (Bói vui tại Tiện Ích Hub)';
    M2.renderResult($('bt-out'), {
      label: n1 + ' ❤️ ' + n2,
      value: pct + '% hợp nhau',
      pctLine: hearts(pct),
      rows: [],
      note: msg,
      copyText: lastShareText,
      copyMsg: 'Đã chép kết quả bói tình yêu',
      shareTitle: 'Bói tình yêu',
      image: {
        title: 'BÓI TÌNH YÊU',
        file: 'boi-tinh-yeu.png',
        heroLabel: n1 + ' ❤️ ' + n2,
        heroValue: pct + '% hợp nhau',
        pctLine: hearts(pct),
        rows: [
          ['Người thứ nhất', n1, false],
          ['Người thứ hai', n2, false],
          ['Độ hợp nhau', pct + '%', true],
        ],
      },
    }, stepsState);
    sticky.update('Độ hợp nhau', pct + '%');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const n1 = $('bt-name1').value.trim();
    const n2 = $('bt-name2').value.trim();
    if (!n1 || !n2) {
      M2.renderEmpty($('bt-out'), 'Nhập tên cả hai người để xem độ hợp nhau.');
      return false;
    }
    const a = normalizeName(n1);
    const b = normalizeName(n2);
    if (!a || !b) {
      if (showErrors) {
        const badEl = !a ? $('bt-name1') : $('bt-name2');
        markErr(badEl, 'Tên cần có ít nhất một chữ cái.');
        focusEl(badEl);
      }
      M2.renderEmpty($('bt-out'), 'Nhập tên cả hai người để xem độ hợp nhau.');
      return false;
    }
    // Sắp xếp để "A + B" và "B + A" cho cùng kết quả.
    const pair = [a, b].sort().join('|');
    const dob = [$('bt-dob1').value || '', $('bt-dob2').value || ''].sort().join('|');
    const seed = hashStr(pair + '#' + dob);
    const pct = 35 + (seed % 63); // 35–97%
    const msg = MESSAGES.find((m) => pct >= m.min).text;
    render(n1, n2, pct, msg);
    return true;
  }

  $('bt-example').addEventListener('click', function () {
    $('bt-name1').value = 'Minh Tuấn';
    $('bt-name2').value = 'Thu Hương';
    $('bt-dob1').value = '';
    $('bt-dob2').value = '';
    tryRender(false);
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['bt-name1', 'bt-name2', 'bt-dob1', 'bt-dob2'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
