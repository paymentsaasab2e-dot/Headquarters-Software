export type AuditLogStatus = "SUCCESS" | "FAILED";

export type AuditLogModule = 
    | "Security"
    | "CRM"
    | "Companies"
    | "Billing"
    | "Subscriptions"
    | "Payments"
    | "Modules"
    | "Support"
    | "Settings";

export type AuditLogAction = 
    | "LOGIN"
    | "LOGOUT"
    | "CREATE"
    | "UPDATE"
    | "DELETE"
    | "ENABLE"
    | "DISABLE"
    | "SUSPEND"
    | "CANCEL"
    | "PAYMENT_CAPTURED"
    | "REFUND"
    | "INVITE"
    | "ASSIGN"
    | "EXPORT";

export interface AuditLog {
    id: string;
    timestamp: string;
    userId: string;
    userName: string;
    role: string;
    companyId?: string;
    companyName?: string;
    module: AuditLogModule;
    action: AuditLogAction;
    resourceType?: string;
    resourceId?: string;
    ipAddress: string;
    status: AuditLogStatus;
    message: string;
    metadata?: Record<string, any>;
}
