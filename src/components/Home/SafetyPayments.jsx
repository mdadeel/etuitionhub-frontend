import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Banknote, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EscrowFlow from '../../assets/illustrations/EscrowFlow';
import { trackEvent } from '../../services/analytics';

/**
 * Safety & payments — the trust section that answers "is my money safe?".
 * Left: what SafePay means + the payment rails families actually use in
 * Bangladesh. Right: the escrow flow diagram (section-specific SVG, not
 * stock imagery). No cards — split editorial layout.
 */
const SafetyPayments = () => {
    const { t } = useTranslation();

    const methods = ['bKash', 'Nagad', 'Rocket', t('safetyPayments.bank_transfer')];

    return (
        <section className="py-12 md:py-16 bg-muted/20 border-y border-border/40 overflow-hidden">
            <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">

                    {/* LEFT — copy + payment rails */}
                    <div className="lg:col-span-6 space-y-8">
                        <div className="space-y-3">
                            <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
                                {t('safetyPayments.badge')}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-foreground leading-tight">
                                {t('safetyPayments.heading')}
                            </h2>
                            <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl">
                                {t('safetyPayments.subheading')}
                            </p>
                        </div>

                        {/* Escrow points — ledger rows, not cards */}
                        <ol className="divide-y divide-border/60 border-y border-border/60">
                            {[1, 2, 3].map((n) => (
                                <li key={n} className="flex items-start gap-4 py-4">
                                    <span className="font-mono text-xs font-bold text-primary pt-0.5">
                                        0{n}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-heading font-bold text-foreground leading-tight">
                                            {t(`safetyPayments.point${n}_title`)}
                                        </h3>
                                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                                            {t(`safetyPayments.point${n}_desc`)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        {/* Payment methods strip */}
                        <div className="space-y-3">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                {t('safetyPayments.methods_label')}
                            </p>
                            <div className="flex flex-wrap items-center gap-2.5">
                                {methods.map((m) => (
                                    <span
                                        key={m}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground"
                                    >
                                        {m === t('safetyPayments.bank_transfer')
                                            ? <Landmark className="size-3.5 text-primary" />
                                            : <Banknote className="size-3.5 text-primary" />}
                                        {m}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <Button asChild variant="outline" className="h-10 px-5 font-semibold">
                            <Link
                                to="/pricing"
                                onClick={() => trackEvent('home_safepay', 'learn_more')}
                            >
                                {t('safetyPayments.cta')}
                            </Link>
                        </Button>
                    </div>

                    {/* RIGHT — escrow flow diagram */}
                    <div className="lg:col-span-6">
                        <div className="max-w-[560px] mx-auto lg:mx-0">
                            <EscrowFlow className="w-full h-auto" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SafetyPayments;
