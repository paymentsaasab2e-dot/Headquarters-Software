"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Search, X, SlidersHorizontal, Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface CompanyFiltersState {
    search: string;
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
    const activeFilterCount = Object.entries(filters).filter(([k, v]) => v !== "" && v !== "all" && k !== "search").length;

    const handleReset = () => {
        setFilters({ search: "", industry: "all", country: "all", plan: "all", module: "all" });
    };

    return (
        <div className="flex flex-col gap-4 bg-card p-3 rounded-md border border-border/50 shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex flex-wrap items-center gap-2 flex-1 w-full">
                    {/* Search */}
                    <div className="relative w-full sm:w-[300px]">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search company, workspace..."
                            className="pl-9 h-10 bg-background shadow-sm border-border"
                            value={filters.search}
                            onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))}
                        />
                    </div>

                    {/* Quick Filters */}
                    <Select value={filters.plan} onValueChange={(v) => setFilters(p => ({ ...p, plan: v as string }))}>
                        <SelectTrigger className="w-[160px] h-10 bg-background shadow-sm border-border hidden md:flex">
                            <SelectValue placeholder="Plan" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Plan</SelectItem>
                            {plans.map(p => (
                                <SelectItem key={p} value={p}>{p}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={filters.module} onValueChange={(v) => setFilters(p => ({ ...p, module: v as string }))}>
                        <SelectTrigger className="w-[180px] h-10 bg-background shadow-sm border-border hidden lg:flex">
                            <SelectValue placeholder="Module" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Module</SelectItem>
                            {modules.map(m => (
                                <SelectItem key={m} value={m}>{m}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Popover>
                        <PopoverTrigger>
                            <Button variant="outline" className={`h-10 ${activeFilterCount > 0 ? "border-primary text-primary" : ""}`}>
                                <SlidersHorizontal className="h-4 w-4 mr-2" />
                                More Filters
                                {activeFilterCount > 0 && (
                                    <Badge variant="secondary" className="ml-2 h-5 px-1.5">{activeFilterCount}</Badge>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[320px] p-4">
                            <div className="space-y-4">
                                <h4 className="font-semibold text-sm">Advanced Filters</h4>
                                
                                <div className="space-y-2">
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

                                <div className="space-y-2">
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
                                
                                {/* Placeholder for Health Score & Renewal Date ranges if needed */}
                            </div>
                        </PopoverContent>
                    </Popover>

                    {(activeFilterCount > 0 || filters.search) && (
                        <Button variant="ghost" className="h-10 px-3 text-muted-foreground" onClick={handleReset}>
                            <X className="h-4 w-4 mr-2" /> Reset
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
