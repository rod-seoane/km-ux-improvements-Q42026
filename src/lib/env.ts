export type Environment = 'production' | 'qa' | 'development' | 'personal';

const KNOWN_MODES = new Set(['production', 'qa', 'development']);

export function getEnvironment(): Environment {
  const mode = import.meta.env.MODE;
  return (KNOWN_MODES.has(mode) ? mode : 'personal') as Environment;
}

export function getEnvironmentModeName(): string {
  return import.meta.env.MODE;
}

export function getEnvironmentLabel(env: Environment): string | null {
  switch (env) {
    case 'production':
      return null;
    case 'qa':
      return 'QA';
    case 'development':
      return 'DEV';
    case 'personal':
      return 'Personal';
  }
}

type NonProdEnv = Exclude<Environment, 'production'>;

const ENV_COLORS: Record<NonProdEnv, { hex: string; stripe: string; pill: string }> = {
  qa: { hex: '#ec4899', stripe: 'bg-pink-500', pill: 'bg-pink-100 text-pink-800' },
  development: { hex: '#14b8a6', stripe: 'bg-teal-500', pill: 'bg-teal-100 text-teal-800' },
  personal: { hex: '#6366f1', stripe: 'bg-indigo-500', pill: 'bg-indigo-100 text-indigo-800' }
};

export function getEnvironmentStripeColor(env: Environment): string | null {
  return env === 'production' ? null : ENV_COLORS[env].hex;
}

export function getEnvironmentStripeClass(env: NonProdEnv): string {
  return ENV_COLORS[env].stripe;
}

export function getEnvironmentPillClass(env: NonProdEnv): string {
  return ENV_COLORS[env].pill;
}
