import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Venus } from 'lucide-react';
import TutorCard from '../shared/TutorCard';
import api from '../../services/api';
import { TutorCardGridSkeleton } from '../shared/skeletons';

const PopularTutors = () => {
    const { t } = useTranslation();
    const { data, isLoading } = useQuery({
        queryKey: ['tutors', 'featured'],
        queryFn: async () => {
            const res = await api.get('/api/tutors?page=1&limit=4&sort=ratings');
            const raw = res.data?.data || res.data?.tutors || res.data;
            return Array.isArray(raw) ? raw.slice(0, 4) : [];
        },
        staleTime: 120_000,
    });

    const tutors = data || [];
    const loading = isLoading;

    return (
        <section className="py-10 md:py-12 bg-background border-b border-border/50">
            <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                    <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">{t('popularTutors.badge')}</span>
                        <h2 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-foreground mt-1">{t('popularTutors.heading')}</h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            to="/tutors?gender=female"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                        >
                            <Venus className="size-3.5" />
                            <span>{t('common.female_tutors')}</span>
                        </Link>
                        <Link to="/tutors" className="text-xs sm:text-sm text-primary font-semibold hover:underline whitespace-nowrap">
                            {t('popularTutors.view_all')} →
                        </Link>
                    </div>
                </div>

                {loading && (
                    <TutorCardGridSkeleton count={3} />
                )}

                {!loading && tutors.length > 0 && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                        {tutors.slice(0, 4).map((tutor) => (
                            <TutorCard key={tutor._id || tutor.id} tutor={tutor} variant="horizontal" />
                        ))}
                    </div>
                )}

                {!loading && tutors.length === 0 && (
                    <div className="text-center py-10 bg-card rounded-md border border-dashed border-border">
                        <p className="text-sm text-muted-foreground">{t('common.no_results')}</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default PopularTutors;