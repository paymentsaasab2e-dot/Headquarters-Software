import { Payment, PaymentMethod } from "../types/payment";
import { mockInvoices } from "./invoices-data";

// Derive payments from invoice payment records
export const mockPayments: Payment[] = mockInvoices
    .flatMap((inv) =>
        inv.payments.map((p, idx) => ({
            id: `${p.id}-${idx}`,
            paymentId: `PAY-${p.id.toUpperCase()}`,
            invoiceId: inv.id,
            invoiceNumber: inv.invoiceNumber,
            companyId: inv.companyId,
            companyName: inv.companyName,
            amount: p.amount,
            method: p.method === "CARD" ? PaymentMethod.CARD
                : p.method === "UPI" ? PaymentMethod.UPI
                : p.method === "CASH" ? PaymentMethod.CASH
                : PaymentMethod.BANK_TRANSFER,
            gateway: p.method === "CARD" ? "Stripe" : p.method === "UPI" ? "Razorpay" : "Manual",
            transactionId: p.transactionId || "",
            notes: p.notes,
            date: p.date,
            status: "SUCCESS" as const,
        }))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
