
export type ModuleStatus = "ACTIVE" | "INACTIVE" | "DEPRECATED";
export type PricingType = "CORE" | "ADDON" | "ENTERPRISE";

export interface PlatformModule {
    id: string;
    name: string;
    code: string;
    description: string;
    category: string;
    status: ModuleStatus;
    pricingType: PricingType;
    defaultEnabled: boolean;
    createdAt: string;
    features?: string[];
    icon?: string;
}
