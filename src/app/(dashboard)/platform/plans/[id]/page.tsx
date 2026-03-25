"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Edit, Archive, Copy, Star, Zap, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { mockPlans } from "@/lib/mock/plans-data";
import { Plan, PlanAddon, LimitBehavior } from "@/lib/types/plan";
import { PlanBadgeComponent } from "@/components/billing/plans/components/plan-badge";

export default function PlanDetailPage() {
    const params = useParams();
    const router = useRouter();
    const planId = params.id as string;
    
    const [plan, setPlan] = useState<Plan | undefined>(
        mockPlans.find(p => p.id === planId) || mockPlans[0]
    );

    if (!plan) return <div className="p-8 text-center text-muted-foreground">Plan not found.</div>;

    const handleDuplicate = () => {
        toast.success("Plan Duplicated", { description: `${plan.name} Copy created as DRAFT.` });
        router.push("/platform/plans");
    };

    const handleArchive = () => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot Archive", { description: `${plan.activeSubscriptions} active subscriptions exist on this plan.` });
            return;
        }
        setPlan({ ...plan, status: "ARCHIVED" });
        toast.success("Plan Archived");
    };

    const handleActivate = () => {
        setPlan({ ...plan, status: "ACTIVE" });
        toast.success("Plan Activated");
    };

    const handleAddAddon = () => {
        const newAddon: PlanAddon = {
            id: `ao-new-${Date.now()}`,
            name: "New Add-on",
            price: 9.99,
            unit: "per unit",
            billingCycle: "MONTHLY",
        };
        setPlan({ ...plan, addOns: [...plan.addOns, newAddon] });
        toast.success("Add-on created. Edit it below.");
    };

    const toggleModule = (moduleId: string) => {
        const updated = plan.modules.map(m =>
            m.moduleId === moduleId ? { ...m, enabled: !m.enabled } : m
        );
        const newIncluded = updated.filter(m => m.enabled).map(m => m.name);
        setPlan({ ...plan, modules: updated, modulesIncluded: newIncluded });
        toast.success("Module configuration updated.");
    };

    const updateUsageRule = (key: string, value: unknown) => {
        setPlan({ ...plan, usageRules: { ...plan.usageRules, [key]: value } });
    };

    const BADGE_CONFIGS = {
        BEST_VALUE: { icon: <Zap className="h-4 w-4" />, label: "Best Value" },
        RECOMMENDED: { icon: <Star className="h-4 w-4" />, label: "Recommended" },
        POPULAR: { icon: <TrendingUp className="h-4 w-4" />, label: "Popular" },
    };

    return (
        <div className="space-y-6 flex flex-col animate-in fade-in duration-200">
            {/* Page Header */}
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
                                <Badge variant={plan.status === "ACTIVE" ? "default" : plan.status === "DRAFT" ? "secondary" : "outline"}>
                                    {plan.status}
                                </Badge>
                                {plan.badge && <PlanBadgeComponent badge={plan.badge} />}
                            </h1>
                            <p className="text-muted-foreground text-sm mt-0.5 font-mono">{plan.code} · v{plan.version} · {plan.activeSubscriptions} active subscriptions</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => toast.info("Edit modal coming soon")}>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" onClick={handleDuplicate}>
                            <Copy className="h-4 w-4 mr-2" /> Duplicate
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

            {/* Tabs */}
            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-muted/50 border border-border p-1 h-auto flex-wrap sm:w-auto justify-start">
                    {["Overview", "Pricing", "Limits", "Modules", "Add-ons", "Usage Rules", "Version History"].map(tab => (
                        <TabsTrigger key={tab} value={tab.toLowerCase().replace(/\s+/g, "_")} className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            {tab}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <div className="mt-6">
                    {/* TAB 1: OVERVIEW */}
                    <TabsContent value="overview" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="md:col-span-2">
                                <CardHeader><CardTitle>Plan Details</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><p className="text-muted-foreground">Plan Name</p><p className="font-semibold">{plan.name}</p></div>
                                        <div><p className="text-muted-foreground">System Code</p><p className="font-mono font-semibold">{plan.code}</p></div>
                                        <div><p className="text-muted-foreground">Status</p>
                                            <Badge variant={plan.status === "ACTIVE" ? "default" : plan.status === "DRAFT" ? "secondary" : "outline"}>{plan.status}</Badge>
                                        </div>
                                        <div><p className="text-muted-foreground">Version</p><p className="font-mono font-semibold">v{plan.version}</p></div>
                                        <div><p className="text-muted-foreground">Created</p><p>{new Date(plan.createdAt).toLocaleDateString()}</p></div>
                                        <div><p className="text-muted-foreground">Last Updated</p><p>{new Date(plan.updatedAt).toLocaleDateString()}</p></div>
                                    </div>
                                    <Separator />
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Description</p>
                                        <p className="text-sm">{plan.description}</p>
                                    </div>
                                    <Separator />
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-2">Highlight Badge</p>
                                        <div className="flex gap-2 flex-wrap">
                                            {plan.badge ? <PlanBadgeComponent badge={plan.badge} /> : <span className="text-sm text-muted-foreground">No badge assigned.</span>}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            <div className="space-y-4">
                                <Card>
                                    <CardHeader className="pb-3"><CardTitle className="text-lg">Active Subscriptions</CardTitle></CardHeader>
                                    <CardContent>
                                        <p className="text-4xl font-bold text-primary">{plan.activeSubscriptions}</p>
                                        <p className="text-xs text-muted-foreground mt-1">tenants currently on this plan</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="pb-3"><CardTitle className="text-lg">Revenue Estimate</CardTitle></CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">${(plan.activeSubscriptions * plan.monthlyPrice).toLocaleString()}</p>
                                        <p className="text-xs text-muted-foreground mt-1">estimated MRR from this plan</p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    {/* TAB 2: PRICING */}
                    <TabsContent value="pricing" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle>Pricing Configuration</CardTitle><CardDescription>Monthly, yearly, and setup pricing</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="p-4 rounded-lg bg-muted/30 border">
                                            <p className="text-xs text-muted-foreground mb-1">Monthly Price</p>
                                            <p className="text-2xl font-bold">${plan.monthlyPrice}</p>
                                            <p className="text-xs text-muted-foreground">per month</p>
                                        </div>
                                        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                                            <p className="text-xs text-muted-foreground mb-1">Yearly Price</p>
                                            <p className="text-2xl font-bold">${plan.yearlyPrice}</p>
                                            {plan.monthlyPrice > 0 && <p className="text-[10px] text-emerald-600">Save {Math.round((1 - plan.yearlyPrice / (plan.monthlyPrice * 12)) * 100)}%</p>}
                                        </div>
                                        <div className="p-4 rounded-lg bg-muted/30 border">
                                            <p className="text-xs text-muted-foreground mb-1">Setup Fee</p>
                                            <p className="text-2xl font-bold">{plan.setupFee === 0 ? "Free" : `$${plan.setupFee}`}</p>
                                            <p className="text-xs text-muted-foreground">one-time charge</p>
                                        </div>
                                        <div className="p-4 rounded-lg bg-muted/30 border">
                                            <p className="text-xs text-muted-foreground mb-1">Trial Period</p>
                                            <p className="text-2xl font-bold">{plan.trialDays}</p>
                                            <p className="text-xs text-muted-foreground">days</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle>Billing Integration</CardTitle><CardDescription>External payment gateway IDs</CardDescription></CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Stripe Product ID</Label>
                                        <Input value={plan.billingIntegration.stripeProductId || ""} placeholder="prod_xxxxx" readOnly className="font-mono text-xs" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Stripe Monthly Price ID</Label>
                                        <Input value={plan.billingIntegration.stripeMontlyPriceId || ""} placeholder="price_xxxxx" readOnly className="font-mono text-xs" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Stripe Yearly Price ID</Label>
                                        <Input value={plan.billingIntegration.stripeYearlyPriceId || ""} placeholder="price_xxxxx" readOnly className="font-mono text-xs" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Razorpay Plan ID</Label>
                                        <Input value={plan.billingIntegration.razorpayPlanId || ""} placeholder="plan_xxxxx" readOnly className="font-mono text-xs" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* TAB 3: LIMITS */}
                    <TabsContent value="limits" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle>Resource Limits</CardTitle><CardDescription>Quotas included in this plan</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    {[
                                        { label: "Included Users", value: `${plan.includedUsers.toLocaleString()} users`, subtext: `$${plan.extraUserPrice}/extra user` },
                                        { label: "Storage Limit", value: `${plan.storageLimit} GB` },
                                        { label: "AI Credits", value: plan.aiCredits === 0 ? "Not included" : `${plan.aiCredits.toLocaleString()} credits/mo` },
                                        { label: "WhatsApp Messages", value: plan.whatsappCredits === 0 ? "Not included" : `${plan.whatsappCredits.toLocaleString()} msgs/mo` },
                                    ].map(item => (
                                        <div key={item.label} className="flex items-center justify-between p-3 border rounded-md bg-muted/20">
                                            <div>
                                                <p className="text-sm font-medium">{item.label}</p>
                                                {item.subtext && <p className="text-[10px] text-muted-foreground">{item.subtext}</p>}
                                            </div>
                                            <span className="font-semibold text-sm">{item.value}</span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle>Limit Enforcement</CardTitle><CardDescription>Soft and hard limit toggles</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-md border bg-muted/20">
                                        <div>
                                            <p className="font-medium text-sm">Soft Limit</p>
                                            <p className="text-xs text-muted-foreground">Notify admin when 80% consumed</p>
                                        </div>
                                        <Switch checked={plan.softLimitEnabled} onCheckedChange={(v) => { setPlan({ ...plan, softLimitEnabled: v }); toast.success("Soft limit updated."); }} />
                                    </div>
                                    <div className="flex items-center justify-between p-4 rounded-md border bg-muted/20">
                                        <div>
                                            <p className="font-medium text-sm">Hard Limit</p>
                                            <p className="text-xs text-muted-foreground">Block usage when limit reached</p>
                                        </div>
                                        <Switch checked={plan.hardLimitEnabled} onCheckedChange={(v) => { setPlan({ ...plan, hardLimitEnabled: v }); toast.success("Hard limit updated."); }} />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* TAB 4: MODULES */}
                    <TabsContent value="modules" className="m-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {plan.modules.map(mod => (
                                <Card key={mod.moduleId} className={`${mod.enabled ? "border-primary/30 bg-primary/5" : "opacity-70"}`}>
                                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle className="text-base">{mod.name}</CardTitle>
                                            {mod.isPremium && <Badge variant="outline" className="text-[9px] mt-1">Premium</Badge>}
                                        </div>
                                        <Switch checked={mod.enabled} onCheckedChange={() => toggleModule(mod.moduleId)} />
                                    </CardHeader>
                                    <CardContent>
                                        <Badge variant={mod.enabled ? "default" : "secondary"}>{mod.enabled ? "Enabled" : "Disabled"}</Badge>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* TAB 5: ADD-ONS */}
                    <TabsContent value="add-ons" className="m-0">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-medium">Plan Add-ons</h3>
                                    <p className="text-sm text-muted-foreground">Additional purchasable features for this plan.</p>
                                </div>
                                <Button onClick={handleAddAddon} size="sm">+ Add Add-on</Button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {plan.addOns.length === 0 ? (
                                    <div className="col-span-2 flex flex-col items-center justify-center py-16 border rounded-lg bg-muted/20 text-muted-foreground">
                                        <p className="font-medium">No add-ons configured</p>
                                        <p className="text-sm">Click "+ Add Add-on" to create purchasable extras.</p>
                                    </div>
                                ) : plan.addOns.map(addon => (
                                    <Card key={addon.id}>
                                        <CardHeader className="pb-2">
                                            <div className="flex items-center justify-between">
                                                <CardTitle className="text-base">{addon.name}</CardTitle>
                                                <Badge variant="secondary">{addon.billingCycle}</Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="text-sm text-muted-foreground space-y-1">
                                            <p><strong className="text-foreground">${addon.price}</strong> {addon.unit}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </TabsContent>

                    {/* TAB 6: USAGE RULES */}
                    <TabsContent value="usage_rules" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader><CardTitle>Limit Exceeded Behavior</CardTitle><CardDescription>What happens when a tenant exceeds their quota</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    {([
                                        { key: "usersLimitBehavior", label: "Users Limit Exceeded" },
                                        { key: "storageLimitBehavior", label: "Storage Limit Exceeded" },
                                        { key: "aiCreditsLimitBehavior", label: "AI Credits Exhausted" },
                                    ] as { key: keyof typeof plan.usageRules; label: string }[]).map(({ key, label }) => (
                                        <div key={key} className="space-y-1.5">
                                            <Label className="text-sm">{label}</Label>
                                            <Select value={plan.usageRules[key] as string} onValueChange={(v) => updateUsageRule(key, v as LimitBehavior)}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="BLOCK">🚫 Block Access</SelectItem>
                                                    <SelectItem value="CHARGE_EXTRA">💰 Charge Overage</SelectItem>
                                                    <SelectItem value="NOTIFY">🔔 Notify Admin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader><CardTitle>Grace & Auto-Upgrade</CardTitle><CardDescription>Buffer period and upgrade suggestions</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Grace Period (days)</Label>
                                        <Input type="number" value={plan.usageRules.gracePeriodDays} min="0" max="30"
                                            onChange={(e) => updateUsageRule("gracePeriodDays", parseInt(e.target.value) || 0)} />
                                        <p className="text-xs text-muted-foreground">Days of buffer after limit hit before enforcement kicks in.</p>
                                    </div>
                                    <div className="flex items-center justify-between p-4 rounded-md border bg-muted/20">
                                        <div>
                                            <p className="font-medium text-sm">Auto-Upgrade Suggestion</p>
                                            <p className="text-xs text-muted-foreground">Show upgrade prompt to tenants near limits</p>
                                        </div>
                                        <Switch checked={plan.usageRules.autoUpgradeSuggestion} onCheckedChange={(v) => updateUsageRule("autoUpgradeSuggestion", v)} />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* TAB 7: VERSION HISTORY */}
                    <TabsContent value="version_history" className="m-0">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-medium">Version History</h3>
                                <p className="text-sm text-muted-foreground">Track all changes made to this plan over time.</p>
                            </div>
                            <div className="relative border-l border-border ml-4 space-y-6 py-2">
                                {[...plan.versionHistory].reverse().map((ver) => (
                                    <div key={`${ver.version}-${ver.changedAt}`} className="relative pl-6">
                                        <div className="absolute -left-2 top-0 h-4 w-4 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
                                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                        </div>
                                        <div className="p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Badge variant="outline" className="font-mono">v{ver.version}</Badge>
                                                <span className="text-xs text-muted-foreground">{new Date(ver.changedAt).toLocaleString()}</span>
                                                <span className="text-xs font-medium ml-auto">by {ver.changedBy}</span>
                                            </div>
                                            <p className="text-sm">{ver.changes}</p>
                                            <Separator className="my-2" />
                                            <div className="text-xs text-muted-foreground flex gap-4">
                                                <span>Monthly: <strong>${ver.snapshot.monthlyPrice}</strong></span>
                                                <span>Yearly: <strong>${ver.snapshot.yearlyPrice}</strong></span>
                                                <span>Modules: <strong>{ver.snapshot.modulesIncluded.length}</strong></span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
