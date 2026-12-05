'use client';

import React from 'react';
import {
  Download,
  Loader2,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface InvoiceToolbarProps {
  zoom: number;
  fitWidth: boolean;
  pageCount: number;
  isGenerating: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onToggleFitWidth: () => void;
  onExportPdf: () => void;
}

export const InvoiceToolbar: React.FC<InvoiceToolbarProps> = ({
  zoom,
  fitWidth,
  pageCount,
  isGenerating,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleFitWidth,
  onExportPdf,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E5E5] bg-white px-4 py-2.5">
      {/* Left: Paper size & page info */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#737373]">
        <span className="font-semibold uppercase tracking-wide text-[#111111]">
          Khổ A5 Ngang (210 × 148 mm)
        </span>
        <span aria-hidden="true">•</span>
        <span className="tabular-nums">
          {pageCount > 0 ? `${pageCount} trang` : 'Đang tạo...'}
        </span>
        {isGenerating ? (
          <span className="inline-flex items-center gap-1.5 text-[#111111]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Đang cập nhật PDF...</span>
          </span>
        ) : null}
      </div>

      {/* Right: Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={onZoomOut}
            aria-label="Thu nhỏ"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <button
            type="button"
            onClick={onResetZoom}
            className="min-w-[54px] rounded border border-[#E5E5E5] bg-white px-2 py-1 text-center text-xs font-medium text-[#111111] tabular-nums hover:bg-[#F5F5F5] cursor-pointer"
            title="Đặt lại 100%"
          >
            {fitWidth ? 'Vừa' : `${Math.round(zoom * 100)}%`}
          </button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={onZoomIn}
            aria-label="Phóng to"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={fitWidth ? 'default' : 'outline'}
            size="sm"
            className="h-8 gap-1 px-2.5 text-xs"
            onClick={onToggleFitWidth}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Vừa khung</span>
          </Button>
        </div>

        <Button
          type="button"
          variant="default"
          size="sm"
          className="h-8 gap-1.5"
          onClick={onExportPdf}
          disabled={isGenerating}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Tải PDF</span>
        </Button>
      </div>
    </div>
  );
};
