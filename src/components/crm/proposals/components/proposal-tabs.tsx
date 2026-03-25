import { Button } from "@/components/ui/button";
import { ProposalStatus } from "@/lib/types/proposal";

interface ProposalTabsProps {
    activeTab: ProposalStatus | "ALL";
    onTabChange: (status: ProposalStatus | "ALL") => void;
    counts: Record<ProposalStatus | "ALL", number>;
}

export function ProposalTabs({ activeTab, onTabChange, counts }: ProposalTabsProps) {
    const tabs = [
        { id: "ALL", label: "All Proposals", status: "ALL" as const },
        { id: "DRAFT", label: "Draft", status: "DRAFT" as ProposalStatus },
        { id: "SENT", label: "Sent", status: "SENT" as ProposalStatus },
        { id: "VIEWED", label: "Viewed", status: "VIEWED" as ProposalStatus },
        { id: "APPROVED", label: "Approved", status: "APPROVED" as ProposalStatus },
        { id: "REJECTED", label: "Rejected", status: "REJECTED" as ProposalStatus },
        { id: "EXPIRED", label: "Expired", status: "EXPIRED" as ProposalStatus },
    ];

    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none w-full border-b mb-6">
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <Button
                        key={tab.id}
                        variant={isActive ? "default" : "outline"}
                        onClick={() => onTabChange(tab.status)}
                        className={`rounded-full px-4 h-9 whitespace-nowrap transition-all duration-200 ${
                            isActive
                                ? "shadow-md bg-primary text-primary-foreground"
                                : "hover:bg-primary/5 hover:text-primary border-border bg-background"
                        }`}
                    >
                        {tab.label}
                        <span
                            className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                isActive
                                    ? "bg-primary-foreground/20 text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                            }`}
                        >
                            {counts[tab.id as ProposalStatus | "ALL"] || 0}
                        </span>
                    </Button>
                );
            })}
        </div>
    );
}
