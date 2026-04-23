"use client";

import { useEffect, useState } from "react";
import { subscribeToTables } from "@/lib/firebase/tables";
import { TableRecord } from "@/types";

export function useTables() {
  const [tables, setTables] = useState<TableRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToTables(
        (nextTables) => {
          setTables(nextTables);
          setLoading(false);
        },
        (message) => {
          setError(message);
          setLoading(false);
        },
      );

      return unsubscribe;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to load tables.";
      setError(message);
      setLoading(false);
    }
  }, []);

  return { tables, loading, error };
}

