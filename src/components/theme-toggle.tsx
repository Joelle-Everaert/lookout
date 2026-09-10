"use client";

import { DesktopIcon, type Icon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { Toggle } from "@/components/ui/toggle";
import { useSettings } from "@/hooks/use-settings";
import type { Theme } from "@/lib/settings";

const OPTIONS: { value: Theme; label: string; icon: Icon }[] = [
  { value: "dark", label: "Sombre", icon: MoonIcon },
  { value: "light", label: "Clair", icon: SunIcon },
  { value: "system", label: "Système", icon: DesktopIcon },
];

export function ThemeToggle() {
  const { settings, setTheme } = useSettings();

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-lg border border-border p-0.5"
      role="group"
      aria-label="Thème"
    >
      {OPTIONS.map(({ value, label, icon: IconComponent }) => (
        <Toggle
          key={value}
          size="sm"
          pressed={settings.theme === value}
          onPressedChange={() => setTheme(value)}
          title={label}
          aria-label={label}
          className="text-muted-foreground transition-all duration-200 ease-fluid active:translate-y-px data-[state=on]:text-foreground"
        >
          <IconComponent aria-hidden />
        </Toggle>
      ))}
    </div>
  );
}
