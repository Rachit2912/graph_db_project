'use client';

import React, { useState, useEffect } from 'react';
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
  Database,
  Edit3,
  CheckCircle2,
  Info,
} from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'blast' | 'bottleneck' | 'route' | 'topology' | 'crud'>('blast');
  const [health, setHealth] = useState<any>({ connected: false, isMock: true, nodeCount: 0, relationshipCount: 0 });
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  // Blast radius state
  const [blastData, setBlastData] = useState<any>(null);
  const [supplierList, setSupplierList] = useState<any[]>([]);
  const [blastLoading, setBlastLoading] = useState(false);

  // Bottleneck state
  const [bottlenecks, setBottlenecks] = useState<any[]>([]);
  const [bottleneckLoading, setBottleneckLoading] = useState(false);

  const fetchHealth = async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setHealth(data);
    } catch (err) {
      console.error('Health check failed:', err);
    }
  };

  const fetchBlastRadius = async (supplierId: string = 'sup_tsmc') => {
    setBlastLoading(true);
    try {
      const res = await fetch(`/api/blast-radius?supplierId=${supplierId}`);
      const json = await res.json();
      setBlastData(json.data);
      if (json.supplierList) {
        setSupplierList(json.supplierList);
      }
    } catch (err) {
      console.error('Blast radius fetch failed:', err);
    } finally {
      setBlastLoading(false);
    }
  };

  const fetchBottlenecks = async () => {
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
  };

  useEffect(() => {
    fetchHealth();
    fetchBlastRadius('sup_tsmc');
    fetchBottlenecks();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setSeedMessage('Graph database successfully seeded in CognoDB Cloud!');
        fetchHealth();
        fetchBlastRadius('sup_tsmc');
        fetchBottlenecks();
      } else {
        setSeedMessage(json.error || 'Seeding failed. Verify your database connection settings.');
      }
    } catch (err: any) {
      setSeedMessage('Failed to trigger database seeding endpoint.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Application Header */}
      <Header
        dbConnected={health.connected}
        isMock={health.isMock}
        nodeCount={health.nodeCount}
        relCount={health.relationshipCount}
        onSeed={handleSeed}
        seeding={seeding}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Banner notification when in Mock Mode or after Seeding */}
        {seedMessage && (
          <div className="p-4 bg-indigo-950/80 border border-indigo-800 rounded-xl flex items-center justify-between text-xs text-indigo-200 shadow-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{seedMessage}</span>
            </div>
            <button
              onClick={() => setSeedMessage(null)}
              className="text-slate-400 hover:text-white text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {health.isMock && !seedMessage && (
          <div className="p-4 bg-amber-950/40 border border-amber-800/60 rounded-xl flex items-center justify-between text-xs text-amber-200">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Demonstration Mode:</strong> Using local fallback graph mock data because CognoDB credentials (`COGNO_DB_URI` / `COGNO_DB_PASSWORD`) are not provided or reachable. All multi-hop Cypher logic is fully active!
              </span>
            </div>
          </div>
        )}

        {/* Tab Navigation Menu */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab('blast')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'blast'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <AlertOctagon className="w-4 h-4 text-rose-400" />
            <span>Supplier Blast Radius Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('bottleneck')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'bottleneck'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Single-Point Bottleneck Centrality</span>
          </button>

          <button
            onClick={() => setActiveTab('route')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'route'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>Alternate Supplier Path Discovery</span>
          </button>

          <button
            onClick={() => setActiveTab('topology')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'topology'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Network className="w-4 h-4 text-indigo-400" />
            <span>CognoDB Graph Topology Map</span>
          </button>

          <button
            onClick={() => setActiveTab('crud')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
              activeTab === 'crud'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Edit3 className="w-4 h-4 text-amber-400" />
            <span>Graph Studio & Entity CRUD</span>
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

        {activeTab === 'topology' && <TopologyVisualizer />}

        {activeTab === 'crud' && (
          <GraphStudio
            onGraphUpdated={() => {
              fetchHealth();
              fetchBlastRadius('sup_tsmc');
              fetchBottlenecks();
            }}
          />
        )}

        {/* Architectural Insight Section */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Database className="w-5 h-5" />
            <h3 className="text-sm font-bold tracking-wide uppercase">
              Why a Graph Database (CognoDB & openCypher)?
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              <h4 className="font-bold text-slate-100 mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Relational Database (SQL) Drawbacks
              </h4>
              <p className="text-slate-400">
                Evaluating a supplier outage across multi-tier dependencies in SQL requires heavy recursive CTEs or multi-table JOINs (e.g. JOINing Suppliers to Components, Components to Sub-assemblies, Sub-assemblies to Assembly Facilities, Facilities to Products). Performance degrades exponentially as traversal depth grows ($O(N^k)$).
              </p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              <h4 className="font-bold text-slate-100 mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                CognoDB Graph Advantage
              </h4>
              <p className="text-slate-400">
                In CognoDB, relationships are first-class entities stored via index-free adjacency. Multi-hop traversal like <code className="text-indigo-300 font-mono">MATCH (s:Supplier)-[:SUPPLIES]-&gt;(c:Component)-[:USED_IN*1..3]-&gt;(p:ProductLine)</code> executes in milliseconds constant-time relative to overall database size, allowing real-time SCM risk assessment.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 text-slate-500 py-6 px-6 text-center text-xs">
        <p>
          Resiligraph AI — Microelectronics & Autonomous Supply Chain Risk Application powered by{' '}
          <strong className="text-slate-300">CognoDB Graph Database</strong> & openCypher.
        </p>
      </footer>
    </div>
  );
}
