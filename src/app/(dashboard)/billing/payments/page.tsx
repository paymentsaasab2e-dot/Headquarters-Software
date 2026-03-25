"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RefundPaymentModal } from "@/components/billing/payments/modals/refund-payment-modal";
import { getPaymentColumns } from "@/components/billing/payments/table/columns";

import { mockPayments } from "@/lib/mock/payments-data";
import { Payment } from "@/lib/types/payment";
import { mockInvoices } from "@/lib/mock/invoices-data";

import {
    DollarSign, CheckCircle, XCircle, RefreshCw,
    Download, CreditCard, Search, SlidersHorizontal, X
} from "lucide-react";

export default function PaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState<Payment[]>(mockPayments);
    const [search, setSearch] = useState("");
    
    // Filters
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [methodFilter, setMethodFilter] = useState("ALL");
    
    const [refundTarget, setRefundTarget] = useState<Payment | null>(null);

    // Filter Logic
    const filteredPayments = useMemo(() => {
        return payments.filter(p => {
            const matchesSearch = !search || 
                p.companyName.toLowerCase().includes(search.toLowerCase()) ||
                p.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
                p.paymentId.toLowerCase().includes(search.toLowerCase()) ||
                (p.transactionId && p.transactionId.toLowerCase().includes(search.toLowerCase()));

            const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
            const matchesMethod = methodFilter === "ALL" || p.method === methodFilter;

            return matchesSearch && matchesStatus && matchesMethod;
        });
    }, [payments, search, statusFilter, methodFilter]);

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

            <div className="bg-card rounded-lg border shadow-sm">
                <div className="p-4 border-b space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-lg flex items-center gap-2">
                            <CreditCard className="h-5 w-5 text-muted-foreground" />
                            All Payments
                        </h2>
                        <Badge variant="secondary">{filteredPayments.length} records</Badge>
                    </div>

                    {/* Filter Bar */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by company, payment ID, txn ID..."
                                className="pl-9"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <Popover>
                            <PopoverTrigger>
                                <div>
                                    <Button variant="outline" className="gap-2 relative">
                                        <SlidersHorizontal className="h-4 w-4" />
                                        Filter
                                        {activeFilterCount > 0 && (
                                            <Badge variant="secondary" className="ml-1 h-5 px-1 rounded-sm text-xs">
                                                {activeFilterCount}
                                            </Badge>
                                        )}
                                    </Button>
                                </div>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-[320px] p-4">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-medium text-sm">Advanced Filters</h4>
                                        {activeFilterCount > 0 && (
                                            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-auto p-0 text-xs text-muted-foreground">
                                                Reset
                                            </Button>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                                        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "ALL")}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL">All Statuses</SelectItem>
                                                <SelectItem value="SUCCESS">Success</SelectItem>
                                                <SelectItem value="FAILED">Failed</SelectItem>
                                                <SelectItem value="REFUNDED">Refunded</SelectItem>
                                                <SelectItem value="PENDING">Pending</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-muted-foreground">Payment Method</label>
                                        <Select value={methodFilter} onValueChange={(val) => setMethodFilter(val || "ALL")}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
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
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>

                {filteredPayments.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        <XCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No payments found matching your search and filters.</p>
                        {activeFilterCount > 0 && (
                            <Button variant="link" onClick={resetFilters} className="mt-2">Clear filters</Button>
                        )}
                    </div>
                ) : (
                    <div className="p-0">
                        {/* the DataTable expects a raw array of data and an array of ColumnDef. It has its own search logic if we pass searchPlaceholder but since we implemented advanced logic here we can turn off the DataTable's internal search bar by not passing searchPlaceholder */}
                        <div className="p-4 border-b-0 pb-0">
                            <DataTable columns={columns} data={filteredPayments} searchPlaceholder="" />
                        </div>
                    </div>
                )}
            </div>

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
