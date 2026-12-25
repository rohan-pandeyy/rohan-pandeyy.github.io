"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

const MODES = [
  {
    name: "Vector only",
    finds: "Passages that read like the question.",
    misses: "Cannot count, filter exactly, or follow who handled which issue.",
  },
  {
    name: "Query only",
    finds: "Exact counts and relationships, when every filter is right.",
    misses:
      "The model guesses stored spellings. A wrong guess returns zero rows, which looks like no data.",
  },
  {
    name: "Combined",
    finds:
      "Semantic search picks the starting records, then a graph query does the exact work from them.",
    misses: "More moving parts and more latency than a single retrieval step.",
  },
];

export function RetrievalComparison() {
  const [active, setActive] = useState(2);
  const mode = MODES[active];

  return (
    <div className="not-prose my-8 rounded-xl border border-border p-4">
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {MODES.map((m, i) => (
          <button
            key={m.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "rounded-md px-2 py-1.5 text-xs transition-colors",
              i === active
                ? "bg-background font-medium text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            {m.name}
          </button>
        ))}
      </div>
      <dl className="mt-4 min-h-28 space-y-3 text-sm" aria-live="polite">
        <div>
          <dt className="font-medium text-emerald-600 dark:text-emerald-400">
            What you get
          </dt>
          <dd className="text-muted-foreground">{mode.finds}</dd>
        </div>
        <div>
          <dt className="font-medium text-amber-600 dark:text-amber-400">
            The catch
          </dt>
          <dd className="text-muted-foreground">{mode.misses}</dd>
        </div>
      </dl>
    </div>
  );
}
