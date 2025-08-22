
import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { ChevronDownIcon, ChevronUpIcon } from './icons';

interface ResultsTableProps {
  results: AnalysisResult[];
  onRowClick: (result: AnalysisResult) => void;
  selectedResultId: number | undefined;
}

const sentimentColorClasses = {
  positive: 'bg-teal-500/10 text-teal-300',
  neutral: 'bg-slate-500/10 text-slate-300',
  negative: 'bg-fuchsia-500/10 text-fuchsia-300',
};

const HighlightedText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/<(\/)?(pos|neg)>/g);
  let isPos = false;
  let isNeg = false;

  return (
    <p className="text-slate-300 text-sm leading-relaxed">
      {parts.map((part, i) => {
        if (part === 'pos') { isPos = true; return null; }
        if (part === '/pos') { isPos = false; return null; }
        if (part === 'neg') { isNeg = true; return null; }
        if (part === '/neg') { isNeg = false; return null; }
        if (part === undefined) { return null; }

        if (isPos) return <span key={i} className="bg-teal-900/80 text-teal-200 rounded px-1 py-0.5">{part}</span>;
        if (isNeg) return <span key={i} className="bg-fuchsia-900/80 text-fuchsia-200 rounded px-1 py-0.5">{part}</span>;
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
};

const ResultsTable: React.FC<ResultsTableProps> = ({ results, onRowClick, selectedResultId }) => {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const toggleRow = (id: number) => {
    setExpandedRow(expandedRow === id ? null : id);
  };
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900/60">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Sentiment</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Text</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Confidence</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Keywords</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Expand</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {results.map((result, index) => (
            <React.Fragment key={result.id}>
              <tr onClick={() => toggleRow(result.id)} className={`transition-colors duration-200 cursor-pointer ${index % 2 === 0 ? 'bg-slate-800/40' : 'bg-transparent'} hover:bg-slate-700/50`}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${sentimentColorClasses[result.sentiment]}`}>
                    {result.sentiment}
                  </span>
                </td>
                <td className="px-6 py-4 max-w-md">
                    <p className="text-sm text-slate-200 truncate">{result.originalText}</p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                        <div className="w-20 bg-slate-700 rounded-full h-1.5">
                            <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: `${result.confidence * 100}%` }}></div>
                        </div>
                        <span className="ml-3 text-sm text-slate-400">{(result.confidence * 100).toFixed(0)}%</span>
                    </div>
                </td>
                <td className="px-6 py-4 max-w-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {result.keywords.slice(0, 3).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 text-xs bg-slate-700 text-slate-300 rounded-md">{kw}</span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-cyan-400 hover:text-cyan-300">
                    {expandedRow === result.id ? <ChevronUpIcon className="w-5 h-5"/> : <ChevronDownIcon className="w-5 h-5"/>}
                  </button>
                </td>
              </tr>
              {expandedRow === result.id && (
                <tr className={index % 2 === 0 ? 'bg-slate-800/40' : 'bg-transparent'}>
                  <td colSpan={5} className="p-0">
                    <div className="px-6 py-4 bg-slate-900/70">
                        <h4 className="text-md font-semibold text-white mb-2">Detailed Explanation</h4>
                        <p className="text-sm text-slate-400 italic mb-4">"{result.explanation}"</p>
                        <h4 className="text-md font-semibold text-white mb-2">Sentiment Highlights</h4>
                        <HighlightedText text={result.highlightedText} />
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResultsTable;