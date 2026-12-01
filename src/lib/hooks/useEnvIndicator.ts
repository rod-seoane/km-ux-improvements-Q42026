import { useCallback } from 'react';
import { useLocalStorage } from '@@/hooks/use-local-storage';
import { type Environment, getEnvironment, getEnvironmentLabel, getEnvironmentModeName } from '@@/lib/env';

export const ENV_INDICATOR_STORAGE_KEY = 'env-indicator-stripe-hidden';

export interface EnvIndicatorState {
  /** Resolved env. `null` in production — callers should render nothing. */
  env: Exclude<Environment, 'production'> | null;
  /** Short label for the pill, e.g. "DEV". Null in production. */
  label: string | null;
  /** Raw vite mode name (useful for the Personal tooltip). */
  modeName: string;
  /** Whether the user has hidden the stripe. Pill stays visible regardless. */
  hidden: boolean;
  /** Flip `hidden` and persist. */
  toggle: () => void;
}

/**
 * Single source of truth for the env indicator UI. Returns the resolved env,
 * label/mode metadata, and a persisted "hide stripe" toggle backed by the
 * shared `useLocalStorage` hook.
 *
 * Intended to be called once at the TopBar level; pass the resulting state
 * down to `EnvStripe` and `EnvPill` as props so the two components can never
 * disagree about visibility.
 */
export function useEnvIndicator(): EnvIndicatorState {
  const env = getEnvironment();
  const [stored, setStored] = useLocalStorage<boolean>(ENV_INDICATOR_STORAGE_KEY, false);
  const hidden = stored === true;

  const toggle = useCallback(() => {
    setStored(!hidden);
  }, [hidden, setStored]);

  if (env === 'production') {
    return { env: null, label: null, modeName: getEnvironmentModeName(), hidden, toggle };
  }

  return {
    env,
    label: getEnvironmentLabel(env),
    modeName: getEnvironmentModeName(),
    hidden,
    toggle
  };
}
