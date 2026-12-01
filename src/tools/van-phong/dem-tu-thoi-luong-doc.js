// Đếm từ & thời lượng đọc — Utility Hub (Văn phòng)
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; bảng 10 từ lặp nhiều nhất đặt dưới bố cục 2 cột
// (rộng hết khung 1120px). Công thức giữ nguyên trong init(), không thêm
// vào money-formulas.js. Thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'dem-tu-thoi-luong-doc',
  name: 'Đếm từ & thời lượng đọc',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Đếm từ, ký tự, câu, đoạn; ước tính thời lượng đọc và nói; liệt kê 10 từ lặp nhiều nhất.',
  keywords: 'đếm từ, thời lượng đọc, word count, thời lượng nói, từ lặp',
  icon: '📖',
  seoTitle: 'Đếm từ & thời lượng đọc — ước tính thời gian đọc/nói',
  seoDesc: 'Dán văn bản để đếm từ, ký tự, câu, đoạn; ước tính thời gian đọc (200 từ/phút) và nói (150 từ/phút); xem 10 từ lặp nhiều nhất.'
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="field m2-field">
        <label for="dtd-input">Văn bản cần đếm</label>
        <textarea id="dtd-input" rows="8" placeholder="Dán văn bản, kịch bản video hoặc bài viết vào đây..."></textarea>
        <p class="hint">Dán văn bản — đếm ngay, kèm thời lượng đọc và nói ước tính.</p>
      </div>
      <p class="muted">Ví dụ: "Xin chào các bạn. Hôm nay chúng ta học cách đếm từ trong văn bản tiếng Việt." <button type="button" class="m2-example-link" id="dtd-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="dtd-result-card">
      <div id="dtd-out"></div>
    </div>
  </div>
  <div id="dtd-top"></div>
  <p class="note">Thời lượng đọc ước tính theo tốc độ 200 từ/phút; thời lượng nói theo 150 từ/phút (tiện ước lượng độ dài kịch bản video). Bảng từ lặp đã bỏ qua các từ dừng tiếng Việt phổ biến (và, là, của, cho, với...).</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const fmtNum = U.fmtNum || (n => Number(n).toLocaleString('vi-VN'));
  const $ = id => root.querySelector('#' + id);
  const clearErrs = U.clearFieldErrors || function () {};
  if (!M2) {
    $('dtd-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('dtd-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả đếm từ',
  });

  const STOPWORDS = new Set(['và', 'là', 'của', 'cho', 'với', 'trong', 'đã', 'được', 'các', 'những', 'có', 'không', 'một', 'này', 'đó', 'khi', 'như', 'để', 'từ', 'ở', 'về', 'thì', 'mà', 'là', 'sẽ', 'cũng', 'đến', 'ra', 'nên', 'nếu', 'vì', 'do', 'tại', 'theo', 'sau', 'trước', 'giữa', 'trên', 'dưới', 'hơn', 'rất', 'chỉ', 'hay', 'hoặc', 'nhưng', 'tôi', 'bạn', 'anh', 'chị', 'em', 'ông', 'bà', 'nó', 'họ', 'mình', 'ai', 'gì', 'nào', 'đây', 'kia', 'ấy', 'còn', 'lại', 'đi', 'vào', 'lên', 'xuống', 'qua', 'là', 'bị', 'phải', 'cần', 'muốn', 'hãy', 'đang', 'vừa', 'mới', 'luôn', 'thường', 'mỗi', 'mọi', 'tất', 'cả']);

  function fmtDur(mins) {
    if (mins < 1) return 'dưới 1 phút (khoảng ' + Math.max(1, Math.round(mins * 60)) + ' giây)';
    const m = Math.floor(mins), s = Math.round((mins - m) * 60);
    return s ? m + ' phút ' + s + ' giây' : m + ' phút';
  }

  function render(o) {
    const heroValue = fmtNum(o.words.length) + ' từ';
    const pctLine = fmtNum(o.t.length) + ' ký tự · ' + fmtNum(o.sentences) + ' câu · ' + fmtNum(o.paragraphs) + ' đoạn';
    lastCopyText = 'Đếm từ: ' + fmtNum(o.words.length) + ' từ'
      + ' · Ký tự (kể cả khoảng trắng): ' + fmtNum(o.t.length)
      + ' · Ký tự (không kể khoảng trắng): ' + fmtNum(o.t.replace(/\s/g, '').length)
      + ' · Số câu: ' + fmtNum(o.sentences)
      + ' · Số đoạn: ' + fmtNum(o.paragraphs)
      + ' · Thời lượng đọc ước tính (200 từ/phút): ' + fmtDur(o.readMin)
      + ' · Thời lượng nói ước tính (150 từ/phút): ' + fmtDur(o.speakMin);
    M2.renderResult($('dtd-out'), {
      label: 'Số từ',
      value: heroValue,
      pctLine,
      rows: [
        { label: 'Ký tự (kể cả khoảng trắng)', value: fmtNum(o.t.length) },
        { label: 'Ký tự (không kể khoảng trắng)', value: fmtNum(o.t.replace(/\s/g, '').length) },
        { label: 'Số câu', value: fmtNum(o.sentences) },
        { label: 'Số đoạn', value: fmtNum(o.paragraphs) },
        { label: 'Thời lượng đọc ước tính (200 từ/phút)', value: fmtDur(o.readMin) },
        { label: 'Thời lượng nói ước tính (150 từ/phút)', value: fmtDur(o.speakMin) },
      ],
      steps: [
        { label: 'Số từ', sub: 'Đếm theo cụm ký tự cách nhau bằng khoảng trắng', amount: fmtNum(o.words.length) + ' từ' },
        { label: 'Thời lượng đọc', sub: fmtNum(o.words.length) + ' từ ÷ 200 từ/phút', amount: fmtDur(o.readMin) },
        { label: 'Thời lượng nói', sub: fmtNum(o.words.length) + ' từ ÷ 150 từ/phút', amount: fmtDur(o.speakMin) },
      ],
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả đếm từ',
      shareTitle: 'Đếm từ & thời lượng đọc',
      image: {
        title: 'ĐẾM TỪ & THỜI LƯỢNG ĐỌC',
        file: 'dem-tu-thoi-luong-doc.png',
        heroLabel: 'Số từ',
        heroValue,
        pctLine,
        rows: [
          ['Ký tự (kể cả khoảng trắng)', fmtNum(o.t.length), false],
          ['Số câu', fmtNum(o.sentences), false],
          ['Thời lượng đọc (200 từ/phút)', fmtDur(o.readMin), false],
          ['Thời lượng nói (150 từ/phút)', fmtDur(o.speakMin), true],
        ],
      },
    }, stepsState);
    sticky.update('Số từ', heroValue);
    // Bảng 10 từ lặp nhiều nhất: đặt dưới bố cục 2 cột (mẫu bảng lịch
    // trả nợ của lai-vay), giữ nguyên từng cột của bản gốc.
    if (o.top.length) {
      let html = '<h3 class="m2-schedule-title">10 từ lặp nhiều nhất</h3>'
        + '<table class="tbl"><thead><tr><th>#</th><th>Từ lặp nhiều nhất</th><th>Số lần</th></tr></thead><tbody>';
      o.top.forEach(function (e, i) { html += '<tr><td>' + (i + 1) + '</td><td>' + e[0] + '</td><td>' + fmtNum(e[1]) + '</td></tr>'; });
      html += '</tbody></table>';
      $('dtd-top').innerHTML = html;
    } else {
      $('dtd-top').innerHTML = '';
    }
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const t = $('dtd-input').value;
    // Textarea trống hoặc chỉ có khoảng trắng: chỉ hiện thẻ trống, không
    // báo đỏ (kể cả lần tính đầu). Mọi văn bản khác đều đếm được nên
    // không có trạng thái lỗi nào ở công cụ này.
    if (!t.trim()) {
      M2.renderEmpty($('dtd-out'), 'Dán văn bản vào ô trên để đếm từ, ký tự và thời lượng đọc.');
      $('dtd-top').innerHTML = '';
      return false;
    }
    const words = t.trim().match(/\S+/g) || [];
    const sentences = (t.match(/[^.!?]+[.!?]+/g) || []).length;
    const paragraphs = t.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length;
    const readMin = words.length / 200;
    const speakMin = words.length / 150;
    const freq = {};
    words.forEach(function (w) {
      const clean = w.toLowerCase().replace(/^[^a-zà-ỹ0-9]+|[^a-zà-ỹ0-9]+$/g, '');
      if (!clean || STOPWORDS.has(clean)) return;
      freq[clean] = (freq[clean] || 0) + 1;
    });
    const top = Object.entries(freq).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
    render({ t, words, sentences, paragraphs, readMin, speakMin, top });
    return true;
  }

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  $('dtd-input').addEventListener('input', liveCalc);
  $('dtd-input').addEventListener('change', liveCalc);

  $('dtd-example').addEventListener('click', function () {
    $('dtd-input').value = 'Xin chào các bạn. Hôm nay chúng ta học cách đếm từ trong văn bản tiếng Việt.';
    $('dtd-input').dispatchEvent(new Event('input', { bubbles: true }));
    $('dtd-input').dispatchEvent(new Event('change', { bubbles: true }));
    tryRender(true);
  });

  tryRender(true);
}
