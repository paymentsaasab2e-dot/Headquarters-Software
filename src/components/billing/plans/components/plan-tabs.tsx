"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlanStatus } from "@/lib/types/plan";

interface PlanTabsProps {
    activeTab: PlanStatus | "ALL";
    onTabChange: (val: PlanStatus | "ALL") => void;
    counts: Record<PlanStatus | "ALL", number>;
}

export function PlanTabs({ activeTab, onTabChange, counts }: PlanTabsProps) {
    return (
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as PlanStatus | "ALL")} className="w-full">
            <TabsList className="bg-transparent border-b rounded-none w-full justify-start h-auto p-0 gap-6">
                {(["ALL", "ACTIVE", "DRAFT", "ARCHIVED"] as (PlanStatus | "ALL")[]).map((tab) => (
                    <TabsTrigger
                        key={tab}
                        value={tab}
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3 capitalize"
                    >
                        {tab === "ALL" ? "All Plans" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                        <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">
                            {counts[tab]}
                        </span>
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
