'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { BlastRadiusSimulator } from '@/components/BlastRadiusSimulator';
import { BottleneckAnalyzer } from '@/components/BottleneckAnalyzer';
import { AlternateRouteFinder } from '@/components/AlternateRouteFinder';
import { TopologyVisualizer } from '@/components/TopologyVisualizer';
import { GraphStudio } from '@/components/GraphStudio';
import {
  AlertOctagon,
  AlertTriangle,
  Compass,
  Network,
  Edit3,
  CheckCircle2,
  Info,
} from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'blast' | 'bottleneck' | 'route' | 'topology' | 'crud'>('blast');
  const [health, setHealth] = useState<any>({ connected: false, isMock: true, nodeCount: 0, relationshipCount: 0 });
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const savedTheme = (localStorage.getItem('app-theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Blast radius state
  const [blastData, setBlastData] = useState<any>(null);
  const [supplierList, setSupplierList] = useState<any[]>([]);
  const [blastLoading, setBlastLoading] = useState(false);

  // Bottleneck state
  const [bottlenecks, setBottlenecks] = useState<any[]>([]);
  const [bottleneckLoading, setBottleneckLoading] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setHealth(data);
    } catch (err) {
      console.error('Health check failed:', err);
    }
  }, []);

  const fetchBlastRadius = useCallback(async (supplierId?: string) => {
    setBlastLoading(true);
    try {
      const url = supplierId ? `/api/blast-radius?supplierId=${supplierId}` : '/api/blast-radius';
      const res = await fetch(url);
      const json = await res.json();
      setBlastData(json.data);
      setSupplierList(json.supplierList || []);
    } catch (err) {
      console.error('Blast radius fetch failed:', err);
    } finally {
      setBlastLoading(false);
    }
  }, []);

  const fetchBottlenecks = useCallback(async () => {
    setBottleneckLoading(true);
    try {
      const res = await fetch('/api/bottlenecks');
      const json = await res.json();
      setBottlenecks(json.bottlenecks || []);
    } catch (err) {
      console.error('Bottleneck fetch failed:', err);
    } finally {
      setBottleneckLoading(false);
    }
  }, []);

  const refreshAll = useCallback(() => {
    fetchHealth();
    fetchBlastRadius();
    fetchBottlenecks();
    setRefreshTrigger((prev) => prev + 1);
  }, [fetchHealth, fetchBlastRadius, fetchBottlenecks]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleSeedToggle = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const json = await res.json();
      setSeedMessage(json.message || 'Seed state toggled.');
      refreshAll();
    } catch (err: any) {
      setSeedMessage('Failed to trigger database seeding endpoint.');
    } finally {
      setSeeding(false);
    }
  };

  const handleClearAll = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch('/api/seed?action=clearAll', { method: 'POST' });
      const json = await res.json();
      setSeedMessage(json.message || 'Graph database completely cleared.');
      refreshAll();
    } catch (err: any) {
      setSeedMessage('Failed to clear graph database.');
    } finally {
      setSeeding(false);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('app-theme', newTheme);
    if (typeof document !== 'undefined') {
      if (newTheme === 'light') {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      } else {
        document.documentElement.classList.remove('light');
        document.documentElement.classList.add('dark');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Application Header */}
      <Header
        dbConnected={health.connected}
        isMock={health.isMock}
        onSeed={handleSeedToggle}
        onClearAll={handleClearAll}
        seeding={seeding}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-[95rem] w-full mx-auto px-4 py-6 space-y-6">
        {/* Banner notification when in Seed Mode or Fallback */}
        {seedMessage && (
          <div className="p-3 bg-indigo-100 dark:bg-indigo-950/80 border border-indigo-300 dark:border-indigo-800 rounded-xl flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-200 shadow-md">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{seedMessage}</span>
            </div>
            <button
              onClick={() => setSeedMessage(null)}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Database Node/Relationship Stats Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md">
          <div className="flex items-center space-x-4">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">Total Nodes in DB</span>
              <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">{health.nodeCount ?? 0}</p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">Total Relationships in DB</span>
              <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">{health.relationshipCount ?? 0}</p>
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 italic">
            {health.nodeCount === 0 ? '⚠️ Database is currently empty! Click "Toggle / Seed Graph Data" above to load sample supply chain graph.' : '✓ Graph database is loaded with active supply chain topology.'}
          </div>
        </div>

        {health.isMock && !seedMessage && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Demonstration Mode:</strong> Using local graph memory state because CognoDB credentials (`COGNO_DB_URI` / `COGNO_DB_PASSWORD`) are omitted or unreachable. Click <strong>"Toggle / Seed Graph Data"</strong> to add/remove live sample nodes!
              </span>
            </div>
          </div>
        )}

        {/* Tab Navigation Menu */}
        <div className="flex flex-wrap items-center justify-start gap-2 border-b border-slate-200 dark:border-slate-800/80 pb-3">
          <button
            onClick={() => setActiveTab('blast')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'blast'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            <span>Supplier Outage Impact Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('bottleneck')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'bottleneck'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Single-Point Bottleneck Detector</span>
          </button>

          <button
            onClick={() => setActiveTab('route')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'route'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            <span>Backup Supplier Route Finder</span>
          </button>

          <button
            onClick={() => setActiveTab('topology')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'topology'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Interactive CognoDB Topology Map</span>
          </button>

          <button
            onClick={() => setActiveTab('crud')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'crud'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Graph Studio & Custom Entity CRUD</span>
          </button>
        </div>

        {/* Tab Content Display */}
        {activeTab === 'blast' && (
          <BlastRadiusSimulator
            supplierList={supplierList}
            onSimulate={(id) => fetchBlastRadius(id)}
            data={blastData}
            loading={blastLoading}
          />
        )}

        {activeTab === 'bottleneck' && (
          <BottleneckAnalyzer bottlenecks={bottlenecks} loading={bottleneckLoading} />
        )}

        {activeTab === 'route' && (
          <AlternateRouteFinder supplierList={supplierList} />
        )}

        {activeTab === 'topology' && <TopologyVisualizer key={refreshTrigger} />}

        {activeTab === 'crud' && (
          <GraphStudio onGraphUpdated={refreshAll} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 text-slate-500 py-4 px-6 text-center text-xs">
        <p>
          GraphResilience AI — Microelectronics & Autonomous Hardware Risk Engine powered by{' '}
          <strong className="text-slate-700 dark:text-slate-300">CognoDB Cloud Graph Database</strong> & openCypher.
        </p>
      </footer>
    </div>
  );
}
