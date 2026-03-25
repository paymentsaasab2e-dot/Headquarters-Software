"use client";

import { DealsFilterState } from "@/lib/types/deal";
import { Badge } from "@/components/ui/badge";
import { X, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DealsActiveFiltersProps {
    filters: DealsFilterState;
    setFilters: React.Dispatch<React.SetStateAction<DealsFilterState>>;
    onClearAll: () => void;
}

export function DealsActiveFilters({ filters, setFilters, onClearAll }: DealsActiveFiltersProps) {
    const activeTags: { key: keyof DealsFilterState; label: string; value: string; onRemove: () => void }[] = [];

    const removeFilter = (key: keyof DealsFilterState, specificValue?: string) => {
        setFilters((prev) => {
            const next = { ...prev };
            
            if (key === "stage" || key === "modules") {
                next[key] = (next[key] as string[]).filter((v) => v !== specificValue);
            } else if (key === "valueRange") {
                next.valueRange = { min: "", max: "" };
            } else if (key === "closeDate") {
                next.closeDate = null;
            } else {
                (next as any)[key] = "";
            }
            return next;
        });
    };

    if (filters.search) activeTags.push({ key: "search", label: "Search", value: filters.search, onRemove: () => removeFilter("search") });
    if (filters.owner && filters.owner !== "all") activeTags.push({ key: "owner", label: "Owner", value: filters.owner, onRemove: () => removeFilter("owner") });
    if (filters.priority && filters.priority !== "all") activeTags.push({ key: "priority", label: "Priority", value: filters.priority, onRemove: () => removeFilter("priority") });
    if (filters.status && filters.status !== "all") activeTags.push({ key: "status", label: "Status", value: filters.status, onRemove: () => removeFilter("status") });
    if (filters.company) activeTags.push({ key: "company", label: "Company", value: filters.company, onRemove: () => removeFilter("company") });
    if (filters.lastActivity) activeTags.push({ key: "lastActivity", label: "Last Activity", value: filters.lastActivity, onRemove: () => removeFilter("lastActivity") });
    if (filters.nextFollowUp) activeTags.push({ key: "nextFollowUp", label: "Follow-up", value: filters.nextFollowUp, onRemove: () => removeFilter("nextFollowUp") });
    
    if (filters.valueRange.min || filters.valueRange.max) {
        const minStr = filters.valueRange.min ? `$${filters.valueRange.min}` : "$0";
        const maxStr = filters.valueRange.max ? `$${filters.valueRange.max}` : "Max";
        activeTags.push({ key: "valueRange", label: "Value", value: `${minStr} - ${maxStr}`, onRemove: () => removeFilter("valueRange") });
    }

    if (filters.closeDate) {
        const from = filters.closeDate.from ? new Date(filters.closeDate.from).toLocaleDateString() : 'Start';
        const to = filters.closeDate.to ? new Date(filters.closeDate.to).toLocaleDateString() : 'End';
        activeTags.push({ key: "closeDate", label: "Close Date", value: `${from} - ${to}`, onRemove: () => removeFilter("closeDate") });
    }

    filters.stage.forEach(s => {
        if (s !== "all") activeTags.push({ key: "stage", label: "Stage", value: s.replace("_", " "), onRemove: () => removeFilter("stage", s) });
    });

    filters.modules.forEach(m => {
        activeTags.push({ key: "modules", label: "Module", value: m, onRemove: () => removeFilter("modules", m) });
    });

    if (activeTags.length === 0) return null;

    return (
        <div className="flex flex-wrap items-center gap-2 mb-4 animate-in fade-in duration-300">
            <div className="text-xs font-semibold text-muted-foreground mr-1 flex items-center gap-1.5">
                <ListFilter className="h-3 w-3" />
                Active Filters:
            </div>
            {activeTags.map((tag, idx) => (
                <Badge key={`${tag.key}-${idx}`} variant="secondary" className="px-2 py-1 flex items-center gap-1.5 text-xs font-medium border-border/50 bg-background shadow-sm">
                    <span className="text-muted-foreground">{tag.label}:</span>
                    <span className="text-foreground">{tag.value}</span>
                    <button
                        onClick={tag.onRemove}
                        className="ml-1 rounded-full hover:bg-muted p-0.5 focus:outline-none focus:ring-1 transition-colors"
                    >
                        <X className="h-3 w-3" />
                        <span className="sr-only">Remove filter</span>
                    </button>
                </Badge>
            ))}
            <Button
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
                Clear All
            </Button>
        </div>
    );
}
