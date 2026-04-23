"use client";

import { useEffect, useState } from "react";
import { initializeDefaultTableSettings, updateTableCount } from "@/lib/firebase/tables";
import { TableRecord } from "@/types";

type TableManagementProps = {
  tableCount: number;
  tables: TableRecord[];
};

export function TableManagement({ tableCount, tables }: TableManagementProps) {
  const [draftCount, setDraftCount] = useState(tableCount.toString());
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraftCount(tableCount.toString());
  }, [tableCount]);

  async function handleSave() {
    try {
      setSubmitting(true);
      setFeedback(null);
      setError(null);
      await updateTableCount(Number(draftCount));
      setFeedback("Table count updated successfully.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to update table settings.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleInitialize() {
    try {
      setSubmitting(true);
      setFeedback(null);
      setError(null);
      await initializeDefaultTableSettings();
      setDraftCount("12");
      setFeedback("Default table configuration created.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to initialize tables.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="glass-panel rounded-[2rem] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Table Control</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
            Set the number of dine-in tables and monitor live availability across all devices.
          </p>
        </div>
        <button
          type="button"
          onClick={handleInitialize}
          disabled={submitting}
          className="rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[color:var(--primary)]"
        >
          Initialize Tables
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <input
          type="number"
          min="1"
          max="12"
          value={draftCount}
          onChange={(event) => setDraftCount(event.target.value)}
          className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[color:var(--accent)] md:max-w-[180px]"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={submitting}
          className="rounded-2xl bg-[color:var(--primary)] px-5 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)] disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Save Table Count"}
        </button>
      </div>

      {feedback ? (
        <p className="mt-4 text-sm font-medium text-[color:var(--success)]">{feedback}</p>
      ) : null}
      {error ? <p className="mt-4 text-sm font-medium text-[color:var(--danger)]">{error}</p> : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tables.map((table) => (
          <div
            key={table.id}
            className={`rounded-[1.5rem] border p-4 ${
              table.enabled
                ? table.status === "occupied"
                  ? "border-amber-200 bg-amber-50/90"
                  : "border-emerald-200 bg-emerald-50/90"
                : "border-slate-200 bg-slate-100/90"
            }`}
          >
            <p className="font-semibold">{table.label}</p>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              {!table.enabled
                ? "Disabled"
                : table.status === "occupied"
                  ? "Occupied"
                  : "Available"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
