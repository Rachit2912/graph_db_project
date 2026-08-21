'use client';

import React, { useState } from 'react';
import {
  Compass,
  FileText,
  Plus,
  Trash2,
  Zap,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Settings,
  Edit3,
  Upload,
} from 'lucide-react';

export default function SkillPathPage() {
  const [activeTab, setActiveTab] = useState<'navigator' | 'resume' | 'role_crud'>('navigator');

  // Candidate Acquired Skills
  const [candidateSkills, setCandidateSkills] = useState<
    Array<{ id: string; name: string; category: string }>
  >([
    { id: 'sk_python', name: 'Python Programming', category: 'Language' },
    { id: 'sk_docker', name: 'Docker Containerization', category: 'DevOps' },
    { id: 'sk_rest_api', name: 'REST & GraphQL APIs', category: 'Backend' },
    { id: 'sk_sql', name: 'Relational SQL', category: 'Database' },
  ]);

  // Target Roles & Skill Requirements
  const [targetRoles, setTargetRoles] = useState<any[]>([
    {
      id: 'role_mlops',
      title: 'Senior MLOps & AI Infrastructure Engineer',
      avgSalaryUSD: 175000,
      requiredSkills: [
        { id: 'sk_python', name: 'Python Programming', category: 'Language' },
        { id: 'sk_docker', name: 'Docker Containerization', category: 'DevOps' },
        { id: 'sk_rest_api', name: 'REST & GraphQL APIs', category: 'Backend' },
        { id: 'sk_sql', name: 'Relational SQL', category: 'Database' },
        { id: 'sk_kubernetes', name: 'Kubernetes Orchestration', category: 'Infrastructure' },
        { id: 'sk_graph_db', name: 'CognoDB / openCypher Graph DB', category: 'Database' },
      ],
    },
    {
      id: 'role_graph_eng',
      title: 'Full Stack Graph Engineer',
      avgSalaryUSD: 155000,
      requiredSkills: [
        { id: 'sk_python', name: 'Python Programming', category: 'Language' },
        { id: 'sk_react', name: 'React / Next.js Frontend', category: 'Frontend' },
        { id: 'sk_graph_db', name: 'CognoDB / openCypher Graph DB', category: 'Database' },
      ],
    },
  ]);

  const [selectedRoleId, setSelectedRoleId] = useState('role_mlops');

  // Resume uploader / text parser state
  const [resumeText, setResumeText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseMsg, setParseMsg] = useState<string | null>(null);

  // Manual skill add state
  const [manualSkillName, setManualSkillName] = useState('');
  const [manualSkillCategory, setManualSkillCategory] = useState('Language');

  // Role CRUD state
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newRoleSalary, setNewRoleSalary] = useState('');
  const [roleSkillToConnect, setRoleSkillToConnect] = useState('');

  // Selected Role Data
  const currentRole = targetRoles.find((r) => r.id === selectedRoleId) || targetRoles[0];

  // Calculate Match %
  const matchedSkillList = currentRole.requiredSkills.filter((req: any) =>
    candidateSkills.some((cand) => cand.id === req.id || cand.name === req.name)
  );

  const missingSkillList = currentRole.requiredSkills.filter(
    (req: any) => !candidateSkills.some((cand) => cand.id === req.id || cand.name === req.name)
  );

  const matchPercentage = Math.round(
    (matchedSkillList.length / (currentRole.requiredSkills.length || 1)) * 100
  );

  // Resume Parsing Handler
  const handleParseResume = async () => {
    if (!resumeText) return;
    setParsing(true);
    setParseMsg(null);

    try {
      const res = await fetch('/api/parse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: 'cand_alex', resumeText }),
      });
      const json = await res.json();
      if (json.extractedSkills) {
        // Merge extracted skills avoiding duplicates
        const updated = [...candidateSkills];
        json.extractedSkills.forEach((sk: any) => {
          if (!updated.some((item) => item.id === sk.id || item.name === sk.name)) {
            updated.push(sk);
          }
        });
        setCandidateSkills(updated);
        setParseMsg(
          `Resume parsed! Extracted ${json.extractedSkills.length} normalized skills and updated graph profile.`
        );
      }
    } catch (err) {
      setParseMsg('Failed to parse resume.');
    } finally {
      setParsing(false);
    }
  };

  // Add Manual Skill to Candidate
  const handleAddCandidateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSkillName) return;

    const newSk = {
      id: `sk_${manualSkillName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: manualSkillName,
      category: manualSkillCategory,
    };

    setCandidateSkills((prev) => [...prev, newSk]);
    setManualSkillName('');
  };

  // Remove Skill from Candidate
  const handleRemoveCandidateSkill = (skillId: string) => {
    setCandidateSkills((prev) => prev.filter((s) => s.id !== skillId));
  };

  // Role CRUD Handlers
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle) return;

    const newId = `role_${newRoleTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const newRoleObj = {
      id: newId,
      title: newRoleTitle,
      avgSalaryUSD: parseFloat(newRoleSalary) || 140000,
      requiredSkills: [],
    };

    setTargetRoles((prev) => [...prev, newRoleObj]);
    setSelectedRoleId(newId);

    try {
      await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CREATE_ROLE',
          roleId: newId,
          roleTitle: newRoleTitle,
          avgSalaryUSD: newRoleSalary,
        }),
      });
    } catch (e) {}

    setNewRoleTitle('');
    setNewRoleSalary('');
  };

  // Add Skill Requirement to Selected Role
  const handleAddRoleSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleSkillToConnect) return;

    const skObj = {
      id: `sk_${roleSkillToConnect.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: roleSkillToConnect,
      category: 'Specialization',
    };

    setTargetRoles((prev) =>
      prev.map((r) => {
        if (r.id === selectedRoleId) {
          return {
            ...r,
            requiredSkills: [...r.requiredSkills, skObj],
          };
        }
        return r;
      })
    );

    try {
      await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ADD_REQUIRED_SKILL',
          roleId: selectedRoleId,
          skillId: skObj.id,
          skillName: skObj.name,
          skillCategory: skObj.category,
        }),
      });
    } catch (e) {}

    setRoleSkillToConnect('');
  };

  // Remove Skill Requirement from Role
  const handleRemoveRoleSkill = async (roleId: string, skillId: string) => {
    setTargetRoles((prev) =>
      prev.map((r) => {
        if (r.id === roleId) {
          return {
            ...r,
            requiredSkills: r.requiredSkills.filter((sk: any) => sk.id !== skillId),
          };
        }
        return r;
      })
    );

    try {
      await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'REMOVE_REQUIRED_SKILL',
          roleId,
          skillId,
        }),
      });
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg shadow-emerald-600/20">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                SkillPath AI{' '}
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  CognoDB Graph Engine
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Resume Parser, Skill-Gap Navigator & Role Requirements Manager
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <span className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 font-medium">
              Candidate Profile: <strong>Alex Chen</strong> ({candidateSkills.length} Skills)
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab('navigator')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'navigator'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>Skill-Gap Navigator</span>
          </button>

          <button
            onClick={() => setActiveTab('resume')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'resume'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Resume Parser & Skill Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('role_crud')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'role_crud'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Settings className="w-4 h-4 text-indigo-400" />
            <span>Role & Requirements CRUD Studio</span>
          </button>
        </div>

        {/* TAB 1: Skill-Gap Navigator */}
        {activeTab === 'navigator' && (
          <div className="space-y-8">
            {/* Target Role Selector */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Target Career Goal
                </span>
                <h2 className="text-lg font-bold text-white mt-1">{currentRole.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Avg Salary:{' '}
                  <strong className="text-emerald-300">
                    ${(currentRole.avgSalaryUSD || 150000).toLocaleString()}/yr
                  </strong>
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <label className="text-xs font-semibold text-slate-400">Select Role:</label>
                <select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {targetRoles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Match Metrics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Role Match Score
                  </span>
                  <div className="flex items-baseline space-x-2 mt-4">
                    <span className="text-5xl font-extrabold text-white">{matchPercentage}%</span>
                    <span className="text-xs text-slate-400">Match</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-3 mt-4 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full"
                      style={{ width: `${matchPercentage}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  ⚡ You have <strong>{missingSkillList.length} skill gap(s)</strong> remaining to
                  achieve 100% readiness for this role!
                </p>
              </div>

              {/* Acquired Skills */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Acquired Matching Skills ({matchedSkillList.length})
                </h3>
                <div className="space-y-2">
                  {matchedSkillList.map((sk: any) => (
                    <div
                      key={sk.id}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-200">{sk.name}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full">
                        {sk.category || 'Skill'}
                      </span>
                    </div>
                  ))}
                  {matchedSkillList.length === 0 && (
                    <p className="text-xs text-slate-500 italic py-2">
                      No matching skills found in candidate profile.
                    </p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  Identified Skill Gaps ({missingSkillList.length})
                </h3>
                <div className="space-y-2">
                  {missingSkillList.map((sk: any) => (
                    <div
                      key={sk.id}
                      className="p-2.5 bg-rose-950/20 border border-rose-900/40 rounded-xl flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-200">{sk.name}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full">
                        Missing
                      </span>
                    </div>
                  ))}
                  {missingSkillList.length === 0 && (
                    <p className="text-xs text-emerald-400 font-semibold py-2">
                      🎉 Perfect 100% Skill Match! You qualify for this target role.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Shortest Learning Path */}
            {missingSkillList.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-400" />
                    Shortest Prerequisite Learning Path
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cypher graph query mapping prerequisite chains and course recommendations in
                    CognoDB.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {missingSkillList.map((sk: any, idx: number) => (
                    <div
                      key={sk.id}
                      className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-amber-400">Missing Target: {sk.name}</span>
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20">
                          Recommended Course
                        </span>
                      </div>
                      <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg text-xs flex justify-between items-center">
                        <div>
                          <p className="font-bold text-white">Mastering {sk.name}</p>
                          <p className="text-slate-400 text-[11px] mt-0.5">
                            Wexa AI Learning · 12 Hours
                          </p>
                        </div>
                        <button className="px-3 py-1 bg-emerald-600 text-white font-bold rounded text-xs hover:bg-emerald-500">
                          Enroll
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Resume Parser & Manual Skill Editor */}
        {activeTab === 'resume' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Resume Upload / Paste */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  Resume Skill Extractor & Parser
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Paste resume text to automatically extract and normalize skills into your CognoDB
                  graph profile.
                </p>
              </div>

              {parseMsg && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{parseMsg}</span>
                </div>
              )}

              <textarea
                rows={6}
                placeholder="Paste candidate resume text or CV here... (e.g., Experienced Backend Developer proficient in Python, Docker, PostgreSQL, REST APIs, and Kubernetes...)"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-3 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />

              <button
                onClick={handleParseResume}
                disabled={parsing || !resumeText}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>{parsing ? 'Parsing Resume Skills...' : 'Extract & Normalize Resume Skills'}</span>
              </button>
            </div>

            {/* Candidate Skill Management */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-emerald-400" />
                  Candidate Profile Skill Tags ({candidateSkills.length})
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Add or remove candidate skills manually to customize your profile.
                </p>
              </div>

              {/* Manual Add Skill Form */}
              <form onSubmit={handleAddCandidateSkill} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. GraphQL, AWS, Go"
                  value={manualSkillName}
                  onChange={(e) => setManualSkillName(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2.5"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl"
                >
                  Add
                </button>
              </form>

              {/* Skill Tags Grid */}
              <div className="flex flex-wrap gap-2 pt-2">
                {candidateSkills.map((sk) => (
                  <span
                    key={sk.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl font-medium"
                  >
                    <span>{sk.name}</span>
                    <button
                      onClick={() => handleRemoveCandidateSkill(sk.id)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Role & Required Skills CRUD Studio */}
        {activeTab === 'role_crud' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Create New Target Role */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-400" />
                  Create Target Job Role
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Add a new job title and salary benchmark to the CognoDB role taxonomy.
                </p>
              </div>

              <form onSubmit={handleCreateRole} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Role Title:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Autonomous Systems Lead Engineer"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2.5"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Average Salary ($ USD):
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 185000"
                    value={newRoleSalary}
                    onChange={(e) => setNewRoleSalary(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2.5"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30"
                >
                  Create Target Role
                </button>
              </form>
            </div>

            {/* Manage Required Skills for Selected Role */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-emerald-400" />
                  Role Skill Requirement CRUD ({currentRole.title})
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Connect or remove required skills for this role in CognoDB.
                </p>
              </div>

              {/* Add Skill to Role */}
              <form onSubmit={handleAddRoleSkill} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Terraform, PyTorch"
                  value={roleSkillToConnect}
                  onChange={(e) => setRoleSkillToConnect(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2.5"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl"
                >
                  Add Required Skill
                </button>
              </form>

              {/* Current Role Skill Requirements List */}
              <div className="space-y-2 pt-2">
                {currentRole.requiredSkills.map((sk: any) => (
                  <div
                    key={sk.id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-200">{sk.name}</span>
                    <button
                      onClick={() => handleRemoveRoleSkill(currentRole.id, sk.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Remove skill from role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 text-slate-500 py-6 text-center text-xs">
        SkillPath AI — Career Skill-Gap Engine powered by{' '}
        <strong className="text-slate-300">CognoDB Cloud Graph Database</strong>
      </footer>
    </div>
  );
}
