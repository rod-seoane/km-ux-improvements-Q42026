import { useState } from 'react';

/**
 * Implements the controlled/uncontrolled hybrid pattern for a single piece of
 * state. Mirrors the shape Radix and React Hook Form use:
 *
 * - When `controlledValue` is `undefined`, the hook owns the state internally
 *   (uncontrolled); the consumer didn't ask to drive it.
 * - When `controlledValue` is anything else (including `[]`, `{}`, `''`,
 *   `false`), the consumer is controlling it; the hook treats their value as
 *   the source of truth and only forwards changes via `onChange`.
 *
 * The setter always invokes `onChange` (so a controlled consumer hears about
 * every change) and only writes to internal state when uncontrolled — there's
 * no point updating internal state that the next render will overwrite from
 * props anyway.
 */
export function useControlledState<T>(
  controlledValue: T | undefined,
  onChange: ((next: T) => void) | undefined,
  defaultValue: T
): [T, (next: T) => void] {
  const [internal, setInternal] = useState<T>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internal;
  const setValue = (next: T) => {
    onChange?.(next);
    if (!isControlled) setInternal(next);
  };
  return [value, setValue];
}
