import { spawnSync } from 'node:child_process';
import { globSync } from 'node:fs';

const GATES = { lines: 97, branches: 89, functions: 97 };

const files = globSync('tests/**/*.test.ts').sort();
if (files.length === 0) {
  console.error('No test files found under tests/.');
  process.exit(1);
}

const coverage = process.argv.includes('--coverage')
  ? [
      '--experimental-test-coverage',
      '--test-coverage-include=src/**',
      ...Object.entries(GATES).map(([kind, min]) => `--test-coverage-${kind}=${min}`),
    ]
  : [];

const { status, signal } = spawnSync(
  process.execPath,
  ['--test', '--test-reporter=spec', ...coverage, ...files],
  {
    stdio: 'inherit',
    env: { ...process.env, TZ: 'UTC', LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' },
  },
);

process.exit(signal ? 1 : (status ?? 1));
