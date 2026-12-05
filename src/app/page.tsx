'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useInvoicePDF } from '@/hooks/useInvoicePDF';
import { useInvoiceStore } from '@/store/invoice.store';
import { Header } from '@/components/layout/Header';
import { InvoiceForm } from '@/components/invoice/InvoiceForm';
import { InvoicePreview } from '@/components/invoice/InvoicePreview';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function HomePage() {
  const {
    invoice,
    activeTab,
    hasHydrated,
    setActiveTab,
    hydrate,
    updateInvoice,
    createNewInvoice,
  } = useInvoiceStore();

  const [confirmNewOpen, setConfirmNewOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const {
    pdfBlob,
    isGenerating,
    error: pdfError,
    exportError,
    clearExportError,
    exportPdf,
  } = useInvoicePDF({
    invoice,
    enabled: hasHydrated && activeTab === 'preview',
    debounceMs: 300,
  });

  const handleConfirmNewInvoice = () => {
    createNewInvoice();
    clearExportError();
    setConfirmNewOpen(false);
    setActiveTab('form');
  };

  const handleExportPdf = async () => {
    const ok = await exportPdf();
    if (!ok) {
      // Keep user informed with clear error banner
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111]">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          clearExportError();
          setActiveTab(tab);
        }}
        onRequestNewInvoice={() => setConfirmNewOpen(true)}
        onExportPdf={handleExportPdf}
        isExporting={isGenerating}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {exportError ? (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-md border border-[#111111] bg-white px-4 py-3 text-sm text-[#111111]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{exportError}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearExportError}
            >
              Đóng
            </Button>
          </div>
        ) : null}

        <div className={activeTab === 'form' ? 'block' : 'hidden'}>
          <InvoiceForm
            invoice={invoice}
            hasHydrated={hasHydrated}
            onInvoiceChange={updateInvoice}
            onSwitchToPreview={() => {
              clearExportError();
              setActiveTab('preview');
            }}
            onRequestReset={() => setConfirmNewOpen(true)}
            onExportPdf={handleExportPdf}
            isExporting={isGenerating}
          />
        </div>

        {activeTab === 'preview' ? (
          <InvoicePreview
            invoice={invoice}
            pdfBlob={pdfBlob}
            isGenerating={isGenerating}
            pdfError={pdfError}
            onExportPdf={handleExportPdf}
            onBackToForm={() => setActiveTab('form')}
          />
        ) : null}
      </main>

      {/* Confirmation dialog before wiping current draft */}
      <Dialog open={confirmNewOpen} onOpenChange={setConfirmNewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo hóa đơn mới?</DialogTitle>
            <DialogDescription>
              Dữ liệu hóa đơn hiện tại sẽ được xóa khỏi bản nháp và hệ thống sẽ
              cấp mã hóa đơn mới cho ngày hôm nay. Bạn có chắc chắn muốn tiếp
              tục?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmNewOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="default"
              onClick={handleConfirmNewInvoice}
            >
              Xác nhận tạo mới
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
