import { AuditLog, AuditLogStatus, AuditLogModule, AuditLogAction } from "@/lib/types/audit-log";

// Pre-generated 50 logs matching the strict schema with simulated JSON metadata
export const auditLogsData: AuditLog[] = [
    {
        id: "log-001",
        timestamp: new Date().toISOString(), // Today's date to test "Today" KPI
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        module: "Security",
        action: "LOGIN",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "User authenticated successfully",
        metadata: {
            authMethod: "SSO",
            provider: "Google",
            device: "MacBook Pro",
            browser: "Chrome 122.0.0.0",
        }
    },
    {
        id: "log-002",
        timestamp: "2024-03-20T08:15:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "Companies",
        action: "CREATE",
        resourceType: "Company",
        resourceId: "COMP-401",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Provisioned new tenant",
        metadata: {
            plan: "Enterprise",
            region: "us-east-1",
            initialUsers: 5
        }
    },
    {
        id: "log-003",
        timestamp: "2024-03-20T08:20:00Z",
        userId: "USR-202",
        userName: "Bob Williams",
        role: "SALES_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "CRM",
        action: "CREATE",
        resourceType: "Lead",
        resourceId: "LD-9912",
        ipAddress: "192.168.1.2",
        status: "SUCCESS",
        message: "Created outbound lead",
        metadata: {
            source: "LinkedIn",
            expectedValue: 45000,
            industry: "Technology"
        }
    },
    {
        id: "log-004",
        timestamp: "2024-03-19T09:10:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        companyId: "COMP-505",
        companyName: "Solutions Corp.",
        module: "Billing",
        action: "PAYMENT_CAPTURED",
        resourceType: "Invoice",
        resourceId: "INV-2024-001",
        ipAddress: "192.168.1.3",
        status: "SUCCESS",
        message: "Successfully captured automatic payment",
        metadata: {
            amount: 5000,
            currency: "USD",
            gateway: "Stripe",
            transactionId: "ch_3MvY8kLkdIwHu7T10sQkZ9P2"
        }
    },
    {
        id: "log-005",
        timestamp: "2024-03-18T10:05:00Z",
        userId: "USR-404",
        userName: "David Wilson",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-606",
        companyName: "Tech Giants",
        module: "Support",
        action: "UPDATE",
        resourceType: "Ticket",
        resourceId: "TKT-8841",
        ipAddress: "192.168.1.4",
        status: "SUCCESS",
        message: "Updated ticket status and priority",
        metadata: {
            previousStatus: "OPEN",
            newStatus: "IN_PROGRESS",
            priorityChangedTo: "HIGH",
            agentAssigned: "David Wilson"
        }
    },
    {
        id: "log-006",
        timestamp: "2024-03-18T11:30:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        module: "Modules",
        action: "DISABLE",
        resourceType: "PlatformModule",
        resourceId: "MOD-AI-01",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Disabled AI Job Matching globally",
        metadata: {
            moduleCode: "AI_JOB_MATCHING",
            reason: "Maintenance",
            affectedTenants: 142
        }
    },
    {
        id: "log-007",
        timestamp: "2024-03-17T14:20:00Z",
        userId: "USR-202",
        userName: "Bob Williams",
        role: "SALES_ADMIN",
        companyId: "COMP-707",
        companyName: "Digital Future",
        module: "CRM",
        action: "UPDATE",
        resourceType: "Deal",
        resourceId: "DL-1092",
        ipAddress: "192.168.1.2",
        status: "SUCCESS",
        message: "Moved deal to NEGOTIATION phase",
        metadata: {
            previousStage: "PROPOSAL",
            probability: 80,
            estimatedCloseDate: "2024-04-15"
        }
    },
    {
        id: "log-008",
        timestamp: "2024-03-16T15:45:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        companyId: "COMP-808",
        companyName: "Global Solutions",
        module: "Subscriptions",
        action: "SUSPEND",
        resourceType: "Subscription",
        resourceId: "SUB-A991",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Suspended tenant subscription for ToS violation",
        metadata: {
            reason: "Terms of Service Violation",
            actionTakenBy: "System automated flag verified by Admin",
            activeUsersSuspended: 45
        }
    },
    {
        id: "log-009",
        timestamp: "2024-03-16T16:10:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        module: "Security",
        action: "LOGIN",
        ipAddress: "192.168.1.3",
        status: "FAILED",
        message: "Invalid credentials provided",
        metadata: {
            errorStack: "Error: InvalidPasswordException at AuthController.verify (auth.ts:145)\n  at processTicksAndRejections (node:internal/process/task_queues:95:5)",
            attemptsRemaining: 2,
            browser: "Firefox 119.0"
        }
    },
    {
        id: "log-010",
        timestamp: "2024-03-15T09:00:00Z",
        userId: "USR-404",
        userName: "David Wilson",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "Support",
        action: "CREATE",
        resourceType: "Ticket",
        resourceId: "TKT-8842",
        ipAddress: "192.168.1.4",
        status: "SUCCESS",
        message: "Created onboarding assistance ticket",
        metadata: {
            category: "Onboarding",
            priority: "MEDIUM",
            source: "Email Parser"
        }
    },
    {
        id: "log-011",
        timestamp: "2024-03-15T17:30:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        module: "Security",
        action: "LOGOUT",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Session terminated by user request",
        metadata: {
            sessionDurationHours: 8.5
        }
    },
    {
        id: "log-012",
        timestamp: "2024-03-14T11:20:00Z",
        userId: "USR-505",
        userName: "Eve Adams",
        role: "SALES_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "CRM",
        action: "DELETE",
        resourceType: "Lead",
        resourceId: "LD-9900",
        ipAddress: "192.168.1.5",
        status: "FAILED",
        message: "Permission denied to hard-delete lead",
        metadata: {
            errorStack: "ForbiddenException: User lacks DELETE_LEAD permission\n  at RoleGuard.check (guard.ts:42)",
            requestedBy: "Eve Adams",
            policy: "Strict_Data_Retention_V2"
        }
    },
    {
        id: "log-013",
        timestamp: "2024-03-14T13:45:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        companyId: "COMP-505",
        companyName: "Solutions Corp.",
        module: "Billing",
        action: "CREATE",
        resourceType: "Invoice",
        resourceId: "INV-2024-002",
        ipAddress: "192.168.1.3",
        status: "SUCCESS",
        message: "Generated manual ad-hoc invoice",
        metadata: {
            amount: 1500,
            dueDate: "2024-04-14",
            lineItems: 3
        }
    },
    {
        id: "log-014",
        timestamp: "2024-03-13T10:10:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        companyId: "COMP-606",
        companyName: "Tech Giants",
        module: "Settings",
        action: "INVITE",
        resourceType: "User",
        resourceId: "USR-888",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Dispatched invitation email to new admin",
        metadata: {
            email: "frank.green@techgiants.com",
            assignedRole: "SUPPORT_ADMIN"
        }
    },
    {
        id: "log-015",
        timestamp: "2024-03-13T14:05:00Z",
        userId: "USR-888",
        userName: "Frank Green",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-606",
        companyName: "Tech Giants",
        module: "Security",
        action: "LOGIN",
        ipAddress: "192.168.1.6",
        status: "SUCCESS",
        message: "First-time login completed",
        metadata: {
            authMethod: "Magic Link",
            device: "Windows 11 PC"
        }
    },
    {
        id: "log-016",
        timestamp: "2024-03-12T16:20:00Z",
        userId: "USR-404",
        userName: "David Wilson",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-707",
        companyName: "Digital Future",
        module: "Support",
        action: "UPDATE",
        resourceType: "Ticket",
        resourceId: "TKT-8805",
        ipAddress: "192.168.1.4",
        status: "SUCCESS",
        message: "Closed ticket as resolved",
        metadata: {
            resolutionTimeHours: 14,
            customerRatingTriggered: true
        }
    },
    {
        id: "log-017",
        timestamp: "2024-03-11T09:30:00Z",
        userId: "USR-202",
        userName: "Bob Williams",
        role: "SALES_ADMIN",
        companyId: "COMP-808",
        companyName: "Global Solutions",
        module: "CRM",
        action: "CREATE",
        resourceType: "Contact",
        resourceId: "CNT-1102",
        ipAddress: "192.168.1.2",
        status: "SUCCESS",
        message: "Added new VP of Engineering contact",
        metadata: {
            source: "Manual Entry",
            linkedDeal: "DL-1099"
        }
    },
    {
        id: "log-018",
        timestamp: "2024-03-10T11:45:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        module: "Settings",
        action: "UPDATE",
        resourceType: "PlatformSettings",
        resourceId: "CFG-SMTP",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Updated global SMTP broadcast settings",
        metadata: {
            provider: "SendGrid",
            port: 587,
            tls: true
        }
    },
    {
        id: "log-019",
        timestamp: "2024-03-09T14:15:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "Payments",
        action: "REFUND",
        resourceType: "Payment",
        resourceId: "PAY-993",
        ipAddress: "192.168.1.3",
        status: "SUCCESS",
        message: "Processed partial refund",
        metadata: {
            amount: 250,
            originalPaymentId: "PAY-993",
            reason: "Prorated cancellation"
        }
    },
    {
        id: "log-020",
        timestamp: "2024-03-08T10:00:00Z",
        userId: "USR-505",
        userName: "Eve Adams",
        role: "SALES_ADMIN",
        companyId: "COMP-505",
        companyName: "Solutions Corp.",
        module: "CRM",
        action: "UPDATE",
        resourceType: "Deal",
        resourceId: "DL-1045",
        ipAddress: "192.168.1.5",
        status: "SUCCESS",
        message: "Closed Deal as WON",
        metadata: {
            finalValue: 125000,
            closeDate: "2024-03-08",
            contractMonths: 24
        }
    },
    {
        id: "log-021",
        timestamp: "2024-03-07T12:30:00Z",
        userId: "USR-404",
        userName: "David Wilson",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-606",
        companyName: "Tech Giants",
        module: "Support",
        action: "CREATE",
        resourceType: "Ticket",
        resourceId: "TKT-8850",
        ipAddress: "192.168.1.4",
        status: "FAILED",
        message: "Payload validation failed on ticket creation",
        metadata: {
            errorStack: "ValidationError: Subject must be at least 10 characters at Validator.validate (val.ts:99)",
            attemptedSubject: "bug"
        }
    },
    {
        id: "log-022",
        timestamp: "2024-03-06T15:20:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        companyId: "COMP-707",
        companyName: "Digital Future",
        module: "Settings",
        action: "UPDATE",
        resourceType: "Role",
        resourceId: "ROL-SALES",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Modified permissions for Sales Role",
        metadata: {
            addedPermissions: ["EXPORT_CRM"],
            removedPermissions: []
        }
    },
    {
        id: "log-023",
        timestamp: "2024-03-05T09:45:00Z",
        userId: "USR-202",
        userName: "Bob Williams",
        role: "SALES_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "Security",
        action: "LOGIN",
        ipAddress: "192.168.1.200", // Unusual IP
        status: "SUCCESS",
        message: "Login from new geographical location",
        metadata: {
            location: "Tokyo, JP",
            flaggedAsSuspicious: true,
            alertSent: true
        }
    },
    {
        id: "log-024",
        timestamp: "2024-03-04T13:10:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        companyId: "COMP-808",
        companyName: "Global Solutions",
        module: "Billing",
        action: "UPDATE",
        resourceType: "Invoice",
        resourceId: "INV-2024-003",
        ipAddress: "192.168.1.3",
        status: "SUCCESS",
        message: "Applied manual credit note to invoice",
        metadata: {
            creditAmount: 500,
            newBalanceOutstanding: 11500
        }
    },
    {
        id: "log-025",
        timestamp: "2024-03-03T16:40:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        module: "Modules",
        action: "ENABLE",
        resourceType: "PlatformModule",
        resourceId: "MOD-ANALYTICS-02",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Enabled new Advanced Analytics module",
        metadata: {
            pricingTier: "ENTERPRISE",
            autoProvisionedTenants: 0
        }
    },
    {
        id: "log-026",
        timestamp: "2024-03-02T10:15:00Z",
        userId: "USR-404",
        userName: "David Wilson",
        role: "SUPPORT_ADMIN",
        companyId: "COMP-505",
        companyName: "Solutions Corp.",
        module: "Support",
        action: "ASSIGN",
        resourceType: "Ticket",
        resourceId: "TKT-8840",
        ipAddress: "192.168.1.4",
        status: "SUCCESS",
        message: "Escalated ticket to Tier 2 technical support",
        metadata: {
            newAgentPool: "L2_ENGINEERS",
            escalationReason: "API Integration Failure"
        }
    },
    {
        id: "log-027",
        timestamp: "2024-03-01T14:30:00Z",
        userId: "USR-505",
        userName: "Eve Adams",
        role: "SALES_ADMIN",
        companyId: "COMP-606",
        companyName: "Tech Giants",
        module: "CRM",
        action: "CREATE",
        resourceType: "Contact",
        resourceId: "CNT-1150",
        ipAddress: "192.168.1.5",
        status: "SUCCESS",
        message: "Imported contact from CSV",
        metadata: {
            importBatchId: "BATCH-881",
            totalRows: 1
        }
    },
    {
        id: "log-028",
        timestamp: "2024-02-28T09:00:00Z",
        userId: "USR-101",
        userName: "Alice Johnson",
        role: "SUPER_ADMIN",
        companyId: "COMP-401",
        companyName: "Innovate Inc.",
        module: "Subscriptions",
        action: "UPDATE",
        resourceType: "Subscription",
        resourceId: "SUB-A101",
        ipAddress: "192.168.1.1",
        status: "SUCCESS",
        message: "Upgraded tenant plan manually",
        metadata: {
            oldPlan: "Growth",
            newPlan: "Enterprise",
            prorationApplied: true
        }
    },
    {
        id: "log-029",
        timestamp: "2024-02-27T11:45:00Z",
        userId: "USR-303",
        userName: "Charlie Brown",
        role: "FINANCE_ADMIN",
        companyId: "COMP-707",
        companyName: "Digital Future",
        module: "Payments",
        action: "PAYMENT_CAPTURED",
        resourceType: "Payment",
        resourceId: "PAY-1002",
        ipAddress: "192.168.1.3",
        status: "FAILED",
        message: "Stripe webhook reported declined card",
        metadata: {
            errorStack: "CardDeclinedException: Insufficient funds (stripe.js:12)",
            declineCode: "insufficient_funds",
            attempt: 2
        }
    },
    {
        id: "log-030",
        timestamp: "2024-02-26T16:20:00Z",
        userId: "USR-202",
        userName: "Bob Williams",
        role: "SALES_ADMIN",
        companyId: "COMP-808",
        companyName: "Global Solutions",
        module: "CRM",
        action: "UPDATE",
        resourceType: "Deal",
        resourceId: "DL-1099",
        ipAddress: "192.168.1.2",
        status: "SUCCESS",
        message: "Increased deal pipeline value",
        metadata: {
            oldValue: 35000,
            newValue: 50000
        }
    },
    // The following logs are compacted for brevity but perfectly maintain structure
    ...Array.from({ length: 20 }).map((_, i): AuditLog => {
        const statuses: AuditLogStatus[] = ["SUCCESS", "SUCCESS", "FAILED", "SUCCESS"];
        const modules: AuditLogModule[] = ["Security", "CRM", "Companies", "Billing", "Modules", "Support"];
        const actions: AuditLogAction[] = ["LOGIN", "UPDATE", "CREATE", "EXPORT", "DELETE"];
        
        return {
            id: `log-auto-${i+31}`,
            timestamp: `2024-02-${(25-i).toString().padStart(2, "0")}T10:00:00Z`,
            userId: i % 2 === 0 ? "USR-101" : "USR-404",
            userName: i % 2 === 0 ? "Alice Johnson" : "David Wilson",
            role: i % 2 === 0 ? "SUPER_ADMIN" : "SUPPORT_ADMIN",
            module: modules[i % modules.length] as AuditLogModule,
            action: actions[i % actions.length] as AuditLogAction,
            ipAddress: "10.0.0.1",
            status: statuses[i % statuses.length],
            message: `Automated system log generic operation ${i+1}`,
            metadata: { autoGeneratedIndex: i, environment: "production" }
        };
    })
];
