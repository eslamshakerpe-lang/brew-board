"use client";

import { useEffect, useState } from "react";
import { subscribeToTableSettings } from "@/lib/firebase/tables";
import { TableSettings } from "@/types";

export function useTableSettings() {
  const [settings, setSettings] = useState<TableSettings>({ tableCount: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToTableSettings(
        (nextSettings) => {
          setSettings(nextSettings);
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
        caughtError instanceof Error ? caughtError.message : "Unable to load table settings.";
      setError(message);
      setLoading(false);
    }
  }, []);

  return { settings, loading, error };
}
