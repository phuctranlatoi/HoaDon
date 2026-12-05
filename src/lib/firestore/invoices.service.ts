import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { calculateInvoiceTotals } from '@/lib/calculations';
import { db } from '@/lib/firebase';
import { saveCustomerToFirestore } from '@/lib/firestore/customers.service';
import type { Invoice, SavedInvoiceRecord } from '@/types/invoice.types';

const INVOICES_COLLECTION = 'invoices';

export async function listInvoicesFromFirestore(): Promise<SavedInvoiceRecord[]> {
  const q = query(
    collection(db, INVOICES_COLLECTION),
    orderBy('savedAt', 'desc'),
    limit(100),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Partial<SavedInvoiceRecord>;
    return {
      invoice: data.invoice as Invoice,
      subtotal: typeof data.subtotal === 'number' ? data.subtotal : 0,
      grandTotal: typeof data.grandTotal === 'number' ? data.grandTotal : 0,
      remainingAmount:
        typeof data.remainingAmount === 'number' ? data.remainingAmount : 0,
      paymentStatus: data.paymentStatus ?? 'unpaid',
      savedAt: data.savedAt ?? '',
    };
  });
}

export async function saveInvoiceToFirestore(
  invoice: Invoice,
): Promise<SavedInvoiceRecord> {
  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.discount,
    invoice.deposit,
    invoice.additionalPayment,
  );

  const nowIso = new Date().toISOString();
  const cleanInvoice: Invoice = {
    ...invoice,
    updatedAt: nowIso,
    createdAt: invoice.createdAt || nowIso,
  };

  const record: SavedInvoiceRecord = {
    invoice: cleanInvoice,
    subtotal: totals.subtotal,
    grandTotal: totals.grandTotal,
    remainingAmount: totals.remainingAmount,
    paymentStatus: totals.paymentStatus,
    savedAt: nowIso,
  };

  await setDoc(doc(db, INVOICES_COLLECTION, cleanInvoice.id), record);

  // Best-effort upsert customer profile into customers collection
  if (cleanInvoice.customer.name.trim()) {
    try {
      await saveCustomerToFirestore(cleanInvoice.customer);
    } catch {
      // Do not fail invoice save if secondary customer upsert fails
    }
  }

  return record;
}

export async function deleteInvoiceFromFirestore(id: string): Promise<void> {
  await deleteDoc(doc(db, INVOICES_COLLECTION, id));
}
