import type { LucideIcon } from "lucide-react";

import { Card, CardBody } from "@/components/ui/card";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Card>
      <CardBody className="flex min-h-72 flex-col items-center justify-center text-center">
        <div className="flex size-12 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          <Icon className="size-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-zinc-950 dark:text-zinc-100">
          {title}
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
        {action ? <div className="mt-5">{action}</div> : null}
      </CardBody>
    </Card>
  );
}
