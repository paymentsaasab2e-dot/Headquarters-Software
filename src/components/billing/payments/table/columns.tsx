"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { toast } from "sonner";

import { Payment } from "@/lib/types/payment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertTriangle,
    Copy,
    Download,
    Eye,
    FileText,
    MoreHorizontal,
    RefreshCw,
    RotateCcw,
} from "lucide-react";
import { getPaymentMethodLabel } from "@/lib/billing-utils";

export const METHOD_LABEL: Record<string, string> = {
    CARD: "Card",
    BANK_TRANSFER: "Bank Transfer",
    UPI: "UPI",
    CASH: "Cash",
    STRIPE: "Stripe",
    RAZORPAY: "Razorpay",
};

export const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    SUCCESS: "default",
    FAILED: "destructive",
    REFUNDED: "secondary",
    PENDING: "outline",
};

export interface PaymentTableActions {
    onView: (payment: Payment) => void;
    onViewInvoice: (payment: Payment) => void;
    onRefund: (payment: Payment) => void;
    onDownloadReceipt: (payment: Payment) => void;
    onRetryPayment: (payment: Payment) => void;
    onViewError: (payment: Payment) => void;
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
            <span
                className={`font-semibold tabular-nums ${
                    row.original.status === "REFUNDED"
                        ? "text-amber-600 line-through"
                        : "text-emerald-600"
                }`}
            >
                ${row.original.amount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                })}
            </span>
        ),
    },
    {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => (
            <span className="text-sm">{getPaymentMethodLabel(row.original.method)}</span>
        ),
    },
    {
        accessorKey: "transactionId",
        header: "Transaction ID",
        cell: ({ row }) => (
            <span className="font-mono text-xs text-muted-foreground">
                {row.original.transactionId || "--"}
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
            const payment = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[210px]">
                        <DropdownMenuItem onClick={() => actions.onView(payment)}>
                            <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Payment
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onViewInvoice(payment)}>
                            <FileText className="mr-2 h-4 w-4 text-muted-foreground" /> View Invoice
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                if (payment.transactionId) {
                                    navigator.clipboard.writeText(payment.transactionId);
                                    toast.success("Transaction ID copied");
                                } else {
                                    toast.info("No transaction ID available");
                                }
                            }}
                        >
                            <Copy className="mr-2 h-4 w-4 text-muted-foreground" /> Copy Transaction ID
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onDownloadReceipt(payment)}>
                            <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Download Receipt
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {payment.status === "SUCCESS" && (
                            <DropdownMenuItem
                                onClick={() => actions.onRefund(payment)}
                                className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 dark:focus:bg-amber-950/20"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" /> Refund Payment
                            </DropdownMenuItem>
                        )}
                        {payment.status === "FAILED" && (
                            <DropdownMenuItem
                                onClick={() => actions.onRetryPayment(payment)}
                                className="text-blue-600 focus:text-blue-600"
                            >
                                <RotateCcw className="mr-2 h-4 w-4" /> Retry Payment
                            </DropdownMenuItem>
                        )}
                        {payment.status === "FAILED" && (
                            <DropdownMenuItem
                                onClick={() => actions.onViewError(payment)}
                                className="text-muted-foreground"
                            >
                                <AlertTriangle className="mr-2 h-4 w-4" /> View Error
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
