import { DE } from './de.ts';
import { FR } from './fr.ts';
import type { PopeyeForeignLanguage, PopeyeLanguageTables } from './tables.ts';

export type { PopeyeForeignLanguage, PopeyeLanguageTables } from './tables.ts';

export const POPEYE_FOREIGN_TABLES: Record<
  PopeyeForeignLanguage,
  PopeyeLanguageTables
> = { fr: FR, de: DE };
