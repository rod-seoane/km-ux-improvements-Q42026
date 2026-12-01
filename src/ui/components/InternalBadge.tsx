import { Badge } from '@@/ui/primitives/badge';
import { cn } from '@@/lib/utils';

interface InternalBadgeProps {
  className?: string;
}

/**
 * Marks a module, nav item or page as internal-only — visible to Pronetx staff, never to
 * customers (PRDENG-3825; Figma 6603:96443, 60x16 hug). Used beside page titles via
 * `PageLayout.Header`'s `chip` slot and under labels in the side nav (`internal: true`).
 *
 * The text is authored as "Internal" and uppercased in CSS so screen readers say the word
 * rather than spelling it out.
 */
export function InternalBadge({ className }: InternalBadgeProps) {
  return (
    <Badge
      data-slot='internal-badge'
      variant='outline'
      className={cn(
        'h-4 rounded-xs border-[0.5px] border-(color:--internal-badge-border) bg-(--internal-badge-bg) px-1 text-caption-read font-medium uppercase tracking-wide text-(color:--internal-badge-text)',
        className
      )}
    >
      Internal
    </Badge>
  );
}
