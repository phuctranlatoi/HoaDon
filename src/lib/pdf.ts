/**
 * Convert a Vietnamese text segment into a safe PascalCase/ASCII filename segment
 * (e.g. "Nguyễn Văn A" -> "NguyenVanA").
 */
export function sanitizeFileNameSegment(value: string, joinWords = true): string {
  const ascii = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9\s_-]/g, ' ')
    .trim();

  if (!ascii) return '';

  if (!joinWords) {
    return ascii.replace(/\s+/g, '-');
  }

  return ascii
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

/**
 * Build the required export filename:
 * LeSouvenir_[InvoiceNumber]_[CustomerName].pdf
 */
export function buildInvoiceFileName(
  invoiceNumber: string,
  customerName: string,
): string {
  const safeInvoice = sanitizeFileNameSegment(invoiceNumber, false) || 'HoaDon';
  const safeCustomer = sanitizeFileNameSegment(customerName, true) || 'KhachHang';
  return `LeSouvenir_${safeInvoice}_${safeCustomer}.pdf`;
}

/**
 * Trigger browser download of a generated PDF Blob without opening print dialogs.
 */
export function downloadPdfBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
