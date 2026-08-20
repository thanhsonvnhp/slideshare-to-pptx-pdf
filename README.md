# SlideShare to PPTX & PDF — Tiện ích mở rộng Chrome (Chrome Extension)

> **Đây là một Tiện ích mở rộng (Extension) dành cho trình duyệt Chrome** giúp lưu các slide công khai trên SlideShare thành file PPTX hoặc PDF để xem offline và sử dụng cá nhân.

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](manifest.json)
[![Chrome Extension](https://img.shields.io/badge/Platform-Chrome%20Extension-green)](https://developer.chrome.com/docs/extensions)

## Giới thiệu

**SlideShare to PPTX & PDF** là tiện ích mở rộng trình duyệt (Browser Extension) chạy trên Chrome, Edge, Brave và các trình duyệt nhân Chromium khác. Tiện ích cho phép bạn lưu lại các slide đang hiển thị công khai trên `slideshare.net` thành file **PPTX** (có thể chỉnh sửa trong PowerPoint / Google Slides) hoặc **PDF** để lưu trữ và xem offline.

Tiện ích hoạt động hoàn toàn trên máy người dùng (client-side), không gửi dữ liệu ra ngoài.

## Cách hoạt động

1. Khi bạn mở một trang `slideshare.net/slideshow/*`, tiện ích đọc metadata slideshow đã được render sẵn trong trang (`__NEXT_DATA__`) và thu thập các ảnh slide đang hiển thị công khai trên trình duyệt.
2. Tải các ảnh slide đó thông qua `host_permissions` của extension (fetch qua background service worker để vượt qua CORS của trang) và ghép thành file PPTX (dùng `PptxGenJS`) hoặc PDF (dùng `jsPDF`).
3. Một lần bấm lưu một bài thuyết trình, có thanh tiến trình. Không quét ngầm, không crawl hàng loạt.

## Quyền truy cập (tối thiểu)

| Quyền | Mục đích |
|-------|----------|
| `storage` | Lưu định dạng bạn chọn lần cuối (PPTX/PDF). |
| `host_permissions` (`slideshare.net` + `image.slidesharecdn.com`) | Tải ảnh slide mà bạn đã nhìn thấy trên trang. Không yêu cầu `<all_urls>`, `downloads` hay quyền truy cập rộng. |
| Content script | Chỉ chạy trên `slideshare.net/slideshow/*`. |

## Hạn chế

- Chỉ lưu được những slide mà trình duyệt của bạn đã có thể nhìn thấy. Các slide yêu cầu đăng nhập hoặc bị ẩn sẽ không lưu được.
- File xuất ra ở dạng **hình ảnh**: mỗi slide là một ảnh tràn trang. Bạn có thể mở bằng PowerPoint / Google Slides để thêm ghi chú, hình khối — văn bản vector gốc không được trích xuất.

## Cài đặt (chế độ nhà phát triển)

1. Mở `chrome://extensions` → bật **Developer mode** (Chế độ dành cho nhà phát triển).
2. Chọn **Load unpacked** (Tải tiện ích đã giải nén) → chọn thư mục dự án này.
3. Mở một trang slideshow bất kỳ, ví dụ `slideshare.net/slideshow/...` → bấm **Save PPTX / PDF** từ popup của tiện ích hoặc nút nổi trên trang.

## Đóng gói để đăng lên Chrome Web Store

- Cập nhật `version` trong `manifest.json`, điền thông tin listing từ thư mục `store/` (tiêu đề, mô tả ngắn/dài, ảnh chụp màn hình).
- Chạy `package.bat` (hoặc nén thủ công thư mục này, loại trừ `tmp_*.html` / `tmp_*.json`).
- Trên Chrome Web Store Developer Dashboard: đặt single purpose là *"Lưu slide SlideShare đang hiển thị để xem offline"*, giải trình `host_permissions` và dán URL chính sách quyền riêng tư.

## Quyền riêng tư

Tiện ích **không thu thập, không lưu trữ và không truyền** bất kỳ dữ liệu cá nhân nào ra ngoài thiết bị, ngoại trừ việc tải ảnh slide từ CDN của SlideShare để tạo file cục bộ trên máy bạn. Xem chi tiết tại [`PRIVACY.md`](PRIVACY.md) và [`store/PRIVACY_POLICY.md`](store/PRIVACY_POLICY.md).

## Giấy phép

Dự án chỉ phục vụ mục đích lưu trữ cá nhân và xem offline đối với nội dung công khai. Vui lòng tôn trọng bản quyền của tác giả trên SlideShare.
