'use client'

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { CreditCard, DollarSign, Users, Clock, AlertTriangle } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { columns } from "@/components/subscriptions/columns";

export default function SubscriptionsPage() {
    const kpis = {
        total: subscriptionsData.length,
        active: subscriptionsData.filter(s => s.status === 'ACTIVE').length,
        trial: subscriptionsData.filter(s => s.status === 'TRIAL').length,
        pastDue: subscriptionsData.filter(s => s.status === 'PAST_DUE').length,
        mrr: subscriptionsData.reduce((acc, s) => s.billingCycle === 'MONTHLY' ? acc + s.amount : acc + s.amount / 12, 0),
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Subscriptions"
                description="Manage all company subscriptions."
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <StatCard title="Total Subscriptions" value={kpis.total} icon={<CreditCard className="h-4 w-4" />} />
                <StatCard title="Active Subscriptions" value={kpis.active} icon={<Users className="h-4 w-4" />} />
                <StatCard title="Trial Accounts" value={kpis.trial} icon={<Clock className="h-4 w-4" />} />
                <StatCard title="Past Due" value={kpis.pastDue} icon={<AlertTriangle className="h-4 w-4" />} />
                <StatCard title="MRR" value={`$${(kpis.mrr / 1000).toFixed(1)}k`} icon={<DollarSign className="h-4 w-4" />} />
            </div>
            <DataTable columns={columns} data={subscriptionsData} />
        </div>
    );
}
