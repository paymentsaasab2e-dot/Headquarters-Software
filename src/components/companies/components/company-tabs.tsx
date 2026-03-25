"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SubscriptionStatus } from "@/lib/types/company";

interface CompanyTabsProps {
    activeTab: SubscriptionStatus | "ALL";
    onTabChange: (val: SubscriptionStatus | "ALL") => void;
    counts: Record<SubscriptionStatus | "ALL", number>;
}

export function CompanyTabs({ activeTab, onTabChange, counts }: CompanyTabsProps) {
    return (
        <Tabs value={activeTab} onValueChange={(val) => onTabChange(val as SubscriptionStatus | "ALL")} className="w-full">
            <TabsList className="bg-transparent border-b rounded-none w-full justify-start h-auto p-0 gap-6">
                <TabsTrigger 
                    value="ALL" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    All Companies <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.ALL}</span>
                </TabsTrigger>
                <TabsTrigger 
                    value="ACTIVE" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    Active <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.ACTIVE}</span>
                </TabsTrigger>
                <TabsTrigger 
                    value="TRIAL" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    Trial <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.TRIAL}</span>
                </TabsTrigger>
                <TabsTrigger 
                    value="SUSPENDED" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    Suspended <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.SUSPENDED}</span>
                </TabsTrigger>
                <TabsTrigger 
                    value="PAST_DUE" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    Past Due <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.PAST_DUE}</span>
                </TabsTrigger>
                <TabsTrigger 
                    value="CANCELLED" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3"
                >
                    Cancelled <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded-full">{counts.CANCELLED}</span>
                </TabsTrigger>
            </TabsList>
        </Tabs>
    );
}
