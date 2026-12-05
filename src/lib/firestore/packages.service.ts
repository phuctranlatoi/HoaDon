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
import type { ServicePackage } from '@/types/invoice.types';

const PACKAGES_COLLECTION = 'packages';

export type ServicePackageInput = Omit<ServicePackage, 'id' | 'updatedAt'> & {
  id?: string;
};

export async function listPackagesFromFirestore(): Promise<ServicePackage[]> {
  const q = query(collection(db, PACKAGES_COLLECTION), orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Partial<ServicePackage>;
    return {
      id: docSnap.id,
      name: data.name ?? '',
      description: data.description ?? '',
      unit: data.unit ?? 'Gói',
      unitPrice: typeof data.unitPrice === 'number' ? data.unitPrice : 0,
      updatedAt: data.updatedAt ?? '',
    };
  });
}

export async function savePackageToFirestore(
  input: ServicePackageInput,
): Promise<ServicePackage> {
  const targetId = input.id?.trim() || createDocumentId('pkg');
  const record: ServicePackage = {
    id: targetId,
    name: input.name.trim(),
    description: input.description.trim(),
    unit: input.unit.trim() || 'Gói',
    unitPrice: Math.max(0, Math.round(input.unitPrice)),
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, PACKAGES_COLLECTION, targetId), record);
  return record;
}

export async function deletePackageFromFirestore(id: string): Promise<void> {
  await deleteDoc(doc(db, PACKAGES_COLLECTION, id));
}
