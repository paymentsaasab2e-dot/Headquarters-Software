import { Invoice, InvoiceStatus, InvoiceLineItem, InvoicePaymentRecord } from "../types/invoice";

const COMPANIES = [
    { id: "comp-1", name: "Acme Corp", plan: "Enterprise" },
    { id: "comp-2", name: "Globex Inc", plan: "Growth" },
    { id: "comp-3", name: "Soylent Corp", plan: "Starter" },
    { id: "comp-4", name: "Initech", plan: "Growth" },
    { id: "comp-5", name: "Umbrella Corp", plan: "Enterprise" },
    { id: "comp-6", name: "Stark Industries", plan: "Enterprise" },
    { id: "comp-7", name: "Wayne Enterprises", plan: "Growth" },
    { id: "comp-8", name: "Cyberdyne Systems", plan: "Starter" },
    { id: "comp-9", name: "Oscorp", plan: "Growth" },
    { id: "comp-10", name: "Massive Dynamic", plan: "Enterprise" },
];

const PLAN_PRICES: Record<string, { monthly: number; yearly: number }> = {
    Starter: { monthly: 49, yearly: 490 },
    Growth: { monthly: 149, yearly: 1490 },
    Enterprise: { monthly: 499, yearly: 4990 },
};

let invoiceCounter = 1000;

function buildLineItems(plan: string, isYearly: boolean): InvoiceLineItem[] {
    const price = PLAN_PRICES[plan] ?? { monthly: 99, yearly: 990 };
    const basePrice = isYearly ? price.yearly : price.monthly;
    const items: InvoiceLineItem[] = [
        {
            id: `li-1`,
            name: `${plan} Plan — ${isYearly ? "Annual" : "Monthly"} Subscription`,
            description: `Access to all ${plan} features`,
            quantity: 1,
            unitPrice: basePrice,
            total: basePrice,
        },
    ];
    if (Math.random() > 0.6) {
        items.push({
            id: `li-2`,
            name: "Extra User Seats",
            description: "5 additional user seats",
            quantity: 5,
            unitPrice: 4,
            total: 20,
        });
    }
    if (Math.random() > 0.75) {
        items.push({
            id: `li-3`,
            name: "Additional Storage",
            description: "10 GB additional storage",
            quantity: 2,
            unitPrice: 3,
            total: 6,
        });
    }
    return items;
}

const generateInvoices = (): Invoice[] => {
    const invoices: Invoice[] = [];

    for (let i = 1; i <= 30; i++) {
        const company = COMPANIES[i % COMPANIES.length];
        const isYearly = Math.random() > 0.7;
        const lineItems = buildLineItems(company.plan, isYearly);
        const subtotal = lineItems.reduce((s, li) => s + li.total, 0);
        const taxRate = 10;
        const tax = Math.round(subtotal * (taxRate / 100) * 100) / 100;
        const discount = Math.random() > 0.75 ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
        const total = Math.round((subtotal + tax - discount) * 100) / 100;

        const now = new Date();
        const issueDate = new Date(now.getTime() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000);
        const dueDate = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
        const isOverdue = now > dueDate;

        const randStatus = Math.random();
        let status: InvoiceStatus;
        if (randStatus > 0.9) status = isOverdue ? InvoiceStatus.OVERDUE : InvoiceStatus.SENT;
        else if (randStatus > 0.80) status = InvoiceStatus.SENT;
        else if (randStatus > 0.75) status = InvoiceStatus.DRAFT;
        else if (randStatus > 0.70) status = InvoiceStatus.VOID;
        else status = InvoiceStatus.PAID;

        if (isOverdue && status === InvoiceStatus.SENT) status = InvoiceStatus.OVERDUE;

        let paidDate: string | undefined;
        let paidAmount = 0;
        let dueAmount = total;
        const payments: InvoicePaymentRecord[] = [];

        if (status === InvoiceStatus.PAID) {
            paidDate = new Date(issueDate.getTime() + Math.floor(Math.random() * 15) * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
            paidAmount = total;
            dueAmount = 0;
            payments.push({
                id: `pay-${invoiceCounter}`,
                amount: total,
                method: "CARD",
                transactionId: `TXN${Math.random().toString(36).toUpperCase().slice(2, 10)}`,
                date: paidDate,
            });
        } else if (status === InvoiceStatus.OVERDUE && Math.random() > 0.5) {
            // Partially paid
            const partial = Math.round(total * 0.5 * 100) / 100;
            paidAmount = partial;
            dueAmount = Math.round((total - partial) * 100) / 100;
            payments.push({
                id: `pay-${invoiceCounter}-p`,
                amount: partial,
                method: "BANK_TRANSFER",
                transactionId: `TXN${Math.random().toString(36).toUpperCase().slice(2, 10)}`,
                date: issueDate.toISOString().split("T")[0],
            });
        }

        invoices.push({
            id: `inv-${invoiceCounter}`,
            invoiceNumber: `INV-2026-${String(invoiceCounter).padStart(4, "0")}`,
            companyId: company.id,
            companyName: company.name,
            plan: company.plan,
            billingCycle: isYearly ? "YEARLY" : "MONTHLY",
            amount: subtotal,
            taxRate,
            tax,
            discount,
            total,
            paidAmount,
            dueAmount,
            issueDate: issueDate.toISOString().split("T")[0],
            dueDate: dueDate.toISOString().split("T")[0],
            paidDate,
            status,
            lineItems,
            payments,
            notes: Math.random() > 0.7 ? "Payment due within 30 days. Please include invoice number in transfer." : undefined,
        });
        invoiceCounter++;
    }

    return invoices.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
};

export const mockInvoices = generateInvoices();
