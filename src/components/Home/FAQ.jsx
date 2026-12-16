import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShieldCheck, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { cn } from '@/lib/utils';
import useAnimateOnScroll from '../../hooks/useAnimateOnScroll';
import { faqPageJsonLd, serializeJsonLd } from '../../lib/jsonLd';

const FAQ = () => {
  const { t } = useTranslation();
  const faqs = [
    { question: t('faq.q1') || t('home.faq.q1'), answer: t('faq.a1') || t('home.faq.a1') },
    { question: t('faq.q2') || t('home.faq.q2'), answer: t('faq.a2') || t('home.faq.a2') },
    { question: t('faq.q3') || t('home.faq.q3'), answer: t('faq.a3') || t('home.faq.a3') },
    { question: t('faq.q4') || t('home.faq.q4'), answer: t('faq.a4') || t('home.faq.a4') },
    { question: t('faq.q5') || t('home.faq.q5'), answer: t('faq.a5') || t('home.faq.a5') },
    { question: t('faq.q6') || t('home.faq.q6'), answer: t('faq.a6') || t('home.faq.a6') },
  ];
  const [activeIndex, setActiveIndex] = useState(null);
  const headingRef = useAnimateOnScroll();
  const listRef = useAnimateOnScroll();

  return (
    <section className="relative overflow-hidden bg-background py-12 md:py-16 border-b border-border/40">
      <Helmet>
        <script type="application/ld+json">
          {serializeJsonLd(faqPageJsonLd(faqs)).__html}
        </script>
      </Helmet>

      <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* LEFT - FAQ Title & Accordion */}
          <div className="lg:col-span-7 space-y-6">
            <div ref={headingRef} className="text-left space-y-2.5">
              <span className="text-[11px] font-bold text-primary uppercase tracking-widest">{t('faq.badge') || t('home.faq.badge')}</span>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight leading-tight">
                {t('faq.heading') || t('home.faq.heading')}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t('faq.subheading') || t('home.faq.subheading')}
              </p>
            </div>

            <div ref={listRef} className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-border rounded-md overflow-hidden bg-card transition-colors duration-200 hover:border-border/80">
                  <button
                    type="button"
                    aria-expanded={activeIndex === idx}
                    onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <span className="text-sm md:text-base font-semibold text-foreground pr-4">{faq.question}</span>
                    <span className="shrink-0 size-6 rounded bg-muted/60 flex items-center justify-center transition-transform duration-200"
                      style={{ transform: activeIndex === idx ? 'rotate(45deg)' : 'rotate(0deg)' }}>
                      <Plus size={14} className="text-muted-foreground" />
                    </span>
                  </button>
                  <div className={cn(
                    "grid transition-all duration-200",
                    activeIndex === idx ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}>
                    <div className="overflow-hidden">
                      <p className="px-4 md:px-5 pb-4 md:pb-5 text-sm text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT - Parent Support & Guarantee Card */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="bg-card border border-border rounded-md p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {t('faq.support_badge', 'Parent Support & Trust')}
                  </span>
                  <h3 className="text-base font-heading font-bold text-foreground mt-0.5">
                    {t('faq.support_title', 'Need help choosing the right tutor?')}
                  </h3>
                </div>
                <ShieldCheck className="size-5 text-success shrink-0" />
              </div>

              <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <div className="flex items-center justify-between py-2 border-b border-border/60">
                  <span className="font-medium text-foreground">Free Trial Demo</span>
                  <span>30-min intro before monthly commitment</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-border/60">
                  <span className="font-medium text-foreground">SafePay™ Escrow</span>
                  <span>3-session replacement guarantee</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="font-medium text-foreground">Supported Payments</span>
                  <span className="font-mono">bKash · Nagad · Rocket · Bank</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  to="/tutors"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
                >
                  <span>{t('faq.cta_browse', 'Browse Verified Tutors')}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-border bg-background text-foreground text-xs font-semibold hover:bg-muted transition-colors"
                >
                  <span>{t('faq.cta_contact', 'Contact Support')}</span>
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default FAQ;
