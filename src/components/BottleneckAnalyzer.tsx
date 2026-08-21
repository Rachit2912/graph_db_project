'use client';

import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, Cpu, HelpCircle, AlertCircle } from 'lucide-react';
import { ConceptModal } from '@/components/ConceptModal';

interface BottleneckProps {
  bottlenecks: any[];
  loading: boolean;
}

export const BottleneckAnalyzer: React.FC<BottleneckProps> = ({ bottlenecks, loading }) => {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Single-Point Sourcing Bottleneck Detector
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
            Finds risky parts that many products depend on, but only 1 company manufactures.
          </p>
        </div>
        <div className="px-3 py-1 bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs rounded-full font-medium">
          Degree Centrality Query
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
            Computing Graph Sourcing Centrality in CognoDB...
          </p>
        </div>
      ) : bottlenecks && bottlenecks.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-950/80 uppercase font-semibold text-slate-600 dark:text-slate-400 tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Component / SKU</th>
                <th className="px-4 py-3">Criticality</th>
                <th className="px-4 py-3">Sourcing Status</th>
                <th className="px-4 py-3">Suppliers</th>
                <th className="px-4 py-3">Dependent Products</th>
                <th className="px-4 py-3 text-right">Exposed Monthly Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 font-medium">
              {bottlenecks.map((item, idx) => (
                <tr
                  key={item.componentId || idx}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition duration-150"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                          {item.componentName}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          ID: {item.componentId}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        item.criticality === 'CRITICAL'
                          ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30'
                          : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30'
                      }`}
                    >
                      {item.criticality}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {item.singleSourced ? (
                      <span className="inline-flex items-center space-x-1 text-rose-700 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-300 dark:border-rose-800/50">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Single-Sourced</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/50">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Multi-Sourced</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {item.suppliersCount} Supplier(s)
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-semibold border border-indigo-200 dark:border-indigo-500/20">
                      {item.dependentProductsCount} Product Line(s)
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                    ${((item.totalRevenueExposed || 0) / 1_000_000).toFixed(2)}M
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-16 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Component Bottlenecks Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            The graph database contains 0 component items. Click <strong>"Toggle / Seed Graph Data"</strong> in the top header bar to populate sample supply chain graph data or add custom components in the <strong>Graph Studio</strong> tab!
          </p>
        </div>
      )}

      {/* Concept Explanation Modal */}
      <ConceptModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Single-Point Sourcing Bottleneck Detector"
        simpleExplanation="A bottleneck is a dangerous single point of failure. If 5 different drone models all need the exact same microchip, but only 1 factory makes that chip, you have a major risk!"
        realLifeExample="The Neural-X AI Chip is used in both your $8.5M Titan Cargo Drone and $12M Sentinel Defense Drone, but ONLY TSMC produces it. This creates $20.5M/month of bottleneck risk."
        howToUseSteps={[
          'Look at the table sorted by Exposed Monthly Revenue.',
          'Identify rows marked Single-Sourced with Red badges.',
          'Prioritize finding backup suppliers for these components in the "Backup Supplier Route Finder" tab.'
        ]}
      />
    </div>
  );
};
