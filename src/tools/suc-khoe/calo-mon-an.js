// Calo món ăn Việt — tra calo từng món, cộng dồn cả bữa ăn.
// Bố cục MẪU 2: 2 thẻ cạnh nhau; nút "Thêm vào bữa" giữ lại trong thẻ nhập
// (đây là hành động thêm món, không phải nút Tính); "Điền ví dụ (bữa trưa)"
// và "Xóa bữa ăn" chuyển thành link chữ dưới thẻ nhập; bảng các món trong
// bữa đặt dưới bố cục 2 cột (rộng hết khung 1120px). Công thức giữ trong
// init() (không có trong M2_CALC); thẻ kết quả, 3 nút, thanh dính đáy dùng
// chung qua UH.m2.
export const meta = {
  id: 'calo-mon-an',
  name: 'Calo món ăn Việt: tra cứu & cộng bữa ăn',
  category: 'Sức khỏe',
  categorySlug: 'suc-khoe',
  desc: 'Tra calo của hơn 50 món ăn, đồ uống quen thuộc của người Việt — phở, bún, cơm tấm, bánh mì, trà sữa — rồi cộng dồn thành tổng calo cả bữa.',
  keywords: 'calo món ăn, phở bao nhiêu calo, bún bò bao nhiêu calo, bánh mì bao nhiêu calo, trà sữa bao nhiêu calo, tính calo bữa ăn',
  icon: '🍜',
  seoTitle: 'Calo món ăn Việt — Phở, bún bò, cơm tấm, trà sữa bao nhiêu calo',
  seoDesc: 'Tra cứu calo hơn 50 món ăn Việt quen thuộc và cộng dồn tổng calo cả bữa ăn để kiểm soát khẩu phần mỗi ngày.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field m2-field">
          <label for="cma-dish">Món ăn / đồ uống</label>
          <select id="cma-dish" class="m2-select"></select>
        </div>
        <div class="field m2-field">
          <label for="cma-portion">Số khẩu phần</label>
          <input id="cma-portion" class="m2-num" type="text" inputmode="decimal" value="1" placeholder="Ví dụ: 1">
        </div>
      </div>
      <div class="m2-input-bottom">
        <button type="button" class="btn btn-primary" id="cma-add">Thêm vào bữa</button>
        <div>
          <button type="button" class="m2-example-link" id="cma-example">Điền ví dụ (bữa trưa)</button>
          <span class="muted"> · </span>
          <button type="button" class="m2-example-link" id="cma-clear">Xóa bữa ăn</button>
        </div>
      </div>
    </div>
    <div class="m2-result-card" id="cma-result-card">
      <div id="cma-out"></div>
    </div>
  </div>
  <div id="cma-extra"></div>
  <p class="note">Số liệu là calo ước tính theo khẩu phần chuẩn (1 tô, 1 đĩa, 1 ổ…), tham khảo Bảng thành phần dinh dưỡng thực phẩm Việt Nam và các bảng calo phổ biến. Calo thực tế dao động tùy quán, tùy lượng dầu mỡ và gia vị — dùng để ước lượng khẩu phần, không thay thế tư vấn dinh dưỡng. Nhu cầu tham khảo: người trưởng thành khoảng 1.800–2.200 kcal/ngày tùy giới tính và mức vận động.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => n.toLocaleString('vi-VN'));
  const parseNum = U.parseNum || (v => { const n = parseFloat(String(v).replace(/[\s.]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; });
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('cma-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (!M2) {
    $('cma-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  // Tên món, khẩu phần chuẩn, kcal ước tính. Nhóm: Món nước / Cơm & xôi /
  // Bánh & ăn vặt / Đồ uống & tráng miệng / Trái cây & khác.
  const DISHES = [
    ['Món nước', [
      ['Phở bò', '1 tô', 430], ['Phở gà', '1 tô', 350], ['Bún bò Huế', '1 tô', 450],
      ['Bún chả', '1 phần', 450], ['Bún thịt nướng', '1 tô', 480], ['Bún riêu', '1 tô', 400],
      ['Bún mắm', '1 tô', 480], ['Hủ tiếu', '1 tô', 350], ['Bánh canh', '1 tô', 350],
      ['Miến gà', '1 tô', 300], ['Cháo gà', '1 tô', 250], ['Cháo lòng', '1 tô', 300],
      ['Mì gói', '1 gói', 350], ['Mì xào giòn', '1 đĩa', 550]
    ]],
    ['Cơm, xôi & món mặn', [
      ['Cơm trắng', '1 chén (100g)', 130], ['Cơm tấm sườn bì chả', '1 đĩa', 550],
      ['Cơm gà', '1 đĩa', 550], ['Cơm rang thập cẩm', '1 đĩa', 600],
      ['Xôi gấc', '1 gói', 350], ['Xôi xéo', '1 gói', 400], ['Bò né', '1 phần', 450],
      ['Thịt kho trứng', '1 phần', 350], ['Cá kho tộ', '1 phần', 250],
      ['Canh chua cá', '1 tô', 150], ['Rau luộc', '1 đĩa', 50],
      ['Trứng ốp la', '1 quả', 90], ['Trứng luộc', '1 quả', 70], ['Hột vịt lộn', '1 quả', 180]
    ]],
    ['Bánh & ăn vặt', [
      ['Bánh mì thịt', '1 ổ', 400], ['Bánh mì trứng', '1 ổ', 340], ['Bánh mì pate', '1 ổ', 380],
      ['Bánh cuốn', '1 đĩa', 300], ['Bánh xèo', '1 cái lớn', 350], ['Bánh bèo', '1 đĩa', 250],
      ['Bánh bột lọc', '1 đĩa', 300], ['Gỏi cuốn', '1 cuốn', 60], ['Chả giò (nem rán)', '1 cái', 120],
      ['Bánh chưng', '1 khoanh (~100g)', 180], ['Bánh tét', '1 khoanh (~100g)', 200],
      ['Bánh bao', '1 cái', 350], ['Gà rán', '1 miếng', 300], ['Khoai tây chiên', '1 phần vừa', 350],
      ['Hamburger', '1 cái', 500], ['Pizza', '1 lát', 280]
    ]],
    ['Đồ uống, tráng miệng & khác', [
      ['Cà phê sữa đá', '1 ly', 110], ['Trà sữa trân châu', '1 ly', 350],
      ['Sữa đậu nành', '1 ly 200ml', 80], ['Nước cam', '1 ly', 90], ['Sinh tố bơ', '1 ly', 250],
      ['Bia', '1 lon 330ml', 150], ['Chè ba màu', '1 ly', 250], ['Bánh flan', '1 hộp', 150],
      ['Kem', '1 cây', 150], ['Chuối', '1 quả', 90], ['Táo', '1 quả', 80],
      ['Xoài', '1 quả vừa', 150], ['Dưa hấu', '1 miếng (~200g)', 60], ['Đậu phộng rang', '100g', 570]
    ]]
  ];

  let meal = [];
  const FLAT = {};
  DISHES.forEach(g => g[1].forEach(d => { FLAT[d[0]] = d; }));
  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('cma-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép tổng calo bữa ăn',
  });

  // Đổ danh sách món vào select, nhóm theo optgroup.
  $('cma-dish').innerHTML = DISHES.map(g => '<optgroup label="' + escAttr(g[0]) + '">'
    + g[1].map(d => '<option value="' + escAttr(d[0]) + '">' + escHtml(d[0]) + ' — ' + escHtml(d[1]) + ' (' + d[2] + ' kcal)</option>').join('')
    + '</optgroup>').join('');

  function render() {
    if (!meal.length) {
      sticky.hide();
      M2.renderEmpty($('cma-out'), 'Bữa ăn đang trống — chọn món ở trên và bấm "Thêm vào bữa".');
      $('cma-extra').innerHTML = '';
      return;
    }
    const total = meal.reduce((s, m) => s + m.kcal, 0);
    const pct2000 = Math.round(total / 2000 * 100);
    lastCopyText = 'Bữa ăn: ' + meal.map(m => m.name + ' × ' + m.portion + ' (' + m.kcal + ' kcal)').join('; ') + ' — Tổng: ' + total + ' kcal (khoảng ' + pct2000 + '% nhu cầu 2.000 kcal/ngày).';
    M2.renderResult($('cma-out'), {
      label: 'Tổng calo bữa ăn',
      value: fmtNum(total) + ' kcal',
      pctLine: 'Khoảng ' + pct2000 + '% nhu cầu tham khảo 2.000 kcal/ngày · ' + meal.length + ' món',
      rows: [
        { label: 'Nhu cầu tham khảo mỗi ngày', value: '2.000 kcal' },
        { label: 'Số món trong bữa', value: String(meal.length) + ' món' },
      ],
      steps: null,
      copyText: lastCopyText,
      copyMsg: 'Đã chép tổng calo bữa ăn',
      shareTitle: 'Calo món ăn Việt — tra cứu & cộng bữa ăn',
      image: {
        title: 'CALO BỮA ĂN',
        file: 'calo-mon-an.png',
        heroLabel: 'Tổng calo bữa ăn',
        heroValue: fmtNum(total) + ' kcal',
        pctLine: 'Khoảng ' + pct2000 + '% nhu cầu tham khảo 2.000 kcal/ngày · ' + meal.length + ' món',
        rows: [
          ['Tổng calo bữa ăn', fmtNum(total) + ' kcal', true],
          ['Nhu cầu tham khảo mỗi ngày', '2.000 kcal', false],
          ['Số món trong bữa', String(meal.length) + ' món', false],
        ],
      },
    }, stepsState);
    sticky.update('Tổng calo', fmtNum(total) + ' kcal');
    // Bảng các món trong bữa: đặt dưới bố cục 2 cột như bảng lịch trả nợ
    // của lai-vay, kèm nút Xóa từng món.
    const rows = meal.map((m, i) => '<tr><td>' + escHtml(m.name) + '</td><td>' + escHtml(m.portion) + '</td><td>' + fmtNum(m.kcal) + ' kcal</td>'
      + '<td><button type="button" class="btn btn-ghost" data-cma-del="' + i + '">Xóa</button></td></tr>').join('');
    $('cma-extra').innerHTML = '<h3 class="m2-schedule-title">Các món trong bữa</h3>'
      + '<p class="m2-schedule-hint">Bảng có 4 cột — vuốt ngang để xem đủ.</p>'
      + '<table class="tbl"><thead><tr><th>Món</th><th>Khẩu phần</th><th>Calo</th><th></th></tr></thead><tbody>'
      + rows + '</tbody></table>';
    $('cma-extra').querySelectorAll('[data-cma-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        meal.splice(parseInt(btn.getAttribute('data-cma-del'), 10), 1);
        render();
      });
    });
  }

  function addDish() {
    clearErrs(root);
    const name = $('cma-dish').value;
    const d = FLAT[name];
    const portion = parseNum($('cma-portion').value);
    if (isNaN(portion) || portion <= 0 || portion > 20) {
      markErr($('cma-portion'), 'Ô Số khẩu phần chưa đúng — nhập số từ 0,5 đến 20, ví dụ 1.');
      focusEl($('cma-portion'));
      return;
    }
    meal.push({ name: name + ' (' + d[1] + ')', portion: String(portion).replace('.', ','), kcal: Math.round(d[2] * portion) });
    render();
  }

  $('cma-add').addEventListener('click', addDish);
  $('cma-portion').addEventListener('keydown', e => { if (e.key === 'Enter') addDish(); });
  $('cma-clear').addEventListener('click', () => { meal = []; render(); });
  // Ví dụ: bữa trưa cơm tấm + canh chua + trà sữa = 550 + 150 + 350 = 1.050 kcal.
  $('cma-example').addEventListener('click', () => {
    meal = [
      { name: 'Cơm tấm sườn bì chả (1 đĩa)', portion: '1', kcal: 550 },
      { name: 'Canh chua cá (1 tô)', portion: '1', kcal: 150 },
      { name: 'Trà sữa trân châu (1 ly)', portion: '1', kcal: 350 }
    ];
    render();
  });
  render();
}
