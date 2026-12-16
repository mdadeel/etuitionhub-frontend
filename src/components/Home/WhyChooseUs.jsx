import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { trackEvent } from '../../services/analytics';

/**
 * Verification ledger — replaces the old 3-pillar card row. Editorial split:
 * left narrative, right numbered ledger rows (hairline dividers, no cards).
 * Copy aligns with the ParentGuaranteeModal pillars so the two never diverge.
 */
const LEDGER_STEPS = [1, 2, 3, 4, 5];

const WhyChooseUs = () => {
  const { t } = useTranslation();

  return (
    <section className="py-12 md:py-16 bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* LEFT — narrative */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-3">
              <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
                {t('whyChooseUs.badge')}
              </span>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight leading-tight">
                {t('whyChooseUs.heading')}
              </h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              {t('whyChooseUs.intro')}
            </p>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              {t('whyChooseUs.intro_2')}
            </p>
            <Button asChild variant="outline" className="h-10 px-5 font-semibold">
              <Link to="/tutors" onClick={() => trackEvent('home_why_us', 'browse')}>
                {t('whyChooseUs.cta')}
              </Link>
            </Button>
          </div>

          {/* RIGHT — numbered ledger */}
          <div className="lg:col-span-7">
            <ol className="divide-y divide-border/60 border-y border-border/60">
              {LEDGER_STEPS.map((n) => (
                <li key={n} className="flex items-start gap-5 py-5">
                  <span className="font-mono text-sm font-bold text-primary pt-0.5 w-8 shrink-0">
                    {String(n).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-sm md:text-base font-heading font-bold text-foreground leading-tight">
                      {t(`whyChooseUs.step${n}_title`)}
                    </h3>
                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mt-1.5">
                      {t(`whyChooseUs.step${n}_desc`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
