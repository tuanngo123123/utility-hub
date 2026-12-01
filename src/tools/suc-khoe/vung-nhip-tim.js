// Tính vùng nhịp tim theo tuổi (nhịp tim tối đa = 220 − tuổi), có Karvonen nếu có nhịp tim nghỉ.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; giá trị mặc định của các ô nhập chính là ví dụ.
// Bảng 5 vùng đặt dưới bố cục 2 cột (rộng hết khung). Công thức giữ
// trong init(); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng
// chung qua UH.m2.
export const meta = {
  id: 'vung-nhip-tim',
  name: 'Tính vùng nhịp tim',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tính nhịp tim tối đa theo tuổi và 5 vùng nhịp tim tập luyện (Z1–Z5) kèm mô tả: đốt mỡ, sức bền, ngưỡng lactate, tốc độ tối đa.',
  keywords: 'vùng nhịp tim, heart rate zone, nhịp tim tối đa, zone 2, tập luyện theo nhịp tim, 220 trừ tuổi',
  icon: '❤️',
  seoTitle: 'Tính vùng nhịp tim Z1–Z5 — nhịp tim tối đa theo tuổi',
  seoDesc: 'Tính nhịp tim tối đa (220 − tuổi) và 5 vùng nhịp tim tập luyện Z1–Z5 kèm mô tả mục đích từng vùng. Hỗ trợ công thức Karvonen.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="hr-age">Tuổi</label>
          <input id="hr-age" class="m2-num" type="text" inputmode="decimal" value="30" placeholder="Ví dụ: 30">
        </div>
        <div class="field m2-field">
          <label for="hr-rest">Nhịp tim nghỉ (bpm) — không bắt buộc</label>
          <input id="hr-rest" class="m2-num" type="text" inputmode="decimal" placeholder="Ví dụ: 60">
          <p class="hint">Đo vào buổi sáng ngay khi thức dậy, trước khi ra khỏi giường.</p>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="hr-result-card">
      <div id="hr-out"></div>
    </div>
  </div>
  <div id="hr-zones"></div>
  <p class="note">Nhịp tim tối đa (HRmax) = 220 − tuổi (công thức ước tính phổ biến). Vùng Karvonen = (HRmax − nhịp tim nghỉ) × % cường độ + nhịp tim nghỉ. Kết quả chỉ mang tính tham khảo, không thay thế tư vấn y tế — người có bệnh tim mạch nên hỏi bác sĩ trước khi tập ở cường độ cao.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('hr-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('hr-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const ZONES = [
    { z: 'Z1', lo: 50, hi: 60, name: 'Khởi động / hồi phục', desc: 'Đi bộ nhẹ, khởi động, thả lỏng. Tăng tuần hoàn, giúp cơ thể hồi phục.' },
    { z: 'Z2', lo: 60, hi: 70, name: 'Đốt mỡ / sức bền nền', desc: 'Chạy chậm, đạp xe nhẹ. Cơ thể dùng mỡ làm năng lượng chính, xây nền tảng sức bền.' },
    { z: 'Z3', lo: 70, hi: 80, name: 'Sức bền tim mạch', desc: 'Chạy vừa, bơi vừa. Cải thiện khả năng vận chuyển oxy và sức bền tim phổi.' },
    { z: 'Z4', lo: 80, hi: 90, name: 'Ngưỡng lactate', desc: 'Chạy nhanh, interval. Nâng ngưỡng chịu đựng lactate, cải thiện tốc độ.' },
    { z: 'Z5', lo: 90, hi: 100, name: 'Tối đa', desc: 'Chạy nước rút, gắng sức tối đa. Chỉ giữ trong thời gian rất ngắn.' },
  ];

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('hr-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả vùng nhịp tim',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const age = parseInt($('hr-age').value, 10);
    const restRaw = $('hr-rest').value.trim();
    const rest = restRaw === '' ? NaN : parseInt(restRaw, 10);
    if (!(age > 0)) {
      if (showErrors) {
        markErr($('hr-age'), 'Ô Tuổi chưa đúng — nhập số lớn hơn 0, ví dụ 30.');
        focusEl($('hr-age'));
      }
      M2.renderEmpty($('hr-out'), 'Nhập tuổi để xem các vùng nhịp tim.');
      $('hr-zones').innerHTML = '';
      return false;
    }
    if (restRaw !== '' && !(rest >= 30 && rest <= 120)) {
      if (showErrors) {
        markErr($('hr-rest'), 'Ô Nhịp tim nghỉ chưa đúng — nhập số từ 30 đến 120 bpm, ví dụ 60.');
        focusEl($('hr-rest'));
      }
      M2.renderEmpty($('hr-out'), 'Nhập tuổi để xem các vùng nhịp tim.');
      $('hr-zones').innerHTML = '';
      return false;
    }
    const max = 220 - age;
    const useKarvonen = !isNaN(rest) && rest < max;
    const methodLabel = useKarvonen ? 'Karvonen (có nhịp tim nghỉ ' + rest + ' bpm)' : '% nhịp tim tối đa';
    const zones = ZONES.map(zone => {
      let lo, hi;
      if (useKarvonen) {
        lo = Math.round((max - rest) * (zone.lo / 100) + rest);
        hi = Math.round((max - rest) * (zone.hi / 100) + rest);
      } else {
        lo = Math.round(max * zone.lo / 100);
        hi = Math.round(max * zone.hi / 100);
      }
      return { z: zone.z, lo: zone.lo, hi: zone.hi, name: zone.name, desc: zone.desc, loBpm: lo, hiBpm: hi };
    });
    lastCopyText = 'Nhịp tim tối đa ' + max + ' bpm (220 − ' + age + ' tuổi) · Cách tính vùng: ' + methodLabel
      + ' · ' + zones.map(z => z.z + ' ' + z.loBpm + '–' + z.hiBpm + ' bpm').join(' · ');
    M2.renderResult($('hr-out'), {
      label: 'Nhịp tim tối đa ước tính',
      value: max + ' bpm',
      pctLine: '220 − ' + age + ' tuổi · ' + methodLabel,
      rows: [
        { label: 'Tuổi', value: age + ' tuổi' },
        { label: 'Cách tính vùng', value: methodLabel },
      ],
      steps: zones.map(z => ({ label: z.z + ' (' + z.lo + '–' + z.hi + '%)', sub: z.name, amount: z.loBpm + '–' + z.hiBpm + ' bpm' })),
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả vùng nhịp tim',
      shareTitle: 'Tính vùng nhịp tim',
      image: {
        title: 'VÙNG NHỊP TIM Z1–Z5',
        file: 'vung-nhip-tim.png',
        heroLabel: 'Nhịp tim tối đa ước tính',
        heroValue: max + ' bpm',
        pctLine: '220 − ' + age + ' tuổi · ' + methodLabel,
        rows: [['Tuổi', age + ' tuổi', false], ['Cách tính vùng', methodLabel, false]]
          .concat(zones.map(z => [z.z + ' (' + z.lo + '–' + z.hi + '%)', z.loBpm + '–' + z.hiBpm + ' bpm', false]))
          .concat([['Nhịp tim tối đa', max + ' bpm', true]]),
      },
    }, stepsState);
    sticky.update('Nhịp tim tối đa', max + ' bpm');
    const tableRows = zones.map(z =>
      '<tr><td><strong>' + z.z + '</strong> (' + z.lo + '–' + z.hi + '%)</td><td>' + z.loBpm + '–' + z.hiBpm + ' bpm</td><td><strong>' + z.name + '</strong><br><span class="muted">' + z.desc + '</span></td></tr>'
    ).join('');
    $('hr-zones').innerHTML = '<h3 class="m2-schedule-title">5 vùng nhịp tim</h3>'
      + '<table class="tbl"><thead><tr><th>Vùng</th><th>Nhịp tim</th><th>Mục đích</th></tr></thead><tbody>'
      + tableRows + '</tbody></table>';
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['hr-age', 'hr-rest'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
