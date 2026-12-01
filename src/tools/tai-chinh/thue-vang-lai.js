// Thuế vãng lai & khấu trừ 10% — thu nhập không có hợp đồng lao động.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; số mặc định chính là ví dụ tính sẵn. Công thức
// giữ nguyên trong init() (không có trong M2_CALC, không thêm vào
// money-formulas.js); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'thue-vang-lai',
  name: 'Thuế vãng lai & khấu trừ 10%',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Tính thuế khấu trừ 10% cho thu nhập vãng lai (không hợp đồng lao động): chi trả từ 2.000.000₫/lần trở lên thì khấu trừ 10%, dưới 2 triệu thì không.',
  keywords: 'thuế vãng lai, khấu trừ 10%, thuế thu nhập vãng lai, không hợp đồng lao động, thuế 10% freelancer',
  icon: '📝',
  seoTitle: 'Thuế vãng lai & khấu trừ 10% — thu nhập không hợp đồng lao động',
  seoDesc: 'Tính thuế khấu trừ 10% cho thu nhập vãng lai: từ 2.000.000₫/lần trở lên khấu trừ 10%, dưới 2 triệu không khấu trừ. Ghi chú quyết toán cuối năm.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="tvl-income">Thu nhập mỗi lần chi trả (₫)</label>
        <span class="input-unit"><input id="tvl-income" class="m2-salary" type="text" inputmode="decimal" value="5.000.000" placeholder="Ví dụ: 5.000.000"><span class="unit">₫</span></span>
      </div>
      <div class="field m2-field">
        <label for="tvl-times">Số lần chi trả trong năm (để ước tính cả năm)</label>
        <input id="tvl-times" class="m2-num" type="number" min="1" max="365" step="1" value="1">
      </div>
    </div>
    <div class="m2-result-card" id="tvl-result-card">
      <div id="tvl-out"></div>
    </div>
  </div>
  <p class="note">Theo quy định khấu trừ thuế TNCN: tổ chức, cá nhân chi trả thu nhập cho người không có hợp đồng lao động phải khấu trừ 10% nếu mỗi lần chi trả từ 2.000.000₫ trở lên; dưới 2.000.000₫/lần thì không khấu trừ. Đây là thuế tạm khấu trừ khi chi trả — cuối năm, cá nhân quyết toán theo biểu thuế lũy tiến từng phần và có thể được hoàn thuế nếu số thuế phải nộp ít hơn số đã khấu trừ. Người có thu nhập vãng lai dưới 100 triệu đồng/năm và chỉ có một nguồn thu nhập có thể làm cam kết để tạm thời không bị khấu trừ (theo mẫu quy định).</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tvl-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tvl-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tvl-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả thuế vãng lai',
  });

  function render(income, times, mustWithhold, tax, net) {
    const THRESHOLD = 2000000;
    const rows = [
      { label: 'Thu nhập mỗi lần chi trả', value: fmtVND(income) },
      { label: 'Ngưỡng khấu trừ', value: fmtVND(THRESHOLD) + '/lần' },
      { label: 'Thực nhận mỗi lần', value: fmtVND(net) },
    ];
    if (times > 1) {
      rows.push(
        { label: 'Ước tính cả năm — tổng thu nhập (' + times + ' lần)', value: fmtVND(income * times) },
        { label: 'Ước tính cả năm — tổng thuế đã khấu trừ', value: fmtVND(tax * times) },
      );
    }
    const steps = [
      { label: 'Thu nhập mỗi lần chi trả', sub: '', amount: fmtVND(income) },
      { label: 'Thuế khấu trừ 10%', sub: mustWithhold ? fmtVND(income) + ' × 10%' : 'Dưới ngưỡng ' + fmtVND(THRESHOLD) + '/lần — không khấu trừ', amount: mustWithhold ? fmtVND(tax) : '0₫' },
      { label: 'Thực nhận mỗi lần', sub: fmtVND(income) + ' − ' + fmtVND(tax), amount: fmtVND(net) },
    ];
    lastCopyText = 'Thu nhập vãng lai ' + fmtVND(income) + '/lần · Thuế khấu trừ 10%: ' + (mustWithhold ? fmtVND(tax) : '0₫ (dưới ngưỡng, không khấu trừ)')
      + ' · Thực nhận mỗi lần: ' + fmtVND(net)
      + (times > 1 ? ' · Cả năm (' + times + ' lần): tổng thu nhập ' + fmtVND(income * times) + ', tổng thuế đã khấu trừ ' + fmtVND(tax * times) : '');
    M2.renderResult($('tvl-out'), {
      label: 'Thuế khấu trừ 10% mỗi lần',
      value: fmtVND(tax),
      pctLine: 'Thu nhập ' + fmtVND(income) + ' · Ngưỡng khấu trừ ' + fmtVND(THRESHOLD) + '/lần',
      rows,
      steps,
      note: !mustWithhold ? 'Thu nhập dưới 2.000.000₫/lần nên bên chi trả không khấu trừ thuế. Tuy nhiên, nếu tổng thu nhập cả năm vượt mức phải nộp thuế, bạn vẫn cần quyết toán và nộp thuế theo biểu lũy tiến.' : undefined,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả thuế vãng lai',
      shareTitle: 'Thuế vãng lai & khấu trừ 10%',
      image: {
        title: 'THUẾ VÃNG LAI & KHẤU TRỪ 10%',
        file: 'thue-vang-lai.png',
        heroLabel: 'Thuế khấu trừ 10% mỗi lần',
        heroValue: fmtVND(tax),
        pctLine: 'Thu nhập ' + fmtVND(income) + ' · Ngưỡng khấu trừ ' + fmtVND(THRESHOLD) + '/lần',
        rows: [
          ['Thu nhập mỗi lần', fmtVND(income), false],
          ['Thuế khấu trừ 10%', mustWithhold ? fmtVND(tax) : '0₫', false],
          ['Thực nhận mỗi lần', fmtVND(net), true],
        ],
      },
    }, stepsState);
    sticky.update('Thuế khấu trừ', fmtVND(tax));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const income = parseNum($('tvl-income').value);
    const times = Math.max(1, Math.round(parseNum($('tvl-times').value) || 1));
    if (!(income > 0)) {
      if (showErrors) {
        markErr($('tvl-income'), 'Ô Thu nhập mỗi lần chi trả chưa đúng — nhập số lớn hơn 0, ví dụ 5.000.000.');
        focusEl($('tvl-income'));
      }
      M2.renderEmpty($('tvl-out'), 'Nhập thu nhập mỗi lần chi trả để xem thuế khấu trừ.');
      return false;
    }
    const THRESHOLD = 2000000;
    const mustWithhold = income >= THRESHOLD;
    const tax = mustWithhold ? income * 0.10 : 0;
    const net = income - tax;
    render(income, times, mustWithhold, tax, net);
    return true;
  }

  M2.bindMoneyFormat($('tvl-income'));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tvl-income', 'tvl-times'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
