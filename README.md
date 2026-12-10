# Ứng dụng chat

Ứng dụng chat thời gian thực được xây dựng bằng React và TypeScript. Ứng dụng hỗ trợ nhắn tin, gửi ảnh/video/tệp, sticker, quản lý ảnh đại diện và gọi video.

## Công nghệ sử dụng

- React và TypeScript: xây dựng giao diện và xử lý logic phía trình duyệt.
- Vite: phát triển và đóng gói ứng dụng.
- Redux Toolkit và React Redux: quản lý trạng thái ứng dụng.
- React Router: điều hướng giữa các trang và bảo vệ các tuyến đăng nhập.
- WebSocket: giao tiếp thời gian thực với máy chủ chat.
- Firebase Firestore: lưu và truy vấn URL ảnh đại diện của người dùng. URL được lấy từ Cloudinary sau khi tải ảnh lên.
- Cloudinary: lưu trữ nội dung media được người dùng tải lên. Ứng dụng hiện giới hạn kích thước mỗi tệp ở 10 MB.
- CryptoJS AES: mã hóa payload media trước khi gửi qua WebSocket. Payload gồm loại media, URL, tên tệp và kích thước; nội dung tệp được tải lên Cloudinary riêng.
- Zego UIKit Prebuilt: cung cấp giao diện và chức năng gọi video.
- GIPHY: tìm kiếm và hiển thị sticker.
- Sass: tổ chức và biên dịch stylesheet.

## Cấu trúc dự án

```text
fe-chat-app/
├── public/                 # Tài nguyên tĩnh
├── src/
│   ├── app/                # Redux store và hooks
│   ├── assets/             # Hình ảnh dùng trong ứng dụng
│   ├── components/         # Các thành phần giao diện chat, sidebar, gọi video
│   ├── pages/              # Các trang đăng nhập, đăng ký và trang chính
│   ├── routers/            # Khai báo và bảo vệ tuyến
│   ├── services/           # WebSocket, Firebase, Cloudinary và GIPHY
│   ├── slices/             # Redux slices
│   ├── styles/             # Sass và CSS dùng chung
│   ├── types/              # Các kiểu dữ liệu TypeScript
│   ├── utils/              # Tiện ích, gồm mã hóa payload media
│   ├── App.tsx             # Thành phần ứng dụng gốc
│   └── main.tsx            # Điểm khởi chạy ứng dụng
├── .env.example            # Mẫu cấu hình biến môi trường
├── eslint.config.js        # Cấu hình ESLint
├── package.json            # Dependencies và npm scripts
├── tsconfig*.json          # Cấu hình TypeScript
└── vite.config.ts          # Cấu hình Vite
```

## Yêu cầu

- Node.js và npm
- Các thông tin cấu hình dịch vụ tương ứng trong `.env`

## Cài đặt và chạy

Clone repository, sau đó di chuyển vào thư mục dự án:

```bash
git clone <repository-url>
cd fe-chat-app
```

Cài đặt dependencies:

```bash
npm i
```

Tạo file cấu hình môi trường từ file mẫu. Trên Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Trên macOS/Linux:

```bash
cp .env.example .env
```

Điền thông tin dịch vụ vào `.env`, sau đó khởi chạy máy chủ phát triển:

```bash
npm run dev
```

Mở URL được Vite hiển thị trong terminal, thường là `http://localhost:5173`.

Các lệnh hữu ích khác:

```bash
npm run lint       # Kiểm tra mã nguồn bằng ESLint
npm run build      # Kiểm tra TypeScript và tạo bản build trong dist/
npm run preview    # Chạy thử bản build
```

## Cấu hình môi trường

`.env.example` liệt kê các biến cần thiết khi chạy ứng dụng. Hãy sao chép file này thành `.env` và thay các giá trị mẫu bằng cấu hình của các dịch vụ bạn sử dụng.

| Biến | Mục đích |
| --- | --- |
| `VITE_ZEGO_APP_ID` | App ID của Zego, dùng cho chức năng gọi video |
| `VITE_ZEGO_SERVER_SECRET` | Giá trị cấu hình Zego được mã gọi video hiện tại sử dụng |
| `VITE_CLOUDINARY_CLOUD_NAME` | Tên Cloudinary cloud dùng để tải media lên |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Upload preset của Cloudinary |
| `VITE_MEDIA_SECRET_KEY` | Khóa dùng để mã hóa và giải mã payload media bằng AES |
| `VITE_GIPHY_API_KEY` | API key để tìm kiếm sticker trên GIPHY |
| `VITE_FIREBASE_API_KEY` | API key của Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain của Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Project ID của Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket trong cấu hình Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID của Firebase |
| `VITE_FIREBASE_APP_ID` | App ID của Firebase |

Không commit file `.env` hoặc chia sẻ các giá trị cấu hình riêng tư. `.env` đã được loại trừ trong `.gitignore`. Lưu ý: các biến có tiền tố `VITE_` được đưa vào mã frontend và có thể được người dùng xem trong trình duyệt; không xem các giá trị này là bí mật an toàn. Với thông tin cần được giữ kín, hãy xử lý ở backend thay vì đưa vào frontend.

## Thành viên nhóm

- 23130390, Nguyễn Trường Vũ
- 23130333, Nguyễn Trọng Tín
- 23130081, Trần Quang Duy
