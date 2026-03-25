## SAASA B2E Platform

This repository contains the **SAASA B2E Super Admin** application for managing a multi-tenant SaaS platform.

Tech stack:

- **Next.js 16 / App Router**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui + Base UI primitives**

The current app focuses on the **Super Admin Platform** and is prepared for future multi-app SaaS expansion.

---

## Apps (current and future)

### 1. Super Admin Platform (current)

Location: `src/app/(dashboard)`

Modules:

- **Dashboard**
- **CRM**
  - Leads
  - Deals
  - Proposals
- **Companies**
- **Subscriptions**
- **Billing**
  - Plans
  - Invoices
  - Payments
- **Support**
- **Platform**
  - Modules
  - Audit Logs
  - System Settings
- **Security**
  - Roles
  - Security Audit

### 2. Customer HRMS Workspace (future)

Planned app for end-customer HR teams to manage:

- Employee records
- Attendance and leave
- Payroll integrations

This will live under `apps/hrms-workspace` in the future.

### 3. Job Portal (future)

Public-facing job portal for:

- Publishing open roles
- Candidate applications
- Integration with customer HRMS workspaces

This will live under `apps/job-portal` in the future.

---

## Future Monorepo Structure

To support a multi-app SaaS architecture, the repository already contains placeholder folders:

```text
apps/
  super-admin        (current app lives under src/app)
  hrms-workspace     (future)
  job-portal         (future)

packages/
  ui                 (shared UI kit)
  database           (ORM / database client)
  auth               (auth logic, guards, session)
  config             (shared configuration)
  utils              (cross-cutting utilities)
```

> Note: Today only the `apps/` and `packages/` directories exist as placeholders. Implementation will be added incrementally.

---

## Running the Project

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Build for production (includes TypeScript checks):

```bash
npm run build
```

Start production server:

```bash
npm start
```

---

## Code Organization

- `src/app` – Next.js App Router (routes, layouts, pages)
- `src/components`
  - `ui/` – shadcn-style primitives (button, card, input, dialog, tabs, select, switch, badge, dropdown-menu, progress, etc.)
  - `layout/` – app layout, sidebar, header, page header, breadcrumbs
  - `shared/` – DataTable system, stat cards, section cards, empty states, loading skeletons
  - domain-specific folders: `crm/`, `companies/`, `subscriptions/`, `billing/`, `platform/`, etc.
- `src/lib`
  - `types/` – domain models (Lead, Deal, Proposal, Company, Subscription, Invoice, Payment, Module, AuditLog, Ticket, Settings, etc.)
  - `mock/` – mock data for all domains and settings
  - `utils.ts` – shared helpers (e.g. `cn()` for class merging)

---

## Main Super Admin Modules

- **CRM** – Leads, Deals, Proposals
- **Companies** – tenants/workspaces and details
- **Subscriptions** – subscription lifecycle and usage
- **Billing** – Plans, Invoices, Payments
- **Support** – support tickets
- **Platform Settings** – modules, plans, audit logs, global system settings

These modules are wired to mock data only; real APIs can be added behind the existing type and data model layer.

