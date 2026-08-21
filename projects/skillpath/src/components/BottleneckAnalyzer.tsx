'use client';

import React from 'react';
import { AlertTriangle, ArrowUpRight, ShieldCheck, Factory, Layers, Cpu } from 'lucide-react';

interface BottleneckProps {
  bottlenecks: any[];
  loading: boolean;
}

export const BottleneckAnalyzer: React.FC<BottleneckProps> = ({ bottlenecks, loading }) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Graph Centrality & Single-Point Sourcing Bottlenecks
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Cypher degree centrality query identifying components with high product dependency degree but single-supplier vulnerability.
          </p>
        </div>
        <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-full font-medium">
          Cypher Aggregations & Graph Analytics
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400 font-medium animate-pulse">
            Computing Graph Degree Centrality & Product Exposure...
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 uppercase font-semibold text-slate-400 tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Component / SKU</th>
                <th className="px-4 py-3">Criticality</th>
                <th className="px-4 py-3">Sourcing Status</th>
                <th className="px-4 py-3">Suppliers</th>
                <th className="px-4 py-3">Dependent Products</th>
                <th className="px-4 py-3 text-right">Exposed Monthly Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {bottlenecks && bottlenecks.length > 0 ? (
                bottlenecks.map((item, idx) => (
                  <tr
                    key={item.componentId || idx}
                    className="hover:bg-slate-800/40 transition duration-150"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <span className="font-semibold text-slate-100 block">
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
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {item.criticality}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {item.singleSourced ? (
                        <span className="inline-flex items-center space-x-1 text-rose-400 font-bold bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/50">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Single-Sourced</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-medium bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/50">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Multi-Sourced</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-200">
                      {item.suppliersCount} Supplier(s)
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded font-semibold border border-indigo-500/20">
                        {item.dependentProductsCount} Product Line(s)
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-extrabold text-slate-100 text-sm">
                      ${((item.totalRevenueExposed || 0) / 1_000_000).toFixed(2)}M
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500 italic">
                    No bottleneck components found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
