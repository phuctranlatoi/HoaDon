/**
 * Format an integer VND amount using Vietnamese dot separators (e.g. 1.500.000 đ).
 */
export function formatVND(amount: number): string {
  return `${formatNumberVN(amount)} đ`;
}

/**
 * Format a numeric value without currency suffix using Vietnamese grouping.
 */
export function formatNumberVN(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Parse a numeric input string (strips separators/non-digits except decimal point if needed).
 */
export function parseNumericInput(value: string, allowDecimal = false): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;

  if (allowDecimal) {
    const normalized = trimmed.replaceAll(',', '.').replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}
