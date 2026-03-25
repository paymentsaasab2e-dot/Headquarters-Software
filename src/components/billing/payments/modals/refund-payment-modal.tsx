"use client";

import { useState } from "react";
import {
    Dialog, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Payment } from "@/lib/types/payment";
import { toast } from "sonner";
import { RefreshCw, AlertTriangle } from "lucide-react";

const REFUND_REASONS = [
    "Duplicate payment",
    "Customer request",
    "Service not delivered",
    "Billing error",
    "Plan downgrade credit",
    "Other",
];

interface RefundPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    payment: Payment | null;
    onSuccess: (updated: Payment, refundAmount: number) => void;
}

export function RefundPaymentModal({ isOpen, onClose, payment, onSuccess }: RefundPaymentModalProps) {
    const [refundType, setRefundType] = useState<"full" | "partial">("full");
    const [refundAmount, setRefundAmount] = useState("");
    const [reason, setReason] = useState("Customer request");
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!payment) return null;

    const resolvedAmount = refundType === "full" ? payment.amount : parseFloat(refundAmount) || 0;
    const isValid = resolvedAmount > 0 && resolvedAmount <= payment.amount && reason;

    const handleSubmit = async () => {
        if (!isValid) {
            toast.error("Enter a valid refund amount and reason.");
            return;
        }
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 800));

        const updated: Payment = {
            ...payment,
            status: "REFUNDED",
            notes: notes ? `Refund: ${reason}. ${notes}` : `Refund: ${reason}.`,
        };

        toast.success("Refund processed", {
            description: `$${resolvedAmount.toFixed(2)} refunded for ${payment.paymentId}`,
        });
        onSuccess(updated, resolvedAmount);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setRefundType("full"); setRefundAmount(""); setReason("Customer request"); setNotes("");
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={o => !o && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <RefreshCw className="h-5 w-5 text-amber-500" /> Refund Payment
                    </DialogTitle>
                    <DialogDescription>
                        Processing refund for <strong>{payment.paymentId}</strong>
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Payment Summary */}
                    <div className="flex items-center justify-between p-3 rounded-md border bg-muted/40 text-sm">
                        <div>
                            <p className="font-semibold">{payment.companyName}</p>
                            <p className="text-xs text-muted-foreground">{payment.invoiceNumber} · {payment.method}</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-lg">${payment.amount.toFixed(2)}</p>
                            <Badge variant="default" className="text-[10px]">SUCCESS</Badge>
                        </div>
                    </div>

                    {/* Warning */}
                    <div className="flex gap-2 p-3 rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 text-sm">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-amber-700 dark:text-amber-400">Refunds are irreversible. The payment status will be updated to REFUNDED.</p>
                    </div>

                    {/* Refund Type */}
                    <div className="space-y-2">
                        <Label>Refund Type</Label>
                        <RadioGroup value={refundType} onValueChange={(v: "full" | "partial") => setRefundType(v)} className="flex gap-4">
                            <div className="flex items-center gap-2">
                                <RadioGroupItem value="full" id="rf-full" />
                                <Label htmlFor="rf-full" className="cursor-pointer">
                                    Full — ${payment.amount.toFixed(2)}
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <RadioGroupItem value="partial" id="rf-partial" />
                                <Label htmlFor="rf-partial" className="cursor-pointer">Partial amount</Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {refundType === "partial" && (
                        <div className="space-y-1.5">
                            <Label>Refund Amount <span className="text-destructive">*</span></Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                                <Input
                                    className="pl-7"
                                    type="number"
                                    min={0.01}
                                    max={payment.amount}
                                    step={0.01}
                                    placeholder={payment.amount.toFixed(2)}
                                    value={refundAmount}
                                    onChange={e => setRefundAmount(e.target.value)}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">Max: ${payment.amount.toFixed(2)}</p>
                        </div>
                    )}

                    {/* Reason */}
                    <div className="space-y-1.5">
                        <Label>Reason <span className="text-destructive">*</span></Label>
                        <div className="flex flex-wrap gap-2">
                            {REFUND_REASONS.map(r => (
                                <button
                                    key={r}
                                    onClick={() => setReason(r)}
                                    className={`px-3 py-1 rounded-full border text-xs transition-colors ${
                                        reason === r
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
                                    }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <Label>Additional Notes</Label>
                        <Textarea rows={2} placeholder="Optional notes..." value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>

                    {/* Refund summary */}
                    <div className="flex justify-between items-center p-3 rounded-md border font-medium text-sm">
                        <span className="text-muted-foreground">Refund Total</span>
                        <span className="text-lg font-bold text-amber-600">
                            ${resolvedAmount.toFixed(2)}
                        </span>
                    </div>
                </div>

                <Separator />
                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    <Button
                        variant="destructive"
                        onClick={handleSubmit}
                        disabled={!isValid || isSubmitting}
                    >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        {isSubmitting ? "Processing..." : `Refund $${resolvedAmount.toFixed(2)}`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
