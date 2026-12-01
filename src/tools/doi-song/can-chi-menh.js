// Tra can chi & mệnh — năm sinh → can chi, mệnh ngũ hành (60 hoa giáp), con giáp, hợp/kỵ.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tra cứu /
// Đặt lại / Điền ví dụ; giá trị mặc định của ô nhập chính là ví dụ tính sẵn.
// Công thức và bảng giữ trong init() (CAN/CHI/CON_GIAP/MENH/TAM_HOP/TU_XUNG);
// thẻ kết quả, bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'can-chi-menh',
  name: 'Tra can chi & mệnh',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập năm sinh dương lịch để tra can chi, mệnh ngũ hành theo bảng lục thập hoa giáp, con giáp và tuổi hợp/kỵ.',
  keywords: 'tra can chi, mệnh ngũ hành, lục thập hoa giáp, tuổi hợp kỵ, tam hợp tứ hành xung',
  icon: '🔮',
  seoTitle: 'Tra can chi & mệnh — Năm sinh mệnh gì, tuổi gì',
  seoDesc: 'Tra can chi và mệnh ngũ hành theo bảng 60 hoa giáp: nhập năm sinh là biết can chi, mệnh, con giáp, tuổi tam hợp và tứ hành xung.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <p class="muted">Nhập năm sinh dương lịch để tra can chi, mệnh ngũ hành và tuổi hợp/kỵ.</p>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="ccm-year">Năm sinh (dương lịch)</label>
        <input id="ccm-year" class="m2-num" type="number" min="1900" max="2100" step="1" value="1997" placeholder="Ví dụ: 1997">
        <p class="hint">Năm sinh từ 1900 đến 2100. Ví dụ: 1997 là Đinh Sửu, mệnh Giản Hạ Thủy.</p>
      </div>
    </div>
    <div class="m2-result-card" id="ccm-result-card">
      <div id="ccm-out"></div>
    </div>
  </div>
  <p class="note">Can chi tính theo công thức: can = (năm + 6) % 10, chi = (năm + 8) % 12. Mệnh theo bảng lục thập hoa giáp chuẩn. Kết quả mang tính tham khảo văn hóa dân gian.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('ccm-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('ccm-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Heo'];
  // Bảng lục thập hoa giáp: chỉ số 0 = Giáp Tý (năm 1984). Mỗi cặp [tên mệnh, hành].
  // Kiểm tra: 1997 → chỉ số 13 → Đinh Sửu, Giản Hạ Thủy; 2026 → chỉ số 42 → Bính Ngọ, Thiên Hà Thủy.
  const MENH = [
    ['Hải Trung Kim', 'Kim'],   // 0  Giáp Tý
    ['Hải Trung Kim', 'Kim'],   // 1  Ất Sửu
    ['Lư Trung Hỏa', 'Hỏa'],    // 2  Bính Dần
    ['Lư Trung Hỏa', 'Hỏa'],    // 3  Đinh Mão
    ['Đại Lâm Mộc', 'Mộc'],     // 4  Mậu Thìn
    ['Đại Lâm Mộc', 'Mộc'],     // 5  Kỷ Tỵ
    ['Lộ Bàng Thổ', 'Thổ'],     // 6  Canh Ngọ
    ['Lộ Bàng Thổ', 'Thổ'],     // 7  Tân Mùi
    ['Kiếm Phong Kim', 'Kim'],  // 8  Nhâm Thân
    ['Kiếm Phong Kim', 'Kim'],  // 9  Quý Dậu
    ['Sơn Đầu Hỏa', 'Hỏa'],     // 10 Giáp Tuất
    ['Sơn Đầu Hỏa', 'Hỏa'],     // 11 Ất Hợi
    ['Giản Hạ Thủy', 'Thủy'],   // 12 Bính Tý
    ['Giản Hạ Thủy', 'Thủy'],   // 13 Đinh Sửu
    ['Thành Đầu Thổ', 'Thổ'],   // 14 Mậu Dần
    ['Thành Đầu Thổ', 'Thổ'],   // 15 Kỷ Mão
    ['Bạch Lạp Kim', 'Kim'],    // 16 Canh Thìn
    ['Bạch Lạp Kim', 'Kim'],    // 17 Tân Tỵ
    ['Dương Liễu Mộc', 'Mộc'],  // 18 Nhâm Ngọ
    ['Dương Liễu Mộc', 'Mộc'],  // 19 Quý Mùi
    ['Tuyền Trung Thủy', 'Thủy'], // 20 Giáp Thân
    ['Tuyền Trung Thủy', 'Thủy'], // 21 Ất Dậu
    ['Ốc Thượng Thổ', 'Thổ'],   // 22 Bính Tuất
    ['Ốc Thượng Thổ', 'Thổ'],   // 23 Đinh Hợi
    ['Tích Lịch Hỏa', 'Hỏa'],   // 24 Mậu Tý
    ['Tích Lịch Hỏa', 'Hỏa'],   // 25 Kỷ Sửu
    ['Tùng Bách Mộc', 'Mộc'],   // 26 Canh Dần
    ['Tùng Bách Mộc', 'Mộc'],   // 27 Tân Mão
    ['Trường Lưu Thủy', 'Thủy'], // 28 Nhâm Thìn
    ['Trường Lưu Thủy', 'Thủy'], // 29 Quý Tỵ
    ['Sa Trung Kim', 'Kim'],    // 30 Giáp Ngọ
    ['Sa Trung Kim', 'Kim'],    // 31 Ất Mùi
    ['Sơn Hạ Hỏa', 'Hỏa'],      // 32 Bính Thân
    ['Sơn Hạ Hỏa', 'Hỏa'],      // 33 Đinh Dậu
    ['Bình Địa Mộc', 'Mộc'],    // 34 Mậu Tuất
    ['Bình Địa Mộc', 'Mộc'],    // 35 Kỷ Hợi
    ['Bích Thượng Thổ', 'Thổ'], // 36 Canh Tý
    ['Bích Thượng Thổ', 'Thổ'], // 37 Tân Sửu
    ['Kim Bạch Kim', 'Kim'],    // 38 Nhâm Dần
    ['Kim Bạch Kim', 'Kim'],    // 39 Quý Mão
    ['Phúc Đăng Hỏa', 'Hỏa'],   // 40 Giáp Thìn
    ['Phúc Đăng Hỏa', 'Hỏa'],   // 41 Ất Tỵ
    ['Thiên Hà Thủy', 'Thủy'],  // 42 Bính Ngọ
    ['Thiên Hà Thủy', 'Thủy'],  // 43 Đinh Mùi
    ['Đại Trạch Thổ', 'Thổ'],   // 44 Mậu Thân
    ['Đại Trạch Thổ', 'Thổ'],   // 45 Kỷ Dậu
    ['Thoa Xuyến Kim', 'Kim'],  // 46 Canh Tuất
    ['Thoa Xuyến Kim', 'Kim'],  // 47 Tân Hợi
    ['Tang Đố Mộc', 'Mộc'],     // 48 Nhâm Tý
    ['Tang Đố Mộc', 'Mộc'],     // 49 Quý Sửu
    ['Đại Khê Thủy', 'Thủy'],   // 50 Giáp Dần
    ['Đại Khê Thủy', 'Thủy'],   // 51 Ất Mão
    ['Sa Trung Thổ', 'Thổ'],    // 52 Bính Thìn
    ['Sa Trung Thổ', 'Thổ'],    // 53 Đinh Tỵ
    ['Thiên Thượng Hỏa', 'Hỏa'], // 54 Mậu Ngọ
    ['Thiên Thượng Hỏa', 'Hỏa'], // 55 Kỷ Mùi
    ['Thạch Lựu Mộc', 'Mộc'],   // 56 Canh Thân
    ['Thạch Lựu Mộc', 'Mộc'],   // 57 Tân Dậu
    ['Đại Hải Thủy', 'Thủy'],   // 58 Nhâm Tuất
    ['Đại Hải Thủy', 'Thủy'],   // 59 Quý Hợi
  ];
  const TAM_HOP = {
    Tý: 'Thân – Thìn', Sửu: 'Tỵ – Dậu', Dần: 'Ngọ – Tuất', Mão: 'Mùi – Hợi',
    Thìn: 'Tý – Thân', Tỵ: 'Sửu – Dậu', Ngọ: 'Dần – Tuất', Mùi: 'Mão – Hợi',
    Thân: 'Tý – Thìn', Dậu: 'Sửu – Tỵ', Tuất: 'Dần – Ngọ', Hợi: 'Mão – Mùi',
  };
  const TU_XUNG = {
    Tý: 'Ngọ – Mão – Dậu', Sửu: 'Mùi – Thìn – Tuất', Dần: 'Thân – Tỵ – Hợi', Mão: 'Dậu – Tý – Ngọ',
    Thìn: 'Tuất – Sửu – Mùi', Tỵ: 'Hợi – Dần – Thân', Ngọ: 'Tý – Mão – Dậu', Mùi: 'Sửu – Thìn – Tuất',
    Thân: 'Dần – Tỵ – Hợi', Dậu: 'Mão – Tý – Ngọ', Tuất: 'Thìn – Sửu – Mùi', Hợi: 'Tỵ – Dần – Thân',
  };

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('ccm-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả can chi & mệnh',
  });

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const year = parseInt($('ccm-year').value, 10);
    if (isNaN(year) || year < 1900 || year > 2100) {
      if (showErrors) {
        markErr($('ccm-year'), 'Vui lòng nhập năm sinh từ 1900 đến 2100.');
        focusEl($('ccm-year'));
      }
      M2.renderEmpty($('ccm-out'), 'Nhập năm sinh từ 1900 đến 2100 để tra can chi & mệnh.');
      return false;
    }
    const canIdx = (((year + 6) % 10) + 10) % 10;
    const chiIdx = (((year + 8) % 12) + 12) % 12;
    const canChi = CAN[canIdx] + ' ' + CHI[chiIdx];
    // Giáp Tý = 1984 → chỉ số trong vòng 60 năm.
    const idx = (((year - 1984) % 60) + 60) % 60;
    const menh = MENH[idx];
    const chi = CHI[chiIdx];
    const menhStr = menh[0] + ' (mệnh ' + menh[1] + ')';
    const conGiapStr = 'Tuổi ' + chi + ' (' + CON_GIAP[chiIdx] + ')';
    const hopStr = chi + ' hợp với ' + TAM_HOP[chi];
    const xungStr = chi + ' xung với ' + TU_XUNG[chi];
    const steps = [
      { label: 'Can', sub: '(' + year + ' + 6) % 10 = ' + canIdx, amount: CAN[canIdx] },
      { label: 'Chi', sub: '(' + year + ' + 8) % 12 = ' + chiIdx, amount: CHI[chiIdx] },
      { label: 'Mệnh (vòng 60 hoa giáp)', sub: '(' + year + ' − 1984) % 60 = ' + idx, amount: menh[0] },
    ];
    lastCopyText = 'Năm ' + year + ' · ' + canChi + ' · Mệnh ' + menhStr + ' · ' + conGiapStr + ' · Hợp: ' + TAM_HOP[chi] + ' · Xung: ' + TU_XUNG[chi];
    M2.renderResult($('ccm-out'), {
      label: 'Can chi năm ' + year,
      value: canChi,
      pctLine: 'Năm ' + year + ' · ' + conGiapStr,
      rows: [
        { label: 'Mệnh ngũ hành', value: menhStr },
        { label: 'Con giáp', value: conGiapStr },
        { label: 'Tam hợp (hợp)', value: hopStr },
        { label: 'Tứ hành xung (kỵ)', value: xungStr },
      ],
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả can chi & mệnh',
      shareTitle: 'Tra can chi & mệnh',
      image: {
        title: 'CAN CHI & MỆNH',
        file: 'can-chi-menh.png',
        heroLabel: 'Can chi năm ' + year,
        heroValue: canChi,
        pctLine: 'Năm ' + year + ' · ' + conGiapStr,
        rows: [
          ['Can chi', canChi, true],
          ['Mệnh ngũ hành', menhStr, false],
          ['Con giáp', conGiapStr, false],
          ['Tam hợp', TAM_HOP[chi], false],
          ['Tứ hành xung', TU_XUNG[chi], false],
        ],
      },
    }, stepsState);
    sticky.update('Can chi', canChi);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  const yearEl = $('ccm-year');
  yearEl.addEventListener('input', liveCalc);
  yearEl.addEventListener('change', liveCalc);

  tryRender(true);
}
