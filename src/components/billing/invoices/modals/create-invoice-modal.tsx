"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Invoice, InvoiceLineItem, InvoiceStatus } from "@/lib/types/invoice";
import { toast } from "sonner";
import { FileText, Plus, Save, Send, Trash2 } from "lucide-react";

const MOCK_COMPANIES = [
    { id: "comp-1", name: "Acme Corp", plan: "Enterprise", monthly: 499, yearly: 4990 },
    { id: "comp-2", name: "Globex Inc", plan: "Growth", monthly: 149, yearly: 1490 },
    { id: "comp-3", name: "Soylent Corp", plan: "Starter", monthly: 49, yearly: 490 },
    { id: "comp-4", name: "Initech", plan: "Growth", monthly: 149, yearly: 1490 },
    { id: "comp-5", name: "Umbrella Corp", plan: "Enterprise", monthly: 499, yearly: 4990 },
];

const DEFAULT_LINE_ITEM = (): InvoiceLineItem => ({
    id: `li-${Date.now()}-${Math.random()}`,
    name: "",
    description: "",
    quantity: 1,
    unitPrice: 0,
    total: 0,
});

interface CreateInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (invoice: Invoice) => void;
    initialInvoice?: Invoice | null;
}

export function CreateInvoiceModal({
    isOpen,
    onClose,
    onSuccess,
    initialInvoice = null,
}: CreateInvoiceModalProps) {
    const [companyId, setCompanyId] = useState("");
    const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
    const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([DEFAULT_LINE_ITEM()]);
    const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
    const [dueDate, setDueDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() + 30);
        return date.toISOString().split("T")[0];
    });
    const [taxRate, setTaxRate] = useState(10);
    const [discountFlat, setDiscountFlat] = useState(0);
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const company = useMemo(
        () => MOCK_COMPANIES.find((item) => item.id === companyId),
        [companyId]
    );
    const isEditMode = !!initialInvoice;

    const generatedPlanLineItem = useMemo(() => {
        if (!company) {
            return null;
        }

        const unitPrice = billingCycle === "MONTHLY" ? company.monthly : company.yearly;
        return {
            id: `li-template-${company.id}`,
            name: `${company.plan} Plan - ${billingCycle === "MONTHLY" ? "Monthly" : "Annual"} Subscription`,
            description: `Access to all ${company.plan} plan capabilities`,
            quantity: 1,
            unitPrice,
            total: unitPrice,
        } satisfies InvoiceLineItem;
    }, [billingCycle, company]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (initialInvoice) {
            setCompanyId(initialInvoice.companyId);
            setBillingCycle(initialInvoice.billingCycle);
            setLineItems(
                initialInvoice.lineItems.length > 0
                    ? initialInvoice.lineItems.map((item) => ({ ...item }))
                    : [DEFAULT_LINE_ITEM()]
            );
            setIssueDate(initialInvoice.issueDate);
            setDueDate(initialInvoice.dueDate);
            setTaxRate(initialInvoice.taxRate);
            setDiscountFlat(initialInvoice.discount);
            setNotes(initialInvoice.notes ?? "");
            return;
        }

        resetForm();
    }, [initialInvoice, isOpen]);

    useEffect(() => {
        if (!isOpen || !generatedPlanLineItem) {
            return;
        }

        setLineItems((previous) => {
            if (previous.length !== 1) {
                return previous;
            }

            const [current] = previous;
            const isAutofilledLine =
                !current.name ||
                /Plan\s+-\s+(Monthly|Annual)\s+Subscription$/i.test(current.name);

            if (!isAutofilledLine) {
                return previous;
            }

            return [{ ...generatedPlanLineItem, id: current.id }];
        });
    }, [generatedPlanLineItem, isOpen]);

    const updateLineItem = (index: number, field: keyof InvoiceLineItem, value: string | number) => {
        setLineItems((previous) =>
            previous.map((lineItem, lineItemIndex) => {
                if (lineItemIndex !== index) {
                    return lineItem;
                }

                const updated = { ...lineItem, [field]: value };
                if (field === "quantity" || field === "unitPrice") {
                    updated.total = Number(updated.quantity) * Number(updated.unitPrice);
                }

                return updated;
            })
        );
    };

    const removeLineItem = (index: number) => {
        setLineItems((previous) => previous.filter((_, lineItemIndex) => lineItemIndex !== index));
    };

    const addLineItem = () => {
        setLineItems((previous) => [...previous, DEFAULT_LINE_ITEM()]);
    };

    const subtotal = lineItems.reduce((sum, lineItem) => sum + lineItem.total, 0);
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const total = Math.round((subtotal + taxAmount - discountFlat) * 100) / 100;

    const resetForm = () => {
        setCompanyId("");
        setBillingCycle("MONTHLY");
        setLineItems([DEFAULT_LINE_ITEM()]);
        setIssueDate(new Date().toISOString().split("T")[0]);
        const date = new Date();
        date.setDate(date.getDate() + 30);
        setDueDate(date.toISOString().split("T")[0]);
        setTaxRate(10);
        setDiscountFlat(0);
        setNotes("");
        setIsSubmitting(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSubmit = async (saveAsDraft: boolean) => {
        if (!companyId || lineItems.some((lineItem) => !lineItem.name.trim())) {
            toast.error("Select a company and complete every line item before saving.");
            return;
        }

        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 600));

        const invoice: Invoice = {
            id: initialInvoice?.id ?? `inv-${Date.now()}`,
            invoiceNumber: initialInvoice?.invoiceNumber ?? `INV-2026-${Math.floor(Math.random() * 9000) + 1000}`,
            companyId,
            companyName: company?.name ?? "Unknown",
            plan: company?.plan ?? "Unknown",
            billingCycle,
            amount: subtotal,
            taxRate,
            tax: taxAmount,
            discount: discountFlat,
            total,
            paidAmount: initialInvoice?.paidAmount ?? 0,
            dueAmount: Math.max(0, total - (initialInvoice?.paidAmount ?? 0)),
            issueDate,
            dueDate,
            paidDate: initialInvoice?.paidDate,
            status: saveAsDraft ? InvoiceStatus.DRAFT : initialInvoice?.status === InvoiceStatus.PAID ? InvoiceStatus.PAID : InvoiceStatus.SENT,
            lineItems,
            payments: initialInvoice?.payments ?? [],
            notes: notes || undefined,
        };

        toast.success(
            isEditMode
                ? "Invoice updated"
                : saveAsDraft
                    ? "Invoice saved as draft"
                    : "Invoice created and sent",
            {
                description: `${invoice.invoiceNumber} - $${total.toLocaleString()}`,
            }
        );

        onSuccess(invoice);
        handleClose();
    };

    const formatCurrency = (value: number) =>
        `$${value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden max-h-[95vh] flex flex-col">
                <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
                    <DialogTitle>{isEditMode ? "Edit Invoice" : "Create Invoice"}</DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update billing details, line items, and payment instructions."
                            : "Fill in the sections below to generate a professional invoice."}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    <div className="space-y-6 pb-4">
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Company & Plan</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5 col-span-2">
                                    <Label>Company <span className="text-destructive">*</span></Label>
                                    <Select value={companyId} onValueChange={(value) => setCompanyId(value || "")}>
                                        <SelectTrigger><SelectValue placeholder="Select company..." /></SelectTrigger>
                                        <SelectContent>
                                            {MOCK_COMPANIES.map((item) => (
                                                <SelectItem key={item.id} value={item.id}>
                                                    {item.name} - {item.plan}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {company && (
                                    <div className="col-span-2 flex items-center gap-3 p-3 rounded-md bg-muted/40 border text-sm">
                                        <Badge variant="secondary">{company.plan}</Badge>
                                        <span className="text-muted-foreground">
                                            ${company.monthly}/mo | ${company.yearly}/yr
                                        </span>
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <Label>Billing Cycle</Label>
                                    <Select value={billingCycle} onValueChange={(value) => setBillingCycle(value as "MONTHLY" | "YEARLY")}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MONTHLY">Monthly</SelectItem>
                                            <SelectItem value="YEARLY">Yearly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Line Items</h3>
                                <Button variant="outline" size="sm" onClick={addLineItem}>
                                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Item
                                </Button>
                            </div>

                            <div className="space-y-2">
                                <div className="grid grid-cols-12 gap-1 text-xs font-medium text-muted-foreground px-1">
                                    <span className="col-span-4">Item</span>
                                    <span className="col-span-3">Description</span>
                                    <span className="col-span-1 text-center">Qty</span>
                                    <span className="col-span-2 text-right">Unit Price</span>
                                    <span className="col-span-2 text-right">Total</span>
                                </div>

                                {lineItems.map((lineItem, index) => (
                                    <div key={lineItem.id} className="grid grid-cols-12 gap-1 items-center">
                                        <Input
                                            className="col-span-4 h-8 text-sm"
                                            placeholder="Item name *"
                                            value={lineItem.name}
                                            onChange={(event) => updateLineItem(index, "name", event.target.value)}
                                        />
                                        <Input
                                            className="col-span-3 h-8 text-sm"
                                            placeholder="Description"
                                            value={lineItem.description || ""}
                                            onChange={(event) => updateLineItem(index, "description", event.target.value)}
                                        />
                                        <Input
                                            className="col-span-1 h-8 text-sm text-center"
                                            type="number"
                                            min={1}
                                            value={lineItem.quantity}
                                            onChange={(event) => updateLineItem(index, "quantity", Number(event.target.value))}
                                        />
                                        <Input
                                            className="col-span-2 h-8 text-sm text-right"
                                            type="number"
                                            min={0}
                                            value={lineItem.unitPrice}
                                            onChange={(event) => updateLineItem(index, "unitPrice", Number(event.target.value))}
                                        />
                                        <div className="col-span-2 flex items-center justify-end gap-1">
                                            <span className="text-sm font-medium tabular-nums">{formatCurrency(lineItem.total)}</span>
                                            {lineItems.length > 1 && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 text-destructive hover:text-destructive"
                                                    onClick={() => removeLineItem(index)}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Billing Details</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Issue Date</Label>
                                    <Input type="date" value={issueDate} onChange={(event) => setIssueDate(event.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Due Date</Label>
                                    <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tax & Discount</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Tax Rate (%)</Label>
                                    <Input type="number" min={0} max={100} value={taxRate} onChange={(event) => setTaxRate(Number(event.target.value))} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Discount (flat $)</Label>
                                    <Input type="number" min={0} value={discountFlat} onChange={(event) => setDiscountFlat(Number(event.target.value))} />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2 p-4 rounded-lg border bg-muted/20">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Summary</h3>
                            {[
                                { label: "Subtotal", value: formatCurrency(subtotal) },
                                { label: `Tax (${taxRate}%)`, value: formatCurrency(taxAmount) },
                                { label: "Discount", value: `-${formatCurrency(discountFlat)}` },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">{label}</span>
                                    <span>{value}</span>
                                </div>
                            ))}
                            <Separator />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span>{formatCurrency(total)}</span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Notes / Payment Instructions</Label>
                            <Textarea
                                rows={3}
                                placeholder="Payment due within 30 days. Please include the invoice number in the transfer reference."
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                            />
                        </div>
                    </div>
                </ScrollArea>

                <Separator />
                <DialogFooter className="px-6 py-4 shrink-0">
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    {!isEditMode && (
                        <Button variant="secondary" onClick={() => handleSubmit(true)} disabled={isSubmitting}>
                            <FileText className="h-4 w-4 mr-2" /> Save as Draft
                        </Button>
                    )}
                    <Button
                        onClick={() => handleSubmit(isEditMode ? initialInvoice?.status === InvoiceStatus.DRAFT : false)}
                        disabled={isSubmitting}
                    >
                        {isEditMode ? <Save className="h-4 w-4 mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                        {isSubmitting ? (isEditMode ? "Saving..." : "Creating...") : isEditMode ? "Save Changes" : "Create & Send"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
