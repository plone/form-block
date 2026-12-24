import { defineConfig } from 'tsup';

export default defineConfig({
  // One entry for visitors, and the others for editors: see `src/index.ts`.
  entry: {
    index: 'src/index.ts',
    editor: 'src/editor/index.ts',
    settings: 'src/settings/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
});
