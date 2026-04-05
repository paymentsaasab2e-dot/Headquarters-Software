export type CompanyWorkspaceUserRole =
  | "OWNER"
  | "ADMIN"
  | "HR_MANAGER"
  | "FINANCE"
  | "VIEWER"

export type CompanyWorkspaceUserStatus = "ACTIVE" | "INVITED" | "SUSPENDED"

export interface CompanyWorkspaceUser {
  id: string
  name: string
  email: string
  role: CompanyWorkspaceUserRole
  status: CompanyWorkspaceUserStatus
  department: string
  lastLogin: string | null
}

export interface CompanyUsageMetrics {
  employeesManaged: number
  jobsCreated: number
  candidatesProcessed: number
  payrollRuns: number
  storageUsed: number
  apiCalls: number
  monthlyActiveUsers: number
  lastUpdated: string
}

export interface CompanyAuditEntry {
  id: string
  timestamp: string
  user: string
  action: string
  module: string
  ipAddress: string
}
