'use client';

import { create } from 'zustand';
import { INVOICE_DRAFT_STORAGE_KEY } from '@/constants/invoice.constants';
import { getTodayInHoChiMinh } from '@/lib/date';
import { formatInvoiceNumber, generateNextInvoiceNumber } from '@/lib/invoice-number';
import type { Invoice, InvoiceItem } from '@/types/invoice.types';

export type ActiveTab = 'form' | 'preview' | 'history' | 'catalog';

export function createEmptyItem(): InvoiceItem {
  const randomId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id: randomId,
    name: '',
    description: '',
    quantity: 1,
    unit: 'Gói',
    unitPrice: 0,
  };
}

export function createStaticInitialInvoice(): Invoice {
  const issueDate = '2026-01-01';
  return {
    id: 'draft-initial',
    invoiceNumber: formatInvoiceNumber(issueDate, 1),
    issueDate,
    dueDate: '',
    customer: {
      name: '',
      phone: '',
      address: '',
      email: '',
    },
    event: {
      eventName: '',
      eventDate: '',
      venue: '',
      startTime: '',
      endTime: '',
    },
    items: [
      {
        id: 'item-initial-1',
        name: '',
        description: '',
        quantity: 1,
        unit: 'Gói',
        unitPrice: 0,
      },
    ],
    discount: {
      type: 'amount',
      value: 0,
    },
    deposit: 0,
    additionalPayment: 0,
    notes: '',
    showPaymentQR: false,
    createdAt: '',
    updatedAt: '',
  };
}

export function createFreshInvoice(useCounter = true): Invoice {
  const issueDate = getTodayInHoChiMinh();
  const nowIso = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `inv-${Date.now()}`;

  return {
    id,
    invoiceNumber: useCounter
      ? generateNextInvoiceNumber(issueDate)
      : formatInvoiceNumber(issueDate, 1),
    issueDate,
    dueDate: '',
    customer: {
      name: '',
      phone: '',
      address: '',
      email: '',
    },
    event: {
      eventName: '',
      eventDate: '',
      venue: '',
      startTime: '',
      endTime: '',
    },
    items: [createEmptyItem()],
    discount: {
      type: 'amount',
      value: 0,
    },
    deposit: 0,
    additionalPayment: 0,
    notes: '',
    showPaymentQR: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function asNumber(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

export function parseStoredDraft(raw: string | null): Invoice | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return null;
    if (typeof data.invoiceNumber !== 'string' || typeof data.issueDate !== 'string') {
      return null;
    }
    if (!isRecord(data.customer) || !isRecord(data.event) || !Array.isArray(data.items)) {
      return null;
    }

    const items: InvoiceItem[] = data.items
      .filter(isRecord)
      .map((item, idx) => ({
        id: asString(item.id, `restored-item-${idx}`),
        name: asString(item.name),
        description: asString(item.description),
        quantity: Math.max(0, asNumber(item.quantity, 1)),
        unit: asString(item.unit, 'Gói'),
        unitPrice: Math.max(0, asNumber(item.unitPrice, 0)),
      }));

    const discountRecord = isRecord(data.discount) ? data.discount : {};
    const discountType = discountRecord.type === 'percent' ? 'percent' : 'amount';

    return {
      id: asString(data.id, `inv-${Date.now()}`),
      invoiceNumber: asString(data.invoiceNumber),
      issueDate: asString(data.issueDate, getTodayInHoChiMinh()),
      dueDate: asString(data.dueDate),
      customer: {
        name: asString(data.customer.name),
        phone: asString(data.customer.phone),
        address: asString(data.customer.address),
        email: asString(data.customer.email),
      },
      event: {
        eventName: asString(data.event.eventName),
        eventDate: asString(data.event.eventDate),
        venue: asString(data.event.venue),
        startTime: asString(data.event.startTime),
        endTime: asString(data.event.endTime),
      },
      items: items.length > 0 ? items : [createEmptyItem()],
      discount: {
        type: discountType,
        value: Math.max(0, asNumber(discountRecord.value, 0)),
      },
      deposit: Math.max(0, asNumber(data.deposit, 0)),
      additionalPayment: Math.max(0, asNumber(data.additionalPayment, 0)),
      notes: asString(data.notes),
      showPaymentQR: typeof data.showPaymentQR === 'boolean' ? data.showPaymentQR : true,
      createdAt: asString(data.createdAt, new Date().toISOString()),
      updatedAt: asString(data.updatedAt, new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

function persistDraft(invoice: Invoice): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INVOICE_DRAFT_STORAGE_KEY, JSON.stringify(invoice));
  } catch {
    // Ignore storage unavailable or quota errors
  }
}

interface InvoiceStoreState {
  invoice: Invoice;
  activeTab: ActiveTab;
  hasHydrated: boolean;
  formVersion: number;
  setActiveTab: (tab: ActiveTab) => void;
  hydrate: () => void;
  updateInvoice: (next: Invoice) => void;
  loadInvoice: (next: Invoice) => void;
  toggleShowPaymentQR: (show: boolean) => void;
  createNewInvoice: () => Invoice;
}

export const useInvoiceStore = create<InvoiceStoreState>((set, get) => ({
  invoice: createStaticInitialInvoice(),
  activeTab: 'form',
  hasHydrated: false,
  formVersion: 0,

  setActiveTab: (tab) => set({ activeTab: tab }),

  hydrate: () => {
    if (get().hasHydrated || typeof window === 'undefined') return;

    let restored: Invoice | null = null;
    try {
      const raw = window.localStorage.getItem(INVOICE_DRAFT_STORAGE_KEY);
      restored = parseStoredDraft(raw);
    } catch {
      restored = null;
    }

    if (restored) {
      set({ invoice: restored, hasHydrated: true });
      return;
    }

    const fresh = createFreshInvoice(true);
    persistDraft(fresh);
    set((state) => ({
      invoice: fresh,
      hasHydrated: true,
      formVersion: state.formVersion + 1,
    }));
  },

  updateInvoice: (next) => {
    const stamped: Invoice = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    set({ invoice: stamped });
    if (get().hasHydrated) {
      persistDraft(stamped);
    }
  },

  loadInvoice: (next) => {
    const cloned: Invoice = {
      ...next,
      customer: { ...next.customer },
      event: { ...next.event },
      items: next.items.map((item) => ({ ...item })),
      discount: { ...next.discount },
    };
    set((state) => ({
      invoice: cloned,
      formVersion: state.formVersion + 1,
    }));
    persistDraft(cloned);
  },

  toggleShowPaymentQR: (show) => {
    const current = get().invoice;
    const stamped: Invoice = {
      ...current,
      showPaymentQR: show,
      updatedAt: new Date().toISOString(),
    };
    set({ invoice: stamped });
    if (get().hasHydrated) {
      persistDraft(stamped);
    }
  },

  createNewInvoice: () => {
    const fresh = createFreshInvoice(true);
    set((state) => ({
      invoice: fresh,
      formVersion: state.formVersion + 1,
    }));
    persistDraft(fresh);
    return fresh;
  },
}));
