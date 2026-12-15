# Lõi GenOffice chuyển PDF (vendor)

Bundle từ mã nguồn GenOffice (github.com/genspark-ai/genoffice, commit
82cb31c, Apache-2.0 — tránh thư mục `ee/`) gói `pdf2docx` cùng
`docx-engine`, `pptx-engine`, `xlsx-engine`, `font-metrics`, đóng gói bằng
esbuild (minify, code-splitting) thành `convert.js` + các `chunk-*.js`.
`pdfium.wasm` lấy từ `@embedpdf/pdfium` 2.15.1 (wrapper MIT, PDFium
BSD-3-Clause). Giấy phép đầy đủ ở các file `LICENSE*.txt` cạnh đây.

Công cụ dùng: `pdf-sang-word`, `pdf-sang-excel`, `pdf-sang-powerpoint`.
Chỉ nạp lười bằng `import()` khi người dùng bấm chuyển; không nạp qua thẻ
`<script>`. Hàm dùng: `convertPdf(format, pdfBytes, baseUrl, onStatus)`
trả `{ bytes, pages, warnings, scanned }`.

Build lại: xem trang thử `~/workspace/genoffice-test/` (src/convert.ts +
shim node:zlib/crypto/fs…), dependency cài `--ignore-scripts`.
