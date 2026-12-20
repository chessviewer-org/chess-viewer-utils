export const POPEYE_VERSION = '4.103';

export interface AnalysisSettings {
  seconds: number;
  memoryMb: number;
  solutions: number;
  variations: boolean;
  threats: boolean;
}

export const DEFAULT_ANALYSIS_SETTINGS: AnalysisSettings = {
  seconds: 30,
  memoryMb: 32,
  solutions: 3,
  variations: true,
  threats: true
};

