import Link from 'next/link';
import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function QuickMartLogo({
  href = '/',
  subtitle,
  compact = false,
  className,
}: {
  href?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 group', className)}>
      <span className="neu-btn-primary h-10 w-10 rounded-[14px] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
        <Zap className="h-5 w-5 fill-current" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-[var(--qm-text)]">
            Quick<span className="text-[var(--qm-primary)]">Mart</span>
          </span>
          {subtitle && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--qm-text-muted)] mt-0.5">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
