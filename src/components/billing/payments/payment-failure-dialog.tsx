"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

import { Payment } from "@/lib/types/payment";
import { getPaymentFailureReason, getPaymentMethodLabel } from "@/lib/billing-utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PaymentFailureDialogProps {
    open: boolean;
    payment: Payment | null;
    onClose: () => void;
    onRetry?: (payment: Payment) => void;
}

export function PaymentFailureDialog({
    open,
    payment,
    onClose,
    onRetry,
}: PaymentFailureDialogProps) {
    if (!payment) {
        return null;
    }

    const failureReason = getPaymentFailureReason(payment);

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Payment Failure Detail
                    </DialogTitle>
                    <DialogDescription>
                        Review what blocked {payment.paymentId} before retrying the transaction.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 text-sm">
                    <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Company</span>
                            <span className="font-medium">{payment.companyName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Invoice</span>
                            <span className="font-medium">{payment.invoiceNumber}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Method</span>
                            <span className="font-medium">{getPaymentMethodLabel(payment.method)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Gateway</span>
                            <span className="font-medium">{payment.gateway}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Transaction ID</span>
                            <span className="font-mono text-xs">{payment.transactionId || "--"}</span>
                        </div>
                    </div>

                    <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                        <p className="font-medium text-destructive">Gateway response</p>
                        <p className="mt-2 text-muted-foreground">{failureReason}</p>
                        {payment.notes && (
                            <p className="mt-3 rounded-md bg-background/80 px-3 py-2 text-xs text-muted-foreground">
                                {payment.notes}
                            </p>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                    {onRetry && (
                        <Button onClick={() => onRetry(payment)}>
                            <RotateCcw className="h-4 w-4 mr-2" /> Retry Payment
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
