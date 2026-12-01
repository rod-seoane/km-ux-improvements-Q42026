import '@testing-library/jest-dom';
import { afterEach, vi } from 'vitest';

// Node 25 exposes a built-in localStorage that lacks the standard Web Storage
// API methods (getItem, setItem, clear, etc.). Replace it with a proper in-memory
// mock so tests that read/write localStorage work correctly in jsdom.
const localStorageStore: Record<string, string> = {};
const localStorageMock: Storage = {
  getItem: (key: string) => localStorageStore[key] ?? null,
  setItem: (key: string, value: string) => {
    localStorageStore[key] = String(value);
  },
  removeItem: (key: string) => {
    delete localStorageStore[key];
  },
  clear: () => {
    Object.keys(localStorageStore).forEach((k) => delete localStorageStore[k]);
  },
  key: (index: number) => Object.keys(localStorageStore)[index] ?? null,
  get length() {
    return Object.keys(localStorageStore).length;
  }
};
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

// The mock store is module state, so without this every test inherits whatever
// the previous one in the file wrote. A component that remembers a preference
// then appears to open with a filter or a selection nobody in that test made.
afterEach(() => {
  localStorage.clear();
});

// Mock window.matchMedia for components that use it
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
});

// Mock ResizeObserver — must use a regular function (not arrow) so Reflect.construct
// works correctly in vitest 4 when Radix UI calls `new ResizeObserver(callback)`.
global.ResizeObserver = vi.fn().mockImplementation(function () {
  return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
  };
});

// Mock IntersectionObserver — same constructor constraint as ResizeObserver.
global.IntersectionObserver = vi.fn().mockImplementation(function () {
  return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
  };
});

// jsdom doesn't implement `Element.scrollTo`. Components that schedule
// programmatic scrolling (e.g. `interactiveTabs` centering the active tab via a
// setTimeout) throw a `scrollTo is not a function` unhandled error after the
// test has resolved, which CI treats as a failure. Stub the method so it's a
// no-op in tests.
Element.prototype.scrollTo = vi.fn();

// jsdom doesn't implement PointerEvent.hasPointerCapture / releasePointerCapture /
// setPointerCapture. Radix UI primitives (Select, DropdownMenu, etc.) rely on
// these for keyboard/pointer event routing. Stub them so tests that open a Radix
// Select don't crash with "target.hasPointerCapture is not a function".
if (typeof Element.prototype.hasPointerCapture === 'undefined') {
  Element.prototype.hasPointerCapture = vi.fn(() => false);
}
if (typeof Element.prototype.setPointerCapture === 'undefined') {
  Element.prototype.setPointerCapture = vi.fn();
}
if (typeof Element.prototype.releasePointerCapture === 'undefined') {
  Element.prototype.releasePointerCapture = vi.fn();
}

// jsdom doesn't implement Element.scrollIntoView. Radix UI Select uses it to
// scroll the highlighted item into view when the dropdown opens.
if (typeof Element.prototype.scrollIntoView === 'undefined') {
  Element.prototype.scrollIntoView = vi.fn();
}

// jsdom doesn't implement HTMLMediaElement.play: it logs "Not implemented" and
// returns undefined where a browser returns a promise, so a component that
// attaches a handler to the refusal crashes in tests and nowhere else.
HTMLMediaElement.prototype.play = () => Promise.resolve();

// Mock console.error and console.warn for cleaner test output
vi.spyOn(console, 'error').mockImplementation(() => {});
vi.spyOn(console, 'warn').mockImplementation(() => {});

// Mock fetch globally
global.fetch = vi.fn();

// Mock URL.createObjectURL
global.URL.createObjectURL = vi.fn();
