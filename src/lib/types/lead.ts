export type LeadStage =
    | "NEW"
    | "CONTACTED"
    | "DEMO_SCHEDULED"
    | "PROPOSAL_SENT"
    | "NEGOTIATION"
    | "CLOSED_WON"
    | "CLOSED_LOST";

export type LeadStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export interface Lead {
    id: string;
    leadName: string;
    companyName: string;
    email: string;
    phone: string;
    industry: string;
    country: string;
    expectedUsers: number;
    interestedModules: string[];
    leadSource: string;
    owner: string;
    stage: LeadStage;
    status: LeadStatus;
    nextFollowUp: string;
    createdAt: string;
    dealValue: number;
}
