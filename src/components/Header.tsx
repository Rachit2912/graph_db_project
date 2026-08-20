'use client';

import React from 'react';
import { Network, AlertTriangle, ShieldCheck, Factory, Layers, RefreshCw } from 'lucide-react';

interface HeaderProps {
  dbConnected: boolean;
  isMock: boolean;
  nodeCount: number;
  relCount: number;
  onSeed: () => void;
  seeding: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  dbConnected,
  isMock,
  nodeCount,
  relCount,
  onSeed,
  seeding,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white px-6 py-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <Network className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                Resiligraph AI
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">
                CognoDB Graph Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Autonomous Microelectronics Supply Chain Risk & Blast Radius Simulator
            </p>
          </div>
        </div>

        {/* Status Pills & Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Connection Status Indicator */}
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                dbConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="font-medium text-slate-300">
              {dbConnected ? 'CognoDB Cloud Live' : 'Mock Mode (Local)'}
            </span>
          </div>

          {/* Graph Stats Pills */}
          <div className="hidden sm:flex items-center space-x-3 text-xs bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>{nodeCount} Nodes</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Factory className="w-3.5 h-3.5 text-emerald-400" />
              <span>{relCount} Relationships</span>
            </div>
          </div>

          {/* Seed Database Button */}
          <button
            onClick={onSeed}
            disabled={seeding}
            className="flex items-center space-x-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white transition duration-150 shadow-md shadow-indigo-600/30 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
            <span>{seeding ? 'Seeding...' : 'Seed CognoDB'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
