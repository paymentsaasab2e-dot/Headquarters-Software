import { EmailTemplate } from "@/lib/types/settings/email-template";

export const emailTemplatesData: EmailTemplate[] = [
  { id: "1", name: "Welcome Email", subject: "Welcome to {{platformName}}", lastUpdated: "2026-03-01T10:00:00Z" },
  { id: "2", name: "Password Reset", subject: "Reset your password", lastUpdated: "2026-03-05T14:30:00Z" },
  { id: "3", name: "Invoice Generated", subject: "Your invoice #{{invoiceNumber}} is ready", lastUpdated: "2026-03-08T09:15:00Z" },
  { id: "4", name: "Payment Received", subject: "Payment received - Thank you", lastUpdated: "2026-03-10T11:00:00Z" },
  { id: "5", name: "Subscription Expired", subject: "Your subscription has expired", lastUpdated: "2026-03-02T16:45:00Z" },
  { id: "6", name: "Support Ticket Created", subject: "Support ticket #{{ticketId}} created", lastUpdated: "2026-03-12T08:20:00Z" },
];
