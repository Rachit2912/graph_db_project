export interface SupplierNode {
  id: string;
  name: string;
  country: string;
  riskRating: number; // 1-10 scale
  tier: number; // 1 = Direct, 2 = Sub-tier, 3 = Raw Material
  leadTimeDays: number;
}

export interface FacilityNode {
  id: string;
  name: string;
  type: string; // Factory, Warehouse, Port
  location: string;
  capacity: number;
}

export interface ComponentNode {
  id: string;
  name: string;
  sku: string;
  category: string;
  criticality: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  singleSourced: boolean;
  unitCost: number;
}

export interface ProductLineNode {
  id: string;
  name: string;
  revenuePerMonth: number;
  category: string;
}

export interface BlastRadiusResult {
  supplierId: string;
  supplierName: string;
  affectedComponents: Array<{ id: string; name: string; criticality: string; singleSourced: boolean }>;
  affectedFacilities: Array<{ id: string; name: string; type: string }>;
  impactedProductLines: Array<{ id: string; name: string; revenuePerMonth: number }>;
  totalMonthlyRevenueAtRisk: number;
  singleSourceVulnerabilitiesCount: number;
  impactDepth: number;
}

export interface BottleneckResult {
  componentId: string;
  componentName: string;
  criticality: string;
  singleSourced: boolean;
  dependentProductsCount: number;
  suppliersCount: number;
  suppliers: Array<{ id: string; name: string; country: string; riskRating: number }>;
  products: Array<{ id: string; name: string; revenuePerMonth: number }>;
  totalRevenueExposed: number;
}

export interface AlternateRouteResult {
  failedSupplierId: string;
  failedSupplierName: string;
  affectedComponent: string;
  backupSuppliers: Array<{
    supplierId: string;
    supplierName: string;
    country: string;
    riskRating: number;
    leadTimeDays: number;
    capacityAvailable: number;
    hopCount: number;
  }>;
}

// Queries written in Cypher using parameters for security and performance
export const CYPHER_QUERIES = {
  // 1. Health check & count
  GET_GRAPH_STATS: `
    MATCH (n)
    OPTIONAL MATCH (n)-[r]->(m)
    RETURN
      count(DISTINCT n) AS nodeCount,
      count(DISTINCT r) AS relationshipCount,
      labels(n) AS nodeLabels
  `,

  // 2. Multi-hop Traversal: Blast Radius Analysis (3-hop minimum traversal)
  // Supplier -> (SUPPLIES) -> Component -> (USED_IN/DEPENDS_ON) -> Facility/Component -> (PRODUCES) -> ProductLine
  CALCULATE_BLAST_RADIUS: `
    MATCH (s:Supplier {id: $supplierId})
    OPTIONAL MATCH (s)-[:SUPPLIES]->(c:Component)
    OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON*1..3]->(p:ProductLine)
    OPTIONAL MATCH (c)-[:DELIVERED_TO]->(f:Facility)

    WITH s,
         collect(DISTINCT c) AS components,
         collect(DISTINCT p) AS products,
         collect(DISTINCT f) AS facilities

    RETURN
      s.id AS supplierId,
      s.name AS supplierName,
      s.riskRating AS riskRating,
      s.country AS country,
      [comp IN components | {
        id: comp.id,
        name: comp.name,
        criticality: comp.criticality,
        singleSourced: comp.singleSourced
      }] AS affectedComponents,
      [fac IN facilities | {
        id: fac.id,
        name: fac.name,
        type: fac.type
      }] AS affectedFacilities,
      [prod IN products | {
        id: prod.id,
        name: prod.name,
        revenuePerMonth: prod.revenuePerMonth
      }] AS impactedProductLines,
      reduce(acc = 0, prod IN products | acc + coalesce(prod.revenuePerMonth, 0)) AS totalMonthlyRevenueAtRisk,
      size([comp IN components WHERE comp.singleSourced = true]) AS singleSourceVulnerabilitiesCount
  `,

  // 3. Bottleneck Identification (Relational database nightmare: degree centrality & multi-rel paths)
  FIND_CRITICAL_BOTTLENECK_COMPONENTS: `
    MATCH (c:Component)
    OPTIONAL MATCH (s:Supplier)-[:SUPPLIES]->(c)
    OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON*1..2]->(p:ProductLine)

    WITH c,
         collect(DISTINCT s) AS suppliers,
         collect(DISTINCT p) AS products,
         count(DISTINCT s) AS supplierCount,
         count(DISTINCT p) AS productCount

    WHERE productCount > 0
    RETURN
      c.id AS componentId,
      c.name AS componentName,
      c.criticality AS criticality,
      c.singleSourced AS singleSourced,
      supplierCount AS suppliersCount,
      productCount AS dependentProductsCount,
      [s IN suppliers | {id: s.id, name: s.name, country: s.country, riskRating: s.riskRating}] AS suppliers,
      [p IN products | {id: p.id, name: p.name, revenuePerMonth: p.revenuePerMonth}] AS products,
      reduce(acc = 0, p IN products | acc + coalesce(p.revenuePerMonth, 0)) AS totalRevenueExposed
    ORDER BY totalRevenueExposed DESC, supplierCount ASC
    LIMIT 10
  `,

  // 4. Pathfinding / Alternate Sourcing Route Discovery (GRAPH SPECIFIC multi-hop)
  FIND_ALTERNATE_SUPPLIERS: `
    MATCH (s:Supplier {id: $supplierId})-[:SUPPLIES]->(c:Component)
    MATCH (alt:Supplier)-[:SUPPLIES|BACKUP_FOR*1..2]->(c)
    WHERE alt.id <> $supplierId
    RETURN
      s.id AS failedSupplierId,
      s.name AS failedSupplierName,
      c.id AS componentId,
      c.name AS componentName,
      collect(DISTINCT {
        supplierId: alt.id,
        supplierName: alt.name,
        country: alt.country,
        riskRating: alt.riskRating,
        leadTimeDays: alt.leadTimeDays,
        capacityAvailable: alt.capacityAvailable
      }) AS backupSuppliers
  `,

  // 5. Get Entire Graph Topology for Visualizer
  GET_FULL_TOPOLOGY: `
    MATCH (n)
    OPTIONAL MATCH (n)-[r]->(m)
    RETURN n, r, m
    LIMIT 300
  `,

  // 6. Get All Nodes by Label
  GET_NODES_BY_LABEL: `
    MATCH (n)
    WHERE $label IN labels(n) OR $label = 'ALL'
    RETURN n
    LIMIT 100
  `
};
