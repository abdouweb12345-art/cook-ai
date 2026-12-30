import type { LucideIcon } from 'lucide-react';
import { Clock } from 'lucide-react';

interface PhasePlaceholderProps {
  title: string;
  description: string;
  phaseBadge: string;
  icon: LucideIcon;
  toneClass: string;
  children?: React.ReactNode;
}

export function PhasePlaceholder({
  title,
  description,
  phaseBadge,
  icon: Icon,
  toneClass,
  children,
}: PhasePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${toneClass}`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
            <Clock className="h-3 w-3 text-terracotta" aria-hidden="true" />
            {phaseBadge}
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            {title}
          </h1>
        </div>
      </div>

      <div className="card-editorial space-y-5 p-6 sm:p-8">
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          {description}
        </p>
        {children}
      </div>
    </div>
  );
}
