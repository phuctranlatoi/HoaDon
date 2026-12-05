import { INVOICE_COUNTER_STORAGE_KEY } from '@/constants/invoice.constants';
import { formatDateCompact, getTodayInHoChiMinh } from '@/lib/date';

interface DailyCounterMap {
  [compactDate: string]: number;
}

function readCounterMap(storage?: Storage): DailyCounterMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(INVOICE_COUNTER_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const result: DailyCounterMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isInteger(v) && v >= 0) {
        result[k] = v;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function writeCounterMap(map: DailyCounterMap, storage?: Storage): void {
  if (!storage) return;
  try {
    storage.setItem(INVOICE_COUNTER_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

/**
 * Format invoice number as LS-YYYYMMDD-001.
 */
export function formatInvoiceNumber(dateStr: string, sequence: number): string {
  const compactDate = formatDateCompact(dateStr);
  const seqStr = String(Math.max(1, sequence)).padStart(3, '0');
  return `LS-${compactDate}-${seqStr}`;
}

/**
 * Generate and increment the daily invoice sequence in localStorage.
 * Should only be called when creating a brand new invoice, never on re-render or edit.
 */
export function generateNextInvoiceNumber(
  dateStr?: string,
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined,
): string {
  const targetDate = dateStr || getTodayInHoChiMinh();
  const compactDate = formatDateCompact(targetDate);
  const map = readCounterMap(storage);
  const nextSeq = (map[compactDate] ?? 0) + 1;
  map[compactDate] = nextSeq;
  writeCounterMap(map, storage);
  return formatInvoiceNumber(targetDate, nextSeq);
}
