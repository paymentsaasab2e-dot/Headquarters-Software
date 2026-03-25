import { Button } from "@/components/ui/button";
import { LeadStage } from "@/lib/types/lead";

interface LeadsTabsProps {
  activeTab: LeadStage | "ALL";
  onTabChange: (tab: LeadStage | "ALL") => void;
  counts?: Record<LeadStage | "ALL", number>;
}

export const STAGES: { label: string; value: LeadStage | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "New", value: "NEW" },
  { label: "Contacted", value: "CONTACTED" },
  { label: "Demo Scheduled", value: "DEMO_SCHEDULED" },
  { label: "Proposal Sent", value: "PROPOSAL_SENT" },
  { label: "Negotiation", value: "NEGOTIATION" },
  { label: "Closed Won", value: "CLOSED_WON" },
  { label: "Closed Lost", value: "CLOSED_LOST" },
];

export function LeadsTabs({ activeTab, onTabChange, counts }: LeadsTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {STAGES.map((stage) => {
        const isActive = activeTab === stage.value;
        const count = counts?.[stage.value];

        return (
          <Button
            key={stage.value}
            variant={isActive ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onTabChange(stage.value)}
            className={`whitespace-nowrap ${isActive ? "bg-muted font-medium" : "text-muted-foreground"}`}
          >
            {stage.label}
            {count !== undefined && (
              <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${isActive ? "bg-background" : "bg-muted"}`}>
                {count}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
