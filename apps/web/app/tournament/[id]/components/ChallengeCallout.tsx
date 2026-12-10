interface ChallengeCalloutProps {
  label: string;
  text: string;
  /** "banner" is the prominent strip for what is being played now; "inline" sits under a round title. */
  variant?: "banner" | "inline";
}

/** Organizer challenge, rendered as plain text (React escapes it, never interpreted as HTML). */
export function ChallengeCallout({ label, text, variant = "inline" }: ChallengeCalloutProps) {
  if (variant === "banner") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border-2 border-padel-primary bg-padel-primary/10 px-4 py-3"
      >
        <span aria-hidden className="text-2xl leading-none pt-0.5">
          🎯
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-padel-primary">{label}</p>
          <p className="text-base md:text-lg font-bold text-padel-text break-words">{text}</p>
        </div>
      </div>
    );
  }
  return (
    <p className="flex items-start gap-2 rounded-xl border border-padel-primary/40 bg-padel-primary/5 px-3 py-2 text-sm text-padel-text">
      <span aria-hidden>🎯</span>
      <span className="min-w-0 break-words">
        <span className="font-semibold text-padel-primary">{label}: </span>
        {text}
      </span>
    </p>
  );
}
