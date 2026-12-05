import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Le Souvenir Photobooth – Tạo Hóa Đơn Thanh Toán',
  description:
    'Công cụ tạo phiếu thanh toán dịch vụ điện tử khổ A5 ngang dành riêng cho Le Souvenir Photobooth.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="vi" className={beVietnamPro.variable} suppressHydrationWarning>
        <body className="min-h-screen bg-[#F5F5F5] text-[#111111] antialiased">
          {children}
        </body>
      </html>
      );
}
