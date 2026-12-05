import type { PaymentStatus } from '@/types/invoice.types';

export const INVOICE_DRAFT_STORAGE_KEY = 'lesouvenir-invoice-draft-v1';
export const INVOICE_COUNTER_STORAGE_KEY = 'lesouvenir-invoice-counter-v1';

export const UNIT_SUGGESTIONS: readonly string[] = [
  'Gói',
  'Giờ',
  'Buổi',
  'Tấm',
  'Lần',
  'Cái',
];

export const SERVICE_SUGGESTIONS: readonly string[] = [
  'Gói Photobooth Wedding',
  'Gói Photobooth Event',
  'In ảnh không giới hạn',
  'Thiết kế khung ảnh',
  'Phụ thu thời gian',
  'Phụ phí di chuyển',
  'In thêm ảnh',
];

export const EVENT_TYPE_SUGGESTIONS: readonly string[] = [
  'Wedding',
  'Birthday',
  'School Event',
  'Corporate Event',
  'Festival',
  'Private Event',
];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Chưa thanh toán',
  partial: 'Đã thanh toán một phần',
  paid: 'Đã thanh toán',
};

/**
 * Exact A5 Landscape dimensions in PDF points (1 mm = 72 / 25.4 pt):
 * 210 mm = 595.27559 pt, 148 mm = 419.52756 pt
 */
export const A5_LANDSCAPE_PT = {
  width: 595.28,
  height: 419.53,
} as const;
