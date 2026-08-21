'use client';

import React, { useState } from 'react';
import { GraduationCap, Compass, BookOpen, Target, CheckCircle2, AlertCircle, ArrowRight, Zap } from 'lucide-react';

export default function SkillPathPage() {
  const [selectedRole, setSelectedRole] = useState('role_mlops');
  const [candidateId, setCandidateId] = useState('cand_alex');

  const mockData = {
    targetRoleTitle: selectedRole === 'role_mlops' ? 'Senior MLOps & AI Infrastructure Engineer' : 'Full Stack Graph Engineer',
    avgSalaryUSD: selectedRole === 'role_mlops' ? 175000 : 155000,
    matchPercentage: selectedRole === 'role_mlops' ? 67 : 80,
    matchedSkillList: [
      { id: 'sk_python', name: 'Python Programming', category: 'Language' },
      { id: 'sk_docker', name: 'Docker Containerization', category: 'DevOps' },
      { id: 'sk_rest_api', name: 'REST & GraphQL APIs', category: 'Backend' },
      { id: 'sk_sql', name: 'Relational SQL', category: 'Database' }
    ],
    missingSkillList: [
      { id: 'sk_kubernetes', name: 'Kubernetes Orchestration', category: 'Infrastructure' },
      { id: 'sk_graph_db', name: 'CognoDB / openCypher Graph DB', category: 'Database' }
    ],
    shortestPathCourses: [
      {
        skill: 'Kubernetes Orchestration',
        prerequisites: ['Docker Containerization', 'Linux Systems', 'Kubernetes Orchestration'],
        course: { title: 'Production K8s Architecture & Helm', provider: 'Cloud Native Academy', durationHours: 18 }
      },
      {
        skill: 'CognoDB / openCypher Graph DB',
        prerequisites: ['Relational SQL', 'Graph Data Modeling', 'CognoDB / openCypher Graph DB'],
        course: { title: 'Mastering openCypher & CognoDB Graph Databases', provider: 'Wexa AI Learning', durationHours: 12 }
      }
    ]
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg shadow-emerald-600/20">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                SkillPath AI <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">CognoDB Graph Engine</span>
              </h1>
              <p className="text-xs text-slate-400">Career Skill-Gap Navigator & Shortest Learning Path Finder</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <span className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-medium">
              Candidate Profile: <strong>Alex Chen (Backend Dev)</strong>
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Role Selector Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Target Career Goal</span>
            <h2 className="text-lg font-bold text-white mt-1">{mockData.targetRoleTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Estimated Industry Avg Salary: <strong className="text-emerald-300">${mockData.avgSalaryUSD.toLocaleString()}/yr</strong></p>
          </div>

          <div className="flex items-center space-x-3">
            <label className="text-xs font-semibold text-slate-400">Switch Target Role:</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="role_mlops">Senior MLOps & AI Infrastructure Engineer</option>
              <option value="role_graph_eng">Full Stack Graph Engineer</option>
            </select>
          </div>
        </div>

        {/* Skill Gap & Match Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Match Score Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Skill Compatibility Score</span>
              <div className="flex items-baseline space-x-2 mt-4">
                <span className="text-5xl font-extrabold text-white">{mockData.matchPercentage}%</span>
                <span className="text-xs text-slate-400">Match</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 mt-4 overflow-hidden">
                <div className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full" style={{ width: `${mockData.matchPercentage}%` }} />
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
              ⚡ You are <strong>2 skills away</strong> from meeting 100% of the job requirements for this target role!
            </p>
          </div>

          {/* Acquired Skills */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Acquired Matching Skills ({mockData.matchedSkillList.length})
            </h3>
            <div className="space-y-2">
              {mockData.matchedSkillList.map((sk) => (
                <div key={sk.id} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{sk.name}</span>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full">{sk.category}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Missing Skills */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              Identified Skill Gaps ({mockData.missingSkillList.length})
            </h3>
            <div className="space-y-2">
              {mockData.missingSkillList.map((sk) => (
                <div key={sk.id} className="p-2.5 bg-rose-950/20 border border-rose-900/40 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{sk.name}</span>
                  <span className="text-[10px] px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full">Missing</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Graph Shortest Learning Path Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Graph-Discovered Shortest Prerequisite Learning Path
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Cypher graph algorithm (`MATCH p = shortestPath((currentSkill)-[:PREREQUISITE_FOR|ENABLES*..5]-&gt;(targetSkill))`) mapping the fastest path to bridge your gap.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockData.shortestPathCourses.map((item, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-amber-400">Gap #{idx + 1}: {item.skill}</span>
                  <span className="text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-medium">Shortest Graph Chain</span>
                </div>

                {/* Prerequisite Chain */}
                <div className="flex items-center space-x-2 text-xs font-mono bg-slate-900 p-3 rounded-lg border border-slate-800 overflow-x-auto">
                  {item.prerequisites.map((pre, pIdx) => (
                    <React.Fragment key={pIdx}>
                      <span className="text-slate-300 bg-slate-800 px-2 py-1 rounded whitespace-nowrap">{pre}</span>
                      {pIdx < item.prerequisites.length - 1 && <ArrowRight className="w-3 h-3 text-amber-400 shrink-0" />}
                    </React.Fragment>
                  ))}
                </div>

                {/* Course Recommendation */}
                <div className="bg-emerald-950/20 border border-emerald-900/40 p-4 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">Recommended Course</span>
                    <h4 className="font-bold text-white mt-0.5">{item.course.title}</h4>
                    <p className="text-slate-400 text-[11px] mt-0.5">{item.course.provider} · {item.course.durationHours} Hours</p>
                  </div>
                  <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold text-xs transition">
                    Enroll
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/40 text-slate-500 py-6 text-center text-xs">
        SkillPath AI — Career Skill-Gap Engine powered by <strong className="text-slate-300">CognoDB Cloud Graph Database</strong>
      </footer>
    </div>
  );
}
