"use client";

import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { refreshFeeds } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="icon-sm"
      disabled={pending}
      aria-label="Rafraîchir"
      title="Rafraîchir"
      onClick={() =>
        startTransition(async () => {
          await refreshFeeds();
          router.refresh();
        })
      }
    >
      <ArrowClockwiseIcon
        className={pending ? "animate-spin" : undefined}
        aria-hidden
      />
    </Button>
  );
}
