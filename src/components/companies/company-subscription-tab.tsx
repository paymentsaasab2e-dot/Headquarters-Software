import { Receipt, CreditCard, Download, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Subscription } from "@/lib/types/subscription";
import { SubscriptionStatus } from "@/lib/types/company";

interface CompanySubscriptionTabProps {
    subscription: Subscription;
}

export function CompanySubscriptionTab({ subscription }: CompanySubscriptionTabProps) {
    const getStatusBadgeVariant = (status: SubscriptionStatus) => {
        switch (status) {
            case "ACTIVE": return "default";
            case "TRIAL": return "secondary";
            case "PAST_DUE": return "destructive";
            case "SUSPENDED": return "destructive";
            case "CANCELLED": return "outline";
            default: return "default";
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Plan Overview */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl">Current Plan</CardTitle>
                                <CardDescription>
                                    Manage the primary subscription details.
                                </CardDescription>
                            </div>
                            <Badge variant={getStatusBadgeVariant(subscription.status)} className="text-sm px-3 py-1">
                                {subscription.status.replace("_", " ")}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                            <div>
                                <p className="text-sm text-muted-foreground font-medium mb-1">Plan Tier</p>
                                <h3 className="text-2xl font-bold text-primary">{subscription.plan}</h3>
                                <p className="text-sm text-muted-foreground mt-1">Billed {subscription.billingCycle.toLowerCase()}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground font-medium mb-1">Amount</p>
                                <h3 className="text-2xl font-bold">${subscription.amount.toLocaleString()}</h3>
                                <p className="text-sm text-muted-foreground mt-1">per {subscription.billingCycle === "YEARLY" ? "year" : "month"}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Start Date</p>
                                <p className="font-medium">{new Date(subscription.startDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Renewal Date</p>
                                <p className="font-medium">{new Date(subscription.renewalDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Users Limit</p>
                                <p className="font-medium">{subscription.usersLimit.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Add-ons</p>
                                <div className="flex flex-wrap gap-1">
                                    <span className="text-sm text-muted-foreground">None</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t">
                            <Button>Upgrade Plan</Button>
                            <Button variant="outline">Downgrade Plan</Button>
                            <Button variant="ghost" className="text-destructive hover:text-destructive/90 hover:bg-destructive/10 ml-auto">
                                Cancel Subscription
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* User Seats Usage Widget */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Seat Usage</CardTitle>
                        <CardDescription>
                            Active user accounts vs limit.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold">{subscription.usersUsed.toLocaleString()}</span>
                            <span className="text-sm text-muted-foreground">/ {subscription.usersLimit.toLocaleString()} seats</span>
                        </div>

                        <div className="w-full bg-secondary rounded-full h-3">
                            <div
                                className={`h-3 rounded-full ${(subscription.usersUsed / subscription.usersLimit) > 0.9 ? 'bg-destructive' :
                                        (subscription.usersUsed / subscription.usersLimit) > 0.75 ? 'bg-amber-500' : 'bg-primary'
                                    }`}
                                style={{ width: `${Math.min((subscription.usersUsed / subscription.usersLimit) * 100, 100)}%` }}
                            ></div>
                        </div>

                        <div className="text-sm text-muted-foreground pt-2">
                            You have <span className="font-medium text-foreground">{(subscription.usersLimit - subscription.usersUsed).toLocaleString()}</span> seats remaining.
                        </div>
                        <Button variant="outline" className="w-full mt-2">
                            Add More Seats
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Billing Information Section (Combined here for conciseness as per the specific instructions) */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        Billing Overview
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Payment Method</p>
                            <div className="flex items-center gap-3 p-3 border rounded-md">
                                <div className="bg-primary/10 p-2 rounded text-primary">
                                    <CreditCard className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Visa ending in 4242</p>
                                    <p className="text-xs text-muted-foreground">Expires 12/26</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Outstanding Balance</p>
                            <div className="flex items-center gap-3 p-3 border rounded-md border-amber-200 bg-amber-50/50 dark:border-amber-900/30 dark:bg-amber-950/20">
                                <div className="bg-amber-100 dark:bg-amber-900/50 p-2 rounded text-amber-600 dark:text-amber-500">
                                    <Receipt className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm text-amber-700 dark:text-amber-400">
                                        {subscription.status === "PAST_DUE" ? `$${(subscription.amount / 12).toLocaleString()}` : "$0.00"}
                                    </p>
                                    <p className="text-xs text-amber-600/80 dark:text-amber-500/80">
                                        {subscription.status === "PAST_DUE" ? "Due immediately" : "No balance due"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 flex flex-col justify-end">
                            <Button variant="secondary" className="w-full gap-2">
                                <ArrowUpRight className="h-4 w-4" /> Go to Stripe Dashboard
                            </Button>
                        </div>
                    </div>

                    <div className="mt-8">
                        <h4 className="text-sm font-medium mb-4">Recent Invoices</h4>
                        <div className="border rounded-md divide-y">
                            {/* Mock invoices */}
                            {[1, 2, 3].map((i) => {
                                const d = new Date(subscription.startDate);
                                d.setMonth(d.getMonth() + i);
                                return (
                                    <div key={i} className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-500 rounded-full">
                                                <CheckCircle2 className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">INV-{new Date().getFullYear()}-{1000 + i}</p>
                                                <p className="text-xs text-muted-foreground">{d.toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm font-medium">${(subscription.amount / (subscription.billingCycle === "YEARLY" ? 1 : 12)).toLocaleString()}</span>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <Download className="h-4 w-4 text-muted-foreground" />
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
