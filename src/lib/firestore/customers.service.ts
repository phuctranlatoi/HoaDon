import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { createDocumentId } from '@/lib/firestore/errors';
import type { SavedCustomer } from '@/types/invoice.types';

const CUSTOMERS_COLLECTION = 'customers';

export type CustomerInput = Omit<SavedCustomer, 'id' | 'updatedAt'> & {
  id?: string;
};

export async function listCustomersFromFirestore(): Promise<SavedCustomer[]> {
  const q = query(
    collection(db, CUSTOMERS_COLLECTION),
    orderBy('updatedAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Partial<SavedCustomer>;
    return {
      id: docSnap.id,
      name: data.name ?? '',
      phone: data.phone ?? '',
      address: data.address ?? '',
      email: data.email ?? '',
      updatedAt: data.updatedAt ?? '',
    };
  });
}

export async function saveCustomerToFirestore(
  input: CustomerInput,
): Promise<SavedCustomer> {
  const normalizedName = input.name.trim();
  const normalizedPhone = input.phone.trim();
  let targetId = input.id?.trim() || '';

  // Deduplicate by phone or exact case-insensitive name when creating without an explicit id
  if (!targetId) {
    const existing = await listCustomersFromFirestore();
    const matched = existing.find((c) => {
      if (normalizedPhone && c.phone.trim() === normalizedPhone) {
        return true;
      }
      return (
        normalizedName.length > 0 &&
        c.name.trim().toLowerCase() === normalizedName.toLowerCase()
      );
    });
    targetId = matched?.id ?? createDocumentId('cust');
  }

  const record: SavedCustomer = {
    id: targetId,
    name: normalizedName,
    phone: normalizedPhone,
    address: input.address.trim(),
    email: input.email.trim(),
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, CUSTOMERS_COLLECTION, targetId), record);
  return record;
}

export async function deleteCustomerFromFirestore(id: string): Promise<void> {
  await deleteDoc(doc(db, CUSTOMERS_COLLECTION, id));
}
