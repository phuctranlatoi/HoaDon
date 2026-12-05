'use client';

import React, { useState } from 'react';
import { Check, Download, FilePlus2, Loader2, Save } from 'lucide-react';
import { SHOP_CONFIG } from '@/config/shop.config';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ActiveTab } from '@/store/invoice.store';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onRequestNewInvoice: () => void;
  onSaveInvoice: () => void;
  onExportPdf: () => void;
  isSaving: boolean;
  saveConfirmed: boolean;
  isExporting: boolean;
}

const TABS: ReadonlyArray<{ id: ActiveTab; label: string }> = [
  { id: 'form', label: 'Nhập thông tin' },
  { id: 'preview', label: 'Xem trước hóa đơn' },
  { id: 'history', label: 'Lịch sử hóa đơn' },
  { id: 'catalog', label: 'Khách hàng & Gói' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onRequestNewInvoice,
  onSaveInvoice,
  onExportPdf,
  isSaving,
  saveConfirmed,
  isExporting,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Block */}
        <div className="flex items-center gap-3">
          {!logoFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={SHOP_CONFIG.logoPath}
              alt={SHOP_CONFIG.name}
              className="h-9 w-auto object-contain"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <div className="flex h-9 items-center rounded border border-[#E5E5E5] px-2 text-xs font-bold text-[#111111]">
              LS
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-[#111111] sm:text-base">
              {SHOP_CONFIG.name}
            </span>
            <span className="text-xs text-[#737373]">Invoice Generator</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRequestNewInvoice}
            className="gap-1.5"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Tạo hóa đơn mới</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveInvoice}
            disabled={isSaving}
            className="gap-1.5"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : saveConfirmed ? (
              <Check className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saveConfirmed ? 'Đã lưu' : 'Lưu hóa đơn'}</span>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onExportPdf}
            disabled={isExporting}
            className="gap-1.5"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>Xuất PDF</span>
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <nav
        aria-label="Chuyển chế độ hóa đơn"
        className="mx-auto flex max-w-6xl gap-5 overflow-x-auto border-t border-[#E5E5E5] px-4 sm:gap-6 sm:px-6"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'relative -mb-px shrink-0 border-b-2 py-2.5 text-sm font-medium transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#737373] hover:text-[#111111]',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
