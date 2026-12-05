import React from 'react';
import {
  Document,
  type DocumentProps,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { SHOP_CONFIG } from '@/config/shop.config';
import { A5_LANDSCAPE_PT } from '@/constants/invoice.constants';
import { calculateInvoiceTotals, calculateItemTotal } from '@/lib/calculations';
import { formatVND } from '@/lib/currency';
import { formatDateVN } from '@/lib/date';
import type { Invoice } from '@/types/invoice.types';

let fontsRegistered = false;

function resolvePublicAsset(relativePath: string): string {
  const clean = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/${clean}`;
  }
  const cwd = typeof process !== 'undefined' ? process.cwd().replace(/\\/g, '/') : '';
  return `${cwd}/public/${clean}`;
}

export function ensurePdfFontsRegistered(): void {
  if (fontsRegistered) return;
  fontsRegistered = true;

  Font.register({
    family: 'BeVietnamPro',
    fonts: [
      { src: resolvePublicAsset('/fonts/BeVietnamPro-Regular.ttf'), fontWeight: 400 },
      { src: resolvePublicAsset('/fonts/BeVietnamPro-Medium.ttf'), fontWeight: 500 },
      { src: resolvePublicAsset('/fonts/BeVietnamPro-SemiBold.ttf'), fontWeight: 600 },
      { src: resolvePublicAsset('/fonts/BeVietnamPro-Bold.ttf'), fontWeight: 700 },
      {
        src: resolvePublicAsset('/fonts/BeVietnamPro-Italic.ttf'),
        fontWeight: 400,
        fontStyle: 'italic',
      },
    ],
  });

  Font.registerHyphenationCallback((word) => [word]);
}

const styles = StyleSheet.create({
  page: {
    fontFamily: 'BeVietnamPro',
    fontSize: 8.2,
    color: '#111111',
    backgroundColor: '#FFFFFF',
    paddingTop: 14,
    paddingHorizontal: 22,
    paddingBottom: 26,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 6,
    borderBottomWidth: 0.75,
    borderBottomColor: '#E5E5E5',
    marginBottom: 6,
  },
  brandBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    maxWidth: '54%',
  },
  logo: {
    width: 45,
    height: 30,
    objectFit: 'contain',
  },
  brandTextWrap: {
    flexDirection: 'column',
  },
  brandName: {
    fontSize: 11,
    fontWeight: 700,
    color: '#111111',
  },
  brandAddress: {
    fontSize: 7.3,
    fontWeight: 400,
    color: '#737373',
    marginTop: 2,
  },
  bankBlock: {
    alignItems: 'flex-end',
    maxWidth: '44%',
  },
  bankHeading: {
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: '#111111',
    marginBottom: 2,
  },
  bankLine: {
    fontSize: 7.3,
    color: '#333333',
    textAlign: 'right',
    marginBottom: 1.5,
  },
  bankStrong: {
    fontWeight: 600,
    color: '#111111',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  titleMain: {
    fontSize: 12.2,
    fontWeight: 700,
    letterSpacing: 0.8,
    color: '#111111',
  },
  titleSub: {
    fontSize: 6.8,
    fontWeight: 500,
    letterSpacing: 1.5,
    color: '#737373',
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 6,
  },
  customerCol: {
    flex: 1.25,
  },
  metaCol: {
    flex: 0.95,
    alignItems: 'flex-end',
  },
  sectionLabel: {
    fontSize: 6.8,
    fontWeight: 700,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#737373',
    marginBottom: 2.5,
  },
  customerName: {
    fontSize: 9.3,
    fontWeight: 700,
    color: '#111111',
    marginBottom: 2,
  },
  infoText: {
    fontSize: 7.6,
    color: '#333333',
    marginBottom: 1.8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    marginBottom: 2,
  },
  metaLabel: {
    fontSize: 7.6,
    color: '#737373',
  },
  metaValue: {
    fontSize: 7.8,
    fontWeight: 600,
    color: '#111111',
  },
  eventBox: {
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#E5E5E5',
    paddingHorizontal: 0,
    paddingVertical: 5,
    marginBottom: 6,
  },
  eventLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  eventItem: {
    fontSize: 7.5,
    color: '#333333',
  },
  eventKey: {
    fontWeight: 600,
    color: '#111111',
  },
  table: {
    width: '100%',
    marginBottom: 7,
  },
  tableHeader: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: '#E5E5E5',
    borderBottomWidth: 0.75,
    borderBottomColor: '#111111',
    paddingVertical: 4.5,
    paddingHorizontal: 4,
  },
  tableHeaderText: {
    fontSize: 7.4,
    fontWeight: 700,
    color: '#111111',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5E5',
    paddingVertical: 4.2,
    paddingHorizontal: 5,
    alignItems: 'flex-start',
  },
  colStt: {
    width: '6%',
    textAlign: 'center',
  },
  colName: {
    width: '42%',
    paddingRight: 6,
  },
  colQty: {
    width: '8%',
    textAlign: 'center',
  },
  colUnit: {
    width: '10%',
    textAlign: 'center',
  },
  colPrice: {
    width: '16%',
    textAlign: 'right',
  },
  colTotal: {
    width: '18%',
    textAlign: 'right',
  },
  cellText: {
    fontSize: 7.8,
    color: '#111111',
  },
  serviceName: {
    fontSize: 8.1,
    fontWeight: 600,
    color: '#111111',
  },
  serviceDesc: {
    fontSize: 7,
    color: '#737373',
    marginTop: 1.5,
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 14,
    marginTop: 1,
  },
  leftBottom: {
    flex: 1.15,
    flexDirection: 'column',
    gap: 5,
  },
  notesBox: {
    flexDirection: 'column',
  },
  notesText: {
    fontSize: 7.3,
    color: '#333333',
    lineHeight: 1.4,
  },
  summaryCol: {
    width: '44%',
    flexDirection: 'column',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 1.8,
  },
  summaryLabel: {
    fontSize: 7.7,
    color: '#525252',
  },
  summaryValue: {
    fontSize: 7.7,
    fontWeight: 500,
    color: '#111111',
    textAlign: 'right',
  },
  summaryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2.5,
    borderTopWidth: 0.75,
    borderTopColor: '#D4D4D4',
    marginTop: 1.5,
  },
  summaryTotalLabel: {
    fontSize: 8,
    fontWeight: 600,
    color: '#111111',
  },
  summaryTotalValue: {
    fontSize: 8.2,
    fontWeight: 700,
    color: '#111111',
    textAlign: 'right',
  },
  remainingBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.75,
    borderTopColor: '#111111',
    paddingHorizontal: 0,
    paddingTop: 5,
    paddingBottom: 2,
    marginTop: 3,
  },
  remainingLabel: {
    fontSize: 8.4,
    fontWeight: 700,
    color: '#111111',
  },
  remainingValue: {
    fontSize: 9.8,
    fontWeight: 700,
    color: '#111111',
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 9,
    left: 22,
    right: 22,
    borderTopWidth: 0.75,
    borderTopColor: '#D4D4D4',
    paddingTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  footerLeft: {
    flex: 1,
    flexDirection: 'column',
    paddingRight: 80,
  },
  thankYouText: {
    fontSize: 7.3,
    fontWeight: 600,
    color: '#111111',
  },
  taglineText: {
    fontSize: 6.6,
    color: '#737373',
    marginTop: 1.5,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 10,
    right: 22,
    width: 84,
    fontSize: 7,
    color: '#737373',
    textAlign: 'right',
  },
});

export interface InvoicePDFProps {
  invoice: Invoice;
  qrDataUrl?: string | null;
  logoSrc?: string;
}

export const InvoicePDF: React.FC<InvoicePDFProps> = (props) =>
  buildInvoicePdfDocument(props);

export function buildInvoicePdfDocument({
  invoice,
  logoSrc,
}: InvoicePDFProps): React.ReactElement<DocumentProps> {
  ensurePdfFontsRegistered();

  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.discount,
    invoice.deposit,
    invoice.additionalPayment,
  );

  const resolvedLogoSrc = logoSrc || resolvePublicAsset(SHOP_CONFIG.logoPath);

  const hasCustomerInfo = Boolean(
    invoice.customer.name.trim() ||
    invoice.customer.phone.trim() ||
    invoice.customer.address.trim() ||
    invoice.customer.email.trim(),
  );

  const hasEventInfo = Boolean(
    invoice.event.eventName.trim() ||
    invoice.event.eventDate.trim() ||
    invoice.event.venue.trim() ||
    invoice.event.startTime.trim() ||
    invoice.event.endTime.trim(),
  );

  const eventTimeLabel =
    invoice.event.startTime && invoice.event.endTime
      ? `${invoice.event.startTime} – ${invoice.event.endTime}`
      : invoice.event.startTime || invoice.event.endTime;

  const visibleItems = invoice.items.filter(
    (item) => item.name.trim() || item.unitPrice > 0 || item.description.trim(),
  );
  const rowsToRender = visibleItems.length > 0 ? visibleItems : invoice.items;

  const discountSuffix =
    invoice.discount.type === 'percent' && invoice.discount.value > 0
      ? ` (${invoice.discount.value}%)`
      : '';

  return (
    <Document
      title={`Hóa đơn ${invoice.invoiceNumber} - ${SHOP_CONFIG.name}`}
      author={SHOP_CONFIG.name}
      subject="Hóa đơn thanh toán dịch vụ"
    >
      <Page
        size={{ width: A5_LANDSCAPE_PT.width, height: A5_LANDSCAPE_PT.height }}
        style={styles.page}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandBlock}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={resolvedLogoSrc} style={styles.logo} />
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandName}>{SHOP_CONFIG.name}</Text>
              <Text style={styles.brandAddress}>{SHOP_CONFIG.address}</Text>
            </View>
          </View>

          <View style={styles.bankBlock}>
            <Text style={styles.bankHeading}>Thông tin thanh toán</Text>
            <Text style={styles.bankLine}>
              Ngân hàng: <Text style={styles.bankStrong}>{SHOP_CONFIG.bankName}</Text>
            </Text>
            <Text style={styles.bankLine}>
              Chủ tài khoản: <Text style={styles.bankStrong}>{SHOP_CONFIG.accountName}</Text>
            </Text>
            <Text style={styles.bankLine}>
              Số tài khoản: <Text style={styles.bankStrong}>{SHOP_CONFIG.accountNumber}</Text>
            </Text>
          </View>
        </View>

        {/* Title */}
        <View style={styles.titleRow}>
          <Text style={styles.titleMain}>HÓA ĐƠN THANH TOÁN</Text>
          <Text style={styles.titleSub}>SERVICE INVOICE</Text>
        </View>

        {/* Customer & Invoice Info */}
        <View style={styles.infoGrid}>
          <View style={styles.customerCol}>
            {hasCustomerInfo ? (
              <>
                <Text style={styles.sectionLabel}>Thông tin khách hàng</Text>
                {invoice.customer.name.trim() ? (
                  <Text style={styles.customerName}>{invoice.customer.name.trim()}</Text>
                ) : null}
                {invoice.customer.phone.trim() ? (
                  <Text style={styles.infoText}>SĐT: {invoice.customer.phone.trim()}</Text>
                ) : null}
                {invoice.customer.address.trim() ? (
                  <Text style={styles.infoText}>Địa chỉ: {invoice.customer.address.trim()}</Text>
                ) : null}
                {invoice.customer.email.trim() ? (
                  <Text style={styles.infoText}>Email: {invoice.customer.email.trim()}</Text>
                ) : null}
              </>
            ) : null}
          </View>

          <View style={styles.metaCol}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Mã hóa đơn:</Text>
              <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Ngày lập hóa đơn:</Text>
              <Text style={styles.metaValue}>{formatDateVN(invoice.issueDate)}</Text>
            </View>
            {invoice.dueDate ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Hạn thanh toán:</Text>
                <Text style={styles.metaValue}>{formatDateVN(invoice.dueDate)}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Event Info (hidden completely if all fields are empty) */}
        {hasEventInfo ? (
          <View style={styles.eventBox}>
            <Text style={styles.sectionLabel}>Thông tin sự kiện</Text>
            <View style={styles.eventLine}>
              {invoice.event.eventName.trim() ? (
                <Text style={styles.eventItem}>
                  <Text style={styles.eventKey}>Sự kiện: </Text>
                  {invoice.event.eventName.trim()}
                </Text>
              ) : null}
              {invoice.event.eventDate ? (
                <Text style={styles.eventItem}>
                  <Text style={styles.eventKey}>Ngày: </Text>
                  {formatDateVN(invoice.event.eventDate)}
                </Text>
              ) : null}
              {eventTimeLabel ? (
                <Text style={styles.eventItem}>
                  <Text style={styles.eventKey}>Thời gian: </Text>
                  {eventTimeLabel}
                </Text>
              ) : null}
              {invoice.event.venue.trim() ? (
                <Text style={styles.eventItem}>
                  <Text style={styles.eventKey}>Địa điểm: </Text>
                  {invoice.event.venue.trim()}
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* Service Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader} fixed>
            <Text style={[styles.tableHeaderText, styles.colStt]}>STT</Text>
            <Text style={[styles.tableHeaderText, styles.colName]}>Nội dung dịch vụ</Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>SL</Text>
            <Text style={[styles.tableHeaderText, styles.colUnit]}>ĐVT</Text>
            <Text style={[styles.tableHeaderText, styles.colPrice]}>Đơn giá</Text>
            <Text style={[styles.tableHeaderText, styles.colTotal]}>Thành tiền</Text>
          </View>

          {rowsToRender.map((item, index) => {
            const lineTotal = calculateItemTotal(item.quantity, item.unitPrice);
            return (
              <View key={item.id} style={styles.tableRow} wrap={false}>
                <Text style={[styles.cellText, styles.colStt]}>{index + 1}</Text>
                <View style={styles.colName}>
                  <Text style={styles.serviceName}>{item.name.trim()}</Text>
                  {item.description.trim() ? (
                    <Text style={styles.serviceDesc}>{item.description.trim()}</Text>
                  ) : null}
                </View>
                <Text style={[styles.cellText, styles.colQty]}>{item.quantity}</Text>
                <Text style={[styles.cellText, styles.colUnit]}>{item.unit.trim()}</Text>
                <Text style={[styles.cellText, styles.colPrice]}>
                  {formatVND(item.unitPrice)}
                </Text>
                <Text style={[styles.cellText, styles.colTotal]}>
                  {formatVND(lineTotal)}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Bottom Notes and Payment Summary */}
        <View style={styles.bottomSection} wrap={false}>
          <View style={styles.leftBottom}>
            {invoice.notes.trim() ? (
              <View style={styles.notesBox}>
                <Text style={styles.sectionLabel}>Ghi chú</Text>
                <Text style={styles.notesText}>{invoice.notes.trim()}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.summaryCol}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng tiền dịch vụ</Text>
              <Text style={styles.summaryValue}>{formatVND(totals.subtotal)}</Text>
            </View>

            {totals.discountAmount > 0 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Giảm giá{discountSuffix}</Text>
                <Text style={styles.summaryValue}>
                  -{formatVND(totals.discountAmount)}
                </Text>
              </View>
            ) : null}

            <View style={styles.summaryTotalRow}>
              <Text style={styles.summaryTotalLabel}>Tổng thanh toán</Text>
              <Text style={styles.summaryTotalValue}>
                {formatVND(totals.grandTotal)}
              </Text>
            </View>

            {invoice.deposit > 0 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Đã đặt cọc</Text>
                <Text style={styles.summaryValue}>-{formatVND(invoice.deposit)}</Text>
              </View>
            ) : null}

            {invoice.additionalPayment > 0 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Đã thanh toán thêm</Text>
                <Text style={styles.summaryValue}>
                  -{formatVND(invoice.additionalPayment)}
                </Text>
              </View>
            ) : null}

            <View style={styles.remainingBox}>
              {totals.paymentStatus === 'paid' ? (
                <>
                  <Text style={styles.remainingLabel}>ĐÃ THANH TOÁN</Text>
                  <Text style={styles.remainingValue}>{formatVND(0)}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.remainingLabel}>Còn phải thanh toán</Text>
                  <Text style={styles.remainingValue}>
                    {formatVND(totals.remainingAmount)}
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <View style={styles.footerLeft}>
            <Text style={styles.thankYouText}>{SHOP_CONFIG.thankYouMessage}</Text>
            <Text style={styles.taglineText}>{SHOP_CONFIG.tagline}</Text>
          </View>
        </View>
        <Text
          fixed
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) => {
            if (typeof totalPages !== 'number') return 'Trang 1 / 1';
            return totalPages > 1 ? `Trang ${pageNumber} / ${totalPages}` : '';
          }}
        />
      </Page>
    </Document>
  );
}
