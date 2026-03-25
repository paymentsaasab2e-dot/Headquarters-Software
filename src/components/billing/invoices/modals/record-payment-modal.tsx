"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Invoice, InvoicePaymentRecord, InvoiceStatus } from "@/lib/types/invoice";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";

const PAYMENT_METHODS: { value: InvoicePaymentRecord["method"]; label: string }[] = [
    { value: "CARD", label: "Credit / Debit Card" },
    { value: "UPI", label: "UPI" },
    { value: "BANK_TRANSFER", label: "Bank Transfer" },
    { value: "CASH", label: "Cash" },
];

interface RecordPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoice: Invoice | null;
    onSuccess: (updatedInvoice: Invoice) => void;
}

export function RecordPaymentModal({ isOpen, onClose, invoice, onSuccess }: RecordPaymentModalProps) {
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState<InvoicePaymentRecord["method"]>("CARD");
    const [transactionId, setTransactionId] = useState("");
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!invoice) return null;

    const amountNum = parseFloat(amount) || 0;
    const isFullPayment = amountNum >= invoice.dueAmount;

    const handleSubmit = async () => {
        if (!amount || amountNum <= 0) {
            toast.error("Enter a valid amount.");
            return;
        }
        if (amountNum > invoice.dueAmount) {
            toast.error(`Amount exceeds due amount of $${invoice.dueAmount.toFixed(2)}.`);
            return;
        }
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 800));

        const record: InvoicePaymentRecord = {
            id: `pay-${Date.now()}`,
            amount: amountNum,
            method,
            transactionId: transactionId || undefined,
            notes: notes || undefined,
            date: new Date().toISOString().split("T")[0],
        };

        const newPaid = Math.round((invoice.paidAmount + amountNum) * 100) / 100;
        const newDue = Math.round((invoice.dueAmount - amountNum) * 100) / 100;
        const newStatus = newDue <= 0
            ? InvoiceStatus.PAID
            : invoice.status === InvoiceStatus.OVERDUE
                ? InvoiceStatus.OVERDUE
                : InvoiceStatus.SENT;

        const updated: Invoice = {
            ...invoice,
            paidAmount: newPaid,
            dueAmount: Math.max(0, newDue),
            status: newStatus,
            paidDate: newDue <= 0 ? record.date : invoice.paidDate,
            payments: [...invoice.payments, record],
        };

        toast.success("Payment recorded", {
            description: `$${amountNum.toLocaleString()} via ${method} ${isFullPayment ? "— Invoice fully paid!" : "— Partial payment recorded."}`,
        });
        onSuccess(updated);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setAmount(""); setMethod("CARD"); setTransactionId(""); setNotes("");
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={o => !o && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" /> Record Payment
                    </DialogTitle>
                    <DialogDescription>
                        Recording payment for <strong>{invoice.invoiceNumber}</strong> — {invoice.companyName}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Due amount highlight */}
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted/40 border text-sm">
                        <span className="text-muted-foreground">Due Amount</span>
                        <span className="font-bold text-destructive">${invoice.dueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Amount <span className="text-destructive">*</span></Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                            <Input
                                className="pl-7"
                                type="number"
                                min={0.01}
                                step={0.01}
                                max={invoice.dueAmount}
                                placeholder={invoice.dueAmount.toFixed(2)}
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {isFullPayment && amountNum > 0 ? "✅ Full payment — invoice will be marked Paid" : `Partial: $${(invoice.dueAmount - amountNum).toFixed(2)} will remain due`}
                        </p>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Payment Method <span className="text-destructive">*</span></Label>
                        <Select value={method} onValueChange={(v) => setMethod(v as InvoicePaymentRecord["method"])}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {PAYMENT_METHODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Transaction ID</Label>
                        <Input placeholder="TXN123456..." value={transactionId} onChange={e => setTransactionId(e.target.value)} />
                    </div>

                    <div className="space-y-1.5">
                        <Label>Notes</Label>
                        <Textarea rows={2} placeholder="Optional payment notes..." value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>
                </div>

                <Separator />
                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!amount || isSubmitting}>
                        {isSubmitting ? "Recording..." : "Record Payment"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
