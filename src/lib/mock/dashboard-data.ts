export const dashboardData = {
    kpis: {
        totalCompanies: 1248,
        activeSubscriptions: 1150,
        monthlyRevenue: 345000,
        trialAccounts: 48,
        openSupportTickets: 12,
        newLeads: 84,
    },
    revenueTrend: [
        { month: "Jan", revenue: 280000 },
        { month: "Feb", revenue: 295000 },
        { month: "Mar", revenue: 310000 },
        { month: "Apr", revenue: 315000 },
        { month: "May", revenue: 330000 },
        { month: "Jun", revenue: 345000 },
    ],
    companyGrowth: [
        { month: "Jan", companies: 1100 },
        { month: "Feb", companies: 1120 },
        { month: "Mar", companies: 1150 },
        { month: "Apr", companies: 1180 },
        { month: "May", companies: 1210 },
        { month: "Jun", companies: 1248 },
    ],
    recentActivity: [
        { id: "1", action: "New subscription", company: "Acme Corp", time: "2 hours ago" },
        { id: "2", action: "Ticket resolved", company: "Globex", time: "4 hours ago" },
        { id: "3", action: "Plan upgraded", company: "Soylent Corp", time: "5 hours ago" },
        { id: "4", action: "Payment failed", company: "Initech", time: "1 day ago" },
    ],
    upcomingRenewals: [
        { id: "1", company: "Umbrella Corp", date: "2026-03-15", amount: 1500 },
        { id: "2", company: "Stark Industries", date: "2026-03-16", amount: 5000 },
        { id: "3", company: "Wayne Enterprises", date: "2026-03-18", amount: 12000 },
    ],
};
