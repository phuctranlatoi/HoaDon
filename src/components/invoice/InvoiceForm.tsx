'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Download, Eye, Loader2, RotateCcw } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { SHOP_CONFIG } from '@/config/shop.config';
import { calculateInvoiceTotals } from '@/lib/calculations';
import { invoiceSchema } from '@/schemas/invoice.schema';
import { CustomerForm } from '@/components/invoice/CustomerForm';
import { EventForm } from '@/components/invoice/EventForm';
import { PaymentForm } from '@/components/invoice/PaymentForm';
import { ServiceTable } from '@/components/invoice/ServiceTable';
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
import { Textarea } from '@/components/ui/textarea';
import type {
  Invoice,
  SavedCustomer,
  ServicePackage,
} from '@/types/invoice.types';

interface InvoiceFormProps {
  invoice: Invoice;
  hasHydrated: boolean;
  formVersion: number;
  savedCustomers: SavedCustomer[];
  savedPackages: ServicePackage[];
  onInvoiceChange: (next: Invoice) => void;
  onSwitchToPreview: () => void;
  onRequestReset: () => void;
  onExportPdf: () => void;
  isExporting: boolean;
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  invoice,
  hasHydrated,
  formVersion,
  savedCustomers,
  savedPackages,
  onInvoiceChange,
  onSwitchToPreview,
  onRequestReset,
  onExportPdf,
  isExporting,
}) => {
  const {
    register,
    control,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<Invoice>({
    resolver: zodResolver(invoiceSchema),
    mode: 'onChange',
    defaultValues: invoice,
  });

  const skipSyncRef = useRef(false);
  const lastSyncedIdRef = useRef<string>(invoice.id);
  const lastSyncedVersionRef = useRef<number>(formVersion);
  const lastHydratedRef = useRef<boolean>(hasHydrated);

  // Sync RHF when store finishes hydrating, loads from history, or resets to a new invoice
  useEffect(() => {
    const justHydrated = hasHydrated && !lastHydratedRef.current;
    const invoiceSwitched = invoice.id !== lastSyncedIdRef.current;
    const versionBumped = formVersion !== lastSyncedVersionRef.current;

    if (justHydrated || invoiceSwitched || versionBumped) {
      skipSyncRef.current = true;
      reset(invoice);
      lastSyncedIdRef.current = invoice.id;
      lastSyncedVersionRef.current = formVersion;
      lastHydratedRef.current = hasHydrated;
      queueMicrotask(() => {
        skipSyncRef.current = false;
      });
    }
  }, [hasHydrated, formVersion, invoice, reset]);

  const handleSelectSavedCustomer = (customer: SavedCustomer) => {
    setValue('customer.name', customer.name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('customer.phone', customer.phone, { shouldDirty: true });
    setValue('customer.address', customer.address, { shouldDirty: true });
    setValue('customer.email', customer.email, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  // Push user edits back to Zustand store + localStorage
  useEffect(() => {
    const subscription = watch((value) => {
      if (skipSyncRef.current || !hasHydrated) return;
      onInvoiceChange(value as Invoice);
    });
    return () => subscription.unsubscribe();
  }, [watch, hasHydrated, onInvoiceChange]);

  const watchedItems = useWatch({ control, name: 'items' }) ?? invoice.items;
  const watchedDiscount =
    useWatch({ control, name: 'discount' }) ?? invoice.discount;
  const watchedDeposit = useWatch({ control, name: 'deposit' }) ?? 0;
  const watchedAdditional =
    useWatch({ control, name: 'additionalPayment' }) ?? 0;

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(
        watchedItems,
        watchedDiscount,
        watchedDeposit,
        watchedAdditional,
      ),
    [watchedItems, watchedDiscount, watchedDeposit, watchedAdditional],
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onExportPdf();
      }}
      className="space-y-5"
      noValidate
    >
      {/* Section A – Thông tin hóa đơn */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin hóa đơn</CardTitle>
          <CardDescription>
            Mã hóa đơn được cấp tự động theo ngày và có thể chỉnh sửa nếu cần.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="invoice-number">
              Mã hóa đơn <span className="text-[#111111]">*</span>
            </Label>
            <Input
              id="invoice-number"
              placeholder="LS-YYYYMMDD-001"
              className="font-medium tabular-nums"
              {...register('invoiceNumber')}
            />
            {errors.invoiceNumber?.message ? (
              <p className="text-xs font-medium text-[#111111]">
                {errors.invoiceNumber.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="issue-date">
              Ngày lập hóa đơn <span className="text-[#111111]">*</span>
            </Label>
            <Input id="issue-date" type="date" {...register('issueDate')} />
            {errors.issueDate?.message ? (
              <p className="text-xs font-medium text-[#111111]">
                {errors.issueDate.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="due-date">Hạn thanh toán</Label>
            <Input id="due-date" type="date" {...register('dueDate')} />
            {errors.dueDate?.message ? (
              <p className="text-xs font-medium text-[#111111]">
                {errors.dueDate.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Section B & C – Thông tin khách hàng & sự kiện */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <CustomerForm
          register={register}
          errors={errors}
          savedCustomers={savedCustomers}
          onSelectCustomer={handleSelectSavedCustomer}
        />
        <EventForm register={register} errors={errors} />
      </div>

      {/* Section D – Danh sách dịch vụ */}
      <ServiceTable
        control={control}
        register={register}
        setValue={setValue}
        errors={errors}
        watchedItems={watchedItems}
        savedPackages={savedPackages}
      />

      {/* Section E – Thanh toán */}
      <PaymentForm
        control={control}
        setValue={setValue}
        errors={errors}
        discount={watchedDiscount}
        deposit={watchedDeposit}
        additionalPayment={watchedAdditional}
        totals={totals}
      />

      {/* Section F – Ghi chú */}
      <Card>
        <CardHeader>
          <CardTitle>Ghi chú</CardTitle>
          <CardDescription>
            Không bắt buộc. Nhập điều khoản thanh toán, lưu ý dịch vụ hoặc yêu cầu đặc biệt.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Label htmlFor="invoice-notes" className="sr-only">
            Ghi chú hóa đơn
          </Label>
          <Textarea
            id="invoice-notes"
            rows={3}
            placeholder="VD: Quý khách vui lòng chuyển khoản phần còn lại trước khi sự kiện kết thúc..."
            {...register('notes')}
          />
          <p className="text-xs text-[#737373]">
            Lời cảm ơn cố định cuối hóa đơn: &ldquo;{SHOP_CONFIG.thankYouMessage}&rdquo;
          </p>
        </CardContent>
      </Card>

      {/* Section G – Các nút thao tác */}
      <div className="flex flex-col-reverse gap-2.5 rounded-md border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={onRequestReset}>
          <RotateCcw className="h-4 w-4" />
          <span>Làm mới</span>
        </Button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button type="button" variant="outline" onClick={onSwitchToPreview}>
            <Eye className="h-4 w-4" />
            <span>Xem trước hóa đơn</span>
          </Button>
          <Button type="submit" variant="default" disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>Xuất PDF</span>
          </Button>
        </div>
      </div>
    </form>
  );
};
