
import React, { useState, useCallback, useRef } from 'react';
import { InputType } from '../types';
import { UploadIcon } from './icons';

interface InputAreaProps {
  onAnalyze: (text: string, type: InputType, file?: File) => void;
  isLoading: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onAnalyze, isLoading }) => {
  const [activeTab, setActiveTab] = useState<InputType>('single');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
      if (fileInputRef.current) {
        fileInputRef.current.files = e.dataTransfer.files;
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    onAnalyze(text, activeTab, file || undefined);
  };
  
  const renderTabContent = () => {
    switch (activeTab) {
      case 'single':
        return (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter a single piece of text here..."
            className="w-full h-28 p-3 bg-slate-800/50 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 placeholder-slate-500"
            rows={3}
          />
        );
      case 'batch':
        return (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste multiple lines of text here, one per line."
            className="w-full h-48 p-3 bg-slate-800/50 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 placeholder-slate-500"
            rows={8}
          />
        );
      case 'file':
        return (
          <label 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="flex justify-center w-full h-48 px-4 transition bg-slate-800/50 border-2 border-slate-700 border-dashed rounded-md appearance-none cursor-pointer hover:border-cyan-500 focus:outline-none ring-2 ring-transparent focus-within:ring-cyan-500">
                <span className="flex items-center space-x-2">
                    <UploadIcon className="w-6 h-6 text-slate-500" />
                    <span className="font-medium text-slate-500">
                        {file ? file.name : 'Drop files to attach, or '}
                        <span className="text-cyan-400 underline">{file ? 'change file' : 'browse'}</span>
                    </span>
                </span>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv,.json,.txt" className="hidden" />
          </label>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900/50 rounded-lg p-6 mb-8 border border-slate-700/80 shadow-2xl backdrop-blur-xl">
      <form onSubmit={handleSubmit}>
        <div className="flex space-x-2 border-b border-slate-800 mb-4">
          {(['single', 'batch', 'file'] as InputType[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`capitalize px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-t-md border-b-2 ${
                activeTab === tab
                  ? 'border-cyan-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {tab === 'single' ? 'Single Text' : tab === 'batch' ? 'Batch Paste' : 'File Upload'}
            </button>
          ))}
        </div>
        
        <div className="mb-4">{renderTabContent()}</div>
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading || (activeTab !== 'file' && !text.trim()) || (activeTab === 'file' && !file)}
            className="px-6 py-2.5 font-semibold text-white bg-gradient-to-r from-cyan-600 to-blue-600 rounded-md hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 focus:ring-cyan-400 transition-all duration-200 flex items-center transform hover:scale-105 disabled:scale-100"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </>
            ) : 'Analyze Text'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputArea;