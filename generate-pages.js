const fs = require('fs');
const path = require('path');

const routes = [
    { path: 'crm/leads', title: 'Leads', desc: 'Manage your sales leads.' },
    { path: 'crm/deals', title: 'Deals', desc: 'Track your ongoing deals.' },
    { path: 'crm/proposals', title: 'Proposals', desc: 'Send and track proposals.' },
    { path: 'companies', title: 'All Companies', desc: 'Manage your client companies.' },
    { path: 'subscriptions', title: 'Subscriptions', desc: 'Manage customer subscriptions.' },
    { path: 'billing/invoices', title: 'Invoices', desc: 'Track and generate invoices.' },
    { path: 'billing/payments', title: 'Payments', desc: 'Monitor incoming payments.' },
    { path: 'platform/plans', title: 'Plans', desc: 'Manage platform pricing plans.' },
    { path: 'platform/modules', title: 'Modules', desc: 'Manage system modules.' },
    { path: 'platform/settings', title: 'Settings', desc: 'Configure platform settings.' },
    { path: 'support/tickets', title: 'Support Tickets', desc: 'Manage customer support requests.' },
    { path: 'security/roles', title: 'Roles & Permissions', desc: 'Configure user roles.' },
    { path: 'security/audit', title: 'Audit Logs', desc: 'View system audit logs.' },
];

const template = (title, desc) => `import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="${title}" 
        description="${desc}" 
      />
      <SectionCard title="${title} List">
        <div className="mt-4">
          <LoadingSkeleton type="table" />
        </div>
      </SectionCard>
    </div>
  );
}
`;

routes.forEach(route => {
    const dir = path.join(__dirname, 'src', 'app', '(dashboard)', route.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'page.tsx'), template(route.title, route.desc));
});

console.log('Generated all pages successfully.');
