'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Database, Link2, CheckCircle2, HelpCircle } from 'lucide-react';
import { ConceptModal } from '@/components/ConceptModal';

interface GraphStudioProps {
  onGraphUpdated: () => void;
}

export const GraphStudio: React.FC<GraphStudioProps> = ({ onGraphUpdated }) => {
  const [nodeType, setNodeType] = useState<'Supplier' | 'Component' | 'Facility' | 'ProductLine'>('Supplier');
  const [nodeId, setNodeId] = useState('');
  const [nodeName, setNodeName] = useState('');
  const [extraProp1, setExtraProp1] = useState('');
  const [extraProp2, setExtraProp2] = useState('');

  // Relationship State
  const [fromNodeId, setFromNodeId] = useState('');
  const [toNodeId, setToNodeId] = useState('');
  const [relType, setRelType] = useState<
    'SUPPLIES' | 'USED_IN' | 'REQUIRED_AT' | 'PRODUCES' | 'BACKUP_FOR' | 'SUPPLIES_EQUIPMENT_TO'
  >('SUPPLIES');

  // Status message & modal
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeId || !nodeName) return;

    setLoading(true);
    setMsg(null);

    const properties: any = { id: nodeId, name: nodeName };

    if (nodeType === 'Supplier') {
      properties.country = extraProp1 || 'Global';
      properties.riskRating = parseFloat(extraProp2) || 5.0;
    } else if (nodeType === 'Component') {
      properties.sku = extraProp1 || 'SKU-CUSTOM';
      properties.criticality = extraProp2 || 'CRITICAL';
    } else if (nodeType === 'Facility') {
      properties.type = extraProp1 || 'Assembly Plant';
      properties.location = extraProp2 || 'HQ';
    } else if (nodeType === 'ProductLine') {
      properties.category = extraProp1 || 'Aviation';
      properties.revenuePerMonth = parseFloat(extraProp2) || 5000000;
    }

    try {
      const res = await fetch('/api/nodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: nodeId, label: nodeType, properties }),
      });
      const json = await res.json();
      if (json.success) {
        setMsg(`Node "${nodeName}" (${nodeType}) saved to CognoDB!`);
        setNodeId('');
        setNodeName('');
        setExtraProp1('');
        setExtraProp2('');
        onGraphUpdated();
      }
    } catch (err) {
      setMsg('Failed to save node.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRelationship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromNodeId || !toNodeId) return;

    setLoading(true);
    setMsg(null);

    try {
      const res = await fetch('/api/relationships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromId: fromNodeId, toId: toNodeId, type: relType }),
      });
      const json = await res.json();
      if (json.success) {
        setMsg(`Relationship ${relType} created between ${fromNodeId} ➔ ${toNodeId}!`);
        setFromNodeId('');
        setToNodeId('');
        onGraphUpdated();
      }
    } catch (err) {
      setMsg('Failed to create relationship.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNode = async () => {
    if (!nodeId) return;
    setLoading(true);
    setMsg(null);

    try {
      const res = await fetch(`/api/nodes?id=${nodeId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setMsg(`Node "${nodeId}" deleted from CognoDB graph.`);
        setNodeId('');
        onGraphUpdated();
      }
    } catch (err) {
      setMsg('Failed to delete node.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-6 transition-colors">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Graph Studio & Custom Entity CRUD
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
            Add your own suppliers, microchips, factories, and products to customize your company's graph database.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{msg}</span>
          </div>
          <button onClick={() => setMsg(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Node CRUD Form */}
        <form onSubmit={handleCreateNode} className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            Add / Update Graph Entity Node
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Entity Type:</label>
              <select
                value={nodeType}
                onChange={(e: any) => setNodeType(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
              >
                <option value="Supplier">Supplier</option>
                <option value="Component">Component</option>
                <option value="Facility">Facility</option>
                <option value="ProductLine">ProductLine</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Node Unique ID:</label>
              <input
                type="text"
                placeholder="e.g. sup_intel, comp_i9"
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Entity Name:</label>
            <input
              type="text"
              placeholder="e.g. Intel Chip Foundry, Core i9 Processor"
              value={nodeName}
              onChange={(e) => setNodeName(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                {nodeType === 'Supplier' ? 'Country' : nodeType === 'Component' ? 'SKU' : nodeType === 'Facility' ? 'Facility Type' : 'Category'}
              </label>
              <input
                type="text"
                placeholder="e.g. USA / SKU-900"
                value={extraProp1}
                onChange={(e) => setExtraProp1(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                {nodeType === 'Supplier' ? 'Risk Rating (1-10)' : nodeType === 'Component' ? 'Criticality' : nodeType === 'Facility' ? 'Location' : 'Monthly Rev ($)'}
              </label>
              <input
                type="text"
                placeholder="e.g. 7.5 or 15000000"
                value={extraProp2}
                onChange={(e) => setExtraProp2(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition shadow-md shadow-indigo-600/30"
            >
              Save Node to CognoDB
            </button>
            <button
              type="button"
              onClick={handleDeleteNode}
              disabled={loading || !nodeId}
              className="px-3 py-2 bg-rose-100 dark:bg-rose-950/60 hover:bg-rose-200 dark:hover:bg-rose-900 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 rounded-lg text-xs font-bold transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Relationship CRUD Form */}
        <form onSubmit={handleCreateRelationship} className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Link2 className="w-4 h-4" />
            Connect Graph Line Edge
          </h3>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Source Node ID (From):</label>
            <input
              type="text"
              placeholder="e.g. sup_tsmc"
              value={fromNodeId}
              onChange={(e) => setFromNodeId(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Relationship Type:</label>
            <select
              value={relType}
              onChange={(e: any) => setRelType(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
            >
              <option value="SUPPLIES">SUPPLIES (Supplier ➔ Component)</option>
              <option value="USED_IN">USED_IN (Component ➔ ProductLine)</option>
              <option value="REQUIRED_AT">REQUIRED_AT (Component ➔ Facility)</option>
              <option value="PRODUCES">PRODUCES (Facility ➔ ProductLine)</option>
              <option value="BACKUP_FOR">BACKUP_FOR (Supplier ➔ Supplier)</option>
              <option value="SUPPLIES_EQUIPMENT_TO">SUPPLIES_EQUIPMENT_TO (Supplier ➔ Supplier)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Target Node ID (To):</label>
            <input
              type="text"
              placeholder="e.g. comp_soc_ai"
              value={toNodeId}
              onChange={(e) => setToNodeId(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs rounded-lg p-2 font-medium"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-md shadow-emerald-600/30"
          >
            Create Graph Line Edge
          </button>
        </form>
      </div>

      {/* Concept Explanation Modal */}
      <ConceptModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Graph Studio & Custom Entity CRUD"
        simpleExplanation="CRUD stands for Create, Read, Update, Delete. This tab gives you full control to add your own real company suppliers, microchips, factories, and drones to the graph database!"
        realLifeExample="You can add a new supplier 'Intel Foundry' with Node ID 'sup_intel', then connect it to 'comp_soc_ai' using the SUPPLIES relationship line!"
        howToUseSteps={[
          'Fill out the "Add / Update Graph Entity Node" form to add new suppliers or parts.',
          'Fill out the "Connect Graph Line Edge" form using Node IDs from the Topology Map tab to connect them together.',
          'Go back to the Simulator tabs to see your custom nodes immediately working in live outage simulations!'
        ]}
      />
    </div>
  );
};
