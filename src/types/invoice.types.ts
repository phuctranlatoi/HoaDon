export interface ShopConfig {
  readonly name: string;
  readonly address: string;
  readonly country: string;
  readonly bankName: string;
  readonly bankBin: string;
  readonly accountName: string;
  readonly accountNumber: string;
  readonly currency: 'VND';
  readonly thankYouMessage: string;
  readonly tagline: string;
  readonly logoPath: string;
}

export interface Customer {
  name: string;
  phone: string;
  address: string;
  email: string;
}

export interface EventInformation {
  eventName: string;
  eventDate: string;
  venue: string;
  startTime: string;
  endTime: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export type DiscountType = 'amount' | 'percent';

export interface Discount {
  type: DiscountType;
  value: number;
}

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface PaymentInformation {
  discount: Discount;
  deposit: number;
  additionalPayment: number;
  showPaymentQR: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  customer: Customer;
  event: EventInformation;
  items: InvoiceItem[];
  discount: Discount;
  deposit: number;
  additionalPayment: number;
  notes: string;
  showPaymentQR: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  remainingAmount: number;
  isOverpaid: boolean;
  paymentStatus: PaymentStatus;
}

export interface SavedCustomer extends Customer {
  id: string;
  updatedAt: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  unit: string;
  unitPrice: number;
  updatedAt: string;
}

export interface SavedInvoiceRecord {
  invoice: Invoice;
  subtotal: number;
  grandTotal: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  savedAt: string;
}
