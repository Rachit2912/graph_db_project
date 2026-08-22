'use client';

import React, { useState } from 'react';
import { Network, Cpu, Factory, Box, Truck, RefreshCw, Filter, Copy, Check, HelpCircle } from 'lucide-react';
import { ConceptModal } from '@/components/ConceptModal';

interface TopologyVisualizerProps {
  topologyData?: { nodes: any[]; relationships: any[] };
}

export const TopologyVisualizer: React.FC<TopologyVisualizerProps> = ({ topologyData }) => {
  const [topology, setTopology] = useState<{ nodes: any[]; relationships: any[] }>({
    nodes: [],
    relationships: [],
  });
  const [loading, setLoading] = useState(false);
  const [filterLabel, setFilterLabel] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchTopology = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/topology');
      const json = await res.json();
      setTopology({ nodes: json.nodes || [], relationships: json.relationships || [] });
    } catch (err) {
      console.error('Failed to fetch graph topology:', err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (topologyData && topologyData.nodes.length > 0) {
      setTopology(topologyData);
    } else {
      fetchTopology();
    }
  }, [topologyData]);

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getNodeColor = (label: string) => {
    switch (label) {
      case 'Supplier':
        return 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-900 dark:text-amber-400';
      case 'Component':
        return 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-300 dark:border-indigo-500/30 text-indigo-900 dark:text-indigo-400';
      case 'Facility':
        return 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-400';
      case 'ProductLine':
        return 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/30 text-rose-900 dark:text-rose-400';
      default:
        return 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-300';
    }
  };

  const getNodeIcon = (label: string) => {
    switch (label) {
      case 'Supplier':
        return <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'Component':
        return <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case 'Facility':
        return <Factory className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'ProductLine':
        return <Box className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <Network className="w-4 h-4 text-slate-500 dark:text-slate-400" />;
    }
  };

  const filteredNodes =
    filterLabel === 'ALL'
      ? topology.nodes
      : topology.nodes.filter((n) => n.label === filterLabel);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-colors">
      {/* Visualizer Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Network className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Interactive CognoDB Topology Map
              </h2>
            </div>
            {/* Simple How it Works Info Button */}
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center space-x-1 text-xs px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 transition font-medium"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>How this works?</span>
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual map of all suppliers, parts, factories, and products stored in CognoDB Cloud.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mr-1">Filter Label:</span>
          {['ALL', 'Supplier', 'Component', 'Facility', 'ProductLine'].map((lbl) => (
            <button
              key={lbl}
              onClick={() => setFilterLabel(lbl)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                filterLabel === lbl
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {lbl}
            </button>
          ))}
          <button
            onClick={fetchTopology}
            className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg ml-2 transition border border-slate-300 dark:border-slate-700"
            title="Refresh Topology"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
            Fetching Topology Graph Nodes & Edges...
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Node Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredNodes.map((node) => {
              const props = node.properties || {};
              const label = node.label || 'Node';
              return (
                <div
                  key={node.id}
                  className={`border rounded-xl p-4 flex flex-col justify-between hover:scale-[1.02] transition duration-150 ${getNodeColor(
                    label
                  )}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-1.5">
                        {getNodeIcon(label)}
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">
                          {label}
                        </span>
                      </div>

                      {/* COPYABLE NODE ID BADGE */}
                      <button
                        onClick={() => copyToClipboard(node.id)}
                        className="text-[10px] font-mono bg-slate-200 dark:bg-black/40 hover:bg-slate-300 dark:hover:bg-black/60 px-2 py-0.5 rounded flex items-center gap-1 transition text-slate-800 dark:text-slate-200"
                        title="Click to copy Node ID for CRUD Studio"
                      >
                        <span>ID: {node.id}</span>
                        {copiedId === node.id ? (
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                        )}
                      </button>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {props.name || node.id}
                    </h4>

                    {/* Specific node details */}
                    <div className="mt-3 text-xs space-y-1 text-slate-700 dark:text-slate-300">
                      {props.country && (
                        <p className="text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">Country:</span> {props.country}
                        </p>
                      )}
                      {props.sku && (
                        <p className="text-[11px] font-mono">
                          <span className="text-slate-500 dark:text-slate-400">SKU:</span> {props.sku}
                        </p>
                      )}
                      {props.revenuePerMonth && (
                        <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                          ${(props.revenuePerMonth / 1_000_000).toFixed(2)}M / mo
                        </p>
                      )}
                      {props.type && (
                        <p className="text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">Type:</span> {props.type}
                        </p>
                      )}
                    </div>
                  </div>

                  {props.riskRating && (
                    <div className="mt-4 pt-2 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Risk Score:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{props.riskRating}/10</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Graph Legend & Status Footer */}
          <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold text-slate-800 dark:text-slate-300">Legend:</span>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Supplier</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <span>Component</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Facility</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Product Line</span>
              </div>
            </div>

            <div className="text-slate-800 dark:text-slate-300 font-mono font-bold bg-white dark:bg-slate-900 px-3 py-1 rounded border border-slate-200 dark:border-slate-800">
              {filteredNodes.length} Nodes Loaded · {topology.relationships.length} Relationships
            </div>
          </div>
        </div>
      )}

      {/* Concept Explanation Modal */}
      <ConceptModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Interactive CognoDB Topology Map"
        simpleExplanation="Think of this map as a giant map of dots and lines. Each dot is a factory, part, or product. The lines show how they connect together!"
        realLifeExample="You can see that TSMC (Taiwan) connects to the Neural-X AI Chip, which connects to the Titan Heavy Drone."
        howToUseSteps={[
          'Use the filter buttons at top right (Supplier, Component, Facility, ProductLine) to filter nodes.',
          'Click the "ID: sup_tsmc" badge on any card to copy its Node ID to your clipboard!',
          'Use the copied Node ID in the "Graph Studio & CRUD" tab to edit or delete nodes.'
        ]}
      />
    </div>
  );
};
