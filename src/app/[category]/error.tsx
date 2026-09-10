"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function CategoryError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-[45rem] px-4 pb-10 md:px-8">
      <EmptyState
        icon={WarningCircleIcon}
        title="Le chargement a échoué"
        description="Les flux n'ont pas pu être récupérés. Le réseau ou une source est peut-être hors service."
      >
        <Button onClick={reset}>Réessayer</Button>
      </EmptyState>
    </div>
  );
}
