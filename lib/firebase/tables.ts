import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { requireFirestore } from "@/lib/firebase/client";
import { toDate } from "@/lib/firebase/mappers";
import { TableRecord, TableSettings, TableStatus } from "@/types";

const TABLES_COLLECTION = "tables";
const SETTINGS_COLLECTION = "settings";
const TABLE_SETTINGS_ID = "tables";
const MAX_TABLES = 12;
const DEFAULT_TABLE_COUNT = 12;

function mapTableRecord(documentId: string, data: Record<string, unknown>) {
  return {
    id: documentId,
    number: Number(data.number ?? 0),
    label: String(data.label ?? ""),
    enabled: Boolean(data.enabled ?? false),
    status: (data.status ?? "available") as TableStatus,
    sessionId: data.sessionId ? String(data.sessionId) : undefined,
    activeOrderId: data.activeOrderId ? String(data.activeOrderId) : undefined,
    occupiedAt: toDate(data.occupiedAt as Timestamp | Date | null | undefined),
    updatedAt: toDate(data.updatedAt as Timestamp | Date | null | undefined),
  } satisfies TableRecord;
}

export async function initializeDefaultTableSettings() {
  const database = requireFirestore();
  const batch = writeBatch(database);
  const settingsRef = doc(database, SETTINGS_COLLECTION, TABLE_SETTINGS_ID);

  batch.set(
    settingsRef,
    { tableCount: DEFAULT_TABLE_COUNT, updatedAt: serverTimestamp() },
    { merge: true },
  );

  for (let index = 1; index <= MAX_TABLES; index += 1) {
    const tableRef = doc(database, TABLES_COLLECTION, `table-${index}`);
    batch.set(
      tableRef,
      {
        number: index,
        label: `Table ${index}`,
        enabled: index <= DEFAULT_TABLE_COUNT,
        status: "available",
        sessionId: null,
        activeOrderId: null,
        occupiedAt: null,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();
}

export async function updateTableCount(tableCount: number) {
  const database = requireFirestore();
  const nextCount = Math.min(MAX_TABLES, Math.max(1, tableCount));
  const batch = writeBatch(database);
  const settingsRef = doc(database, SETTINGS_COLLECTION, TABLE_SETTINGS_ID);

  batch.set(
    settingsRef,
    {
      tableCount: nextCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  for (let index = 1; index <= MAX_TABLES; index += 1) {
    const tableRef = doc(database, TABLES_COLLECTION, `table-${index}`);
    batch.set(
      tableRef,
      {
        number: index,
        label: `Table ${index}`,
        enabled: index <= nextCount,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();
}

export function subscribeToTableSettings(
  callback: (settings: TableSettings) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const settingsRef = doc(database, SETTINGS_COLLECTION, TABLE_SETTINGS_ID);

  return onSnapshot(
    settingsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback({ tableCount: DEFAULT_TABLE_COUNT });
        return;
      }

      const data = snapshot.data();
      callback({
        tableCount: Number(data.tableCount ?? DEFAULT_TABLE_COUNT),
      });
    },
    (error) => onError?.(error.message),
  );
}

export function subscribeToTables(
  callback: (tables: TableRecord[]) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const tablesQuery = query(collection(database, TABLES_COLLECTION));

  return onSnapshot(
    tablesQuery,
    (snapshot) => {
      const tables = snapshot.docs
        .map((item) => mapTableRecord(item.id, item.data()))
        .sort((left, right) => left.number - right.number);
      callback(tables);
    },
    (error) => onError?.(error.message),
  );
}
