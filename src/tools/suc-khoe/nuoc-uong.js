// Tính lượng nước cần uống mỗi ngày (cơ bản 35 ml/kg cân nặng).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; số mặc định chính là ví dụ tính sẵn. Công thức
// giữ nguyên trong init() (không có trong M2_CALC, không thêm vào
// money-formulas.js); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'nuoc-uong',
  name: 'Tính lượng nước cần uống',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính lượng nước nên uống mỗi ngày theo cân nặng, mức vận động và thời tiết — quy đổi ra số ly nước 250 ml.',
  keywords: 'uống bao nhiêu nước mỗi ngày, tính lượng nước cần uống, 1 ngày uống bao nhiêu lít nước',
  icon: '💧',
  seoTitle: 'Tính lượng nước cần uống mỗi ngày — theo cân nặng & vận động',
  seoDesc: 'Tính lượng nước nên uống mỗi ngày theo cân nặng, mức vận động và thời tiết. Quy đổi ra số ly 250 ml dễ theo dõi.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="nuoc-w">Cân nặng (kg)</label>
          <input id="nuoc-w" class="m2-num" type="text" inputmode="decimal" value="60" placeholder="Ví dụ: 60">
        </div>
        <div class="field m2-field">
          <label for="nuoc-act">Mức vận động</label>
          <select id="nuoc-act" class="m2-select">
            <option value="0">Ít vận động</option>
            <option value="300">Vận động vừa (+300 ml)</option>
            <option value="500">Vận động nhiều / tập nặng (+500 ml)</option>
          </select>
        </div>
      </div>
      <div class="field m2-field">
        <label for="nuoc-weather">Thời tiết</label>
        <select id="nuoc-weather" class="m2-select">
          <option value="0">Bình thường</option>
          <option value="500">Nóng / oi bức (+500 ml)</option>
        </select>
      </div>
    </div>
    <div class="m2-result-card" id="nuoc-result-card">
      <div id="nuoc-out"></div>
    </div>
  </div>
  <p class="note">Lượng cơ bản: 35 ml nước cho mỗi kg cân nặng. Vận động nhiều và trời nóng làm cơ thể mất nước qua mồ hôi nên cần uống thêm. Lượng này bao gồm cả nước trong thức ăn (canh, trái cây...). Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — người có bệnh thận, tim mạch nên hỏi bác sĩ về lượng nước phù hợp.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Math.round(n).toLocaleString('vi-VN'));
  const $ = id => root.querySelector('#' + id);
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const f1 = n => n.toFixed(1).replace('.', ',');
  const markErr = U.markFieldError || function (el, msg) { $('nuoc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('nuoc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('nuoc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lượng nước cần uống',
  });

  const ACT_LABELS = { 0: 'Ít vận động', 300: 'Vận động vừa', 500: 'Vận động nhiều / tập nặng' };
  const WEATHER_LABELS = { 0: 'Bình thường', 500: 'Nóng / oi bức' };

  function render(w, act, weather, base, total, glasses, litres) {
    const actLabel = ACT_LABELS[act] || 'Ít vận động';
    const weatherLabel = WEATHER_LABELS[weather] || 'Bình thường';
    const steps = [
      { label: 'Lượng cơ bản', sub: '35 ml × ' + f1(w) + ' kg', amount: fmtNum(base) + ' ml' },
      { label: 'Cộng thêm do vận động', sub: actLabel, amount: '+ ' + fmtNum(act) + ' ml' },
      { label: 'Cộng thêm do thời tiết', sub: weatherLabel, amount: '+ ' + fmtNum(weather) + ' ml' },
      { label: 'Tổng lượng nước mỗi ngày', sub: fmtNum(base) + ' + ' + fmtNum(act) + ' + ' + fmtNum(weather) + ' ml', amount: fmtNum(total) + ' ml' },
      { label: 'Số ly 250 ml', sub: fmtNum(total) + ' ml ÷ 250 ml', amount: f1(glasses) + ' ly (≈ ' + Math.ceil(glasses) + ' ly)' },
    ];
    lastCopyText = 'Cân nặng ' + f1(w) + ' kg · ' + actLabel + ' · Thời tiết: ' + weatherLabel
      + ' · Lượng nước cần uống mỗi ngày: ' + fmtNum(total) + ' ml (≈ ' + f1(litres) + ' lít, khoảng ' + f1(glasses) + ' ly 250 ml)';
    M2.renderResult($('nuoc-out'), {
      label: 'Lượng nước cần uống mỗi ngày',
      value: fmtNum(total) + ' ml',
      pctLine: '≈ ' + f1(litres) + ' lít — khoảng ' + f1(glasses) + ' ly 250 ml mỗi ngày',
      rows: [
        { label: 'Lượng cơ bản (35 ml × ' + f1(w) + ' kg)', value: fmtNum(base) + ' ml' },
        { label: 'Cộng thêm do vận động', value: '+ ' + fmtNum(act) + ' ml' },
        { label: 'Cộng thêm do thời tiết', value: '+ ' + fmtNum(weather) + ' ml' },
        { label: 'Số ly 250 ml', value: f1(glasses) + ' ly (≈ ' + Math.ceil(glasses) + ' ly)' },
      ],
      steps,
      note: 'Mẹo: chia đều lượng nước trong ngày, đừng đợi khát mới uống. Nước tiểu màu vàng nhạt là dấu hiệu bạn đang uống đủ nước.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lượng nước cần uống',
      shareTitle: 'Tính lượng nước cần uống mỗi ngày',
      image: {
        title: 'LƯỢNG NƯỚC CẦN UỐNG MỖI NGÀY',
        file: 'nuoc-uong.png',
        heroLabel: 'Lượng nước mỗi ngày',
        heroValue: fmtNum(total) + ' ml',
        pctLine: '≈ ' + f1(litres) + ' lít — khoảng ' + f1(glasses) + ' ly 250 ml mỗi ngày',
        rows: [
          ['Cân nặng', f1(w) + ' kg', false],
          ['Lượng cơ bản', fmtNum(base) + ' ml', false],
          ['Cộng thêm vận động', '+ ' + fmtNum(act) + ' ml', false],
          ['Cộng thêm thời tiết', '+ ' + fmtNum(weather) + ' ml', false],
          ['Lượng nước mỗi ngày', fmtNum(total) + ' ml', true],
        ],
      },
    }, stepsState);
    sticky.update('Nước mỗi ngày', fmtNum(total) + ' ml');
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const w = parseNum($('nuoc-w').value);
    const act = parseFloat($('nuoc-act').value) || 0;
    const weather = parseFloat($('nuoc-weather').value) || 0;
    if (!(w > 0)) {
      if (showErrors) {
        markErr($('nuoc-w'), 'Ô Cân nặng chưa đúng — nhập số lớn hơn 0, ví dụ 60.');
        focusEl($('nuoc-w'));
      }
      M2.renderEmpty($('nuoc-out'), 'Nhập cân nặng để xem lượng nước cần uống.');
      return false;
    }
    const base = 35 * w;
    const total = base + act + weather;
    const glasses = total / 250;
    const litres = total / 1000;
    render(w, act, weather, base, total, glasses, litres);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['nuoc-w', 'nuoc-act', 'nuoc-weather'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
