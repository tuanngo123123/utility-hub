---
version: alpha
name: Tiện Ích Hub
description: "Hệ thống thiết kế của tienichhub.io.vn — công cụ tính toán miễn phí cho người Việt. Ba phạm vi: khung site (Inter + xanh #0033FF, sáng trước, có chế độ tối), trang công cụ MẪU 2 (Be Vietnam Pro + xanh #1747E6, màu cố định) và Bàn giáo viên (Be Vietnam Pro + xanh #1747E6, màu cố định)."
---

# Tiện Ích Hub

## Overview

Tiện Ích Hub là web công cụ miễn phí cho người Việt: người đi làm tính lương, thuế, bảo hiểm; giáo viên dùng Bàn giáo viên trên lớp; sinh viên và gia đình dùng công cụ đời sống. Giao diện phải thực dụng, đọc nhanh, bấm chắc tay — không trang trí thừa, không chữ khó, không nút nhỏ.

Ba phạm vi thiết kế sống chung trong một repo, mỗi phạm vi có bộ token riêng. Đừng trộn chúng:

- **Khung site** (trang chủ, trang danh sách công cụ, bài viết, header/footer): phông Inter, xanh chính #0033FF, nền sáng trước, có chế độ tối. Đây là phạm vi mặc định.
- **Trang công cụ MẪU 2** (các trang tính tiền, thuế, lương — class `.m2-page`): phông Be Vietnam Pro, xanh #1747E6, màu cố định, không theo chế độ tối.
- **Bàn giáo viên** (class `.gv-app`): phông Be Vietnam Pro, xanh #1747E6, màu cố định, chữ thật to để đọc từ cuối lớp.

Mọi giá trị trong file này lấy từ `src/style.css` đang chạy live và bộ token chung Claude duyệt 19/11/2026 (ghi trong `quy-tac-giao-dien-tienichhub.md`). Token là giá trị đang chạy thật; chỗ nào bản mẫu duyệt khác với bản live thì ghi rõ trong câu chữ, đừng tự sửa code theo bản mẫu.

Phông tự host trong repo (woff2, subset latin + vietnamese), không dùng CDN, không phông ngoài. Thư viện chỉ dùng MIT/Apache/BSD, chạy hoàn toàn trên trình duyệt, thư viện nặng chỉ tải khi mở đúng công cụ.

## Colors

Bảng màu sáng trước. Xanh site #0033FF là màu nhấn của khung site; xanh #1747E6 là màu của trang công cụ và Bàn giáo viên theo bộ token Claude duyệt. Hai xanh này khác nhau có chủ ý — đừng "thống nhất" chúng thành một màu.

- **Primary (#0033FF):** xanh chính của khung site — link, nút chính, trạng thái đang chọn ngoài trang công cụ. Ấn/hover đậm hơn (#0028CC), nền nhạt #EEF2FF.
- **Tool (#1747E6):** xanh của trang công cụ MẪU 2 và Bàn giáo viên — nút chính, link, thẻ kết quả. Ấn/hover #0E2FA8, nền nhạt #E8EEFF.
- **Amber (#F59E0B):** màu nhấn duy nhất ngoài xanh — chỉ dùng cho sao, điểm, cảnh báo nhẹ. Nền nhạt #FEF3C7, chữ trên nền nhạt #92400E.
- **Ink (#0F172A) / Muted (#64748B):** chữ chính và chữ phụ của khung site. Trang công cụ và Bàn giáo viên dùng chữ phụ #475569.
- **Tốt / xấu:** đúng #15803D trên nền #F0FDF4; sai #B91C1C trên nền #FEF2F2. Vắng trong Bàn giáo viên: nền #FEE2E2, viền #FCA5A5, chữ #991B1B.
- **Chế độ tối** chỉ áp cho khung site (nền #03050C, bề mặt #121214, chữ #F6F6F8, xanh sáng #365EFF để đọc được trên nền tối). Trang công cụ và Bàn giáo viên giữ nguyên màu sáng ở cả hai chế độ.

```yaml
colors:
  primary: "#0033FF"
  primary-hover: "#2B4DFF"
  primary-dark: "#0028CC"
  primary-soft: "#EEF2FF"
  background: "#F8FAFF"
  background-soft: "#F1F5F9"
  hero: "#FFFFFF"
  surface: "#FFFFFF"
  ink: "#0F172A"
  muted: "#64748B"
  line: "#E2E8F0"
  line-soft: "#EEF2F7"
  amber: "#F59E0B"
  amber-dark: "#D97706"
  amber-soft: "#FEF3C7"
  amber-text: "#92400E"
  warn: "#B45309"
  good: "#15803D"
  good-soft: "#F0FDF4"
  bad: "#B91C1C"
  bad-soft: "#FEF2F2"
  note: "#FFF7D6"
  error-bg: "#FDECEA"
  focus: "#93B4FF"
  absent-bg: "#FEE2E2"
  absent-border: "#FCA5A5"
  absent-text: "#991B1B"
  tool:
    primary: "#1747E6"
    primary-dark: "#0E2FA8"
    primary-soft: "#E8EEFF"
    accent: "#F59E0B"
    ink: "#0F172A"
    muted: "#475569"
    faint: "#64748B"
    background: "#F6F7FB"
    surface: "#FFFFFF"
    line: "#DCE1EA"
    line-input: "#C5CDDA"
  teacher:
    primary: "#1747E6"
    primary-dark: "#0E2FA8"
    accent: "#F59E0B"
    accent-bg: "#FEF3C7"
    accent-ink: "#92400E"
    ink: "#0F172A"
    muted: "#475569"
    faint: "#64748B"
    background: "#EEF1F7"
    surface: "#FFFFFF"
    line: "#DCE1EA"
  dark:
    background: "#03050C"
    background-soft: "#0B0D12"
    hero: "#08090C"
    surface: "#121214"
    ink: "#F6F6F8"
    muted: "#98989D"
    line: "rgba(255, 255, 255, 0.12)"
    line-soft: "rgba(255, 255, 255, 0.08)"
    primary: "#365EFF"
    primary-hover: "#4A6CFF"
    primary-dark: "#A9BAFF"
    primary-soft: "#172353"
    amber-dark: "#E8A33D"
    warn: "#E8A33D"
    good: "#4ADE80"
    good-soft: "#12291B"
    bad: "#F87171"
    bad-soft: "#2A1518"
    note: "#2A2410"
    error-bg: "#3A1A18"
    focus: "#A9BAFF"
```

## Typography

Một phông cho một phạm vi, không trộn. Khung site dùng Inter (variable, 100–900). Trang công cụ MẪU 2 và Bàn giáo viên dùng Be Vietnam Pro (400/500/600/700/800). Cả hai đều tự host, subset latin + vietnamese, chỉ tải subset cần dùng.

- **Body:** 16px, giãn dòng 1.6, đọc dài không mỏi. Chữ nhỏ 14px.
- **Tiêu đề:** H1 28px, H2 22px, H3 18px, giãn dòng 1.25, chữ hơi khít (-0.02em). Tiêu đề trang danh sách 32px đậm 800.
- **Trang chủ:** H1 hero 40px đậm 800 (điện thoại 28px).
- **Trang công cụ:** H1 34px (điện thoại 26px), số kết quả chính 44px đậm 800 (điện thoại 34px), ô nhập tiền 22px đậm.
- **Bàn giáo viên:** tên được gọi 120px đậm; chế độ Dạy 168px; họ tên đầy đủ 32px (chế độ Dạy 44px). Chữ kết quả tối thiểu 72px trong chế độ Dạy.

```yaml
typography:
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 1.6
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: "400"
    lineHeight: 1.6
  h1:
    fontFamily: Inter
    fontSize: 1.75rem
    fontWeight: "700"
    lineHeight: 1.25
    letterSpacing: -0.03em
  h2:
    fontFamily: Inter
    fontSize: 1.4rem
    fontWeight: "700"
    lineHeight: 1.25
    letterSpacing: -0.02em
  h3:
    fontFamily: Inter
    fontSize: 1.1rem
    fontWeight: "700"
    lineHeight: 1.25
    letterSpacing: -0.02em
  page-title:
    fontFamily: Inter
    fontSize: 2rem
    fontWeight: "800"
    lineHeight: 1.2
    letterSpacing: -0.01em
  hero-h1:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: "800"
    lineHeight: 1.2
  tool-h1:
    fontFamily: Be Vietnam Pro
    fontSize: 34px
    fontWeight: "700"
    lineHeight: 1.2
  tool-result:
    fontFamily: Be Vietnam Pro
    fontSize: 44px
    fontWeight: "800"
    lineHeight: 1.15
    letterSpacing: -0.02em
  tool-input:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: "700"
  teacher-call-name:
    fontFamily: Be Vietnam Pro
    fontSize: 120px
    fontWeight: "700"
  hero-h1-sm:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: "800"
    lineHeight: 1.25
  tool-h1-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 26px
    fontWeight: "700"
    lineHeight: 1.2
  tool-result-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 34px
    fontWeight: "800"
    lineHeight: 1.15
    letterSpacing: -0.02em
```

## Layout

Khung nội dung tối đa 1120px, lề trang 20px, lưới cách nhau 16px, khối nội dung cách nhau 64–96px. Mọi khoảng cách là bội số của 8px (bước nhỏ 4px khi cần kẹp).

- **Header:** dính trên cùng, cao 64px (điện thoại 56px), nền trắng, viền dưới 1px. Điện thoại dùng thanh đáy 64px với đúng 5 mục menu, không hamburger.
- **Trang công cụ:** 2 cột trên máy tính (nhập + kết quả 440px, cách nhau 24px), 1 cột trên điện thoại (kết quả ngay dưới ô nhập). Thẻ kết quả dính khi cuộn (cách đầu trang 84px, tức header 60px + 24px hở).
- **Trang chủ:** H1 + ô tìm kiếm lớn cao 60px (điện thoại 52px) + chip từ khóa; lưới "Được dùng nhiều nhất" 8 thẻ; "Hôm nay" 4 ô nhỏ có nguồn + giờ cập nhật.
- **Bàn giáo viên:** 3 vùng cố định — cột tab dọc trái 196px, sân khấu giữa, ngăn danh sách lớp phải 300px (thu gọn được). Màn 1024×768: cột tab chỉ còn icon + số (72px), ngăn lớp thu thành nút mở. Chế độ Dạy ẩn cả hai cột, sân khấu chiếm trọn chiều ngang.
- **Điện thoại:** mobile-first, không tràn ngang ở 390px. Kết quả dính đáy chỉ hiện khi thẻ kết quả đã cuộn khuất.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container: 1120px
  gutter: 16px
  page-padding: 20px
```

## Elevation & Depth

Gần như phẳng. Thứ bậc tạo bằng viền 1px mờ và nền tông nhạt, không bằng bóng đổ nặng. Thẻ trắng trên nền #F8FAFF, viền #E2E8F0; thẻ kết quả và thẻ nhập của trang công cụ viền #DCE1EA, bo 20px.

Bóng đổ rất nhẹ, chỉ ba mức trong `src/style.css`: bóng thẻ (1px mờ), bóng nhỏ (nổi nhẹ khi hover) và bóng thường (thẻ nổi). Chế độ tối dùng bóng đen đậm hơn. Khối code giữ nền tối #12283E ở cả chế độ sáng — có chủ ý, đừng "sửa" cho đồng bộ.

## Shapes

Bo góc mềm vừa phải, không tròn hẳn trừ yếu tố tròn thật (avatar chữ cái, đèn, nút quay).

- Thẻ: 20px (trang công cụ), 16px (khung site).
- Ô nhập, nút: 12px; nút nhỏ 10px; công tắc 2 nửa 14px.
- Tròn hoàn toàn (999px) cho thanh tiến độ, huy hiệu điểm; 50% cho avatar tròn, đèn, nút quay.

```yaml
rounded:
  sm: 12px
  control: 14px
  md: 16px
  lg: 20px
  btn: 10px
  full: 999px
```

## Motion & Micro-interaction

Chuyển động nhanh, kín đáo, chỉ để phản hồi thao tác. Không hiệu ứng trang trí, không vòng lặp, không chuyển động chỉ cho đẹp.

- Đổi trạng thái (màu, nền, viền): 200ms ease.
- Hover thẻ (nổi + bóng + viền): 250ms ease.
- Thanh tiến độ, thước đo: 300ms ease; đồng hồ đo ồn 120ms linear.
- Vòng quay gọi tên: 3,2 giây, chậm dần (cubic-bezier(0.12, 0.8, 0.08, 1)).
- Tôn trọng `prefers-reduced-motion`: tắt chuyển động khi người dùng yêu cầu. Ưu tiên `transform` và `opacity`, tránh animate thuộc tính gây tính lại bố cục.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: ease
  card-hover:
    duration: 250ms
    delay: 0ms
    timingFunction: ease
  progress:
    duration: 300ms
    delay: 0ms
    timingFunction: ease
  wheel-spin:
    duration: 3200ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.12, 0.8, 0.08, 1)"
  meter:
    duration: 120ms
    delay: 0ms
    timingFunction: linear
```

## Voice & Content Strategy

- **Tone of voice:** rõ ràng, bình tĩnh, thực dụng. Câu ngắn, nói thẳng việc cần làm. Không dấu chấm than, không thổi phồng, không chữ thừa.
- **Capitalization:** câu thường (sentence case) cho tiêu đề, nút, nhãn. Tên công cụ viết như tên riêng trong tiếng Việt.
- **Terminology:** thống nhất một từ cho một khái niệm. Viết "hằng tháng/hằng năm/hằng ngày/hằng tuần" (không "hàng tháng"), "tỷ giá/tỷ lệ" (không "tỉ giá"), "Ví dụ:" (không "VD:"). Không lẫn chữ Anh trong giao diện: "Đánh dấu" (không "Tick chọn"), "mốc có sẵn" (không "preset"), "danh sách việc cần làm" (không "checklist"). Giữ thuật ngữ chuyên ngành có chú thích: Gross/Net, VAT, BMI, IELTS, pace.
- **Button and action labels:** động từ nêu kết quả ("Chép kết quả", "Chia sẻ Zalo", "Tải ảnh"), không nhãn chung chung ("OK", "Tính", "Gửi"). Trang công cụ không có nút "Tính" — mở trang đã có sẵn giá trị hay gặp nhất và kết quả tính ngay khi gõ.
- **Empty, loading, and error states:** lỗi hiện ngay dưới ô nhập, nói rõ sai gì và sửa thế nào. Không tìm thấy công cụ thì hiện "Chưa có công cụ …" + gợi ý công cụ gần nhất (ghi lại từ khóa để biết người dùng cần gì). Thư viện nặng tải chậm thì có thanh tiến độ + báo dung lượng trước.
- **Numbers, dates, and units:** tiền trong số viết "₫" (150.000₫), trong câu văn viết "nghìn đồng/triệu đồng". Số trong ô nhập tự chấm ngăn nghìn. Mọi công cụ tiền/thuế/bảo hiểm/lương có dòng căn cứ văn bản + ngày cập nhật + câu "Chỉ để tham khảo, không thay tư vấn thuế/pháp lý".

## Components

Một bộ thành phần duy nhất cho cả 157 công cụ: ô nhập, nút, khung kết quả, bảng giải thích. Đừng chế biến thể mới cho từng công cụ.

- **Nút chính:** nền xanh chính, chữ trắng, bo 10px, vùng bấm tối thiểu 44px. Ấn/hover đậm hơn một nấc.
- **Ô nhập tiền (trang công cụ):** cao 56px, chữ 22px đậm, viền #C5CDDA, đơn vị nằm trong ô, tự chấm ngăn nghìn, `inputmode` số trên điện thoại, lỗi hiện ngay dưới ô.
- **Thẻ kết quả (trang công cụ):** nền trắng, viền #DCE1EA, bo 20px, đệm 24px, số kết quả chính 44px đậm 800 màu xanh công cụ. Kèm bảng giải thích từng bước (mặc định thu gọn) + 3 nút Chép / Chia sẻ / Tải.
- **Thẻ thường:** nền trắng, bo 16px, viền 1px mờ.
- **Header:** cao 64px, nền trắng, dính trên cùng; mục menu đang mở nền #E8EEFF chữ #1747E6 đậm; mục đang rê chuột nền #F1F5F9. Chế độ tối header dùng nền tối #121214, nút chính dùng xanh sáng #365EFF.
- **Thẻ người được gọi (Bàn giáo viên):** nền #FEF3C7, chữ chính #0F172A, bo 20px, tên gọi 120px.
- **Huy hiệu vắng:** nền #FEE2E2, chữ #991B1B. **Huy hiệu sao/điểm:** nền #FEF3C7, chữ #92400E.
- **Thông báo lỗi:** nền #FDECEA, chữ #B91C1C. **Thông báo đúng:** nền #F0FDF4, chữ #15803D. **Hộp ghi chú:** nền #FFF7D6, chữ chính #0F172A.
- **Nút cộng điểm (Bàn giáo viên):** nền cam #F59E0B, chữ trắng, cao 56px.
- **Focus:** viền 3px, khung site dùng #93B4FF (chế độ tối #A9BAFF), trang công cụ và Bàn giáo viên dùng #F59E0B.
- **Icon:** SVG nét, không emoji. Số trong thẻ dùng icon 40px trên nền #E8EEFF.
- **Nút về đầu trang:** tròn 48px, nền trắng viền #E2E8F0, icon mũi tên lên màu chữ chính; nằm góc dưới trái (cách lề 24px, cách đáy 100px; điện thoại 16px/152px để không đè thanh kết quả MẪU 2), chỉ hiện khi cuộn quá 600px, mờ dần 200ms.

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.btn}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.primary-dark}"
  tool-button-primary:
    backgroundColor: "{colors.tool.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.btn}"
    height: 44px
  tool-button-primary-active:
    backgroundColor: "{colors.tool.primary-dark}"
  input-money:
    rounded: "{rounded.sm}"
    height: 56px
    typography: "{typography.tool-input}"
  tool-card:
    backgroundColor: "{colors.tool.surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
  header:
    backgroundColor: "{colors.surface}"
    height: 64px
  header-dark:
    backgroundColor: "{colors.dark.surface}"
    height: 64px
  nav-active:
    backgroundColor: "{colors.tool.primary-soft}"
    textColor: "{colors.tool.primary}"
  nav-hover:
    backgroundColor: "{colors.background-soft}"
  button-primary-dark:
    backgroundColor: "{colors.dark.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.btn}"
    height: 44px
  call-card:
    backgroundColor: "{colors.teacher.accent-bg}"
    textColor: "{colors.teacher.ink}"
    rounded: "{rounded.lg}"
  absent-badge:
    backgroundColor: "{colors.absent-bg}"
    textColor: "{colors.absent-text}"
  star-badge:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber-text}"
  error-message:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.bad}"
  success-note:
    backgroundColor: "{colors.good-soft}"
    textColor: "{colors.good}"
  note-box:
    backgroundColor: "{colors.note}"
    textColor: "{colors.ink}"
  score-button:
    backgroundColor: "{colors.teacher.accent}"
    textColor: "#1F1300"
    rounded: "{rounded.control}"
    height: 56px
  score-button-plus2:
    backgroundColor: "#16A34A"
    textColor: "#FFFFFF"
    rounded: "{rounded.control}"
    height: 56px
  back-to-top:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: 48px
```

## Do's and Don'ts

- Do dùng đúng xanh của đúng phạm vi: #0033FF cho khung site, #1747E6 cho trang công cụ và Bàn giáo viên.
- Don't tự đổi phông hay màu chính khi chưa có bản mẫu Claude duyệt — trước khi code giao diện mới, gửi ảnh phác bố cục để Claude hoặc Tuấn duyệt.
- Do giữ vùng bấm tối thiểu 44px; 0 nút dưới 44px.
- Do điền sẵn giá trị hay gặp nhất, nhớ lần nhập trước, tính ngay khi gõ — không nút "Tính", không nút "Đặt lại", không nút "Điền ví dụ".
- Do kiểm ở 375, 768, 1280, 1920px (Bàn giáo viên thêm 1024×768) và tự xem trước khi đưa lên web; không tràn ngang ở 390px.
- Don't dùng emoji làm icon; đừng thêm linh vật, chữ xoay, hiệu ứng từng ký tự trừ khi giúp hiểu nhanh hơn.
- Do giữ tiếng Việt hoàn toàn trong giao diện; tra từ thông dụng trước khi viết, câu chữ tự nhiên không dịch máy.
- Don't dùng thư viện GPL/AGPL; kiểm giấy phép trước khi dùng, ghi nguồn + giấy phép ở trang Giới thiệu.
- Do giữ màu cố định cho trang công cụ và Bàn giáo viên ở cả chế độ tối — đừng ép chúng theo dark mode của khung site.
- Do viết ví dụ tính sẵn khớp đúng công thức công cụ; ví dụ lệch thì sửa bài, không sửa công thức trừ khi tra văn bản cho thấy công thức sai.
