import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Audit Logs" 
        description="View system audit logs." 
      />
      <SectionCard title="Audit Logs List">
        <div className="mt-4">
          <LoadingSkeleton type="table" />
        </div>
      </SectionCard>
    </div>
  );
}
