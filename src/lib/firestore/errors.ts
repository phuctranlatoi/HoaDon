export function formatFirestoreError(err: unknown): string {
  const code =
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string'
      ? (err as { code: string }).code
      : '';

  if (code.includes('permission-denied')) {
    return 'Firestore từ chối quyền truy cập (permission-denied). Vui lòng kiểm tra Firestore Security Rules trong Firebase Console.';
  }

  if (code.includes('unavailable') || code.includes('network')) {
    return 'Không thể kết nối tới Firebase. Vui lòng kiểm tra kết nối mạng.';
  }

  if (code.includes('not-found')) {
    return 'Không tìm thấy dữ liệu trên Firestore.';
  }

  return 'Không thể đồng bộ dữ liệu với Firebase. Vui lòng thử lại.';
}

export function createDocumentId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
