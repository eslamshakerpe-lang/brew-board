type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <div className="max-w-3xl">
      <p className="mb-3 inline-flex rounded-full border border-[color:rgba(122,62,22,0.16)] bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.32em] text-[color:var(--accent)]">
        {eyebrow}
      </p>
      <h1 className="section-title text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-[color:var(--muted)] sm:text-lg">
        {description}
      </p>
    </div>
  );
}

