# CognoDB Cloud Graph Database Flagship Application Suite

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)

This repository contains **2 production-grade standalone graph applications** backed by **CognoDB Cloud** using **openCypher**. Each application addresses a real-world problem where graph databases genuinely outperform relational SQL databases.

---

## 📁 Repository Structure

```
.
├── projects/
│   ├── 1. resiligraph-ai/     # Autonomous Supply Chain Risk & Outage Blast Radius Simulator + CRUD Studio
│   └── 2. skillpath/          # Resume Parser, Career Skill-Gap Navigator & Role Requirement CRUD
└── README.md
```

---

## 🚀 Flagship Project 1: Resiligraph AI (Supply Chain Risk & Outage Simulator)

### 1. Overview & Domain
Designed for advanced manufacturing, microelectronics, and autonomous hardware enterprise operations (e.g., Apple, Tesla, or drone manufacturers).

### 2. Key Features & CRUD Studio
- **Multi-Hop Failure Blast Radius Simulation:** Evaluates 3-hop downstream impacts (`Supplier -> Component -> Facility -> ProductLine -> Revenue`) to quantify monthly revenue at risk during an outage.
- **Single-Point Bottleneck Discovery:** Uses Cypher degree centrality queries to find single-sourced components with high product dependency degree.
- **Alternate Route Discovery:** Discovers graph-connected backup suppliers using pathfinding (`MATCH (alt:Supplier)-[:BACKUP_FOR|SUPPLIES]->(c)`).
- **Interactive Graph Entity & Relationship CRUD Studio:** Live openCypher UI allowing users to dynamically create, edit, or delete Suppliers, Components, Facilities, ProductLines, and Relationships.

### 3. How to Run Locally
```bash
cd projects/resiligraph-ai
npm install
npm run seed  # Seeds CognoDB Cloud
npm run dev   # Opens http://localhost:3000
```

---

## 🚀 Flagship Project 2: SkillPath AI (Career Skill-Gap Navigator)

### 1. Overview & Domain
An EdTech & career navigation engine designed for job seekers and HR tech platforms.

### 2. Key Features & Resume Parser / CRUD Studio
- **Resume Parser & Skill Extractor:** Uploads / pastes candidate CVs, extracts keywords, normalizes skills, and updates candidate graph profile.
- **Manual Candidate Skill Tag Manager:** Allows candidates to add/remove skill tags dynamically.
- **Role Requirement CRUD Studio:** Allows recruiters or administrators to create new job roles, benchmark salaries, and add or delete required skills for any role.
- **Shortest Learning Path Discovery:** Calculates skill match % and executes openCypher `shortestPath` algorithms (`MATCH p = shortestPath((currentSkill)-[:PREREQUISITE_FOR|ENABLES*..5]->(targetSkill))`) to map prerequisite course chains.

### 3. How to Run Locally
```bash
cd projects/skillpath
npm install
npm run seed  # Seeds CognoDB Cloud
npm run build && npm start # Opens http://localhost:3000
```

---

## 🔑 Environment Setup for CognoDB Cloud

All projects read standard CognoDB Cloud credentials from `.env` or `.env.local`:

```env
COGNO_DB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNO_DB_USER=cognodb
COGNO_DB_PASSWORD=your-saved-cognodb-password
```

*(Note: Both projects include graceful fallback drivers—if database credentials are omitted or unreachable, they run smoothly in local demonstration mode using mock graph datasets!)*
