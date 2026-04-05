"use client";

import { PageErrorState } from "@/components/shared/page-state";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageErrorState
      title="The control room hit an unexpected error"
      description="Try the view again. If this keeps happening, return to the dashboard and re-open the module."
      onAction={reset}
    />
  );
}
