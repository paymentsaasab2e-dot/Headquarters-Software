"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefundPaymentModal } from "@/components/billing/payments/modals/refund-payment-modal";
import { getPaymentColumns } from "@/components/billing/payments/table/columns";

import { mockPayments } from "@/lib/mock/payments-data";
import { Payment } from "@/lib/types/payment";
import { mockInvoices } from "@/lib/mock/invoices-data";

import {
    DollarSign, CheckCircle, XCircle, RefreshCw,
    Download, CreditCard
} from "lucide-react";

export default function PaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState<Payment[]>(mockPayments);
    
    // Filters
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [methodFilter, setMethodFilter] = useState("ALL");
    
    const [refundTarget, setRefundTarget] = useState<Payment | null>(null);

    // Filter Logic (only non-search filters; DataTable handles global search)
    const filteredPayments = useMemo(() => {
        return payments.filter(p => {
            const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
            const matchesMethod = methodFilter === "ALL" || p.method === methodFilter;
            return matchesStatus && matchesMethod;
        });
    }, [payments, statusFilter, methodFilter]);

    // KPI logic
    const totalCollected = filteredPayments.filter(p => p.status === "SUCCESS").reduce((s, p) => s + p.amount, 0);
    const successCount = filteredPayments.filter(p => p.status === "SUCCESS").length;
    const failedCount = filteredPayments.filter(p => p.status === "FAILED").length;
    const refundedAmount = filteredPayments.filter(p => p.status === "REFUNDED").reduce((s, p) => s + p.amount, 0);

    const activeFilterCount = (statusFilter !== "ALL" ? 1 : 0) + (methodFilter !== "ALL" ? 1 : 0);
    const resetFilters = () => { setStatusFilter("ALL"); setMethodFilter("ALL"); };

    const handleExport = () => {
        const rows = [
            ["Payment ID", "Invoice", "Company", "Amount", "Method", "Date", "Status", "Transaction ID"],
            ...filteredPayments.map(p => [
                p.paymentId, p.invoiceNumber, p.companyName,
                p.amount.toFixed(2), p.method, p.date, p.status, p.transactionId || ""
            ]),
        ];
        const csv = rows.map(r => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = "payments_export.csv"; a.click();
        URL.revokeObjectURL(url);
        toast.success("Payments exported as CSV", { description: `${filteredPayments.length} records exported.` });
    };

    const columns = getPaymentColumns({
        onView: (p) => router.push(`/billing/payments/${p.paymentId}`),
        onViewInvoice: (p) => {
            const inv = mockInvoices.find(i => i.invoiceNumber === p.invoiceNumber);
            if (inv) router.push(`/billing/invoices/${inv.id}`);
            else toast.error("Invoice not found.");
        },
        onRefund: (p) => setRefundTarget(p),
    });

    return (
        <div className="flex-1 space-y-6">
            <PageHeader
                title="Payments"
                description="Track all payment transactions, manage refunds, and export data."
                action={
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="h-4 w-4 mr-2" /> Export CSV
                    </Button>
                }
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    title="Total Collected"
                    value={`$${totalCollected.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon={<DollarSign className="h-4 w-4 text-emerald-500" />}
                />
                <StatCard
                    title="Successful"
                    value={successCount.toString()}
                    icon={<CheckCircle className="h-4 w-4 text-emerald-500" />}
                />
                <StatCard
                    title="Failed"
                    value={failedCount.toString()}
                    icon={<XCircle className="h-4 w-4 text-destructive" />}
                />
                <StatCard
                    title="Refunded"
                    value={`$${refundedAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon={<RefreshCw className="h-4 w-4 text-amber-500" />}
                />
            </div>

            <TableSection>
                <DataTable
                    columns={columns}
                    data={filteredPayments}
                    searchPlaceholder="Search payment ID, company, txn ID..."
                    activeFilterCount={activeFilterCount}
                    onResetFilters={resetFilters}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Statuses</SelectItem>
                                        <SelectItem value="SUCCESS">Success</SelectItem>
                                        <SelectItem value="FAILED">Failed</SelectItem>
                                        <SelectItem value="REFUNDED">Refunded</SelectItem>
                                        <SelectItem value="PENDING">Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Payment Method</label>
                                <Select value={methodFilter} onValueChange={(val) => setMethodFilter(val || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Methods" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Methods</SelectItem>
                                        <SelectItem value="CARD">Card</SelectItem>
                                        <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                                        <SelectItem value="UPI">UPI</SelectItem>
                                        <SelectItem value="STRIPE">Stripe</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            <RefundPaymentModal
                isOpen={!!refundTarget}
                onClose={() => setRefundTarget(null)}
                payment={refundTarget}
                onSuccess={(updated) => {
                    setPayments(prev => prev.map(p => p.paymentId === updated.paymentId ? updated : p));
                    setRefundTarget(null);
                }}
            />
        </div>
    );
}
