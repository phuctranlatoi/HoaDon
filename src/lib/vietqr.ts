import QRCode from 'qrcode';
import { SHOP_CONFIG } from '@/config/shop.config';

function formatTLV(tag: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

/**
 * CRC-16/CCITT-FALSE (polynomial 0x1021, init 0xFFFF) required by EMVCo / VietQR.
 */
export function crc16CCITT(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Strip Vietnamese diacritics and non-ASCII characters for NAPAS QR transfer note.
 */
export function sanitizeTransferNote(note: string): string {
  return note
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

export interface VietQRParams {
  bankBin: string;
  accountNumber: string;
  amount: number;
  description: string;
}

/**
 * Build a compliant NAPAS 247 VietQR EMVCo payload string, or return null if inputs are invalid.
 */
export function buildVietQRPayload(params: VietQRParams): string | null {
  const bankBin = params.bankBin.trim();
  const accountNumber = params.accountNumber.trim();
  const amount = Math.round(params.amount);

  if (!/^\d{6}$/.test(bankBin)) return null;
  if (!/^[a-zA-Z0-9]{4,24}$/.test(accountNumber)) return null;
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const beneficiaryInfo =
    formatTLV('00', bankBin) + formatTLV('01', accountNumber);
  const consumerAccountInfo =
    formatTLV('00', 'A000000727') +
    formatTLV('01', beneficiaryInfo) +
    formatTLV('02', 'QRIBFTTA');

  const sanitizedDesc = sanitizeTransferNote(params.description);
  const additionalData = sanitizedDesc ? formatTLV('08', sanitizedDesc) : '';

  const payloadWithoutCRC =
    formatTLV('00', '01') +
    formatTLV('01', '12') + // Dynamic QR with exact amount
    formatTLV('38', consumerAccountInfo) +
    formatTLV('53', '704') + // VND currency code
    formatTLV('54', String(amount)) +
    formatTLV('58', 'VN') +
    (additionalData ? formatTLV('62', additionalData) : '') +
    '6304';

  const checksum = crc16CCITT(payloadWithoutCRC);
  return `${payloadWithoutCRC}${checksum}`;
}

/**
 * Generate a crisp monochrome VietQR PNG data URL client-side for preview & PDF embedding.
 */
export async function generateVietQRDataUrl(
  amount: number,
  invoiceNumber: string,
): Promise<string | null> {
  const payload = buildVietQRPayload({
    bankBin: SHOP_CONFIG.bankBin,
    accountNumber: SHOP_CONFIG.accountNumber,
    amount,
    description: invoiceNumber,
  });

  if (!payload) return null;

  try {
    return await QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: {
        dark: '#111111',
        light: '#FFFFFF',
      },
    });
  } catch {
    return null;
  }
}
