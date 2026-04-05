"use client";

import { PageErrorState } from "@/components/shared/page-state";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageErrorState
      title="This module could not be rendered"
      description="Retry the view or navigate back to the dashboard if the issue continues."
      onAction={reset}
    />
  );
}
