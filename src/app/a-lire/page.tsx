import type { Metadata } from "next";
import { SavedList } from "@/components/saved-list";

export const metadata: Metadata = { title: "À lire" };

/** Saved articles live in localStorage, so the list itself renders on the client. */
export default function SavedPage() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pb-10 md:px-8">
      <header className="sticky top-0 z-30 -mx-4 flex items-baseline gap-3 border-b border-border bg-background/80 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <h1 className="text-2xl font-medium tracking-[-0.02em]">À lire</h1>
        <p className="font-mono text-xs text-muted-foreground">
          gardés sur cet appareil
        </p>
      </header>

      <SavedList />
    </div>
  );
}
