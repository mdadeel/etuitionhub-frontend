/**
 * EscrowFlow — purpose-built diagram for the Safety & Payments section.
 * Shows the money path: Parent pays → funds held in escrow → session
 * delivered & confirmed → tutor receives payment, plus the refund branch.
 * Pure SVG, semantic-token aware via currentColor and CSS variables so it
 * works in light and dark mode.
 */
const EscrowFlow = ({ className }) => (
    <svg
        viewBox="0 0 560 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Escrow payment flow: parent pays, funds are held in escrow, session is delivered, tutor receives payment; refund available if not satisfied"
        className={className}
    >
        {/* ── Definitions ── */}
        <defs>
            <marker id="ef-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill="currentColor" className="text-muted-foreground" />
            </marker>
        </defs>

        {/* ── Nodes ── */}
        {/* 1. Parent pays */}
        <g>
            <rect x="20" y="60" width="150" height="86" rx="10" className="fill-card stroke-border" strokeWidth="1.5" />
            <circle cx="95" cy="88" r="16" className="fill-primary/10 stroke-primary/30" strokeWidth="1.5" />
            <path d="M95 80v16M87 84h16M87 92h16" strokeWidth="2" strokeLinecap="round" className="stroke-primary" />
            <text x="95" y="120" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Parent pays</text>
            <text x="95" y="136" textAnchor="middle" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">bKash / Nagad / Rocket</text>
        </g>

        {/* 2. Escrow holds */}
        <g>
            <rect x="230" y="40" width="150" height="106" rx="10" className="fill-primary/5 stroke-primary/40" strokeWidth="1.5" strokeDasharray="5 3" />
            <rect x="255" y="62" width="100" height="30" rx="6" className="fill-primary/10 stroke-primary/30" strokeWidth="1.5" />
            <text x="305" y="81" textAnchor="middle" className="fill-primary" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">৳ held</text>
            <text x="305" y="116" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Escrow holds</text>
            <text x="305" y="132" textAnchor="middle" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">funds locked, not sent</text>
        </g>

        {/* 3. Session delivered */}
        <g>
            <rect x="440" y="60" width="110" height="86" rx="10" className="fill-card stroke-border" strokeWidth="1.5" />
            <circle cx="495" cy="92" r="16" className="fill-success/10 stroke-success/30" strokeWidth="1.5" />
            <path d="M487 92l6 6 10-12" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-success" />
            <text x="495" y="122" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Session done</text>
            <text x="495" y="138" textAnchor="middle" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">parent confirms</text>
        </g>

        {/* 4. Tutor receives */}
        <g>
            <rect x="270" y="290" width="180" height="86" rx="10" className="fill-card stroke-border" strokeWidth="1.5" />
            <circle cx="360" cy="318" r="16" className="fill-primary/10 stroke-primary/30" strokeWidth="1.5" />
            <path d="M352 318l6 6 10-12" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary" />
            <text x="360" y="350" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Tutor receives</text>
            <text x="360" y="366" textAnchor="middle" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">released after confirmation</text>
        </g>

        {/* Refund pill */}
        <g>
            <rect x="40" y="290" width="150" height="86" rx="10" className="fill-warning/5 stroke-warning/40" strokeWidth="1.5" strokeDasharray="5 3" />
            <path d="M70 318a10 10 0 1 1 3-19.6 10 10 0 1 1 9 13.6" strokeWidth="2" strokeLinecap="round" className="stroke-warning" />
            <path d="M82 316v-9h9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-warning" />
            <text x="115" y="350" textAnchor="middle" className="fill-foreground" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Not satisfied?</text>
            <text x="115" y="366" textAnchor="middle" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">full refund or replacement</text>
        </g>

        {/* ── Flow arrows ── */}
        {/* 1 → 2 */}
        <path d="M170 103 H 222" strokeWidth="1.5" className="stroke-muted-foreground" markerEnd="url(#ef-arrow)" />
        {/* 2 → 3 */}
        <path d="M380 93 H 432" strokeWidth="1.5" className="stroke-muted-foreground" markerEnd="url(#ef-arrow)" />
        {/* 3 → 4 (confirm releases) */}
        <path d="M480 146 C 480 220, 400 250, 372 282" strokeWidth="1.5" className="stroke-muted-foreground" markerEnd="url(#ef-arrow)" />
        <text x="500" y="215" className="fill-muted-foreground" fontSize="10" fontFamily="system-ui, sans-serif">release</text>
        {/* 2 → refund (dashed) */}
        <path d="M240 140 C 190 200, 130 240, 112 282" strokeWidth="1.5" strokeDasharray="5 4" className="stroke-warning/70" markerEnd="url(#ef-arrow)" />
        <text x="88" y="230" className="fill-warning" fontSize="10" fontFamily="system-ui, sans-serif">refund</text>
    </svg>
);

export default EscrowFlow;
