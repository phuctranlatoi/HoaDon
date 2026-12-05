'use client';

import React, { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import {
  Controller,
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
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
  setValue: UseFormSetValue<Invoice>;
  errors: FieldErrors<Invoice>;
  watchedItems: InvoiceItem[];
  savedPackages: ServicePackage[];
}

export const ServiceTable: React.FC<ServiceTableProps> = ({
  control,
  register,
  setValue,
  errors,
  watchedItems,
  savedPackages,
}) => {
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  });

  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(
    null,
  );
  const [isFiltering, setIsFiltering] = useState(false);

  const handleAddRow = () => {
    append(createEmptyItem());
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
    setIsFiltering(false);
    setOpenDropdownIndex(null);
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Danh sách dịch vụ</CardTitle>
          <CardDescription>
            Nhấn vào ô tên dịch vụ để chọn gói đã lưu từ Firebase hoặc nhập tự do.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAddRow}>
          <Plus className="h-4 w-4" />
          <span>Thêm dịch vụ</span>
        </Button>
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

        {/* Single responsive tree so each input is registered only once in React Hook Form */}
        <div className="space-y-3 md:space-y-0 md:overflow-visible">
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
              const query = (current?.name ?? '').trim().toLowerCase();
              const isExactSavedPackage = savedPackages.some(
                (pkg) => pkg.name.trim().toLowerCase() === query,
              );
              const matchingPackages =
                !isFiltering || query.length === 0 || isExactSavedPackage
                  ? savedPackages
                  : savedPackages.filter(
                      (pkg) =>
                        pkg.name.toLowerCase().includes(query) ||
                        pkg.description.toLowerCase().includes(query),
                    );
              const showDropdown =
                openDropdownIndex === index && matchingPackages.length > 0;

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

                  {/* Service Name (with inline dropdown of saved Firebase packages) & Description */}
                  <div className="col-span-2 space-y-1.5 md:col-span-1">
                    <Label
                      htmlFor={`service-name-${index}`}
                      className="md:hidden"
                    >
                      Tên dịch vụ *
                    </Label>
                    <div className="relative">
                      <Controller
                        control={control}
                        name={`items.${index}.name`}
                        render={({ field: nameField }) => (
                          <div className="relative">
                            <Input
                              id={`service-name-${index}`}
                              aria-label={`Tên dịch vụ dòng ${index + 1}`}
                              autoComplete="off"
                              placeholder={
                                savedPackages.length > 0
                                  ? 'Chọn gói đã lưu hoặc nhập tên dịch vụ...'
                                  : 'Nhập tên dịch vụ hoặc gói...'
                              }
                              className={
                                savedPackages.length > 0 ? 'pr-8' : undefined
                              }
                              value={nameField.value}
                              onFocus={() => {
                                setIsFiltering(false);
                                setOpenDropdownIndex(index);
                              }}
                              onBlur={() => {
                                nameField.onBlur();
                                setTimeout(() => {
                                  setOpenDropdownIndex((prev) =>
                                    prev === index ? null : prev,
                                  );
                                }, 120);
                              }}
                              onChange={(e) => {
                                const nextName = e.target.value;
                                nameField.onChange(nextName);
                                const matchedPkg = savedPackages.find(
                                  (p) =>
                                    p.name.trim().toLowerCase() ===
                                    nextName.trim().toLowerCase(),
                                );
                                setValue(
                                  `items.${index}.description`,
                                  matchedPkg?.description ?? '',
                                  { shouldDirty: true },
                                );
                                setIsFiltering(true);
                                setOpenDropdownIndex(index);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setOpenDropdownIndex(null);
                                }
                              }}
                            />
                            {savedPackages.length > 0 ? (
                              <button
                                type="button"
                                tabIndex={-1}
                                aria-label={`Mở danh sách gói dòng ${index + 1}`}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setIsFiltering(false);
                                  setOpenDropdownIndex((prev) =>
                                    prev === index ? null : index,
                                  );
                                }}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#737373] hover:text-[#111111] cursor-pointer"
                              >
                                <ChevronDown className="h-4 w-4" />
                              </button>
                            ) : null}
                          </div>
                        )}
                      />

                      {showDropdown ? (
                        <div
                          role="listbox"
                          aria-label="Danh sách gói đã lưu"
                          className="absolute left-0 right-0 top-full z-40 mt-1 max-h-60 overflow-y-auto rounded-md border border-[#111111] bg-white shadow-sm"
                        >
                          {matchingPackages.map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              role="option"
                              aria-selected={current?.name === pkg.name}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handlePickPackageForRow(index, pkg);
                              }}
                              className="flex w-full items-start justify-between gap-3 border-b border-[#E5E5E5] px-3 py-2 text-left text-xs last:border-b-0 hover:bg-[#F2F2F2] cursor-pointer"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-[#111111]">
                                  {pkg.name}
                                </div>
                                {pkg.description ? (
                                  <div className="truncate text-[11px] text-[#737373]">
                                    {pkg.description}
                                  </div>
                                ) : null}
                              </div>
                              <span className="shrink-0 font-medium text-[#111111] tabular-nums">
                                {formatVND(pkg.unitPrice)} / {pkg.unit}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <Label
                      htmlFor={`service-desc-${index}`}
                      className="pt-1 md:hidden"
                    >
                      Mô tả
                    </Label>
                    <Input
                      id={`service-desc-${index}`}
                      aria-label={`Mô tả dịch vụ dòng ${index + 1}`}
                      readOnly
                      tabIndex={-1}
                      placeholder="Mô tả tự động theo gói đã chọn"
                      className="h-8 cursor-default bg-[#F5F5F5] text-xs text-[#525252]"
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

        {/* Bottom Add Service Item Button */}
        <Button
          type="button"
          variant="outline"
          onClick={handleAddRow}
          className="w-full border-dashed border-[#D4D4D4] text-[#333333] hover:border-[#111111] hover:text-[#111111]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm dịch vụ</span>
        </Button>
      </CardContent>
    </Card>
  );
};
