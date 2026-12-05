'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { buildInvoiceFileName, downloadPdfBlob } from '@/lib/pdf';
import { validateInvoice } from '@/schemas/invoice.schema';
import type { Invoice } from '@/types/invoice.types';

interface UseInvoicePDFOptions {
  invoice: Invoice;
  enabled: boolean;
  debounceMs?: number;
}

interface UseInvoicePDFResult {
  pdfBlob: Blob | null;
  isGenerating: boolean;
  error: string | null;
  exportError: string | null;
  clearExportError: () => void;
  exportPdf: () => Promise<boolean>;
}

async function renderInvoicePdfBlob(invoice: Invoice): Promise<Blob> {
  const [{ pdf }, { buildInvoicePdfDocument }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('@/components/invoice/InvoicePDF'),
  ]);

  const doc = buildInvoicePdfDocument({ invoice, qrDataUrl: null });
  return pdf(doc).toBlob();
}

export function useInvoicePDF({
  invoice,
  enabled,
  debounceMs = 300,
}: UseInvoicePDFOptions): UseInvoicePDFResult {
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const generationIdRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const currentId = ++generationIdRef.current;

    const timer = setTimeout(() => {
      if (generationIdRef.current !== currentId) return;
      setIsGenerating(true);
      setError(null);

      renderInvoicePdfBlob(invoice)
        .then((blob) => {
          if (generationIdRef.current !== currentId) return;
          setPdfBlob(blob);
          setIsGenerating(false);
        })
        .catch(() => {
          if (generationIdRef.current !== currentId) return;
          setError('Không thể tạo bản xem trước PDF. Vui lòng thử lại.');
          setIsGenerating(false);
        });
    }, debounceMs);

    return () => {
      clearTimeout(timer);
    };
  }, [invoice, enabled, debounceMs]);

  const clearExportError = useCallback(() => {
    setExportError(null);
  }, []);

  const exportPdf = useCallback(async (): Promise<boolean> => {
    const validation = validateInvoice(invoice);
    if (!validation.isValid) {
      setExportError(
        validation.messages[0] ||
        'Vui lòng kiểm tra lại thông tin hóa đơn trước khi xuất PDF.',
      );
      return false;
    }

    setExportError(null);
    setIsGenerating(true);
    try {
      const blob = await renderInvoicePdfBlob(invoice);
      setPdfBlob(blob);
      const fileName = buildInvoiceFileName(
        invoice.invoiceNumber,
        invoice.customer.name,
      );
      downloadPdfBlob(blob, fileName);
      setIsGenerating(false);
      return true;
    } catch {
      setExportError('Xuất file PDF thất bại. Vui lòng thử lại.');
      setIsGenerating(false);
      return false;
    }
  }, [invoice]);

  return {
    pdfBlob,
    isGenerating,
    error,
    exportError,
    clearExportError,
    exportPdf,
  };
}
