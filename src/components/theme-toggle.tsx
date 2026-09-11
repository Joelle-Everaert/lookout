"use client";

import { DesktopIcon, type Icon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { Toggle } from "@/components/ui/toggle";
import { useSettings } from "@/hooks/use-settings";
import type { Theme } from "@/lib/settings";

const OPTIONS: { value: Theme; label: string; icon: Icon }[] = [
  { value: "dark", label: "Sombre", icon: MoonIcon },
  { value: "light", label: "Clair", icon: SunIcon },
  { value: "system", label: "Système", icon: DesktopIcon },
];

/**
 * Sits in two places that want different widths: a settings row, where it
 * hugs its three buttons, and the sidebar footer, where it spans the rail.
 * Hence the className rather than a hardcoded width.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { settings, setTheme } = useSettings();

  return (
    <div
      className={cn("inline-flex items-center gap-2", className)}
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
          // Selection is a wash of the accent, not a solid fill: three of these
          // sit in a row and a filled chip would outshout the nav above them.
          // The `!` beats Toggle's own data-[state=on]:bg-muted, which sets the
          // same property from the same variant.
          className="flex-1 text-muted-foreground transition-all duration-200 ease-fluid hover:text-foreground active:translate-y-px data-[state=on]:bg-primary/15! data-[state=on]:text-primary"
        >
          <IconComponent
            weight={settings.theme === value ? "fill" : "regular"}
            aria-hidden
          />
        </Toggle>
      ))}
    </div>
  );
}
