'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Database, Save, Link2, CheckCircle2 } from 'lucide-react';

interface GraphStudioProps {
  onGraphUpdated: () => void;
}

export const GraphStudio: React.FC<GraphStudioProps> = ({ onGraphUpdated }) => {
  const [nodeType, setNodeType] = useState<'Supplier' | 'Component' | 'Facility' | 'ProductLine'>('Supplier');
  const [nodeId, setNodeId] = useState('');
  const [nodeName, setNodeName] = useState('');
  const [extraProp1, setExtraProp1] = useState(''); // e.g., country, sku, location, revenue
  const [extraProp2, setExtraProp2] = useState(''); // e.g., riskRating, criticality, capacity

  // Relationship State
  const [fromNodeId, setFromNodeId] = useState('');
  const [toNodeId, setToNodeId] = useState('');
  const [relType, setRelType] = useState<'SUPPLIES' | 'USED_IN' | 'DELIVERED_TO' | 'BACKUP_FOR'>('SUPPLIES');

  // Status message
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      properties.singleSourced = true;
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
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Graph Entity & Relationship Management Studio (CRUD)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Live interactive openCypher CRUD controls. Custom entities instantly update the graph database, simulator algorithms, and topology maps.
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-full font-mono">
          openCypher MERGE / DETACH DELETE
        </span>
      </div>

      {msg && (
        <div className="p-3 bg-indigo-950/80 border border-indigo-800 rounded-xl text-xs text-indigo-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{msg}</span>
          </div>
          <button onClick={() => setMsg(null)} className="text-slate-400 hover:text-white">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Node CRUD Form */}
        <form onSubmit={handleCreateNode} className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            Upsert / Create Graph Node
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Entity Type:</label>
              <select
                value={nodeType}
                onChange={(e: any) => setNodeType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
              >
                <option value="Supplier">Supplier</option>
                <option value="Component">Component</option>
                <option value="Facility">Facility</option>
                <option value="ProductLine">ProductLine</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Node Unique ID:</label>
              <input
                type="text"
                placeholder="e.g. sup_nvidia, comp_h100"
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Entity Name:</label>
            <input
              type="text"
              placeholder="e.g. NVIDIA Chip Foundry, H100 GPU"
              value={nodeName}
              onChange={(e) => setNodeName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                {nodeType === 'Supplier' ? 'Country' : nodeType === 'Component' ? 'SKU' : nodeType === 'Facility' ? 'Facility Type' : 'Category'}
              </label>
              <input
                type="text"
                placeholder="e.g. USA / SKU-900"
                value={extraProp1}
                onChange={(e) => setExtraProp1(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                {nodeType === 'Supplier' ? 'Risk Rating (1-10)' : nodeType === 'Component' ? 'Criticality' : nodeType === 'Facility' ? 'Location' : 'Monthly Rev ($)'}
              </label>
              <input
                type="text"
                placeholder="e.g. 7.5 or 15000000"
                value={extraProp2}
                onChange={(e) => setExtraProp2(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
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
              className="px-3 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg text-xs font-bold transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Relationship CRUD Form */}
        <form onSubmit={handleCreateRelationship} className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Link2 className="w-4 h-4" />
            Connect Graph Relationship Edge
          </h3>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Source Node ID (From):</label>
            <input
              type="text"
              placeholder="e.g. sup_tsmc or comp_soc_ai"
              value={fromNodeId}
              onChange={(e) => setFromNodeId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Relationship Type:</label>
            <select
              value={relType}
              onChange={(e: any) => setRelType(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
            >
              <option value="SUPPLIES">SUPPLIES (Supplier ➔ Component/Supplier)</option>
              <option value="USED_IN">USED_IN (Component ➔ ProductLine)</option>
              <option value="DELIVERED_TO">DELIVERED_TO (Component ➔ Facility)</option>
              <option value="BACKUP_FOR">BACKUP_FOR (Supplier ➔ Supplier)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Target Node ID (To):</label>
            <input
              type="text"
              placeholder="e.g. comp_soc_ai or prod_titan_drone"
              value={toNodeId}
              onChange={(e) => setToNodeId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-md shadow-emerald-600/30"
          >
            Create Graph Relationship Edge
          </button>
        </form>
      </div>
    </div>
  );
};
