"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Payment } from "@/lib/types/payment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
    MoreHorizontal, Eye, FileText, RefreshCw,
    Copy, Download, AlertTriangle, RotateCcw
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const METHOD_LABEL: Record<string, string> = {
    CARD: "💳 Card",
    BANK_TRANSFER: "🏦 Bank",
    UPI: "📱 UPI",
    CASH: "💵 Cash",
    STRIPE: "⚡ Stripe",
    RAZORPAY: "📲 Razorpay",
};

export const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    SUCCESS: "default",
    FAILED: "destructive",
    REFUNDED: "secondary",
    PENDING: "outline",
};

export interface PaymentTableActions {
    onView: (p: Payment) => void;
    onViewInvoice: (p: Payment) => void;
    onRefund: (p: Payment) => void;
}

export const getPaymentColumns = (actions: PaymentTableActions): ColumnDef<Payment>[] => [
    {
        accessorKey: "paymentId",
        header: "Payment ID",
        cell: ({ row }) => (
            <button
                onClick={() => actions.onView(row.original)}
                className="font-mono text-xs font-medium text-primary hover:underline"
            >
                {row.original.paymentId}
            </button>
        ),
    },
    {
        accessorKey: "invoiceNumber",
        header: "Invoice",
        cell: ({ row }) => (
            <button
                onClick={() => actions.onViewInvoice(row.original)}
                className="font-medium text-sm text-primary hover:underline"
            >
                {row.original.invoiceNumber}
            </button>
        ),
    },
    {
        accessorKey: "companyName",
        header: "Company",
        cell: ({ row }) => <span className="font-medium">{row.original.companyName}</span>,
    },
    {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => (
            <span className={`font-semibold tabular-nums ${row.original.status === "REFUNDED" ? "text-amber-600 line-through" : "text-emerald-600"}`}>
                ${row.original.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
        ),
    },
    {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => (
            <span className="text-sm">{METHOD_LABEL[row.original.method] || row.original.method}</span>
        ),
    },
    {
        accessorKey: "transactionId",
        header: "Transaction ID",
        cell: ({ row }) => (
            <span className="font-mono text-xs text-muted-foreground">
                {row.original.transactionId || "—"}
            </span>
        ),
    },
    {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground">
                {format(new Date(row.original.date), "MMM dd, yyyy")}
            </span>
        ),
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
            const p = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                        <DropdownMenuItem onClick={() => actions.onView(p)}>
                            <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Payment
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onViewInvoice(p)}>
                            <FileText className="mr-2 h-4 w-4 text-muted-foreground" /> View Invoice
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                if (p.transactionId) {
                                    navigator.clipboard.writeText(p.transactionId);
                                    toast.success("Transaction ID copied");
                                } else {
                                    toast.info("No transaction ID available");
                                }
                            }}
                        >
                            <Copy className="mr-2 h-4 w-4 text-muted-foreground" /> Copy Transaction ID
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                // Receipt CSV download
                                const rows = [
                                    ["Payment ID", "Invoice", "Company", "Amount", "Method", "Date", "Status"],
                                    [p.paymentId, p.invoiceNumber, p.companyName, p.amount.toFixed(2), p.method, p.date, p.status],
                                ];
                                const csv = rows.map(r => r.join(",")).join("\n");
                                const blob = new Blob([csv], { type: "text/csv" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a"); a.href = url; a.download = `receipt-${p.paymentId}.csv`; a.click();
                                URL.revokeObjectURL(url);
                                toast.success("Receipt downloaded");
                            }}
                        >
                            <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Download Receipt
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {p.status === "SUCCESS" && (
                            <DropdownMenuItem
                                onClick={() => actions.onRefund(p)}
                                className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 dark:focus:bg-amber-950/20"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" /> Refund Payment
                            </DropdownMenuItem>
                        )}
                        {p.status === "FAILED" && (
                            <DropdownMenuItem className="text-blue-600 focus:text-blue-600">
                                <RotateCcw className="mr-2 h-4 w-4" /> Retry Payment
                            </DropdownMenuItem>
                        )}
                        {p.status === "FAILED" && (
                            <DropdownMenuItem className="text-muted-foreground">
                                <AlertTriangle className="mr-2 h-4 w-4" /> View Error
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
