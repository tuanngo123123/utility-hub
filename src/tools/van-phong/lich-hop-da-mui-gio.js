// Lên lịch họp đa múi giờ — tìm khung giờ làm việc trùng nhau của 2–3 thành phố.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi đổi thành phố/ngày/
// giờ làm việc, không nút Tính / Đặt lại / Điền ví dụ; thẻ kết quả, bảng
// từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2. Bảng 24 giờ đặt
// dưới bố cục 2 cột (rộng hết khung 1120px), như bảng lịch trả nợ của
// lai-vay. Công thức giữ nguyên trong init(), không thêm vào
// money-formulas.js.
export const meta = {
  id: 'lich-hop-da-mui-gio',
  name: 'Lên lịch họp đa múi giờ',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Chọn 2–3 thành phố, xem ngay khung giờ làm việc trùng nhau trong ngày để đặt lịch họp quốc tế không ai phải thức đêm.',
  keywords: 'lịch họp đa múi giờ, giờ họp chung, họp quốc tế mấy giờ, múi giờ họp, tìm giờ họp chung, meeting time zone, world clock meeting',
  icon: '🌍',
  seoTitle: 'Lên lịch họp đa múi giờ — Tìm giờ họp chung nhiều thành phố',
  seoDesc: 'Chọn 2–3 thành phố để tìm khung giờ làm việc trùng nhau (mặc định 9h–17h giờ địa phương mỗi nơi) và đặt lịch họp quốc tế.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="m2-row2">
          <div class="field m2-field"><label for="lhg-city1">Thành phố 1</label><select id="lhg-city1" class="m2-select"></select></div>
          <div class="field m2-field"><label for="lhg-city2">Thành phố 2</label><select id="lhg-city2" class="m2-select"></select></div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field"><label for="lhg-city3">Thành phố 3 (tùy chọn)</label><select id="lhg-city3" class="m2-select"></select></div>
          <div class="field m2-field"><label for="lhg-date">Ngày họp</label><input id="lhg-date" class="m2-num" type="date"></div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field"><label for="lhg-start">Giờ làm việc bắt đầu (giờ địa phương mỗi nơi)</label><select id="lhg-start" class="m2-select"></select></div>
          <div class="field m2-field"><label for="lhg-end">Giờ làm việc kết thúc</label><select id="lhg-end" class="m2-select"></select></div>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="lhg-result-card">
      <div id="lhg-out"></div>
    </div>
  </div>
  <div id="lhg-table"></div>
  <p class="note">Giờ làm việc mặc định 9:00–17:00 giờ địa phương mỗi thành phố. Múi giờ tính theo ngày đã chọn nên đã tính cả giờ mùa hè (DST) nếu có.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const todayISO = U.todayISO || (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('lhg-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('lhg-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const CITIES = [
    ['Hà Nội', 'Asia/Ho_Chi_Minh'],
    ['Bangkok', 'Asia/Bangkok'],
    ['Singapore', 'Asia/Singapore'],
    ['Hồng Kông', 'Asia/Hong_Kong'],
    ['Tokyo', 'Asia/Tokyo'],
    ['Seoul', 'Asia/Seoul'],
    ['Sydney', 'Australia/Sydney'],
    ['Mumbai', 'Asia/Kolkata'],
    ['Dubai', 'Asia/Dubai'],
    ['London', 'Europe/London'],
    ['Paris', 'Europe/Paris'],
    ['Berlin', 'Europe/Berlin'],
    ['New York', 'America/New_York'],
    ['Chicago', 'America/Chicago'],
    ['Los Angeles', 'America/Los_Angeles'],
  ];

  function fillCities(sel, selected, withNone) {
    let html = '';
    if (withNone) html += '<option value="">— Không chọn —</option>';
    CITIES.forEach(c => {
      html += '<option value="' + c[1] + '"' + (c[1] === selected ? ' selected' : '') + '>' + c[0] + '</option>';
    });
    sel.innerHTML = html;
  }
  fillCities($('lhg-city1'), 'Asia/Ho_Chi_Minh', false);
  fillCities($('lhg-city2'), 'Asia/Singapore', false);
  fillCities($('lhg-city3'), 'Asia/Tokyo', true);

  let hoursHtml = '';
  for (let h = 0; h <= 23; h++) hoursHtml += '<option value="' + h + '">' + String(h).padStart(2, '0') + ':00</option>';
  $('lhg-start').innerHTML = hoursHtml;
  $('lhg-end').innerHTML = hoursHtml;
  $('lhg-start').value = '9';
  $('lhg-end').value = '17';
  $('lhg-date').value = todayISO();

  function cityName(tz) {
    const c = CITIES.filter(x => x[1] === tz)[0];
    return c ? c[0] : tz;
  }
  // Độ lệch múi giờ (phút) của tz so với UTC tại thời điểm date.
  function tzOffsetMin(date, tz) {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const p = {};
    fmt.formatToParts(date).forEach(x => { p[x.type] = x.value; });
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
    return Math.round((asUTC - date.getTime()) / 60000);
  }
  function fmtHM(totalMin) {
    const m = ((totalMin % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function fmtUTC(totalMin) {
    return fmtHM(totalMin) + ' UTC';
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('lhg-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép giờ họp chung',
  });

  function renderTable(tzList, slots) {
    let html = '<h3 class="m2-schedule-title">Bảng 24 giờ theo giờ UTC</h3>'
      + '<p class="m2-schedule-hint">Bảng có ' + (tzList.length + 2) + ' cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Giờ UTC</th>' + tzList.map(tz => '<th>' + cityName(tz) + '</th>').join('') + '<th>Chung?</th></tr></thead><tbody>';
    for (let h = 0; h < 24; h++) {
      const s0 = slots[h * 2], s1 = slots[h * 2 + 1];
      const mark = (s0.allWork && s1.allWork) ? '✅ Cả giờ' : (s0.allWork || s1.allWork) ? '◐ Nửa giờ' : '—';
      html += '<tr><td>' + String(h).padStart(2, '0') + ':00</td>' +
        s0.locals.map(lm => '<td>' + fmtHM(lm) + '</td>').join('') +
        '<td>' + mark + '</td></tr>';
    }
    html += '</tbody></table>';
    $('lhg-table').innerHTML = html;
  }

  function render(tzList, windows, ranges, slots, startH, endH, dateVal) {
    // Giờ địa phương từng nơi trong khung chung đầu tiên.
    function rangeLocalStr(r) {
      const s0 = slots.filter(x => x.utcMin === r.from)[0];
      const s1 = slots.filter(x => x.utcMin === (r.to - 30 + 1440) % 1440)[0];
      return tzList.map((tz, ci) => {
        const fromL = s0 ? fmtHM(s0.locals[ci]) : '';
        const toL = s1 ? fmtHM(s1.locals[ci] + 30) : '';
        return cityName(tz) + ' ' + fromL + '–' + toL;
      }).join(' · ');
    }
    const windowStr = w => fmtUTC(w.from) + ' – ' + fmtUTC(w.to);
    const rangeStr = r => fmtUTC(r.from) + ' – ' + fmtUTC(r.to);
    const workLabel = 'Giờ làm việc ' + String(startH).padStart(2, '0') + ':00–' + String(endH).padStart(2, '0') + ':00 giờ địa phương mỗi nơi';

    if (ranges.length) {
      const first = ranges[0];
      const firstLocal = rangeLocalStr(first);
      const heroValue = ranges.length === 1 ? rangeStr(first) : ranges.map(rangeStr).join(' · ');
      const rows = windows.filter(Boolean).map(w => ({ label: 'Giờ làm việc ở ' + w.name, value: windowStr(w) }));
      if (ranges.length > 1) {
        ranges.slice(1).forEach((r, i) => {
          rows.push({ label: 'Giờ họp chung (khung ' + (i + 2) + ')', value: rangeStr(r) + ' · ' + rangeLocalStr(r) });
        });
      }
      const steps = windows.filter(Boolean).map(w => ({
        label: 'Giờ làm việc ở ' + w.name,
        sub: workLabel + ' = ' + windowStr(w),
        amount: windowStr(w),
      }));
      steps.push({
        label: 'Giao nhau của các cửa sổ làm việc',
        sub: firstLocal,
        amount: rangeStr(first),
      });
      lastCopyText = 'Ngày ' + dateVal + ' · Giờ họp chung: ' + heroValue + ' (' + firstLocal + ')'
        + ' · ' + windows.filter(Boolean).map(w => 'Giờ làm việc ở ' + w.name + ': ' + windowStr(w)).join(' · ');
      M2.renderResult($('lhg-out'), {
        label: 'Giờ họp chung',
        value: heroValue,
        pctLine: firstLocal,
        rows,
        steps,
        copyText: lastCopyText,
        copyMsg: 'Đã chép giờ họp chung',
        shareTitle: 'Lên lịch họp đa múi giờ',
        image: {
          title: 'LỊCH HỌP ĐA MÚI GIỜ',
          file: 'lich-hop-da-mui-gio.png',
          heroLabel: 'Giờ họp chung',
          heroValue,
          pctLine: firstLocal,
          rows: windows.filter(Boolean).map(w => ['Giờ làm việc ở ' + w.name, windowStr(w), false])
            .concat([['Giờ họp chung', rangeStr(first), true]]),
        },
      }, stepsState);
      sticky.update('Giờ chung', heroValue);
    } else {
      const rows = windows.filter(Boolean).map(w => ({ label: 'Giờ làm việc ở ' + w.name, value: windowStr(w) }));
      lastCopyText = 'Ngày ' + dateVal + ' · Không có khung giờ làm việc chung trong ngày này.'
        + ' · ' + windows.filter(Boolean).map(w => 'Giờ làm việc ở ' + w.name + ': ' + windowStr(w)).join(' · ');
      M2.renderResult($('lhg-out'), {
        label: 'Giờ họp chung',
        value: 'Không có khung chung',
        rows,
        note: 'Thử nới giờ làm việc (Ví dụ: 8:00–18:00), bớt một thành phố, hoặc họp 2 ca riêng.',
        copyText: lastCopyText,
        copyMsg: 'Đã chép giờ họp chung',
        shareTitle: 'Lên lịch họp đa múi giờ',
        image: {
          title: 'LỊCH HỌP ĐA MÚI GIỜ',
          file: 'lich-hop-da-mui-gio.png',
          heroLabel: 'Giờ họp chung',
          heroValue: 'Không có khung chung',
          rows: windows.filter(Boolean).map(w => ['Giờ làm việc ở ' + w.name, windowStr(w), false])
            .concat([['Giờ họp chung', 'Không có khung chung', true]]),
        },
      }, stepsState);
      sticky.update('Giờ chung', 'Không có khung chung');
    }
    renderTable(tzList, slots);
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const cityIds = ['lhg-city1', 'lhg-city2', 'lhg-city3'];
    const tzList = cityIds.map(id => $(id).value).filter(Boolean);
    const seen = {};
    for (let i = 0; i < tzList.length; i++) {
      if (seen[tzList[i]]) {
        if (showErrors) {
          markErr($(cityIds[i]), 'Mỗi thành phố chỉ chọn một lần — hãy chọn các thành phố khác nhau.');
          focusEl($(cityIds[i]));
        }
        M2.renderEmpty($('lhg-out'), 'Chọn các thành phố khác nhau để tìm giờ họp chung.');
        $('lhg-table').innerHTML = '';
        return false;
      }
      seen[tzList[i]] = true;
    }
    const startH = +$('lhg-start').value, endH = +$('lhg-end').value;
    if (endH <= startH) {
      if (showErrors) {
        markErr($('lhg-end'), 'Giờ kết thúc phải sau giờ bắt đầu.');
        focusEl($('lhg-end'));
      }
      M2.renderEmpty($('lhg-out'), 'Chọn giờ làm việc bắt đầu và kết thúc để tìm giờ họp chung.');
      $('lhg-table').innerHTML = '';
      return false;
    }
    const dateVal = $('lhg-date').value;
    if (!dateVal) {
      if (showErrors) {
        markErr($('lhg-date'), 'Hãy chọn ngày họp.');
        focusEl($('lhg-date'));
      }
      M2.renderEmpty($('lhg-out'), 'Chọn ngày họp để tìm giờ họp chung.');
      $('lhg-table').innerHTML = '';
      return false;
    }
    const parts = dateVal.split('-').map(Number);
    const dayStartUTC = Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0);
    const workStart = startH * 60, workEnd = endH * 60;

    // 48 khung nửa giờ trong ngày (giờ UTC).
    const slots = [];
    for (let s = 0; s < 48; s++) {
      const utcMin = s * 30;
      const locals = tzList.map(tz => {
        const off = tzOffsetMin(new Date(dayStartUTC + utcMin * 60000), tz);
        return utcMin + off;
      });
      const allWork = locals.every(lm => {
        const m = ((lm % 1440) + 1440) % 1440;
        return m >= workStart && m < workEnd;
      });
      slots.push({ utcMin, locals, allWork });
    }

    // Cửa sổ làm việc của từng thành phố (theo giờ UTC).
    const windows = tzList.map((tz, ci) => {
      const workSlots = slots.filter(s => {
        const m = ((s.locals[ci] % 1440) + 1440) % 1440;
        return m >= workStart && m < workEnd;
      });
      if (!workSlots.length) return null;
      return { name: cityName(tz), from: workSlots[0].utcMin, to: workSlots[workSlots.length - 1].utcMin + 30 };
    });

    // Gộp các khung trùng thành khoảng liên tục.
    const ranges = [];
    let cur = null;
    slots.forEach(s => {
      if (s.allWork) {
        if (!cur) cur = { from: s.utcMin, to: s.utcMin + 30 };
        else cur.to = s.utcMin + 30;
      } else if (cur) { ranges.push(cur); cur = null; }
    });
    if (cur) ranges.push(cur);

    render(tzList, windows, ranges, slots, startH, endH, dateVal);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['lhg-city1', 'lhg-city2', 'lhg-city3', 'lhg-date', 'lhg-start', 'lhg-end'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
