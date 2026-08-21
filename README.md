# GraphResilience AI — Interactive Supply Chain Risk Studio

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js_16-black.svg)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS-38bdf8.svg)](https://tailwindcss.com/)

**GraphResilience AI** is an enterprise supply chain risk management application built on **CognoDB Cloud** using **openCypher** over the Bolt protocol.

It models microelectronics and autonomous hardware supply networks to perform real-time **multi-hop failure blast radius simulation**, **single-source bottleneck discovery**, **dynamic backup route discovery**, and **live graph entity/relationship CRUD management**.

---

## 1. Simple Domain Primer for Developers

If you are unfamiliar with supply chains, think of a modern tech company (like Apple or a drone manufacturer) as a big puzzle:

```
[TSMC Factory in Taiwan] ──(SUPPLIES)──> [Neural-X AI Chip] ──(USED_IN)──> [Titan Heavy Cargo Drone]
```

- **Node Entities:**
  - **`Supplier`**: Companies making raw materials or chips (e.g., TSMC, Sony, Bosch).
  - **`Component`**: Individual parts (e.g., AI Flight Chip, LiDAR Sensor, Battery Cell).
  - **`Facility`**: Factories or ports assembling or storing parts (e.g., AeroTech Gigafactory USA).
  - **`ProductLine`**: Finished products sold for revenue (e.g., Titan Cargo Drone @ $8.5M/mo).

- **Relationships:**
  - `(:Supplier)-[:SUPPLIES]->(:Component)`
  - `(:Component)-[:USED_IN]->(:ProductLine)`
  - `(:Component)-[:DELIVERED_TO]->(:Facility)`
  - `(:Supplier)-[:BACKUP_FOR]->(:Supplier)`

---

## 2. Why a Graph Database? (CognoDB vs Relational SQL)

### The Problem with Relational SQL
Answering *"If TSMC shuts down due to an earthquake, which finished products are impacted and how much monthly revenue is lost?"* requires querying dependencies 3 hops deep. In relational SQL, this requires multi-table JOINs or recursive CTEs (`WITH RECURSIVE`). Query performance degrades exponentially ($O(N^k)$) as data grows.

### The CognoDB Advantage
CognoDB stores relationships as physical pointers between nodes (**Index-Free Adjacency**). Traversing multi-hop chains executes in constant time $O(1)$ per edge, taking milliseconds regardless of database size:

```cypher
MATCH (s:Supplier {id: $supplierId})-[:SUPPLIES]->(c:Component)-[:USED_IN|DEPENDS_ON*1..3]->(p:ProductLine)
RETURN s.name, c.name, p.name, reduce(acc = 0, prod IN collect(p) | acc + prod.revenuePerMonth) AS revenueExposed
```

---

## 3. Key Cypher Queries Explained

All queries use **parameterized openCypher** via the official `neo4j-driver` (no string concatenation).

1. **Multi-Hop Failure Blast Radius Calculation:**
   Traverses 3 hops down from a supplier to compute affected parts, factories, and monthly revenue at risk.
2. **Single-Point Bottleneck Centrality:**
   Runs degree centrality queries to find critical parts that multiple products depend on, but only 1 supplier manufactures.
3. **Backup Supplier Route Finder:**
   Finds alternate fallback paths (`MATCH (alt:Supplier)-[:BACKUP_FOR|SUPPLIES*1..2]->(c)`).
4. **Live Graph CRUD Studio:**
   Uses openCypher `MERGE` and `DETACH DELETE` to allow users to add/edit/delete custom suppliers, components, facilities, and relationship lines live.

---

## 4. Setup & Running Locally

### Prerequisites
- Node.js v18+ and npm
- A free **CognoDB Cloud** database instance (or Neo4j instance)

### Environment Variables
Create a `.env.local` file in the root directory:
```env
COGNO_DB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNO_DB_USER=cognodb
COGNO_DB_PASSWORD=your-saved-cognodb-password
```

*(Note: If database credentials are omitted or unreachable, the app automatically runs in demonstration mode using local fallback graph datasets!)*

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

- Click **"Toggle / Seed Graph Data"** in the top header to seed or clear test graph data in CognoDB Cloud!
- Click **"How this works?"** next to any feature title for a simple, 5-year-old explanation and step-by-step guide.
- Click **"About Us & Tech"** in the header to view the architecture breakdown.
