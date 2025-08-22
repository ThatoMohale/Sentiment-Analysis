
import React, { useState } from 'react';
import { AppState, AnalysisResult } from '../types';
import Dashboard from './Dashboard';
import ResultsTable from './ResultsTable';
import { exportToCSV, exportToJSON } from '../utils/exportUtils';
import { DownloadIcon, ThumbsUpIcon } from './icons';

const ResultsDisplay: React.FC<{ state: AppState }> = ({ state }) => {
  const { isLoading, results, error } = state;
  const [selectedResult, setSelectedResult] = useState<AnalysisResult | null>(null);

  if (isLoading) {
    return (
      <div className="text-center p-8 bg-slate-900/50 rounded-lg border border-slate-700 backdrop-blur-xl">
        <div className="flex justify-center items-center mb-4">
          <svg className="animate-spin h-8 w-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="text-lg animate-pulse">Analyzing sentiment... this may take a moment.</p>
        <p className="text-sm text-slate-500 mt-1">Powered by Gemini API</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-fuchsia-900/50 border border-fuchsia-700 text-fuchsia-200 px-4 py-3 rounded-lg" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{error}</span>
      </div>
    );
  }

  if (results.length === 0) {
    return (
       <div className="text-center p-8 bg-slate-900/50 rounded-lg border border-slate-700 backdrop-blur-xl">
          <ThumbsUpIcon className="mx-auto h-12 w-12 text-slate-600" />
          <h3 className="mt-2 text-lg font-medium text-white">Ready to Analyze</h3>
          <p className="mt-1 text-sm text-slate-400">Enter some text or upload a file to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Dashboard results={results} />
      <div className="bg-slate-900/50 rounded-lg p-0 border border-slate-700/80 shadow-2xl overflow-hidden backdrop-blur-xl">
        <div className="px-6 py-4 flex justify-between items-center border-b border-slate-800">
            <h3 className="text-xl font-semibold">Analysis Results</h3>
            <div className="flex items-center space-x-2">
                <button onClick={() => exportToCSV(results)} className="flex items-center space-x-2 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"><DownloadIcon className="w-4 h-4" /><span>CSV</span></button>
                <button onClick={() => exportToJSON(results)} className="flex items-center space-x-2 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"><DownloadIcon className="w-4 h-4" /><span>JSON</span></button>
            </div>
        </div>
        <ResultsTable results={results} onRowClick={setSelectedResult} selectedResultId={selectedResult?.id}/>
      </div>
    </div>
  );
};

export default ResultsDisplay;