'use client';

import React from 'react';
import { PAYMENT_STATUS_LABELS } from '@/constants/invoice.constants';
import { formatVND } from '@/lib/currency';
import { Separator } from '@/components/ui/separator';
import type { Discount, InvoiceTotals } from '@/types/invoice.types';

interface PaymentSummaryProps {
  totals: InvoiceTotals;
  discount: Discount;
  deposit: number;
  additionalPayment: number;
}

export const PaymentSummary: React.FC<PaymentSummaryProps> = ({
  totals,
  discount,
  deposit,
  additionalPayment,
}) => {
  const discountSuffix =
    discount.type === 'percent' && discount.value > 0
      ? ` (${discount.value}%)`
      : '';

  return (
    <div className="space-y-2.5 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
          Tổng hợp thanh toán
        </span>
        <span className="rounded border border-[#111111] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#111111]">
          {PAYMENT_STATUS_LABELS[totals.paymentStatus]}
        </span>
      </div>

      <Separator />

      <div className="space-y-1.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-[#737373]">Tổng tiền dịch vụ</span>
          <span className="font-medium text-[#111111] tabular-nums">
            {formatVND(totals.subtotal)}
          </span>
        </div>

        {totals.discountAmount > 0 ? (
          <div className="flex items-center justify-between">
            <span className="text-[#737373]">Giảm giá{discountSuffix}</span>
            <span className="font-medium text-[#111111] tabular-nums">
              -{formatVND(totals.discountAmount)}
            </span>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-1.5 font-semibold text-[#111111]">
          <span>Tổng thanh toán</span>
          <span className="tabular-nums">{formatVND(totals.grandTotal)}</span>
        </div>

        {deposit > 0 ? (
          <div className="flex items-center justify-between">
            <span className="text-[#737373]">Đã đặt cọc</span>
            <span className="font-medium text-[#111111] tabular-nums">
              -{formatVND(deposit)}
            </span>
          </div>
        ) : null}

        {additionalPayment > 0 ? (
          <div className="flex items-center justify-between">
            <span className="text-[#737373]">Đã thanh toán thêm</span>
            <span className="font-medium text-[#111111] tabular-nums">
              -{formatVND(additionalPayment)}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between rounded border-t-2 border-[#111111] bg-[#F2F2F2] px-3 py-2.5">
        <span className="text-sm font-bold text-[#111111]">
          {totals.paymentStatus === 'paid' ? 'ĐÃ THANH TOÁN' : 'Số tiền còn lại'}
        </span>
        <span className="text-lg font-bold text-[#111111] tabular-nums">
          {formatVND(totals.remainingAmount)}
        </span>
      </div>

      {totals.isOverpaid ? (
        <p className="text-xs font-medium text-[#111111]">
          Lưu ý: Tổng tiền đã thanh toán hiện vượt quá tổng thanh toán. Vui lòng điều chỉnh lại.
        </p>
      ) : null}
    </div>
  );
};
