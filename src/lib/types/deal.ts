
export type DealStage = 
    | "NEW"
    | "CONTACTED"
    | "DEMO_SCHEDULED"
    | "PROPOSAL_SENT"
    | "NEGOTIATION"
    | "CLOSED_WON"
    | "CLOSED_LOST";

export interface Deal {
    id: string;
    dealName: string;
    companyName: string;
    contactPerson: string;
    leadId: string;
    owner: string;
    value: number;
    stage: DealStage;
    probability: number;
    expectedCloseDate: string;
    modulesInterested: string[];
    createdAt: string;
    status: "ACTIVE" | "INACTIVE";
    priority?: "High" | "Medium" | "Low";
}

export interface DealsFilterState {
    search: string;
    stage: string[];
    owner: string;
    company: string;
    valueRange: { min: string; max: string };
    priority: string;
    status: string; // "Open", "Won", "Lost"
    modules: string[];
    closeDate: { from: string; to: string } | null;
    lastActivity: string;
    nextFollowUp: string;
}
