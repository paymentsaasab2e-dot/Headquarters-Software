---
name: extend-saasa-super-admin
overview: Extend the existing SAASA B2E Super Admin Next.js app with rich subsections, actions, modals, drawers, filters, and quick actions across all major modules while preserving current behavior.
todos: []
isProject: false
---

# SAASA Super Admin Extension Plan

## 1. High-level approach

- **Preserve all existing pages and routes**; only extend them with additional UI and behavior.
- **Reuse shared systems**: `PageHeader`, `StatCard`, `SectionCard`, DataTable system, shadcn `Dialog`/`Sheet`, `DropdownMenu`, `toast` (sonner), and typed mock data from `src/lib/mock`.
- **Centralize cross-cutting patterns** (modals, detail drawers, filters) into reusable components under `src/components/shared/` where appropriate, and keep domain-specific UI under feature folders (CRM, companies, billing, platform, support, security).

```mermaid
flowchart TD
  appRoot[appRoot] --> dashboard[Dashboard]
  appRoot --> crm[CRM]
  appRoot --> companies[Companies]
  appRoot --> subscriptions[Subscriptions]
  appRoot --> billing[Billing]
  appRoot --> support[Support]
  appRoot --> platform[Platform]
  appRoot --> security[Security]

  crm --> leads[Leads]
  crm --> deals[Deals]
  crm --> proposals[Proposals]

  billing --> plans[Plans]
  billing --> invoices[Invoices]
  billing --> payments[Payments]

  platform --> modules[Modules]
  platform --> auditLogs[AuditLogs]
  platform --> settings[Settings]
```



---

## 2. Cross-cutting foundations

- **2.1 Shared UI primitives and patterns**
  - Confirm and, if needed, lightly extend existing shared components in `src/components/shared/`:
    - `stat-card.tsx`, `section-card.tsx`, `empty-state.tsx`, `loading-skeleton.tsx`, `status-badge.tsx`.
    - DataTable suite in `src/components/shared/data-table/` (search, filters, column header, pagination, row actions).
  - Add (or reuse) a **generic filter toolbar** component (e.g. `FilterBar`) to encapsulate search input + filter dropdowns for each page.
  - Ensure `sonner` **Toaster** is already wired in `src/app/layout.tsx` (it is) and standardize success/error toasts via small helper in `src/lib/utils` or `src/components/shared`.
- **2.2 Form + modal pattern**
  - Define a **standard form pattern** using `react-hook-form` + `zod`:
    - Create small helpers (if not present) for `FormField` wrappers, error messages, etc., or co-locate form schemas in each feature folder.
  - Standard modal layout: `Dialog` → `DialogHeader` (title/description) → `DialogContent` (form) → `DialogFooter` (Cancel/Submit buttons), with `onSubmit` doing `toast.success(…)` and closing.
- **2.3 Detail drawers pattern**
  - Reuse existing drawer/sheet patterns (e.g. invoice or deal drawers) as templates for new detail drawers (e.g. audit log details, quick entity views).

---

## 3. Dashboard extensions

- **Files to extend:**
  - `[src/app/(dashboard)/dashboard/page.tsx](src/app/(dashboard)/dashboard/page.tsx)`
  - Potential shared widgets under `src/components/dashboard/` (new folder).
- **3.1 Structure**
  - Introduce clear **subsections** using `SectionCard`:
    - `Platform Overview` – high-level KPIs, global stats.
    - `Revenue Metrics` – existing revenue chart + MRR/ARR stat cards.
    - `Recent Activity` – existing list plus actions.
    - `Recent Leads` – small DataTable or list from `leads-data.ts`.
    - `Subscription Health` – breakdown of Active/Trial/Past Due/Cancelled.
    - `Support Status` – tickets by status and critical tickets.
- **3.2 Widgets and actions**
  - Expand `StatCard` usage to show: Total Companies, Active Subscriptions, Trials, **MRR**, **ARR**, Open Tickets.
  - Add action buttons to dashboard `PageHeader` or a `Quick Actions` section:
    - `+ Create Company` (opens `QuickCreateCompanyModal`).
    - `+ Create Plan` (opens `QuickCreatePlanModal`).
    - `View Audit Logs` (navigates to `/platform/audit-logs`).
- **3.3 Quick create modals**
  - New components under `src/components/companies/` and `src/components/platform/plans/`:
    - `quick-create-company-modal.tsx` and `quick-create-plan-modal.tsx`.
  - Use `Dialog` + `react-hook-form` + `zod` for simple minimal fields (name, domain; plan name/prices) and show `toast.success` on submit (mock-only; update in-memory arrays if desired).

---

## 4. CRM Leads

- **Files:**
  - `[src/app/(dashboard)/crm/leads/page.tsx](src/app/(dashboard)/crm/leads/page.tsx)`
  - Existing components under `src/components/crm/leads/`.
- **4.1 Subsections and filters**
  - Within the page, add a **tab-like filter bar** above the DataTable (or below `PageHeader`) using pills/buttons:
    - All, New, Contacted, Demo Scheduled, Converted, Lost.
  - Implement these as DataTable **column filter presets** (stage or status) rather than new routes.
- **4.2 Page actions**
  - In `PageHeader.action`, add buttons:
    - `+ Add Lead` (opens existing or new `CreateLeadModal`).
    - `Import Leads` (future; show toast and maybe mock file-picker UI).
    - `Export Leads` (mock export via toast).
- **4.3 Row actions**
  - Ensure DataTable columns for leads include an Actions column using `DataTableRowActions` or a custom dropdown:
    - `View Lead` → opens a **detail drawer** or navigates to `/crm/leads/[id]`.
    - `Edit Lead` → opens `CreateLeadModal` pre-filled.
    - `Convert to Deal` → opens `ConvertLeadToDealModal` or uses existing convert modal.
    - `Schedule Demo` → new `ScheduleDemoModal`.
    - `Add Note` → new `AddLeadNoteModal`.
    - `Delete` → confirm + toast.
- **4.4 Modals**
  - Reuse/enhance existing:
    - `CreateLeadModal` (already present; add validation + toasts).
  - Add new modals under `src/components/crm/leads/`:
    - `schedule-demo-modal.tsx`.
    - `add-lead-note-modal.tsx`.

---

## 5. CRM Deals

- **Files:**
  - `[src/app/(dashboard)/crm/deals/page.tsx](src/app/(dashboard)/crm/deals/page.tsx)`
  - Existing `PipelineView`, `DealDetailDrawer`, `columns` under `src/components/crm/deals/`.
- **5.1 Subsections & views**
  - Already has Pipeline vs Table toggle; extend with filters:
    - Add quick filters/buttons for Won Deals and Lost Deals that toggle DataTable filters (stage/status) or apply pipeline filters.
- **5.2 Page actions**
  - In `PageHeader.action`:
    - `+ Create Deal` → new `CreateDealModal`.
    - `Create Proposal` → opens a modal that maps a deal to a proposal (mock only).
    - `Export Deals` → toast + mock export.
- **5.3 Pipeline board**
  - Extend existing `PipelineView` to ensure clear Kanban columns for:
    - New, Contacted, Demo, Proposal Sent, Negotiation, Closed Won, Closed Lost.
  - Implement **drag-and-drop** later; for now, actions to open `MoveDealStageModal` when moving between columns.
- **5.4 Modals**
  - New modals under `src/components/crm/deals/`:
    - `create-deal-modal.tsx`.
    - `move-deal-stage-modal.tsx`.
    - `close-deal-modal.tsx` (won/lost reason).

---

## 6. CRM Proposals

- **Files:**
  - `[src/app/(dashboard)/crm/proposals/page.tsx](src/app/(dashboard)/crm/proposals/page.tsx)`
  - `[src/app/(dashboard)/crm/proposals/[id]/page.tsx](src/app/(dashboard)/crm/proposals/[id]/page.tsx)`
  - Existing proposal components in `src/components/crm/proposals/`.
- **6.1 Subsections**
  - Add filter tabs (same pattern as leads) for: All, Draft, Sent, Approved, Rejected, Expired.
  - Map these to status filters on the DataTable.
- **6.2 Page actions**
  - `+ Create Proposal` → existing `CreateProposalModal`.
  - `Generate Proposal` → quick wizard (could reuse `CreateProposalModal` with prefilled data from a Deal).
  - `Export` → toast.
- **6.3 Row actions**
  - Ensure columns use `DataTableRowActions` to expose:
    - View Proposal, Edit Proposal, Duplicate, Send Proposal, Mark Approved, Convert to Subscription.
  - Use existing `proposal-preview` and `convert-to-subscription-modal` components as building blocks.
- **6.4 Modals**
  - Reuse / extend:
    - `CreateProposalModal` (add validation + toasts).
    - `ConvertToSubscriptionModal` (already present).
  - Add:
    - `send-proposal-modal.tsx` (select template, send channel, etc.).

---

## 7. Companies

- **Files:**
  - `[src/app/(dashboard)/companies/page.tsx](src/app/(dashboard)/companies/page.tsx)`
  - `[src/app/(dashboard)/companies/[id]/page.tsx](src/app/(dashboard)/companies/[id]/page.tsx)`
  - Components under `src/components/companies/`.
- **7.1 Company list page**
  - PageHeader actions:
    - `+ Create Company` → `CreateCompanyModal`.
    - `Invite User` → `InviteUserModal`.
  - Ensure DataTable row actions for **Suspend** / **Activate** company (mutate mock state + toast).
- **7.2 Company detail tabs**
  - Tabs already exist: Overview, Users, Modules, Subscription, Usage, Audit Logs.
  - Add missing **Billing** tab component under `src/components/companies/` that surfaces subscription + invoice summary.
- **7.3 Modals**
  - New components in `src/components/companies/`:
    - `create-company-modal.tsx`.
    - `invite-user-modal.tsx`.
    - `suspend-company-modal.tsx`.
    - `activate-company-modal.tsx`.

---

## 8. Billing Plans

- **Files:**
  - `[src/app/(dashboard)/platform/plans/page.tsx](src/app/(dashboard)/platform/plans/page.tsx)` (reused by `/billing/plans`).
  - Plan-related components in `src/components/platform/plans/`.
- **8.1 Subsections & filters**
  - Add quick filter buttons for All Plans / Active Plans / Archived Plans, mapping to plan `status`.
- **8.2 Page actions**
  - `+ Create Plan` → existing `CreatePlanModal`.
  - `Duplicate Plan` → row-level **Duplicate** and/or top-level action using the selected plan.
  - `Export Plans` → toast.
- **8.3 Row actions & modals**
  - In plan columns, ensure actions:
    - Edit Plan → `EditPlanModal`.
    - Duplicate → clones into mock array.
    - Archive → soft-archive flag + toast.
    - View Subscribers → navigates to `/subscriptions` filtered by plan.
  - Implement `EditPlanModal` under `src/components/platform/plans/` using `Dialog + RHF + zod`.

---

## 9. Subscriptions

- **Files:**
  - `[src/app/(dashboard)/subscriptions/page.tsx](src/app/(dashboard)/subscriptions/page.tsx)`
  - `[src/app/(dashboard)/subscriptions/[id]/page.tsx](src/app/(dashboard)/subscriptions/[id]/page.tsx)`
  - Components under `src/components/subscriptions/`.
- **9.1 Subsections & filters**
  - Filter buttons: All, Active, Trial, Past Due, Cancelled, wired to status on DataTable.
- **9.2 Page actions**
  - `Create Subscription` → simple modal to add a mock subscription.
  - `Export` → toast.
- **9.3 Row actions & modals**
  - Update subscriptions columns to use `DataTableRowActions` or custom menu for:
    - View Subscription (existing detail page).
    - Upgrade Plan / Downgrade Plan → `UpgradeSubscriptionModal`, `DowngradeSubscriptionModal`.
    - Renew → `RenewSubscriptionModal`.
    - Suspend / Cancel → `CancelSubscriptionModal` or `SuspendSubscriptionModal` (can be combined with a reason field).
- **9.4 Modals**
  - Add all subscription modals under `src/components/subscriptions/`, each with RHF + zod + toast.

---

## 10. Invoices

- **Files:**
  - `[src/app/(dashboard)/billing/invoices/page.tsx](src/app/(dashboard)/billing/invoices/page.tsx)`
  - `invoice-detail-sheet.tsx` in `src/components/billing/`.
- **10.1 Subsections & filters**
  - Filter tabs: All, Draft, Sent, Paid, Overdue (status-based filters on DataTable).
- **10.2 Page actions**
  - `+ Create Invoice` → `CreateInvoiceModal` (under `src/components/billing/`).
  - `Export` → toast.
- **10.3 Row actions**
  - Extend invoices columns to support:
    - View Invoice → open existing `invoice-detail-sheet` (Sheet).
    - Download PDF → toast + mock.
    - Mark Paid → update status in mock + toast.
    - Void → set status to `VOID` or similar.
    - Send Reminder → toast.

---

## 11. Payments

- **Files:**
  - `[src/app/(dashboard)/billing/payments/page.tsx](src/app/(dashboard)/billing/payments/page.tsx)`
  - Payment columns in that page or feature folder.
- **11.1 Subsections & filters**
  - Filter buttons: All, Successful, Failed, Refunded (status filter).
- **11.2 Page actions**
  - `Export Payments` → toast.
- **11.3 Row actions & modal**
  - Row actions:
    - View Payment → open detail drawer (Sheet) with payment metadata.
    - Refund → `RefundPaymentModal` (form for reason + amount).
    - Download Receipt → toast.
- **11.4 Modal**
  - `RefundPaymentModal` under `src/components/billing/` using standard Dialog pattern.

---

## 12. Platform Modules

- **Files:**
  - `[src/app/(dashboard)/platform/modules/page.tsx](src/app/(dashboard)/platform/modules/page.tsx)`
  - Components under `src/components/platform/modules/`.
- **12.1 Subsections & filters**
  - Quick filters for: All, Core, Add-ons, Enterprise Modules (based on `pricingType` or `category`).
- **12.2 Page actions**
  - `+ Create Module` → existing `CreateModuleModal`.
  - `Export Modules` → toast.
- **12.3 Row actions & modals**
  - Row actions via `DataTableRowActions` (already partially wired) for:
    - View Module → navigate to `/platform/modules/[id]`.
    - Edit Module → new `EditModuleModal`.
    - Enable / Disable / Archive → update status flag in mock + toast.

---

## 13. Audit Logs

- **Files:**
  - `[src/app/(dashboard)/platform/audit-logs/page.tsx](src/app/(dashboard)/platform/audit-logs/page.tsx)`
  - `audit-log-filters.tsx`, `columns.tsx`, `log-detail-drawer.tsx` in `src/components/platform/audit/`.
- **13.1 Subsections & filters**
  - Use filter bar to preset views: All Logs, Security Logs, Billing Logs, CRM Logs, System Logs (filter by `module` or `category`).
  - Extend `AuditLogFilters` to include filters for:
    - User, Module, Action, Date Range, Status.
- **13.2 Page actions & drawer**
  - `Export Logs` button alongside filters.
  - Ensure `LogDetailDrawer` serves as the **AuditLogDetailsDrawer** requested: show full payload, context, IP, user, timestamps.

---

## 14. Settings

- **Files:**
  - `[src/app/(dashboard)/platform/settings/page.tsx](src/app/(dashboard)/platform/settings/page.tsx)`
  - Settings tab components under `src/components/platform/settings/tabs/`.
- **14.1 Tab behaviors**
  - Ensure each tab (General, Branding, Email Templates, Notifications, Payments, API Keys, Security) has:
    - **Save** button (already in place for most) wired to RHF + zod where applicable.
    - **Reset** button (revert to `mock/settings` defaults).
    - `toast.success("Settings saved")` and `toast.info("Settings reset")`.
- **14.2 Additional modals**
  - `EditEmailTemplateModal` – used from Email Templates tab to edit template body.
  - `GenerateApiKeyModal` – could wrap existing key generation UX or just enhance the inline dialog already present.
  - `UploadLogoModal` – for Branding tab, using `Dialog` and file-picker UI (mock handler) to update `logoUrl`/`faviconUrl`.

---

## 15. Support Tickets

- **Files:**
  - `[src/app/(dashboard)/support/tickets/page.tsx](src/app/(dashboard)/support/tickets/page.tsx)`
  - `tickets/_components/columns.tsx` and shared components.
- **15.1 Subsections & filters**
  - Quick filters: Open, In Progress, Waiting Customer, Resolved, Closed mapped to `status`.
- **15.2 Page actions**
  - `+ Create Ticket` → `CreateTicketModal`.
  - `Assign Agent` (bulk or contextual) → `AssignAgentModal`.
  - `Export Tickets` → toast.
- **15.3 Row actions & modals**
  - Ensure row actions provide:
    - View Ticket (detail page already exists).
    - Assign Agent → `AssignAgentModal` with selected ticket.
    - Change Priority → small inline modal or dropdown.
    - Close Ticket → `CloseTicketModal` with resolution notes.

---

## 16. Security Roles

- **Files:**
  - `[src/app/(dashboard)/security/roles/page.tsx](src/app/(dashboard)/security/roles/page.tsx)`
  - `[src/app/(dashboard)/security/roles/[id]/page.tsx](src/app/(dashboard)/security/roles/[id]/page.tsx)`
  - Roles columns in `_components/columns.tsx`.
- **16.1 Subsections & filters**
  - Add filter chips: System Roles, Custom Roles, Inactive Roles (filter by `scope` or `status`).
- **16.2 Page actions**
  - `+ Create Role` → `CreateRoleModal`.
  - `Export Roles` → toast.
- **16.3 Row actions**
  - View Role → existing detail page.
  - Edit Role → open detail or inline `CreateRoleModal` pre-filled.
  - Duplicate Role → clone row in mock data.
  - Delete Role → confirm + toast.
- **16.4 Permissions matrix**
  - In roles detail page, add a **permissions matrix** component grouped by modules (CRM, Companies, Billing, Support, Platform, Security):
    - Use a grid or table listing permissions with checkboxes, wired to mock role permissions.

---

## 17. Final verification & polish

- **Routing:** Ensure all new modals and drawers are used within existing pages; no new routes beyond `/billing/plans` wrapper.
- **TypeScript:** Run `npm run build` to ensure no TS errors; keep props aligned with shared component definitions.
- **UX consistency:**
  - All list pages use: `PageHeader` + StatCards + Filter bar + DataTable with search, filters, pagination, row actions.
  - All create/edit flows use `Dialog` + `react-hook-form` + `zod` + `toast.success`.
  - All detail views use cards and subtle shadows consistent with current SaaS look.

After implementing this plan, the SAASA Super Admin will behave like a robust SaaS control panel similar to Stripe or HubSpot Admin while still being purely mock-data