'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Invoice, SavedCustomer } from '@/types/invoice.types';

interface CustomerFormProps {
  register: UseFormRegister<Invoice>;
  errors: FieldErrors<Invoice>;
  savedCustomers: SavedCustomer[];
  onSelectCustomer: (customer: SavedCustomer) => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  register,
  errors,
  savedCustomers,
  onSelectCustomer,
}) => {
  const customerErrors = errors.customer;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Thông tin khách hàng</CardTitle>

        {savedCustomers.length > 0 ? (
          <div className="flex items-center gap-2">
            <Label htmlFor="saved-customer-select" className="sr-only">
              Chọn khách hàng đã lưu
            </Label>
            <select
              id="saved-customer-select"
              defaultValue=""
              onChange={(e) => {
                const picked = savedCustomers.find(
                  (c) => c.id === e.target.value,
                );
                if (picked) {
                  onSelectCustomer(picked);
                }
                e.currentTarget.value = '';
              }}
              className="h-8 max-w-[230px] rounded-md border border-[#E5E5E5] bg-white px-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="" disabled>
                Chọn khách hàng đã lưu...
              </option>
              {savedCustomers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.phone ? ` (${c.phone})` : ''}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="customer-name">
            Tên khách hàng / Đơn vị <span className="text-[#111111]">*</span>
          </Label>
          <Input
            id="customer-name"
            placeholder="VD: Nguyễn Văn A / Công ty ABC / Trường THPT..."
            {...register('customer.name')}
          />
          {customerErrors?.name?.message ? (
            <p className="text-xs font-medium text-[#111111]">
              {customerErrors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customer-phone">Số điện thoại</Label>
          <Input
            id="customer-phone"
            type="tel"
            placeholder="VD: 0901 234 567"
            {...register('customer.phone')}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customer-email">Email</Label>
          <Input
            id="customer-email"
            type="email"
            placeholder="VD: khachhang@example.com"
            {...register('customer.email')}
          />
          {customerErrors?.email?.message ? (
            <p className="text-xs font-medium text-[#111111]">
              {customerErrors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="customer-address">Địa chỉ</Label>
          <Input
            id="customer-address"
            placeholder="VD: Cao Lãnh, Đồng Tháp"
            {...register('customer.address')}
          />
        </div>
      </CardContent>
    </Card>
  );
};
