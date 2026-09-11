"use client";

import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: IconComponent,
  title,
  description,
  children,
}: {
  icon: Icon;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full border border-border text-primary">
        <IconComponent className="size-5" aria-hidden />
      </span>
      <h2 className="mt-4 text-base font-medium">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
