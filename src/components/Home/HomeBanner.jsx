import { useNavigate, Link } from 'react-router-dom';
import { useState } from "react";
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { trackEvent } from '../../services/analytics';
import { 
  Search, 
  ShieldCheck, 
  GraduationCap, 
  BookOpen, 
} from "lucide-react";
import { Button } from '@/components/ui/button';
import FilterSelect from '@/components/shared/FilterSelect';
import LocationFilter from '@/components/shared/LocationFilter';
import ParentGuaranteeModal from '@/components/shared/ParentGuaranteeModal';

// Curriculum coverage chips — mirror the Bangladesh education landscape and
// deep-link into filtered tutor search.
const CURRICULUM_CHIPS = [
    { key: 'bangla_medium', to: '/tutors?curriculum=bangla' },
    { key: 'english_version', to: '/tutors?curriculum=english_version' },
    { key: 'british_curriculum', to: '/tutors?curriculum=cambridge' },
    { key: 'ib', to: '/tutors?curriculum=ib' },
];


const HomeBanner = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [guaranteeOpen, setGuaranteeOpen] = useState(false);

    const [searchData, setSearchData] = useState({
        subject: '',
        classLevel: '',
        location: ''
    });

    // Real availability only — no mock fallback; the live line renders only
    // when the API confirms an actual count.
    const { data: availability } = useQuery({
        queryKey: ['tutors', 'availability', searchData.location],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (searchData.location) params.append('city', searchData.location);
            const res = await api.get(`/api/tutors/availability?${params.toString()}`);
            return res.data;
        },
        staleTime: 300_000,
        refetchInterval: false,
    });

    const liveCount = availability?.count > 0 ? availability.count : 0;

    const subjects = [
        "Mathematics", "English", "Physics", "Chemistry", "Biology", "ICT", "Accounting"
    ];

    const classes = [
        "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", 
        "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", 
        "SSC", "HSC", "Admission", "English Medium"
    ];

const handleSearch = (e) => {
        if (e) e.preventDefault();
        trackEvent('home_search', `subject:${searchData.subject || 'any'}`, 1);
        const params = new URLSearchParams();
        if (searchData.subject) params.set('subject', searchData.subject);
        if (searchData.classLevel) params.set('class', searchData.classLevel);
        if (searchData.location) params.set('area', searchData.location);
        navigate(`/tutors?${params.toString()}`);
    };

    return (
        <section className="bg-card border-b border-border">
            <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12 py-8 md:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    <div className="lg:col-span-8 space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                            {t('homeBanner.badge')}
                        </p>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground leading-[1.12] tracking-tight">
                            {t('homeBanner.title_1')}{' '}
                            <span className="text-primary font-serif italic font-semibold">{t('homeBanner.title_2')}</span>{' '}
                            {t('homeBanner.title_3')}
                        </h1>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">
                            {t('homeBanner.subtitle_default')}
                        </p>

                        {/* Unified Search Bar (single container, hairline dividers, nested radius) */}
                        <form
                            onSubmit={handleSearch}
                            className="mt-5 bg-background p-1.5 rounded-md border border-border"
                        >
                            {liveCount > 0 && (
                                <div className="px-2.5 pt-1 pb-2 text-xs font-medium text-muted-foreground">
                                    {t('homeBanner.live_prefix')} <span className="text-foreground font-semibold tabular-nums">{liveCount}</span> {t('homeBanner.live_suffix')}{" "}
                                    <span className="text-primary font-semibold">
                                        {availability.scope === "nationwide" ? t('homeBanner.live_nationwide') : t('homeBanner.live_in_scope', { scope: availability.scope })}
                                    </span>{" "}
                                    {t('homeBanner.live_right_now')}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch divide-y md:divide-y-0 md:divide-x divide-border">
                                <div className="md:col-span-4 px-3 py-2 flex flex-col justify-center">
                                    <FilterSelect
                                        label={t('homeBanner.subject_label')}
                                        placeholder={t('homeBanner.subject_placeholder')}
                                        icon={BookOpen}
                                        options={subjects}
                                        value={searchData.subject}
                                        onValueChange={(val) => setSearchData({ ...searchData, subject: val })}
                                        borderless
                                    />
                                </div>
                                <div className="md:col-span-3 px-3 py-2 flex flex-col justify-center">
                                    <FilterSelect
                                        label={t('homeBanner.class_label')}
                                        placeholder={t('homeBanner.class_placeholder')}
                                        icon={GraduationCap}
                                        options={classes}
                                        value={searchData.classLevel}
                                        onValueChange={(val) => setSearchData({ ...searchData, classLevel: val })}
                                        borderless
                                    />
                                </div>
                                <div className="md:col-span-3 px-3 py-2 flex flex-col justify-center">
                                    <LocationFilter
                                        value={searchData.location}
                                        onChange={(val) => setSearchData({ ...searchData, location: val || '' })}
                                        borderless
                                    />
                                </div>
                                <div className="md:col-span-2 p-1 flex">
                                    <Button
                                        type="submit"
                                        className="w-full h-full min-h-[50px] bg-primary hover:bg-primary/90 px-5 font-semibold rounded-sm whitespace-nowrap"
                                    >
                                        <Search className="size-4 mr-1.5" />
                                        <span>{t('homeBanner.search_btn')}</span>
                                    </Button>
                                </div>
                            </div>
                        </form>

                        {/* Quick-Filter Curriculum Chips */}
                        <div className="pt-2 flex flex-wrap items-center gap-1.5">
                            {CURRICULUM_CHIPS.map((chip) => (
                                <Link
                                    key={chip.key}
                                    to={chip.to}
                                    className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                                >
                                    {t(`homeBanner.curriculum.${chip.key}`)}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Right 4-Col Marketplace Trust & Quick-Start Panel */}
                    <div className="lg:col-span-4 bg-background border border-border rounded-md p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-primary">e-TuitionBD Marketplace</span>
                            <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[11px] font-semibold">SafePay™ Active</span>
                        </div>
                        <div className="space-y-3 text-xs">
                            <div>
                                <div className="font-semibold text-foreground">{t('tutors.vetted')}</div>
                                <p className="text-muted-foreground mt-0.5">NID &amp; university credentials checked before profiles go live.</p>
                            </div>
                            <div>
                                <div className="font-semibold text-foreground">{t('homeBanner.trust_direct_contact')}</div>
                                <p className="text-muted-foreground mt-0.5">Chat with tutors directly and book a free demo session.</p>
                            </div>
                            <div>
                                <div className="font-semibold text-foreground">{t('homeBanner.trust_zero_fees')}</div>
                                <p className="text-muted-foreground mt-0.5">Pay securely via bKash, Nagad, Rocket, or Bank Transfer.</p>
                            </div>
                        </div>
                        <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => setGuaranteeOpen(true)}
                                className="text-xs font-semibold text-success hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                                <ShieldCheck size={14} />
                                <span>Parent Guarantee Policy &rarr;</span>
                            </button>
                            <Link to="/tutors" className="text-xs font-semibold text-primary hover:underline">
                                Browse all &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <ParentGuaranteeModal open={guaranteeOpen} onOpenChange={setGuaranteeOpen} />
        </section>
    );
};

export default HomeBanner;
