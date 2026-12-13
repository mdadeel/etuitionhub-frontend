import { cn } from '@/lib/utils';

const variants = {
  default: 'text-center',
  horizontal: 'flex items-center gap-4',
};

const Stat = ({ 
  value, 
  label, 
  suffix = '',
  prefix = '',
  icon: Icon,
  variant = 'default',
  className,
  ...props 
}) => {
  return (
    <div className={cn(variants[variant], className)} {...props}>
      {Icon && variant === 'horizontal' && (
        <div className="size-12 bg-muted rounded-xl flex items-center justify-center border border-border">
          <Icon className="size-6 text-primary" />
        </div>
      )}
      
      <div className={cn(variant === 'horizontal' && 'flex-1')}>
        <div className="text-2xl md:text-3xl font-heading text-foreground leading-none mb-1">
          {prefix}
          {typeof value === 'number' ? value.toLocaleString() : value}
          {suffix}
        </div>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
};

export default Stat;
