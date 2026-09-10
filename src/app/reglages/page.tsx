import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-[45rem] px-4 py-6 md:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">Réglages</h1>

      <section className="mt-6 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Thème</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Sombre par défaut, clair ou aligné sur le système.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>
    </div>
  );
}
