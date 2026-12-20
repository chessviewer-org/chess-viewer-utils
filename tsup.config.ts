import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'rules/index': 'src/rules/index.ts',
    'fairy/index': 'src/fairy/index.ts',
    'popeye/index': 'src/popeye/index.ts',
    'pgn/index': 'src/pgn/index.ts',
    'latex/index': 'src/latex/index.ts',
  },
  format: ['esm', 'cjs'],
  target: 'es2022',
  platform: 'neutral',
  outDir: 'dist',
  splitting: true,
  treeshake: true,
  sourcemap: true,
  clean: true,
  dts: false,
});
