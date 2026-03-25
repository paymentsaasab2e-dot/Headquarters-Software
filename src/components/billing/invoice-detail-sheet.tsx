"use client";

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle
} from "@/components/ui/sheet";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Download, Building2, Calendar, CreditCard, Send, ExternalLink } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface InvoiceDetailSheetProps {
    invoice: Invoice | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function InvoiceDetailSheet({ invoice, open, onOpenChange }: InvoiceDetailSheetProps) {
    if (!invoice) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-[600px] overflow-y-auto">
                <SheetHeader className="pb-4 border-b">
                    <div className="flex justify-between items-start">
                        <div>
                            <SheetTitle className="text-2xl font-bold flex items-center gap-2">
                                {invoice.invoiceNumber}
                                <Badge
                                    variant={
                                        invoice.status === InvoiceStatus.PAID ? "default" :
                                            invoice.status === InvoiceStatus.OVERDUE ? "destructive" :
                                                invoice.status === InvoiceStatus.SENT ? "secondary" : "outline"
                                    }
                                >
                                    {invoice.status}
                                </Badge>
                            </SheetTitle>
                            <SheetDescription className="mt-1">
                                Generated on {format(new Date(invoice.issueDate), "MMMM dd, yyyy")}
                            </SheetDescription>
                        </div>
                        <div className="flex gap-2">
                            <Button size="icon" variant="outline"><Download className="h-4 w-4" /></Button>
                            <Button size="icon" variant="outline"><Send className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </SheetHeader>

                <div className="py-6 space-y-8">
                    {/* Billed To / From */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-3">
                            <div className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">Billed To</div>
                            <div className="space-y-1">
                                <div className="font-medium text-base flex items-center gap-2">
                                    <Building2 className="h-4 w-4 text-primary" />
                                    {invoice.companyName}
                                </div>
                                <div className="text-muted-foreground">ID: {invoice.companyId}</div>
                                <Button variant="link" className="h-auto p-0 text-xs">
                                    View Workspace <ExternalLink className="h-3 w-3 inline ml-1" />
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">From</div>
                            <div className="space-y-1">
                                <div className="font-medium text-base">SAASA platform Inc.</div>
                                <div className="text-muted-foreground">123 SaaS Boulevard</div>
                                <div className="text-muted-foreground">Tech City, TC 94043</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border">
                        <div>
                            <div className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                                <Calendar className="h-4 w-4" /> Due Date
                            </div>
                            <div className="font-medium">{format(new Date(invoice.dueDate), "MMMM dd, yyyy")}</div>
                        </div>
                        <div>
                            <div className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                                <CreditCard className="h-4 w-4" /> Billing Cycle
                            </div>
                            <div className="font-medium capitalize">{invoice.billingCycle.toLowerCase()}</div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-lg">Line Items</h4>
                        <div className="border rounded-lg overflow-hidden text-sm">
                            <div className="bg-muted/50 border-b grid grid-cols-12 p-3 font-medium">
                                <div className="col-span-6">Description</div>
                                <div className="col-span-2 text-right">Qty</div>
                                <div className="col-span-2 text-right">Unit Price</div>
                                <div className="col-span-2 text-right">Amount</div>
                            </div>
                            <div className="border-b grid grid-cols-12 p-3 items-center">
                                <div className="col-span-6 pr-2">
                                    <div className="font-medium">{invoice.plan} Subscription</div>
                                    <div className="text-xs text-muted-foreground mt-0.5">Base platform access for current period.</div>
                                </div>
                                <div className="col-span-2 text-right">1</div>
                                <div className="col-span-2 text-right">${invoice.amount.toFixed(2)}</div>
                                <div className="col-span-2 text-right">${invoice.amount.toFixed(2)}</div>
                            </div>
                            {/* Mocking a potential second line item randomly */}
                            {invoice.amount > 500 && (
                                <div className="border-b grid grid-cols-12 p-3 items-center">
                                    <div className="col-span-6 pr-2">
                                        <div className="font-medium">Extra User Seats</div>
                                        <div className="text-xs text-muted-foreground mt-0.5">Overages beyond included base limits.</div>
                                    </div>
                                    <div className="col-span-2 text-right">10</div>
                                    <div className="col-span-2 text-right">$10.00</div>
                                    <div className="col-span-2 text-right">$100.00</div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end pt-4">
                        <div className="w-full max-w-[250px] space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>${(invoice.amount + (invoice.amount > 500 ? 100 : 0)).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Discount</span>
                                <span>-${invoice.discount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Tax (10%)</span>
                                <span>${invoice.tax.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>${invoice.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            {invoice.status === InvoiceStatus.PAID && (
                                <div className="mt-2 text-sm text-emerald-600 bg-emerald-500/10 p-2 rounded text-center font-medium">
                                    Paid in full on {invoice.paidDate ? format(new Date(invoice.paidDate), "MMM dd, yyyy") : "N/A"}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="pt-6 border-t flex justify-end gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close Window</Button>
                    <Button>
                        {invoice.status === InvoiceStatus.PAID ? "View Receipt" : "Resend Payment Link"}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
