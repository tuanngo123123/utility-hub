// Tra cứu biển số xe — 2 số đầu thuộc tỉnh/thành nào (và ngược lại).
// Bố cục MẪU 2: 2 tab nội bộ, 1 thẻ kết quả chung theo tab đang mở,
// tính trực tiếp khi gõ, không nút Tra cứu / Đặt lại / Điền ví dụ; ví
// dụ thành link chữ "Điền vào công cụ ↑". Bảng CODES + BY_PROVINCE +
// PROVINCE_LIST giữ nguyên từng chữ; thẻ kết quả, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'tra-cuu-bien-so-xe',
  name: 'Tra cứu biển số xe các tỉnh thành',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập biển số xe để biết xe đăng ký ở tỉnh/thành nào, hoặc chọn tỉnh để xem ký hiệu biển số của tỉnh đó — theo bảng ký hiệu 63 tỉnh cũ (vẫn đang áp dụng).',
  keywords: 'tra cứu biển số xe, biển số xe các tỉnh, 59 ở đâu, 29 ở đâu, ký hiệu biển số, biển số 51 tỉnh nào',
  icon: '🚗',
  seoTitle: 'Tra cứu biển số xe — 2 số đầu thuộc tỉnh nào',
  seoDesc: 'Biển số 59, 29, 43 ở đâu? Tra cứu ký hiệu biển số xe của 63 tỉnh thành cũ (ký hiệu biển số vẫn đang dùng), hoặc chọn tỉnh để xem mã biển số.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="tool-head">
    <div class="tabs">
      <button type="button" class="tab tab-active" id="tbs-tab-plate">Tra theo biển số</button>
      <button type="button" class="tab" id="tbs-tab-prov">Tra theo tỉnh</button>
    </div>
  </div>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div id="tbs-pane-plate">
        <div class="field m2-field">
          <label for="tbs-plate">Biển số xe</label>
          <input id="tbs-plate" class="m2-num" type="text" autocomplete="off" placeholder="Ví dụ: 59A-12345 hoặc chỉ nhập 59" maxlength="12">
          <p class="hint">Chỉ cần 2 số đầu là đủ — phần còn lại là ký tự series và số thứ tự đăng ký.</p>
          <p class="muted">Ví dụ: biển 59A-12345 — TP. Hồ Chí Minh. <button type="button" class="m2-example-link" id="tbs-example">Điền vào công cụ ↑</button></p>
        </div>
      </div>
      <div id="tbs-pane-prov" style="display:none">
        <div class="field m2-field">
          <label for="tbs-prov">Chọn tỉnh / thành phố</label>
          <select id="tbs-prov" class="m2-select"></select>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="tbs-result-card">
      <div id="tbs-out"></div>
    </div>
  </div>
  <p class="note">Ký hiệu địa phương theo Phụ lục 02, Thông tư 24/2023/TT-BCA (giữ nguyên trong Thông tư 79/2024/TT-BCA). Từ 15/8/2023 biển số định danh theo chủ xe, nhưng 2 số đầu vẫn cho biết nơi đăng ký. Không có địa phương nào mang số 13. Công cụ chỉ tra địa phương đăng ký, không tra thông tin chủ xe hay phương tiện.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tbs-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (!M2) {
    $('tbs-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Ký hiệu 2 số -> tỉnh/thành (Phụ lục 02, Thông tư 24/2023/TT-BCA).
  const CODES = {
    '11': 'Cao Bằng', '12': 'Lạng Sơn', '14': 'Quảng Ninh', '15': 'Hải Phòng', '16': 'Hải Phòng',
    '17': 'Thái Bình', '18': 'Nam Định', '19': 'Phú Thọ', '20': 'Thái Nguyên', '21': 'Yên Bái',
    '22': 'Tuyên Quang', '23': 'Hà Giang', '24': 'Lào Cai', '25': 'Lai Châu', '26': 'Sơn La',
    '27': 'Điện Biên', '28': 'Hòa Bình', '29': 'Hà Nội', '30': 'Hà Nội', '31': 'Hà Nội',
    '32': 'Hà Nội', '33': 'Hà Nội', '34': 'Hải Dương', '35': 'Ninh Bình', '36': 'Thanh Hóa',
    '37': 'Nghệ An', '38': 'Hà Tĩnh', '39': 'Đồng Nai', '40': 'Hà Nội', '41': 'TP. Hồ Chí Minh',
    '43': 'Đà Nẵng', '47': 'Đắk Lắk', '48': 'Đắk Nông', '49': 'Lâm Đồng', '50': 'TP. Hồ Chí Minh',
    '51': 'TP. Hồ Chí Minh', '52': 'TP. Hồ Chí Minh', '53': 'TP. Hồ Chí Minh', '54': 'TP. Hồ Chí Minh',
    '55': 'TP. Hồ Chí Minh', '56': 'TP. Hồ Chí Minh', '57': 'TP. Hồ Chí Minh', '58': 'TP. Hồ Chí Minh',
    '59': 'TP. Hồ Chí Minh', '60': 'Đồng Nai', '61': 'Bình Dương', '62': 'Long An', '63': 'Tiền Giang',
    '64': 'Vĩnh Long', '65': 'Cần Thơ', '66': 'Đồng Tháp', '67': 'An Giang', '68': 'Kiên Giang',
    '69': 'Cà Mau', '70': 'Tây Ninh', '71': 'Bến Tre', '72': 'Bà Rịa – Vũng Tàu', '73': 'Quảng Bình',
    '74': 'Quảng Trị', '75': 'Thừa Thiên Huế', '76': 'Quảng Ngãi', '77': 'Bình Định', '78': 'Phú Yên',
    '79': 'Khánh Hòa', '80': 'Cơ quan Trung ương', '81': 'Gia Lai', '82': 'Kon Tum', '83': 'Sóc Trăng',
    '84': 'Trà Vinh', '85': 'Ninh Thuận', '86': 'Bình Thuận', '88': 'Vĩnh Phúc', '89': 'Hưng Yên',
    '90': 'Hà Nam', '92': 'Quảng Nam', '93': 'Bình Phước', '94': 'Bạc Liêu', '95': 'Hậu Giang',
    '97': 'Bắc Kạn', '98': 'Bắc Giang', '99': 'Bắc Ninh'
  };
  // Tỉnh -> tất cả ký hiệu của tỉnh đó.
  const BY_PROVINCE = {};
  Object.keys(CODES).forEach(c => {
    const p = CODES[c];
    if (!BY_PROVINCE[p]) BY_PROVINCE[p] = [];
    BY_PROVINCE[p].push(c);
  });
  const PROVINCE_LIST = Object.keys(BY_PROVINCE).sort((a, b) => a.localeCompare(b, 'vi'));

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };
  let activeTab = 'plate';

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tbs-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả tra cứu biển số',
  });

  function lookupPlate(showErrors) {
    const raw = $('tbs-plate').value.trim().toUpperCase().replace(/[\s.-]/g, '');
    if (!raw) {
      // Ô trống là trạng thái mặc định hợp lệ (chưa nhập) — chỉ hiện thẻ
      // trống, không báo lỗi đỏ (mẫu du-sinh đợt 4). Lỗi đỏ chỉ khi đã
      // gõ nội dung không hợp lệ (không bắt đầu bằng 2 chữ số).
      M2.renderEmpty($('tbs-out'), 'Nhập biển số xe để xem tỉnh/thành đăng ký.');
      return false;
    }
    if (!/^\d{2}/.test(raw)) {
      if (showErrors) {
        markErr($('tbs-plate'), 'Ô Biển số xe chưa đúng — biển số bắt đầu bằng 2 chữ số ký hiệu địa phương (ví dụ 59, 29, 43).');
        focusEl($('tbs-plate'));
      }
      M2.renderEmpty($('tbs-out'), 'Nhập biển số xe để xem tỉnh/thành đăng ký.');
      return false;
    }
    const code = raw.slice(0, 2);
    const prov = CODES[code];
    if (!prov) {
      const msg = 'Mã ' + code + ' không gắn với tỉnh/thành nào trong bảng ký hiệu hiện hành'
        + (code === '13' ? ' — theo quy định, không có địa phương nào mang số 13.' : '.')
        + ' Kiểm tra lại biển số bạn nhập.';
      lastCopyText = 'Biển số ' + raw + ' — ' + msg;
      M2.renderResult($('tbs-out'), {
        label: 'Ký hiệu ' + code,
        value: 'Không gắn tỉnh nào',
        note: msg,
        copyText: lastCopyText,
        copyMsg: 'Đã chép kết quả tra cứu biển số',
        shareTitle: 'Tra cứu biển số xe các tỉnh thành',
        image: {
          title: 'TRA CỨU BIỂN SỐ XE',
          file: 'tra-cuu-bien-so-xe.png',
          heroLabel: 'Ký hiệu ' + code,
          heroValue: 'Không gắn tỉnh nào',
          pctLine: msg,
          rows: [
            ['Biển số', raw, false],
            ['Ký hiệu', code, true],
          ],
        },
      }, stepsState);
      return false;
    }
    const siblings = BY_PROVINCE[prov].filter(c => c !== code);
    const sibText = siblings.length ? prov + ' còn dùng ký hiệu: ' + siblings.join(', ') : '';
    lastCopyText = 'Biển số ' + raw + ' — đăng ký tại ' + prov + ' (ký hiệu ' + code + ')'
      + (siblings.length ? ' · Cùng địa phương còn dùng: ' + siblings.join(', ') : '');
    M2.renderResult($('tbs-out'), {
      label: 'Biển số ' + raw + ' — đăng ký tại',
      value: prov,
      pctLine: 'Ký hiệu địa phương: ' + code,
      rows: siblings.length ? [{ label: 'Cùng địa phương', value: sibText }] : [],
      note: code === '80'
        ? 'Biển 80 cấp cho xe của các cơ quan, đơn vị thuộc Trung ương (bộ, ngành, Văn phòng Chủ tịch nước, Quốc hội, Chính phủ…), không phải biển của một tỉnh.'
        : undefined,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tra cứu biển số',
      shareTitle: 'Tra cứu biển số xe các tỉnh thành',
      image: {
        title: 'TRA CỨU BIỂN SỐ XE',
        file: 'tra-cuu-bien-so-xe.png',
        heroLabel: 'Biển số ' + raw + ' — đăng ký tại',
        heroValue: prov,
        pctLine: 'Ký hiệu địa phương: ' + code,
        rows: [
          ['Biển số', raw, false],
          ['Ký hiệu', code, false],
          ['Cùng địa phương còn dùng', siblings.length ? siblings.join(', ') : '—', true],
        ],
      },
    }, stepsState);
    sticky.update('Đăng ký tại', prov);
    return true;
  }

  function lookupProvince() {
    const prov = $('tbs-prov').value;
    const codes = BY_PROVINCE[prov] || [];
    const countLabel = codes.length > 1 ? codes.length + ' ký hiệu' : '1 ký hiệu duy nhất';
    lastCopyText = 'Ký hiệu biển số của ' + prov + ': ' + codes.join(', ') + ' (' + countLabel + ')';
    M2.renderResult($('tbs-out'), {
      label: 'Ký hiệu biển số của ' + prov,
      value: codes.join(', '),
      pctLine: countLabel,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả tra cứu biển số',
      shareTitle: 'Tra cứu biển số xe các tỉnh thành',
      image: {
        title: 'TRA CỨU BIỂN SỐ XE',
        file: 'tra-cuu-bien-so-xe.png',
        heroLabel: 'Ký hiệu biển số của ' + prov,
        heroValue: codes.join(', '),
        pctLine: countLabel,
        rows: [
          ['Tỉnh/thành', prov, false],
          ['Ký hiệu', codes.join(', '), true],
        ],
      },
    }, stepsState);
    sticky.update('Ký hiệu', codes.join(', '));
    return true;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    if (activeTab === 'plate') return lookupPlate(showErrors);
    return lookupProvince();
  }

  function showTab(k) {
    if (activeTab === k) return;
    activeTab = k;
    ['plate', 'prov'].forEach(j => {
      $('tbs-tab-' + j).classList.toggle('tab-active', j === k);
      $('tbs-pane-' + j).style.display = j === k ? '' : 'none';
    });
    tryRender(true);
  }

  $('tbs-tab-plate').addEventListener('click', () => showTab('plate'));
  $('tbs-tab-prov').addEventListener('click', () => showTab('prov'));

  // Đổ danh sách tỉnh vào select.
  $('tbs-prov').innerHTML = PROVINCE_LIST.map(p => '<option value="' + escHtml(p) + '">' + escHtml(p) + '</option>').join('');
  $('tbs-prov').value = 'TP. Hồ Chí Minh';
  $('tbs-prov').addEventListener('change', () => tryRender(false));

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('tbs-plate').addEventListener('input', function () {
    const el = $('tbs-plate');
    const upper = el.value.toUpperCase();
    if (el.value !== upper) el.value = upper;
    liveCalc();
  });
  $('tbs-plate').addEventListener('change', liveCalc);

  // Ví dụ: 59A-12345 — TP. Hồ Chí Minh.
  $('tbs-example').addEventListener('click', () => {
    $('tbs-plate').value = '59A-12345';
    tryRender(false);
  });

  tryRender(true);
}
