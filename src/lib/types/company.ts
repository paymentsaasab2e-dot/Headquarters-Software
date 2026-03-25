export type SubscriptionStatus = "ACTIVE" | "TRIAL" | "PAST_DUE" | "SUSPENDED" | "CANCELLED";

export interface Company {
    id: string;
    companyName: string;
    workspace: string;
    industry: string;
    country: string;
    companySize: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    plan: string;
    activeModules: string[];
    usersCount: number;
    subscriptionStatus: SubscriptionStatus;
    renewalDate: string;
    createdAt: string;
    healthScore: number;
}
