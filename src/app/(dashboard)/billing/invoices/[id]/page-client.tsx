"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { RecordPaymentModal } from "@/components/billing/invoices/modals/record-payment-modal";
import { PageNotFoundState } from "@/components/shared/page-state";
import { downloadInvoiceDocument, printInvoiceDocument } from "@/lib/billing-utils";
import { useControlRoomStore } from "@/lib/control-room-store";

import {
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle,
    CreditCard,
    Download,
    Printer,
    Send,
    XCircle,
} from "lucide-react";

const STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "destructive" | "outline"> = {
    PAID: "default",
    SENT: "secondary",
    OVERDUE: "destructive",
    DRAFT: "outline",
    VOID: "outline",
};

const formatCurrency = (value: number) =>
    `$${value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function InvoiceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { hydrated, state, updateInvoice } = useControlRoomStore();
    const invoice = state.invoices.find((item) => item.id === id);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    if (!invoice) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Invoice not found"
                description="This invoice ID is not available in the current billing dataset."
                onAction={() => router.push("/billing/invoices")}
                actionLabel="Back to Invoices"
            />
        );
    }

    const canRecordPayment =
        invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.VOID;

    const handleMarkPaid = () => {
        updateInvoice(id, {
            ...invoice,
            status: InvoiceStatus.PAID,
            paidAmount: invoice.total,
            dueAmount: 0,
            paidDate: new Date().toISOString().split("T")[0],
        });
        toast.success("Invoice marked as paid.");
    };

    const handleVoid = () => {
        updateInvoice(id, { ...invoice, status: InvoiceStatus.VOID });
        toast.info("Invoice voided.");
    };

    const handleSend = () => {
        updateInvoice(id, { ...invoice, status: InvoiceStatus.SENT });
        toast.success("Invoice sent to client.", {
            description: `Email queued for ${invoice.invoiceNumber}.`,
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <Button
                variant="ghost"
                className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary"
                onClick={() => router.push("/billing/invoices")}
            >
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Invoices
            </Button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold tracking-tight">{invoice.invoiceNumber}</h1>
                        <Badge variant={STATUS_VARIANT[invoice.status]} className="text-sm">
                            {invoice.status}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                        {invoice.companyName} | {invoice.plan} | {invoice.billingCycle}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-3xl font-bold text-primary">{formatCurrency(invoice.total)}</p>
                    {invoice.dueAmount > 0 && (
                        <p className="text-sm text-destructive font-medium">
                            {formatCurrency(invoice.dueAmount)} outstanding
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-3 space-y-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center gap-2">
                                <Building2 className="h-4 w-4" /> Bill To
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1 text-sm">
                            <p className="font-semibold">{invoice.companyName}</p>
                            <p className="text-muted-foreground">{invoice.plan} Plan</p>
                            <p className="text-muted-foreground">{invoice.billingCycle}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center gap-2">
                                <Calendar className="h-4 w-4" /> Dates
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Issue Date</span>
                                <span className="font-medium">
                                    {format(new Date(invoice.issueDate), "MMM dd, yyyy")}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Due Date</span>
                                <span
                                    className={`font-medium ${
                                        new Date(invoice.dueDate) < new Date() &&
                                        invoice.status !== InvoiceStatus.PAID
                                            ? "text-destructive"
                                            : ""
                                    }`}
                                >
                                    {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                                </span>
                            </div>
                            {invoice.paidDate && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Paid Date</span>
                                    <span className="font-medium text-emerald-600">
                                        {format(new Date(invoice.paidDate), "MMM dd, yyyy")}
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {invoice.notes && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Notes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="lg:col-span-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Line Items</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-0">
                                <div className="grid grid-cols-12 gap-1 text-xs font-medium text-muted-foreground pb-2 border-b">
                                    <span className="col-span-5">Item</span>
                                    <span className="col-span-2 text-center">Qty</span>
                                    <span className="col-span-2 text-right">Unit Price</span>
                                    <span className="col-span-3 text-right">Total</span>
                                </div>

                                {invoice.lineItems.map((lineItem) => (
                                    <div key={lineItem.id} className="grid grid-cols-12 gap-1 py-2.5 border-b last:border-0 text-sm">
                                        <div className="col-span-5">
                                            <p className="font-medium">{lineItem.name}</p>
                                            {lineItem.description && (
                                                <p className="text-xs text-muted-foreground">
                                                    {lineItem.description}
                                                </p>
                                            )}
                                        </div>
                                        <span className="col-span-2 text-center text-muted-foreground">
                                            {lineItem.quantity}
                                        </span>
                                        <span className="col-span-2 text-right text-muted-foreground">
                                            {formatCurrency(lineItem.unitPrice)}
                                        </span>
                                        <span className="col-span-3 text-right font-semibold tabular-nums">
                                            {formatCurrency(lineItem.total)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {invoice.payments.length > 0 && (
                        <Card className="mt-4">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Payment History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {invoice.payments.map((payment) => (
                                        <div key={payment.id} className="flex items-center justify-between p-2.5 border rounded-md text-sm">
                                            <div>
                                                <p className="font-medium">
                                                    {payment.method.replace("_", " ")}
                                                    {payment.transactionId ? ` | ${payment.transactionId}` : ""}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {format(new Date(payment.date), "MMM dd, yyyy")}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-emerald-600">
                                                    {formatCurrency(payment.amount)}
                                                </span>
                                                <Badge variant="default" className="text-[10px]">
                                                    SUCCESS
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="lg:col-span-3">
                    <Card className="sticky top-6">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="tabular-nums">{formatCurrency(invoice.amount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax ({invoice.taxRate}%)</span>
                                <span className="tabular-nums">{formatCurrency(invoice.tax)}</span>
                            </div>
                            {invoice.discount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Discount</span>
                                    <span className="tabular-nums text-emerald-600">
                                        -{formatCurrency(invoice.discount)}
                                    </span>
                                </div>
                            )}
                            <Separator />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span className="tabular-nums">{formatCurrency(invoice.total)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-emerald-600">Paid</span>
                                <span className="tabular-nums text-emerald-600 font-medium">
                                    {formatCurrency(invoice.paidAmount)}
                                </span>
                            </div>
                            {invoice.dueAmount > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-destructive font-semibold">Due</span>
                                    <span className="tabular-nums text-destructive font-semibold">
                                        {formatCurrency(invoice.dueAmount)}
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 pb-6 border-t">
                <Button variant="outline" onClick={() => downloadInvoiceDocument(invoice)}>
                    <Download className="h-4 w-4 mr-2" /> Download Invoice
                </Button>
                <Button variant="outline" onClick={() => printInvoiceDocument(invoice)}>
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
                    <Button
                        variant="outline"
                        className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                        onClick={handleMarkPaid}
                    >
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
                onSuccess={(updated) => updateInvoice(updated.id, updated)}
            />
        </div>
    );
}
