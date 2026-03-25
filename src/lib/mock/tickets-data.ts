import { Ticket } from "@/lib/types/ticket";

export const ticketsData: Ticket[] = [
  {
    id: "1",
    ticketNumber: "TKT-001",
    companyId: "COMP-401",
    companyName: "Innovate Inc.",
    subject: "Unable to login with SSO",
    description: "Multiple users are reporting that they cannot log in using our Google SSO integration. It throws a 500 internal server error immediately after the Google consent screen.",
    module: "Authentication",
    priority: "HIGH",
    status: "OPEN",
    assignedTo: "John Doe",
    createdBy: "Alice Johnson",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    attachments: ["screenshot-error-500.png", "console-logs.txt"],
    messages: [
      {
        id: "msg-1-1",
        sender: "Alice Johnson",
        senderRole: "USER",
        message: "Hello, our entire marketing team is locked out. We use Google Workspace. Can you look into this urgently?",
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
        isInternal: false
      },
      {
        id: "msg-1-2",
        sender: "John Doe",
        senderRole: "ADMIN",
        message: "Hi Alice, I am looking into this right now. It seems there was a recent update to the OAuth scopes on Google's end. Could you please verify your configured Client ID?",
        timestamp: new Date(Date.now() - 1.5 * 3600000).toISOString(),
        isInternal: false
      },
      {
        id: "msg-1-3",
        sender: "John Doe",
        senderRole: "ADMIN",
        message: "I checked their tenant configuration, the Google Auth Secret seems to have been rotated but not updated in our database.",
        timestamp: new Date(Date.now() - 1.4 * 3600000).toISOString(),
        isInternal: true
      }
    ]
  },
  {
    id: "2",
    ticketNumber: "TKT-002",
    companyId: "COMP-505",
    companyName: "Solutions Corp.",
    subject: "Billing discrepancy on latest invoice",
    description: "Our invoice INV-2024-001 shows 55 active users but our dashboard only shows 40. We believe we are being overcharged.",
    module: "Billing",
    priority: "CRITICAL",
    status: "IN_PROGRESS",
    assignedTo: "Jane Smith",
    createdBy: "Michael Scott",
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    messages: [
      {
        id: "msg-2-1",
        sender: "Michael Scott",
        senderRole: "USER",
        message: "Please review our last statement. We did not provision 15 extra users.",
        timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
        isInternal: false
      },
      {
        id: "msg-2-2",
        sender: "Jane Smith",
        senderRole: "ADMIN",
        message: "Hi Michael, let me pull up the billing records. I'll get back to you shortly.",
        timestamp: new Date(Date.now() - 47 * 3600000).toISOString(),
        isInternal: false
      },
      {
        id: "msg-2-3",
        sender: "Jane Smith",
        senderRole: "ADMIN",
        message: "Flagging this for finance. The prorated calculation bug from last month seems to have carried over.",
        timestamp: new Date(Date.now() - 46 * 3600000).toISOString(),
        isInternal: true
      }
    ]
  },
  {
    id: "3",
    ticketNumber: "TKT-003",
    companyId: "COMP-606",
    companyName: "Tech Giants",
    subject: "Feature request: Dark mode enforcing via MDM",
    description: "Is it possible to force dark mode for all our employees via an MDM profile or your enterprise settings?",
    module: "UI/UX",
    priority: "LOW",
    status: "WAITING_CUSTOMER",
    assignedTo: "Peter Jones",
    createdBy: "Sarah Connor",
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    messages: [
      {
        id: "msg-3-1",
        sender: "Sarah Connor",
        senderRole: "USER",
        message: "We'd like standard compliance on our displays. Are there any API endpoints to trigger Dark Mode?",
        timestamp: new Date(Date.now() - 72 * 3600000).toISOString(),
        isInternal: false
      },
      {
        id: "msg-3-2",
        sender: "Peter Jones",
        senderRole: "ADMIN",
        message: "Hi Sarah. We do not have MDM enforcement for Dark Mode right now, but you can set this up in the Organization Settings -> Branding. Does that work for you?",
        timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
        isInternal: false
      }
    ]
  },
  {
    id: "4",
    ticketNumber: "TKT-004",
    companyId: "COMP-401",
    companyName: "Innovate Inc.",
    subject: "API webhook returning 401 Unauthorized",
    description: "Our CRM sync webhook started failing this morning. The keys haven't changed.",
    module: "API",
    priority: "MEDIUM",
    status: "RESOLVED",
    assignedTo: "John Doe",
    createdBy: "Alice Johnson",
    createdAt: "2024-03-10T11:00:00Z",
    updatedAt: "2024-03-11T15:00:00Z",
    messages: [
      {
        id: "msg-4-1",
        sender: "System Auto-Responder",
        senderRole: "SYSTEM",
        message: "Your ticket has been received and assigned ID TKT-004.",
        timestamp: "2024-03-10T11:01:00Z",
        isInternal: false
      },
      {
        id: "msg-4-2",
        sender: "John Doe",
        senderRole: "ADMIN",
        message: "Found the issue. Note: Our WAF was blocking requests from their IP subnet.",
        timestamp: "2024-03-11T14:00:00Z",
        isInternal: true
      },
      {
        id: "msg-4-3",
        sender: "John Doe",
        senderRole: "ADMIN",
        message: "We've whitelisted your new IP ranges. Please try the sync again.",
        timestamp: "2024-03-11T14:30:00Z",
        isInternal: false
      },
      {
        id: "msg-4-4",
        sender: "Alice Johnson",
        senderRole: "USER",
        message: "It works now. Thanks!",
        timestamp: "2024-03-11T15:00:00Z",
        isInternal: false
      }
    ]
  },
  {
    id: "5",
    ticketNumber: "TKT-005",
    companyId: "COMP-707",
    companyName: "Digital Future",
    subject: "Performance degradation on Dashboard",
    description: "The main dashboard takes almost 15 seconds to load widget data.",
    module: "Performance",
    priority: "HIGH",
    status: "CLOSED",
    assignedTo: "Jane Smith",
    createdBy: "Bruce Wayne",
    createdAt: "2024-02-15T16:00:00Z",
    updatedAt: "2024-02-16T12:00:00Z",
    messages: [
      {
        id: "msg-5-1",
        sender: "Bruce Wayne",
        senderRole: "USER",
        message: "Is there an outage? The system is crawling.",
        timestamp: "2024-02-15T16:00:00Z",
        isInternal: false
      },
      {
        id: "msg-5-2",
        sender: "Jane Smith",
        senderRole: "ADMIN",
        message: "Hi Bruce, there was an indexing delay on our primary clusters for North America. It has now been resolved. Latency should be back to normal (<300ms).",
        timestamp: "2024-02-16T12:00:00Z",
        isInternal: false
      }
    ]
  }
];
