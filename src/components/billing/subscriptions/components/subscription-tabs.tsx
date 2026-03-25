"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SubscriptionStatus } from "@/lib/types/subscription";

interface SubscriptionTabsProps {
    activeTab: SubscriptionStatus | "ALL";
    onTabChange: (val: SubscriptionStatus | "ALL") => void;
    counts: Record<SubscriptionStatus | "ALL", number>;
}

const TABS: (SubscriptionStatus | "ALL")[] = ["ALL", "ACTIVE", "TRIAL", "PAST_DUE", "SUSPENDED", "CANCELLED"];

const TAB_LABELS: Record<string, string> = {
    ALL: "All",
    ACTIVE: "Active",
    TRIAL: "Trial",
    PAST_DUE: "Past Due",
    SUSPENDED: "Suspended",
    CANCELLED: "Cancelled",
};

export function SubscriptionTabs({ activeTab, onTabChange, counts }: SubscriptionTabsProps) {
    return (
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as SubscriptionStatus | "ALL")} className="w-full">
            <TabsList className="bg-transparent border-b rounded-none w-full justify-start h-auto p-0 gap-4">
                {TABS.map((tab) => (
                    <TabsTrigger
                        key={tab}
                        value={tab}
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3 text-sm"
                    >
                        {TAB_LABELS[tab]}
                        <span className="ml-2 text-xs bg-muted px-1.5 py-0.5 rounded-full">
                            {counts[tab]}
                        </span>
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
