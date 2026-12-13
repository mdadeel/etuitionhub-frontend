import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import HomeBanner from '../components/Home/HomeBanner';
import FeaturedCategories from '../components/Home/FeaturedCategories'; // coverage rail (curriculum + city chips)
import HowItWorks from '../components/Home/HowItWorks';
import PopularTutors from '../components/Home/PopularTutors';
import LatestTuitions from '../components/Home/LatestTuitions';
import WhyChooseUs from '../components/Home/WhyChooseUs';
import SafetyPayments from '../components/Home/SafetyPayments';
import PoruaTeaser from '../components/Home/PoruaTeaser';
import Statistics from '../components/Home/Statistics';
import Testimonials from "../components/Home/Testimonials";
import FAQ from '../components/Home/FAQ';
import CallToAction from '@/components/Home/CallToAction';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import SEO from '../components/shared/SEO';
import { Helmet } from 'react-helmet-async';
import {
    organizationJsonLd,
    webSiteJsonLd,
    serializeJsonLd,
} from '../lib/jsonLd';
import { trackEvent, trackPageView } from '../services/analytics';

/**
 * Home — section order follows the retention story:
 * hero (what + trust) → coverage (we cover your board & city) →
 * how-it-works (what happens next) → tutors (proof) → tuition demand
 * (two-sided marketplace) → verification ledger (why safe) → SafePay
 * (money safety) → AI teaser → real stats → real testimonials → FAQ → CTA.
 */
const Home = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    useEffect(() => { trackPageView('/'); }, []);
    return (
        <div className="bg-background">
            <SEO
                title="Find Private Tutors in Bangladesh | Home Tuition – eTuitionBD"
                description="Book verified private tutors in Dhaka, Chattogram & across Bangladesh. No agent fees. Direct contact. Browse verified tutors by subject & area — free to join."
                keywords="tutor, online tutor, home tutor, bangladesh tuition, e-tuitionBD, find tutors, home tuition dhaka"
            />
            <Helmet>
                <script type="application/ld+json">
                    {serializeJsonLd(organizationJsonLd()).__html}
                </script>
                <script type="application/ld+json">
                    {serializeJsonLd(webSiteJsonLd()).__html}
                </script>
            </Helmet>
            <HomeBanner />
            <FeaturedCategories />
            <HowItWorks />
            <PopularTutors />
            <LatestTuitions />
            <WhyChooseUs />
            <SafetyPayments />
            <PoruaTeaser />
            <Statistics />
            <Testimonials />
            <FAQ />
            <CallToAction />

            {!user && (
              <section className="bg-muted/40 border-y border-border/30">
                <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t('home.become_tutor_title')}</p>
                    <p className="text-xs text-muted-foreground">{t('home.become_tutor_desc')}</p>
                  </div>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shrink-0"
                    onClick={() => trackEvent('home_become_tutor', 'apply_now')}
                  >
                    {t('home.become_tutor_btn')} →
                  </Link>
                </div>
              </section>
            )}
        </div>
    );
};

export default Home;
