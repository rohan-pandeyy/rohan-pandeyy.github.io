"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

// Invented example: a fictional help-desk product. No real data.
const QUESTION =
  "Find issues like a login loop after a password reset, then tell me who handled them and how long each took.";

const STEPS = [
  {
    name: "Route",
    does: "Classifies the message as a graph, documentation, general or clarification request, and rewrites follow-ups as standalone questions.",
    example: "Route: graph",
  },
  {
    name: "Resolve terms",
    does: "Maps the user's words to values and schema elements that really exist. It starts early and runs alongside planning.",
    example: '"login loop" → component: Authentication',
  },
  {
    name: "Plan",
    does: "Splits the question into sub-questions with dependencies, and writes an answer contract for each.",
    example:
      "1. Which issues resemble a login loop after reset?\n2. Who handled them? (needs 1)\n3. How long did each take? (needs 1)",
  },
  {
    name: "Anchor",
    does: "Semantic search finds the records to start from. The system binds their identifiers as a query parameter.",
    example: "Anchors: LD-104, LD-219, LD-377",
  },
  {
    name: "Query",
    does: "A model writes a graph query. Code validates it, repairs it within a limit, runs it read-only and checks it against the contract.",
    example:
      "MATCH (i:Issue)-[:HANDLED_BY]->(p:Person)\nWHERE i.key IN $anchors\nRETURN i.key, p.name, i.daysOpen",
  },
  {
    name: "Judge",
    does: "Decides whether the rows answer the sub-question and can ask for more evidence. Empty or suspicious results go to recovery.",
    example: "3 rows, contract satisfied",
  },
  {
    name: "Synthesize",
    does: "Streams a draft in which every statement is tagged with its source.",
    example: "LD-104 was handled by Asha and took 2 days [graph]",
  },
  {
    name: "Verify",
    does: "Splits the draft into claims and checks numbers, names, identifiers and dates against the cited evidence.",
    example: "All claims supported → final answer, sources and trace",
  },
];

const button =
  "rounded-lg border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted disabled:opacity-40";

export function LifecycleWalkthrough() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <div className="not-prose my-8 rounded-xl border border-border p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Example question (fictional data)
      </p>
      <p className="mt-1 text-sm text-foreground">{QUESTION}</p>

      <ol className="mt-4 flex flex-wrap gap-1.5">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={i === active ? "step" : undefined}
              className={cn(
                button,
                i === active &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              {i + 1}. {s.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-4 min-h-48" aria-live="polite">
        <p className="text-sm text-muted-foreground">{step.does}</p>
        <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-muted p-3 font-mono text-xs text-foreground">
          {step.example}
        </pre>
      </div>

      <div className="mt-3 flex justify-between">
        <button
          type="button"
          className={button}
          disabled={active === 0}
          onClick={() => setActive(active - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className={button}
          disabled={active === STEPS.length - 1}
          onClick={() => setActive(active + 1)}
        >
          Next step
        </button>
      </div>
    </div>
  );
}
