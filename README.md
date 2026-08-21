# GraphResilience AI — Interactive Supply Chain Risk Studio

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js_16-black.svg)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS-38bdf8.svg)](https://tailwindcss.com/)

**GraphResilience AI** is an enterprise supply chain risk management application built on **CognoDB Cloud** using **openCypher** over the Bolt protocol (Bolt 5.0–5.4).

It models microelectronics and autonomous hardware supply networks to perform real-time **multi-hop failure blast radius simulation**, **single-source bottleneck discovery**, **dynamic backup route discovery**, and **live graph entity/relationship CRUD management**.

---

## 1. Simple Domain Primer for Developers

If you are unfamiliar with supply chains, think of a modern tech company (like Apple, Tesla, or a drone manufacturer) as a connected graph of parts and factories:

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
Answering *"If TSMC shuts down due to an earthquake, which finished products are impacted and how much monthly revenue is lost?"* requires querying dependencies 3 hops deep. In relational SQL, this requires joining 4+ tables (`Suppliers`, `Components`, `Facilities`, `Products`) or recursive CTEs (`WITH RECURSIVE`). Query performance degrades exponentially ($O(N^k)$) as dependency depth grows.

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

### Setup CognoDB Cloud Instance
1. Go to [https://console.cognodb.com/signup](https://console.cognodb.com/signup) and create a free account (no credit card required).
2. Create a free (c0) instance from the console.
3. Copy the Bolt connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and saved password for user `cognodb`.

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

- Click **"Toggle / Seed Graph Data"** in the top header to seed or remove sample test graph data in CognoDB Cloud!
- Click **"Clear All DB"** to wipe all nodes and relationships.
- Click **"How this works?"** next to any feature title for a simple, 5-year-old explanation and step-by-step guide.
- Click **"About Us & Tech"** in the header to view the graph architecture breakdown vs SQL JOINs.

---

## 5. Step-by-Step Manual Testing Guide (Testing from an Empty DB)

This step-by-step tutorial demonstrates how the graph database interconnects and works from scratch **without using pre-seeded data**.

### Initial Preparation
1. Open the app at [http://localhost:3000](http://localhost:3000).
2. Click **"Clear All DB"** in the top header bar. You should see `Total Nodes in DB: 0` and `Total Relationships in DB: 0`.

---

### Step 1: Add a Supplier (`rachit-pcbs`)
Let's pretend we are a specialized circuit board supplier named **"rachit-pcbs"**.

1. Navigate to the **Graph Studio & Custom Entity CRUD** tab.
2. Under **"Add / Update Graph Entity Node"**:
   - **Entity Type:** `Supplier`
   - **Node Unique ID:** `sup_rachit`
   - **Entity Name:** `rachit-pcbs`
   - **Country:** `India`
   - **Risk Rating:** `2.5`
3. Click **Save Node to CognoDB**.
4. *Verification:* The Total Nodes in DB increases to 1.

---

### Step 2: Add Components Sourced by `rachit-pcbs`
Now, let's create 2 microelectronics components that `rachit-pcbs` manufactures:

1. **Component 1 (Ultra-High Speed PCB Controller):**
   - **Entity Type:** `Component`
   - **Node Unique ID:** `comp_pcb_v1`
   - **Entity Name:** `Ultra-High Speed PCB Controller`
   - **SKU:** `SKU-PCB-99`
   - **Criticality:** `CRITICAL`
   - Click **Save Node to CognoDB**.

2. **Component 2 (Power Distribution Board):**
   - **Entity Type:** `Component`
   - **Node Unique ID:** `comp_power_pdb`
   - **Entity Name:** `Power Distribution Board`
   - **SKU:** `SKU-PDB-100`
   - **Criticality:** `MEDIUM`
   - Click **Save Node to CognoDB**.

---

### Step 3: Add an Assembly Plant & Finished Product Line
Now create a factory and a finished drone product line:

1. **Assembly Facility:**
   - **Entity Type:** `Facility`
   - **Node Unique ID:** `fac_mumbai`
   - **Entity Name:** `Mumbai Robotics Gigafactory`
   - **Facility Type:** `Assembly Plant`
   - **Location:** `Mumbai, India`
   - Click **Save Node to CognoDB**.

2. **Finished Product Line:**
   - **Entity Type:** `ProductLine`
   - **Node Unique ID:** `prod_agri_drone`
   - **Entity Name:** `AgriSpray Precision Drone`
   - **Category:** `Agriculture`
   - **Monthly Rev ($):** `5000000` ($5,000,000 / month)
   - Click **Save Node to CognoDB**.

---

### Step 4: Connect Graph Line Edges
Now connect these nodes together using graph relationships:

1. Connect Supplier ➔ Component 1:
   - **Source Node ID (From):** `sup_rachit`
   - **Relationship Type:** `SUPPLIES`
   - **Target Node ID (To):** `comp_pcb_v1`
   - Click **Create Graph Line Edge**.

2. Connect Component 1 ➔ Product Line:
   - **Source Node ID (From):** `comp_pcb_v1`
   - **Relationship Type:** `USED_IN`
   - **Target Node ID (To):** `prod_agri_drone`
   - Click **Create Graph Line Edge**.

3. Connect Component 1 ➔ Assembly Facility:
   - **Source Node ID (From):** `comp_pcb_v1`
   - **Relationship Type:** `DELIVERED_TO`
   - **Target Node ID (To):** `fac_mumbai`
   - Click **Create Graph Line Edge**.

---

### Step 5: Test All Application Features with Your Custom Graph

1. **Interactive CognoDB Topology Map Tab:**
   - Click this tab to view your newly created node cards (`sup_rachit`, `comp_pcb_v1`, `fac_mumbai`, `prod_agri_drone`).
   - Click the ID badge on `sup_rachit` to copy its Node ID.

2. **Supplier Outage Impact Simulator Tab:**
   - Select `rachit-pcbs` in the **Select Supplier** dropdown.
   - **Result:** The simulator performs a 3-hop openCypher traversal and instantly reveals:
     - **Monthly Revenue Exposed:** `$5.00M`
     - **Single-Source Bottlenecks:** `1 Component`
     - **Hop 1 (Parts):** `Ultra-High Speed PCB Controller`
     - **Hop 2 (Factories):** `Mumbai Robotics Gigafactory`
     - **Hop 3 (Revenue Exposure):** `AgriSpray Precision Drone ($5.00M/month)`

3. **Single-Point Bottleneck Detector Tab:**
   - Click this tab to view the degree centrality table.
   - **Result:** `Ultra-High Speed PCB Controller` is highlighted in RED as **Single-Sourced** because only `rachit-pcbs` supplies it for the `$5.00M/month` drone line.

4. **Backup Supplier Route Finder Tab:**
   - Select `rachit-pcbs` as the disrupted node.
   - *Result:* Shows if any backup suppliers exist or prompts you to add a backup node in Graph Studio using the `BACKUP_FOR` relationship.

---

## 6. Project Architecture

```
├── src/
│   ├── app/
│   │   ├── page.tsx               # Main Studio Dashboard & Tab Navigation
│   │   ├── about/page.tsx         # About Us & Graph Database Architecture vs SQL
│   │   └── api/                   # Parameterized openCypher Endpoints
│   │       ├── health/            # CognoDB connection check & node counts
│   │       ├── blast-radius/      # Multi-hop outage cascade traversal
│   │       ├── bottlenecks/       # Degree centrality query
│   │       ├── alternate-routes/  # Fallback supplier pathfinding
│   │       ├── topology/          # Graph nodes & relationships dump
│   │       ├── nodes/             # Node CRUD endpoint
│   │       ├── relationships/     # Relationship CRUD endpoint
│   │       └── seed/              # Seed toggle & clearAll endpoint
│   ├── components/                # React UI Components
│   │   ├── Header.tsx             # Header bar with connection status & dark/light theme toggle
│   │   ├── BlastRadiusSimulator.tsx
│   │   ├── BottleneckAnalyzer.tsx
│   │   ├── AlternateRouteFinder.tsx
│   │   ├── TopologyVisualizer.tsx
│   │   ├── GraphStudio.tsx
│   │   └── ConceptModal.tsx
│   └── lib/
│       ├── neo4j.ts               # Official neo4j-driver connection manager
│       └── cypher.ts              # Cypher query functions & mock fallback engine
```
