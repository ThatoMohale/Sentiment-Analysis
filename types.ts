
export interface AnalysisResult {
  id: number;
  originalText: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
  keywords: string[];
  explanation: string;
  highlightedText: string;
}

export interface AppState {
  isLoading: boolean;
  results: AnalysisResult[];
  error: string | null;
}

export type InputType = 'single' | 'batch' | 'file';
