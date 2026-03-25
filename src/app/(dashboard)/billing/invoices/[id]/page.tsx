"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { mockInvoices } from "@/lib/mock/invoices-data";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { RecordPaymentModal } from "@/components/billing/invoices/modals/record-payment-modal";

import {
    ArrowLeft, Download, Send, CreditCard,
    CheckCircle, XCircle, Printer, Building2, Calendar
} from "lucide-react";

const STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "destructive" | "outline"> = {
    PAID: "default",
    SENT: "secondary",
    OVERDUE: "destructive",
    DRAFT: "outline",
    VOID: "outline",
};

const fmt = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function InvoiceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [invoice, setInvoice] = useState<Invoice | undefined>(
        mockInvoices.find(i => i.id === id) || mockInvoices[0]
    );
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    if (!invoice) return <div className="p-8 text-center text-muted-foreground">Invoice not found.</div>;

    const handleMarkPaid = () => {
        setInvoice({
            ...invoice,
            status: InvoiceStatus.PAID,
            paidAmount: invoice.total,
            dueAmount: 0,
            paidDate: new Date().toISOString().split("T")[0],
        });
        toast.success("Invoice marked as paid.");
    };

    const handleVoid = () => {
        setInvoice({ ...invoice, status: InvoiceStatus.VOID });
        toast.info("Invoice voided.");
    };

    const handleSend = () => {
        setInvoice({ ...invoice, status: InvoiceStatus.SENT });
        toast.success("Invoice sent to client.", { description: `Email sent for ${invoice.invoiceNumber}` });
    };

    const handleDownload = () => {
        // CSV export for now
        const rows = [
            ["Invoice No", "Company", "Amount", "Status", "Issue Date", "Due Date"],
            [invoice.invoiceNumber, invoice.companyName, invoice.total.toFixed(2), invoice.status, invoice.issueDate, invoice.dueDate],
        ];
        const csv = rows.map(r => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `${invoice.invoiceNumber}.csv`; a.click();
        URL.revokeObjectURL(url);
        toast.success("Invoice downloaded.");
    };

    const canRecordPayment = invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.VOID;

    return (
        <div className="space-y-6 animate-in fade-in">
            {/* Back navigation */}
            <Button variant="ghost" className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary" onClick={() => router.push("/billing/invoices")}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Invoices
            </Button>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold tracking-tight">{invoice.invoiceNumber}</h1>
                        <Badge variant={STATUS_VARIANT[invoice.status]} className="text-sm">{invoice.status}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">{invoice.companyName} · {invoice.plan}</p>
                </div>
                <div className="text-right">
                    <p className="text-3xl font-bold text-primary">{fmt(invoice.total)}</p>
                    {invoice.dueAmount > 0 && (
                        <p className="text-sm text-destructive font-medium">{fmt(invoice.dueAmount)} outstanding</p>
                    )}
                </div>
            </div>

            {/* 3-column body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* LEFT: Info */}
                <div className="lg:col-span-3 space-y-4">
                    <Card>
                        <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4" /> Bill To</CardTitle></CardHeader>
                        <CardContent className="space-y-1 text-sm">
                            <p className="font-semibold">{invoice.companyName}</p>
                            <p className="text-muted-foreground">{invoice.plan} Plan</p>
                            <p className="text-muted-foreground">{invoice.billingCycle}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Calendar className="h-4 w-4" /> Dates</CardTitle></CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Issue Date</span>
                                <span className="font-medium">{format(new Date(invoice.issueDate), "MMM dd, yyyy")}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Due Date</span>
                                <span className={`font-medium ${new Date(invoice.dueDate) < new Date() && invoice.status !== InvoiceStatus.PAID ? "text-destructive" : ""}`}>
                                    {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                                </span>
                            </div>
                            {invoice.paidDate && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Paid Date</span>
                                    <span className="font-medium text-emerald-600">{format(new Date(invoice.paidDate), "MMM dd, yyyy")}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {invoice.notes && (
                        <Card>
                            <CardHeader className="pb-3"><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* CENTER: Line Items */}
                <div className="lg:col-span-6">
                    <Card>
                        <CardHeader className="pb-3"><CardTitle className="text-sm">Line Items</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-0">
                                <div className="grid grid-cols-12 gap-1 text-xs font-medium text-muted-foreground pb-2 border-b">
                                    <span className="col-span-5">Item</span>
                                    <span className="col-span-2 text-center">Qty</span>
                                    <span className="col-span-2 text-right">Unit Price</span>
                                    <span className="col-span-3 text-right">Total</span>
                                </div>
                                {invoice.lineItems.map((li) => (
                                    <div key={li.id} className="grid grid-cols-12 gap-1 py-2.5 border-b last:border-0 text-sm">
                                        <div className="col-span-5">
                                            <p className="font-medium">{li.name}</p>
                                            {li.description && <p className="text-xs text-muted-foreground">{li.description}</p>}
                                        </div>
                                        <span className="col-span-2 text-center text-muted-foreground">{li.quantity}</span>
                                        <span className="col-span-2 text-right text-muted-foreground">{fmt(li.unitPrice)}</span>
                                        <span className="col-span-3 text-right font-semibold tabular-nums">{fmt(li.total)}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment History */}
                    {invoice.payments.length > 0 && (
                        <Card className="mt-4">
                            <CardHeader className="pb-3"><CardTitle className="text-sm">Payment History</CardTitle></CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {invoice.payments.map((p) => (
                                        <div key={p.id} className="flex items-center justify-between p-2.5 border rounded-md text-sm">
                                            <div>
                                                <p className="font-medium">{p.method.replace("_", " ")} {p.transactionId ? `· ${p.transactionId}` : ""}</p>
                                                <p className="text-xs text-muted-foreground">{format(new Date(p.date), "MMM dd, yyyy")}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-emerald-600">{fmt(p.amount)}</span>
                                                <Badge variant="default" className="text-[10px]">SUCCESS</Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* RIGHT: Summary */}
                <div className="lg:col-span-3">
                    <Card className="sticky top-6">
                        <CardHeader className="pb-3"><CardTitle className="text-sm">Summary</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="tabular-nums">{fmt(invoice.amount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax ({invoice.taxRate ?? 10}%)</span>
                                <span className="tabular-nums">{fmt(invoice.tax)}</span>
                            </div>
                            {invoice.discount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Discount</span>
                                    <span className="tabular-nums text-emerald-600">-{fmt(invoice.discount)}</span>
                                </div>
                            )}
                            <Separator />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span className="tabular-nums">{fmt(invoice.total)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-emerald-600">Paid</span>
                                <span className="tabular-nums text-emerald-600 font-medium">{fmt(invoice.paidAmount)}</span>
                            </div>
                            {invoice.dueAmount > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-destructive font-semibold">Due</span>
                                    <span className="tabular-nums text-destructive font-semibold">{fmt(invoice.dueAmount)}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap gap-3 pt-4 pb-6 border-t">
                <Button variant="outline" onClick={handleDownload}>
                    <Download className="h-4 w-4 mr-2" /> Download CSV
                </Button>
                <Button variant="outline" onClick={() => toast.info("Print functionality coming soon.")}>
                    <Printer className="h-4 w-4 mr-2" /> Print
                </Button>
                {invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.VOID && (
                    <Button variant="outline" onClick={handleSend}>
                        <Send className="h-4 w-4 mr-2" /> Send Invoice
                    </Button>
                )}
                {canRecordPayment && (
                    <Button onClick={() => setIsPaymentOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                        <CreditCard className="h-4 w-4 mr-2" /> Record Payment
                    </Button>
                )}
                {invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.VOID && (
                    <Button variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/20" onClick={handleMarkPaid}>
                        <CheckCircle className="h-4 w-4 mr-2" /> Mark as Paid
                    </Button>
                )}
                {invoice.status !== InvoiceStatus.VOID && invoice.status !== InvoiceStatus.PAID && (
                    <Button variant="outline" className="text-muted-foreground" onClick={handleVoid}>
                        <XCircle className="h-4 w-4 mr-2" /> Void Invoice
                    </Button>
                )}
            </div>

            <RecordPaymentModal
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                invoice={invoice}
                onSuccess={setInvoice}
            />
        </div>
    );
}
