import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';
import voltoVitestConfig from '@plone/volto/vitest.config.mjs';

const folder = path.dirname(fileURLToPath(import.meta.url));

// Alias for absolute imports within this add-on
const alias = { '@plone/volto-form-block': path.resolve(folder, 'src') };

// This package lives in `packages/`, outside the Volto app in `volto/`, so Vite
// finds no workspace above it and serves only this package's files. Allow the
// whole repository: the Volto app (Volto in `volto/core`, `node_modules`) and
// the other packages.
const server = { fs: { allow: [path.resolve(folder, '../..')] } };

export default defineConfig({
  ...voltoVitestConfig,
  server,
  resolve: { alias: { ...voltoVitestConfig.resolve.alias, ...alias } },
  test: {
    ...voltoVitestConfig.test,
    projects: voltoVitestConfig.test.projects.map((project) => ({
      ...project,
      server,
      resolve: {
        ...project.resolve,
        alias: { ...project.resolve?.alias, ...alias },
      },
    })),
  },
});
