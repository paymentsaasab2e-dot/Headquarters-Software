"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

export interface ProposalFilters {
    search: string;
    plan: string;
    billingCycle: string;
}

interface ProposalFilterBarProps {
    filters: ProposalFilters;
    setFilters: React.Dispatch<React.SetStateAction<ProposalFilters>>;
}

export function ProposalFilterBar({ filters, setFilters }: ProposalFilterBarProps) {
    const activeFilterCount = Object.entries(filters).filter(([k, v]) => v !== "" && v !== "all").length;

    const handleReset = () => {
        setFilters({ search: "", plan: "all", billingCycle: "all" });
    };

    return (
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-3 rounded-md border border-border/50 mb-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
                
                {/* Search */}
                <div className="relative w-[250px]">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search company..."
                        className="pl-9 h-10 bg-background shadow-sm border-border"
                        value={filters.search}
                        onChange={(e) => setFilters(p => ({...p, search: e.target.value}))}
                    />
                </div>

                <Select value={filters.plan} onValueChange={(v) => setFilters(p => ({...p, plan: v as string}))}>
                    <SelectTrigger className="w-[160px] h-10 bg-background shadow-sm border-border">
                        <SelectValue placeholder="Plan" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Plan</SelectItem>
                        <SelectItem value="Starter">Starter</SelectItem>
                        <SelectItem value="Growth">Growth</SelectItem>
                        <SelectItem value="Pro">Pro</SelectItem>
                        <SelectItem value="Enterprise">Enterprise</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={filters.billingCycle} onValueChange={(v) => setFilters(p => ({...p, billingCycle: v as string}))}>
                    <SelectTrigger className="w-[160px] h-10 bg-background shadow-sm border-border">
                        <SelectValue placeholder="Billing Cycle" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Cycle</SelectItem>
                        <SelectItem value="MONTHLY">Monthly</SelectItem>
                        <SelectItem value="YEARLY">Yearly</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex items-center gap-2">
                {activeFilterCount > 0 && (
                    <Button variant="ghost" className="h-9 px-3 text-muted-foreground" onClick={handleReset}>
                        <X className="h-4 w-4 mr-2" /> Reset
                    </Button>
                )}
            </div>
        </div>
    );
}
