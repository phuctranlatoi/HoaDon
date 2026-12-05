# Le Souvenir Photobooth – Invoice Generator

Ứng dụng web tạo phiếu thanh toán dịch vụ điện tử (khổ giấy **A5 Landscape – 210 × 148 mm**) dành riêng cho thương hiệu **Le Souvenir Photobooth**.

## Tính năng chính

- **Giao diện tối giản trắng đen (Monochrome / Swiss Design)**, 100% tiếng Việt, không cần đăng nhập hay backend phức tạp.
- **Hai tab đồng bộ trên một nguồn dữ liệu**:
  - **Nhập thông tin**: Thông tin hóa đơn (mã tự động `LS-YYYYMMDD-001` theo ngày giờ `Asia/Ho_Chi_Minh`), khách hàng, sự kiện (tự động ẩn trên PDF nếu để trống toàn bộ), bảng dịch vụ động, giảm giá (`VND` hoặc `%`), đặt cọc, thanh toán thêm, ghi chú, và tùy chọn mã QR VietQR.
  - **Xem trước hóa đơn**: Hiển thị trực tiếp chính file PDF Blob được tạo bởi `@react-pdf/renderer` (đồng nhất tuyệt đối 1:1 giữa xem trước và file tải về), hỗ trợ zoom, vừa khung màn hình và xem nhiều trang.
- **Xuất PDF vector sắc nét**:
  - Khổ A5 ngang chuẩn (`595.28 × 419.53 pt` / `210 × 148 mm`).
  - Nhúng font `Be Vietnam Pro` hỗ trợ đầy đủ dấu tiếng Việt, có thể chọn và sao chép chữ.
  - Tự động phân trang, lặp tiêu đề bảng và hiển thị số trang khi vượt quá 1 trang.
  - Tự động đặt tên file: `LeSouvenir_[MaHoaDon]_[TenKhachHang].pdf`.
- **VietQR động chuẩn NAPAS 247 (Client-side)**: Tự động tạo mã QR theo số tiền còn lại và mã hóa đơn, tự ẩn khi đã thanh toán đủ.
- **Lưu bản nháp tự động**: Lưu và khôi phục an toàn qua `localStorage` (`lesouvenir-invoice-draft-v1`).

## Công nghệ sử dụng

- **Next.js (App Router)**, **React**, **TypeScript (strict mode)**
- **Tailwind CSS v4** + **Radix UI** + **Lucide React**
- **React Hook Form** + **Zod**
- **Zustand** + `localStorage`
- **@react-pdf/renderer** + **pdfjs-dist** + **qrcode**
- **Vitest** (unit tests & real PDF output verification)

## Cấu trúc thư mục

```text
├── public/
│   ├── fonts/               # Font Be Vietnam Pro (.ttf) nhúng vào PDF
│   ├── images/logo.png      # Logo gốc Le Souvenir Photobooth
│   └── pdf.worker.min.mjs   # Worker cho pdfjs-dist khi render preview
├── src/
│   ├── app/                 # App Router layout, global styles, page
│   ├── components/
│   │   ├── invoice/         # Form sections, InvoicePDF, InvoicePreview, Toolbar
│   │   ├── layout/          # Header & điều hướng tab
│   │   └── ui/              # UI primitives phong cách Swiss Monochrome
│   ├── config/              # shop.config.ts (thông tin cố định thương hiệu)
│   ├── constants/           # Storage keys, gợi ý đơn vị/dịch vụ, kích thước A5
│   ├── hooks/               # useInvoicePDF (single-source debounced PDF Blob)
│   ├── lib/                 # calculations, currency, date, invoice-number, pdf, vietqr
│   ├── schemas/             # Zod schema validation tiếng Việt
│   ├── store/               # Zustand store + hydration-safe localStorage
│   └── types/               # TypeScript interfaces
├── tests/                   # Tests cho calculations, schema, utils, và PDF thực tế
├── next.config.ts
├── tsconfig.json
└── vitest.config.ts
```

## Hướng dẫn chạy Local

1. Cài đặt dependencies:

```bash
npm install
```

2. Chạy môi trường development:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

3. Kiểm tra chất lượng code & test:

```bash
npm run typecheck
npm run lint
npm test
```

4. Build bản production local:

```bash
npm run build
npm run start
```

## Hướng dẫn Deploy lên Vercel

1. Đẩy mã nguồn lên GitHub / GitLab / Bitbucket.
2. Đăng nhập [Vercel](https://vercel.com), chọn **Add New Project** và import repository.
3. Giữ nguyên cấu hình mặc định cho Next.js:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
4. Nhấn **Deploy**.

## Cấu hình Firebase Firestore

Ứng dụng sử dụng 3 collection trên Cloud Firestore (`invoices`, `customers`, `packages`) thông qua [firebase.ts](src/lib/firebase.ts).

Trong **Firebase Console → Firestore Database → Rules**, đảm bảo cấu hình quyền đọc/ghi cho 3 collection này:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /invoices/{docId} {
      allow read, write: if true;
    }
    match /customers/{docId} {
      allow read, write: if true;
    }
    match /packages/{docId} {
      allow read, write: if true;
    }
  }
}
```
