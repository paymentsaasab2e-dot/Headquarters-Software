"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
    MoreHorizontal, FileText, Download, Send,
    CheckCircle, XCircle, CreditCard, Pencil, Trash
} from "lucide-react";
import { format } from "date-fns";

const STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "destructive" | "outline"> = {
    PAID: "default",
    SENT: "secondary",
    OVERDUE: "destructive",
    DRAFT: "outline",
    VOID: "outline",
};

export interface InvoiceTableActions {
    onView: (inv: Invoice) => void;
    onEdit: (inv: Invoice) => void;
    onRecordPayment: (inv: Invoice) => void;
    onMarkPaid: (inv: Invoice) => void;
    onSend: (inv: Invoice) => void;
    onDownload: (inv: Invoice) => void;
    onVoid: (inv: Invoice) => void;
    onDelete: (inv: Invoice) => void;
}

export const getInvoiceColumns = (actions: InvoiceTableActions): ColumnDef<Invoice>[] => [
    {
        accessorKey: "invoiceNumber",
        header: "Invoice No",
        cell: ({ row }) => (
            <button
                onClick={() => actions.onView(row.original)}
                className="font-medium text-primary hover:underline"
            >
                {row.original.invoiceNumber}
            </button>
        ),
    },
    {
        accessorKey: "companyName",
        header: "Company",
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium">{row.original.companyName}</span>
                <span className="text-xs text-muted-foreground">{row.original.plan}</span>
            </div>
        ),
    },
    {
        accessorKey: "total",
        header: "Amount",
        cell: ({ row }) => (
            <div className="flex flex-col tabular-nums">
                <span className="font-semibold">${row.original.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                {row.original.dueAmount > 0 && row.original.dueAmount < row.original.total && (
                    <span className="text-xs text-amber-600">${row.original.dueAmount.toFixed(2)} due</span>
                )}
            </div>
        ),
    },
    {
        accessorKey: "issueDate",
        header: "Issue Date",
        cell: ({ row }) => <span className="text-sm">{format(new Date(row.original.issueDate), "MMM dd, yyyy")}</span>,
    },
    {
        accessorKey: "dueDate",
        header: "Due Date",
        cell: ({ row }) => {
            const isPast = new Date(row.original.dueDate) < new Date();
            const unpaid = row.original.status !== InvoiceStatus.PAID && row.original.status !== InvoiceStatus.VOID;
            return (
                <span className={`text-sm ${isPast && unpaid ? "text-destructive font-medium" : ""}`}>
                    {format(new Date(row.original.dueDate), "MMM dd, yyyy")}
                </span>
            );
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
            <Badge variant={STATUS_VARIANT[row.original.status]}>
                {row.original.status}
            </Badge>
        ),
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const inv = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                        <DropdownMenuItem onClick={() => actions.onView(inv)}>
                            <FileText className="mr-2 h-4 w-4 text-muted-foreground" /> View Invoice
                        </DropdownMenuItem>
                        {inv.status === InvoiceStatus.DRAFT && (
                            <DropdownMenuItem onClick={() => actions.onEdit(inv)}>
                                <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Edit (Draft)
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => actions.onDownload(inv)}>
                            <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Download Invoice
                        </DropdownMenuItem>
                        {(inv.status === InvoiceStatus.DRAFT || inv.status === InvoiceStatus.SENT) && (
                            <DropdownMenuItem onClick={() => actions.onSend(inv)}>
                                <Send className="mr-2 h-4 w-4 text-muted-foreground" /> Send to Client
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.VOID && (
                            <>
                                <DropdownMenuItem onClick={() => actions.onRecordPayment(inv)} className="text-blue-600 focus:text-blue-600">
                                    <CreditCard className="mr-2 h-4 w-4" /> Record Payment
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => actions.onMarkPaid(inv)} className="text-emerald-600 focus:text-emerald-600">
                                    <CheckCircle className="mr-2 h-4 w-4" /> Mark as Paid
                                </DropdownMenuItem>
                            </>
                        )}
                        {inv.status !== InvoiceStatus.VOID && inv.status !== InvoiceStatus.PAID && (
                            <DropdownMenuItem onClick={() => actions.onVoid(inv)} className="text-muted-foreground">
                                <XCircle className="mr-2 h-4 w-4" /> Void Invoice
                            </DropdownMenuItem>
                        )}
                        {inv.status === InvoiceStatus.DRAFT && (
                            <DropdownMenuItem onClick={() => actions.onDelete(inv)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash className="mr-2 h-4 w-4" /> Delete (Draft)
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
