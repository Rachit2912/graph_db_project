'use client';

import React, { useState, useEffect } from 'react';
import { Compass, ShieldCheck, Truck, AlertCircle, HelpCircle } from 'lucide-react';
import { ConceptModal } from '@/components/ConceptModal';

interface AlternateRouteProps {
  supplierList: any[];
}

export const AlternateRouteFinder: React.FC<AlternateRouteProps> = ({ supplierList }) => {
  const [selectedSupplier, setSelectedSupplier] = useState(supplierList?.[0]?.id || '');
  const [routeData, setRouteData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const fetchAlternateRoutes = async (supplierId: string) => {
    if (!supplierId) {
      setRouteData(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/alternate-routes?supplierId=${supplierId}`);
      const json = await res.json();
      setRouteData(json.data);
    } catch (err) {
      console.error('Error fetching alternate routes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (supplierList && supplierList.length > 0) {
      const defaultId = supplierList[0].id;
      setSelectedSupplier(defaultId);
      fetchAlternateRoutes(defaultId);
    } else {
      setSelectedSupplier('');
      setRouteData(null);
    }
  }, [supplierList]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedSupplier(val);
    fetchAlternateRoutes(val);
  };

  const hasSuppliers = Boolean(supplierList && supplierList.length > 0);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Backup Supplier Route Finder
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
            Automatically finds backup factories in CognoDB when your main supplier fails.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Disrupted Node:
          </label>
          <select
            value={selectedSupplier}
            onChange={handleSelectChange}
            disabled={!hasSuppliers}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition disabled:opacity-50"
          >
            {hasSuppliers ? (
              supplierList.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name} ({sup.country || 'Global'})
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
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
            Executing Graph Path Finding in CognoDB...
          </p>
        </div>
      ) : hasSuppliers && routeData ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
                Disruption Target Node
              </span>
              <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                {routeData.failedSupplierName}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Target Component Impacted:{' '}
                <strong className="text-emerald-800 dark:text-emerald-300">{routeData.affectedComponent}</strong>
              </p>
            </div>

            <div className="flex items-center space-x-2 text-xs font-semibold bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-500/20">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{routeData.backupSuppliers?.length || 0} Alternate Route(s) Found</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routeData.backupSuppliers && routeData.backupSuppliers.length > 0 ? (
              routeData.backupSuppliers.map((backup: any, idx: number) => (
                <div
                  key={backup.supplierId || idx}
                  className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-emerald-500/40 transition duration-150"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                        Backup Route #{idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {backup.supplierName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{backup.country}</p>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                      Lead Time: {backup.leadTimeDays || 45} Days
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400">
                      <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Capacity: {backup.capacityAvailable?.toLocaleString() || '15,000'} units/mo</span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <span className="text-slate-500 dark:text-slate-400">Risk Score:</span>
                      <span
                        className={`font-bold ${
                          backup.riskRating < 4
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : backup.riskRating < 7
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {backup.riskRating}/10
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-8 text-center text-slate-500 italic bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-800">
                <AlertCircle className="w-6 h-6 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
                <p className="text-xs">
                  No immediate graph backup paths registered for this node in CognoDB.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-16 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Graph Database is Empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            There are no supplier nodes in the database to search for alternate routes. Click <strong>"Toggle / Seed Graph Data"</strong> in the top header bar to populate sample supply chain graph data or add custom nodes in the <strong>Graph Studio</strong> tab!
          </p>
        </div>
      )}

      {/* Concept Explanation Modal */}
      <ConceptModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Backup Supplier Route Finder"
        simpleExplanation="When your main supplier closes down, you need a backup plan. This tool searches the graph database to find other companies that can supply the same microchip or part."
        realLifeExample="When TSMC fails, this tool traverses the graph and discovers that Samsung Foundry in South Korea can supply a backup FPGA controller with a 90-day lead time."
        howToUseSteps={[
          'Select a disrupted supplier from the dropdown.',
          'Review the discovered backup routes.',
          'Compare lead time (days), capacity (units/mo), and risk score.'
        ]}
      />
    </div>
  );
};
