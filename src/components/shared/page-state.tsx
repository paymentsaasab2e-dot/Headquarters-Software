import { ReactNode } from "react";
import { AlertTriangle, FileSearch, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

interface PageStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function PageState({
  title,
  description,
  icon,
  action,
}: PageStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {icon ?? <FileSearch className="h-5 w-5" />}
        </div>
        <div className="text-lg font-semibold">{title}</div>
        <div className="mt-2 max-w-xl text-sm text-muted-foreground">
          {description}
        </div>
        {action ? <div className="mt-5">{action}</div> : null}
      </CardContent>
    </Card>
  );
}

export function PageLoadingState({
  title = "Loading control room",
  description = "Preparing the next workspace view and platform context.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="space-y-6">
      <PageState
        title={title}
        description={description}
        icon={<Loader2 className="h-5 w-5 animate-spin" />}
      />
      <LoadingSkeleton type="table" />
    </div>
  );
}

export function PageNotFoundState({
  title = "This page could not be found",
  description = "The requested workspace or record does not exist, or it is no longer available in this frontend dataset.",
  actionLabel = "Go Back",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <PageState
      title={title}
      description={description}
      icon={<FileSearch className="h-5 w-5" />}
      action={
        onAction ? (
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : undefined
      }
    />
  );
}

export function PageErrorState({
  title = "Something went wrong",
  description = "The control room could not finish this view. You can retry without losing your place.",
  actionLabel = "Try Again",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <PageState
      title={title}
      description={description}
      icon={<AlertTriangle className="h-5 w-5" />}
      action={
        onAction ? (
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : undefined
      }
    />
  );
}
