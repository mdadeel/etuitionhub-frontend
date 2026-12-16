import { useEffect } from 'react';
import HomeBanner from '../components/Home/HomeBanner';
import PopularTutors from '../components/Home/PopularTutors';
import LatestTuitions from '../components/Home/LatestTuitions';
import SafetyPayments from '../components/Home/SafetyPayments';
import FAQ from '../components/Home/FAQ';
import CallToAction from '@/components/Home/CallToAction';
import SEO from '../components/shared/SEO';
import { Helmet } from 'react-helmet-async';
import {
    organizationJsonLd,
    webSiteJsonLd,
    serializeJsonLd,
} from '../lib/jsonLd';
import { trackPageView } from '../services/analytics';

/**
 * Home — focused Preply/Wyzant marketplace flow:
 * search-first hero (with curriculum chips) → horizontal verified tutors →
 * compact tuition demand board → SafePay escrow trust band → FAQ → CTA.
 */
const Home = () => {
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
            <PopularTutors />
            <LatestTuitions />
            <SafetyPayments />
            <FAQ />
            <CallToAction />
        </div>
    );
};

export default Home;
