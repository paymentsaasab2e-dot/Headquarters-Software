export type PlanStatus = "ACTIVE" | "ARCHIVED" | "DRAFT";
export type PlanBadge = "BEST_VALUE" | "RECOMMENDED" | "POPULAR";
export type LimitBehavior = "BLOCK" | "CHARGE_EXTRA" | "NOTIFY";

export interface PlanAddon {
    id: string;
    name: string;
    price: number;
    unit: string; // "per user", "per GB", "per 1000 messages"
    billingCycle: "MONTHLY" | "YEARLY" | "ONE_TIME";
}

export interface PlanModuleConfig {
    moduleId: string;
    name: string;
    enabled: boolean;
    isPremium: boolean;
}

export interface PlanUsageRules {
    usersLimitBehavior: LimitBehavior;
    storageLimitBehavior: LimitBehavior;
    aiCreditsLimitBehavior: LimitBehavior;
    gracePeriodDays: number;
    autoUpgradeSuggestion: boolean;
    overageCharge?: number; // per unit overage cost
}

export interface PlanBillingIntegration {
    stripeProductId?: string;
    stripeMontlyPriceId?: string;
    stripeYearlyPriceId?: string;
    razorpayPlanId?: string;
}

export interface PlanVersion {
    version: number;
    changedAt: string;
    changedBy: string;
    changes: string;
    snapshot: {
        monthlyPrice: number;
        yearlyPrice: number;
        modulesIncluded: string[];
    };
}

export interface PlanDiscount {
    type: "PERCENTAGE" | "FLAT";
    value: number;
    code?: string;
    expiresAt?: string;
}

export interface Plan {
    id: string;
    name: string;
    code: string;
    description: string;
    monthlyPrice: number;
    yearlyPrice: number;
    setupFee: number;
    includedUsers: number;
    extraUserPrice: number;
    storageLimit: number; // in GB
    aiCredits: number;
    whatsappCredits: number;
    trialDays: number;
    status: PlanStatus;
    modulesIncluded: string[];

    // Extended fields
    badge?: PlanBadge;
    version: number;
    createdAt: string;
    updatedAt: string;
    activeSubscriptions: number;
    addOns: PlanAddon[];
    modules: PlanModuleConfig[];
    usageRules: PlanUsageRules;
    billingIntegration: PlanBillingIntegration;
    versionHistory: PlanVersion[];
    discount?: PlanDiscount;
    isPopular?: boolean;
    softLimitEnabled: boolean;
    hardLimitEnabled: boolean;
}
