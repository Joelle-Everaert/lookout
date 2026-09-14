"use client";

import { Switch } from "@/components/ui/switch";
import { Toggle } from "@/components/ui/toggle";
import { useSettings } from "@/hooks/use-settings";
import type { SummaryLanguage } from "@/lib/settings";

const LANGUAGES: { value: SummaryLanguage; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "original", label: "Original" },
];

/** Both summary settings in one card, laid out like the source sections below it. */
export function SummarySettings() {
  const { settings, setAutoSummarize, setSummaryLanguage } = useSettings();

  return (
    <section className="mt-4 rounded-2xl border border-border bg-card px-4 py-2">
      <h3 className="pt-2 font-mono text-xs tracking-wide text-muted-foreground uppercase">
        Résumé IA
      </h3>

      <div className="divide-y divide-border/60">
        <div className="flex items-center justify-between gap-4 py-3">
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

        {/* Stacks under sm: the three labels do not fit beside the text on a phone. */}
        <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p id="summary-language" className="text-sm font-medium">
              Langue du résumé
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Original: dans la langue de l&apos;article, sans traduction.
            </p>
          </div>
          <div
            role="group"
            aria-labelledby="summary-language"
            className="flex gap-2 sm:shrink-0"
          >
            {LANGUAGES.map(({ value, label }) => (
              <Toggle
                key={value}
                size="sm"
                pressed={settings.summaryLanguage === value}
                // Always sets, never unsets: pressing the current one keeps it.
                onPressedChange={() => setSummaryLanguage(value)}
                // Same selected wash as the theme toggle above.
                className="flex-1 px-3 text-muted-foreground transition-all duration-200 ease-fluid hover:text-foreground active:translate-y-px data-[state=on]:bg-primary/15! data-[state=on]:text-primary sm:flex-none"
              >
                {label}
              </Toggle>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
