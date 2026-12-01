import { act, renderHook } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';

import { useTableStatePersistence } from './useTableStatePersistence';

describe('useTableStatePersistence', () => {
  beforeEach(() => localStorage.clear());

  it('returns the initial value when localStorage is empty', () => {
    const { result } = renderHook(() => useTableStatePersistence('k', { foo: false }));
    expect(result.current[0]).toEqual({ foo: false });
  });

  it('persists updates to localStorage', () => {
    const { result } = renderHook(() => useTableStatePersistence('k', { foo: false }));
    act(() => result.current[1]({ foo: true }));
    expect(JSON.parse(localStorage.getItem('k')!)).toEqual({ foo: true });
  });

  it('hydrates from localStorage if present', () => {
    localStorage.setItem('k', JSON.stringify({ foo: true }));
    const { result } = renderHook(() => useTableStatePersistence('k', { foo: false }));
    expect(result.current[0]).toEqual({ foo: true });
  });
});
