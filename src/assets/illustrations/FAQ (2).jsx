import { cn } from '@/lib/utils';

/**
 * FAQ illustration — a parent↔tutor conversation scene: question bubble from
 * the parent, answer bubble from the tutor, meeting card in the middle.
 * Built to represent this section (questions answered, tutoring arranged).
 * Token-aware via currentColor + Tailwind fill classes for dark mode.
 */
export default function FAQ({ className }) {
  return (
    <svg
      viewBox="0 0 420 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="A parent asks a question and a tutor answers, arranging a tutoring session"
      className={cn('select-none pointer-events-none', className)}
    >
      {/* ── Parent (left) ── */}
      <g>
        <circle cx="70" cy="150" r="26" className="fill-primary/10 stroke-primary/30" strokeWidth="1.5" />
        {/* head + shoulders */}
        <circle cx="70" cy="143" r="9" className="fill-primary/20" />
        <path d="M54 165c3-8 10-12 16-12s13 4 16 12" className="fill-primary/20" />
        <text x="70" y="196" textAnchor="middle" className="fill-muted-foreground" fontSize="11" fontWeight="600" fontFamily="system-ui, sans-serif">Parent</text>
      </g>

      {/* ── Tutor (right) ── */}
      <g>
        <circle cx="350" cy="150" r="26" className="fill-success/10 stroke-success/30" strokeWidth="1.5" />
        <circle cx="350" cy="143" r="9" className="fill-success/20" />
        <path d="M334 165c3-8 10-12 16-12s13 4 16 12" className="fill-success/20" />
        <text x="350" y="196" textAnchor="middle" className="fill-muted-foreground" fontSize="11" fontWeight="600" fontFamily="system-ui, sans-serif">Tutor</text>
      </g>

      {/* ── Question bubble (parent → center) ── */}
      <g>
        <path d="M104 88h132a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12h-96l-20 18v-18h-16a12 12 0 0 1-12-12v-34a12 12 0 0 1 12-12z"
          className="fill-card stroke-border" strokeWidth="1.5" />
        <text x="170" y="108" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Do you teach HSC</text>
        <text x="170" y="126" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Physics in Uttara?</text>
        <circle cx="126" cy="140" r="2" className="fill-muted-foreground" />
        <circle cx="140" cy="140" r="2" className="fill-muted-foreground" />
        <circle cx="154" cy="140" r="2" className="fill-muted-foreground" />
      </g>

      {/* ── Answer bubble (tutor → center) ── */}
      <g>
        <path d="M316 226h-118a12 12 0 0 0-12 12v26a12 12 0 0 0 12 12h82l20 16v-16h16a12 12 0 0 0 12-12v-26a12 12 0 0 0-12-12z"
          className="fill-primary/5 stroke-primary/30" strokeWidth="1.5" />
        <text x="256" y="248" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">Yes — NID verified,</text>
        <text x="256" y="266" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">first demo is free.</text>
      </g>

      {/* ── Meeting card (center) ── */}
      <g>
        <rect x="164" y="128" width="92" height="76" rx="8" className="fill-card stroke-border" strokeWidth="1.5" />
        {/* video call glyph */}
        <rect x="180" y="140" width="42" height="28" rx="4" className="fill-primary/10 stroke-primary/30" strokeWidth="1.2" />
        <path d="M222 148l12-6v20l-12-6" className="fill-primary/20 stroke-primary/40" strokeWidth="1.2" />
        <rect x="180" y="178" width="60" height="6" rx="3" className="fill-success/60" />
        <rect x="180" y="190" width="36" height="5" rx="2.5" className="fill-muted" />
        <text x="210" y="218" textAnchor="middle" className="fill-muted-foreground" fontSize="9" fontWeight="600" fontFamily="system-ui, sans-serif">Demo booked</text>
      </g>

      {/* ── Connecting lines ── */}
      <path d="M96 156 C 120 156, 128 150, 158 142" strokeWidth="1.2" strokeDasharray="4 3" className="stroke-muted-foreground/50" />
      <path d="M324 156 C 300 156, 292 190, 268 210" strokeWidth="1.2" strokeDasharray="4 3" className="stroke-muted-foreground/50" />
    </svg>
  );
}
