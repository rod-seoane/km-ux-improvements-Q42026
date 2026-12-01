/// <reference types="vitest/config" />
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { readdirSync, readFileSync } from 'fs';

export default defineConfig({
  plugins: [react(), phosphorIconsStub()],
  test: {
    globals: true,
    environment: 'jsdom',
    // worker_threads start cheaper than child processes, and this suite spends most of
    // its time on per-file startup. Worth 6.4% on CI (794.7s over 2 runs against 849.2s
    // over 5, no overlap in range) and ~34% on a macOS dev machine, where fork is far
    // more expensive than it is on Linux.
    pool: 'threads',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      reportOnFailure: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{test,spec}.{ts,tsx}', 'src/**/*.stories.{ts,tsx}', 'src/test/**']
    },
    css: false,
    include: ['**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache', '**/{vite,vitest,jest,eslint,prettier}.config.*']
  },
  resolve: {
    alias: {
      '@@': path.resolve(__dirname, './src'),
      src: path.resolve(__dirname, './src')
    }
  }
});

/**
 * Replaces @phosphor-icons/react with a lightweight stub in the test environment.
 *
 * The real package is 57MB with no tree-shaking and costs ~1.15s to import per
 * test file. This plugin intercepts the import and generates a module that exports
 * null-rendering SVG stubs for every icon in the installed package — automatically,
 * with no manual list to maintain.
 *
 * It enumerates exports by reading the package's .d.ts files (pure FS reads,
 * no JS execution), so it picks up any new icon added to the package without
 * any code change needed here.
 */
function phosphorIconsStub(): Plugin {
  const virtualId = '\0@phosphor-icons-stub';

  return {
    name: 'phosphor-icons-stub',
    enforce: 'pre',

    resolveId(id) {
      if (id === '@phosphor-icons/react') return virtualId;
      return null;
    },

    load(id) {
      if (id !== virtualId) return null;

      // Read every per-icon .d.ts in dist/csr/ to enumerate all named exports.
      const csrDir = path.resolve(__dirname, 'node_modules/@phosphor-icons/react/dist/csr');
      const exportNames = new Set<string>();
      // Matches both:  export declare const Name :   and   export { I as Name, I as OtherName }
      const declareRe = /export\s+declare\s+const\s+(\w+)\s*:/g;
      const aliasBlockRe = /export\s*\{([^}]*)\}/g;
      const aliasNameRe = /\w+\s+as\s+(\w+)/g;

      for (const file of readdirSync(csrDir)) {
        if (!file.endsWith('.d.ts')) continue;
        const content = readFileSync(path.join(csrDir, file), 'utf8');
        for (const m of content.matchAll(declareRe)) exportNames.add(m[1]);
        for (const block of content.matchAll(aliasBlockRe)) {
          for (const m of block[1].matchAll(aliasNameRe)) exportNames.add(m[1]);
        }
      }

      // Add top-level lib exports that aren't in the per-icon files
      exportNames.add('IconContext');
      exportNames.add('IconBase');

      // Plain JS — virtual modules have no extension so Vite won't run the TS transformer.
      return [
        "import React from 'react';",
        'const M = ({ size: _s, weight: _w, mirrored: _m, ...r }) => React.createElement("svg", r);',
        'export default M;',
        ...[...exportNames].map((n) => `export const ${n} = M;`)
      ].join('\n');
    }
  };
}
