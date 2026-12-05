'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { validateInvoice } from '@/schemas/invoice.schema';
import { InvoiceToolbar } from '@/components/invoice/InvoiceToolbar';
import { Button } from '@/components/ui/button';
import type { Invoice } from '@/types/invoice.types';

interface InvoicePreviewProps {
  invoice: Invoice;
  pdfBlob: Blob | null;
  isGenerating: boolean;
  pdfError: string | null;
  onExportPdf: () => void;
  onBackToForm: () => void;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  invoice,
  pdfBlob,
  isGenerating,
  pdfError,
  onExportPdf,
  onBackToForm,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [fitWidth, setFitWidth] = useState(true);
  const [containerWidth, setContainerWidth] = useState(760);
  const [pageCount, setPageCount] = useState(0);
  const [isRenderingCanvas, setIsRenderingCanvas] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const validation = useMemo(() => validateInvoice(invoice), [invoice]);

  // Measure viewport container for responsive fit-width on Desktop / Tablet / Mobile
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      setContainerWidth(Math.max(260, el.clientWidth - 24));
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Render the exact generated PDF Blob using pdfjs-dist so Preview === Downloaded PDF
  useEffect(() => {
    let cancelled = false;
    const host = canvasHostRef.current;
    if (!pdfBlob || !host) return;

    async function renderPages() {
      if (!pdfBlob || !host) return;
      setIsRenderingCanvas(true);
      setRenderError(null);

      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const arrayBuffer = await pdfBlob.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;

        if (cancelled) {
          await pdfDoc.destroy();
          return;
        }

        setPageCount(pdfDoc.numPages);
        host.innerHTML = '';

        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        // Base width ~794px (~96dpi for 210mm A5 Landscape)
        const baseCssWidth = 794;

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) break;

          const unscaledViewport = page.getViewport({ scale: 1 });
          const targetCssWidth = fitWidth
            ? Math.min(baseCssWidth * 1.12, containerWidth)
            : baseCssWidth * zoom;

          const cssScale = targetCssWidth / unscaledViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const wrapper = document.createElement('div');
          wrapper.className =
          'mx-auto overflow-hidden border border-[#E5E5E5] bg-white';
          wrapper.style.width = `${Math.round(unscaledViewport.width * cssScale)}px`;
          wrapper.style.height = `${Math.round(unscaledViewport.height * cssScale)}px`;

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${Math.round(unscaledViewport.width * cssScale)}px`;
          canvas.style.height = `${Math.round(unscaledViewport.height * cssScale)}px`;
          canvas.style.display = 'block';

          const ctx = canvas.getContext('2d');
          if (ctx) {
            await page.render({
              canvas,
              canvasContext: ctx,
              viewport: renderViewport,
            }).promise;
          }

          if (cancelled) break;
          wrapper.appendChild(canvas);
          host.appendChild(wrapper);
        }

        await pdfDoc.destroy();
      } catch {
        if (!cancelled) {
          setRenderError('Không thể hiển thị bản xem trước PDF.');
        }
      } finally {
        if (!cancelled) {
          setIsRenderingCanvas(false);
        }
      }
    }

    renderPages();

    return () => {
      cancelled = true;
    };
  }, [pdfBlob, zoom, fitWidth, containerWidth]);

  const handleZoomIn = () => {
    setFitWidth(false);
    setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))));
  };

  const handleZoomOut = () => {
    setFitWidth(false);
    setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))));
  };

  const handleResetZoom = () => {
    setFitWidth(false);
    setZoom(1);
  };

  return (
    <div className="space-y-4">
      <InvoiceToolbar
        zoom={zoom}
        fitWidth={fitWidth}
        pageCount={pageCount}
        isGenerating={isGenerating || isRenderingCanvas}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
        onToggleFitWidth={() => setFitWidth((prev) => !prev)}
        onExportPdf={onExportPdf}
      />

      {!validation.isValid ? (
        <div className="flex flex-col gap-2 rounded-md border border-[#111111] bg-white px-4 py-3 text-xs text-[#111111] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                Đang xem trước bản nháp chưa hoàn chỉnh:
              </p>
              <p className="text-[#333333]">{validation.messages[0]}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToForm}
            className="shrink-0 gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại chỉnh sửa</span>
          </Button>
        </div>
      ) : null}

      <div
        ref={containerRef}
        className="relative min-h-[360px] overflow-x-auto rounded-md border border-[#E5E5E5] bg-[#F5F5F5] p-3 sm:p-6"
      >
        {(isGenerating || isRenderingCanvas) && !pdfBlob ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 text-sm text-[#737373]">
            <Loader2 className="h-6 w-6 animate-spin text-[#111111]" />
            <span>Đang dựng bản xem trước PDF khổ A5 ngang...</span>
          </div>
        ) : null}

        {pdfError || renderError ? (
          <div className="flex min-h-[260px] items-center justify-center text-sm text-[#111111]">
            {pdfError || renderError}
          </div>
        ) : null}

        <div
          ref={canvasHostRef}
          className="flex flex-col items-center gap-5"
        />
      </div>
    </div>
  );
};
