# Một chặng đường, một khởi đầu — Thu Hiền

Thiệp mời riêng cho Nguyễn Thị Thu Hiền, ngành Công nghệ thông tin, lễ tốt nghiệp ngày **27/12/2026** tại Đại học UTH. Next.js App Router + TypeScript + Tailwind CSS + GSAP ScrollTrigger + Framer Motion. Triển khai mục tiêu: Vercel.

## Chạy local

Yêu cầu Node.js >=22.18.

```sh
npm install
npm run setup:local
npm run dev
```

Mở http://127.0.0.1:3000. Lệnh setup tạo `.env.local` với mật khẩu quản trị ngẫu nhiên; mở tệp để xem `ADMIN_PASSWORD`. Không commit tệp này. Trang quản lý: `/admin`.

Ở local, `STORAGE_PROVIDER=local` ghi dữ liệu thật vào `.data/records.json`, không dùng localStorage. Dữ liệu này chỉ ở máy hiện tại và không được đẩy lên Vercel. Google Sheets là nơi lưu trữ khi triển khai; ứng dụng chủ động từ chối lưu tệp local trên Vercel.

## Chức năng

- Giữ giao diện editorial xanh olive và kem ban đầu, ảnh vòm và parallax khi cuộn. Phong bì lớn, đóng kín, bấm toàn bộ phong bì hoặc nút hướng dẫn để mở bằng biến đổi 3D. Tên hiển thị dùng Allura hỗ trợ tiếng Việt.
- Đếm ngược đến giờ đón tiếp 14:00 ngày 27/12/2026 theo múi giờ Việt Nam.
- RSVP có/không, số người 1–5, liên hệ và lời nhắn riêng; chỉ báo thành công sau khi lưu.
- Lưu bút: tên và lời chúc chỉ xuất hiện công khai sau khi chủ trang duyệt.
- `/admin`: mật khẩu, cookie HttpOnly hết hạn sau 8 giờ, danh sách phản hồi, tìm kiếm, xuất CSV, duyệt/ẩn lời chúc.
- Tạo mã mời ngẫu nhiên trong quản trị: `/?code=xxxxxxxxxxxx`. Tên được tra trên máy chủ. Không mã, sai mã, hoặc lỗi kết nối: **Quý khách**. Không đưa cả danh sách khách vào mã JavaScript gửi cho người xem. Mã chỉ cá nhân hóa lời chào, không xác minh danh tính hoặc hạn chế vào sự kiện; người có link có thể chuyển tiếp.
- Nút nhạc nền: giai điệu tổng hợp nhẹ bằng Web Audio, chỉ chạy khi người xem bật. Có thể cấu hình MP3 riêng.
- Hoa giấy khi mở phong bì và gửi thành công; tôn trọng `prefers-reduced-motion`.
- Tải lịch `.ics` theo giờ đón tiếp và mở bản đồ UTH tại Số 2 đường Võ Oanh, TP. Hồ Chí Minh.

## Cấu hình Google Sheets

1. Tạo Google Cloud project, bật Google Sheets API, tạo Service Account và khóa JSON. Xem [hướng dẫn xác thực máy chủ của Google](https://developers.google.com/identity/protocols/oauth2/service-account).
2. Tạo spreadsheet riêng, thêm tab tên chính xác **Entries**.
3. Dán hàng tiêu đề sau vào A1:I1 (tab-separated):

```text
id	kind	createdAt	name	contact	attending	guests	message	approved
```

4. Chia sẻ spreadsheet cho `client_email` trong khóa JSON với quyền **Editor**. Không bật chia sẻ công khai.
5. Cấu hình môi trường từ `.env.example`:

```text
STORAGE_PROVIDER=google
GOOGLE_SHEET_ID=<ID trong URL spreadsheet>
GOOGLE_SERVICE_ACCOUNT_EMAIL=<client_email>
GOOGLE_PRIVATE_KEY=<private_key>
ADMIN_PASSWORD=<chuỗi ngẫu nhiên ít nhất 16 ký tự>
```

Private key hỗ trợ xuống dòng thật hoặc chuỗi `\n`. Chỉ đặt khóa trong biến môi trường server, không dùng tiền tố `NEXT_PUBLIC_`. Không gửi khóa vào chat hoặc commit vào Git.

API tự lấy access token ngắn hạn, dùng Sheets REST API với `valueInputOption=RAW` để lưu văn bản thay vì thực thi công thức. Tham khảo [Sheets append API](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append). Giữ nguyên ID và thứ tự cột. `kind` có ba loại `rsvp`, `wish`, `invite`. `approved` chỉ áp dụng lưu bút. Không chèn hàng trống giữa các bản ghi hoặc chỉnh dữ liệu trong lúc duyệt; nên quản lý qua `/admin`.

Mã yêu cầu cố định tránh lặp do retry thông thường. Sheets không có unique constraint/transaction: hai yêu cầu đồng thời cùng ID vẫn có thể sinh trùng. Thiết kế này phù hợp một thiệp mời cá nhân; khi quy mô lớn nên đổi sang cơ sở dữ liệu. Giới hạn tần suất trong bộ nhớ chỉ là biện pháp phụ trên serverless; có honeypot và kiểm tra đầu vào. Có thể cấu hình Vercel Firewall nếu chia sẻ link công khai rộng rãi.

## Giờ lễ, địa điểm và ảnh thật

Trong `.env.local` (local) hoặc Vercel Environment Variables (production):

```text
NEXT_PUBLIC_EVENT_TIME=14:00
NEXT_PUBLIC_EVENT_LOCATION=Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (UTH)
NEXT_PUBLIC_EVENT_ADDRESS=Số 2 đường Võ Oanh, TP. Hồ Chí Minh
NEXT_PUBLIC_MUSIC_URL=/audio/your-licensed-track.mp3
```

Thông tin chủ thiệp xác nhận: đón tiếp từ **14:00 ngày 27/12/2026**, tại **UTH, Số 2 đường Võ Oanh, TP. Hồ Chí Minh**. Đây là giờ đón tiếp, không khẳng định giờ bắt đầu nghi lễ. Sau khi thay đổi các biến `NEXT_PUBLIC_*` cần build/deploy lại. Địa chỉ bật Google Maps nhúng và link chỉ đường. Khi chưa có địa chỉ, giao diện ghi rõ chờ cập nhật để không chỉ nhầm cơ sở.

Thay ảnh trong `public/images/`, sửa đường dẫn trong `components/invitation.tsx` và thay dòng chú thích ảnh minh họa. Nhạc MP3 do chủ trang cung cấp, có quyền sử dụng; nếu không có, trang dùng giai điệu tự tổng hợp.

## Deploy Vercel

1. Đẩy repository lên Git của bạn, import vào Vercel, chọn **Root Directory: invitation**.
2. Framework Next.js, Install `npm ci`, Build `npm run build` (Webpack), Output mặc định.
3. Thêm các biến server nêu trên và biến sự kiện nếu đã xác nhận. **Bắt buộc `STORAGE_PROVIDER=google`**. Không đưa `.data/`, `.env.local` hoặc khóa Service Account lên Git.
4. Deploy, mở `/admin` kiểm tra đăng nhập; tạo link mời thử; gửi RSVP; kiểm tra xuất hiện ở Sheet và quản trị; gửi lời chúc, duyệt rồi kiểm tra trang công khai.
5. Thêm custom domain nếu muốn. Có thể deploy bằng Vercel CLI từ thư mục này khi đã đăng nhập tài khoản.

Chưa có kết nối tài khoản Vercel/Google trong phiên xây dựng thì chưa có deployment production hoặc spreadsheet thật. Bản local vẫn chạy đầy đủ để duyệt trải nghiệm. Cấu hình `.openai/hosting.json` chỉ ghi nhận Site nháp đã khởi tạo trước khi chọn Vercel, không được ứng dụng sử dụng; chưa phát hành lên Sites.

## Kiểm tra

```sh
npm test
npm run typecheck
npm run build
# Khi local server đang chạy, kiểm tra cả API và đường đi dữ liệu:
node --env-file=.env.local scripts/check-integration.mjs
```

Bài kiểm tra tích hợp chạy với `STORAGE_PROVIDER=local`, tạo dữ liệu có ID riêng rồi dọn đúng những ID đó. Không chạy trên production. Kiểm tra thực tế Google Sheets cần cấu hình tài khoản thật; không bị thay bằng dữ liệu giả.

## Tài sản hình ảnh

Ảnh minh họa được tạo bằng công cụ ImageGen tích hợp, không mô tả lễ thật hoặc cơ sở UTH cụ thể. Không dùng ảnh của người khác làm ảnh của Hiền.

- `public/images/graduation.png`: cinematic editorial still life of a forest-green mortarboard and ivory diploma, white daisies, sunlit limestone university courtyard, muted olive/cream, no people, logos, text or watermark.
- `public/images/memory.png`: cinematic editorial still life of cream notebook, pen, daisies, olive journal and ceramic tea cup on sunlit oak desk, muted olive/ivory, no people, logos or readable text.

Bản gốc và prompt được lưu bởi ImageGen trong phiên tạo ảnh; các bản PNG được sao chép vào dự án. Website dùng các bản WebP nén từ cùng ảnh để tải nhanh hơn. Font Be Vietnam Pro và Cormorant Garamond tải qua Google Fonts, có fallback hệ thống nếu ngoại tuyến.
