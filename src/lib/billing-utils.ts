"use client"

import { mockPlans } from "@/lib/mock/plans-data"
import { downloadTextFile } from "@/lib/file-download"
import { Invoice, InvoiceStatus } from "@/lib/types/invoice"
import { Payment } from "@/lib/types/payment"
import { Subscription } from "@/lib/types/subscription"
import {
  calculateSubscriptionAmount,
  getPlanCapacity,
} from "@/lib/mock/company-workspace-data"

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CARD: "Card",
  BANK_TRANSFER: "Bank Transfer",
  UPI: "UPI",
  CASH: "Cash",
  STRIPE: "Stripe",
  RAZORPAY: "Razorpay",
}

export function getPaymentMethodLabel(method: string) {
  return PAYMENT_METHOD_LABELS[method] ?? method.replace(/_/g, " ")
}

export function getPaymentFailureReason(payment: Payment) {
  if (payment.method === "CARD" || payment.method === "STRIPE") {
    return "Card issuer declined the transaction after 3DS verification."
  }

  if (payment.method === "UPI" || payment.method === "RAZORPAY") {
    return "Customer approval timed out before the payment intent could be confirmed."
  }

  if (payment.method === "BANK_TRANSFER") {
    return "Bank transfer reference could not be reconciled with the linked invoice."
  }

  return "The payment gateway rejected the transaction during authorization."
}

function formatCurrency(value: number) {
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function escapeHtml(content: string) {
  return content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function buildDocumentShell(title: string, content: string) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      :root {
        color-scheme: light;
        --border: #e5e7eb;
        --text: #111827;
        --muted: #6b7280;
        --accent: #2563eb;
        --bg-soft: #f8fafc;
        --success: #166534;
        --danger: #b91c1c;
      }

      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #f3f4f6;
        color: var(--text);
        font-family: Arial, Helvetica, sans-serif;
        line-height: 1.45;
      }
      .page {
        max-width: 860px;
        margin: 32px auto;
        background: white;
        border: 1px solid var(--border);
        border-radius: 18px;
        overflow: hidden;
        box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
      }
      .header {
        padding: 32px;
        display: flex;
        justify-content: space-between;
        gap: 24px;
        border-bottom: 1px solid var(--border);
      }
      .brand {
        font-size: 12px;
        letter-spacing: 0.14em;
        color: var(--muted);
        text-transform: uppercase;
        margin-bottom: 10px;
      }
      h1 {
        margin: 0;
        font-size: 30px;
        line-height: 1.1;
      }
      .meta {
        color: var(--muted);
        font-size: 14px;
        margin-top: 8px;
      }
      .section {
        padding: 28px 32px;
        border-bottom: 1px solid var(--border);
      }
      .section:last-child {
        border-bottom: 0;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .metric {
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 14px 16px;
        background: var(--bg-soft);
      }
      .metric-label {
        color: var(--muted);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .metric-value {
        font-size: 16px;
        font-weight: 700;
        margin-top: 6px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        padding: 12px 10px;
        border-bottom: 1px solid var(--border);
        text-align: left;
        vertical-align: top;
        font-size: 14px;
      }
      th {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
        background: var(--bg-soft);
      }
      .amount {
        text-align: right;
        white-space: nowrap;
      }
      .summary {
        margin-left: auto;
        max-width: 320px;
      }
      .summary-row {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        padding: 8px 0;
        font-size: 14px;
      }
      .summary-row.total {
        font-size: 18px;
        font-weight: 700;
        border-top: 1px solid var(--border);
        margin-top: 10px;
        padding-top: 14px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .badge.success { background: #dcfce7; color: var(--success); }
      .badge.warning { background: #fef3c7; color: #92400e; }
      .badge.danger { background: #fee2e2; color: var(--danger); }
      .badge.muted { background: #e5e7eb; color: #374151; }
      .footer {
        padding: 20px 32px 28px;
        color: var(--muted);
        font-size: 12px;
      }
      @media print {
        body { background: white; }
        .page {
          margin: 0;
          border: 0;
          border-radius: 0;
          box-shadow: none;
        }
      }
    </style>
  </head>
  <body>
    <main class="page">
      ${content}
    </main>
  </body>
</html>`
}

function printHtmlDocument(fileName: string, html: string) {
  if (typeof window === "undefined") {
    return
  }

  const popup = window.open("", "_blank", "noopener,noreferrer,width=1024,height=900")
  if (!popup) {
    downloadTextFile(`${fileName}.html`, html, "text/html;charset=utf-8")
    return
  }

  popup.document.open()
  popup.document.write(html)
  popup.document.close()
  popup.focus()

  window.setTimeout(() => {
    popup.print()
  }, 200)
}

function getInvoiceStatusBadge(status: InvoiceStatus) {
  if (status === InvoiceStatus.PAID) {
    return { className: "success", label: "Paid" }
  }

  if (status === InvoiceStatus.OVERDUE) {
    return { className: "danger", label: "Overdue" }
  }

  if (status === InvoiceStatus.SENT) {
    return { className: "warning", label: "Sent" }
  }

  return { className: "muted", label: status.replace(/_/g, " ") }
}

export function buildInvoiceHtml(invoice: Invoice) {
  const statusBadge = getInvoiceStatusBadge(invoice.status)
  const lineItems = invoice.lineItems
    .map(
      (item) => `<tr>
        <td>
          <strong>${escapeHtml(item.name)}</strong>
          ${
            item.description
              ? `<div style="margin-top:4px;color:#6b7280;font-size:12px;">${escapeHtml(item.description)}</div>`
              : ""
          }
        </td>
        <td>${item.quantity}</td>
        <td class="amount">${formatCurrency(item.unitPrice)}</td>
        <td class="amount">${formatCurrency(item.total)}</td>
      </tr>`
    )
    .join("")

  const payments = invoice.payments.length
    ? `<div class="section">
        <h2 style="margin:0 0 14px;font-size:18px;">Payment Activity</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Method</th>
              <th>Reference</th>
              <th class="amount">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.payments
              .map(
                (payment) => `<tr>
                  <td>${escapeHtml(payment.date)}</td>
                  <td>${escapeHtml(getPaymentMethodLabel(payment.method))}</td>
                  <td>${escapeHtml(payment.transactionId ?? "Manual entry")}</td>
                  <td class="amount">${formatCurrency(payment.amount)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
    : ""

  return buildDocumentShell(
    `${invoice.invoiceNumber} | SAASA Control Room`,
    `<section class="header">
        <div>
          <div class="brand">SAASA Control Room</div>
          <h1>Invoice ${escapeHtml(invoice.invoiceNumber)}</h1>
          <div class="meta">Company: ${escapeHtml(invoice.companyName)} | Plan: ${escapeHtml(invoice.plan)} | Billing: ${escapeHtml(invoice.billingCycle)}</div>
        </div>
        <div style="text-align:right;">
          <div class="badge ${statusBadge.className}">${statusBadge.label}</div>
          <div style="font-size:30px;font-weight:700;margin-top:14px;">${formatCurrency(invoice.total)}</div>
          <div class="meta">Due ${escapeHtml(invoice.dueDate)}</div>
        </div>
      </section>
      <section class="section">
        <div class="grid">
          <div class="metric">
            <div class="metric-label">Issue Date</div>
            <div class="metric-value">${escapeHtml(invoice.issueDate)}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Due Date</div>
            <div class="metric-value">${escapeHtml(invoice.dueDate)}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Paid Amount</div>
            <div class="metric-value">${formatCurrency(invoice.paidAmount)}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Outstanding</div>
            <div class="metric-value">${formatCurrency(invoice.dueAmount)}</div>
          </div>
        </div>
      </section>
      <section class="section">
        <h2 style="margin:0 0 14px;font-size:18px;">Invoice Items</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th class="amount">Unit Price</th>
              <th class="amount">Line Total</th>
            </tr>
          </thead>
          <tbody>${lineItems}</tbody>
        </table>
      </section>
      <section class="section">
        <div class="summary">
          <div class="summary-row"><span>Subtotal</span><strong>${formatCurrency(invoice.amount)}</strong></div>
          <div class="summary-row"><span>Tax (${invoice.taxRate}%)</span><strong>${formatCurrency(invoice.tax)}</strong></div>
          <div class="summary-row"><span>Discount</span><strong>-${formatCurrency(invoice.discount)}</strong></div>
          <div class="summary-row total"><span>Total Due</span><span>${formatCurrency(invoice.total)}</span></div>
        </div>
        ${
          invoice.notes
            ? `<div style="margin-top:24px;padding:16px;border:1px solid var(--border);border-radius:14px;background:var(--bg-soft);">
                <div class="metric-label">Notes</div>
                <div style="margin-top:8px;font-size:14px;">${escapeHtml(invoice.notes)}</div>
              </div>`
            : ""
        }
      </section>
      ${payments}
      <div class="footer">Generated from the SAASA Control Room frontend mock environment for billing review.</div>`
  )
}

export function downloadInvoiceDocument(invoice: Invoice) {
  downloadTextFile(`${invoice.invoiceNumber}.html`, buildInvoiceHtml(invoice), "text/html;charset=utf-8")
}

export function printInvoiceDocument(invoice: Invoice) {
  printHtmlDocument(invoice.invoiceNumber, buildInvoiceHtml(invoice))
}

export function buildPaymentReceiptHtml(payment: Payment, linkedInvoice?: Invoice | null) {
  const failureReason = payment.status === "FAILED" ? getPaymentFailureReason(payment) : null

  return buildDocumentShell(
    `${payment.paymentId} | Receipt`,
    `<section class="header">
        <div>
          <div class="brand">SAASA Control Room</div>
          <h1>Payment Receipt ${escapeHtml(payment.paymentId)}</h1>
          <div class="meta">Company: ${escapeHtml(payment.companyName)} | Invoice: ${escapeHtml(payment.invoiceNumber)}</div>
        </div>
        <div style="text-align:right;">
          <div class="badge ${
            payment.status === "SUCCESS"
              ? "success"
              : payment.status === "REFUNDED"
                ? "warning"
                : payment.status === "FAILED"
                  ? "danger"
                  : "muted"
          }">${escapeHtml(payment.status)}</div>
          <div style="font-size:30px;font-weight:700;margin-top:14px;">${formatCurrency(payment.amount)}</div>
          <div class="meta">${escapeHtml(payment.date)}</div>
        </div>
      </section>
      <section class="section">
        <div class="grid">
          <div class="metric">
            <div class="metric-label">Payment Method</div>
            <div class="metric-value">${escapeHtml(getPaymentMethodLabel(payment.method))}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Gateway</div>
            <div class="metric-value">${escapeHtml(payment.gateway)}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Transaction ID</div>
            <div class="metric-value">${escapeHtml(payment.transactionId || "Not available")}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Linked Invoice</div>
            <div class="metric-value">${escapeHtml(payment.invoiceNumber)}</div>
          </div>
        </div>
      </section>
      ${
        linkedInvoice
          ? `<section class="section">
              <h2 style="margin:0 0 14px;font-size:18px;">Invoice Summary</h2>
              <div class="grid">
                <div class="metric">
                  <div class="metric-label">Invoice Status</div>
                  <div class="metric-value">${escapeHtml(linkedInvoice.status)}</div>
                </div>
                <div class="metric">
                  <div class="metric-label">Invoice Total</div>
                  <div class="metric-value">${formatCurrency(linkedInvoice.total)}</div>
                </div>
                <div class="metric">
                  <div class="metric-label">Invoice Due</div>
                  <div class="metric-value">${escapeHtml(linkedInvoice.dueDate)}</div>
                </div>
                <div class="metric">
                  <div class="metric-label">Outstanding Balance</div>
                  <div class="metric-value">${formatCurrency(linkedInvoice.dueAmount)}</div>
                </div>
              </div>
            </section>`
          : ""
      }
      ${
        payment.notes
          ? `<section class="section">
              <h2 style="margin:0 0 12px;font-size:18px;">Internal Notes</h2>
              <div style="padding:16px;border:1px solid var(--border);border-radius:14px;background:var(--bg-soft);font-size:14px;">
                ${escapeHtml(payment.notes)}
              </div>
            </section>`
          : ""
      }
      ${
        failureReason
          ? `<section class="section">
              <h2 style="margin:0 0 12px;font-size:18px;">Failure Detail</h2>
              <div style="padding:16px;border:1px solid #fecaca;border-radius:14px;background:#fef2f2;font-size:14px;color:#991b1b;">
                ${escapeHtml(failureReason)}
              </div>
            </section>`
          : ""
      }
      <div class="footer">This receipt is generated from the frontend billing workspace for review and testing.</div>`
  )
}

export function downloadPaymentReceipt(payment: Payment, linkedInvoice?: Invoice | null) {
  downloadTextFile(
    `${payment.paymentId}-receipt.html`,
    buildPaymentReceiptHtml(payment, linkedInvoice),
    "text/html;charset=utf-8"
  )
}

export function printPaymentReceipt(payment: Payment, linkedInvoice?: Invoice | null) {
  printHtmlDocument(payment.paymentId, buildPaymentReceiptHtml(payment, linkedInvoice))
}

export function buildSubscriptionExportRows(subscriptions: Subscription[]) {
  return subscriptions.map((subscription) => [
    subscription.companyName,
    subscription.plan,
    subscription.billingCycle,
    subscription.status,
    subscription.amount,
    subscription.mrr,
    subscription.usersUsed,
    subscription.usersLimit,
    subscription.renewalDate,
    subscription.autoRenew ? "Yes" : "No",
  ])
}

export function buildUpdatedSubscriptionForPlanChange(
  subscription: Subscription,
  planId: string
) {
  const targetPlan = mockPlans.find((plan) => plan.id === planId)
  if (!targetPlan) {
    return null
  }

  const addOns = subscription.addOns.filter((addOn) =>
    targetPlan.addOns.some((planAddOn) => planAddOn.name === addOn)
  )
  const usersLimit = Math.max(targetPlan.includedUsers, subscription.usersUsed)
  const pricing = calculateSubscriptionAmount(
    targetPlan.name,
    subscription.billingCycle,
    usersLimit,
    addOns
  )
  const capacities = getPlanCapacity(targetPlan.name)

  return {
    ...subscription,
    plan: targetPlan.name,
    planId: targetPlan.id,
    modules: [...targetPlan.modulesIncluded],
    addOns,
    usersLimit,
    storageLimit: capacities.storageLimit,
    aiCreditsLimit: capacities.aiCreditsLimit,
    whatsappLimit: capacities.whatsappLimit,
    amount: pricing.amount,
    mrr: pricing.mrr,
  }
}
