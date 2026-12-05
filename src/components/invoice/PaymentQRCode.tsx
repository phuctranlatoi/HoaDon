'use client';

import React, { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import { SHOP_CONFIG } from '@/config/shop.config';
import { formatVND } from '@/lib/currency';
import { generateVietQRDataUrl } from '@/lib/vietqr';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface PaymentQRCodeProps {
  enabled: boolean;
  onEnabledChange: (checked: boolean) => void;
  remainingAmount: number;
  invoiceNumber: string;
}

export const PaymentQRCode: React.FC<PaymentQRCodeProps> = ({
  enabled,
  onEnabledChange,
  remainingAmount,
  invoiceNumber,
}) => {
  const [qrState, setQrState] = useState<{ key: string; url: string | null }>({
    key: '',
    url: null,
  });
  const isPaid = remainingAmount <= 0;
  const requestKey = `${remainingAmount}-${invoiceNumber}`;

  useEffect(() => {
    if (!enabled || isPaid) return;

    let active = true;
    generateVietQRDataUrl(remainingAmount, invoiceNumber).then((url) => {
      if (active) {
        setQrState({ key: requestKey, url });
      }
    });

    return () => {
      active = false;
    };
  }, [enabled, isPaid, remainingAmount, invoiceNumber, requestKey]);

  const qrUrl = enabled && !isPaid && qrState.key === requestKey ? qrState.url : null;

  return (
    <div className="space-y-3 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-[#111111]" />
          <div>
            <Label htmlFor="show-payment-qr" className="text-sm font-medium text-[#111111]">
              Hiển thị mã QR chuyển khoản trên hóa đơn
            </Label>
            <p className="text-xs text-[#737373]">
              Tạo mã VietQR động theo số tiền còn lại và mã hóa đơn. Tự động ẩn khi đã thanh toán đủ.
            </p>
          </div>
        </div>
        <Switch
          id="show-payment-qr"
          checked={enabled}
          onCheckedChange={onEnabledChange}
        />
      </div>

      {enabled && isPaid ? (
        <p className="text-xs text-[#737373]">
          Hóa đơn đã thanh toán đủ nên mã QR sẽ tự động ẩn trong bản xem trước và PDF.
        </p>
      ) : null}

      {enabled && !isPaid && qrUrl ? (
        <div className="flex items-center gap-3 border-t border-[#E5E5E5] pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt="Mã VietQR thanh toán"
            className="h-20 w-20 rounded border border-[#E5E5E5] bg-white p-1"
          />
          <div className="space-y-0.5 text-xs text-[#333333]">
            <div className="font-semibold text-[#111111]">
              {SHOP_CONFIG.bankName} – {SHOP_CONFIG.accountNumber}
            </div>
            <div>Chủ TK: {SHOP_CONFIG.accountName}</div>
            <div className="tabular-nums">
              Số tiền: <span className="font-semibold text-[#111111]">{formatVND(remainingAmount)}</span>
            </div>
            <div>Nội dung CK: {invoiceNumber}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
