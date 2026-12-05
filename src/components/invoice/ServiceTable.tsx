'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Controller,
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { UNIT_SUGGESTIONS } from '@/constants/invoice.constants';
import { calculateItemTotal } from '@/lib/calculations';
import { formatNumberVN, formatVND, parseNumericInput } from '@/lib/currency';
import { createEmptyItem } from '@/store/invoice.store';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
  Invoice,
  InvoiceItem,
  ServicePackage,
} from '@/types/invoice.types';

interface ServiceTableProps {
  control: Control<Invoice>;
  register: UseFormRegister<Invoice>;
  errors: FieldErrors<Invoice>;
  watchedItems: InvoiceItem[];
  savedPackages: ServicePackage[];
}

export const ServiceTable: React.FC<ServiceTableProps> = ({
  control,
  register,
  errors,
  watchedItems,
  savedPackages,
}) => {
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  });

  const handleAddRow = () => {
    append(createEmptyItem());
  };

  const handlePickPackage = (pkg: ServicePackage) => {
    const newItem: InvoiceItem = {
      ...createEmptyItem(),
      name: pkg.name,
      description: pkg.description,
      unit: pkg.unit || 'Gói',
      unitPrice: pkg.unitPrice,
      quantity: 1,
    };

    const first = watchedItems[0];
    if (
      fields.length === 1 &&
      first &&
      !first.name.trim() &&
      !first.description.trim() &&
      first.unitPrice === 0
    ) {
      update(0, newItem);
      return;
    }

    append(newItem);
  };

  const handlePickPackageForRow = (index: number, pkg: ServicePackage) => {
    const existing = watchedItems[index];
    update(index, {
      id: existing?.id || createEmptyItem().id,
      name: pkg.name,
      description: pkg.description,
      unit: pkg.unit || 'Gói',
      unitPrice: pkg.unitPrice,
      quantity: existing && existing.quantity > 0 ? existing.quantity : 1,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Danh sách dịch vụ</CardTitle>
          <CardDescription>
            Chọn từ gói đã lưu hoặc tự nhập dịch vụ, số lượng và đơn giá tùy chỉnh.
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Chọn gói dịch vụ đã lưu"
            defaultValue=""
            disabled={savedPackages.length === 0}
            onChange={(e) => {
              const picked = savedPackages.find(
                (p) => p.id === e.target.value,
              );
              if (picked) {
                handlePickPackage(picked);
              }
              e.currentTarget.value = '';
            }}
            className="h-9 max-w-[260px] rounded-md border border-[#E5E5E5] bg-white px-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none disabled:bg-[#F5F5F5] disabled:text-[#737373]"
          >
            <option value="" disabled>
              {savedPackages.length > 0
                ? '+ Chọn gói đã lưu...'
                : 'Chưa có gói đã lưu'}
            </option>
            {savedPackages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name} ({formatVND(pkg.unitPrice)})
              </option>
            ))}
          </select>
          <Button type="button" variant="outline" size="sm" onClick={handleAddRow}>
            <Plus className="h-4 w-4" />
            <span>Thêm dịch vụ</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <datalist id="unit-suggestions">
          {UNIT_SUGGESTIONS.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>

        {typeof errors.items?.message === 'string' ? (
          <p className="rounded border border-[#111111] bg-[#F5F5F5] px-3 py-2 text-xs font-medium text-[#111111]">
            {errors.items.message}
          </p>
        ) : null}

                {/* Single responsive tree so each input is registered only once in React Hook Form */ }
                <div className="space-y-3 md:space-y-0 md:overflow-x-auto">
                  {/* Desktop Header */}
                  <div className="hidden md:grid md:grid-cols-[44px_minmax(220px,1fr)_88px_104px_140px_140px_48px] md:items-center md:gap-2 md:border-y md:border-[#E5E5E5] md:bg-[#F2F2F2] md:px-2 md:py-2.5 md:text-xs md:font-semibold md:uppercase md:tracking-wide md:text-[#111111]">
                    <div className="text-center">STT</div>
                    <div className="text-left">Tên dịch vụ &amp; mô tả</div>
                    <div className="text-center">Số lượng</div>
                    <div className="text-center">Đơn vị</div>
                    <div className="text-right">Đơn giá (VND)</div>
                    <div className="text-right">Thành tiền</div>
                    <div className="text-center">Xóa</div>
                  </div>

                      <div className="space-y-3 md:divide-y md:divide-[#E5E5E5] md:space-y-0">
                        {fields.map((field, index) => {
                          const current = watchedItems[index];
                          const lineTotal = calculateItemTotal(
                            current?.quantity ?? 0,
                            current?.unitPrice ?? 0,
                          );
                          const itemError = errors.items?.[index];

                          return (
                <div
                  key={field.id}
                  className="grid grid-cols-2 gap-3 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 md:grid-cols-[44px_minmax(220px,1fr)_88px_104px_140px_140px_48px] md:items-start md:gap-2 md:rounded-none md:border-0 md:bg-transparent md:px-2 md:py-3"
                >
                  {/* Mobile Card Header / Desktop STT */}
                  <div className="col-span-2 flex items-center justify-between border-b border-[#E5E5E5] pb-2 md:col-span-1 md:justify-center md:border-b-0 md:pb-0 md:pt-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#111111] md:hidden">
                      Dịch vụ #{index + 1}
                    </span>
                    <span className="hidden text-xs font-medium text-[#737373] tabular-nums md:inline">
                      {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={fields.length <= 1}
                      onClick={() => remove(index)}
                      aria-label={`Xóa dịch vụ #${index + 1}`}
                      className="md:hidden"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Xóa</span>
                    </Button>
                  </div>

                  {/* Service Name & Description */ }
                  <div className="col-span-2 space-y-1.5 md:col-span-1">
                    {savedPackages.length > 0 ? (
                      <select
                        aria-label={`Chọn gói cho dòng ${index + 1}`}
                        defaultValue=""
                        onChange={(e) => {
                          const picked = savedPackages.find(
                            (p) => p.id === e.target.value,
                          );
                          if (picked) {
                            handlePickPackageForRow(index, picked);
                          }
                          e.currentTarget.value = '';
                        }}
                        className="h-8 w-full rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 text-xs text-[#333333] focus:border-[#111111] focus:outline-none"
                      >
                        <option value="" disabled>
                          Chọn từ gói đã lưu...
                        </option>
                        {savedPackages.map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} — {formatVND(pkg.unitPrice)}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    <Label
                      htmlFor={`service-name-${index}`}
                      className="md:hidden"
                    >
                      Tên dịch vụ *
                    </Label>
                    <Input
                      id={`service-name-${index}`}
                      aria-label={`Tên dịch vụ dòng ${index + 1}`}
                      placeholder="Nhập tên dịch vụ hoặc gói..."
                      {...register(`items.${index}.name`)}
                    />
                    <Label
                      htmlFor={`service-desc-${index}`}
                      className="pt-1 md:hidden"
                    >
                      Mô tả
                    </Label>
                    <Input
                      id={`service-desc-${index}`}
                      aria-label={`Mô tả dịch vụ dòng ${index + 1}`}
                      placeholder="Mô tả chi tiết (không bắt buộc)"
                      className="h-8 text-xs text-[#333333]"
                      {...register(`items.${index}.description`)}
                    />
                    {itemError?.name?.message ? (
                      <p className="text-xs font-medium text-[#111111]">
                        {itemError.name.message}
                      </p>
                    ) : null}
                  </div>

                          {/* Quantity */}
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`service-qty-${index}`}
                              className="md:hidden"
                            >
                              Số lượng
                            </Label>
                            <Controller
                              control={control}
                              name={`items.${index}.quantity`}
                              render={({ field: qtyField }) => (
                                <Input
                                  id={`service-qty-${index}`}
                                  aria-label={`Số lượng dòng ${index + 1}`}
                                  type="number"
                                  min="0.01"
                                  step="any"
                                  className="tabular-nums md:text-center"
                                  value={qtyField.value === 0 ? '' : qtyField.value}
                                  onChange={(e) => {
                                    const next = Number.parseFloat(e.target.value);
                                    qtyField.onChange(Number.isFinite(next) ? next : 0);
                                  }}
                                />
                              )}
                            />
                            {itemError?.quantity?.message ? (
                              <p className="text-xs font-medium text-[#111111]">
                                {itemError.quantity.message}
                              </p>
                            ) : null}
                          </div>

                          {/* Unit */}
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`service-unit-${index}`}
                              className="md:hidden"
                            >
                              Đơn vị tính
                            </Label>
                            <Input
                              id={`service-unit-${index}`}
                              aria-label={`Đơn vị tính dòng ${index + 1}`}
                              list="unit-suggestions"
                              placeholder="Gói"
                              className="md:text-center"
                              {...register(`items.${index}.unit`)}
                            />
                          </div>

                          {/* Unit Price */}
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`service-price-${index}`}
                              className="md:hidden"
                            >
                              Đơn giá (VND)
                            </Label>
                            <Controller
                              control={control}
                              name={`items.${index}.unitPrice`}
                              render={({ field: priceField }) => (
                                <Input
                                  id={`service-price-${index}`}
                                  aria-label={`Đơn giá dòng ${index + 1}`}
                                  inputMode="numeric"
                                  className="text-right tabular-nums"
                                  placeholder="0"
                                  value={
                                    priceField.value > 0
                                      ? formatNumberVN(priceField.value)
                                      : ''
                                  }
                                  onChange={(e) => {
                                    priceField.onChange(parseNumericInput(e.target.value));
                                  }}
                                />
                              )}
                            />
                            {itemError?.unitPrice?.message ? (
                              <p className="text-right text-xs font-medium text-[#111111]">
                                {itemError.unitPrice.message}
                              </p>
                            ) : null}
                          </div>

                              {/* Line Total (read-only) */}
                              <div className="flex flex-col justify-end rounded border border-[#E5E5E5] bg-white px-3 py-1.5 text-right md:border-0 md:bg-transparent md:px-0 md:py-2">
                                <span className="text-[11px] text-[#737373] md:hidden">
                                  Thành tiền
                                </span>
                                <span className="text-sm font-medium text-[#111111] tabular-nums">
                                  {formatVND(lineTotal)}
                            </span>
                          </div>

                          {/* Desktop Delete Button */}
                          <div className="hidden md:flex md:justify-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={fields.length <= 1}
                              onClick={() => remove(index)}
                              aria-label={`Xóa dịch vụ dòng ${index + 1}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                  );
            })}
                </div>
        </div>
          </CardContent>
        </Card>
        );
};
