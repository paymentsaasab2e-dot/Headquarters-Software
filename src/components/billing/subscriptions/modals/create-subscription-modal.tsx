"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Subscription } from "@/lib/types/subscription";
import { toast } from "sonner";
import { Building2, LayoutList, RefreshCw, PuzzleIcon, ClipboardCheck } from "lucide-react";

const MOCK_COMPANIES = [
    { id: "c1", name: "Acme Corp" },
    { id: "c2", name: "CloudFirst Ltd" },
    { id: "c3", name: "DevStack Inc" },
    { id: "c4", name: "PulseHire" },
];

const MOCK_PLANS = [
    { id: "plan-1", name: "Starter", monthly: 49, yearly: 490, modules: ["Core HR", "Time & Attendance"] },
    { id: "plan-2", name: "Growth", monthly: 149, yearly: 1490, modules: ["Core HR", "Time & Attendance", "Recruitment", "Performance"] },
    { id: "plan-3", name: "Enterprise", monthly: 499, yearly: 4990, modules: ["Core HR", "Recruitment", "Payroll", "LMS", "Analytics"] },
];

const ADDONS = ["Extra Users Pack (+$20/5 users)", "WhatsApp Booster (+$8/1000 msgs)", "Extra Storage (+$3/5 GB)", "Dedicated Support SLA (+$299/mo)"];

const STEPS = [
    { id: "company", label: "Company", icon: <Building2 className="h-4 w-4" /> },
    { id: "plan", label: "Plan", icon: <LayoutList className="h-4 w-4" /> },
    { id: "cycle", label: "Billing", icon: <RefreshCw className="h-4 w-4" /> },
    { id: "addons", label: "Add-ons", icon: <PuzzleIcon className="h-4 w-4" /> },
    { id: "review", label: "Review", icon: <ClipboardCheck className="h-4 w-4" /> },
];

interface CreateSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (sub: Subscription) => void;
}

export function CreateSubscriptionModal({ isOpen, onClose, onSuccess }: CreateSubscriptionModalProps) {
    const [step, setStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState("");
    const [selectedPlan, setSelectedPlan] = useState("");
    const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
    const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

    const plan = MOCK_PLANS.find(p => p.id === selectedPlan);
    const company = MOCK_COMPANIES.find(c => c.id === selectedCompany);
    const amount = plan ? (billingCycle === "MONTHLY" ? plan.monthly : plan.yearly) : 0;
    const mrr = plan ? (billingCycle === "MONTHLY" ? plan.monthly : Math.round(plan.yearly / 12)) : 0;

    const toggleAddon = (addon: string) => setSelectedAddons(prev => prev.includes(addon) ? prev.filter(a => a !== addon) : [...prev, addon]);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1000));
        const now = new Date().toISOString();
        const renewal = new Date();
        renewal.setMonth(renewal.getMonth() + (billingCycle === "MONTHLY" ? 1 : 12));
        const sub: Subscription = {
            id: `sub-${Date.now()}`,
            companyId: selectedCompany,
            companyName: company?.name || "Unknown",
            plan: plan?.name || "Unknown",
            planId: selectedPlan,
            modules: plan?.modules || [],
            addOns: selectedAddons,
            usersLimit: 10,
            usersUsed: 0,
            storageLimit: 10,
            storageUsed: 0,
            aiCreditsLimit: 100,
            aiCreditsUsed: 0,
            whatsappLimit: 500,
            whatsappUsed: 0,
            billingCycle,
            amount,
            mrr,
            startDate: now.split("T")[0],
            renewalDate: renewal.toISOString().split("T")[0],
            status: "ACTIVE",
            autoRenew: true,
            lastPaymentStatus: "PENDING",
            invoices: [],
            activityLogs: [{ id: "al-new-1", type: "STATUS_CHANGE", description: "Subscription created", performedBy: "Admin", timestamp: now }],
            createdAt: now.split("T")[0],
        };
        toast.success("Subscription Created", { description: `${company?.name} subscribed to ${plan?.name}` });
        onSuccess(sub);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setStep(0); setSelectedCompany(""); setSelectedPlan(""); setBillingCycle("MONTHLY"); setSelectedAddons([]);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle>New Subscription</DialogTitle>
                    <DialogDescription>Create a new tenant subscription in 5 steps.</DialogDescription>
                </DialogHeader>

                <div className="flex border-b">
                    {STEPS.map((s, i) => (
                        <div key={s.id} className={`flex flex-1 items-center justify-center gap-1 py-3 text-xs font-medium border-b-2 transition-colors
                            ${step === i ? "border-primary text-primary" : step > i ? "border-primary/30 text-primary/60" : "border-transparent text-muted-foreground"}`}>
                            {s.icon}
                            <span className="hidden sm:inline">{s.label}</span>
                        </div>
                    ))}
                </div>

                <ScrollArea className="h-[300px] px-6 py-4">
                    {step === 0 && (
                        <div className="space-y-3 animate-in fade-in">
                            <Label>Select Company <span className="text-destructive">*</span></Label>
                            <Select value={selectedCompany} onValueChange={(val) => setSelectedCompany(val || "")}>
                                <SelectTrigger><SelectValue placeholder="Choose a company..." /></SelectTrigger>
                                <SelectContent>
                                    {MOCK_COMPANIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    {step === 1 && (
                        <div className="space-y-3 animate-in fade-in">
                            <Label>Select Plan <span className="text-destructive">*</span></Label>
                            <div className="space-y-3">
                                {MOCK_PLANS.map(p => (
                                    <div key={p.id} onClick={() => setSelectedPlan(p.id)}
                                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedPlan === p.id ? "border-primary bg-primary/5" : "hover:bg-muted"}`}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-semibold">{p.name}</span>
                                            <span className="text-sm text-muted-foreground">${p.monthly}/mo · ${p.yearly}/yr</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {p.modules.slice(0, 3).map(m => <Badge key={m} variant="outline" className="text-[10px]">{m}</Badge>)}
                                            {p.modules.length > 3 && <Badge variant="outline" className="text-[10px]">+{p.modules.length - 3}</Badge>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {step === 2 && (
                        <div className="space-y-3 animate-in fade-in">
                            <Label>Billing Cycle</Label>
                            <div className="grid grid-cols-2 gap-3">
                                {(["MONTHLY", "YEARLY"] as const).map(c => (
                                    <div key={c} onClick={() => setBillingCycle(c)}
                                        className={`p-4 border rounded-lg cursor-pointer text-center transition-colors ${billingCycle === c ? "border-primary bg-primary/5" : "hover:bg-muted"}`}>
                                        <p className="font-semibold">{c === "MONTHLY" ? "Monthly" : "Yearly"}</p>
                                        <p className="text-xl font-bold mt-1">${plan ? (c === "MONTHLY" ? plan.monthly : plan.yearly) : "—"}</p>
                                        {c === "YEARLY" && plan && (
                                            <p className="text-xs text-emerald-600 mt-1">Save {Math.round((1 - plan.yearly / (plan.monthly * 12)) * 100)}%</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {step === 3 && (
                        <div className="space-y-3 animate-in fade-in">
                            <Label>Select Add-ons (optional)</Label>
                            {ADDONS.map(addon => (
                                <div key={addon} onClick={() => toggleAddon(addon)}
                                    className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer ${selectedAddons.includes(addon) ? "border-primary bg-primary/5" : "hover:bg-muted"}`}>
                                    <Checkbox checked={selectedAddons.includes(addon)} onCheckedChange={() => toggleAddon(addon)} />
                                    <span className="text-sm">{addon}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {step === 4 && (
                        <div className="space-y-4 animate-in fade-in">
                            <div className="p-4 border rounded-lg bg-muted/30 space-y-3 text-sm">
                                <div className="grid grid-cols-2 gap-2">
                                    <div><span className="text-muted-foreground">Company</span><p className="font-semibold">{company?.name || "—"}</p></div>
                                    <div><span className="text-muted-foreground">Plan</span><p className="font-semibold">{plan?.name || "—"}</p></div>
                                    <div><span className="text-muted-foreground">Billing</span><p className="font-semibold">{billingCycle === "MONTHLY" ? "Monthly" : "Yearly"}</p></div>
                                    <div><span className="text-muted-foreground">Amount</span><p className="font-semibold">${amount.toLocaleString()}</p></div>
                                    <div><span className="text-muted-foreground">MRR</span><p className="font-semibold">${mrr}/mo</p></div>
                                </div>
                                <Separator />
                                <div>
                                    <p className="text-muted-foreground mb-1">Add-ons</p>
                                    <p className="font-medium">{selectedAddons.length === 0 ? "None" : selectedAddons.join(", ")}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </ScrollArea>

                <Separator />
                <DialogFooter className="p-6 pt-4">
                    <Button variant="outline" onClick={() => step > 0 ? setStep(s => s - 1) : handleClose()} disabled={isSubmitting}>
                        {step === 0 ? "Cancel" : "Back"}
                    </Button>
                    {step < STEPS.length - 1 ? (
                        <Button onClick={() => setStep(s => s + 1)} disabled={(step === 0 && !selectedCompany) || (step === 1 && !selectedPlan)}>Continue</Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create Subscription"}</Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
