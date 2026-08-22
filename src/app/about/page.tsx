'use client';

import React from 'react';
import Link from 'next/link';
import { Network, Database, ArrowLeft, Server, Layers } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <Network className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">GraphResilience AI</h1>
              <p className="text-xs text-slate-400">About Us & Graph Database Architecture</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="https://drive.google.com/file/d/1VhFBxXl1o3cCcpNIpGkBcobj6Ewfes9i/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-md shadow-emerald-600/30"
            >
              <span>▶ Watch Product Demo</span>
            </a>

            <Link
              href="/"
              className="flex items-center space-x-2 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-md shadow-indigo-600/30"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Main Studio</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {/* Hero Banner */}
        <section className="text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold uppercase tracking-wider">
              Powered by CognoDB Cloud & openCypher
            </span>
            <a
              href="https://drive.google.com/file/d/1VhFBxXl1o3cCcpNIpGkBcobj6Ewfes9i/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 font-semibold transition"
            >
              ▶ Watch Product Demo
            </a>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
            Why Graph Databases Beat Relational SQL for Supply Chain Risk
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Modern hardware supply chains are not flat tables—they are deeply interconnected networks of suppliers, raw material refiners, component fabricators, and assembly plants spread across the world.
          </p>
        </section>

        {/* SQL vs CognoDB Comparison Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Relational Drawbacks */}
          <div className="bg-slate-900 border border-rose-900/40 rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-2 text-rose-400">
              <Server className="w-5 h-5" />
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                Relational Databases (SQL)
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Evaluating multi-tier supplier disruptions in SQL requires joining 5+ relational tables (`Suppliers`, `Components`, `Assembly Plants`, `Product Lines`). As dependency depth grows, SQL performance degrades exponentially ($O(N^k)$) due to costly recursive table JOINs.
            </p>
          </div>

          {/* CognoDB Advantage */}
          <div className="bg-slate-900 border border-emerald-900/40 rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Database className="w-5 h-5" />
              <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">
                CognoDB Graph Advantage
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              CognoDB stores relationships as first-class physical pointers between nodes (Index-Free Adjacency). Multi-hop openCypher traversals like <code className="text-emerald-300 font-mono">MATCH (s:Supplier)-[:SUPPLIES*1..3]-&gt;(p:ProductLine)</code> execute in constant time $O(1)$ per edge, regardless of total database size!
            </p>
          </div>
        </section>

        {/* Core Architecture Cards */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Graph Data Model Entities & Relationships
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30">
              <span className="font-bold text-amber-400 block mb-1">Supplier Node</span>
              <p className="text-slate-400 text-[11px]">TSMC, ASML, Sony, Bosch, Samsung. Properties: country, riskRating, tier, leadTimeDays.</p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30">
              <span className="font-bold text-indigo-400 block mb-1">Component Node</span>
              <p className="text-slate-400 text-[11px]">Neural-X AI Chip, Solid-State LiDAR, 6-Axis IMU. Properties: sku, criticality (single-sourced is dynamically derived).</p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30">
              <span className="font-bold text-emerald-400 block mb-1">Facility Node</span>
              <p className="text-slate-400 text-[11px]">AeroTech Gigafactory USA, Rotterdam Hub. Properties: type, location, capacity.</p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-rose-500/30">
              <span className="font-bold text-rose-400 block mb-1">ProductLine Node</span>
              <p className="text-slate-400 text-[11px]">Titan Heavy Drone, Sentinel Recon Drone. Properties: revenuePerMonth, category.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
