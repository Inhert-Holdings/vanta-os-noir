export interface InvoicePrintPayload {
  orderId: string;
  tableName?: string | null;
  totalCents: number;
  items: { name: string; qty: number; priceCents: number }[];
}

export interface PrinterAdapter {
  printInvoice(payload: InvoicePrintPayload): Promise<void> | void;
}
