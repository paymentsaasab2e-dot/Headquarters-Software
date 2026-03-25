"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table/data-table";
import { RevenueChart } from "@/components/billing/revenue-chart";

import { mockInvoices } from "@/lib/mock/invoices-data";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { getInvoiceColumns } from "@/components/billing/invoices/table/columns";
import { CreateInvoiceModal } from "@/components/billing/invoices/modals/create-invoice-modal";
import { RecordPaymentModal } from "@/components/billing/invoices/modals/record-payment-modal";

import {
    FileText, Download, FileCheck, AlertCircle, Clock, DollarSign
} from "lucide-react";

// Auto-apply overdue to invoices past their due date that aren't paid/void
function applyOverdueLogic(invoices: Invoice[]): Invoice[] {
    const now = new Date();
    return invoices.map(inv => {
        if (
            inv.status === InvoiceStatus.SENT &&
            new Date(inv.dueDate) < now
        ) {
            return { ...inv, status: InvoiceStatus.OVERDUE };
        }
        return inv;
    });
}

export default function InvoicesPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>(() => applyOverdueLogic(mockInvoices));
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [paymentTarget, setPaymentTarget] = useState<Invoice | null>(null);

    // KPI metrics
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter(i => i.status === InvoiceStatus.PAID).length;
    const overdueInvoices = invoices.filter(i => i.status === InvoiceStatus.OVERDUE).length;
    const draftInvoices = invoices.filter(i => i.status === InvoiceStatus.DRAFT).length;
    const revenueCollected = invoices
        .filter(i => i.status === InvoiceStatus.PAID)
        .reduce((sum, i) => sum + i.total, 0);

    const handleExport = () => {
        const rows = [
            ["Invoice No", "Company", "Plan", "Amount", "Tax", "Discount", "Total", "Status", "Issue Date", "Due Date"],
            ...invoices.map(i => [
                i.invoiceNumber, i.companyName, i.plan,
                i.amount.toFixed(2), i.tax.toFixed(2), i.discount.toFixed(2), i.total.toFixed(2),
                i.status, i.issueDate, i.dueDate
            ]),
        ];
        const csv = rows.map(r => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = "invoices.csv"; a.click();
        URL.revokeObjectURL(url);
        toast.success("Invoices exported as CSV");
    };

    const updateInvoice = (updated: Invoice) => {
        setInvoices(prev => prev.map(i => i.id === updated.id ? updated : i));
    };

    const columns = getInvoiceColumns({
        onView: (inv) => router.push(`/billing/invoices/${inv.id}`),
        onEdit: (inv) => toast.info("Edit", { description: `Editing ${inv.invoiceNumber}` }),
        onRecordPayment: (inv) => setPaymentTarget(inv),
        onMarkPaid: (inv) => {
            updateInvoice({
                ...inv,
                status: InvoiceStatus.PAID,
                paidAmount: inv.total,
                dueAmount: 0,
                paidDate: new Date().toISOString().split("T")[0],
            });
            toast.success("Invoice marked as paid.", { description: inv.invoiceNumber });
        },
        onSend: (inv) => {
            updateInvoice({ ...inv, status: InvoiceStatus.SENT });
            toast.success("Invoice sent to client.", { description: inv.invoiceNumber });
        },
        onDownload: (inv) => {
            const rows = [
                ["Invoice No", "Company", "Amount", "Status", "Issue Date", "Due Date"],
                [inv.invoiceNumber, inv.companyName, inv.total.toFixed(2), inv.status, inv.issueDate, inv.dueDate],
            ];
            const csv = rows.map(r => r.join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = `${inv.invoiceNumber}.csv`; a.click();
            URL.revokeObjectURL(url);
            toast.success(`Downloaded ${inv.invoiceNumber}`);
        },
        onVoid: (inv) => {
            updateInvoice({ ...inv, status: InvoiceStatus.VOID });
            toast.info("Invoice voided.", { description: inv.invoiceNumber });
        },
        onDelete: (inv) => {
            setInvoices(prev => prev.filter(i => i.id !== inv.id));
            toast.success("Draft deleted.", { description: inv.invoiceNumber });
        },
    });

    return (
        <div className="flex-1 space-y-6">
            <PageHeader
                title="Invoices"
                description="Manage billing, view outstanding balances, and track revenue collection."
                action={
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleExport}>
                            <Download className="mr-2 h-4 w-4" /> Export CSV
                        </Button>
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <FileText className="mr-2 h-4 w-4" /> Create Invoice
                        </Button>
                    </div>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard
                    title="Total Invoices"
                    value={totalInvoices.toString()}
                    icon={<FileText className="h-4 w-4 text-muted-foreground" />}
                />
                <StatCard
                    title="Revenue Collected"
                    value={`$${revenueCollected.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon={<DollarSign className="h-4 w-4 text-emerald-500" />}
                />
                <StatCard
                    title="Paid"
                    value={paidInvoices.toString()}
                    icon={<FileCheck className="h-4 w-4 text-emerald-500" />}
                />
                <StatCard
                    title="Overdue"
                    value={overdueInvoices.toString()}
                    icon={<AlertCircle className="h-4 w-4 text-destructive" />}
                    trend={{ value: 0, isPositive: false }}
                />
                <StatCard
                    title="Drafts"
                    value={draftInvoices.toString()}
                    icon={<Clock className="h-4 w-4 text-amber-500" />}
                />
            </div>

            {/* Revenue Chart */}
            <div className="grid grid-cols-1 gap-4">
                <RevenueChart />
            </div>

            {/* Invoices Table */}
            <div className="bg-card rounded-lg border shadow-sm">
                <div className="p-4 border-b">
                    <h2 className="font-semibold text-lg flex items-center gap-2">
                        All Invoices
                    </h2>
                </div>
                <div className="p-4">
                    <DataTable
                        columns={columns}
                        data={invoices}
                        searchPlaceholder="Search company..."
                    />
                </div>
            </div>

            {/* Modals */}
            <CreateInvoiceModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={(inv) => {
                    setInvoices(prev => [inv, ...prev]);
                    setIsCreateOpen(false);
                }}
            />
            <RecordPaymentModal
                isOpen={!!paymentTarget}
                onClose={() => setPaymentTarget(null)}
                invoice={paymentTarget}
                onSuccess={(updated) => {
                    updateInvoice(updated);
                    setPaymentTarget(null);
                }}
            />
        </div>
    );
}
