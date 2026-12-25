import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { describe, test } from 'node:test';
import { compileFunction } from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), 'utf8');
const entry = (name: string) => import(new URL(`src/${name}index.ts`, ROOT).href);

const entries: Record<string, Record<string, unknown>> = {
  problemist: await entry(''),
  'problemist/rules': await entry('rules/'),
  'problemist/fairy': await entry('fairy/'),
  'problemist/popeye': await entry('popeye/'),
  'problemist/pgn': await entry('pgn/'),
  'problemist/latex': await entry('latex/'),
};

const PAGES: Record<string, string[]> = {
  problemist: ['fen', 'boards', 'diagrams', 'images'],
  'problemist/rules': ['rules'],
  'problemist/fairy': ['fairy'],
  'problemist/popeye': ['popeye'],
  'problemist/pgn': ['pgn'],
  'problemist/latex': ['latex'],
};

const LITERAL = /^(?:['"[{\d-]|true$|false$|null$|undefined$)/;

function runnable(block: string): string {
  return block
    .replace(/^import \{([^}]*)\} from '([^']+)';$/gm, 'const {$1} = entries["$2"];')
    .replace(/^(?![\s}/])((?:(?!.*\/\/ → )[^\n]*[^;\n]\n)*[^\n]*;)[ \t]*\n?\/\/ → (.*(?:\n\/\/ {3}.*)*)/gm, (_, code: string, shown: string) => {
      const text = shown.replace(/\n\/\/ {3}/g, '\n');
      const expected = LITERAL.test(text) ? `(${text})` : `text(${JSON.stringify(text)})`;
      const name = /^const (\w+) =/.exec(code)?.[1];
      return name
        ? `${code}\ncheck(${name}, ${expected});`
        : `check(${code.trimEnd().slice(0, -1)}, ${expected});`;
    });
}

class Excerpt {
  readonly parts: string[];
  constructor(text: string) {
    this.parts = text.split('…');
  }
}

async function runExamples(markdown: string): Promise<number> {
  let checks = 0;
  const check = (actual: unknown, expected: unknown) => {
    checks++;
    if (!(expected instanceof Excerpt)) return assert.deepEqual(actual, expected);
    if (expected.parts.length === 1) return assert.equal(actual, expected.parts[0]);
    for (const part of expected.parts) assert.ok(String(actual).includes(part), `${part} is missing from ${actual}`);
  };
  for (const [, block = ''] of markdown.matchAll(/^```ts\n([\s\S]*?)^```$/gm)) {
    const code = stripTypeScriptTypes(runnable(block));
    assert.ok(!code.includes('→'), `An expected value was not checked in:\n${block}`);
    const run = compileFunction(`return (async () => {\n${code}\n})();`, ['entries', 'check', 'text']);
    await run(entries, check, (text: string) => new Excerpt(text));
  }
  return checks;
}

describe('documentation', () => {
  for (const [name, pages] of Object.entries(PAGES))
    test(`${name} documents every export`, () => {
      const text = pages.map((page) => read(`docs/reference/${page}.md`)).join('\n');
      const missing = Object.keys(entries[name]!).filter((key) => !new RegExp(`\`${key}\\b`).test(text));
      assert.deepEqual(missing, []);
    });

  for (const path of ['README.md', ...globSync('docs/**/*.md', { cwd: ROOT }).sort()])
    test(`the examples in ${path} give the results they show`, async () => {
      const markdown = read(path);
      assert.equal(await runExamples(markdown), markdown.match(/\/\/ → /g)?.length ?? 0);
    });

  test('a wrong result, a wrong excerpt and an unknown name are reported', async () => {
    const example = (body: string) => `\`\`\`ts\nimport { isLightSquare, getPieceSVG } from 'problemist';\n${body}\n\`\`\`\n`;
    assert.equal(await runExamples(example('isLightSquare(0, 0); // → true')), 1);
    await assert.rejects(runExamples(example('isLightSquare(0, 0); // → false')), assert.AssertionError);
    await assert.rejects(runExamples(example("getPieceSVG('K');\n// → <svg…<circle…")), assert.AssertionError);
    await assert.rejects(runExamples(example('missingName();')), ReferenceError);
  });
});
