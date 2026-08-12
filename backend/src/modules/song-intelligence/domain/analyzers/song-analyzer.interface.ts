export interface SongAnalyzer<TInput, TResult> {
  analyze(input: TInput): Promise<TResult>;
}
