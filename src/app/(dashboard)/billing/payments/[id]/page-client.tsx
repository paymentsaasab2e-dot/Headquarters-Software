"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";

import { Payment } from "@/lib/types/payment";
import { PageNotFoundState } from "@/components/shared/page-state";
import { RefundPaymentModal } from "@/components/billing/payments/modals/refund-payment-modal";
import { PaymentFailureDialog } from "@/components/billing/payments/payment-failure-dialog";
import { STATUS_VARIANT } from "@/components/billing/payments/table/columns";
import { downloadPaymentReceipt, getPaymentMethodLabel } from "@/lib/billing-utils";
import { useControlRoomStore } from "@/lib/control-room-store";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    AlertTriangle,
    ArrowLeft,
    Building2,
    Copy,
    Download,
    FileText,
    Receipt,
    RefreshCw,
} from "lucide-react";

const formatCurrency = (value: number) =>
    `$${value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function PaymentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { hydrated, state, updatePayment } = useControlRoomStore();
    const payment = state.payments.find((item) => item.id === id);
    const [isRefundOpen, setIsRefundOpen] = useState(false);
    const [isFailureDialogOpen, setIsFailureDialogOpen] = useState(false);

    if (!payment) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Payment not found"
                description="This payment reference is not available in the current transaction dataset."
                onAction={() => router.push("/billing/payments")}
                actionLabel="Back to Payments"
            />
        );
    }

    const invoice = state.invoices.find((item) => item.invoiceNumber === payment.invoiceNumber);

    const handleRetry = () => {
        updatePayment(id, {
            ...payment,
            status: "SUCCESS",
            transactionId: payment.transactionId || `retry_${Date.now()}`,
            notes: "Payment retry succeeded after manual control room review.",
            date: new Date().toISOString(),
        });
        setIsFailureDialogOpen(false);
        toast.success("Payment retried successfully");
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <Button
                variant="ghost"
                className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary"
                onClick={() => router.push("/billing/payments")}
            >
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Payments
            </Button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold tracking-tight">{payment.paymentId}</h1>
                        <Badge variant={STATUS_VARIANT[payment.status]} className="text-sm">
                            {payment.status}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                        {payment.companyName} | {format(new Date(payment.date), "MMM dd, yyyy 'at' h:mm a")}
                    </p>
                </div>
                <div className="text-right">
                    <p
                        className={`text-3xl font-bold ${
                            payment.status === "REFUNDED"
                                ? "text-amber-600 line-through decoration-2"
                                : "text-emerald-600"
                        }`}
                    >
                        {formatCurrency(payment.amount)}
                    </p>
                    {payment.status === "REFUNDED" && (
                        <p className="text-sm text-amber-600 font-medium">Refunded</p>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap gap-3 pb-2 border-b">
                <Button
                    variant="outline"
                    onClick={() => downloadPaymentReceipt(payment, invoice)}
                >
                    <Download className="h-4 w-4 mr-2" /> Download Receipt
                </Button>
                {payment.status === "SUCCESS" && (
                    <Button
                        variant="outline"
                        className="text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                        onClick={() => setIsRefundOpen(true)}
                    >
                        <RefreshCw className="h-4 w-4 mr-2" /> Refund Payment
                    </Button>
                )}
                {payment.status === "FAILED" && (
                    <>
                        <Button variant="outline" onClick={() => setIsFailureDialogOpen(true)}>
                            <AlertTriangle className="h-4 w-4 mr-2" /> View Error
                        </Button>
                        <Button onClick={handleRetry}>
                            <RefreshCw className="h-4 w-4 mr-2" /> Retry Transaction
                        </Button>
                    </>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
                <div className="lg:col-span-2 space-y-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Receipt className="h-4 w-4" /> Payment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Payment Method</p>
                                    <p className="font-medium">{getPaymentMethodLabel(payment.method)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Transaction ID</p>
                                    <div className="flex items-center gap-2">
                                        <p className="font-mono font-medium">
                                            {payment.transactionId || "--"}
                                        </p>
                                        {payment.transactionId && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-5 w-5 rounded-sm"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(payment.transactionId);
                                                    toast.success("Transaction ID copied");
                                                }}
                                            >
                                                <Copy className="h-3 w-3" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Gateway</p>
                                    <p className="font-medium">{payment.gateway}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Amount</p>
                                    <p className="font-medium">{formatCurrency(payment.amount)}</p>
                                </div>
                            </div>

                            {payment.notes && (
                                <>
                                    <Separator />
                                    <div className="space-y-1 pt-1">
                                        <p className="text-muted-foreground">Notes & Log</p>
                                        <p className="text-sm bg-muted/40 p-3 rounded-md">
                                            {payment.notes}
                                        </p>
                                    </div>
                                </>
                            )}

                            {payment.status === "FAILED" && (
                                <div className="flex gap-2 p-3 mt-4 rounded-md border border-destructive/20 bg-destructive/10 text-sm">
                                    <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <p className="font-medium text-destructive">Payment Failed</p>
                                        <p className="text-muted-foreground">
                                            Review the gateway detail and retry the transaction when the customer confirms the payment method is valid.
                                        </p>
                                        <div className="flex gap-2 pt-1">
                                            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setIsFailureDialogOpen(true)}>
                                                View failure detail
                                            </Button>
                                            <Button size="sm" className="h-7 text-xs" onClick={handleRetry}>
                                                Retry transaction
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Building2 className="h-4 w-4" /> Customer & Invoice
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="space-y-1">
                                <p className="text-muted-foreground">Company</p>
                                <p className="font-medium">{payment.companyName}</p>
                            </div>

                            <Separator />

                            {invoice ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <p className="text-muted-foreground">Linked Invoice</p>
                                        <Badge
                                            variant={invoice.status === "PAID" ? "default" : "outline"}
                                            className="text-[10px]"
                                        >
                                            {invoice.status}
                                        </Badge>
                                    </div>
                                    <div className="p-3 rounded-md bg-muted/40 border space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span
                                                className="font-medium text-primary hover:underline cursor-pointer"
                                                onClick={() => router.push(`/billing/invoices/${invoice.id}`)}
                                            >
                                                {invoice.invoiceNumber}
                                            </span>
                                            <span className="font-medium tabular-nums">
                                                {formatCurrency(invoice.total)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                                            <span>Due: {format(new Date(invoice.dueDate), "MMM dd, yyyy")}</span>
                                            {invoice.dueAmount > 0 && (
                                                <span className="text-destructive font-medium">
                                                    {formatCurrency(invoice.dueAmount)} due
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => router.push(`/billing/invoices/${invoice.id}`)}
                                    >
                                        <FileText className="h-4 w-4 mr-2" /> View Full Invoice
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Linked Invoice</p>
                                    <p className="font-medium">{payment.invoiceNumber}</p>
                                    <p className="text-xs text-muted-foreground">
                                        Invoice details are currently unavailable.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <RefundPaymentModal
                isOpen={isRefundOpen}
                onClose={() => setIsRefundOpen(false)}
                payment={payment}
                onSuccess={(updated) => updatePayment(updated.id, updated)}
            />
            <PaymentFailureDialog
                open={isFailureDialogOpen}
                payment={payment.status === "FAILED" ? payment : null}
                onClose={() => setIsFailureDialogOpen(false)}
                onRetry={handleRetry}
            />
        </div>
    );
}
