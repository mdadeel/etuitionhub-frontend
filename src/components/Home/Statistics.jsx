import { useTranslation } from 'react-i18next';
import { usePlatformStats } from '@/hooks/queries/usePlatformStats';

/**
 * Stats band — real counts from GET /api/analytics/public, rendered as one
 * horizontal editorial band with hairline dividers (no metric cards, no
 * fabricated numbers). Hidden entirely when the platform has almost no
 * content yet — honest absence beats invented scale.
 */
const MIN_TUTORS_TO_SHOW = 10;

const Statistics = () => {
  const { t } = useTranslation();
  const { data: stats } = usePlatformStats();

  if (!stats || (stats.tutors || 0) < MIN_TUTORS_TO_SHOW) return null;

  const fmt = (n) => (n || 0).toLocaleString('en-US');

  const items = [
    { val: `${fmt(stats.tutors)}+`, label: t('home.stat_tutors_label') },
    { val: `${fmt(stats.students)}+`, label: t('home.stat_students_label') },
    { val: fmt(stats.tuitions), label: t('home.stat_tuitions_label') },
    { val: fmt(stats.sessionsCompleted), label: t('home.stat_sessions_label') },
  ];

  return (
    <section className="py-12 md:py-16 bg-muted/20 border-y border-border/40">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center gap-8 md:gap-12">

          {/* Caption */}
          <div className="md:w-72 shrink-0 space-y-2">
            <h2 className="text-lg font-heading font-bold tracking-tight text-foreground leading-snug">
              {t('home.stat_caption')}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t('home.stat_caption_real')}
            </p>
          </div>

          {/* Numbers — one band, hairline dividers */}
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-border/60 gap-6 md:gap-0">
            {items.map(({ val, label }) => (
              <div key={label} className="md:px-8 first:md:pl-0">
                <div className="text-3xl md:text-4xl font-bold font-mono tracking-tight text-foreground">
                  {val}
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default Statistics;
