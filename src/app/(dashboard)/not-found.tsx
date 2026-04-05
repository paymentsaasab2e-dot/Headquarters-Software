import { PageNotFoundState } from "@/components/shared/page-state";

export default function DashboardNotFound() {
  return (
    <PageNotFoundState
      title="Module not found"
      description="The requested control room page could not be found. Use the sidebar or global search to continue."
    />
  );
}
