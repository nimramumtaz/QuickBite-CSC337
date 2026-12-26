import PDFDocument from "pdfkit";
import pino from "pino";
import type { DemoOrder } from "@quickbite/shared";
import type { OrderEvent } from "../infrastructure/event-bus.js";
const log = pino();
export class InvoiceStore {
  private readonly files = new Map<string, Buffer>();
  get(id: string) { return this.files.get(id); }
  async create(order: DemoOrder) {
    if (this.files.has(order.id)) return;
    const pdf = new PDFDocument({ margin: 48 });
    const chunks: Buffer[] = [];
    const result = new Promise<Buffer>((resolve, reject) => {
      pdf.on("data", (chunk: Buffer) => chunks.push(chunk));
      pdf.on("end", () => resolve(Buffer.concat(chunks)));
      pdf.on("error", reject);
    });
    pdf.fontSize(22).text("QuickBite invoice").moveDown();
    pdf.fontSize(11).text("Demo order " + order.id).text(order.restaurantName).moveDown();
    for (const line of order.lines) pdf.text(line.quantity + " x " + line.name + "   Rs " + line.price * line.quantity);
    pdf.moveDown().text("Delivery: Rs " + order.fee).fontSize(15).text("Total: Rs " + order.total).text("Cash on delivery");
    pdf.end(); this.files.set(order.id, await result);
  }
}
export function createEventConsumer(invoices: InvoiceStore) {
  return async (event: OrderEvent) => {
    log.info({ eventId: event.id, kind: event.kind, orderId: event.order.id }, "Event consumed");
    if (event.kind === "order.placed") log.info({ orderId: event.order.id }, "Dispatch requested");
    if (event.kind === "order.delivered") {
      await invoices.create(event.order);
      const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM, to = process.env.DEMO_EMAIL_TO;
      if (key && from && to) {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST", headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": event.id },
          body: JSON.stringify({ from, to: [to], subject: "QuickBite demo invoice", text: "Demo order " + event.order.id + " was delivered. Total Rs " + event.order.total + "." })
        });
        if (!response.ok) throw new Error("Email provider returned " + response.status);
      }
    }
  };
}
