import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { trackEvent } from '../../services/analytics';
import Illustration from './illustrations/Illustration';

const CallToAction = () => {
    const { t } = useTranslation();
    return (
        <section className="py-12 md:py-16 bg-card border-t border-border/40 relative overflow-hidden">
            {/* Graduation illustration — desktop-only subtle accent, never overlapping CTA on mobile */}
            <div aria-hidden="true" className="hidden lg:block absolute bottom-0 right-8 w-44 h-44 opacity-25 pointer-events-none z-0">
                <Illustration name="graduation" className="w-full h-auto" />
            </div>

            <div className="w-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12 relative z-10 opacity-0 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <div className="text-center relative z-10 space-y-6">
                    <div className="space-y-3">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-foreground tracking-tight leading-tight">
                            {t('callToAction.heading')}
                        </h2>
                        <p className="text-sm md:text-base text-muted-foreground max-w-xl mx-auto font-body leading-relaxed">
                            {t('callToAction.desc')}
                        </p>
                    </div>

                    {/* Features line */}
                    <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                        {[
                            { icon: CheckCircle, text: t('callToAction.feature1') },
                            { icon: CheckCircle, text: t('callToAction.feature2') },
                            { icon: CheckCircle, text: t('callToAction.feature3') }
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground font-medium">
                                <item.icon className="size-4 text-primary shrink-0" />
                                <span>{item.text}</span>
                            </div>
                        ))}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-2">
                        <Button asChild className="w-full sm:w-auto px-6 font-semibold text-sm h-11 rounded bg-primary hover:bg-primary/90 transition-colors">
                            <Link to="/register" onClick={() => trackEvent('home_cta_click', 'create_account')}>
                                {t('callToAction.btn')}
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full sm:w-auto px-6 font-semibold text-sm h-11 rounded border-border hover:bg-muted transition-colors">
                            <Link to="/tutors" onClick={() => trackEvent('home_cta_click', 'browse_tutors')}>
                                {t('callToAction.browse_btn')}
                            </Link>
                        </Button>
                    </div>

                    <p className="text-xs text-muted-foreground pt-2">
                        {t('callToAction.disclaimer')}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default CallToAction;
