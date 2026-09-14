"use client";

import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useRefreshFeeds } from "@/hooks/use-refresh-feeds";

export function RefreshButton() {
  const { refresh, pending } = useRefreshFeeds();

  return (
    <Button
      variant="outline"
      size="icon-sm"
      disabled={pending}
      aria-label="Rafraîchir"
      title="Rafraîchir"
      onClick={refresh}
    >
      <ArrowClockwiseIcon
        className={pending ? "animate-spin" : undefined}
        aria-hidden
      />
    </Button>
  );
}
