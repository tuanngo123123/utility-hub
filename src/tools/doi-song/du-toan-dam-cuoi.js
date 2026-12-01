// Dự toán chi phí đám cưới — tiệc, chụp ảnh, váy cưới, trang trí + tiền mừng ước tính.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại; nút "Điền ví dụ" cũ thành link chữ "Điền vào công cụ ↑".
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả, bảng
// từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'du-toan-dam-cuoi',
  name: 'Dự toán chi phí đám cưới',
  category: 'Đời sống',
  categorySlug: 'doi-song',
  desc: 'Nhập số khách, giá bàn tiệc và các khoản chụp ảnh, váy cưới, trang trí để ước tính tổng chi phí đám cưới, chi phí mỗi khách và tiền mừng thu về.',
  keywords: 'dự toán đám cưới, chi phí đám cưới, cưới hết bao nhiêu tiền, giá bàn tiệc cưới, tiền mừng cưới',
  icon: '💒',
  seoTitle: 'Dự toán chi phí đám cưới — Tiệc, chụp ảnh, váy cưới hết bao nhiêu',
  seoDesc: 'Ước tính tổng chi phí đám cưới từ số khách, giá bàn tiệc, chụp ảnh, váy cưới, trang trí; so với tiền mừng ước tính để biết cần chuẩn bị bao nhiêu.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <p class="muted">Nhập các khoản chi chính của đám cưới để biết tổng ngân sách cần chuẩn bị — và tiền mừng ước tính bù được bao nhiêu.</p>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dtdc-guests">Số khách mời</label>
            <input id="dtdc-guests" class="m2-num" type="text" inputmode="numeric" value="300" placeholder="Ví dụ: 300">
          </div>
          <div class="field m2-field">
            <label for="dtdc-tables">Số bàn tiệc</label>
            <input id="dtdc-tables" class="m2-num" type="text" inputmode="numeric" value="30" placeholder="Ví dụ: 30">
            <p class="hint">Thường 10 khách/bàn. Để trống sẽ tự tính từ số khách.</p>
          </div>
        </div>
      </div>
      <div class="m2-input-bottom">
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dtdc-table-price">Giá mỗi bàn tiệc</label>
            <span class="input-unit"><input id="dtdc-table-price" class="m2-salary" type="text" inputmode="decimal" value="5.000.000" placeholder="Ví dụ: 5.000.000"><span class="unit">₫</span></span>
          </div>
          <div class="field m2-field">
            <label for="dtdc-photo">Chụp ảnh + quay phim</label>
            <span class="input-unit"><input id="dtdc-photo" class="m2-salary" type="text" inputmode="decimal" value="15.000.000" placeholder="Ví dụ: 15.000.000"><span class="unit">₫</span></span>
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dtdc-dress">Váy cưới + trang điểm</label>
            <span class="input-unit"><input id="dtdc-dress" class="m2-salary" type="text" inputmode="decimal" value="10.000.000" placeholder="Ví dụ: 10.000.000"><span class="unit">₫</span></span>
          </div>
          <div class="field m2-field">
            <label for="dtdc-decor">Hoa + trang trí + âm thanh</label>
            <span class="input-unit"><input id="dtdc-decor" class="m2-salary" type="text" inputmode="decimal" value="20.000.000" placeholder="Ví dụ: 20.000.000"><span class="unit">₫</span></span>
          </div>
        </div>
        <div class="m2-row2">
          <div class="field m2-field">
            <label for="dtdc-invite">Thiệp mời + khác</label>
            <span class="input-unit"><input id="dtdc-invite" class="m2-salary" type="text" inputmode="decimal" value="5.000.000" placeholder="Ví dụ: 5.000.000"><span class="unit">₫</span></span>
          </div>
          <div class="field m2-field">
            <label for="dtdc-gift">Tiền mừng trung bình mỗi khách (ước tính)</label>
            <span class="input-unit"><input id="dtdc-gift" class="m2-salary" type="text" inputmode="decimal" value="500.000" placeholder="Ví dụ: 500.000"><span class="unit">₫</span></span>
            <p class="hint">Để 0 nếu không muốn tính tiền mừng.</p>
          </div>
        </div>
        <p class="muted">Ví dụ: 300 khách, 30 bàn × 5.000.000, chụp 15.000.000, váy 10.000.000, trang trí 20.000.000, thiệp 5.000.000, mừng 500.000. <button type="button" class="m2-example-link" id="dtdc-example">Điền vào công cụ ↑</button></p>
      </div>
    </div>
    <div class="m2-result-card" id="dtdc-result-card">
      <div id="dtdc-out"></div>
    </div>
  </div>
  <p class="note">Giá bàn tiệc tham khảo: nhà hàng tỉnh 3–5 triệu/bàn, TP.HCM/Hà Nội 5–10 triệu/bàn. Tiền mừng chỉ là ước tính — thực tế tùy khách mời. Dự toán chưa gồm lễ ăn hỏi, nhẫn cưới, trăng mật.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || (n => n.toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('dtdc-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('dtdc-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dtdc-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép dự toán đám cưới',
  });

  function moneyField(id, label, showErrors) {
    const v = parseNum($(id).value);
    if (isNaN(v) || v < 0) {
      if (showErrors) {
        markErr($(id), 'Ô ' + label + ' chưa đúng — nhập số tiền từ 0 trở lên, ví dụ 5.000.000.');
        focusEl($(id));
      }
      return null;
    }
    return v;
  }

  function render(guests, tables, tablePrice, photo, dress, decor, invite, giftEach, banquet, total, perGuest, giftTotal, gap) {
    const gapLabel = gap > 0 ? 'Cần chuẩn bị thêm' : gap < 0 ? 'Tiền mừng dư ra' : 'Vừa đủ';
    const pctLine = fmtNum(guests) + ' khách · ' + fmtNum(tables) + ' bàn · ' + fmtVND(perGuest) + '/khách';
    const rows = [
      { label: 'Tiệc cưới (' + fmtNum(tables) + ' bàn × ' + fmtVND(tablePrice) + ')', value: fmtVND(banquet) },
      { label: 'Chụp ảnh + quay phim', value: fmtVND(photo) },
      { label: 'Váy cưới + trang điểm', value: fmtVND(dress) },
      { label: 'Hoa + trang trí + âm thanh', value: fmtVND(decor) },
      { label: 'Thiệp mời + khác', value: fmtVND(invite) },
    ];
    const steps = [
      { label: 'Tiệc cưới', sub: fmtNum(tables) + ' bàn × ' + fmtVND(tablePrice), amount: fmtVND(banquet) },
      { label: 'Tổng chi phí', sub: 'Tiệc + chụp ảnh + váy cưới + trang trí + thiệp', amount: fmtVND(total) },
      { label: 'Chi phí mỗi khách', sub: fmtVND(total) + ' ÷ ' + fmtNum(guests) + ' khách', amount: fmtVND(perGuest) },
    ];
    const imageRows = [
      ['Tiệc cưới', fmtVND(banquet), false],
      ['Chụp ảnh + quay phim', fmtVND(photo), false],
      ['Váy cưới + trang điểm', fmtVND(dress), false],
      ['Hoa + trang trí + âm thanh', fmtVND(decor), false],
      ['Thiệp mời + khác', fmtVND(invite), false],
      ['Tổng chi phí', fmtVND(total), true],
    ];
    if (giftEach > 0) {
      rows.push({ label: 'Tiền mừng ước tính (' + fmtNum(guests) + ' khách × ' + fmtVND(giftEach) + ')', value: fmtVND(giftTotal) });
      rows.push({ label: gapLabel, value: fmtVND(Math.abs(gap)), strong: true });
      steps.push({ label: 'Tiền mừng ước tính', sub: fmtNum(guests) + ' khách × ' + fmtVND(giftEach), amount: fmtVND(giftTotal) });
      steps.push({ label: gapLabel, sub: fmtVND(total) + ' − ' + fmtVND(giftTotal), amount: fmtVND(Math.abs(gap)) });
      imageRows.push(['Tiền mừng ước tính', fmtVND(giftTotal), false]);
      imageRows.push([gapLabel, fmtVND(Math.abs(gap)), true]);
    }
    lastCopyText = 'Dự toán đám cưới: ' + fmtNum(guests) + ' khách · ' + fmtNum(tables) + ' bàn × ' + fmtVND(tablePrice)
      + ' · Tiệc: ' + fmtVND(banquet) + ' · Chụp ảnh: ' + fmtVND(photo) + ' · Váy + trang điểm: ' + fmtVND(dress)
      + ' · Trang trí: ' + fmtVND(decor) + ' · Thiệp + khác: ' + fmtVND(invite)
      + ' · TỔNG: ' + fmtVND(total) + ' (' + fmtVND(perGuest) + '/khách)'
      + (giftEach > 0 ? ' · Tiền mừng ước tính: ' + fmtVND(giftTotal) : '');
    M2.renderResult($('dtdc-out'), {
      label: 'Tổng chi phí dự toán',
      value: fmtVND(total),
      pctLine,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép dự toán đám cưới',
      shareTitle: 'Dự toán chi phí đám cưới',
      image: {
        title: 'DỰ TOÁN CHI PHÍ ĐÁM CƯỚI',
        file: 'du-toan-dam-cuoi.png',
        heroLabel: 'Tổng chi phí dự toán',
        heroValue: fmtVND(total),
        pctLine,
        rows: imageRows,
      },
    }, stepsState);
    sticky.update('Tổng chi phí', fmtVND(total));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const guests = Math.round(parseNum($('dtdc-guests').value));
    if (!($('dtdc-guests').value.trim()) || isNaN(guests) || guests < 10) {
      if (showErrors) {
        markErr($('dtdc-guests'), 'Ô Số khách mời chưa đúng — nhập số khách từ 10 trở lên, ví dụ 300.');
        focusEl($('dtdc-guests'));
      }
      M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.');
      return false;
    }
    let tables;
    const tablesRaw = $('dtdc-tables').value.trim();
    if (!tablesRaw) {
      tables = Math.ceil(guests / 10);
    } else {
      tables = Math.round(parseNum(tablesRaw));
      if (isNaN(tables) || tables < 1) {
        if (showErrors) {
          markErr($('dtdc-tables'), 'Ô Số bàn tiệc chưa đúng — nhập số bàn từ 1 trở lên, hoặc để trống để tự tính (10 khách/bàn).');
          focusEl($('dtdc-tables'));
        }
        M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.');
        return false;
      }
    }
    const tablePrice = moneyField('dtdc-table-price', 'Giá mỗi bàn tiệc', showErrors);
    if (tablePrice === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }
    const photo = moneyField('dtdc-photo', 'Chụp ảnh + quay phim', showErrors);
    if (photo === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }
    const dress = moneyField('dtdc-dress', 'Váy cưới + trang điểm', showErrors);
    if (dress === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }
    const decor = moneyField('dtdc-decor', 'Hoa + trang trí + âm thanh', showErrors);
    if (decor === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }
    const invite = moneyField('dtdc-invite', 'Thiệp mời + khác', showErrors);
    if (invite === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }
    const giftEach = moneyField('dtdc-gift', 'Tiền mừng trung bình mỗi khách', showErrors);
    if (giftEach === null) { M2.renderEmpty($('dtdc-out'), 'Nhập số khách mời để xem dự toán đám cưới.'); return false; }

    const banquet = tables * tablePrice;
    const total = banquet + photo + dress + decor + invite;
    const perGuest = total / guests;
    const giftTotal = guests * giftEach;
    const gap = total - giftTotal;
    render(guests, tables, tablePrice, photo, dress, decor, invite, giftEach, banquet, total, perGuest, giftTotal, gap);
    return true;
  }

  ['dtdc-table-price', 'dtdc-photo', 'dtdc-dress', 'dtdc-decor', 'dtdc-invite', 'dtdc-gift'].forEach(function (id) {
    M2.bindMoneyFormat($(id));
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['dtdc-guests', 'dtdc-tables', 'dtdc-table-price', 'dtdc-photo', 'dtdc-dress', 'dtdc-decor', 'dtdc-invite', 'dtdc-gift'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  // Ví dụ: 300 khách, 30 bàn × 5 triệu, chụp 15tr, váy 10tr, trang trí 20tr, thiệp 5tr, mừng 500k/khách.
  $('dtdc-example').addEventListener('click', function () {
    const values = { 'dtdc-guests': '300', 'dtdc-tables': '30', 'dtdc-table-price': '5.000.000', 'dtdc-photo': '15.000.000', 'dtdc-dress': '10.000.000', 'dtdc-decor': '20.000.000', 'dtdc-invite': '5.000.000', 'dtdc-gift': '500.000' };
    Object.keys(values).forEach(function (id) {
      const el = $(id);
      if (!el) return;
      el.value = values[id];
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    tryRender(false);
  });

  tryRender(true);
}
