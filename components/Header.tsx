import React from 'react';
import { BrainCircuitIcon } from './icons';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/70 backdrop-blur-xl border-b border-slate-700/80 sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BrainCircuitIcon className="w-8 h-8 text-cyan-400" />
          <h1
            className="text-2xl font-bold tracking-tight text-white"
            style={{ fontFamily: "'Exo 2', sans-serif" }}
          >
            Your AI Sentiment Analysis
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;