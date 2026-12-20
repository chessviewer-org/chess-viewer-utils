import { compositionCaption, parsePopeye, translatePopeye } from '../src/popeye/index.ts';
import { generatePositionLatex } from '../src/latex/index.ts';

const source = `BeginProblem
Author Ann Composer
Pieces White Kc1 Ge4 Black Ka8
Stipulation h#2
Condition Circe
EndProblem`;

console.log('Commands:', parsePopeye(source).commands.map((command) => command.keyword).join(', '));
console.log('Caption:', compositionCaption(source).join(' | '));
console.log('\nFrench input:\n' + translatePopeye(source, 'fr'));
console.log('\nLaTeX (diagram package):\n' + generatePositionLatex({ positions: [{ fen: source }], latexPackage: 'diagram' }));
