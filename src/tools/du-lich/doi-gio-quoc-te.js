// Đổi giờ quốc tế — chọn giờ ở một thành phố để xem giờ tương ứng cùng
// lúc ở 22 thành phố khác trên thế giới.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Đổi giờ /
// Đặt lại / Điền ví dụ; ví dụ thành link chữ "Điền vào công cụ ↑"; bảng 22
// thành phố đặt dưới bố cục 2 cột (như bảng lịch trả nợ của lai-vay).
// Logic múi giờ (CITIES, tzOffsetMinutes, zonedToUtc, fmtInZone) giữ trong
// init() từng chữ; thẻ kết quả, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'doi-gio-quoc-te',
  name: 'Đổi giờ quốc tế',
  category: 'Du lịch',
  categorySlug: 'du-lich',
  desc: 'Chọn giờ ở một thành phố để xem giờ tương ứng cùng lúc ở ~20 thành phố khác trên thế giới.',
  keywords: ['đổi giờ', 'múi giờ', 'giờ quốc tế', 'giờ thế giới', 'chênh lệch giờ'],
  icon: '🕐',
  seoTitle: 'Đổi giờ quốc tế — Giờ ở các thành phố trên thế giới',
  seoDesc: 'Chọn giờ ở một thành phố, xem ngay giờ tương ứng ở Hà Nội, Tokyo, London, New York và ~20 thành phố khác.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="dgqt-ngay">Ngày giờ</label>
        <input id="dgqt-ngay" class="m2-num" type="datetime-local" value="2026-11-17T12:00">
      </div>
      <div class="field m2-field">
        <label for="dgqt-goc">Giờ này là giờ ở thành phố</label>
        <select id="dgqt-goc" class="m2-select">
          <option value="Asia/Ho_Chi_Minh" selected>Hà Nội / TP.HCM (Việt Nam)</option>
          <option value="Asia/Bangkok">Bangkok (Thái Lan)</option>
          <option value="Asia/Singapore">Singapore</option>
          <option value="Asia/Kuala_Lumpur">Kuala Lumpur (Malaysia)</option>
          <option value="Asia/Jakarta">Jakarta (Indonesia)</option>
          <option value="Asia/Manila">Manila (Philippines)</option>
          <option value="Asia/Hong_Kong">Hồng Kông</option>
          <option value="Asia/Taipei">Đài Bắc (Đài Loan)</option>
          <option value="Asia/Shanghai">Thượng Hải (Trung Quốc)</option>
          <option value="Asia/Tokyo">Tokyo (Nhật Bản)</option>
          <option value="Asia/Seoul">Seoul (Hàn Quốc)</option>
          <option value="Asia/Kolkata">New Delhi (Ấn Độ)</option>
          <option value="Asia/Dubai">Dubai (UAE)</option>
          <option value="Australia/Sydney">Sydney (Úc)</option>
          <option value="Europe/London">London (Anh)</option>
          <option value="Europe/Paris">Paris (Pháp)</option>
          <option value="Europe/Berlin">Berlin (Đức)</option>
          <option value="Europe/Moscow">Moscow (Nga)</option>
          <option value="America/New_York">New York (Mỹ)</option>
          <option value="America/Los_Angeles">Los Angeles (Mỹ)</option>
          <option value="America/Toronto">Toronto (Canada)</option>
          <option value="America/Sao_Paulo">São Paulo (Brazil)</option>
        </select>
        <p class="muted">Ví dụ: 12:00 ngày 17/11/2026 ở Hà Nội / TP.HCM. <button type="button" class="m2-example-link" id="dgqt-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="dgqt-result-card">
      <div id="dgqt-out"></div>
    </div>
  </div>
  <div id="dgqt-table"></div>
  <p class="note">Giờ hiển thị đã tính giờ mùa hè (DST) tại các nơi áp dụng. Kết quả dựa trên múi giờ chuẩn của trình duyệt.</p>
</div>`;
}

export function init(root) {
  var UH = (typeof window !== 'undefined' && window.UH) || {};
  var M2 = UH.m2 || null;
  var $ = function (id) { return root.querySelector('#' + id); };
  var markErr = UH.markFieldError || function (el, msg) { $('dgqt-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  var clearErrs = UH.clearFieldErrors || function () {};
  var focusEl = UH.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dgqt-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }
  var CITIES = [
    { name: 'Hà Nội / TP.HCM', tz: 'Asia/Ho_Chi_Minh' },
    { name: 'Bangkok', tz: 'Asia/Bangkok' },
    { name: 'Singapore', tz: 'Asia/Singapore' },
    { name: 'Kuala Lumpur', tz: 'Asia/Kuala_Lumpur' },
    { name: 'Jakarta', tz: 'Asia/Jakarta' },
    { name: 'Manila', tz: 'Asia/Manila' },
    { name: 'Hồng Kông', tz: 'Asia/Hong_Kong' },
    { name: 'Đài Bắc', tz: 'Asia/Taipei' },
    { name: 'Thượng Hải', tz: 'Asia/Shanghai' },
    { name: 'Tokyo', tz: 'Asia/Tokyo' },
    { name: 'Seoul', tz: 'Asia/Seoul' },
    { name: 'New Delhi', tz: 'Asia/Kolkata' },
    { name: 'Dubai', tz: 'Asia/Dubai' },
    { name: 'Sydney', tz: 'Australia/Sydney' },
    { name: 'London', tz: 'Europe/London' },
    { name: 'Paris', tz: 'Europe/Paris' },
    { name: 'Berlin', tz: 'Europe/Berlin' },
    { name: 'Moscow', tz: 'Europe/Moscow' },
    { name: 'New York', tz: 'America/New_York' },
    { name: 'Los Angeles', tz: 'America/Los_Angeles' },
    { name: 'Toronto', tz: 'America/Toronto' },
    { name: 'São Paulo', tz: 'America/Sao_Paulo' }
  ];
  function tzOffsetMinutes(date, tz) {
    var dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var map = {};
    dtf.formatToParts(date).forEach(function (p) { map[p.type] = p.value; });
    var asUTC = Date.UTC(+map.year, +map.month - 1, +map.day, (+map.hour) % 24, +map.minute, +map.second);
    return (asUTC - date.getTime()) / 60000;
  }
  function zonedToUtc(y, mo, d, h, mi, tz) {
    var guess = new Date(Date.UTC(y, mo - 1, d, h, mi));
    var off = tzOffsetMinutes(guess, tz);
    var utc = new Date(guess.getTime() - off * 60000);
    var off2 = tzOffsetMinutes(utc, tz);
    if (off2 !== off) utc = new Date(guess.getTime() - off2 * 60000);
    return utc;
  }
  function fmtInZone(date, tz) {
    return new Intl.DateTimeFormat('vi-VN', { timeZone: tz, hour12: false, weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  }

  var lastCopyText = '';
  var stepsState = { stepsOpen: false };

  var sticky = M2.setupSticky({
    root: root,
    resultEl: $('dgqt-result-card'),
    getCopyText: function () { return lastCopyText; },
    copyMsg: 'Đã chép kết quả đổi giờ'
  });

  function cityTime(utc, tz) {
    var found = '';
    CITIES.forEach(function (c) { if (c.tz === tz) found = fmtInZone(utc, c.tz); });
    return found;
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    var val = $('dgqt-ngay').value;
    var srcTz = $('dgqt-goc').value;
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(val || '');
    if (!m) {
      if (showErrors) {
        markErr($('dgqt-ngay'), 'Ô Ngày giờ chưa đúng — vui lòng chọn ngày và giờ, ví dụ 17/11/2026 12:00.');
        focusEl($('dgqt-ngay'));
      }
      M2.renderEmpty($('dgqt-out'), 'Chọn ngày giờ để xem giờ tương ứng ở các thành phố khác.');
      $('dgqt-table').innerHTML = '';
      return false;
    }
    var utc = zonedToUtc(+m[1], +m[2], +m[3], +m[4], +m[5], srcTz);
    var srcName = '';
    CITIES.forEach(function (c) { if (c.tz === srcTz) srcName = c.name; });
    var srcText = m[4] + ':' + m[5] + ' ngày ' + m[3] + '/' + m[2] + '/' + m[1];
    var heroValue = srcText + ' ở ' + srcName;
    var tokyo = cityTime(utc, 'Asia/Tokyo');
    var london = cityTime(utc, 'Europe/London');
    var newYork = cityTime(utc, 'America/New_York');
    var copyText = heroValue + ' tương ứng với: Tokyo ' + tokyo + ' · London ' + london + ' · New York ' + newYork;
    lastCopyText = copyText;
    M2.renderResult($('dgqt-out'), {
      label: 'Giờ ở thành phố nguồn',
      value: heroValue,
      pctLine: 'Cùng lúc đó ở 22 thành phố trên thế giới — xem bảng đầy đủ bên dưới.',
      rows: [
        { label: 'Tokyo', value: tokyo },
        { label: 'London', value: london },
        { label: 'New York', value: newYork }
      ],
      steps: [
        { label: 'Giờ đã nhập', sub: 'Ở ' + srcName, amount: srcText },
        { label: 'Đổi sang giờ UTC', sub: 'Mốc chung để đổi sang các múi giờ khác', amount: fmtInZone(utc, 'UTC') }
      ],
      copyText: copyText,
      copyMsg: 'Đã chép kết quả đổi giờ',
      shareTitle: 'Đổi giờ quốc tế',
      image: {
        title: 'ĐỔI GIỜ QUỐC TẾ',
        file: 'doi-gio-quoc-te.png',
        heroLabel: 'Giờ ở thành phố nguồn',
        heroValue: heroValue,
        pctLine: 'Cùng lúc đó ở 22 thành phố trên thế giới',
        rows: [
          ['Tokyo', tokyo, false],
          ['London', london, false],
          ['New York', newYork, false],
          ['Giờ đã nhập', srcText, true]
        ]
      }
    }, stepsState);
    sticky.update('Giờ gốc', srcText);
    var rows = '';
    CITIES.forEach(function (c) {
      rows += '<tr' + (c.tz === srcTz ? ' class="tab-active"' : '') + '><td>' + c.name + (c.tz === srcTz ? ' ★' : '') + '</td><td>' + fmtInZone(utc, c.tz) + '</td></tr>';
    });
    $('dgqt-table').innerHTML = '<h3 class="m2-schedule-title">Giờ ở 22 thành phố cùng lúc đó</h3>'
      + '<p class="m2-schedule-hint">Thành phố nguồn được đánh dấu ★.</p>'
      + '<table class="tbl"><thead><tr><th>Thành phố</th><th>Giờ tương ứng</th></tr></thead><tbody>' + rows + '</tbody></table>';
    return true;
  }

  var liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dgqt-ngay', 'dgqt-goc'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });
  $('dgqt-example').addEventListener('click', function () {
    $('dgqt-ngay').value = '2026-11-17T12:00';
    $('dgqt-goc').value = 'Asia/Ho_Chi_Minh';
    $('dgqt-ngay').dispatchEvent(new Event('input', { bubbles: true }));
    $('dgqt-ngay').dispatchEvent(new Event('change', { bubbles: true }));
  });

  tryRender(true);
}
