'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Network, RefreshCw, Sun, Moon, Info, Trash2 } from 'lucide-react';

interface HeaderProps {
  dbConnected: boolean;
  isMock: boolean;
  onSeed: () => void;
  onClearAll: () => void;
  seeding: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  dbConnected,
  isMock,
  onSeed,
  onClearAll,
  seeding,
  theme,
  onToggleTheme,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-4 py-3 sticky top-0 z-50 shadow-md transition-colors">
      <div className="max-w-[95rem] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Network className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                GraphResilience AI
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/30 font-semibold">
                CognoDB Graph Engine
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Interactive Hardware Supply Chain Risk & Outage Simulator
            </p>
          </div>
        </div>

        {/* Status Pill, Theme Toggle, About Us, Seed Button, Clear All Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Connection Status */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700/80 text-xs">
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                dbConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="font-medium text-slate-700 dark:text-slate-300 text-[11px]">
              {dbConnected ? 'CognoDB Live' : 'Mock Mode (Local)'}
            </span>
          </div>

          {/* Theme Toggle Button */}
          {mounted && (
            <button
              onClick={onToggleTheme}
              className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg text-xs transition"
              title="Toggle Dark / Light Mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              )}
            </button>
          )}

          {/* About & Graph Tech Page Link */}
          <Link
            href="/about"
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition"
          >
            <Info className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>About Us & Tech</span>
          </Link>

          {/* Seed / Reset Database Toggle Button */}
          <button
            onClick={onSeed}
            disabled={seeding}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white transition shadow-md shadow-indigo-600/30 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
            <span>{seeding ? 'Processing...' : 'Toggle / Seed Graph Data'}</span>
          </button>

          {/* Clear All DB Button */}
          <button
            onClick={onClearAll}
            disabled={seeding}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-100 dark:bg-rose-950/80 hover:bg-rose-200 dark:hover:bg-rose-900 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 transition shadow-md disabled:opacity-50"
            title="Wipe all nodes and relationships from database"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Clear All DB</span>
          </button>
        </div>
      </div>
    </header>
  );
};
