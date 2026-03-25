export type SubscriptionStatus = "TRIAL" | "ACTIVE" | "PAST_DUE" | "SUSPENDED" | "CANCELLED";
export type BillingCycle = "MONTHLY" | "YEARLY";
export type PaymentStatus = "SUCCESS" | "FAILED" | "PENDING";

export interface SubInvoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    paidDate?: string;
    status: "PAID" | "UNPAID" | "OVERDUE" | "DRAFT";
}

export interface SubActivityLog {
    id: string;
    type: "PLAN_CHANGE" | "PAYMENT" | "STATUS_CHANGE" | "UPGRADE" | "DOWNGRADE" | "CANCEL" | "RENEWAL" | "NOTE";
    description: string;
    performedBy: string;
    timestamp: string;
}

export interface Subscription {
    id: string;
    companyId: string;
    companyName: string;
    plan: string;
    planId?: string;
    modules: string[];
    addOns: string[];
    usersLimit: number;
    usersUsed: number;
    storageLimit: number; // GB
    storageUsed: number;  // GB
    aiCreditsLimit: number;
    aiCreditsUsed: number;
    whatsappLimit: number;
    whatsappUsed: number;
    billingCycle: BillingCycle;
    amount: number;
    mrr: number; // monthly revenue (yearly converted)
    startDate: string;
    renewalDate: string;
    trialEndDate?: string;
    status: SubscriptionStatus;
    autoRenew: boolean;
    paymentMethod?: string;
    lastPaymentDate?: string;
    lastPaymentStatus?: PaymentStatus;
    invoices: SubInvoice[];
    activityLogs: SubActivityLog[];
    createdAt: string;
}
