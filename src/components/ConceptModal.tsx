'use client';

import React from 'react';
import { HelpCircle, X, Sparkles, BookOpen, Lightbulb } from 'lucide-react';

interface ConceptModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  simpleExplanation: string;
  realLifeExample: string;
  howToUseSteps: string[];
}

export const ConceptModal: React.FC<ConceptModalProps> = ({
  isOpen,
  onClose,
  title,
  simpleExplanation,
  realLifeExample,
  howToUseSteps,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-slate-900 dark:text-slate-100 transition-colors">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Simple 5-Year-Old Explanation */}
        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            <Lightbulb className="w-4 h-4" />
            <span>Explain Like I'm 5 Years Old</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{simpleExplanation}</p>
        </div>

        {/* 2. Real-Life Example */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            <BookOpen className="w-4 h-4" />
            <span>Real-Life Simple Example</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{realLifeExample}</p>
        </div>

        {/* 3. How to Use Step-by-Step */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            How to Use This Tool in 3 Steps:
          </span>
          <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-decimal list-inside">
            {howToUseSteps.map((step, idx) => (
              <li key={idx} className="bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/30"
        >
          Got it! Let's Try
        </button>
      </div>
    </div>
  );
};
