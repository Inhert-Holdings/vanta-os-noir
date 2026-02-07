import { Injectable } from "@nestjs/common";
import { ConsolePrinterAdapter } from "./console-printer.adapter";
import type { InvoicePrintPayload, PrinterAdapter } from "./printer.adapter";

@Injectable()
export class PrinterService {
  private adapter: PrinterAdapter = new ConsolePrinterAdapter();

  async printInvoice(payload: InvoicePrintPayload) {
    return this.adapter.printInvoice(payload);
  }
}
