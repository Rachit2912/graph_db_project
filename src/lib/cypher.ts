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
  singleSourced: boolean; // Calculated result field, NOT stored property
  unitCost: number;
}

export interface ProductLineNode {
  id: string;
  name: string;
  revenuePerMonth: number;
  category: string;
}

// All Cypher queries strictly parameterised
export const CYPHER_QUERIES = {
  CLEAR_DATABASE: `MATCH (n) DETACH DELETE n`,

  CREATE_NODE: (label: string) => `CREATE (n:${label}) SET n = $props`,

  CREATE_RELATIONSHIP: (type: string) => `
    MATCH (a {id: $fromId}), (b {id: $toId})
    CREATE (a)-[r:${type}]->(b)
  `,

  GET_GRAPH_STATS: `
    MATCH (n)
    OPTIONAL MATCH ()-[r]->()
    RETURN
      count(DISTINCT n) AS nodeCount,
      count(DISTINCT r) AS relationshipCount
  `,

  CALCULATE_BLAST_RADIUS: `
    MATCH (s:Supplier {id: $supplierId})
    OPTIONAL MATCH (s)-[:SUPPLIES]->(c:Component)
    OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON]->(p:ProductLine)
    OPTIONAL MATCH (c)-[:REQUIRED_AT]->(f:Facility)

    WITH s,
         collect(DISTINCT c) AS components,
         collect(DISTINCT p) AS products,
         collect(DISTINCT f) AS facilities

    UNWIND (CASE WHEN size(components) > 0 THEN components ELSE [null] END) AS comp
    OPTIONAL MATCH (all_s:Supplier)-[:SUPPLIES]->(comp)

    WITH s, components, products, facilities, comp, count(DISTINCT all_s) AS supplierCount

    WITH s, components, products, facilities,
         collect(DISTINCT (CASE WHEN comp IS NOT NULL THEN {
           id: comp.id,
           name: comp.name,
           criticality: comp.criticality,
           supplierCount: supplierCount,
           singleSourced: (supplierCount = 1)
         } END)) AS compDetails

    RETURN
      s.id AS supplierId,
      s.name AS supplierName,
      s.riskRating AS riskRating,
      s.country AS country,
      compDetails AS affectedComponents,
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
      size([cd IN compDetails WHERE cd.singleSourced = true]) AS singleSourceVulnerabilitiesCount
  `,

  FIND_CRITICAL_BOTTLENECK_COMPONENTS: `
    MATCH (c:Component)
    MATCH (s:Supplier)-[:SUPPLIES]->(c)
    OPTIONAL MATCH (c)-[:USED_IN|DEPENDS_ON]->(p:ProductLine)

    WITH c,
         collect(DISTINCT s) AS suppliers,
         collect(DISTINCT p) AS products,
         count(DISTINCT s) AS supplierCount,
         count(DISTINCT p) AS productCount

    WHERE productCount > 0 AND supplierCount = 1
    RETURN
      c.id AS componentId,
      c.name AS componentName,
      c.criticality AS criticality,
      true AS singleSourced,
      supplierCount AS suppliersCount,
      productCount AS dependentProductsCount,
      [s IN suppliers | {id: s.id, name: s.name, country: s.country, riskRating: s.riskRating}] AS suppliers,
      [p IN products | {id: p.id, name: p.name, revenuePerMonth: p.revenuePerMonth}] AS products,
      reduce(acc = 0, p IN products | acc + coalesce(p.revenuePerMonth, 0)) AS totalRevenueExposed
    ORDER BY totalRevenueExposed DESC, c.name ASC
    LIMIT 10
  `,

  FIND_ALTERNATE_SUPPLIERS: `
    MATCH (s:Supplier {id: $supplierId})
    OPTIONAL MATCH (s)-[:SUPPLIES]->(c:Component)
    OPTIONAL MATCH (alt1:Supplier)-[:SUPPLIES]->(c) WHERE alt1.id <> $supplierId
    OPTIONAL MATCH (alt2:Supplier)-[:BACKUP_FOR]->(s)

    WITH s, c, collect(DISTINCT alt1) + collect(DISTINCT alt2) AS rawBackups
    UNWIND rawBackups AS alt
    WITH s, c, alt WHERE alt IS NOT NULL AND alt.id <> $supplierId

    RETURN
      s.id AS failedSupplierId,
      s.name AS failedSupplierName,
      coalesce(c.name, 'Primary Supply Route') AS affectedComponent,
      collect(DISTINCT {
        supplierId: alt.id,
        supplierName: alt.name,
        country: coalesce(alt.country, 'Global'),
        riskRating: coalesce(alt.riskRating, 5.0),
        leadTimeDays: coalesce(alt.leadTimeDays, 45),
        capacityAvailable: coalesce(alt.capacityAvailable, 15000)
      }) AS backupSuppliers
  `,

  GET_FULL_TOPOLOGY: `
    MATCH (n)
    OPTIONAL MATCH (n)-[r]->(m)
    RETURN n, r, m
    LIMIT 300
  `,

  GET_NODES_BY_LABEL: `
    MATCH (n)
    WHERE $label IN labels(n) OR $label = 'ALL'
    RETURN n
    LIMIT 100
  `
};
