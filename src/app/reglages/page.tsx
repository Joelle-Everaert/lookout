import { SourceToggleList } from "@/components/source-toggle-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { CATEGORIES, FEEDS } from "@/lib/feeds";

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-[45rem] px-4 pb-10 md:px-8">
      <header className="sticky top-0 z-30 -mx-4 flex items-baseline gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <h1 className="text-xl font-semibold tracking-tight">Réglages</h1>
        <p className="font-mono text-xs text-muted-foreground">
          {FEEDS.length} flux
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-medium">Thème</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Sombre par défaut, clair, ou aligné sur le système.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <h2 className="mt-8 text-sm font-medium">Sources</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Une source désactivée disparaît de sa catégorie et n’est plus
        récupérée.
      </p>

      {CATEGORIES.map((category) => (
        <section
          key={category.id}
          className="mt-4 rounded-2xl border border-border bg-card px-4 py-2"
        >
          <h3 className="pt-2 font-mono text-xs tracking-wide text-muted-foreground uppercase">
            {category.label}
          </h3>
          <SourceToggleList category={category.id} />
        </section>
      ))}
    </div>
  );
}
