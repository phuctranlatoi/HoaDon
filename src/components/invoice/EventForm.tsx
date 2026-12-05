'use client';

import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { EVENT_TYPE_SUGGESTIONS } from '@/constants/invoice.constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Invoice } from '@/types/invoice.types';

interface EventFormProps {
  register: UseFormRegister<Invoice>;
  errors: FieldErrors<Invoice>;
}

export const EventForm: React.FC<EventFormProps> = ({ register, errors }) => {
  const eventErrors = errors.event;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin sự kiện</CardTitle>
        <CardDescription>
          Không bắt buộc. Nếu để trống toàn bộ, mục này sẽ tự động ẩn trên hóa đơn PDF.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="event-name">Tên sự kiện</Label>
          <Input
            id="event-name"
            list="event-type-suggestions"
            placeholder="VD: Wedding / Birthday / School Event / Corporate Event..."
            {...register('event.eventName')}
          />
          <datalist id="event-type-suggestions">
            {EVENT_TYPE_SUGGESTIONS.map((type) => (
              <option key={type} value={type} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-date">Ngày tổ chức</Label>
          <Input
            id="event-date"
            type="date"
            {...register('event.eventDate')}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="event-start">Giờ bắt đầu</Label>
            <Input
              id="event-start"
              type="time"
              {...register('event.startTime')}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="event-end">Giờ kết thúc</Label>
            <Input
              id="event-end"
              type="time"
              {...register('event.endTime')}
            />
          </div>
          {eventErrors?.endTime?.message ? (
            <p className="col-span-2 text-xs font-medium text-[#111111]">
              {eventErrors.endTime.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="event-venue">Địa điểm tổ chức</Label>
          <Input
            id="event-venue"
            placeholder="VD: Trung tâm Hội nghị / Nhà hàng..."
            {...register('event.venue')}
          />
        </div>
      </CardContent>
    </Card>
  );
};
