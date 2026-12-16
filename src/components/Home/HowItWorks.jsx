import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Video, ShieldCheck, LineChart, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackEvent } from '../../services/analytics';

/**
 * How-it-works — the retention spine of the landing page. A numbered 01→04
 * timeline (not cards): one horizontal rail with a connecting line on
 * desktop, stacked steps with a left rail line on mobile. Answers "what
 * happens after I sign up" before the visitor has to ask.
 */
const STEPS = [
    {
        icon: Search,
        num: '01',
        titleKey: 'howItWorks.step1_title',
        descKey: 'howItWorks.step1_desc',
    },
    {
        icon: Video,
        num: '02',
        titleKey: 'howItWorks.step2_title',
        descKey: 'howItWorks.step2_desc',
        cta: true, // primary CTA lives on the demo step
    },
    {
        icon: ShieldCheck,
        num: '03',
        titleKey: 'howItWorks.step3_title',
        descKey: 'howItWorks.step3_desc',
    },
    {
        icon: LineChart,
        num: '04',
        titleKey: 'howItWorks.step4_title',
        descKey: 'howItWorks.step4_desc',
    },
];

const HowItWorks = () => {
    const { t } = useTranslation();

    return (
        <section className="py-12 md:py-16 bg-background border-b border-border/40">
            <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-10 md:mb-12 max-w-2xl">
                    <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
                        {t('howItWorks.badge')}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-foreground mt-2">
                        {t('howItWorks.heading')}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                        {t('howItWorks.subheading')}
                    </p>
                </div>

                {/* Timeline rail */}
                <ol className="relative grid md:grid-cols-4 gap-8 md:gap-6">
                    {/* Connecting line (desktop) */}
                    <div
                        aria-hidden="true"
                        className="hidden md:block absolute top-[26px] left-[calc(12.5%+18px)] right-[calc(12.5%+18px)] h-px bg-border"
                    />

                    {STEPS.map(({ icon: Icon, num, titleKey, descKey, cta }) => (
                        <li key={num} className="relative">
                            <div className="flex items-start gap-4 md:flex-col md:items-start md:gap-0">
                                {/* Number + icon node */}
                                <div className="relative shrink-0">
                                    <div className="size-[52px] rounded-lg border border-border bg-card flex items-center justify-center text-primary relative z-10">
                                        <Icon size={22} strokeWidth={2} />
                                    </div>
                                    <span className="absolute -top-2 -right-2 z-20 inline-flex items-center justify-center size-6 rounded-full bg-primary text-primary-foreground font-mono text-[10px] font-bold">
                                        {num}
                                    </span>
                                </div>

                                {/* Copy */}
                                <div className="md:mt-5 md:pr-6">
                                    <h3 className="text-sm md:text-base font-heading font-bold text-foreground leading-tight">
                                        {t(titleKey)}
                                    </h3>
                                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mt-1.5">
                                        {t(descKey)}
                                    </p>
                                </div>
                            </div>

                            {cta && (
                                <Button asChild size="sm" className="hidden md:inline-flex mt-4 h-9 px-4 font-semibold">
                                    <Link
                                        to="/tutors"
                                        onClick={() => trackEvent('home_how_it_works', 'book_demo')}
                                    >
                                        {t('howItWorks.cta')}
                                        <ArrowRight className="size-3.5 ml-1.5" />
                                    </Link>
                                </Button>
                            )}
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default HowItWorks;
