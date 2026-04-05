"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Archive, ArrowLeft, Edit } from "lucide-react";
import { toast } from "sonner";

import { LimitBehavior, Plan, PlanAddon } from "@/lib/types/plan";
import { EditPlanModal } from "@/components/billing/plans/modals/edit-plan-modal";
import { PlanBadgeComponent } from "@/components/billing/plans/components/plan-badge";
import { PageNotFoundState } from "@/components/shared/page-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useControlRoomStore } from "@/lib/control-room-store";

const RULE_OPTIONS: LimitBehavior[] = ["BLOCK", "CHARGE_EXTRA", "NOTIFY"];

export default function PlanDetailPage() {
    const params = useParams();
    const router = useRouter();
    const planId = params.id as string;
    const { hydrated, state, updatePlan } = useControlRoomStore();
    const plan = state.plans.find((item) => item.id === planId);
    const [isEditOpen, setIsEditOpen] = useState(false);

    if (!plan) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Plan not found"
                description="This platform plan is not available in the current pricing dataset."
                onAction={() => router.push("/platform/plans")}
                actionLabel="Back to Plans"
            />
        );
    }

    const handleArchive = () => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot archive plan", {
                description: `${plan.activeSubscriptions} active subscriptions still depend on this plan.`,
            });
            return;
        }
        updatePlan(plan.id, { ...plan, status: "ARCHIVED" });
        toast.success("Plan archived");
    };

    const handleActivate = () => {
        updatePlan(plan.id, { ...plan, status: "ACTIVE" });
        toast.success("Plan activated");
    };

    const handleAddAddon = () => {
        const newAddon: PlanAddon = {
            id: `ao-${Date.now()}`,
            name: "New Add-on",
            price: 9.99,
            unit: "per unit",
            billingCycle: "MONTHLY",
        };
        updatePlan(plan.id, { ...plan, addOns: [...plan.addOns, newAddon] });
        toast.success("Add-on created");
    };

    const toggleModule = (moduleId: string) => {
        const modules = plan.modules.map((module) =>
            module.moduleId === moduleId ? { ...module, enabled: !module.enabled } : module
        );
        updatePlan(plan.id, {
            ...plan,
            modules,
            modulesIncluded: modules.filter((module) => module.enabled).map((module) => module.name),
        });
        toast.success("Plan modules updated");
    };

    const updateRule = (key: keyof typeof plan.usageRules, value: unknown) => {
        updatePlan(plan.id, {
            ...plan,
            usageRules: { ...plan.usageRules, [key]: value },
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col gap-4">
                <Button variant="ghost" className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary" onClick={() => router.push("/platform/plans")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Plans
                </Button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl border border-primary/20">
                            {plan.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center flex-wrap gap-2">
                                {plan.name}
                                <StatusBadge status={plan.status} />
                                {plan.badge && <PlanBadgeComponent badge={plan.badge} />}
                            </h1>
                            <p className="text-muted-foreground text-sm mt-0.5 font-mono">
                                {plan.code} | v{plan.version} | {plan.activeSubscriptions} active subscriptions
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setIsEditOpen(true)}>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        {plan.status !== "ARCHIVED" ? (
                            <Button variant="outline" className="text-amber-600 border-amber-300 hover:bg-amber-50" onClick={handleArchive}>
                                <Archive className="h-4 w-4 mr-2" /> Archive
                            </Button>
                        ) : (
                            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleActivate}>Activate</Button>
                        )}
                    </div>
                </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-muted/50 border p-1 h-auto flex-wrap justify-start">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="pricing">Pricing</TabsTrigger>
                    <TabsTrigger value="modules">Modules</TabsTrigger>
                    <TabsTrigger value="rules">Usage Rules</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>

                <div className="mt-6 space-y-4">
                    <TabsContent value="overview" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="md:col-span-2">
                                <CardHeader><CardTitle>Plan Overview</CardTitle></CardHeader>
                                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                                    <div><p className="text-muted-foreground">Description</p><p>{plan.description}</p></div>
                                    <div><p className="text-muted-foreground">Created</p><p>{new Date(plan.createdAt).toLocaleDateString()}</p></div>
                                    <div><p className="text-muted-foreground">Updated</p><p>{new Date(plan.updatedAt).toLocaleDateString()}</p></div>
                                    <div><p className="text-muted-foreground">Trial Days</p><p>{plan.trialDays}</p></div>
                                    <div><p className="text-muted-foreground">Included Users</p><p>{plan.includedUsers}</p></div>
                                    <div><p className="text-muted-foreground">Storage</p><p>{plan.storageLimit} GB</p></div>
                                    <div><p className="text-muted-foreground">AI Credits</p><p>{plan.aiCredits.toLocaleString()}</p></div>
                                    <div><p className="text-muted-foreground">WhatsApp Credits</p><p>{plan.whatsappCredits.toLocaleString()}</p></div>
                                </CardContent>
                            </Card>
                            <div className="space-y-4">
                                <Card><CardHeader className="pb-2"><CardTitle className="text-base">MRR Estimate</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">${(plan.activeSubscriptions * plan.monthlyPrice).toLocaleString()}</p></CardContent></Card>
                                <Card><CardHeader className="pb-2"><CardTitle className="text-base">Add-ons</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{plan.addOns.length}</p><p className="text-xs text-muted-foreground">Commercial extras attached to this plan</p></CardContent></Card>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="pricing" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
                                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="rounded-lg border bg-muted/20 p-4"><p className="text-muted-foreground text-xs">Monthly</p><p className="text-2xl font-bold">${plan.monthlyPrice}</p></div>
                                    <div className="rounded-lg border bg-muted/20 p-4"><p className="text-muted-foreground text-xs">Yearly</p><p className="text-2xl font-bold">${plan.yearlyPrice}</p></div>
                                    <div className="rounded-lg border bg-muted/20 p-4"><p className="text-muted-foreground text-xs">Setup Fee</p><p className="text-2xl font-bold">{plan.setupFee === 0 ? "Free" : `$${plan.setupFee}`}</p></div>
                                    <div className="rounded-lg border bg-muted/20 p-4"><p className="text-muted-foreground text-xs">Extra User</p><p className="text-2xl font-bold">${plan.extraUserPrice}</p></div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle>Billing Integration</CardTitle></CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Stripe Product ID</Label><Input readOnly value={plan.billingIntegration.stripeProductId || ""} className="font-mono text-xs" /></div>
                                    <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Stripe Monthly Price ID</Label><Input readOnly value={plan.billingIntegration.stripeMontlyPriceId || ""} className="font-mono text-xs" /></div>
                                    <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Stripe Yearly Price ID</Label><Input readOnly value={plan.billingIntegration.stripeYearlyPriceId || ""} className="font-mono text-xs" /></div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="modules" className="m-0">
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {plan.modules.map((module) => (
                                    <Card key={module.moduleId} className={module.enabled ? "border-primary/30 bg-primary/5" : "opacity-70"}>
                                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                            <div>
                                                <CardTitle className="text-base">{module.name}</CardTitle>
                                                {module.isPremium && <Badge variant="outline" className="text-[9px] mt-1">Premium</Badge>}
                                            </div>
                                            <Switch checked={module.enabled} onCheckedChange={() => toggleModule(module.moduleId)} />
                                        </CardHeader>
                                        <CardContent><StatusBadge status={module.enabled ? "active" : "inactive"} /></CardContent>
                                    </Card>
                                ))}
                            </div>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Add-ons</CardTitle><Button size="sm" onClick={handleAddAddon}>Add Add-on</Button></CardHeader>
                                <CardContent className="space-y-2">
                                    {plan.addOns.length === 0 ? (
                                        <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">No add-ons configured for this plan.</div>
                                    ) : (
                                        plan.addOns.map((addon) => (
                                            <div key={addon.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                                                <div><p className="font-medium">{addon.name}</p><p className="text-muted-foreground">{addon.billingCycle}</p></div>
                                                <span className="font-semibold">${addon.price} {addon.unit}</span>
                                            </div>
                                        ))
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="rules" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle>Usage Rules</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    {([
                                        ["usersLimitBehavior", "Users Limit"],
                                        ["storageLimitBehavior", "Storage Limit"],
                                        ["aiCreditsLimitBehavior", "AI Credits"],
                                    ] as const).map(([key, label]) => (
                                        <div key={key} className="space-y-1.5">
                                            <Label>{label}</Label>
                                            <Select value={plan.usageRules[key]} onValueChange={(value) => updateRule(key, value as LimitBehavior)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {RULE_OPTIONS.map((option) => <SelectItem key={option} value={option}>{option.replace("_", " ")}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle>Enforcement Controls</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Grace Period (days)</Label>
                                        <Input type="number" min="0" max="30" value={plan.usageRules.gracePeriodDays} onChange={(event) => updateRule("gracePeriodDays", Number(event.target.value) || 0)} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border p-4">
                                        <div><p className="font-medium">Auto-upgrade suggestion</p><p className="text-xs text-muted-foreground">Prompt tenants when they approach plan limits</p></div>
                                        <Switch checked={plan.usageRules.autoUpgradeSuggestion} onCheckedChange={(value) => updateRule("autoUpgradeSuggestion", value)} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border p-4">
                                        <div><p className="font-medium">Soft limit</p><p className="text-xs text-muted-foreground">Notify before usage reaches the cap</p></div>
                                        <Switch checked={plan.softLimitEnabled} onCheckedChange={(value) => updatePlan(plan.id, { ...plan, softLimitEnabled: value })} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border p-4">
                                        <div><p className="font-medium">Hard limit</p><p className="text-xs text-muted-foreground">Block access when limits are exhausted</p></div>
                                        <Switch checked={plan.hardLimitEnabled} onCheckedChange={(value) => updatePlan(plan.id, { ...plan, hardLimitEnabled: value })} />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="history" className="m-0">
                        <div className="space-y-4">
                            {[...plan.versionHistory].reverse().map((version) => (
                                <Card key={`${version.version}-${version.changedAt}`}>
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base">Version {version.version}</CardTitle>
                                            <span className="text-xs text-muted-foreground">{new Date(version.changedAt).toLocaleString()}</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2 text-sm">
                                        <p>{version.changes}</p>
                                        <Separator />
                                        <div className="flex gap-4 text-xs text-muted-foreground">
                                            <span>Monthly: <strong>${version.snapshot.monthlyPrice}</strong></span>
                                            <span>Yearly: <strong>${version.snapshot.yearlyPrice}</strong></span>
                                            <span>Modules: <strong>{version.snapshot.modulesIncluded.length}</strong></span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>
                </div>
            </Tabs>

            <EditPlanModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                plan={plan}
                onSuccess={(updated) => {
                    updatePlan(updated.id, updated);
                    setIsEditOpen(false);
                }}
            />
        </div>
    );
}
