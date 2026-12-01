import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFilterPanel } from './useFilterPanel';

describe('useFilterPanel', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to open when no storageKey and no stored value', () => {
    const { result } = renderHook(() => useFilterPanel());
    expect(result.current.isOpen).toBe(true);
  });

  it('respects defaultOpen=false', () => {
    const { result } = renderHook(() => useFilterPanel(undefined, false));
    expect(result.current.isOpen).toBe(false);
  });

  it('toggle flips the state', () => {
    const { result } = renderHook(() => useFilterPanel());
    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(true);
  });

  it('persists to localStorage when a storageKey is given', () => {
    const { result } = renderHook(() => useFilterPanel('panel-key'));
    act(() => result.current.toggle());
    expect(localStorage.getItem('panel-key')).toBe('false');
  });

  it('reads the initial state from localStorage', () => {
    localStorage.setItem('panel-key', 'false');
    const { result } = renderHook(() => useFilterPanel('panel-key', true));
    expect(result.current.isOpen).toBe(false);
  });

  it('setOpen sets and persists an explicit value', () => {
    const { result } = renderHook(() => useFilterPanel('panel-key'));
    act(() => result.current.setOpen(false));
    expect(result.current.isOpen).toBe(false);
    expect(localStorage.getItem('panel-key')).toBe('false');
  });
});
