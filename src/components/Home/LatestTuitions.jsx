import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TuitionCard from '@/components/shared/TuitionCard';
import { TuitionCardGridSkeleton } from '@/components/shared/skeletons';
import { useLatestTuitions } from '@/hooks/queries/useLatestTuitionsQuery';
import { trackEvent } from '../../services/analytics';

/**
 * Latest tuition requests — shows the demand side of the two-sided
 * marketplace (parents actively seeking tutors). Renders nothing when the
 * API returns no posts; no mock fallback.
 */
const LatestTuitions = () => {
    const { t } = useTranslation();
    const { data: tuitions, isLoading } = useLatestTuitions(4);

    if (!isLoading && (!tuitions || tuitions.length === 0)) return null;

    return (
        <section className="py-16 bg-card border-b border-border/40 relative overflow-hidden">
            <div className="w-full px-4 md:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                    <div className="max-w-2xl">
                        <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
                            {t('latestTuitions.badge')}
                        </span>
                        <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-foreground mt-2">
                            {t('latestTuitions.heading')}
                        </h2>
                        <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                            {t('latestTuitions.subheading')}
                        </p>
                    </div>
                    <Link
                        to="/tuitions"
                        onClick={() => trackEvent('home_latest_tuitions', 'view_all')}
                        className="inline-flex items-center gap-1.5 self-start sm:self-end text-sm text-primary font-semibold hover:underline"
                    >
                        {t('latestTuitions.view_all')}
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {isLoading ? (
                    <TuitionCardGridSkeleton count={4} />
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
                        {tuitions.map((tuition) => (
                            <TuitionCard key={tuition._id || tuition.id} tuition={tuition} />
                        ))}
                    </div>
                )}

                {/* Tutor-side CTA: apply to these jobs */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Button asChild size="sm" className="h-9 px-4 font-semibold">
                        <Link to="/tuitions" onClick={() => trackEvent('home_latest_tuitions', 'apply')}>
                            {t('latestTuitions.cta_apply')}
                        </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="h-9 px-4 font-semibold">
                        <Link to="/post-tuition" onClick={() => trackEvent('home_latest_tuitions', 'post')}>
                            <Plus className="size-3.5 mr-1.5" />
                            {t('latestTuitions.cta_post')}
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default LatestTuitions;
