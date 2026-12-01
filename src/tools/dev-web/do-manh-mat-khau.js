// Kiểm tra độ mạnh mật khẩu — điểm mạnh, thời gian bẻ khóa ước tính, gợi ý cải thiện.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ. Công thức chấm điểm + ước tính thời gian bẻ khóa
// giữ nguyên trong init(), không thêm vào money-formulas.js. Thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'do-manh-mat-khau',
  name: 'Kiểm tra độ mạnh mật khẩu',
  category: 'Dev & web',
  categorySlug: 'dev-web',
  desc: 'Nhập mật khẩu để chấm điểm mạnh yếu, ước tính thời gian bẻ khóa và nhận gợi ý cải thiện. Mật khẩu chỉ xử lý trên trình duyệt.',
  keywords: 'kiểm tra mật khẩu mạnh, độ mạnh mật khẩu, password strength, thời gian bẻ khóa mật khẩu',
  icon: '🔐',
  seoTitle: 'Kiểm tra độ mạnh mật khẩu — Mật khẩu của bạn mạnh không',
  seoDesc: 'Chấm điểm mật khẩu theo độ dài, loại ký tự và từ phổ biến, ước tính thời gian bẻ khóa. Mật khẩu chỉ xử lý trên trình duyệt, không gửi đi đâu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="dmk-pw">Mật khẩu cần kiểm tra</label>
        <input id="dmk-pw" type="password" placeholder="Nhập mật khẩu…" autocomplete="off">
        <p class="hint">Nhập mật khẩu — chấm điểm ngay, kèm thời gian bẻ khóa ước tính.</p>
      </div>
      <div class="field m2-field"><label><input type="checkbox" id="dmk-show"> Hiện mật khẩu</label></div>
    </div>
    <div class="m2-result-card" id="dmk-result-card">
      <div id="dmk-out"></div>
    </div>
  </div>
  <p class="note">🔒 Mật khẩu chỉ được xử lý ngay trên trình duyệt của bạn, không gửi đi đâu, không lưu lại.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const clearErrs = U.clearFieldErrors || function () {};
  if (!M2) {
    $('dmk-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dmk-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả kiểm tra mật khẩu',
  });

  const COMMON = ['123456', 'password', '123456789', '12345678', '12345', 'qwerty', 'abc123', '111111', '123123', 'admin', 'letmein', 'welcome', 'monkey', 'dragon', 'iloveyou', '1234567', 'sunshine', 'master', '000000', '1234', 'vietnam', 'matkhau', 'anhyeuem'];

  function humanTime(seconds) {
    if (!isFinite(seconds)) return 'rất lâu (trên hàng trăm năm)';
    if (seconds < 1) return 'chưa tới 1 giây';
    if (seconds < 60) return 'khoảng ' + Math.round(seconds) + ' giây';
    if (seconds < 3600) return 'khoảng ' + Math.round(seconds / 60) + ' phút';
    if (seconds < 86400) return 'khoảng ' + Math.round(seconds / 3600) + ' giờ';
    if (seconds < 31536000) return 'khoảng ' + Math.round(seconds / 86400) + ' ngày';
    const years = seconds / 31536000;
    if (years < 1000) return 'khoảng ' + Math.round(years).toLocaleString('vi-VN') + ' năm';
    if (years < 1e6) return 'khoảng ' + Math.round(years / 1000).toLocaleString('vi-VN') + ' nghìn năm';
    if (years < 1e9) return 'khoảng ' + Math.round(years / 1e6).toLocaleString('vi-VN') + ' triệu năm';
    return 'hàng tỉ năm';
  }

  function render(pw, score, label, emoji, len, timeStr, tips, parts) {
    const heroValue = emoji + ' ' + score + '/100 — ' + label;
    const pctLine = 'Độ dài ' + len + ' ký tự · ' + timeStr;
    const tipsText = tips.length
      ? tips.join(' ')
      : 'Mật khẩu tốt. Nhớ dùng mật khẩu khác nhau cho mỗi tài khoản quan trọng.';
    lastCopyText = 'Điểm mạnh mật khẩu: ' + score + '/100 — ' + label
      + ' · Độ dài: ' + len + ' ký tự'
      + ' · Thời gian bẻ khóa ước tính: ' + timeStr
      + ' · Gợi ý: ' + tipsText;
    const steps = [
      { label: 'Độ dài', sub: len + ' ký tự × 4 điểm (tối đa 40)', amount: parts.lenPts + ' điểm' },
      { label: 'Loại ký tự', sub: parts.typeNames.join(', ') + ' (' + parts.typeCount + ' loại × 10 điểm)', amount: parts.typePts + ' điểm' },
    ];
    parts.deductions.forEach(function (d) {
      steps.push({ label: d.label, sub: d.sub, amount: '−' + d.pts + ' điểm' });
    });
    steps.push({ label: 'Tổng điểm', sub: 'Giới hạn 0–100', amount: score + '/100' });
    M2.renderResult($('dmk-out'), {
      label: 'Điểm mạnh',
      value: heroValue,
      pctLine,
      rows: [
        { label: 'Độ dài', value: len + ' ký tự' },
        { label: 'Thời gian bẻ khóa ước tính', value: timeStr },
        { label: tips.length ? 'Gợi ý cải thiện' : 'Gợi ý', value: tipsText },
      ],
      steps,
      note: 'Thời gian bẻ khóa ước tính theo tốc độ 10 tỉ lần thử/giây — chỉ để tham khảo, mật khẩu phổ biến bị bẻ gần như ngay lập tức dù dài.',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả kiểm tra mật khẩu',
      shareTitle: 'Kiểm tra độ mạnh mật khẩu',
      image: {
        title: 'ĐỘ MẠNH MẬT KHẨU',
        file: 'do-manh-mat-khau.png',
        heroLabel: 'Điểm mạnh',
        heroValue,
        pctLine,
        rows: [
          ['Độ dài', len + ' ký tự', false],
          ['Thời gian bẻ khóa ước tính', timeStr, false],
          ['Điểm mạnh', score + '/100 — ' + label, true],
        ],
      },
    }, stepsState);
    sticky.update('Điểm mạnh', score + '/100 — ' + label);
  }

  function tryRender() {
    clearErrs(root);
    sticky.hide();
    const pw = $('dmk-pw').value;
    // Ô trống: chỉ hiện thẻ trống, không lỗi đỏ — mọi mật khẩu khác đều
    // chấm được nên công cụ này không có trạng thái lỗi theo ô.
    if (!pw) {
      M2.renderEmpty($('dmk-out'), 'Nhập mật khẩu để chấm điểm mạnh yếu và xem thời gian bẻ khóa ước tính.');
      return false;
    }
    let score = 0;
    const tips = [];
    const len = pw.length;
    // Độ dài: tối đa 40 điểm.
    const lenPts = Math.min(40, len * 4);
    score += lenPts;
    if (len < 8) tips.push('Tăng độ dài lên ít nhất 12 ký tự.');
    else if (len < 12) tips.push('Dài hơn nữa sẽ mạnh hơn — nên từ 12 ký tự trở lên.');
    // Loại ký tự: mỗi loại 10 điểm.
    const hasLower = /[a-z]/.test(pw), hasUpper = /[A-Z]/.test(pw);
    const hasDigit = /[0-9]/.test(pw), hasSym = /[^A-Za-z0-9]/.test(pw);
    const typeNames = [];
    if (hasLower) { score += 10; typeNames.push('chữ thường'); } else tips.push('Thêm chữ thường (a–z).');
    if (hasUpper) { score += 10; typeNames.push('chữ HOA'); } else tips.push('Thêm chữ HOA (A–Z).');
    if (hasDigit) { score += 10; typeNames.push('chữ số'); } else tips.push('Thêm chữ số (0–9).');
    if (hasSym) { score += 10; typeNames.push('ký tự đặc biệt'); } else tips.push('Thêm ký tự đặc biệt (!@#$…).');
    const typeCount = typeNames.length;
    const typePts = typeCount * 10;
    // Trừ điểm: từ phổ biến, lặp ký tự, dãy số.
    const lower = pw.toLowerCase();
    let isCommon = false;
    COMMON.forEach(w => { if (lower.indexOf(w) !== -1) isCommon = true; });
    const deductions = [];
    if (isCommon) { score -= 30; deductions.push({ label: 'Từ/mật khẩu phổ biến', sub: 'Nằm trong danh sách mật khẩu phổ biến', pts: 30 }); tips.push('Tránh dùng từ/mật khẩu phổ biến như 123456, password, qwerty.'); }
    if (/(.)\1\1/.test(pw)) { score -= 10; deductions.push({ label: 'Lặp ký tự', sub: 'Một ký tự lặp 3 lần trở lên (Ví dụ: aaa, 111)', pts: 10 }); tips.push('Tránh lặp một ký tự 3 lần trở lên (Ví dụ: aaa, 111).'); }
    if (/012|123|234|345|456|567|678|789|890|abc|bcd|qwe/.test(lower)) { score -= 10; deductions.push({ label: 'Dãy ký tự liên tiếp', sub: 'Ví dụ: 123, abc', pts: 10 }); tips.push('Tránh dãy ký tự liên tiếp (Ví dụ: 123, abc).'); }
    score = Math.max(0, Math.min(100, score));

    let label, emoji;
    if (score < 30) { label = 'Rất yếu'; emoji = '🔴'; }
    else if (score < 50) { label = 'Yếu'; emoji = '🟠'; }
    else if (score < 70) { label = 'Trung bình'; emoji = '🟡'; }
    else if (score < 90) { label = 'Mạnh'; emoji = '🟢'; }
    else { label = 'Rất mạnh'; emoji = '🟢'; }

    // Thời gian bẻ khóa ước tính: số tổ hợp / 2, tốc độ 10 tỉ lần thử/giây.
    let charset = 0;
    if (hasLower) charset += 26;
    if (hasUpper) charset += 26;
    if (hasDigit) charset += 10;
    if (hasSym) charset += 32;
    const guesses = Math.pow(charset, len) / 2;
    const seconds = guesses / 1e10;
    const timeStr = isCommon
      ? 'Gần như ngay lập tức (nằm trong danh sách mật khẩu phổ biến)'
      : humanTime(seconds);
    render(pw, score, label, emoji, len, timeStr, tips, { lenPts, typePts, typeCount, typeNames, deductions });
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(); }, 400);
  $('dmk-pw').addEventListener('input', liveCalc);
  $('dmk-pw').addEventListener('change', liveCalc);
  $('dmk-show').addEventListener('change', () => {
    $('dmk-pw').type = $('dmk-show').checked ? 'text' : 'password';
  });

  tryRender();
}
