import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, MapPin } from "lucide-react";

/**
 * Coverage rail — replaces the old 3×3 category card grid with a curriculum-
 * grouped chip rail that mirrors the real Bangladesh education landscape
 * (Bangla Medium, English Version, Cambridge/Edexcel, IB, Language & Skills)
 * plus a city chips row feeding the /tutors/:city SEO landings.
 * Chips are compact inline pills, not cards.
 */
const CURRICULUM_GROUPS = [
    {
        key: 'bangla_medium',
        chips: [
            { label: 'SSC', to: '/tutors?subject=ssc' },
            { label: 'HSC', to: '/tutors?subject=hsc' },
            { label: 'Class 1–8', to: '/tutors?class=Class%201-8' },
            { label: 'JSC / PEC', to: '/tutors?class=JSC' },
        ],
    },
    {
        key: 'english_version',
        chips: [
            { label: 'English Version', to: '/tutors?curriculum=english_version' },
            { label: 'IELTS', to: '/tutors?subject=ielts' },
            { label: 'Spoken English', to: '/tutors?subject=spoken-english' },
        ],
    },
    {
        key: 'british_curriculum',
        chips: [
            { label: 'Cambridge', to: '/tutors?curriculum=cambridge' },
            { label: 'Edexcel', to: '/tutors?curriculum=edexcel' },
            { label: 'O-Level', to: '/tutors?curriculum=olevel' },
            { label: 'A-Level', to: '/tutors?curriculum=alevel' },
        ],
    },
    {
        key: 'ib_and_skills',
        chips: [
            { label: 'IB', to: '/tutors?curriculum=ib' },
            { label: 'Admission Prep', to: '/tutors?subject=admission' },
            { label: 'Programming', to: '/tutors?subject=programming' },
        ],
    },
];

const CITIES = ['dhaka', 'chattogram', 'sylhet', 'khulna', 'rajshahi', 'barishal', 'rangpur'];

const FeaturedCategories = () => {
    const { t } = useTranslation();

    return (
        <section className="py-10 md:py-12 bg-background border-b border-border/40">
            <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
                {/* Compact header: badge + heading inline, sub on the same line at lg */}
                <div className="mb-6 flex flex-col gap-1.5 lg:flex-row lg:items-baseline lg:gap-x-3">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                        <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
                            {t('coverageRail.badge')}
                        </span>
                        <h2 className="text-lg md:text-xl font-heading font-bold tracking-tight text-foreground">
                            {t('coverageRail.heading')}
                        </h2>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {t('coverageRail.subheading')}
                    </p>
                </div>

                {/* Curriculum chip rows — 2-column grid on desktop for compactness */}
                <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {CURRICULUM_GROUPS.map((group) => (
                        <div key={group.key} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                            <h3 className="shrink-0 sm:w-36 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                {t(`coverageRail.groups.${group.key}`)}
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {group.chips.map((chip) => (
                                    <Link
                                        key={chip.label}
                                        to={chip.to}
                                        className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground transition-colors duration-200 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                                    >
                                        {chip.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* City row */}
                <div className="mt-6 pt-5 border-t border-border/60">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                        <h3 className="shrink-0 sm:w-36 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            {t('coverageRail.cities_label')}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                            {CITIES.map((city) => (
                                <Link
                                    key={city}
                                    to={`/tutors/${city}`}
                                    className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:border-primary/40 hover:text-primary"
                                >
                                    <MapPin className="size-3" />
                                    {t(`coverageRail.cities.${city}`)}
                                </Link>
                            ))}
                            <Link
                                to="/tutors"
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-primary hover:underline"
                            >
                                {t('coverageRail.all_locations')}
                                <ArrowRight className="size-3" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FeaturedCategories;
