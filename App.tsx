
import React, { useState, useCallback } from 'react';
import { AnalysisResult, AppState, InputType } from './types';
import { analyzeTexts } from './services/geminiService';
import Header from './components/Header';
import InputArea from './components/InputArea';
import ResultsDisplay from './components/ResultsDisplay';
import { parseFile } from './utils/fileParser';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    isLoading: false,
    results: [],
    error: null,
  });

  const handleAnalysis = useCallback(async (text: string, type: InputType, file?: File) => {
    setAppState({ isLoading: true, results: [], error: null });

    try {
      let textsToAnalyze: string[] = [];
      if (type === 'single' || type === 'batch') {
        textsToAnalyze = text.split('\n').filter(line => line.trim() !== '');
      } else if (type === 'file' && file) {
        textsToAnalyze = await parseFile(file);
      }
      
      if (textsToAnalyze.length === 0) {
        setAppState({ isLoading: false, results: [], error: "No text to analyze. Please provide some input." });
        return;
      }

      if (textsToAnalyze.length > 50) {
        // Simple guard for demo purposes to avoid excessive API calls.
        if(!window.confirm(`You are about to analyze ${textsToAnalyze.length} texts. This may take some time and consume API quota. Continue?`)) {
          setAppState({ isLoading: false, results: [], error: null });
          return;
        }
      }

      const analysisResults = await analyzeTexts(textsToAnalyze, (progress) => {
        // You could use this callback to update a progress bar in the UI
        console.log(`Analysis progress: ${progress}%`);
      });

      setAppState({ isLoading: false, results: analysisResults, error: null });
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during analysis.';
      setAppState({ isLoading: false, results: [], error: errorMessage });
    }
  }, []);

  return (
    <div className="min-h-screen text-slate-200" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <InputArea onAnalyze={handleAnalysis} isLoading={appState.isLoading} />
          <ResultsDisplay state={appState} />
        </div>
      </main>
    </div>
  );
};

export default App;