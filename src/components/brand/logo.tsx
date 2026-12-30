import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive text-cream shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3c4.5 0 7 3.5 7 7.5 0 2-1.2 3.5-2 4.5H7c-.8-1-2-2.5-2-4.5C5 6.5 7.5 3 12 3Z" />
          <path d="M6 15h12v1a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-1Z" />
          <path d="M12 7v4" />
          <path d="M12 9c1.5-1.5 3-1 3 0" />
        </svg>
      </span>
      {showText && (
        <span className="font-[family-name:var(--font-plus-jakarta)] text-lg font-bold tracking-tight text-ink">
          Pantry<span className="text-terracotta">AI</span>
        </span>
      )}
    </span>
  );
}
