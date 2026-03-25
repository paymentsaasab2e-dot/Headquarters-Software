export type Status = "active" | "inactive" | "pending" | "cancelled" | "resolved" | "open" | "closed";

export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    role: string;
    createdAt: string;
}

export interface Company {
    id: string;
    name: string;
    domain: string;
    website: string;
    industry: string;
    employees: number;
    status: Status;
    revenue: number;
    createdAt: string;
}

export interface Lead {
    id: string;
    companyName: string;
    contactName: string;
    email: string;
    source: string;
    status: "new" | "contacted" | "qualified" | "lost";
    estimatedValue: number;
    createdAt: string;
}

export interface Subscription {
    id: string;
    companyId: string;
    planId: string;
    status: Status;
    billingPeriod: "monthly" | "yearly";
    currentPeriodStart: string;
    currentPeriodEnd: string;
    amount: number;
}

export interface Invoice {
    id: string;
    companyId: string;
    amount: number;
    status: "paid" | "open" | "overdue" | "void";
    dueDate: string;
    issuedAt: string;
}

export interface Plan {
    id: string;
    name: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
    features: string[];
    isPopular?: boolean;
}

export interface Module {
    id: string;
    name: string;
    description: string;
    status: Status;
    version: string;
}

export interface SupportTicket {
    id: string;
    subject: string;
    companyId: string;
    priority: "low" | "medium" | "high" | "urgent";
    status: "open" | "in_progress" | "resolved" | "closed";
    createdAt: string;
    updatedAt: string;
}

export interface AuditLog {
    id: string;
    userId: string;
    action: string;
    resource: string;
    details: string;
    timestamp: string;
    ipAddress: string;
}
