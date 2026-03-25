export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Status = "OPEN" | "IN_PROGRESS" | "WAITING_CUSTOMER" | "RESOLVED" | "CLOSED";

export interface Message {
  id: string;
  sender: string;
  senderRole: "USER" | "ADMIN" | "SYSTEM";
  message: string;
  attachments?: string[];
  timestamp: string;
  isInternal: boolean;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  companyId: string;
  companyName: string;
  subject: string;
  description: string;
  module: string;
  priority: Priority;
  status: Status;
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  attachments?: string[];
  messages: Message[];
}
