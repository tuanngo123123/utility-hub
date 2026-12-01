// Giải mã số CCCD 12 số — tỉnh khai sinh, giới tính, năm sinh.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Giải mã /
// Đặt lại / Điền ví dụ; ví dụ thành link chữ "Điền vào công cụ ↑". Logic giải
// mã giữ trong init() (không có trong M2_CALC); thẻ kết quả, 3 nút, thanh
// dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'giai-ma-cccd',
  name: 'Giải mã số CCCD: tỉnh, giới tính, năm sinh',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập 12 số trên thẻ căn cước để biết nơi đăng ký khai sinh, giới tính và năm sinh được mã hóa trong đó — theo cấu trúc số định danh cá nhân.',
  keywords: 'giải mã cccd, ý nghĩa 12 số cccd, mã tỉnh cccd, tra mã tỉnh căn cước, số định danh cá nhân',
  icon: '🪪',
  seoTitle: 'Giải mã số CCCD — Biết tỉnh khai sinh, giới tính, năm sinh',
  seoDesc: '12 số CCCD mã hóa nơi khai sinh, giới tính và năm sinh. Nhập số CCCD để giải mã ngay trên trình duyệt, không gửi dữ liệu đi đâu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="gmcc-num">Số CCCD (12 chữ số)</label>
        <input id="gmcc-num" class="m2-num" type="text" inputmode="numeric" autocomplete="off" placeholder="Ví dụ: 079200000001" maxlength="14" value="079200000001">
        <p class="hint">Chỉ nhập số của chính bạn. Mọi xử lý chạy ngay trên trình duyệt, không gửi số đi đâu.</p>
        <p class="muted">Ví dụ: 079200000001 — TP. Hồ Chí Minh, nam, sinh năm 2000. <button type="button" class="m2-example-link" id="gmcc-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="gmcc-result-card">
      <div id="gmcc-out"></div>
    </div>
  </div>
  <p class="note">Cấu trúc 12 số (Nghị định 137/2015/NĐ-CP): 3 số đầu = mã tỉnh/thành nơi đăng ký khai sinh; số thứ 4 = mã thế kỷ + giới tính (0: nam 19xx, 1: nữ 19xx, 2: nam 20xx, 3: nữ 20xx, 4: nam 21xx, 5: nữ 21xx…); 2 số tiếp = 2 số cuối năm sinh; 6 số cuối = dãy ngẫu nhiên. Mã tỉnh là nơi khai sinh, không phải nơi ở hiện tại. Bảng mã tỉnh theo Thông tư 07/2016/TT-BCA (bảng mã 63 tỉnh cũ) — mã trên thẻ đã cấp không đổi sau sáp nhập 2025.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('gmcc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('gmcc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Mã tỉnh/thành trên CCCD — Phụ lục 1, Thông tư 07/2016/TT-BCA.
  const PROVINCES = {
    '001': 'Hà Nội', '002': 'Hà Giang', '004': 'Cao Bằng', '006': 'Bắc Kạn',
    '008': 'Tuyên Quang', '010': 'Lào Cai', '011': 'Điện Biên', '012': 'Lai Châu',
    '014': 'Sơn La', '015': 'Yên Bái', '017': 'Hòa Bình', '019': 'Thái Nguyên',
    '020': 'Lạng Sơn', '022': 'Quảng Ninh', '024': 'Bắc Giang', '025': 'Phú Thọ',
    '026': 'Vĩnh Phúc', '027': 'Bắc Ninh', '030': 'Hải Dương', '031': 'Hải Phòng',
    '033': 'Hưng Yên', '034': 'Thái Bình', '035': 'Hà Nam', '036': 'Nam Định',
    '037': 'Ninh Bình', '038': 'Thanh Hóa', '040': 'Nghệ An', '042': 'Hà Tĩnh',
    '044': 'Quảng Bình', '045': 'Quảng Trị', '046': 'Thừa Thiên Huế', '048': 'Đà Nẵng',
    '049': 'Quảng Nam', '051': 'Quảng Ngãi', '052': 'Bình Định', '054': 'Phú Yên',
    '056': 'Khánh Hòa', '058': 'Ninh Thuận', '060': 'Bình Thuận', '062': 'Kon Tum',
    '064': 'Gia Lai', '066': 'Đắk Lắk', '067': 'Đắk Nông', '068': 'Lâm Đồng',
    '070': 'Bình Phước', '072': 'Tây Ninh', '074': 'Bình Dương', '075': 'Đồng Nai',
    '077': 'Bà Rịa – Vũng Tàu', '079': 'TP. Hồ Chí Minh', '080': 'Long An',
    '082': 'Tiền Giang', '083': 'Bến Tre', '084': 'Trà Vinh', '086': 'Vĩnh Long',
    '087': 'Đồng Tháp', '089': 'An Giang', '091': 'Kiên Giang', '092': 'Cần Thơ',
    '093': 'Hậu Giang', '094': 'Sóc Trăng', '095': 'Bạc Liêu', '096': 'Cà Mau'
  };

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('gmcc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả giải mã CCCD',
  });

  function showResult(cfg, stickyLabel, stickyValue) {
    lastCopyText = cfg.copyText;
    M2.renderResult($('gmcc-out'), cfg, stepsState);
    sticky.update(stickyLabel, stickyValue);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const out = $('gmcc-out');
    const raw = $('gmcc-num').value.replace(/[\s.-]/g, '');
    if (raw === '') {
      M2.renderEmpty(out, 'Nhập số CCCD 12 chữ số để giải mã.');
      return false;
    }
    if (!/^\d+$/.test(raw)) {
      if (showErrors) {
        markErr($('gmcc-num'), 'Ô Số CCCD chưa đúng — chỉ nhập chữ số, không nhập chữ cái hay ký tự khác.');
        focusEl($('gmcc-num'));
      }
      M2.renderEmpty(out, 'Nhập số CCCD 12 chữ số để giải mã.');
      return false;
    }
    if (raw.length === 9) {
      showResult({
        label: 'Định dạng',
        value: 'CMND 9 số (loại cũ)',
        pctLine: 'Không giải mã được tỉnh, giới tính và năm sinh từ số CMND',
        note: 'CMND 9 số không dùng cùng cấu trúc mã hóa như CCCD 12 số, nên công cụ này không giải mã được tỉnh, giới tính và năm sinh từ số CMND. Hãy nhập số CCCD 12 số (số định danh cá nhân) để giải mã.',
        copyText: 'CMND 9 số (loại cũ) — không giải mã được tỉnh, giới tính và năm sinh từ số CMND. Hãy nhập số CCCD 12 số (số định danh cá nhân) để giải mã.',
        copyMsg: 'Đã chép kết quả giải mã CCCD',
        shareTitle: 'Giải mã số CCCD: tỉnh, giới tính, năm sinh',
        image: {
          title: 'GIẢI MÃ SỐ CCCD',
          file: 'giai-ma-cccd.png',
          heroLabel: 'Định dạng',
          heroValue: 'CMND 9 số (loại cũ)',
          pctLine: 'Không giải mã được tỉnh, giới tính và năm sinh từ số CMND',
          rows: [['Số đã nhập', raw, false]],
        },
      }, 'Định dạng', 'CMND 9 số (loại cũ)');
      return true;
    }
    if (raw.length !== 12) {
      if (showErrors) {
        markErr($('gmcc-num'), 'Ô Số CCCD chưa đúng — cần đúng 12 chữ số (bạn đã nhập ' + raw.length + ' số).');
        focusEl($('gmcc-num'));
      }
      M2.renderEmpty(out, 'Nhập đủ 12 chữ số của CCCD để giải mã.');
      return false;
    }
    const provCode = raw.slice(0, 3);
    const province = PROVINCES[provCode];
    if (!province) {
      if (showErrors) {
        markErr($('gmcc-num'), 'Mã tỉnh ' + provCode + ' (3 số đầu) không có trong bảng mã 63 tỉnh cũ — kiểm tra lại số CCCD.');
        focusEl($('gmcc-num'));
      }
      M2.renderEmpty(out, 'Nhập số CCCD 12 chữ số để giải mã.');
      return false;
    }
    const centuryDigit = parseInt(raw.charAt(3), 10);
    const gender = centuryDigit % 2 === 0 ? 'Nam' : 'Nữ';
    const century = 19 + Math.floor(centuryDigit / 2);
    const year = century * 100 + parseInt(raw.slice(4, 6), 10);
    const seq = raw.slice(6);
    const thisYear = new Date().getFullYear();
    const age = thisYear - year;
    const pctLine = gender + ' · Sinh năm ' + year + (year <= thisYear ? ' · ' + age + ' tuổi trong năm ' + thisYear : '');
    const futureNote = year > thisYear
      ? 'Lưu ý: năm sinh ' + year + ' nằm trong tương lai so với năm nay (' + thisYear + ') — có thể bạn nhập sai số. Kiểm tra lại 3 số giữa của CCCD.'
      : '';
    const copyText = 'CCCD ' + raw.slice(0, 3) + ' ' + raw.slice(3, 6) + ' ' + raw.slice(6)
      + ' — Khai sinh tại: ' + province + ' (mã ' + provCode + ') · Giới tính: ' + gender + ' · Năm sinh: ' + year;
    showResult({
      label: 'Nơi đăng ký khai sinh (mã ' + provCode + ')',
      value: province,
      pctLine: pctLine,
      rows: [
        { label: '3 số đầu (' + provCode + ')', value: province },
        { label: 'Số thứ 4 (' + centuryDigit + ')', value: gender + ' · thế kỷ ' + (century + 1) + ' (' + century + 'xx)' },
        { label: '2 số tiếp (' + raw.slice(4, 6) + ')', value: 'Năm sinh ' + year },
        { label: '6 số cuối (' + seq + ')', value: 'Dãy số ngẫu nhiên, không mang thông tin' },
      ],
      steps: [
        { label: '3 số đầu', sub: 'Mã tỉnh/thành nơi đăng ký khai sinh', amount: provCode + ' — ' + province },
        { label: 'Số thứ 4', sub: 'Mã thế kỷ + giới tính', amount: centuryDigit + ' — ' + gender + ' · thế kỷ ' + (century + 1) },
        { label: '2 số tiếp', sub: '2 số cuối năm sinh', amount: raw.slice(4, 6) + ' — Năm sinh ' + year },
        { label: '6 số cuối', sub: 'Dãy số ngẫu nhiên, không mang thông tin', amount: seq },
      ],
      note: futureNote,
      copyText: copyText,
      copyMsg: 'Đã chép kết quả giải mã CCCD',
      shareTitle: 'Giải mã số CCCD: tỉnh, giới tính, năm sinh',
      image: {
        title: 'GIẢI MÃ SỐ CCCD',
        file: 'giai-ma-cccd.png',
        heroLabel: 'Nơi đăng ký khai sinh (mã ' + provCode + ')',
        heroValue: province,
        pctLine: pctLine,
        rows: [
          ['3 số đầu (' + provCode + ')', province, false],
          ['Số thứ 4 (' + centuryDigit + ')', gender + ' · thế kỷ ' + (century + 1), false],
          ['2 số tiếp (' + raw.slice(4, 6) + ')', 'Năm sinh ' + year, false],
          ['Giới tính', gender, true],
        ],
      },
    }, 'Nơi khai sinh', province);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('gmcc-num').addEventListener('input', liveCalc);
  $('gmcc-num').addEventListener('change', liveCalc);
  $('gmcc-example').addEventListener('click', function () {
    const el = $('gmcc-num');
    el.value = '079200000001';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });

  tryRender(true);
}
