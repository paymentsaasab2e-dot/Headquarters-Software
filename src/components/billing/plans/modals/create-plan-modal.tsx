"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Plan, PlanModuleConfig } from "@/lib/types/plan";
import { toast } from "sonner";
import { Info, DollarSign, BarChart3, LayoutGrid, ClipboardCheck } from "lucide-react";

const STEPS = [
    { id: "info", title: "Basic Info", icon: <Info className="h-4 w-4" /> },
    { id: "pricing", title: "Pricing", icon: <DollarSign className="h-4 w-4" /> },
    { id: "limits", title: "Limits", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "modules", title: "Modules", icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "review", title: "Review", icon: <ClipboardCheck className="h-4 w-4" /> },
];

const ALL_MODULES: Omit<PlanModuleConfig, "enabled" | "isPremium">[] = [
    { moduleId: "core_hr", name: "Core HR" },
    { moduleId: "time_att", name: "Time & Attendance" },
    { moduleId: "recruitment", name: "Recruitment" },
    { moduleId: "payroll", name: "Payroll" },
    { moduleId: "lms", name: "LMS" },
    { moduleId: "performance", name: "Performance" },
    { moduleId: "analytics", name: "Analytics" },
    { moduleId: "job_portal", name: "Job Portal" },
];

interface CreatePlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (plan: Plan) => void;
}

export function CreatePlanModal({ isOpen, onClose, onSuccess }: CreatePlanModalProps) {
    const [step, setStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Step 1 - Basic Info
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");
    const [badge, setBadge] = useState<string>("none");

    // Step 2 - Pricing
    const [monthlyPrice, setMonthlyPrice] = useState("49");
    const [yearlyPrice, setYearlyPrice] = useState("490");
    const [setupFee, setSetupFee] = useState("0");
    const [trialDays, setTrialDays] = useState("14");

    // Step 3 - Limits
    const [includedUsers, setIncludedUsers] = useState("10");
    const [extraUserPrice, setExtraUserPrice] = useState("5");
    const [storageLimit, setStorageLimit] = useState("10");
    const [aiCredits, setAiCredits] = useState("100");
    const [whatsappCredits, setWhatsappCredits] = useState("500");

    // Step 4 - Modules
    const [enabledModules, setEnabledModules] = useState<string[]>(["core_hr"]);

    const handleNameChange = (val: string) => {
        setName(val);
        setCode(val.toUpperCase().replace(/[^A-Z0-9]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, ""));
    };

    const toggleModule = (id: string) => {
        setEnabledModules(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1000));

        const modules: PlanModuleConfig[] = ALL_MODULES.map(m => ({
            ...m,
            enabled: enabledModules.includes(m.moduleId),
            isPremium: ["payroll", "lms", "analytics"].includes(m.moduleId),
        }));

        const now = new Date().toISOString();
        const newPlan: Plan = {
            id: `plan-${Date.now()}`,
            name,
            code,
            description,
            monthlyPrice: parseFloat(monthlyPrice) || 0,
            yearlyPrice: parseFloat(yearlyPrice) || 0,
            setupFee: parseFloat(setupFee) || 0,
            includedUsers: parseInt(includedUsers) || 1,
            extraUserPrice: parseFloat(extraUserPrice) || 0,
            storageLimit: parseInt(storageLimit) || 10,
            aiCredits: parseInt(aiCredits) || 0,
            whatsappCredits: parseInt(whatsappCredits) || 0,
            trialDays: parseInt(trialDays) || 0,
            status: "DRAFT",
            badge: badge !== "none" ? badge as Plan["badge"] : undefined,
            version: 1,
            createdAt: now,
            updatedAt: now,
            activeSubscriptions: 0,
            softLimitEnabled: true,
            hardLimitEnabled: false,
            modulesIncluded: modules.filter(m => m.enabled).map(m => m.name),
            modules,
            addOns: [],
            usageRules: {
                usersLimitBehavior: "NOTIFY",
                storageLimitBehavior: "BLOCK",
                aiCreditsLimitBehavior: "BLOCK",
                gracePeriodDays: 3,
                autoUpgradeSuggestion: true,
            },
            billingIntegration: {},
            versionHistory: [{ version: 1, changedAt: now, changedBy: "Admin", changes: "Initial plan created.", snapshot: { monthlyPrice: parseFloat(monthlyPrice) || 0, yearlyPrice: parseFloat(yearlyPrice) || 0, modulesIncluded: modules.filter(m => m.enabled).map(m => m.name) } }],
        };

        toast.success("Plan Created", { description: `${name} added as DRAFT.` });
        onSuccess(newPlan);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setStep(0);
        setName(""); setCode(""); setDescription(""); setBadge("none");
        setMonthlyPrice("49"); setYearlyPrice("490"); setSetupFee("0"); setTrialDays("14");
        setIncludedUsers("10"); setExtraUserPrice("5"); setStorageLimit("10"); setAiCredits("100"); setWhatsappCredits("500");
        setEnabledModules(["core_hr"]);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle>Create New Plan</DialogTitle>
                    <DialogDescription>Set up a new SaaS pricing tier with limits and modules.</DialogDescription>
                </DialogHeader>

                {/* Step indicators */}
                <div className="flex border-b">
                    {STEPS.map((s, idx) => (
                        <div key={s.id} className={`flex flex-1 items-center justify-center gap-1 py-3 text-xs font-medium border-b-2
                            ${step === idx ? "border-primary text-primary" :
                              step > idx ? "border-primary/30 text-primary/60" : "border-transparent text-muted-foreground"}`}
                        >
                            {s.icon}
                            <span className="hidden sm:inline">{s.title}</span>
                        </div>
                    ))}
                </div>

                <ScrollArea className="h-[380px] px-6 py-4">
                    {/* STEP 1: BASIC INFO */}
                    {step === 0 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2 col-span-2 sm:col-span-1">
                                    <Label>Plan Name <span className="text-destructive">*</span></Label>
                                    <Input value={name} onChange={e => handleNameChange(e.target.value)} placeholder="e.g. Starter" />
                                </div>
                                <div className="space-y-2 col-span-2 sm:col-span-1">
                                    <Label>System Code</Label>
                                    <Input value={code} onChange={e => setCode(e.target.value)} placeholder="STARTER_M" className="font-mono uppercase" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description of this plan tier..." rows={3} />
                            </div>
                            <div className="space-y-2">
                                <Label>Highlight Badge</Label>
                                <Select value={badge} onValueChange={v => setBadge(v as string)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No Badge</SelectItem>
                                        <SelectItem value="RECOMMENDED">⭐ Recommended</SelectItem>
                                        <SelectItem value="POPULAR">📈 Popular</SelectItem>
                                        <SelectItem value="BEST_VALUE">⚡ Best Value</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: PRICING */}
                    {step === 1 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Monthly Price ($) <span className="text-destructive">*</span></Label>
                                    <Input type="number" value={monthlyPrice} onChange={e => setMonthlyPrice(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Yearly Price ($) <span className="text-destructive">*</span></Label>
                                    <Input type="number" value={yearlyPrice} onChange={e => setYearlyPrice(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Setup Fee ($)</Label>
                                    <Input type="number" value={setupFee} onChange={e => setSetupFee(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Trial Days</Label>
                                    <Input type="number" value={trialDays} onChange={e => setTrialDays(e.target.value)} min="0" />
                                </div>
                            </div>
                            {parseFloat(monthlyPrice) > 0 && parseFloat(yearlyPrice) > 0 && (
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-md text-sm text-emerald-700 dark:text-emerald-400">
                                    Yearly saves customers <strong>{Math.round((1 - parseFloat(yearlyPrice) / (parseFloat(monthlyPrice) * 12)) * 100)}%</strong> vs monthly billing.
                                </div>
                            )}
                        </div>
                    )}

                    {/* STEP 3: LIMITS */}
                    {step === 2 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Included Users</Label>
                                    <Input type="number" value={includedUsers} onChange={e => setIncludedUsers(e.target.value)} min="1" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Extra User Price ($)</Label>
                                    <Input type="number" value={extraUserPrice} onChange={e => setExtraUserPrice(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Storage Limit (GB)</Label>
                                    <Input type="number" value={storageLimit} onChange={e => setStorageLimit(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2">
                                    <Label>AI Credits</Label>
                                    <Input type="number" value={aiCredits} onChange={e => setAiCredits(e.target.value)} min="0" />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <Label>WhatsApp Messages</Label>
                                    <Input type="number" value={whatsappCredits} onChange={e => setWhatsappCredits(e.target.value)} min="0" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: MODULES */}
                    {step === 3 && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-right-4">
                            <p className="text-sm text-muted-foreground">Select modules to include in this plan tier.</p>
                            <div className="grid grid-cols-2 gap-3">
                                {ALL_MODULES.map(mod => {
                                    const isPremium = ["payroll", "lms", "analytics"].includes(mod.moduleId);
                                    const isEnabled = enabledModules.includes(mod.moduleId);
                                    return (
                                        <div
                                            key={mod.moduleId}
                                            className={`flex items-center gap-3 rounded-md border p-3 cursor-pointer transition-colors
                                                ${isEnabled ? "border-primary bg-primary/5" : "hover:bg-muted"}`}
                                            onClick={() => toggleModule(mod.moduleId)}
                                        >
                                            <Checkbox checked={isEnabled} onCheckedChange={() => toggleModule(mod.moduleId)} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">{mod.name}</p>
                                                {isPremium && <Badge variant="outline" className="text-[9px] px-1 py-0 mt-0.5">Premium</Badge>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* STEP 5: REVIEW */}
                    {step === 4 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="p-4 border rounded-lg space-y-4 bg-muted/30">
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div><span className="text-muted-foreground">Name</span><p className="font-semibold">{name || "—"}</p></div>
                                    <div><span className="text-muted-foreground">Code</span><p className="font-mono font-semibold">{code || "—"}</p></div>
                                    <div><span className="text-muted-foreground">Monthly</span><p className="font-semibold">${monthlyPrice}</p></div>
                                    <div><span className="text-muted-foreground">Yearly</span><p className="font-semibold">${yearlyPrice}</p></div>
                                    <div><span className="text-muted-foreground">Setup Fee</span><p className="font-semibold">${setupFee}</p></div>
                                    <div><span className="text-muted-foreground">Trial</span><p className="font-semibold">{trialDays} days</p></div>
                                    <div><span className="text-muted-foreground">Users</span><p className="font-semibold">{includedUsers} (+ ${extraUserPrice}/extra)</p></div>
                                    <div><span className="text-muted-foreground">Storage</span><p className="font-semibold">{storageLimit} GB</p></div>
                                    <div><span className="text-muted-foreground">AI Credits</span><p className="font-semibold">{aiCredits}</p></div>
                                    <div><span className="text-muted-foreground">WhatsApp</span><p className="font-semibold">{whatsappCredits}</p></div>
                                </div>
                                <Separator />
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">Enabled Modules ({enabledModules.length})</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {ALL_MODULES.filter(m => enabledModules.includes(m.moduleId)).map(m => (
                                            <Badge key={m.moduleId} variant="secondary">{m.name}</Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground text-center">Plan will be created as <strong>DRAFT</strong>. Activate it from the plan detail page.</p>
                        </div>
                    )}
                </ScrollArea>

                <Separator />
                <DialogFooter className="p-6 pt-4 flex sm:justify-between items-center w-full">
                    <Button variant="outline" onClick={() => step > 0 ? setStep(s => s - 1) : handleClose()} disabled={isSubmitting}>
                        {step === 0 ? "Cancel" : "Back"}
                    </Button>
                    {step < STEPS.length - 1 ? (
                        <Button onClick={() => setStep(s => s + 1)} disabled={step === 0 && !name}>Continue</Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={isSubmitting || !name || !code}>
                            {isSubmitting ? "Creating..." : "Create Plan"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
