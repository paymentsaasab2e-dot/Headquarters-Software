export enum PaymentMethod {
    CARD = "CARD",
    BANK_TRANSFER = "BANK_TRANSFER",
    UPI = "UPI",
    CASH = "CASH",
    STRIPE = "STRIPE",
    RAZORPAY = "RAZORPAY",
}

export interface Payment {
    id: string;
    paymentId: string;
    invoiceId: string;
    invoiceNumber: string;
    companyId: string;
    companyName: string;
    amount: number;
    method: PaymentMethod;
    gateway: string;
    transactionId: string;
    notes?: string;
    date: string;
    status: "SUCCESS" | "FAILED" | "REFUNDED" | "PENDING";
}
