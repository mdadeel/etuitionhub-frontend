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
        <section className="py-10 md:py-12 bg-background border-b border-border/50">
            <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                    <div className="max-w-2xl">
                        <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                            {t('latestTuitions.badge')}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-foreground mt-1">
                            {t('latestTuitions.heading')}
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                            {t('latestTuitions.subheading')}
                        </p>
                    </div>
                    <Link
                        to="/tuitions"
                        onClick={() => trackEvent('home_latest_tuitions', 'view_all')}
                        className="inline-flex items-center gap-1.5 self-start sm:self-end text-xs sm:text-sm text-primary font-semibold hover:underline"
                    >
                        {t('latestTuitions.view_all')}
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {isLoading ? (
                    <TuitionCardGridSkeleton count={4} />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                        {tuitions.map((tuition) => (
                            <TuitionCard key={tuition._id || tuition.id} tuition={tuition} variant="compact" />
                        ))}
                    </div>
                )}

                {/* Tutor-side CTA: apply to these jobs */}
                <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-border/60">
                        <Button asChild size="sm" className="h-8 px-3.5 text-xs font-semibold rounded">
                            <Link to="/tuitions" onClick={() => trackEvent('home_latest_tuitions', 'apply')}>
                                {t('latestTuitions.cta_apply')}
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline" className="h-8 px-3.5 text-xs font-semibold rounded">
                            <Link to="/post-tuition" onClick={() => trackEvent('home_latest_tuitions', 'post')}>
                                <Plus className="size-3.5 mr-1" />
                                {t('latestTuitions.cta_post')}
                            </Link>
                        </Button>
                </div>
            </div>
        </section>
    );
};

export default LatestTuitions;
