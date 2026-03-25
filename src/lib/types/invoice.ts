export enum InvoiceStatus {
    DRAFT = "DRAFT",
    SENT = "SENT",
    PAID = "PAID",
    OVERDUE = "OVERDUE",
    VOID = "VOID",
}

export interface InvoiceLineItem {
    id: string;
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface InvoicePaymentRecord {
    id: string;
    amount: number;
    method: "CARD" | "UPI" | "BANK_TRANSFER" | "CASH";
    transactionId?: string;
    notes?: string;
    date: string;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    companyId: string;
    companyName: string;
    plan: string;
    billingCycle: "MONTHLY" | "YEARLY";
    amount: number;
    tax: number;
    taxRate: number;
    discount: number;
    total: number;
    paidAmount: number;
    dueAmount: number;
    issueDate: string;
    dueDate: string;
    paidDate?: string;
    status: InvoiceStatus;
    lineItems: InvoiceLineItem[];
    payments: InvoicePaymentRecord[];
    notes?: string;
}
