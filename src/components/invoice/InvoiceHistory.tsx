'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Eye,
  FolderOpen,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { PAYMENT_STATUS_LABELS } from '@/constants/invoice.constants';
import { formatVND } from '@/lib/currency';
import { formatDateVN } from '@/lib/date';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { Invoice, SavedInvoiceRecord } from '@/types/invoice.types';

interface InvoiceHistoryProps {
  records: SavedInvoiceRecord[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenInvoice: (invoice: Invoice, targetTab: 'form' | 'preview') => void;
  onDeleteInvoice: (id: string) => Promise<void>;
}

export const InvoiceHistory: React.FC<InvoiceHistoryProps> = ({
  records,
  isLoading,
  error,
  onRefresh,
  onOpenInvoice,
  onDeleteInvoice,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<SavedInvoiceRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter((rec) => {
      const inv = rec.invoice;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customer.name.toLowerCase().includes(q) ||
        inv.customer.phone.toLowerCase().includes(q) ||
        inv.event.eventName.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await onDeleteInvoice(pendingDelete.invoice.id);
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Lịch sử hóa đơn (Firebase Firestore)</CardTitle>
            <CardDescription>
              Tìm kiếm, mở lại để chỉnh sửa hoặc xem/tải PDF các hóa đơn đã lưu.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-1.5 self-start sm:self-auto"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>Làm mới danh sách</span>
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#737373]" />
            <Input
              aria-label="Tìm kiếm hóa đơn"
              placeholder="Tìm theo mã hóa đơn, tên khách hàng, SĐT hoặc sự kiện..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-md border border-[#111111] bg-[#FAFAFA] px-4 py-3 text-xs text-[#111111]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {isLoading && records.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#737373]">
              <Loader2 className="h-4 w-4 animate-spin text-[#111111]" />
              <span>Đang tải lịch sử hóa đơn từ Firebase...</span>
            </div>
          ) : null}

          {!isLoading && !error && filtered.length === 0 ? (
            <div className="rounded-md border border-dashed border-[#E5E5E5] py-10 text-center text-sm text-[#737373]">
              {records.length === 0
                ? 'Chưa có hóa đơn nào được lưu trên Firebase. Hãy nhấn "Lưu hóa đơn" ở thanh trên cùng.'
                : 'Không tìm thấy hóa đơn phù hợp với từ khóa.'}
            </div>
          ) : null}

          {/* Desktop Table */}
          {filtered.length > 0 ? (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-y border-[#E5E5E5] bg-[#F2F2F2] text-xs font-semibold uppercase tracking-wide text-[#111111]">
                      <th className="px-3 py-2.5 text-left">Mã hóa đơn</th>
                      <th className="px-3 py-2.5 text-left">Khách hàng</th>
                      <th className="px-3 py-2.5 text-left">Sự kiện</th>
                      <th className="px-3 py-2.5 text-center">Ngày lập</th>
                      <th className="px-3 py-2.5 text-right">Tổng thanh toán</th>
                      <th className="px-3 py-2.5 text-right">Còn lại</th>
                      <th className="px-3 py-2.5 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {filtered.map((rec) => {
                      const inv = rec.invoice;
                      return (
                        <tr key={inv.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-3 py-3 font-semibold text-[#111111] tabular-nums">
                            {inv.invoiceNumber}
                          </td>
                          <td className="px-3 py-3">
                            <div className="font-medium text-[#111111]">
                              {inv.customer.name || '—'}
                            </div>
                            {inv.customer.phone ? (
                              <div className="text-xs text-[#737373]">
                                {inv.customer.phone}
                              </div>
                            ) : null}
                          </td>
                          <td className="px-3 py-3 text-xs text-[#333333]">
                            {inv.event.eventName || '—'}
                          </td>
                          <td className="px-3 py-3 text-center text-xs text-[#333333] tabular-nums">
                            {formatDateVN(inv.issueDate)}
                          </td>
                          <td className="px-3 py-3 text-right font-medium text-[#111111] tabular-nums">
                            {formatVND(rec.grandTotal)}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            <div className="font-semibold text-[#111111]">
                              {formatVND(rec.remainingAmount)}
                            </div>
                            <div className="text-[11px] text-[#737373]">
                              {PAYMENT_STATUS_LABELS[rec.paymentStatus]}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenInvoice(inv, 'form')}
                                title="Mở để chỉnh sửa"
                              >
                                <FolderOpen className="h-3.5 w-3.5" />
                                <span>Mở</span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenInvoice(inv, 'preview')}
                                title="Xem trước PDF"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>PDF</span>
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setPendingDelete(rec)}
                                aria-label={`Xóa hóa đơn ${inv.invoiceNumber}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {filtered.map((rec) => {
                  const inv = rec.invoice;
                  return (
                    <div
                      key={inv.id}
                      className="space-y-2.5 rounded-md border border-[#E5E5E5] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-[#E5E5E5] pb-2">
                        <div>
                          <div className="text-sm font-bold text-[#111111] tabular-nums">
                            {inv.invoiceNumber}
                          </div>
                          <div className="text-xs text-[#737373]">
                            {formatDateVN(inv.issueDate)}
                          </div>
                        </div>
                        <span className="rounded border border-[#E5E5E5] px-2 py-0.5 text-[11px] font-medium text-[#111111]">
                          {PAYMENT_STATUS_LABELS[rec.paymentStatus]}
                        </span>
                      </div>

                      <div className="text-sm font-medium text-[#111111]">
                        {inv.customer.name || '—'}
                      </div>
                      {inv.event.eventName ? (
                        <div className="text-xs text-[#737373]">
                          Sự kiện: {inv.event.eventName}
                        </div>
                      ) : null}

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#737373]">Tổng thanh toán:</span>
                        <span className="font-semibold text-[#111111] tabular-nums">
                          {formatVND(rec.grandTotal)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#737373]">Còn lại:</span>
                        <span className="font-bold text-[#111111] tabular-nums">
                          {formatVND(rec.remainingAmount)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => onOpenInvoice(inv, 'form')}
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          <span>Mở sửa</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => onOpenInvoice(inv, 'preview')}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Xem PDF</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setPendingDelete(rec)}
                          aria-label={`Xóa hóa đơn ${inv.invoiceNumber}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa hóa đơn khỏi lịch sử?</DialogTitle>
            <DialogDescription>
              Hóa đơn{' '}
              <span className="font-semibold text-[#111111]">
                {pendingDelete?.invoice.invoiceNumber}
              </span>{' '}
              sẽ bị xóa vĩnh viễn khỏi Firebase Firestore. Thao tác này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setPendingDelete(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="default"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              <span>Xác nhận xóa</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
