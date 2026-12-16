import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import api from '../../services/api';

const initials = (name = '') => name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

const Stars = ({ rating = 5, size = 13 }) => (
  <div className="flex gap-1" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: Math.min(rating, 5) }).map((_, i) => (
      <Star key={i} size={size} className="fill-warning text-warning" />
    ))}
  </div>
);

const Author = ({ item, anonymousLabel = 'Anonymous' }) => (
  <div className="flex items-center gap-3">
    <Avatar className="size-10 rounded-full border border-border bg-muted">
      <AvatarFallback className="font-bold text-xs">{initials(item.name)}</AvatarFallback>
    </Avatar>
    <div className="min-w-0">
      <p className="text-sm font-bold text-foreground leading-tight">{item.name || anonymousLabel}</p>
      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
        {item.role || 'Parent'}{item.school ? ` · ${item.school}` : ''}
      </p>
    </div>
  </div>
);

/**
 * Featured testimonials — REAL, approved reviews only (the mock fallback was
 * removed: the project mandate forbids fabricated testimonials). Asymmetric
 * editorial layout — one large pull-quote plus stacked supporting quotes —
 * not a uniform card grid. Renders nothing when there are no approved
 * testimonials yet; the /testimonials page handles the full list.
 */
const Testimonials = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['testimonials', 'featured'],
    queryFn: async () => {
      const res = await api.get('/api/testimonials/featured?limit=3');
      const raw = res.data?.data || res.data?.testimonials || res.data || [];
      return Array.isArray(raw) ? raw.slice(0, 3) : [];
    },
    staleTime: 120_000,
  });

  if (isLoading || !data || data.length === 0) {
    return null;
  }

  const items = data;

  const [featured, ...rest] = items;

  return (
    <section className="py-12 md:py-16 bg-background border-t border-border/40">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold text-primary uppercase tracking-widest">{t('testimonials.badge')}</span>
            <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-foreground mt-2">
              {t('testimonials.heading')}
            </h2>
          </div>
          <Link
            to="/testimonials"
            className="inline-flex items-center gap-1.5 self-start sm:self-end text-sm font-semibold text-primary hover:underline"
          >
            {t('testimonials.view_all')}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Featured pull-quote */}
          <figure className="lg:pr-10">
            <Stars rating={featured.rating} size={15} />
            <blockquote className="mt-5">
              <p className="text-xl md:text-2xl font-heading font-medium text-foreground leading-relaxed text-balance">
                &ldquo;{featured.quote}&rdquo;
              </p>
            </blockquote>
            <figcaption className="mt-6">
              <Author item={featured} anonymousLabel={t('testimonials.anonymous')} />
            </figcaption>
          </figure>

          {/* Supporting quotes — stacked ledger rows */}
          {rest.length > 0 && (
            <div className="divide-y divide-border/60 border-y border-border/60">
              {rest.map((item) => (
                <figure key={item._id} className="py-6 first:pt-0 last:pb-0">
                  <Stars rating={item.rating} />
                  <blockquote className="mt-3">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </blockquote>
                  <figcaption className="mt-4">
                    <Author item={item} anonymousLabel={t('testimonials.anonymous')} />
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
