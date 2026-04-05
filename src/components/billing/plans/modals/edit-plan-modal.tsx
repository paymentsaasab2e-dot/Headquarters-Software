"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Plan, PlanBadge, PlanModuleConfig, PlanStatus } from "@/lib/types/plan";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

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

interface EditPlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    plan: Plan | null;
    onSuccess: (plan: Plan) => void;
}

export function EditPlanModal({
    isOpen,
    onClose,
    plan,
    onSuccess,
}: EditPlanModalProps) {
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");
    const [badge, setBadge] = useState<PlanBadge | "none">("none");
    const [status, setStatus] = useState<PlanStatus>("DRAFT");
    const [monthlyPrice, setMonthlyPrice] = useState("0");
    const [yearlyPrice, setYearlyPrice] = useState("0");
    const [setupFee, setSetupFee] = useState("0");
    const [trialDays, setTrialDays] = useState("0");
    const [includedUsers, setIncludedUsers] = useState("1");
    const [extraUserPrice, setExtraUserPrice] = useState("0");
    const [storageLimit, setStorageLimit] = useState("10");
    const [aiCredits, setAiCredits] = useState("0");
    const [whatsappCredits, setWhatsappCredits] = useState("0");
    const [enabledModules, setEnabledModules] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen || !plan) {
            return;
        }

        setName(plan.name);
        setCode(plan.code);
        setDescription(plan.description);
        setBadge(plan.badge ?? "none");
        setStatus(plan.status);
        setMonthlyPrice(String(plan.monthlyPrice));
        setYearlyPrice(String(plan.yearlyPrice));
        setSetupFee(String(plan.setupFee));
        setTrialDays(String(plan.trialDays));
        setIncludedUsers(String(plan.includedUsers));
        setExtraUserPrice(String(plan.extraUserPrice));
        setStorageLimit(String(plan.storageLimit));
        setAiCredits(String(plan.aiCredits));
        setWhatsappCredits(String(plan.whatsappCredits));
        setEnabledModules(plan.modules.filter((module) => module.enabled).map((module) => module.moduleId));
    }, [isOpen, plan]);

    const toggleModule = (moduleId: string) => {
        setEnabledModules((previous) =>
            previous.includes(moduleId)
                ? previous.filter((value) => value !== moduleId)
                : [...previous, moduleId]
        );
    };

    const handleSave = async () => {
        if (!plan || !name.trim() || !code.trim()) {
            return;
        }

        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 500));

        const modules: PlanModuleConfig[] = ALL_MODULES.map((module) => ({
            ...module,
            enabled: enabledModules.includes(module.moduleId),
            isPremium: ["payroll", "lms", "analytics"].includes(module.moduleId),
        }));

        const updatedPlan: Plan = {
            ...plan,
            name: name.trim(),
            code: code.trim().toUpperCase(),
            description: description.trim(),
            badge: badge === "none" ? undefined : badge,
            status,
            monthlyPrice: Number(monthlyPrice) || 0,
            yearlyPrice: Number(yearlyPrice) || 0,
            setupFee: Number(setupFee) || 0,
            trialDays: Number(trialDays) || 0,
            includedUsers: Number(includedUsers) || 1,
            extraUserPrice: Number(extraUserPrice) || 0,
            storageLimit: Number(storageLimit) || 0,
            aiCredits: Number(aiCredits) || 0,
            whatsappCredits: Number(whatsappCredits) || 0,
            modules,
            modulesIncluded: modules.filter((module) => module.enabled).map((module) => module.name),
            updatedAt: new Date().toISOString(),
            version: plan.version + 1,
            versionHistory: [
                ...plan.versionHistory,
                {
                    version: plan.version + 1,
                    changedAt: new Date().toISOString(),
                    changedBy: "Admin",
                    changes: "Plan configuration updated from the Control Room edit modal.",
                    snapshot: {
                        monthlyPrice: Number(monthlyPrice) || 0,
                        yearlyPrice: Number(yearlyPrice) || 0,
                        modulesIncluded: modules.filter((module) => module.enabled).map((module) => module.name),
                    },
                },
            ],
        };

        toast.success("Plan updated", {
            description: `${updatedPlan.name} is now version ${updatedPlan.version}.`,
        });
        onSuccess(updatedPlan);
        setIsSubmitting(false);
        onClose();
    };

    if (!plan) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Plan</DialogTitle>
                    <DialogDescription>
                        Update pricing, limits, plan metadata, and included modules.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Plan Name</Label>
                                <Input value={name} onChange={(event) => setName(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Plan Code</Label>
                                <Input value={code} onChange={(event) => setCode(event.target.value)} className="font-mono uppercase" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Description</Label>
                            <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Status</Label>
                                <Select value={status} onValueChange={(value) => setStatus(value as PlanStatus)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="DRAFT">Draft</SelectItem>
                                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Badge</Label>
                                <Select value={badge} onValueChange={(value) => setBadge(value as PlanBadge | "none")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No Badge</SelectItem>
                                        <SelectItem value="RECOMMENDED">Recommended</SelectItem>
                                        <SelectItem value="POPULAR">Popular</SelectItem>
                                        <SelectItem value="BEST_VALUE">Best Value</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Monthly Price</Label>
                                <Input type="number" value={monthlyPrice} onChange={(event) => setMonthlyPrice(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Yearly Price</Label>
                                <Input type="number" value={yearlyPrice} onChange={(event) => setYearlyPrice(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Setup Fee</Label>
                                <Input type="number" value={setupFee} onChange={(event) => setSetupFee(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Trial Days</Label>
                                <Input type="number" value={trialDays} onChange={(event) => setTrialDays(event.target.value)} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Included Users</Label>
                                <Input type="number" value={includedUsers} onChange={(event) => setIncludedUsers(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Extra User Price</Label>
                                <Input type="number" value={extraUserPrice} onChange={(event) => setExtraUserPrice(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Storage Limit (GB)</Label>
                                <Input type="number" value={storageLimit} onChange={(event) => setStorageLimit(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Trial WhatsApp Credits</Label>
                                <Input type="number" value={whatsappCredits} onChange={(event) => setWhatsappCredits(event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>AI Credits</Label>
                                <Input type="number" value={aiCredits} onChange={(event) => setAiCredits(event.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-xl border bg-muted/20 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Included Modules
                            </p>
                            <div className="mt-4 space-y-3">
                                {ALL_MODULES.map((module) => (
                                    <label
                                        key={module.moduleId}
                                        className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer hover:bg-background/80"
                                    >
                                        <Checkbox
                                            checked={enabledModules.includes(module.moduleId)}
                                            onCheckedChange={() => toggleModule(module.moduleId)}
                                        />
                                        <div>
                                            <p className="font-medium">{module.name}</p>
                                            {["payroll", "lms", "analytics"].includes(module.moduleId) && (
                                                <p className="text-xs text-muted-foreground">Premium capability</p>
                                            )}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSubmitting || !name.trim() || !code.trim()}>
                        {isSubmitting ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
