"use client";

import { useState } from "react";
import { Search, Filter, Calendar as CalendarIcon, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DealsFilterState } from "@/lib/types/deal";
import { DealsMoreFiltersDrawer } from "./deals-more-filters-drawer";

interface DealsFilterBarProps {
    filters: DealsFilterState;
    setFilters: React.Dispatch<React.SetStateAction<DealsFilterState>>;
    onReset: () => void;
    activeCount: number;
}

export function DealsFilterBar({ filters, setFilters, onReset, activeCount }: DealsFilterBarProps) {
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Provide a simple handler to close the popover on date select, or let it stay open since we have to click outside.
    const handleCloseDateRange = (e: React.FormEvent) => {
        e.preventDefault();
        // Since we bind directly to filters state, no explicit submit needed.
    };

    return (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 w-full pb-2">
            
            {/* LEFT: Search, Stage, Owner */}
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto flex-1">
                <div className="relative flex-1 w-full max-w-sm">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search deals or companies..."
                        className="pl-9 h-10 w-full bg-background border-border shadow-sm focus-visible:ring-1"
                        value={filters.search}
                        onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))}
                    />
                </div>

                <Select value={filters.stage[0] || "all"} onValueChange={(v) => setFilters(p => ({ ...p, stage: v === "all" ? [] : [v as string] }))}>
                    <SelectTrigger className="w-[160px] h-10 bg-background shadow-sm border-border">
                        <SelectValue placeholder="Stage" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Stages</SelectItem>
                        <SelectItem value="NEW">New</SelectItem>
                        <SelectItem value="CONTACTED">Contacted</SelectItem>
                        <SelectItem value="DEMO_SCHEDULED">Demo Scheduled</SelectItem>
                        <SelectItem value="PROPOSAL_SENT">Proposal Sent</SelectItem>
                        <SelectItem value="NEGOTIATION">Negotiation</SelectItem>
                        <SelectItem value="CLOSED_WON">Closed Won</SelectItem>
                        <SelectItem value="CLOSED_LOST">Closed Lost</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={filters.owner || "all"} onValueChange={(v) => setFilters(p => ({ ...p, owner: v as string }))}>
                    <SelectTrigger className="w-[160px] h-10 bg-background shadow-sm border-border">
                        <SelectValue placeholder="Owner" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Owner</SelectItem>
                        <SelectItem value="Sarah Jenkins">Sarah Jenkins</SelectItem>
                        <SelectItem value="Mike Ross">Mike Ross</SelectItem>
                        <SelectItem value="Jessica Pearson">Jessica Pearson</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* CENTER: Date Picker (Simplified Popover) */}
            <div className="hidden lg:flex items-center gap-2 shrink-0 border rounded-md p-1 bg-background shadow-sm">
                <Popover>
                    <PopoverTrigger>
                        <Button variant="ghost" className="h-8 justify-start text-left font-normal px-3 font-medium text-muted-foreground hover:text-foreground">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.closeDate?.from || filters.closeDate?.to ? 'Custom Range' : 'Close Date'}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-4 bg-background" align="center">
                        <form onSubmit={handleCloseDateRange} className="space-y-4">
                            <h4 className="font-medium text-sm">Filter by Expected Close</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs text-muted-foreground">From</label>
                                    <Input 
                                        type="date" 
                                        value={filters.closeDate?.from || ""} 
                                        onChange={e => setFilters(p => ({...p, closeDate: { from: e.target.value, to: p.closeDate?.to || "" }}))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-muted-foreground">To</label>
                                    <Input 
                                        type="date" 
                                        value={filters.closeDate?.to || ""} 
                                        onChange={e => setFilters(p => ({...p, closeDate: { from: p.closeDate?.from || "", to: e.target.value }}))}
                                    />
                                </div>
                            </div>
                        </form>
                    </PopoverContent>
                </Popover>
            </div>

            {/* RIGHT: More Filters & Reset */}
            <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0 w-full sm:w-auto">
                <Button variant="ghost" onClick={onReset} className="h-10 text-muted-foreground hover:text-foreground">
                    <RotateCcw className="h-4 w-4 mr-2" /> Reset
                </Button>
                
                <Button 
                    variant={activeCount > 0 ? "default" : "outline"} 
                    className="h-10 relative shadow-sm"
                    onClick={() => setDrawerOpen(true)}
                >
                    <Filter className="h-4 w-4 mr-2" />
                    More Filters
                    {activeCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </div>

            <DealsMoreFiltersDrawer 
                open={drawerOpen} 
                onOpenChange={setDrawerOpen} 
                currentFilters={filters} 
                onApply={(draft) => setFilters(draft)} 
            />
        </div>
    );
}
