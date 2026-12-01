// Lệ phí môn bài — mức thu năm 2025 (năm cuối cùng phải nộp) theo NĐ 139/2016
// (sửa đổi NĐ 22/2020). Từ 01/01/2026 lệ phí môn bài đã bị bãi bỏ hoàn toàn
// (NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP; Công văn 645/CT-CS của Cục Thuế).
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập/chọn/đổi tab,
// không nút Tính / Đặt lại / Điền ví dụ; câu lưu ý bãi bỏ 2026 và câu
// note căn cứ pháp lý giữ nguyên. Công thức giữ trong init() (không có
// trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy
// dùng chung qua UH.m2.
export const meta = {
  id: 'le-phi-mon-bai',
  name: 'Lệ phí môn bài: đã bãi bỏ từ 2026 + tra mức cũ',
  category: 'Tài chính',
  categorySlug: 'tai-chinh',
  desc: 'Từ 01/01/2026 lệ phí môn bài đã bãi bỏ hoàn toàn (0₫, không phải khai). Công cụ này tra mức cũ năm 2025 theo vốn điều lệ (doanh nghiệp) hoặc doanh thu (hộ kinh doanh).',
  keywords: 'lệ phí môn bài, thuế môn bài 2025, môn bài doanh nghiệp, môn bài hộ kinh doanh, bãi bỏ lệ phí môn bài 2026',
  icon: '🏛️',
  seoTitle: 'Lệ phí môn bài: đã bãi bỏ từ 2026 + tra mức cũ 2025',
  seoDesc: 'Từ 01/01/2026 lệ phí môn bài đã bãi bỏ hoàn toàn (0₫, không phải khai). Tra mức cũ năm 2025: doanh nghiệp 2–3 triệu/năm, hộ kinh doanh 300 nghìn–1 triệu/năm.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <p class="note"><strong>Lưu ý quan trọng:</strong> từ ngày 01/01/2026, lệ phí môn bài đã được <strong>bãi bỏ hoàn toàn</strong> — người nộp thuế không phải nộp lệ phí môn bài cho năm 2026 và các năm tiếp theo, cũng không phải nộp tờ khai (NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP; Công văn hỏa tốc 645/CT-CS của Cục Thuế). Công cụ này tính mức lệ phí của <strong>năm 2025</strong> (năm cuối cùng phải nộp, hạn nộp trước 30/01/2026).</p>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="tabs">
        <button type="button" class="tab tab-active" id="lpmb-tab-dn">Doanh nghiệp / tổ chức</button>
        <button type="button" class="tab" id="lpmb-tab-hkd">Hộ kinh doanh / cá nhân</button>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="lpmb-year">Năm tính lệ phí</label>
          <select id="lpmb-year" class="m2-select">
            <option value="2025">2025 — năm cuối cùng phải nộp</option>
            <option value="2026">2026 trở đi — đã bãi bỏ</option>
          </select>
        </div>
        <div class="field m2-field" id="lpmb-kind-wrap">
          <label for="lpmb-kind">Loại đơn vị</label>
          <select id="lpmb-kind" class="m2-select">
            <option value="dn">Doanh nghiệp / tổ chức kinh tế</option>
            <option value="cn">Chi nhánh, văn phòng đại diện, địa điểm kinh doanh</option>
          </select>
        </div>
      </div>
      <div id="lpmb-panel-dn">
        <div class="field m2-field">
          <label for="lpmb-capital">Vốn điều lệ hoặc vốn đầu tư</label>
          <span class="input-unit"><input id="lpmb-capital" class="m2-salary" type="text" inputmode="decimal" value="8.000.000.000" placeholder="Ví dụ: 8.000.000.000"><span class="unit">₫</span></span>
          <p class="hint">Trên 10 tỷ đồng: 3.000.000₫/năm. Từ 10 tỷ đồng trở xuống: 2.000.000₫/năm. Chi nhánh, văn phòng đại diện, địa điểm kinh doanh: 1.000.000₫/năm.</p>
        </div>
      </div>
      <div id="lpmb-panel-hkd" style="display:none">
        <div class="field m2-field">
          <label for="lpmb-revenue">Doanh thu năm trước liền kề</label>
          <span class="input-unit"><input id="lpmb-revenue" class="m2-salary" type="text" inputmode="decimal" value="420.000.000" placeholder="Ví dụ: 420.000.000"><span class="unit">₫</span></span>
          <p class="hint">Trên 500 triệu/năm: 1.000.000₫. Trên 300–500 triệu: 500.000₫. Trên 100–300 triệu: 300.000₫. Từ 100 triệu trở xuống: được miễn.</p>
        </div>
      </div>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="lpmb-first">Năm đầu thành lập / bắt đầu kinh doanh?</label>
          <select id="lpmb-first" class="m2-select">
            <option value="no">Không — đã hoạt động từ năm trước</option>
            <option value="yes">Có — mới thành lập trong năm tính lệ phí</option>
          </select>
          <p class="hint">Tổ chức, cá nhân mới thành lập được miễn lệ phí môn bài trong năm đầu tiên.</p>
        </div>
        <div class="field m2-field">
          <label for="lpmb-half">Thời điểm bắt đầu hoạt động trong năm</label>
          <select id="lpmb-half" class="m2-select">
            <option value="full">6 tháng đầu năm — nộp cả năm</option>
            <option value="half">6 tháng cuối năm — nộp 50%</option>
          </select>
          <p class="hint">Ra hoạt động trong 6 tháng cuối năm thì nộp 50% mức lệ phí cả năm (không áp dụng khi đã được miễn năm đầu).</p>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="lpmb-result-card">
      <div id="lpmb-out"></div>
    </div>
  </div>
  <p class="note">Căn cứ mức thu năm 2025: Điều 4 NĐ 139/2016/NĐ-CP (sửa đổi, bổ sung bởi NĐ 22/2020/NĐ-CP) và Thông tư 302/2016/TT-BTC (sửa đổi bởi Thông tư 65/2020/TT-BTC). Bãi bỏ từ 2026: khoản 7 Điều 10 NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP (bãi bỏ NĐ 139/2016 và NĐ 22/2020, hiệu lực 01/01/2026); Công văn hỏa tốc 645/CT-CS của Cục Thuế. Thời hạn nộp lệ phí năm 2025: chậm nhất 30/01/2026 (NĐ 126/2020/NĐ-CP). Kết quả chỉ mang tính tham khảo — nghĩa vụ cụ thể đối chiếu với cơ quan thuế quản lý trực tiếp.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('lpmb-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('lpmb-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let mode = 'dn';
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('lpmb-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả lệ phí môn bài',
  });

  function render2026() {
    lastCopyText = 'Lệ phí môn bài năm 2026 trở đi: 0₫ — đã bãi bỏ hoàn toàn từ 01/01/2026 (NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP).';
    M2.renderResult($('lpmb-out'), {
      label: 'Lệ phí môn bài năm 2026 trở đi',
      value: '0₫',
      pctLine: 'Đã bãi bỏ hoàn toàn từ 01/01/2026 — không phải nộp, không phải khai',
      rows: [
        { label: 'Quy định', value: 'Bãi bỏ (NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP)' },
        { label: 'Tờ khai lệ phí môn bài', value: 'Không phải nộp (Công văn 645/CT-CS)' },
      ],
      steps: [
        { label: 'Lệ phí môn bài từ 01/01/2026', sub: 'NQ 198/2025/QH15; NĐ 362/2025/NĐ-CP', amount: '0₫' },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lệ phí môn bài',
      shareTitle: 'Lệ phí môn bài: đã bãi bỏ từ 2026',
      image: {
        title: 'LỆ PHÍ MÔN BÀI',
        file: 'le-phi-mon-bai.png',
        heroLabel: 'Lệ phí môn bài năm 2026 trở đi',
        heroValue: '0₫',
        pctLine: 'Đã bãi bỏ hoàn toàn từ 01/01/2026',
        rows: [
          ['Quy định', 'Bãi bỏ (NQ 198/2025/QH15)', false],
          ['Phải nộp', '0₫', true],
        ],
      },
    }, stepsState);
    sticky.update('Lệ phí 2026', '0₫');
  }

  function tryRender(showErrors, doFocus) {
    clearErrs(root);
    sticky.hide();
    const year = $('lpmb-year').value;
    if (year === '2026') {
      render2026();
      return true;
    }
    const firstYear = $('lpmb-first').value === 'yes';
    const halfYear = $('lpmb-half').value === 'half';
    let base = 0, basis = '', basisValue = '';
    if (mode === 'dn') {
      const kind = $('lpmb-kind').value;
      if (kind === 'cn') {
        base = 1000000;
        basis = 'Chi nhánh / văn phòng đại diện / địa điểm kinh doanh';
        basisValue = 'Mức cố định 1.000.000₫/năm';
      } else {
        const capital = parseNum($('lpmb-capital').value);
        if (!(capital > 0)) {
          if (showErrors) {
            markErr($('lpmb-capital'), 'Ô Vốn điều lệ chưa có số — nhập số lớn hơn 0, ví dụ 8.000.000.000.');
            if (doFocus) focusEl($('lpmb-capital'));
          }
          M2.renderEmpty($('lpmb-out'), 'Nhập vốn điều lệ để xem mức lệ phí môn bài.');
          return false;
        }
        basis = 'Vốn điều lệ / vốn đầu tư';
        basisValue = fmtVND(capital);
        base = capital > 10000000000 ? 3000000 : 2000000;
      }
    } else {
      const revenue = parseNum($('lpmb-revenue').value);
      if (!(revenue >= 0) || $('lpmb-revenue').value.trim() === '') {
        if (showErrors) {
          markErr($('lpmb-revenue'), 'Ô Doanh thu chưa có số — nhập doanh thu năm trước, ví dụ 420.000.000 (nhập 0 nếu không có doanh thu).');
          if (doFocus) focusEl($('lpmb-revenue'));
        }
        M2.renderEmpty($('lpmb-out'), 'Nhập doanh thu năm trước để xem mức lệ phí môn bài.');
        return false;
      }
      basis = 'Doanh thu năm trước liền kề';
      basisValue = fmtVND(revenue);
      if (revenue > 500000000) base = 1000000;
      else if (revenue > 300000000) base = 500000;
      else if (revenue > 100000000) base = 300000;
      else base = 0;
    }
    let amount = base, reason = '';
    if (firstYear) {
      amount = 0;
      reason = 'Được miễn lệ phí môn bài trong năm đầu thành lập / bắt đầu hoạt động (NĐ 22/2020/NĐ-CP).';
    } else if (base === 0) {
      reason = 'Doanh thu từ 100 triệu đồng/năm trở xuống nên được miễn lệ phí môn bài.';
    } else if (halfYear) {
      amount = base / 2;
      reason = 'Ra hoạt động trong 6 tháng cuối năm nên nộp 50% mức lệ phí cả năm.';
    } else {
      reason = 'Mức lệ phí cả năm 2025.';
    }
    const steps = [
      { label: 'Mức lệ phí cả năm 2025', sub: basis + ' ' + basisValue, amount: fmtVND(base) },
    ];
    if (firstYear) steps.push({ label: 'Miễn năm đầu thành lập', sub: 'NĐ 22/2020/NĐ-CP', amount: '0₫' });
    else if (base === 0) steps.push({ label: 'Doanh thu từ 100 triệu trở xuống', sub: 'Được miễn lệ phí môn bài', amount: '0₫' });
    else if (halfYear) steps.push({ label: 'Ra hoạt động 6 tháng cuối năm', sub: 'Nộp 50% mức lệ phí cả năm', amount: fmtVND(amount) });
    steps.push({ label: 'Lệ phí môn bài phải nộp năm 2025', sub: 'Hạn nộp chậm nhất 30/01/2026', amount: fmtVND(amount) });
    const rows = [
      { label: basis, value: basisValue },
      { label: 'Mức lệ phí cả năm', value: fmtVND(base) },
    ];
    if (halfYear && !firstYear && base > 0) rows.push({ label: 'Ra hoạt động 6 tháng cuối năm (50%)', value: fmtVND(amount) });
    rows.push({ label: 'Hạn nộp', value: 'Chậm nhất 30/01/2026' });
    lastCopyText = 'Lệ phí môn bài năm 2025 (' + basis + ' ' + basisValue + '): ' + fmtVND(amount) + ' — ' + reason;
    M2.renderResult($('lpmb-out'), {
      label: 'Lệ phí môn bài phải nộp năm 2025',
      value: fmtVND(amount),
      pctLine: reason,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả lệ phí môn bài',
      shareTitle: 'Lệ phí môn bài năm 2025',
      image: {
        title: 'LỆ PHÍ MÔN BÀI NĂM 2025',
        file: 'le-phi-mon-bai.png',
        heroLabel: 'Lệ phí môn bài phải nộp năm 2025',
        heroValue: fmtVND(amount),
        pctLine: basis + ' ' + basisValue,
        rows: [
          [basis, basisValue, false],
          ['Mức lệ phí cả năm', fmtVND(base), false],
          ['Phải nộp', fmtVND(amount), true],
        ],
      },
    }, stepsState);
    sticky.update('Phải nộp', fmtVND(amount));
    return true;
  }

  function setMode(m) {
    mode = m;
    $('lpmb-tab-dn').classList.toggle('tab-active', m === 'dn');
    $('lpmb-tab-hkd').classList.toggle('tab-active', m === 'hkd');
    $('lpmb-panel-dn').style.display = m === 'dn' ? '' : 'none';
    $('lpmb-panel-hkd').style.display = m === 'hkd' ? '' : 'none';
    $('lpmb-kind-wrap').style.display = m === 'dn' ? '' : 'none';
    tryRender(true, false);
  }
  $('lpmb-tab-dn').addEventListener('click', () => setMode('dn'));
  $('lpmb-tab-hkd').addEventListener('click', () => setMode('hkd'));

  M2.bindMoneyFormat($('lpmb-capital'));
  M2.bindMoneyFormat($('lpmb-revenue'));

  const liveCalc = M2.debounce(function () { tryRender(false, false); }, 400);
  ['lpmb-year', 'lpmb-kind', 'lpmb-capital', 'lpmb-revenue', 'lpmb-first', 'lpmb-half'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  // Tính ngay với số mặc định để mở trang đã thấy kết quả.
  tryRender(true, true);
}
