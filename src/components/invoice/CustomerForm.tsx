'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Invoice } from '@/types/invoice.types';

interface CustomerFormProps {
  register: UseFormRegister<Invoice>;
  errors: FieldErrors<Invoice>;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  register,
  errors,
}) => {
  const customerErrors = errors.customer;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin khách hàng</CardTitle>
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
