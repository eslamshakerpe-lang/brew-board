type StatusPillProps = {
  tone?: "neutral" | "success" | "warm";
  children: React.ReactNode;
};

const toneMap = {
  neutral: "bg-white/80 text-[color:var(--muted)]",
  success: "bg-emerald-100 text-emerald-800",
  warm: "bg-amber-100 text-amber-900",
};

export function StatusPill({ tone = "neutral", children }: StatusPillProps) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${toneMap[tone]}`}
    >
      {children}
    </span>
  );
}

