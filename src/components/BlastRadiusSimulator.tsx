'use client';

import React, { useState } from 'react';
import { AlertOctagon, DollarSign, ShieldAlert, Cpu, Box, AlertCircle, HelpCircle, Factory, ArrowDownRight } from 'lucide-react';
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
            Simulates parallel supply chain impact on facilities and product lines when a key supplier experiences an outage.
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
            Calculating Parallel Graph Outage Impact in CognoDB...
          </p>
        </div>
      ) : hasData ? (
        <div className="mt-6 space-y-6">
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Metric 1: Single-Source Vulnerabilities */}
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

            {/* Metric 2: Impacted Product Lines */}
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

            {/* Metric 3: Monthly Revenue Exposure */}
            <div className="bg-rose-50/90 dark:bg-gradient-to-br dark:from-rose-950/90 dark:via-rose-900/60 dark:to-slate-950 border border-rose-300 dark:border-rose-800/80 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                  Monthly Revenue Exposure
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  ${(revenueAtRisk / 1_000_000).toFixed(2)}M
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-tight">
                  Associated product revenue. Actual loss depends on recovery & alternate supply.
                </p>
              </div>
              <div className="p-3 bg-rose-200/60 dark:bg-rose-500/20 border border-rose-300 dark:border-rose-500/30 rounded-lg text-rose-800 dark:text-rose-300">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Graph Downstream Impact Visualization - Parallel Branch Structure */}
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-5 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Graph Outage Impact Analysis
            </h3>

            {/* Stage 1: Affected Components (Direct SUPPLIES Relationship) */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/20 uppercase tracking-wider">
                    Affected Components
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                    (Directly supplied via SUPPLIES)
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-mono font-semibold">
                  {affectedComps.length} Components
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {affectedComps.map((comp: any) => (
                  <div
                    key={comp.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{comp.name}</span>
                      {comp.singleSourced ? (
                        <span className="text-[10px] px-1.5 py-0.5 bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded font-medium">
                          Single Source
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded font-medium">
                          Multi Source
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      <span>Criticality: <strong className="text-amber-600 dark:text-amber-300">{comp.criticality}</strong></span>
                      <span>Suppliers: <strong className="text-slate-700 dark:text-slate-300">{comp.supplierCount || 1}</strong></span>
                    </div>
                  </div>
                ))}
                {affectedComps.length === 0 && (
                  <p className="text-xs text-slate-500 italic py-2 text-center col-span-3">
                    No component disruptions found for selected supplier.
                  </p>
                )}
              </div>
            </div>

            {/* Parallel Branches Header */}
            <div className="flex items-center space-x-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <ArrowDownRight className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Parallel Impact Branches (2-Hop Graph Traversals from Components)
              </span>
            </div>

            {/* Stage 2: Parallel Impact Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* Branch A: Affected Facilities (REQUIRED_AT) */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Factory className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-500/20">
                      Affected Facilities
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono font-semibold">
                    {affectedFacs.length} Facilities
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 italic">
                  Traversed via REQUIRED_AT from affected components.
                </p>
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

              {/* Branch B: Impacted Product Lines (USED_IN) */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Box className="w-4 h-4 text-rose-500" />
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-500/10 text-rose-800 dark:text-rose-400 border border-rose-300 dark:border-rose-500/20">
                      Impacted Product Lines
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono font-semibold">
                    {impactedProds.length} Product Lines
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 italic">
                  Traversed via USED_IN from affected components.
                </p>
                <div className="space-y-2">
                  {impactedProds.map((prod: any) => (
                    <div
                      key={prod.id}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-md text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{prod.name}</span>
                        <span className="text-rose-600 dark:text-rose-400 font-bold text-[11px]">
                          ${((prod.revenuePerMonth || 0) / 1_000_000).toFixed(2)}M / mo
                        </span>
                      </div>
                    </div>
                  ))}
                  {impactedProds.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2 text-center">
                      No product lines impacted
                    </p>
                  )}
                </div>

                {/* Derived Revenue Exposure Card below Product Lines */}
                <div className="mt-4 p-3 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-800 dark:text-rose-300">
                      Monthly Revenue Exposure
                    </span>
                    <span className="text-sm font-extrabold text-rose-700 dark:text-rose-400">
                      ${(revenueAtRisk / 1_000_000).toFixed(2)}M / month
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-tight">
                    Monthly revenue associated with impacted product lines. Actual loss depends on recovery and alternate supply.
                  </p>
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
        simpleExplanation="When a supplier experiences an outage, we traverse the graph to identify affected components. From those components, the impact branches in parallel into facilities that require them (REQUIRED_AT) and product lines that use them (USED_IN)."
        realLifeExample="If TSMC's chip fabrication plant goes down, TSMC can no longer supply the Neural-X chip. From Neural-X, the impact branches simultaneously to AeroTech (the facility requiring the chip) and product lines using it (Titan and Sentinel drones)."
        howToUseSteps={[
          'Select a supplier (like TSMC or Sony) from the dropdown at top right.',
          'Review Affected Components directly linked to the supplier via SUPPLIES.',
          'Examine the parallel impact branches: Affected Facilities (REQUIRED_AT) and Impacted Product Lines (USED_IN).',
          'Check Monthly Revenue Exposure (associated product line revenue, subject to alternate supply availability).'
        ]}
      />
    </div>
  );
};
