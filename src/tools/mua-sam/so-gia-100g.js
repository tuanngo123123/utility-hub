// So sánh giá theo 100g — nhiều sản phẩm, thêm/xóa dòng.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút
// Tính / Đặt lại / Điền ví dụ; bảng so sánh đầy đủ đặt dưới bố cục
// 2 cột (rộng hết khung 1120px) như bảng lịch trả nợ của lai-vay.
// Công thức giữ trong init() (không có trong M2_CALC); thẻ kết quả,
// bảng từng bước, 3 nút, thanh dính đáy dùng chung qua UH.m2.
export const meta = {
  id: 'so-gia-100g',
  name: 'So sánh giá theo 100g',
  category: 'Mua sắm',
  categorySlug: 'mua-sam',
  desc: 'So sánh giá nhiều sản phẩm theo giá/100g (hoặc /100ml) để biết món nào thật sự rẻ nhất, không bị lừa bởi gói to.',
  keywords: ['so sánh giá', 'giá 100g', 'giá rẻ nhất', 'mua sắm', 'đơn giá'],
  icon: '⚖️',
  seoTitle: 'So sánh giá theo 100g — Món nào thật sự rẻ nhất?',
  seoDesc: 'Nhập giá và khối lượng nhiều sản phẩm để so sánh giá/100g (hoặc /100ml) — biết ngay món nào rẻ nhất, không bị gói to đánh lừa.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <p class="muted">Gói to chưa chắc rẻ hơn — nhập giá và khối lượng từng món để so sánh theo giá/100g (hoặc /100ml).</p>
        <p class="muted">Sản phẩm (thêm/bớt dòng tùy ý):</p>
        <div id="sg-rows"></div>
        <button class="btn btn-ghost" id="sg-add" type="button">+ Thêm sản phẩm</button>
      </div>
    </div>
    <div class="m2-result-card" id="sg-result-card">
      <div id="sg-out"></div>
    </div>
  </div>
  <div id="sg-table"></div>
  <p class="note">Sản phẩm cân theo gam/kg so theo giá/100g; sản phẩm đong theo ml/lít so theo giá/100ml — hai nhóm so riêng với nhau.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtVND = U.fmtVND || (n => Math.round(n).toLocaleString('vi-VN') + '₫');
  const fmtNum = U.fmtNum || ((n, d) => n.toLocaleString('vi-VN', { maximumFractionDigits: (d == null ? 2 : d) }));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; });
  const $ = id => root.querySelector('#' + id);
  if (!M2) {
    $('sg-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Số thập phân: tối đa 2 chữ số, không ép số 0 ở cuối — UH.fmtNum(x, 2)
  // ép đủ 2 chữ số ("500,00", "2,00") trong khi code gốc hiện "500", "2".
  const fmtDec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const rowsEl = $('sg-rows');
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('sg-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả so sánh giá',
  });

  function unitOptions(selected) {
    return ['g', 'kg', 'ml', 'lít'].map(function (u) { return '<option value="' + u + '"' + (u === selected ? ' selected' : '') + '>' + u + '</option>'; }).join('');
  }
  function addRow(name, price, amount, unit) {
    const div = document.createElement('div');
    div.className = 'grid-3';
    div.setAttribute('data-sg-row', '');
    div.innerHTML = '<div class="field"><input type="text" data-sg-ten placeholder="Tên sản phẩm" value="' + esc(name || '') + '"></div>'
      + '<div class="field"><input type="number" data-sg-gia min="0" step="100" placeholder="Giá (₫)" value="' + (price == null ? '' : price) + '"></div>'
      + '<div class="field"><input type="number" data-sg-luong min="0" step="0.1" placeholder="Khối lượng" value="' + (amount == null ? '' : amount) + '"></div>'
      + '<div class="field"><select data-sg-donvi>' + unitOptions(unit || 'g') + '</select></div>'
      + '<button class="btn btn-ghost" data-sg-xoa type="button">Xóa</button>';
    div.querySelector('[data-sg-xoa]').addEventListener('click', function () { div.remove(); tryRender(false); });
    rowsEl.appendChild(div);
  }
  addRow('Gạo A', 50000, 500, 'g');
  addRow('Gạo B', 90000, 1, 'kg');
  $('sg-add').addEventListener('click', function () { addRow('', '', '', 'g'); });

  // Đọc các dòng sản phẩm; dòng thiếu tên/giá/khối lượng hợp lệ thì bỏ
  // qua như code gốc (không đánh lỗi từng ô).
  function readItems() {
    const items = [];
    const rowEls = rowsEl.querySelectorAll('[data-sg-row]');
    for (let i = 0; i < rowEls.length; i++) {
      const name = rowEls[i].querySelector('[data-sg-ten]').value.trim();
      const price = parseNum(rowEls[i].querySelector('[data-sg-gia]').value);
      const amount = parseNum(rowEls[i].querySelector('[data-sg-luong]').value);
      const unit = rowEls[i].querySelector('[data-sg-donvi]').value;
      if (!name || isNaN(price) || price < 0 || isNaN(amount) || amount <= 0) continue;
      const base = (unit === 'g' || unit === 'kg') ? 'g' : 'ml';
      const inBase = unit === 'kg' ? amount * 1000 : unit === 'lít' ? amount * 1000 : amount;
      items.push({ name, price, amount, unit, base, inBase, per100: price / inBase * 100 });
    }
    return items;
  }

  function render(items) {
    const cheapest = { g: null, ml: null };
    items.forEach(function (it) {
      if (!cheapest[it.base] || it.per100 < cheapest[it.base].per100) cheapest[it.base] = it;
    });
    // Hero: món rẻ nhất theo giá/100 trong tất cả sản phẩm hợp lệ;
    // chip "Rẻ nhất" trong bảng vẫn đánh theo từng nhóm g/ml riêng.
    let hero = cheapest.g || cheapest.ml;
    if (cheapest.g && cheapest.ml && cheapest.ml.per100 < cheapest.g.per100) hero = cheapest.ml;
    const groupNames = { g: 'nhóm g', ml: 'nhóm ml' };
    const pctLine = Object.keys(cheapest).filter(k => cheapest[k])
      .map(k => 'Rẻ nhất ' + groupNames[k] + ': ' + cheapest[k].name).join(' · ');
    const rows = Object.keys(cheapest).filter(k => cheapest[k]).map(function (k) {
      const it = cheapest[k];
      return { label: 'Rẻ nhất ' + groupNames[k], value: it.name + ' — ' + fmtVND(it.per100) + ' / 100' + it.base };
    });
    rows.push({ label: 'Số sản phẩm so sánh', value: items.length + ' món' });
    const steps = Object.keys(cheapest).filter(k => cheapest[k]).map(function (k) {
      const it = cheapest[k];
      return {
        label: it.name + ' — giá/100' + it.base,
        sub: fmtVND(it.price) + ' ÷ ' + fmtNum(it.inBase) + ' ' + it.base + ' × 100',
        amount: fmtVND(it.per100) + ' / 100' + it.base,
      };
    });
    lastCopyText = 'So sánh giá/100g: ' + items.map(it => it.name + ' ' + fmtVND(it.per100) + '/100' + it.base).join(' · ')
      + ' · Rẻ nhất: ' + hero.name + ' (' + fmtVND(hero.per100) + '/100' + hero.base + ')';
    M2.renderResult($('sg-out'), {
      label: 'Rẻ nhất: ' + hero.name,
      value: fmtVND(hero.per100) + ' / 100' + hero.base,
      pctLine,
      rows,
      steps,
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả so sánh giá',
      shareTitle: 'So sánh giá theo 100g',
      image: {
        title: 'SO SÁNH GIÁ THEO 100G',
        file: 'so-gia-100g.png',
        heroLabel: 'Rẻ nhất: ' + hero.name,
        heroValue: fmtVND(hero.per100) + ' / 100' + hero.base,
        pctLine,
        rows: Object.keys(cheapest).filter(k => cheapest[k]).map(function (k) {
          const it = cheapest[k];
          return [it.name + ' (rẻ nhất ' + groupNames[k] + ')', fmtVND(it.per100) + '/100' + it.base, true];
        }),
      },
    }, stepsState);
    sticky.update('Rẻ nhất: ' + hero.name, fmtVND(hero.per100) + ' / 100' + hero.base);
    // Bảng so sánh đầy đủ dưới layout, chip "Rẻ nhất" theo từng nhóm.
    let tableRows = '';
    items.forEach(function (it) {
      const isBest = cheapest[it.base] === it;
      tableRows += '<tr><td>' + esc(it.name) + (isBest ? ' <span class="chip">Rẻ nhất</span>' : '') + '</td><td>' + fmtVND(it.price) + ' / ' + fmtDec(it.amount) + ' ' + it.unit + '</td><td><strong>' + fmtVND(it.per100) + ' / 100' + it.base + '</strong></td></tr>';
    });
    $('sg-table').innerHTML = '<h3 class="m2-schedule-title">Bảng so sánh giá</h3>'
      + '<table class="tbl"><thead><tr><th>Sản phẩm</th><th>Giá / khối lượng</th><th>Giá mỗi 100g (100ml)</th></tr></thead><tbody>' + tableRows + '</tbody></table>'
      + '<p class="muted">Món rẻ nhất được đánh dấu theo từng nhóm (nhóm cân gam/kg và nhóm đong ml/lít so riêng).</p>';
  }

  function tryRender(showErrors) {
    // showErrors không dùng ở công cụ này: dòng chưa hợp lệ chỉ bị bỏ
    // qua như code gốc, chưa đủ 2 món thì hiện câu hướng dẫn (không
    // đánh lỗi đỏ từng ô).
    void showErrors;
    sticky.hide();
    const items = readItems();
    if (items.length < 2) {
      M2.renderEmpty($('sg-out'), 'Vui lòng nhập ít nhất 2 sản phẩm có tên, giá và khối lượng hợp lệ.');
      $('sg-table').innerHTML = '';
      return false;
    }
    render(items);
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  rowsEl.addEventListener('input', liveCalc);
  rowsEl.addEventListener('change', liveCalc);

  tryRender(true);
}
