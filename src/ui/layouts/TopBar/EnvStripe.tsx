import { cn } from '@@/lib/utils';
import { type Environment, getEnvironmentStripeClass } from '@@/lib/env';

export const ENV_STRIPE_TEST_ID = 'env-stripe';

interface EnvStripeProps {
  env: Exclude<Environment, 'production'> | null;
  hidden: boolean;
}

export function EnvStripe({ env, hidden }: EnvStripeProps) {
  if (!env || hidden) return null;
  return (
    <div
      data-testid={ENV_STRIPE_TEST_ID}
      aria-hidden='true'
      className={cn('absolute inset-x-0 top-0 h-1 pointer-events-none', getEnvironmentStripeClass(env))}
    />
  );
}
