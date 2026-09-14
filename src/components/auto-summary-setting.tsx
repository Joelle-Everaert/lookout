"use client";

import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-settings";

export function AutoSummarySetting() {
  const { settings, setAutoSummarize } = useSettings();

  return (
    <section className="mt-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="auto-summary" className="min-w-0 cursor-pointer">
          <span className="block text-sm font-medium">
            Résumer automatiquement à l&apos;ouverture
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            Sinon, le résumé attend un appui sur « Résumer par IA ».
          </span>
        </label>
        <Switch
          id="auto-summary"
          checked={settings.autoSummarize}
          onCheckedChange={setAutoSummarize}
        />
      </div>
    </section>
  );
}
