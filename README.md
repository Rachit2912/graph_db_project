# GraphResilience AI — Interactive Supply Chain Risk Studio

[![Powered by CognoDB](https://img.shields.io/badge/Database-CognoDB_Cloud-indigo.svg)](https://console.cognodb.com/)
[![Protocol](https://img.shields.io/badge/Protocol-openCypher_/_Bolt-blue.svg)](https://opencypher.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js_16-black.svg)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS-38bdf8.svg)](https://tailwindcss.com/)

**GraphResilience AI** is an enterprise supply chain risk management application built on **CognoDB Cloud** using **openCypher** over the Bolt protocol (Bolt 5.0–5.4).

It models microelectronics and autonomous hardware supply networks to perform real-time **multi-hop failure blast radius simulation**, **single-source bottleneck discovery**, **dynamic backup route discovery**, and **live graph entity/relationship CRUD management**.

---

## 1. Simple Domain Primer for Developers

If you are unfamiliar with supply chains, think of a modern tech company (like Apple, Tesla, or a defense drone manufacturer) as a connected graph of parts, suppliers, and assembly factories:

```
[Apex Microelectronics in Taiwan] ──(SUPPLIES)──> [Titan Flight Controller] ──(USED_IN)──> [Defense Sentinel Drone]
```

- **Node Entities:**
  - **`Supplier`**: Companies making silicon chips, equipment or hardware components (e.g., Apex Microelectronics, Samsung Foundry, ASML).
  - **`Component`**: Individual parts (e.g., Titan Flight Microcontroller, Solid-State Radar Sensor).
  - **`Facility`**: Automated assembly factories or shipping hubs (e.g., Bavaria Robotics Gigafactory in Germany).
  - **`ProductLine`**: Finished product lines exported globally (e.g., Defense Sentinel Recon Drone @ $12M/mo).

- **Relationships:**
  - `(:Supplier)-[:SUPPLIES]->(:Component)`
  - `(:Component)-[:USED_IN]->(:ProductLine)`
  - `(:Component)-[:REQUIRED_AT]->(:Facility)`
  - `(:Facility)-[:PRODUCES]->(:ProductLine)`
  - `(:Supplier)-[:BACKUP_FOR]->(:Supplier)`
  - `(:Supplier)-[:SUPPLIES_EQUIPMENT_TO]->(:Supplier)`

---

## 2. Why a Graph Database? (CognoDB vs Relational SQL)

### The Problem with Relational SQL
Traditional databases store data in rigid rows and spreadsheets. Answering a simple real-world question like *"If a microchip factory in Taiwan closes down, which factory in Germany is forced to stop assembly, and how much money do we lose on drone sales?"* requires gluing together 4 or 5 separate tables using complex SQL `JOIN` queries. As your company grows, these queries become painfully slow and hard to maintain.

### The CognoDB Graph Advantage (Simple & Intuitive)
In a graph database like CognoDB, data is stored exactly the way we draw it on a whiteboard: as **connected dots (Nodes)** and **arrows (Relationships)**.

- **Intuitive & Natural:** You don't have to join separate tables. If Factory A supplies Part B, CognoDB draws a direct line between them.
- **Lightning Fast:** Finding connections is instant because CognoDB follows direct physical lines between nodes. The query takes milliseconds no matter how large your database gets.

---

## 3. Key Concepts & Cypher Queries Made Simple

To make this application easy for anyone to understand, here is a plain-English explanation of the core concepts and queries used under the hood:

### 1. What is "Multi-Hop"?
Think of a "hop" as jumping from one step to the next in a chain:
- **Hop 0:** The Supplier (`Apex Microelectronics`)
- **Hop 1:** The Part made by that supplier (`Titan Flight Microcontroller`)
- **Hop 2:** The Factory where the part is required (`Bavaria Assembly Gigafactory`)
- **Hop 3:** The Finished Drone sold for revenue (`Defense Sentinel Recon Drone`)

In a graph database, a **Multi-Hop query** means starting at a supplier and following the connected arrows 2 or 3 steps down the line to see everything that gets impacted.

### 2. What is "Failure Blast Radius"?
Just like throwing a stone into water creates ripples that spread outward, when a supplier factory shuts down, the damage creates a ripple effect down the supply chain. The **Blast Radius** measures how far that damage spreads—calculating every part that gets delayed, every factory that freezes production, and the total monthly revenue lost.

### 3. Key openCypher Queries in the Code
All database calls use parameterized **openCypher** via the official `neo4j-driver`:

- **Blast Radius Query:** Follows connection arrows 3 hops downstream from a failing supplier to sum total lost revenue.
- **Single-Point Bottleneck Query:** Finds critical parts that multiple products rely on, but only 1 supplier manufactures.
- **Backup Route Query:** Searches for connected alternate vendors linked via `BACKUP_FOR` relationships.
- **Graph Studio CRUD Query:** Uses openCypher `MERGE` and `DETACH DELETE` to let you add, update, or remove nodes and connection lines live on the map.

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

## 5. Realistic Story-Driven Manual Testing Guide (Testing from an Empty DB)

This tutorial walks through a real-life hardware company scenario from scratch **starting with an empty database**.

### Story Prelude
Imagine you are the Chief Risk Officer for an autonomous drone manufacturer. You want to model your hardware supply network in CognoDB Cloud to simulate what happens if your primary micro-chip vendor in Taiwan experiences a factory outage.

---

### Step 0: Clear the Database
1. Open the app at [http://localhost:3000](http://localhost:3000).
2. Click **"Clear All DB"** in the top header bar.
3. *Verification:* The top stats header shows `Total Nodes in DB: 0` and `Total Relationships in DB: 0`.

---

### Step 1: Add Primary Silicon Supplier ("Apex Microelectronics Ltd")
**Story:** We partner with **Apex Microelectronics Ltd**, a semiconductor fabrication foundry located in Taiwan.

1. Navigate to the **Graph Studio & Custom Entity CRUD** tab.
2. Under **"Add / Update Graph Entity Node"**:
   - **Entity Type:** `Supplier`
   - **Node Unique ID:** `sup_apex`
   - **Entity Name:** `Apex Microelectronics Ltd`
   - **Country:** `Taiwan`
   - **Risk Rating:** `2.1`
3. Click **Save Node to CognoDB**.
4. *Verification:* `Total Nodes in DB: 1`.

---

### Step 2: Add Hardware Micro-Components Supplied by Apex
**Story:** Apex Microelectronics manufactures 2 critical components for our hardware division:
- **Titan Flight Microcontroller** (`comp_titan_mcu`): A critical single-sourced telemetry processing chip.
- **Solid-State Radar Sensor** (`comp_radar_v2`): An obstacle avoidance sensor module.

1. **Create Component 1 (Titan Flight Microcontroller):**
   - **Entity Type:** `Component`
   - **Node Unique ID:** `comp_titan_mcu`
   - **Entity Name:** `Titan Flight Microcontroller`
   - **SKU:** `SKU-MCU-900`
   - **Criticality:** `CRITICAL`
   - Click **Save Node to CognoDB**.

2. **Create Component 2 (Solid-State Radar Sensor):**
   - **Entity Type:** `Component`
   - **Node Unique ID:** `comp_radar_v2`
   - **Entity Name:** `Solid-State Radar Sensor`
   - **SKU:** `SKU-RADAR-100`
   - **Criticality:** `MEDIUM`
   - Click **Save Node to CognoDB**.

3. **Connect Supplier ➔ Components (Physical Supply Lines):**
   - Under **"Connect Graph Line Edge"**:
     - **Source Node ID (From):** `sup_apex`
     - **Relationship Type:** `SUPPLIES`
     - **Target Node ID (To):** `comp_titan_mcu`
     - Click **Create Graph Line Edge**.
   - Connect second component:
     - **Source Node ID (From):** `sup_apex`
     - **Relationship Type:** `SUPPLIES`
     - **Target Node ID (To):** `comp_radar_v2`
     - Click **Create Graph Line Edge**.

---

### Step 3: Add Assembly Plant & Flagship Export Drone Product
**Story:** Our company operates a massive robotics assembly facility in Munich, Germany (**"Bavaria Robotics Gigafactory"** - `fac_bavaria`). This factory assembles our high-end **"Defense Sentinel Recon Drone"** (`prod_sentinel_drone`), generating **$12,000,000 / month** in international defense contracts.

1. **Create Facility:**
   - **Entity Type:** `Facility`
   - **Node Unique ID:** `fac_bavaria`
   - **Entity Name:** `Bavaria Robotics Gigafactory`
   - **Facility Type:** `Assembly Plant`
   - **Location:** `Munich, Germany`
   - Click **Save Node to CognoDB**.

2. **Create Product Line:**
   - **Entity Type:** `ProductLine`
   - **Node Unique ID:** `prod_sentinel_drone`
   - **Entity Name:** `Defense Sentinel Recon Drone`
   - **Category:** `Defense & Aerospace`
   - **Monthly Rev ($):** `12000000` ($12,000,000 / month)
   - Click **Save Node to CognoDB**.

3. **Connect Logistics & Manufacturing Edges:**
   - Connect Component ➔ Assembly Facility:
     - **From:** `comp_titan_mcu`
     - **Relationship:** `REQUIRED_AT`
     - **To:** `fac_bavaria`
     - Click **Create Graph Line Edge**.
   - Connect Component ➔ Finished Product Line:
     - **From:** `comp_titan_mcu`
     - **Relationship:** `USED_IN`
     - **To:** `prod_sentinel_drone`
     - Click **Create Graph Line Edge**.

---

### Step 4: Add Secondary Backup Supplier ("Samsung Foundry Backup") & `BACKUP_FOR` Relationship
**Story:** To protect against Taiwan geopolitical or seismic disruption, our risk team onboards **Samsung Foundry Backup** (`sup_samsung`) in South Korea as an explicit backup supplier for Apex Microelectronics.

1. **Create Backup Supplier Node:**
   - **Entity Type:** `Supplier`
   - **Node Unique ID:** `sup_samsung`
   - **Entity Name:** `Samsung Foundry Backup`
   - **Country:** `South Korea`
   - **Risk Rating:** `3.5`
   - Click **Save Node to CognoDB**.

2. **Connect `BACKUP_FOR` Graph Edge:**
   - **Source Node ID (From):** `sup_samsung`
   - **Relationship Type:** `BACKUP_FOR`
   - **Target Node ID (To):** `sup_apex`
   - Click **Create Graph Line Edge**.

---

### Step 5: Test & Understand Each Application Feature (Story & Reasoning Analysis)

Now navigate through the application tabs to see how CognoDB Cloud evaluates your custom supply chain:

#### 1. Interactive CognoDB Topology Map Tab
- **What You See:** A live visual network grid displaying 6 nodes (`Apex Microelectronics Ltd`, `Titan Flight Microcontroller`, `Solid-State Radar Sensor`, `Bavaria Robotics Gigafactory`, `Defense Sentinel Recon Drone`, `Samsung Foundry Backup`).
- **Feature Highlight:** Each card displays a copyable `ID: sup_apex` badge. Click the copy icon to instantly copy Node IDs for fast CRUD editing.

#### 2. Supplier Outage Impact Simulator Tab
- **Action:** Select `Apex Microelectronics Ltd` in the **Select Supplier** dropdown.
- **Results Explained (Why this happens):**
  - **Monthly Revenue Exposed = $12.00M:** Why? Because CognoDB executed a 3-hop openCypher traversal `(sup_apex)-[:SUPPLIES]->(comp_titan_mcu)-[:USED_IN]->(prod_sentinel_drone)`. It identified that stopping Apex immediately starves the `Titan Flight Microcontroller`, which halts the `$12.00M/month` Sentinel Drone line.
  - **Single-Source Bottlenecks = 1 Component:** Why? Because `Titan Flight Microcontroller` is currently supplied exclusively by Apex.
  - **Multi-Hop Traversal Breakdown:**
    - *Hop 1 (Direct Supply):* `Titan Flight Microcontroller` & `Solid-State Radar Sensor`
    - *Hop 2 (Factories Affected):* `Bavaria Robotics Gigafactory` in Germany stops assembly due to missing parts.
    - *Hop 3 (Revenue Impact):* `Defense Sentinel Recon Drone` ($12.00M/month exposed).

#### 3. Single-Point Bottleneck Detector Tab
- **Action:** Click this tab to view degree centrality metrics.
- **Results Explained (Why this happens):**
  - `Titan Flight Microcontroller` is flagged in **RED** as **Single-Sourced** with `$12.00M` exposed monthly revenue.
  - **Reasoning:** Degree centrality calculated that 1 single supplier (`Apex Microelectronics Ltd`) controls a critical part required for our $12.00M drone export program.

#### 4. Backup Supplier Route Finder Tab
- **Action:** Select `Apex Microelectronics Ltd` as the disrupted node.
- **Results Explained (Why this happens):**
  - **Result:** Automatically discovers **Samsung Foundry Backup** (South Korea) with a 45-day lead time.
  - **Reasoning:** CognoDB traversed the `(:Supplier)-[:BACKUP_FOR]->(:Supplier)` graph relationship line created in Step 4. Instead of supply chain managers manually reading static spreadsheets during a crisis, the graph database instantly returns verified failover paths in milliseconds!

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
