import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import useAnimateOnScroll from '../../hooks/useAnimateOnScroll';
import { trackEvent } from '../../services/analytics';
import PoruaLogo from '../AiAssistant/PoruaLogo';
import Illustration from './illustrations/Illustration';

const PoruaTeaser = () => {
  const { t } = useTranslation();
  const ref = useAnimateOnScroll();

  return (
    <section className="relative overflow-hidden py-12 md:py-16 bg-background border-b border-border/40">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* LEFT - Text details and CTA */}
          <div ref={ref} className="lg:col-span-7 space-y-5 text-left opacity-0 animate-fade-in-up">
            <span className="text-[11px] font-bold text-primary uppercase tracking-widest">
              {t('poruaTeaser.badge')}
            </span>

            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight leading-tight">
              {t('poruaTeaser.heading').endsWith(':') ? t('poruaTeaser.heading') : `${t('poruaTeaser.heading')}:`}{' '}
              <span className="text-primary">{t('poruaTeaser.heading_highlight')}</span>
            </h2>
            
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-2xl">
              {t('poruaTeaser.desc')}
            </p>

            <div className="pt-1">
              <Button asChild className="h-10 px-5 font-semibold rounded">
                <Link
                  to="/login?next=/ai-assistant"
                  onClick={() => trackEvent('home_ai_teaser_click', 'porua')}
                >
                  <PoruaLogo iconOnly size={16} className="text-primary-foreground shrink-0 mr-2" />
                  <span>{t('poruaTeaser.try_free')}</span>
                  <ArrowRight className="size-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>

          {/* RIGHT - AI Robot Illustration */}
          <div className="lg:col-span-5 flex justify-center items-center">
            <div className="relative w-full max-w-[460px] aspect-[5/4]">
              <Illustration name="robot" className="w-full h-auto" />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default PoruaTeaser;
