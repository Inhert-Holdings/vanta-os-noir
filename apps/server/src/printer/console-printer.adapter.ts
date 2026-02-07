import { PrinterAdapter, type InvoicePrintPayload } from "./printer.adapter";

export class ConsolePrinterAdapter implements PrinterAdapter {
  printInvoice(payload: InvoicePrintPayload) {
    console.log("--- VANTA PRINT ---");
    console.log(`Order ${payload.orderId}`);
    if (payload.tableName) {
      console.log(`Table ${payload.tableName}`);
    }
    payload.items.forEach((item) => {
      console.log(`${item.qty}x ${item.name} - $${(item.priceCents / 100).toFixed(2)}`);
    });
    console.log(`TOTAL $${(payload.totalCents / 100).toFixed(2)}`);
    console.log("-------------------");
  }
}
