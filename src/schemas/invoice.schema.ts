import { z } from 'zod';
import { calculateInvoiceTotals } from '@/lib/calculations';

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên khách hàng hoặc đơn vị.'),
  phone: z.string().trim(),
  address: z.string().trim(),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || z.string().email().safeParse(val).success,
      'Email không đúng định dạng.',
    ),
});

export const eventSchema = z
  .object({
    eventName: z.string().trim(),
    eventDate: z.string().trim(),
    venue: z.string().trim(),
    startTime: z.string().trim(),
    endTime: z.string().trim(),
  })
  .superRefine((val, ctx) => {
    if (val.startTime && val.endTime && val.endTime <= val.startTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'Thời gian kết thúc phải sau thời gian bắt đầu.',
      });
    }
  });

export const invoiceItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Vui lòng nhập tên dịch vụ.'),
  description: z.string(),
  quantity: z
    .number({ invalid_type_error: 'Số lượng phải là số hợp lệ.' })
    .finite('Số lượng không hợp lệ.')
    .gt(0, 'Số lượng phải lớn hơn 0.'),
  unit: z.string().trim(),
  unitPrice: z
    .number({ invalid_type_error: 'Đơn giá phải là số hợp lệ.' })
    .finite('Đơn giá không hợp lệ.')
    .min(0, 'Đơn giá không được âm.'),
});

export const discountSchema = z
  .object({
    type: z.enum(['amount', 'percent']),
    value: z
      .number({ invalid_type_error: 'Giá trị giảm giá không hợp lệ.' })
      .finite('Giá trị giảm giá không hợp lệ.')
      .min(0, 'Giảm giá không được âm.'),
  })
  .superRefine((val, ctx) => {
    if (val.type === 'percent' && val.value > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: 'Giảm giá theo phần trăm phải nằm trong khoảng 0–100%.',
      });
    }
  });

export const invoiceSchema = z
  .object({
    id: z.string().min(1),
    invoiceNumber: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập mã hóa đơn.'),
    issueDate: z
      .string()
      .trim()
      .min(1, 'Vui lòng chọn ngày lập hóa đơn.'),
    dueDate: z.string().trim(),
    customer: customerSchema,
    event: eventSchema,
    items: z
      .array(invoiceItemSchema)
      .min(1, 'Phải có ít nhất một dịch vụ hợp lệ.'),
    discount: discountSchema,
    deposit: z
      .number({ invalid_type_error: 'Tiền đặt cọc phải là số hợp lệ.' })
      .finite('Tiền đặt cọc không hợp lệ.')
      .min(0, 'Tiền đặt cọc không được âm.'),
    additionalPayment: z
      .number({ invalid_type_error: 'Số tiền thanh toán thêm phải là số hợp lệ.' })
      .finite('Số tiền thanh toán thêm không hợp lệ.')
      .min(0, 'Số tiền thanh toán thêm không được âm.'),
    notes: z.string(),
    showPaymentQR: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.dueDate && data.issueDate && data.dueDate < data.issueDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dueDate'],
        message: 'Hạn thanh toán không được trước ngày lập hóa đơn.',
      });
    }

    const subtotal = data.items.reduce(
      (sum, item) => sum + Math.round(item.quantity * item.unitPrice),
      0,
    );

    if (data.discount.type === 'amount' && data.discount.value > subtotal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discount', 'value'],
        message: 'Số tiền giảm giá không được vượt quá tổng tiền dịch vụ.',
      });
    }

    const totals = calculateInvoiceTotals(
      data.items,
      data.discount,
      data.deposit,
      data.additionalPayment,
    );

    if (totals.isOverpaid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['additionalPayment'],
        message: 'Tổng số tiền đã thanh toán không được vượt quá tổng thanh toán.',
      });
    }
  });

export type InvoiceValidationErrors = {
  isValid: boolean;
  messages: string[];
  fieldErrors: Record<string, string>;
};

export function validateInvoice(invoice: unknown): InvoiceValidationErrors {
  const result = invoiceSchema.safeParse(invoice);
  if (result.success) {
    return {
      isValid: true,
      messages: [],
      fieldErrors: {},
    };
  }

  const fieldErrors: Record<string, string> = {};
  const messages: string[] = [];

  for (const issue of result.error.issues) {
    const key = issue.path.join('.');
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
    if (!messages.includes(issue.message)) {
      messages.push(issue.message);
    }
  }

  return {
    isValid: false,
    messages,
    fieldErrors,
  };
}
