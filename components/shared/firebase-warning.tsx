import { firebaseConfigReady } from "@/lib/firebase/client";

export function FirebaseWarning() {
  if (firebaseConfigReady) {
    return null;
  }

  return (
    <div className="glass-panel rounded-3xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm leading-6 text-amber-950">
      Firebase environment variables are not configured yet. Add the values from
      <span className="mx-1 rounded bg-white/80 px-2 py-1 font-mono text-xs">
        .env.example
      </span>
      into
      <span className="mx-1 rounded bg-white/80 px-2 py-1 font-mono text-xs">
        .env.local
      </span>
      to enable Firestore and Storage.
    </div>
  );
}

