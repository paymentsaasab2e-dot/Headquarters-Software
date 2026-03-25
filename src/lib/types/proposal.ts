
export type ProposalStatus = "DRAFT" | "SENT" | "VIEWED" | "APPROVED" | "REJECTED" | "EXPIRED";
export type BillingCycle = "MONTHLY" | "YEARLY";

export interface Proposal {
    id: string;
    proposalNumber: string;
    companyName: string;
    dealId: string;
    plan: string;
    modules: string[];
    usersCount: number;
    billingCycle: BillingCycle;
    amount: number;
    discount: number;
    tax: number;
    total: number;
    validUntil: string;
    status: ProposalStatus;
    createdAt: string;
    createdBy: string;
}
