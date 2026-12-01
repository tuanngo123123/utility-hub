// Nhóm máu của con — nhóm máu bố + mẹ → các nhóm máu con có thể có + tỷ lệ %.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi đổi select, không nút
// "Xem nhóm máu con". Bảng ABO + logic Rh + cách tính % kết hợp + sắp xếp
// + làm tròn giữ nguyên trong init() (không có trong M2_CALC); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'nhom-mau-con',
  name: 'Nhóm máu của con',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập nhóm máu bố và mẹ (ABO + Rh) để xem con có thể mang nhóm máu nào và tỷ lệ từng nhóm.',
  keywords: 'nhóm máu con, di truyền nhóm máu, bố mẹ nhóm máu gì con nhóm máu gì, ABO Rh',
  icon: '🩸',
  seoTitle: 'Nhóm máu của con — Bố mẹ nhóm máu gì thì con nhóm máu gì',
  seoDesc: 'Tra cứu di truyền nhóm máu ABO và Rh: nhập nhóm máu bố mẹ, xem các nhóm máu con có thể có kèm tỷ lệ phần trăm.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Nhóm máu bố mẹ quyết định các nhóm máu con có thể có — xem bảng tỷ lệ di truyền.</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="nmc-dad-abo">Nhóm máu bố (ABO)</label>
          <select id="nmc-dad-abo" class="m2-select"><option value="A">A</option><option value="B">B</option><option value="AB">AB</option><option value="O">O</option></select>
        </div>
        <div class="field m2-field">
          <label for="nmc-dad-rh">Rh của bố</label>
          <select id="nmc-dad-rh" class="m2-select"><option value="+">Rh+ (dương)</option><option value="-">Rh− (âm)</option></select>
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="nmc-mom-abo">Nhóm máu mẹ (ABO)</label>
          <select id="nmc-mom-abo" class="m2-select"><option value="A">A</option><option value="B">B</option><option value="AB">AB</option><option value="O">O</option></select>
        </div>
        <div class="field m2-field">
          <label for="nmc-mom-rh">Rh của mẹ</label>
          <select id="nmc-mom-rh" class="m2-select"><option value="+">Rh+ (dương)</option><option value="-">Rh− (âm)</option></select>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="nmc-result-card">
      <div id="nmc-out"></div>
    </div>
  </div>
  <p class="note">Kết quả chỉ là khả năng di truyền theo bảng ABO + Rh đơn giản (bố/mẹ Rh+ có thể mang gen lặn), không dùng để kết luận huyết thống. Muốn biết chính xác, cần xét nghiệm máu.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  if (!M2) {
    $('nmc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Bảng di truyền ABO: khóa là cặp bố/mẹ đã sắp xếp, giá trị là tỷ lệ % từng nhóm.
  const ABO = {
    'A+A': { A: 75, O: 25 },
    'A+AB': { A: 50, B: 25, AB: 25 },
    'A+B': { A: 25, B: 25, AB: 25, O: 25 },
    'A+O': { A: 50, O: 50 },
    'AB+AB': { A: 25, B: 25, AB: 50 },
    'AB+B': { A: 25, B: 50, AB: 25 },
    'AB+O': { A: 50, B: 50 },
    'B+B': { B: 75, O: 25 },
    'B+O': { B: 50, O: 50 },
    'O+O': { O: 100 },
  };

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('nmc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép nhóm máu của con',
  });

  function pctStr(pct) {
    return (Math.round(pct * 10) / 10).toLocaleString('vi-VN');
  }

  function tryRender() {
    sticky.hide();
    const dadAbo = $('nmc-dad-abo').value, momAbo = $('nmc-mom-abo').value;
    const dadRh = $('nmc-dad-rh').value, momRh = $('nmc-mom-rh').value;
    const key = [dadAbo, momAbo].sort().join('+');
    const abo = ABO[key] || {};
    // Rh đơn giản: Rh+ có thể là DD hoặc Dd; Rh− là dd.
    let rh;
    if (dadRh === '+' && momRh === '+') rh = { '+': 75, '−': 25 };
    else if (dadRh === '-' && momRh === '-') rh = { '−': 100 };
    else rh = { '+': 50, '−': 50 };

    const rows = [];
    Object.keys(abo).forEach(g => {
      Object.keys(rh).forEach(r => {
        rows.push({ group: g + r, pct: abo[g] * rh[r] / 100 });
      });
    });
    rows.sort((a, b) => b.pct - a.pct);
    const dadLabel = dadAbo + (dadRh === '+' ? '+' : '−');
    const momLabel = momAbo + (momRh === '+' ? '+' : '−');
    const top = rows[0];
    const topAbo = top.group.slice(0, -1);
    const topRh = top.group.slice(-1);
    const steps = [
      { label: 'Nhóm ' + topAbo + ' (ABO)', sub: 'Bố ' + dadAbo + ' × Mẹ ' + momAbo, amount: abo[topAbo] + '%' },
      { label: 'Rh' + topRh + ' (Rh)', sub: 'Bố ' + dadLabel + ' × Mẹ ' + momLabel, amount: rh[topRh] + '%' },
      { label: 'Kết hợp ' + top.group, sub: abo[topAbo] + '% × ' + rh[topRh] + '% ÷ 100', amount: pctStr(top.pct) + '%' },
    ];
    lastCopyText = 'Bố ' + dadLabel + ' × Mẹ ' + momLabel + ' · Con có thể có: '
      + rows.map(r => r.group + ' ' + pctStr(r.pct) + '%').join(', ');
    M2.renderResult($('nmc-out'), {
      label: 'Bố ' + dadLabel + ' × Mẹ ' + momLabel,
      value: top.group + ' — ' + pctStr(top.pct) + '%',
      pctLine: rows.length + ' nhóm máu con có thể có',
      rows: rows.map((r, i) => ({ label: 'Nhóm ' + r.group, value: pctStr(r.pct) + '%', strong: i === 0 })),
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép nhóm máu của con',
      shareTitle: 'Nhóm máu của con',
      image: {
        title: 'NHÓM MÁU CỦA CON',
        file: 'nhom-mau-con.png',
        heroLabel: 'Nhóm có khả năng cao nhất',
        heroValue: top.group + ' — ' + pctStr(top.pct) + '%',
        pctLine: 'Bố ' + dadLabel + ' × Mẹ ' + momLabel,
        rows: rows.map((r, i) => ['Nhóm ' + r.group, pctStr(r.pct) + '%', i === 0]),
      },
    }, stepsState);
    sticky.update('Nhóm cao nhất', top.group + ' — ' + pctStr(top.pct) + '%');
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(); }, 400);
  ['nmc-dad-abo', 'nmc-dad-rh', 'nmc-mom-abo', 'nmc-mom-rh'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender();
}
