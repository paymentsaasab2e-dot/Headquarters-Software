"use client";

import { useState } from "react";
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
import { Plus, Trash2, Send, FileText } from "lucide-react";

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
}

export function CreateInvoiceModal({ isOpen, onClose, onSuccess }: CreateInvoiceModalProps) {
    const [companyId, setCompanyId] = useState("");
    const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
    const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([DEFAULT_LINE_ITEM()]);
    const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
    const [dueDate, setDueDate] = useState(() => {
        const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split("T")[0];
    });
    const [taxRate, setTaxRate] = useState(10);
    const [discountFlat, setDiscountFlat] = useState(0);
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const company = MOCK_COMPANIES.find(c => c.id === companyId);

    // Pre-fill when company first selected
    const handleCompanyChange = (id: string) => {
        setCompanyId(id);
        const co = MOCK_COMPANIES.find(c => c.id === id);
        if (!co) return;
        const price = billingCycle === "MONTHLY" ? co.monthly : co.yearly;
        setLineItems([{
            id: `li-${Date.now()}`,
            name: `${co.plan} Plan — ${billingCycle === "MONTHLY" ? "Monthly" : "Annual"} Subscription`,
            description: `Access to all ${co.plan} features`,
            quantity: 1,
            unitPrice: price,
            total: price,
        }]);
    };

    const updateLineItem = (idx: number, field: keyof InvoiceLineItem, value: string | number) => {
        setLineItems(prev => prev.map((li, i) => {
            if (i !== idx) return li;
            const updated = { ...li, [field]: value };
            if (field === "quantity" || field === "unitPrice") {
                updated.total = Number(updated.quantity) * Number(updated.unitPrice);
            }
            return updated;
        }));
    };

    const removeLineItem = (idx: number) => setLineItems(prev => prev.filter((_, i) => i !== idx));
    const addLineItem = () => setLineItems(prev => [...prev, DEFAULT_LINE_ITEM()]);

    const subtotal = lineItems.reduce((s, li) => s + li.total, 0);
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const total = Math.round((subtotal + taxAmount - discountFlat) * 100) / 100;

    const handleSubmit = async (asDraft: boolean) => {
        if (!companyId || lineItems.some(li => !li.name)) {
            toast.error("Fill in company and all line item names.");
            return;
        }
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 800));
        const inv: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber: `INV-2026-${Math.floor(Math.random() * 9000) + 1000}`,
            companyId,
            companyName: company?.name || "Unknown",
            plan: company?.plan || "Unknown",
            billingCycle,
            amount: subtotal,
            taxRate,
            tax: taxAmount,
            discount: discountFlat,
            total,
            paidAmount: 0,
            dueAmount: total,
            issueDate,
            dueDate,
            status: asDraft ? InvoiceStatus.DRAFT : InvoiceStatus.SENT,
            lineItems,
            payments: [],
            notes: notes || undefined,
        };
        toast.success(asDraft ? "Invoice saved as draft" : "Invoice created & sent", {
            description: `${inv.invoiceNumber} — $${total.toLocaleString()}`
        });
        onSuccess(inv);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setCompanyId(""); setBillingCycle("MONTHLY");
        setLineItems([DEFAULT_LINE_ITEM()]); setNotes("");
        setTaxRate(10); setDiscountFlat(0);
        setIssueDate(new Date().toISOString().split("T")[0]);
        onClose();
    };

    const fmt = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <Dialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden max-h-[95vh] flex flex-col">
                <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
                    <DialogTitle>Create Invoice</DialogTitle>
                    <DialogDescription>Fill in the sections below to generate a professional invoice.</DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    <div className="space-y-6 pb-4">

                        {/* SECTION 1: Company & Plan */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Company & Plan</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5 col-span-2">
                                    <Label>Company <span className="text-destructive">*</span></Label>
                                    <Select value={companyId} onValueChange={(val) => handleCompanyChange(val || "")}>
                                        <SelectTrigger><SelectValue placeholder="Select company..." /></SelectTrigger>
                                        <SelectContent>
                                            {MOCK_COMPANIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name} — {c.plan}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {company && (
                                    <div className="col-span-2 flex items-center gap-3 p-3 rounded-md bg-muted/40 border text-sm">
                                        <Badge variant="secondary">{company.plan}</Badge>
                                        <span className="text-muted-foreground">${company.monthly}/mo · ${company.yearly}/yr</span>
                                    </div>
                                )}
                                <div className="space-y-1.5">
                                    <Label>Billing Cycle</Label>
                                    <Select value={billingCycle} onValueChange={(v) => setBillingCycle(v as "MONTHLY" | "YEARLY")}>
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

                        {/* SECTION 2: Line Items */}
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
                                {lineItems.map((li, idx) => (
                                    <div key={li.id} className="grid grid-cols-12 gap-1 items-center">
                                        <Input
                                            className="col-span-4 h-8 text-sm"
                                            placeholder="Item name *"
                                            value={li.name}
                                            onChange={e => updateLineItem(idx, "name", e.target.value)}
                                        />
                                        <Input
                                            className="col-span-3 h-8 text-sm"
                                            placeholder="Description"
                                            value={li.description || ""}
                                            onChange={e => updateLineItem(idx, "description", e.target.value)}
                                        />
                                        <Input
                                            className="col-span-1 h-8 text-sm text-center"
                                            type="number"
                                            min={1}
                                            value={li.quantity}
                                            onChange={e => updateLineItem(idx, "quantity", Number(e.target.value))}
                                        />
                                        <Input
                                            className="col-span-2 h-8 text-sm text-right"
                                            type="number"
                                            min={0}
                                            value={li.unitPrice}
                                            onChange={e => updateLineItem(idx, "unitPrice", Number(e.target.value))}
                                        />
                                        <div className="col-span-2 flex items-center justify-end gap-1">
                                            <span className="text-sm font-medium tabular-nums">{fmt(li.total)}</span>
                                            {lineItems.length > 1 && (
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => removeLineItem(idx)}>
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* SECTION 3: Billing Details */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Billing Details</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Issue Date</Label>
                                    <Input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Due Date</Label>
                                    <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* SECTION 4: Tax & Discount */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tax & Discount</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Tax Rate (%)</Label>
                                    <Input type="number" min={0} max={100} value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Discount (flat $)</Label>
                                    <Input type="number" min={0} value={discountFlat} onChange={e => setDiscountFlat(Number(e.target.value))} />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* SECTION 5: Summary */}
                        <div className="space-y-2 p-4 rounded-lg border bg-muted/20">
                            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Summary</h3>
                            {[
                                { label: "Subtotal", value: fmt(subtotal) },
                                { label: `Tax (${taxRate}%)`, value: fmt(taxAmount) },
                                { label: "Discount", value: `-${fmt(discountFlat)}` },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">{label}</span>
                                    <span>{value}</span>
                                </div>
                            ))}
                            <Separator />
                            <div className="flex justify-between font-bold text-base">
                                <span>Total</span>
                                <span>{fmt(total)}</span>
                            </div>
                        </div>

                        {/* SECTION 6: Notes */}
                        <div className="space-y-1.5">
                            <Label>Notes / Payment Instructions</Label>
                            <Textarea
                                rows={3}
                                placeholder="e.g. Payment due within 30 days. Please include Invoice No in transfer..."
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                        </div>
                    </div>
                </ScrollArea>

                <Separator />
                <DialogFooter className="px-6 py-4 shrink-0">
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    <Button variant="secondary" onClick={() => handleSubmit(true)} disabled={isSubmitting}>
                        <FileText className="h-4 w-4 mr-2" /> Save as Draft
                    </Button>
                    <Button onClick={() => handleSubmit(false)} disabled={isSubmitting}>
                        <Send className="h-4 w-4 mr-2" /> {isSubmitting ? "Creating..." : "Create & Send"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
