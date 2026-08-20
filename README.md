# CognoDB Cloud Graph Database Application Suite (4 Complete Standalone Projects)

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)

This repository contains **4 complete, production-grade standalone graph applications** backed by **CognoDB Cloud** using **openCypher**. Each project addresses a real-world problem where graph databases genuinely outperform relational SQL databases.

---

## 📁 Repository Structure & Projects Overview

```
.
├── projects/
│   ├── 1. resiligraph-ai/                 # Supply Chain Risk & Outage Blast Radius Simulator
│   ├── 2. cyclic-dependency-finder/      # Codebase AST Circular Dependency Detector (CLI + Web)
│   ├── 3. skillpath/                     # Career Skill-Gap Navigator & Shortest Learning Path
│   └── 4. cybersec-vulnerability-engine/ # Multi-Tier Package Vulnerability Blast Engine (CLI + Web)
└── README.md
```

---

## 🚀 Quick Summary of the 4 Standalone Projects

### Project 1: Resiligraph AI (Supply Chain Risk Engine)
- **Folder:** `projects/resiligraph-ai`
- **Domain:** High-Tech Hardware & Autonomous Supply Chains
- **What it does:** Simulates multi-hop supplier failure blast radius, detects single-source component bottlenecks using degree centrality, and discovers alternate supplier backup routes.
- **Stack:** Next.js 16, TypeScript, Tailwind CSS, CognoDB / Neo4j Driver.
- **How to Run:**
  ```bash
  cd projects/resiligraph-ai
  npm install
  npm run seed # Seeds CognoDB Cloud
  npm run dev  # Opens http://localhost:3000
  ```

---

### Project 2: Cyclic Dependency Finder (Developer Build Guard)
- **Folder:** `projects/cyclic-dependency-finder`
- **Domain:** Software Engineering & Code Base Quality / CI
- **What it does:** Scans JavaScript/TypeScript module import ASTs, detects circular dependency loops (`A -> B -> C -> A`) that break production builds using openCypher cycle detection (`MATCH path = (m:Module)-[:DEPENDS_ON*1..8]->(m)`), and displays interactive fix recommendations in a web dashboard.
- **Stack:** Node.js CLI (`npx check-cycles`), Light HTTP Dashboard, CognoDB Driver.
- **How to Run & Test:**
  ```bash
  cd projects/cyclic-dependency-finder
  npm install
  npx check-cycles   # Runs AST CLI scanner
  npm run seed       # Seeds CognoDB Cloud
  npm start          # Opens http://localhost:3001
  ```

---

### Project 3: SkillPath AI (Career Skill-Gap Navigator)
- **Folder:** `projects/skillpath`
- **Domain:** EdTech & Career Navigation
- **What it does:** Analyzes job-seeker skills against target career role requirements, calculates skill match %, and discovers the **shortest prerequisite learning path** using openCypher `shortestPath` algorithms.
- **Stack:** Next.js 16, TypeScript, Tailwind CSS, CognoDB Driver.
- **How to Run & Test:**
  ```bash
  cd projects/skillpath
  npm install
  npm run seed       # Seeds CognoDB Cloud
  npm run build && npm start # Opens http://localhost:3000
  ```

---

### Project 4: CyberSec Vulnerability Engine (Package Auditor)
- **Folder:** `projects/cybersec-vulnerability-engine`
- **Domain:** Cybersecurity & Open-Source Software Audit (Snyk / Dependabot style)
- **What it does:** Scans `package-lock.json` dependency trees, queries CognoDB Cloud for nested CVE security exploits, and shows production microservices exposed up to 6 hops deep.
- **Stack:** Node.js CLI (`npx scan-vulnerabilities`), Light HTTP Audit Dashboard, CognoDB Driver.
- **How to Run & Test:**
  ```bash
  cd projects/cybersec-vulnerability-engine
  npm install
  npx scan-vulnerabilities package-lock.json  # Runs CLI Scanner
  npm run seed                                # Seeds CognoDB Cloud
  npm start                                   # Opens http://localhost:3002
  ```

---

## 🔑 Environment Setup for CognoDB Cloud

All 4 projects read standard CognoDB Cloud credentials from `.env` or `.env.local`:

```env
COGNO_DB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNO_DB_USER=cognodb
COGNO_DB_PASSWORD=your-saved-cognodb-password
```

*(Note: All 4 projects include graceful fallback drivers—if database credentials are omitted or unreachable, they run smoothly in local demonstration mode using mock graph datasets!)*
