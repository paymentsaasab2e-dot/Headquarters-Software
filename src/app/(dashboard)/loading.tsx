import { PageLoadingState } from "@/components/shared/page-state";

export default function DashboardLoading() {
  return (
    <PageLoadingState
      title="Loading module"
      description="Rendering workspace controls, list state, and platform summaries."
    />
  );
}
