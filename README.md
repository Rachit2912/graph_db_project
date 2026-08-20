# Resiligraph AI — Autonomous Microelectronics Supply Chain Risk Engine

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js_16-black.svg)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS-38bdf8.svg)](https://tailwindcss.com/)

Resiligraph AI is a full-stack graph database application built on **CognoDB Cloud** using **openCypher** over the Bolt protocol. It models global microelectronics and autonomous aerospace supply chains to perform real-time **multi-hop failure blast radius simulation**, **single-source bottleneck discovery**, and **dynamic alternate route rerouting**.

---

## 1. Why a Graph Database? (CognoDB vs Relational SQL)

In a modern high-tech supply chain, products are not manufactured in isolation—they depend on complex, multi-tiered networks of suppliers, raw material refiners, component fabricators, and assembly facilities across the globe.

### The Problem with Relational Databases (SQL)
- **Exponential JOIN Overhead:** Answering questions like *"If TSMC's Taiwan foundry suffers an operational outage, which finished product lines are exposed and what is the monthly revenue at risk?"* requires querying dependencies 3 to 4 hops deep (`Supplier` $\rightarrow$ `Component` $\rightarrow$ `Sub-assembly` $\rightarrow$ `Facility` $\rightarrow$ `ProductLine`).
- In relational databases, this requires nested recursive CTEs or multi-table JOINs across 5+ tables. Query performance degrades exponentially ($O(N^k)$) as data size grows.
- Hardcoded foreign key relationships make schema changes (e.g. adding backup suppliers or sub-tier raw material suppliers) rigid and brittle.

### The CognoDB Advantage
- **Index-Free Adjacency:** CognoDB stores graph relationships as direct pointers between nodes. Traversing from a disrupted supplier node through multi-hop dependencies executes in constant time $O(1)$ per hop, regardless of total graph size.
- **Expressive openCypher Language:** Expressing variable-length multi-hop traversals takes a single readable Cypher query:
  ```cypher
  MATCH (s:Supplier {id: $supplierId})-[:SUPPLIES]->(c:Component)-[:USED_IN|DEPENDS_ON*1..3]->(p:ProductLine)
  RETURN s, c, p, sum(p.revenuePerMonth) AS totalRevenueExposed
  ```
- **Pattern Matching for Centrality & Rerouting:** Graph traversals effortlessly identify bottleneck components that have high product degree centrality but single-source supplier vulnerabilities.

---

## 2. Graph Data Model

The application models 4 core node entities and 5 typed relationships:

```
 (ASML:Supplier)
      │
  [SUPPLIES]
      ▼
  (TSMC:Supplier) ◀─── [BACKUP_FOR] ─── (Samsung:Supplier)
      │                                       │
  [SUPPLIES]                              [SUPPLIES]
      ▼                                       ▼
(Neural-X AI Chip:Component)         (FPGA Controller:Component)
      │                                       │
  [USED_IN]                               [USED_IN]
      ▼                                       ▼
(Titan Cargo Drone:ProductLine) ◀─────────────┘
      │
[DELIVERED_TO]
      ▼
(Gigafactory USA:Facility)
```

### Node Labels & Properties
1. **`Supplier`**: `id`, `name`, `country`, `riskRating` (1-10), `tier` (1-3), `leadTimeDays`
2. **`Component`**: `id`, `name`, `sku`, `category`, `criticality` (`CRITICAL`, `HIGH`, `MEDIUM`), `singleSourced` (Boolean), `unitCost`
3. **`Facility`**: `id`, `name`, `type` (`Assembly Plant`, `Distribution Center`, `Transit Port`), `location`, `capacity`
4. **`ProductLine`**: `id`, `name`, `revenuePerMonth`, `category`

### Relationship Types
- `(:Supplier)-[:SUPPLIES]->(:Component | :Supplier)`
- `(:Supplier)-[:BACKUP_FOR]->(:Supplier)`
- `(:Component)-[:USED_IN]->(:ProductLine)`
- `(:Component)-[:DEPENDS_ON]->(:Component)`
- `(:Component)-[:DELIVERED_TO]->(:Facility)`

---

## 3. Key Cypher Queries Explained

All database queries use **parameterized openCypher** via the official `neo4j-driver` (no string concatenation).

### 1. Multi-Hop Blast Radius Calculation (3-Hop Depth)
Traverses down from a failed supplier to identify affected components, downstream facilities, and exposed monthly revenue across product lines:
```cypher
MATCH (s:Supplier {id: $supplierId})
OPTIONAL MATCH (s)-[:SUPPLIES]->(c:Component)
OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON*1..3]->(p:ProductLine)
OPTIONAL MATCH (c)-[:DELIVERED_TO]->(f:Facility)

WITH s, collect(DISTINCT c) AS components, collect(DISTINCT p) AS products, collect(DISTINCT f) AS facilities

RETURN
  s.id AS supplierId,
  s.name AS supplierName,
  [comp IN components | { id: comp.id, name: comp.name, criticality: comp.criticality, singleSourced: comp.singleSourced }] AS affectedComponents,
  [fac IN facilities | { id: fac.id, name: fac.name, type: fac.type }] AS affectedFacilities,
  [prod IN products | { id: prod.id, name: prod.name, revenuePerMonth: prod.revenuePerMonth }] AS impactedProductLines,
  reduce(acc = 0, prod IN products | acc + coalesce(prod.revenuePerMonth, 0)) AS totalMonthlyRevenueAtRisk,
  size([comp IN components WHERE comp.singleSourced = true]) AS singleSourceVulnerabilitiesCount
```

### 2. Single-Point Bottleneck Discovery (Degree Centrality)
Identifies components that impact multiple revenue-generating products but rely on a single supplier:
```cypher
MATCH (c:Component)
OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(c)
OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON*1..2]->(p:ProductLine)

WITH c, collect(DISTINCT s) AS suppliers, collect(DISTINCT p) AS products,
     count(DISTINCT s) AS supplierCount, count(DISTINCT p) AS productCount

WHERE productCount > 0
RETURN
  c.id AS componentId,
  c.name AS componentName,
  c.criticality AS criticality,
  c.singleSourced AS singleSourced,
  supplierCount AS suppliersCount,
  productCount AS dependentProductsCount,
  reduce(acc = 0, p IN products | acc + coalesce(p.revenuePerMonth, 0)) AS totalRevenueExposed
ORDER BY totalRevenueExposed DESC, supplierCount ASC
```

### 3. Alternate Supplier Route Discovery (Path Finding)
Discovers graph-connected backup suppliers or sub-tier fabricators when a primary supplier fails:
```cypher
MATCH (s:Supplier {id: $supplierId})-[:SUPPLIES]->(c:Component)
MATCH (alt:Supplier)-[:SUPPLIES|BACKUP_FOR*1..2]->(c)
WHERE alt.id <> $supplierId
RETURN
  s.name AS failedSupplierName,
  c.name AS componentName,
  collect(DISTINCT {
    supplierId: alt.id,
    supplierName: alt.name,
    country: alt.country,
    riskRating: alt.riskRating,
    leadTimeDays: alt.leadTimeDays
  }) AS backupSuppliers
```

---

## 4. Getting Started & Setup

### Prerequisites
- Node.js v18+ and npm
- A free **CognoDB Cloud** instance (or Neo4j database)

### CognoDB Instance Provisioning
1. Sign up for a free CognoDB Cloud account at [https://console.cognodb.com/signup](https://console.cognodb.com/signup).
2. Create a free (`c0`) instance.
3. Note your connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and generated password for user `cognodb`.

### Local Installation & Environment Variables
1. Clone the repository:
   ```bash
   git clone https://github.com/Rachit2912/graph_db_project.git
   cd graph_db_project
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory:
   ```env
   COGNO_DB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
   COGNO_DB_USER=cognodb
   COGNO_DB_PASSWORD=your-saved-cognodb-password
   ```

### Seeding Data & Running the App
- **Seed CognoDB Cloud Database:**
  ```bash
  npm run seed
  ```
  *(Or click the **"Seed CognoDB"** button directly inside the web application UI!)*

- **Run Development Server:**
  ```bash
  npm run dev
  ```
  Open [http://localhost:3000](http://localhost:3000) in your browser.

- **Build for Production:**
  ```bash
  npm run build
  npm start
  ```

---

## 5. Graceful Fallback Mode

If CognoDB environment variables are omitted or the database instance is temporarily unreachable, **Resiligraph AI** automatically switches to an in-memory graph fallback driver. All multi-hop Cypher business logic continues to execute gracefully without crashing the UI.

---

## 6. Project Architecture

```
.
├── scripts/
│   └── seed.js                 # Standalone CognoDB graph seeding script
├── src/
│   ├── app/
│   │   ├── api/                # REST API endpoints querying CognoDB
│   │   │   ├── health/         # DB connection & health metrics
│   │   │   ├── blast-radius/   # Multi-hop blast radius Cypher runner
│   │   │   ├── bottlenecks/    # Degree centrality bottleneck finder
│   │   │   ├── alternate-routes/# Pathfinding rerouting Cypher query
│   │   │   ├── topology/       # Graph topology visualizer data endpoint
│   │   │   └── seed/           # Dynamic in-app database seeding endpoint
│   │   └── page.tsx            # Main application dashboard
│   ├── components/             # React & Tailwind UI components
│   │   ├── Header.tsx          # Navigation, status indicators & seed trigger
│   │   ├── BlastRadiusSimulator.tsx # 3-hop cascade disruption UI
│   │   ├── BottleneckAnalyzer.tsx   # Degree centrality table UI
│   │   ├── AlternateRouteFinder.tsx # Alternate supplier rerouting UI
│   │   └── TopologyVisualizer.tsx   # Interactive CognoDB graph map
│   └── lib/
│       ├── cypher.ts           # Parameterized openCypher queries
│       ├── neo4j.ts            # CognoDB / Neo4j driver connection wrapper
│       └── mockData.ts         # Fallback graph dataset & offline handlers
└── package.json
```
