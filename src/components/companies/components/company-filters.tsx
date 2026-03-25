"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReactNode } from "react";

export interface CompanyFiltersState {
    industry: string;
    country: string;
    plan: string;
    module: string;
}

interface CompanyFiltersProps {
    filters: CompanyFiltersState;
    setFilters: React.Dispatch<React.SetStateAction<CompanyFiltersState>>;
    industries: string[];
    countries: string[];
    plans: string[];
    modules: string[];
}

export function CompanyFilters({ filters, setFilters, industries, countries, plans, modules }: CompanyFiltersProps) {
    return (
        <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Industry</label>
                <Select value={filters.industry} onValueChange={(v) => setFilters(p => ({ ...p, industry: v as string }))}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Industry" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Industry</SelectItem>
                        {industries.map(i => (
                            <SelectItem key={i} value={i}>{i}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Country</label>
                <Select value={filters.country} onValueChange={(v) => setFilters(p => ({ ...p, country: v as string }))}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Country</SelectItem>
                        {countries.map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Plan</label>
                <Select value={filters.plan} onValueChange={(v) => setFilters(p => ({ ...p, plan: v as string }))}>
                    <SelectTrigger>
                        <SelectValue placeholder="Any Plan" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Plan</SelectItem>
                        {plans.map(p => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Module</label>
                <Select value={filters.module} onValueChange={(v) => setFilters(p => ({ ...p, module: v as string }))}>
                    <SelectTrigger>
                        <SelectValue placeholder="Any Module" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Module</SelectItem>
                        {modules.map(m => (
                            <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
