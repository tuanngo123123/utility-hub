// PDF -> PPTX giu bo cuc — loi GenOffice pdf2docx (Apache-2.0) +
// PDFium WASM, tu host trong src/vendor/genoffice/, chi tai khi bam chuyen.
// Moi xu ly chay tren trinh duyet, file khong roi may nguoi dung.
export const meta = {
  id: 'pdf-sang-powerpoint',
  name: 'PDF → PowerPoint: mỗi trang một slide',
  category: 'Văn phòng',
  categorySlug: 'van-phong',
  desc: 'Chuyển file PDF thành file PowerPoint (.pptx), mỗi trang thành một slide sửa được chữ và bảng — xử lý ngay trên trình duyệt, file không rời khỏi máy bạn.',
  keywords: 'pdf sang powerpoint, pdf to pptx, chuyển pdf thành slide, pdf sang ppt, pdf thành bài thuyết trình',
  icon: '🖥️',
  seoTitle: 'PDF → PowerPoint miễn phí — Mỗi trang một slide',
  seoDesc: 'Chuyển PDF thành file PowerPoint (.pptx) miễn phí, mỗi trang một slide sửa được. Xử lý ngay trên trình duyệt, file không tải lên máy chủ.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <div class="m2-input-top">
        <div class="field"><label for="psp-file">Chọn file PDF</label><input id="psp-file" type="file" accept=".pdf,application/pdf"><p class="hint">Tối đa 30 MB. PDF có mật khẩu chưa hỗ trợ.</p></div>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="psp-go">Chuyển sang PowerPoint</button></div>
        <div id="psp-status"></div>
      </div>
    </div>
    <div class="m2-result-card">
      <p class="m2-result-label">Kết quả</p>
      <p class="muted" id="psp-empty">Chọn file PDF rồi bấm Chuyển sang PowerPoint — file kết quả sẽ sẵn sàng tải ở đây.</p>
      <div id="psp-out" hidden>
        <div class="result" id="psp-info"></div>
        <div class="m2-result-actions"><button type="button" class="btn btn-primary" id="psp-dl">Tải file .pptx</button><button type="button" class="btn btn-ghost" data-uh-share-copy>Chép liên kết</button><button type="button" class="btn btn-ghost" data-uh-share-zalo>Chia sẻ Zalo</button><button type="button" class="btn btn-ghost" data-uh-feedback-open>Góp ý / Báo lỗi</button></div>
      </div>
    </div>
  </div>
  <p class="note">🔒 File chỉ được xử lý trên máy của bạn, KHÔNG tải lên máy chủ nào. Lõi chuyển đổi khoảng 2,8 MB, chỉ tải về lần đầu khi bạn bấm chuyển, các lần sau trình duyệt nhớ sẵn.</p>
  <p class="note">⚠️ Mỗi trang PDF thành một slide đúng khổ trang; chữ và bảng sửa được, hình được giữ lại. PDF scan (ảnh chụp, không có lớp chữ) sẽ không lấy được chữ — hãy dùng công cụ Đọc chữ trong ảnh trước.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const toast = U.toast || (() => {});
  const $ = id => root.querySelector('#' + id);
  const MAX_BYTES = 30 * 1024 * 1024;
  const CORE_BASE = '/assets/vendor/genoffice/';
  let outBlob = null;
  let outName = 'tai-lieu.pptx';

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1).replace('.', ',') + ' KB';
    return (n / (1024 * 1024)).toFixed(2).replace('.', ',') + ' MB';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function showStatus(html) { $('psp-status').innerHTML = html; }
  function showError(msg) { showStatus('<p class="error">' + msg + '</p>'); }

  $('psp-go').addEventListener('click', async function () {
    var file = $('psp-file').files && $('psp-file').files[0];
    $('psp-out').hidden = true;
    $('psp-empty').style.display = '';
    outBlob = null;
    if (!file) { showError('Hãy chọn file PDF trước đã.'); return; }
    if (file.size > MAX_BYTES) {
      showError('File quá lớn (' + fmtBytes(file.size) + '). Giới hạn 30 MB.');
      return;
    }
    var btn = $('psp-go');
    if (U.setBusy) U.setBusy(btn, true, 'Đang chuyển…');
    btn.disabled = true;
    try {
      showStatus('<p class="muted">Đang tải lõi chuyển đổi (khoảng 2,8 MB, chỉ lần đầu)…</p>');
      var core = await import(CORE_BASE + 'convert.js');
      var data = new Uint8Array(await file.arrayBuffer());
      var r = await core.convertPdf('pptx', data, CORE_BASE, function (msg) {
        showStatus('<p class="muted">' + esc(msg) + '</p>');
      });
      if (r.scanned) {
        showError('File này giống bản scan (ảnh chụp) nên không có lớp chữ để chuyển. Hãy dùng công cụ Đọc chữ trong ảnh để lấy chữ trước.');
        return;
      }
      var i = file.name.lastIndexOf('.');
      var baseName = i > 0 ? file.name.slice(0, i) : file.name;
      outName = baseName + '.pptx';
      outBlob = new Blob([r.bytes], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      showStatus('');
      $('psp-info').innerHTML =
        '<div class="result-row"><span>Số trang</span><strong>' + r.pages + '</strong></div>' +
        '<div class="result-row"><span>File kết quả</span><strong>' + esc(outName) + ' (' + fmtBytes(r.bytes.length) + ')</strong></div>' +
        (r.warnings && r.warnings.length ? '<p class="muted small">Lưu ý: một số trang có thể chưa giữ đúng hoàn toàn bố cục gốc.</p>' : '');
      $('psp-out').hidden = false;
      $('psp-empty').style.display = 'none';
      toast('Đã chuyển xong ' + r.pages + ' trang.');
    } catch (e) {
      var m = (e && e.message) || '';
      if (/password|encrypted/i.test(m)) {
        showError('PDF này có mật khẩu — công cụ chưa hỗ trợ file PDF khóa mật khẩu.');
      } else if (/tải|fetch|network/i.test(m)) {
        showError('Không tải được lõi chuyển đổi — kiểm tra mạng rồi thử lại.');
      } else {
        showError('Không chuyển được file PDF này. File có thể đã hỏng hoặc không đúng định dạng PDF.');
      }
    } finally {
      if (U.setBusy) U.setBusy(btn, false);
      btn.disabled = false;
    }
  });

  $('psp-dl').addEventListener('click', function () {
    if (!outBlob) { toast('Chưa có file kết quả — hãy chuyển file trước.'); return; }
    var url = URL.createObjectURL(outBlob);
    var a = document.createElement('a');
    a.href = url;
    a.download = outName;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    toast('Đã tải file ' + outName);
  });
}
