'use client';

import React from 'react';
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from 'react-hook-form';
import { formatNumberVN, parseNumericInput } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { PaymentSummary } from '@/components/invoice/PaymentSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Discount, Invoice, InvoiceTotals } from '@/types/invoice.types';

interface PaymentFormProps {
  control: Control<Invoice>;
  setValue: UseFormSetValue<Invoice>;
  errors: FieldErrors<Invoice>;
  discount: Discount;
  deposit: number;
  additionalPayment: number;
  totals: InvoiceTotals;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  control,
  setValue,
  errors,
  discount,
  deposit,
  additionalPayment,
  totals,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Thanh toán</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Inputs */}
        <div className="space-y-4">
          {/* Discount */}
          <div className="space-y-1.5">
            <Label htmlFor="discount-value">Giảm giá</Label>
            <div className="flex gap-2">
              <div className="inline-flex rounded-md border border-[#E5E5E5] bg-[#F5F5F5] p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setValue('discount.type', 'amount', {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  className={cn(
                    'rounded px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                    discount.type === 'amount'
                      ? 'bg-[#111111] text-white'
                      : 'text-[#737373] hover:text-[#111111]',
                  )}
                >
                  VND
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setValue('discount.type', 'percent', {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  className={cn(
                    'rounded px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                    discount.type === 'percent'
                      ? 'bg-[#111111] text-white'
                      : 'text-[#737373] hover:text-[#111111]',
                  )}
                >
                  %
                </button>
              </div>

              <Controller
                control={control}
                name="discount.value"
                render={({ field }) => (
                  <Input
                    id="discount-value"
                    inputMode={discount.type === 'percent' ? 'decimal' : 'numeric'}
                    className="text-right tabular-nums"
                    placeholder={discount.type === 'percent' ? '0 - 100' : '0'}
                    value={
                      discount.type === 'percent'
                        ? field.value > 0
                          ? String(field.value)
                          : ''
                        : field.value > 0
                          ? formatNumberVN(field.value)
                          : ''
                    }
                    onChange={(e) => {
                      const val = parseNumericInput(
                        e.target.value,
                        discount.type === 'percent',
                      );
                      field.onChange(val);
                    }}
                  />
                )}
              />
            </div>
            {errors.discount?.value?.message ? (
              <p className="text-xs font-medium text-[#111111]">
                {errors.discount.value.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Deposit */}
            <div className="space-y-1.5">
              <Label htmlFor="deposit-input">Số tiền đã đặt cọc (VND)</Label>
              <Controller
                control={control}
                name="deposit"
                render={({ field }) => (
                  <Input
                    id="deposit-input"
                    inputMode="numeric"
                    className="text-right tabular-nums"
                    placeholder="0"
                    value={field.value > 0 ? formatNumberVN(field.value) : ''}
                    onChange={(e) => {
                      field.onChange(parseNumericInput(e.target.value));
                    }}
                  />
                )}
              />
              {errors.deposit?.message ? (
                <p className="text-xs font-medium text-[#111111]">
                  {errors.deposit.message}
                </p>
              ) : null}
            </div>

            {/* Additional Payment */}
            <div className="space-y-1.5">
              <Label htmlFor="additional-payment-input">
                Đã thanh toán thêm (VND)
              </Label>
              <Controller
                control={control}
                name="additionalPayment"
                render={({ field }) => (
                  <Input
                    id="additional-payment-input"
                    inputMode="numeric"
                    className="text-right tabular-nums"
                    placeholder="0"
                    value={field.value > 0 ? formatNumberVN(field.value) : ''}
                    onChange={(e) => {
                      field.onChange(parseNumericInput(e.target.value));
                    }}
                  />
                )}
              />
              {errors.additionalPayment?.message ? (
                <p className="text-xs font-medium text-[#111111]">
                  {errors.additionalPayment.message}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right Live Summary */}
        <div>
          <PaymentSummary
            totals={totals}
            discount={discount}
            deposit={deposit}
            additionalPayment={additionalPayment}
          />
        </div>
      </CardContent>
    </Card>
  );
};
