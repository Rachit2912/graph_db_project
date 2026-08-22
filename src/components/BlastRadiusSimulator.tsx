'use client';

import React, { useState } from 'react';
import { AlertOctagon, DollarSign, ShieldAlert, Cpu, Box, AlertCircle, HelpCircle } from 'lucide-react';
import { ConceptModal } from '@/components/ConceptModal';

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
    data?.supplierId || supplierList?.[0]?.id || ''
  );
  const [showModal, setShowModal] = useState(false);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedSupplier(val);
    onSimulate(val);
  };

  const hasData = Boolean(data && supplierList && supplierList.length > 0);
  const revenueAtRisk = data?.totalMonthlyRevenueAtRisk || 0;
  const affectedComps = data?.affectedComponents || [];
  const impactedProds = data?.impactedProductLines || [];
  const affectedFacs = data?.affectedFacilities || [];

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-colors">
      {/* Title & Selector Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <AlertOctagon className="w-5 h-5 text-rose-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Supplier Outage Impact Simulator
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
            Simulates what happens to your company's drone sales when a specific factory stops working.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Select Supplier:
          </label>
          <select
            value={selectedSupplier}
            onChange={handleSelectChange}
            disabled={!supplierList || supplierList.length === 0}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none transition disabled:opacity-50"
          >
            {supplierList && supplierList.length > 0 ? (
              supplierList.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name} ({sup.country || 'Global'}) - Risk: {sup.riskRating || 0}/10
                </option>
              ))
            ) : (
              <option value="">(No Suppliers in Database)</option>
            )}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
            Calculating Multi-Hop Outage Impact in CognoDB...
          </p>
        </div>
      ) : hasData ? (
        <div className="mt-6 space-y-6">
          {/* Key Metric Highlights - Aligned 1:1 with downstream hop columns below */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Column 1: Single Source Vulnerabilities (Matches Hop 1: Direct Supply) */}
            <div className="bg-amber-50/90 dark:bg-gradient-to-br dark:from-amber-950/90 dark:via-amber-900/60 dark:to-slate-950 border border-amber-300 dark:border-amber-800/80 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                  Single-Source Bottlenecks
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {data?.singleSourceVulnerabilitiesCount || 0} Components
                </p>
              </div>
              <div className="p-3 bg-amber-200/60 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/30 rounded-lg text-amber-800 dark:text-amber-300">
                <ShieldAlert className="w-6 h-6" />
              </div>
            </div>

            {/* Column 2: Products Impacted (Matches Hop 2: Staging & Plants) */}
            <div className="bg-indigo-50/90 dark:bg-gradient-to-br dark:from-indigo-950/90 dark:via-indigo-900/60 dark:to-slate-950 border border-indigo-300 dark:border-indigo-800/80 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider">
                  Impacted Product Lines
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {impactedProds.length} Lines
                </p>
              </div>
              <div className="p-3 bg-indigo-200/60 dark:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-500/30 rounded-lg text-indigo-800 dark:text-indigo-300">
                <Box className="w-6 h-6" />
              </div>
            </div>

            {/* Column 3: Revenue At Risk (Matches Hop 3: Revenue Exposure) */}
            <div className="bg-rose-50/90 dark:bg-gradient-to-br dark:from-rose-950/90 dark:via-rose-900/60 dark:to-slate-950 border border-rose-300 dark:border-rose-800/80 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                  Monthly Revenue Exposed
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  ${(revenueAtRisk / 1_000_000).toFixed(2)}M
                </p>
              </div>
              <div className="p-3 bg-rose-200/60 dark:bg-rose-500/20 border border-rose-300 dark:border-rose-500/30 rounded-lg text-rose-800 dark:text-rose-300">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Graph Downstream Impact Cascade Diagram */}
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Multi-Hop Downstream Cascade Traversal
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {/* Hop 1: Direct Component Impact */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/20">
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
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{comp.name}</span>
                        {comp.singleSourced && (
                          <span className="text-[10px] px-1.5 py-0.2 bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded font-medium">
                            Single Sourced
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 text-[11px] block mt-0.5">
                        Criticality: <strong className="text-amber-600 dark:text-amber-300">{comp.criticality}</strong>
                      </span>
                    </div>
                  ))}
                  {affectedComps.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2 text-center">
                      No component disruptions
                    </p>
                  )}
                </div>
              </div>

              {/* Hop 2: Impacted Assembly Facilities */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-500/20">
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
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">{fac.name}</span>
                      <span className="text-slate-500 dark:text-slate-400 text-[11px] block mt-0.5">
                        Type: {fac.type}
                      </span>
                    </div>
                  ))}
                  {affectedFacs.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2 text-center">
                      No facility disruptions
                    </p>
                  )}
                </div>
              </div>

              {/* Hop 3: Exposed Revenue Product Lines */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-500/10 text-rose-800 dark:text-rose-400 border border-rose-300 dark:border-rose-500/20">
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
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">{prod.name}</span>
                      <span className="text-rose-600 dark:text-rose-400 font-bold text-[11px] block mt-0.5">
                        ${((prod.revenuePerMonth || 0) / 1_000_000).toFixed(2)}M / month
                      </span>
                    </div>
                  ))}
                  {impactedProds.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2 text-center">
                      No product lines impacted
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-16 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Graph Database is Empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            There are no supplier nodes in the database to simulate. Click <strong>"Toggle / Seed Graph Data"</strong> in the top header bar to populate sample supply chain graph data or add custom suppliers in the <strong>Graph Studio</strong> tab!
          </p>
        </div>
      )}

      {/* Concept Explanation Modal */}
      <ConceptModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Supplier Outage Impact Simulator"
        simpleExplanation="Imagine you are building toy cars. If the factory making wheels shuts down, you can't finish your cars! This tool checks which supplier factory shut down, follows the chain, and tells you how many finished products are stopped and how much money you lose."
        realLifeExample="If TSMC's chip factory in Taiwan stops working due to an earthquake, TSMC can no longer send AI chips to your drone factory. Without AI chips, you can't build your $12M/month Defense Drone line!"
        howToUseSteps={[
          'Select a supplier (like TSMC or Sony) from the dropdown at top right.',
          'Look at the Monthly Revenue Exposed card—it shows the total lost money per month.',
          'Check Hop 1 (Parts), Hop 2 (Factories), and Hop 3 (Products) to see the full downstream cascade.'
        ]}
      />
    </div>
  );
};
