"use client";

import { useState } from "react";
import { DealsFilterState } from "@/lib/types/deal";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface DealsMoreFiltersDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: DealsFilterState;
    onApply: (filters: DealsFilterState) => void;
}

const AVAILABLE_MODULES = [
    "Recruitment",
    "Employee Management",
    "Payroll",
    "Performance",
    "Time & Attendance"
];

const STAGES = ["NEW", "CONTACTED", "DEMO_SCHEDULED", "PROPOSAL_SENT", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];

export function DealsMoreFiltersDrawer({ open, onOpenChange, currentFilters, onApply }: DealsMoreFiltersDrawerProps) {
    const [draft, setDraft] = useState<DealsFilterState>(currentFilters);
    const [isApplying, setIsApplying] = useState(false);

    // Sync draft when opened
    // we use a simple effect-like approach by updating draft on open change if we want,
    // but typically standard React keys or direct prop copies on open are enough.
    // We'll trust the parent passes exact currentFilters on open.

    const handleApply = () => {
        setIsApplying(true);
        setTimeout(() => {
            onApply(draft);
            setIsApplying(false);
            onOpenChange(false);
            toast.success("Advanced filters applied");
        }, 400); // simulate loading
    };

    const handleReset = () => {
        setDraft({
            search: draft.search, // preserve search text
            stage: [],
            owner: "all",
            company: "",
            valueRange: { min: "", max: "" },
            priority: "all",
            status: "all",
            modules: [],
            closeDate: null,
            lastActivity: "",
            nextFollowUp: ""
        });
    };

    const toggleModule = (module: string) => {
        setDraft(prev => ({
            ...prev,
            modules: prev.modules.includes(module) ? prev.modules.filter(m => m !== module) : [...prev.modules, module]
        }));
    };

    const toggleStage = (stage: string) => {
        setDraft(prev => ({
            ...prev,
            stage: prev.stage.includes(stage) ? prev.stage.filter(s => s !== stage) : [...prev.stage, stage]
        }));
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-md p-0 flex flex-col h-full right-0">
                <SheetHeader className="p-6 border-b shrink-0 bg-background z-10 sticky top-0">
                    <SheetTitle>Advanced Filters</SheetTitle>
                    <SheetDescription>
                        Narrow down your deals pipeline with specific criteria.
                    </SheetDescription>
                </SheetHeader>

                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-8 pb-6">
                        
                        {/* 1. DEAL DETAILS */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold tracking-tight text-foreground/80 uppercase">1. Deal Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Min Value ($)</Label>
                                    <Input 
                                        type="number" 
                                        placeholder="0" 
                                        value={draft.valueRange.min} 
                                        onChange={e => setDraft(p => ({...p, valueRange: {...p.valueRange, min: e.target.value}}))} 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Max Value ($)</Label>
                                    <Input 
                                        type="number" 
                                        placeholder="No limit" 
                                        value={draft.valueRange.max} 
                                        onChange={e => setDraft(p => ({...p, valueRange: {...p.valueRange, max: e.target.value}}))} 
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Priority</Label>
                                    <Select value={draft.priority || "all"} onValueChange={v => setDraft(p => ({...p, priority: v as string}))}>
                                        <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Any Priority</SelectItem>
                                            <SelectItem value="High">High</SelectItem>
                                            <SelectItem value="Medium">Medium</SelectItem>
                                            <SelectItem value="Low">Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Deal Status</Label>
                                    <Select value={draft.status || "all"} onValueChange={v => setDraft(p => ({...p, status: v as string}))}>
                                        <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Any Status</SelectItem>
                                            <SelectItem value="Open">Open Pipeline</SelectItem>
                                            <SelectItem value="Won">Closed Won</SelectItem>
                                            <SelectItem value="Lost">Closed Lost</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* 2. PEOPLE */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold tracking-tight text-foreground/80 uppercase">2. People</h3>
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Owner</Label>
                                <Select value={draft.owner || "all"} onValueChange={v => setDraft(p => ({...p, owner: v as string}))}>
                                    <SelectTrigger><SelectValue placeholder="Any Owner" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Owners</SelectItem>
                                        <SelectItem value="Sarah Jenkins">Sarah Jenkins</SelectItem>
                                        <SelectItem value="Mike Ross">Mike Ross</SelectItem>
                                        <SelectItem value="Jessica Pearson">Jessica Pearson</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Company Search</Label>
                                <Input 
                                    placeholder="Search by company name..." 
                                    value={draft.company}
                                    onChange={e => setDraft(p => ({...p, company: e.target.value}))}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* 3. PIPELINE */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold tracking-tight text-foreground/80 uppercase">3. Pipeline</h3>
                            <div className="space-y-3">
                                <Label className="text-xs text-muted-foreground">Pipeline Stages (Multi)</Label>
                                <div className="flex flex-col gap-2 bg-muted/30 p-3 rounded-md border">
                                    {STAGES.map(stage => (
                                        <div key={stage} className="flex items-center space-x-2">
                                            <Checkbox 
                                                id={`stage-${stage}`}
                                                checked={draft.stage.includes(stage)}
                                                onCheckedChange={() => toggleStage(stage)}
                                            />
                                            <Label htmlFor={`stage-${stage}`} className="text-sm font-normal cursor-pointer select-none">
                                                {stage.replace("_", " ")}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Close Date (From)</Label>
                                    <Input 
                                        type="date" 
                                        value={draft.closeDate?.from || ""} 
                                        onChange={e => setDraft(p => ({...p, closeDate: { from: e.target.value, to: p.closeDate?.to || "" }}))} 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Close Date (To)</Label>
                                    <Input 
                                        type="date" 
                                        value={draft.closeDate?.to || ""} 
                                        onChange={e => setDraft(p => ({...p, closeDate: { from: p.closeDate?.from || "", to: e.target.value }}))} 
                                    />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* 4. MODULE INTEREST */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold tracking-tight text-foreground/80 uppercase">4. Module Interest</h3>
                            <div className="flex flex-wrap gap-2">
                                {AVAILABLE_MODULES.map(mod => (
                                    <Badge 
                                        key={mod} 
                                        variant={draft.modules.includes(mod) ? "default" : "outline"}
                                        className="cursor-pointer font-medium"
                                        onClick={() => toggleModule(mod)}
                                    >
                                        {mod}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* 5. ACTIVITY */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold tracking-tight text-foreground/80 uppercase">5. Activity</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Last Activity After</Label>
                                    <Input 
                                        type="date" 
                                        value={draft.lastActivity || ""} 
                                        onChange={e => setDraft(p => ({...p, lastActivity: e.target.value}))} 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Follow-up Before</Label>
                                    <Input 
                                        type="date" 
                                        value={draft.nextFollowUp || ""} 
                                        onChange={e => setDraft(p => ({...p, nextFollowUp: e.target.value}))} 
                                    />
                                </div>
                            </div>
                        </div>

                    </div>
                </ScrollArea>

                {/* Sticky Footer */}
                <SheetFooter className="p-4 border-t bg-background shrink-0 flex flex-row items-center justify-between sm:justify-between w-full">
                    <Button variant="ghost" onClick={handleReset} type="button" disabled={isApplying}>
                        Reset Draft
                    </Button>
                    <Button onClick={handleApply} disabled={isApplying}>
                        {isApplying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isApplying ? "Applying Filters..." : "Apply Filters"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
