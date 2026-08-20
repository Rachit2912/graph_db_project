'use client';

import React, { useState } from 'react';
import { AlertOctagon, DollarSign, ShieldAlert, Cpu, Box, AlertCircle, ArrowRight } from 'lucide-react';

interface BlastRadiusProps {
  supplierList: any[];
  onSimulate: (supplierId: string) => void;
  data: any;
  loading: boolean;
}

export const BlastRadiusSimulator: React.FC<BlastRadiusProps> = ({
  supplierList,
  onSimulate,
  data,
  loading,
}) => {
  const [selectedSupplier, setSelectedSupplier] = useState(
    data?.supplierId || supplierList?.[0]?.id || 'sup_tsmc'
  );

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedSupplier(val);
    onSimulate(val);
  };

  const revenueAtRisk = data?.totalMonthlyRevenueAtRisk || 0;
  const affectedComps = data?.affectedComponents || [];
  const impactedProds = data?.impactedProductLines || [];
  const affectedFacs = data?.affectedFacilities || [];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      {/* Title & Selector Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <AlertOctagon className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-bold text-slate-100">
              Supplier Failure Blast Radius Simulator
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate single point-of-failure impact across multi-hop supply chain graph dependencies.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Select Supplier:
          </label>
          <select
            value={selectedSupplier}
            onChange={handleSelectChange}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
          >
            {supplierList && supplierList.length > 0 ? (
              supplierList.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name} ({sup.country}) - Risk: {sup.riskRating}/10
                </option>
              ))
            ) : (
              <option value="sup_tsmc">TSMC Silicon Foundry (Taiwan)</option>
            )}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400 font-medium animate-pulse">
            Executing 3-Hop Graph Traversal Query in CognoDB...
          </p>
        </div>
      ) : data ? (
        <div className="mt-6 space-y-6">
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Revenue At Risk */}
            <div className="bg-gradient-to-br from-rose-950/40 to-slate-900 border border-rose-900/50 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-rose-400 uppercase tracking-wider">
                  Monthly Revenue Exposed
                </p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  ${(revenueAtRisk / 1_000_000).toFixed(2)}M
                </p>
              </div>
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            {/* Single Source Vulnerabilities */}
            <div className="bg-gradient-to-br from-amber-950/40 to-slate-900 border border-amber-900/50 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-amber-400 uppercase tracking-wider">
                  Single-Source Bottlenecks
                </p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {data.singleSourceVulnerabilitiesCount || 0} Components
                </p>
              </div>
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
            </div>

            {/* Products Impacted */}
            <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-900/50 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-indigo-400 uppercase tracking-wider">
                  Impacted Product Lines
                </p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {impactedProds.length} Lines
                </p>
              </div>
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
                <Box className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Graph Downstream Impact Cascade Diagram */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Multi-Hop Downstream Cascade Traversal
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {/* Hop 1: Direct Component Impact */}
              <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Hop 1: Direct Supply
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {affectedComps.length} Items
                  </span>
                </div>
                <div className="space-y-2">
                  {affectedComps.map((comp: any) => (
                    <div
                      key={comp.id}
                      className="p-2.5 bg-slate-800/60 border border-slate-700/60 rounded-md text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">{comp.name}</span>
                        {comp.singleSourced && (
                          <span className="text-[10px] px-1.5 py-0.2 bg-rose-500/20 text-rose-300 rounded font-medium">
                            Single Sourced
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 text-[11px] block mt-0.5">
                        Criticality: <strong className="text-amber-300">{comp.criticality}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hop 2: Impacted Assembly Facilities */}
              <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Hop 2: Staging & Plants
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {affectedFacs.length} Facilities
                  </span>
                </div>
                <div className="space-y-2">
                  {affectedFacs.map((fac: any) => (
                    <div
                      key={fac.id}
                      className="p-2.5 bg-slate-800/60 border border-slate-700/60 rounded-md text-xs"
                    >
                      <span className="font-semibold text-slate-200 block">{fac.name}</span>
                      <span className="text-slate-400 text-[11px] block mt-0.5">
                        Type: {fac.type}
                      </span>
                    </div>
                  ))}
                  {affectedFacs.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2 text-center">
                      No facility disruptions detected
                    </p>
                  )}
                </div>
              </div>

              {/* Hop 3: Exposed Revenue Product Lines */}
              <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    Hop 3: Revenue Exposure
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {impactedProds.length} Products
                  </span>
                </div>
                <div className="space-y-2">
                  {impactedProds.map((prod: any) => (
                    <div
                      key={prod.id}
                      className="p-2.5 bg-slate-800/60 border border-slate-700/60 rounded-md text-xs"
                    >
                      <span className="font-semibold text-slate-200 block">{prod.name}</span>
                      <span className="text-rose-400 font-bold text-[11px] block mt-0.5">
                        ${((prod.revenuePerMonth || 0) / 1_000_000).toFixed(2)}M / month
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center">
          <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
          <p className="text-sm text-slate-400">Select a supplier above to run the analysis.</p>
        </div>
      )}
    </div>
  );
};
