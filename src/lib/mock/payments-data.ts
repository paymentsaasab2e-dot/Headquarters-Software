import { Payment, PaymentMethod } from "../types/payment";
import { mockInvoices } from "./invoices-data";

const successfulPayments: Payment[] = mockInvoices
    .flatMap((invoice) =>
        invoice.payments.map((payment, index) => ({
            id: `${payment.id}-${index}`,
            paymentId: `PAY-${payment.id.toUpperCase()}`,
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            companyId: invoice.companyId,
            companyName: invoice.companyName,
            amount: payment.amount,
            method:
                payment.method === "CARD"
                    ? PaymentMethod.CARD
                    : payment.method === "UPI"
                        ? PaymentMethod.UPI
                        : payment.method === "CASH"
                            ? PaymentMethod.CASH
                            : PaymentMethod.BANK_TRANSFER,
            gateway:
                payment.method === "CARD"
                    ? "Stripe"
                    : payment.method === "UPI"
                        ? "Razorpay"
                        : "Manual",
            transactionId: payment.transactionId || "",
            notes: payment.notes,
            date: payment.date,
            status: "SUCCESS" as const,
        }))
    )
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime());

const overdueInvoice = mockInvoices.find((invoice) => invoice.status === "OVERDUE");
const sentInvoice = mockInvoices.find((invoice) => invoice.status === "SENT");
const paidInvoice = mockInvoices.find((invoice) => invoice.status === "PAID");

const simulatedPayments: Payment[] = [];

if (overdueInvoice) {
    simulatedPayments.push({
        id: "pay-failed-1",
        paymentId: "PAY-FAILED-2041",
        invoiceId: overdueInvoice.id,
        invoiceNumber: overdueInvoice.invoiceNumber,
        companyId: overdueInvoice.companyId,
        companyName: overdueInvoice.companyName,
        amount: overdueInvoice.dueAmount || overdueInvoice.total,
        method: PaymentMethod.CARD,
        gateway: "Stripe",
        transactionId: "pi_live_failed_2041",
        notes: "Card authorization failed after the issuer returned do_not_honor.",
        date: new Date().toISOString().split("T")[0],
        status: "FAILED",
    });
}

if (sentInvoice) {
    simulatedPayments.push({
        id: "pay-pending-1",
        paymentId: "PAY-PENDING-1138",
        invoiceId: sentInvoice.id,
        invoiceNumber: sentInvoice.invoiceNumber,
        companyId: sentInvoice.companyId,
        companyName: sentInvoice.companyName,
        amount: sentInvoice.total,
        method: PaymentMethod.BANK_TRANSFER,
        gateway: "Manual",
        transactionId: "",
        notes: "Awaiting bank reference confirmation from customer finance team.",
        date: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
        status: "PENDING",
    });
}

if (paidInvoice) {
    simulatedPayments.push({
        id: "pay-refunded-1",
        paymentId: "PAY-REFUND-9907",
        invoiceId: paidInvoice.id,
        invoiceNumber: paidInvoice.invoiceNumber,
        companyId: paidInvoice.companyId,
        companyName: paidInvoice.companyName,
        amount: paidInvoice.total,
        method: PaymentMethod.UPI,
        gateway: "Razorpay",
        transactionId: "upi_ref_9907",
        notes: "Refund issued after duplicate payment confirmation.",
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        status: "REFUNDED",
    });
}

export const mockPayments: Payment[] = [...simulatedPayments, ...successfulPayments].sort(
    (left, right) => new Date(right.date).getTime() - new Date(left.date).getTime()
);
