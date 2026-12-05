'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useInvoicePDF } from '@/hooks/useInvoicePDF';
import {
  deleteCustomerFromFirestore,
  listCustomersFromFirestore,
} from '@/lib/firestore/customers.service';
import { formatFirestoreError } from '@/lib/firestore/errors';
import {
  deleteInvoiceFromFirestore,
  listInvoicesFromFirestore,
  saveInvoiceToFirestore,
} from '@/lib/firestore/invoices.service';
import {
  deletePackageFromFirestore,
  listPackagesFromFirestore,
  savePackageToFirestore,
} from '@/lib/firestore/packages.service';
import { validateInvoice } from '@/schemas/invoice.schema';
import { useInvoiceStore } from '@/store/invoice.store';
import { Header } from '@/components/layout/Header';
import { CatalogManager } from '@/components/invoice/CatalogManager';
import { InvoiceForm } from '@/components/invoice/InvoiceForm';
import { InvoiceHistory } from '@/components/invoice/InvoiceHistory';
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
import type {
  Invoice,
  SavedCustomer,
  SavedInvoiceRecord,
  ServicePackage,
} from '@/types/invoice.types';

export default function HomePage() {
  const {
    invoice,
    activeTab,
    hasHydrated,
    formVersion,
    setActiveTab,
    hydrate,
    updateInvoice,
    loadInvoice,
    createNewInvoice,
  } = useInvoiceStore();

  const [confirmNewOpen, setConfirmNewOpen] = useState(false);

  // Firebase Firestore state
  const [historyRecords, setHistoryRecords] = useState<SavedInvoiceRecord[]>(
    [],
  );
  const [savedCustomers, setSavedCustomers] = useState<SavedCustomer[]>([]);
  const [savedPackages, setSavedPackages] = useState<ServicePackage[]>([]);

  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [isSavingInvoice, setIsSavingInvoice] = useState(false);
  const [saveConfirmed, setSaveConfirmed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const refreshCustomers = useCallback(async () => {
    try {
      const customers = await listCustomersFromFirestore();
      setSavedCustomers(customers);
    } catch {
      // Keep UI resilient if offline
    }
  }, []);

  const refreshPackages = useCallback(async (showErrors = false) => {
    setIsLoadingCatalog(true);
    if (showErrors) setCatalogError(null);
    try {
      const packages = await listPackagesFromFirestore();
      setSavedPackages(packages);
      setCatalogError(null);
    } catch (err) {
      if (showErrors) {
        setCatalogError(formatFirestoreError(err));
      }
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const [records, customers] = await Promise.all([
        listInvoicesFromFirestore(),
        listCustomersFromFirestore(),
      ]);
      setHistoryRecords(records);
      setSavedCustomers(customers);
    } catch (err) {
      setHistoryError(formatFirestoreError(err));
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    let active = true;

    Promise.all([listCustomersFromFirestore(), listPackagesFromFirestore()])
      .then(([customers, packages]) => {
        if (!active) return;
        setSavedCustomers(customers);
        setSavedPackages(packages);
        setCatalogError(null);
      })
      .catch(() => {
        // Keep initial mount silent if Firestore is offline
      });

    listInvoicesFromFirestore()
      .then((records) => {
        if (!active) return;
        setHistoryRecords(records);
        setHistoryError(null);
      })
      .catch((err) => {
        if (!active) return;
        setHistoryError(formatFirestoreError(err));
      });

    return () => {
      active = false;
    };
  }, [hasHydrated]);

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
    setActionError(null);
    setSaveConfirmed(false);
    setConfirmNewOpen(false);
    setActiveTab('form');
  };

  const persistInvoiceAndCustomer = useCallback(
    async (target: Invoice) => {
      const saved = await saveInvoiceToFirestore(target);
      setHistoryRecords((prev) => {
        const rest = prev.filter((r) => r.invoice.id !== saved.invoice.id);
        return [saved, ...rest];
      });
      await refreshCustomers();
      setSaveConfirmed(true);
      setTimeout(() => setSaveConfirmed(false), 2200);
      return saved;
    },
    [refreshCustomers],
  );

  const handleSaveInvoice = async () => {
    const validation = validateInvoice(invoice);
    if (!validation.isValid) {
      setActionError(
        validation.messages[0] ||
          'Vui lòng kiểm tra lại thông tin hóa đơn trước khi lưu.',
      );
      return;
    }

    setActionError(null);
    setIsSavingInvoice(true);
    try {
      await persistInvoiceAndCustomer(invoice);
    } catch (err) {
      setActionError(formatFirestoreError(err));
    } finally {
      setIsSavingInvoice(false);
    }
  };

  const handleExportPdf = async () => {
    setActionError(null);
    const ok = await exportPdf();
    if (!ok) return;

    // Auto-save invoice and extract customer info into Firestore on PDF export/download
    setIsSavingInvoice(true);
    try {
      await persistInvoiceAndCustomer(invoice);
    } catch {
      // Do not interrupt downloaded PDF if offline
    } finally {
      setIsSavingInvoice(false);
    }
  };

  const handleOpenFromHistory = (
    targetInvoice: Invoice,
    targetTab: 'form' | 'preview',
  ) => {
    clearExportError();
    setActionError(null);
    loadInvoice(targetInvoice);
    setActiveTab(targetTab);
  };

  const handleDeleteFromHistory = async (id: string) => {
    await deleteInvoiceFromFirestore(id);
    setHistoryRecords((prev) => prev.filter((r) => r.invoice.id !== id));
  };

  const handleDeleteCustomer = async (id: string) => {
    await deleteCustomerFromFirestore(id);
    setSavedCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUseCustomer = (customer: SavedCustomer) => {
    loadInvoice({
      ...invoice,
      customer: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        email: customer.email,
      },
    });
    setActiveTab('form');
  };

  const handleSavePackage = async (pkg: {
    id?: string;
    name: string;
    description: string;
    unit: string;
    unitPrice: number;
  }) => {
    await savePackageToFirestore(pkg);
    await refreshPackages(true);
  };

  const handleDeletePackage = async (id: string) => {
    await deletePackageFromFirestore(id);
    setSavedPackages((prev) => prev.filter((p) => p.id !== id));
  };

  const bannerMessage = exportError || actionError;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111]">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          clearExportError();
          setActionError(null);
          setActiveTab(tab);
          if (tab === 'history') void refreshHistory();
          if (tab === 'catalog') void refreshPackages(true);
        }}
        onRequestNewInvoice={() => setConfirmNewOpen(true)}
        onSaveInvoice={handleSaveInvoice}
        onExportPdf={handleExportPdf}
        isSaving={isSavingInvoice}
        saveConfirmed={saveConfirmed}
        isExporting={isGenerating}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {bannerMessage ? (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-md border border-[#111111] bg-white px-4 py-3 text-sm text-[#111111]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{bannerMessage}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                clearExportError();
                setActionError(null);
              }}
            >
              Đóng
            </Button>
          </div>
        ) : null}

        <div className={activeTab === 'form' ? 'block' : 'hidden'}>
          <InvoiceForm
            invoice={invoice}
            hasHydrated={hasHydrated}
            formVersion={formVersion}
            savedCustomers={savedCustomers}
            savedPackages={savedPackages}
            onInvoiceChange={updateInvoice}
            onSwitchToPreview={() => {
              clearExportError();
              setActionError(null);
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

        {activeTab === 'history' ? (
          <InvoiceHistory
            records={historyRecords}
            customers={savedCustomers}
            isLoading={isLoadingHistory}
            error={historyError}
            onRefresh={() => void refreshHistory()}
            onOpenInvoice={handleOpenFromHistory}
            onDeleteInvoice={handleDeleteFromHistory}
            onUseCustomer={handleUseCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        ) : null}

        {activeTab === 'catalog' ? (
          <CatalogManager
            packages={savedPackages}
            isLoading={isLoadingCatalog}
            error={catalogError}
            onRefresh={() => void refreshPackages(true)}
            onSavePackage={handleSavePackage}
            onDeletePackage={handleDeletePackage}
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
