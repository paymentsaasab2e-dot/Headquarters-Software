import { PageNotFoundState } from "@/components/shared/page-state";

export default function NotFound() {
  return (
    <PageNotFoundState
      title="Route not found"
      description="This control room route does not exist. Use navigation or global search to continue."
    />
  );
}
