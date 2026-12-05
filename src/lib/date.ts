/**
 * Return current date as YYYY-MM-DD in Asia/Ho_Chi_Minh timezone.
 */
export function getTodayInHoChiMinh(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

/**
 * Format YYYY-MM-DD date string to DD/MM/YYYY for Vietnamese display.
 */
export function formatDateVN(dateStr?: string): string {
  if (!dateStr) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Format YYYY-MM-DD date string to YYYYMMDD for invoice numbers.
 */
export function formatDateCompact(dateStr: string): string {
  const cleaned = dateStr.replaceAll('-', '').trim();
  if (/^\d{8}$/.test(cleaned)) {
    return cleaned;
  }
  return getTodayInHoChiMinh().replaceAll('-', '');
}
