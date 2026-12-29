/// <reference types="node" />
/**
 * One source for web and React Native, themed by the host:
 *
 * - every colour is a semantic theme class (`text-foreground`, `bg-card`,
 *   `border-border`, …), never a palette class or a `theme-*` extension that
 *   the host's theme cannot reach or its Tailwind never generates;
 * - UI comes only from `@sudobility/ui`, never a platform package or the
 *   design system directly (the host configures the one copy).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');
const SRC = join(ROOT, 'src');
const sources = readdirSync(SRC)
  .filter(name => /\.tsx?$/.test(name))
  .map(name => ({ name, text: readFileSync(join(SRC, name), 'utf8') }));

const PALETTE =
  /\b(?:bg|text|border|ring|divide|from|to|via)-(?:(?:blue|red|green|amber|yellow|gray|neutral|slate|zinc|stone|indigo|purple|pink|orange|emerald|sky|teal|cyan|violet|rose|lime|fuchsia)-\d{2,3}|white|black(?!\/))\b/g;

describe('the theme is the only source of colour', () => {
  it('reads the sources', () => {
    expect(sources.length).toBeGreaterThanOrEqual(5);
  });

  it.each(sources)('$name names no palette colour', ({ text }) => {
    expect(text.match(PALETTE) ?? []).toEqual([]);
  });

  it.each(sources)('$name uses no theme-* class', ({ text }) => {
    expect(text.match(/\b(?:bg|text|border)-theme-[a-z-]+/g) ?? []).toEqual([]);
  });

  it.each(sources)('$name imports no platform or design package', ({ text }) => {
    const imports = [...text.matchAll(/from '([^']+)'/g)].map(m => m[1]);
    for (const name of imports) {
      expect(name).not.toMatch(
        /^(react-dom|react-native|@sudobility\/(components|components-rn|design))(\/|$)/
      );
    }
  });

  it('leaves @sudobility/ui to the host', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.peerDependencies['@sudobility/ui']).toBeDefined();
    expect(pkg.dependencies?.['@sudobility/ui']).toBeUndefined();
    expect(pkg.exports['.']['react-native']).toBe('./src/index.ts');
    expect(pkg.files).toContain('src');
  });
});
