import { SongAnalyzer } from './song-analyzer.interface';

export interface SyllableInfo {
  text: string;
  syllableIndex: number;
  stress: 'PRIMARY' | 'SECONDARY' | 'UNSTRESSED';
}

export interface SyllableAnalysisResult {
  lineId: string;
  syllables: SyllableInfo[];
}

export interface SyllableAnalyzer extends SongAnalyzer<string, SyllableAnalysisResult[]> {}
