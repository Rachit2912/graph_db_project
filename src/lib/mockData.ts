// Realistic fallback dataset representing a Global Microelectronics & Autonomous Drone Supply Chain

export interface MockGraphData {
  nodes: Array<{
    id: string;
    label: 'Supplier' | 'Facility' | 'Component' | 'ProductLine';
    properties: Record<string, any>;
  }>;
  relationships: Array<{
    id: string;
    type: 'SUPPLIES' | 'PRODUCES' | 'DEPENDS_ON' | 'USED_IN' | 'DELIVERED_TO' | 'BACKUP_FOR';
    source: string;
    target: string;
    properties?: Record<string, any>;
  }>;
}

// Initialized empty on app start per user request
export const MOCK_GRAPH_DATA: MockGraphData = {
  nodes: [],
  relationships: [],
};

// Fallback logic when CognoDB instance is unreachable
export function getMockBlastRadius(supplierId: string) {
  const supplier = MOCK_GRAPH_DATA.nodes.find((n) => n.id === supplierId);
  if (!supplier) return null;

  // Find components supplied by this supplier
  const suppliedCompIds = MOCK_GRAPH_DATA.relationships
    .filter((r) => r.source === supplierId && r.type === 'SUPPLIES')
    .map((r) => r.target);

  const affectedComponents = MOCK_GRAPH_DATA.nodes
    .filter((n) => suppliedCompIds.includes(n.id))
    .map((n) => n.properties);

  // Find products using those components
  const productIds = MOCK_GRAPH_DATA.relationships
    .filter((r) => suppliedCompIds.includes(r.source) && r.type === 'USED_IN')
    .map((r) => r.target);

  const impactedProductLines = MOCK_GRAPH_DATA.nodes
    .filter((n) => productIds.includes(n.id))
    .map((n) => n.properties);

  // Facilities delivered to
  const facIds = MOCK_GRAPH_DATA.relationships
    .filter((r) => suppliedCompIds.includes(r.source) && r.type === 'DELIVERED_TO')
    .map((r) => r.target);

  const affectedFacilities = MOCK_GRAPH_DATA.nodes
    .filter((n) => facIds.includes(n.id))
    .map((n) => n.properties);

  const totalMonthlyRevenueAtRisk = impactedProductLines.reduce(
    (acc, p) => acc + ((p && p.revenuePerMonth) || 0),
    0
  );

  const singleSourceVulnerabilitiesCount = affectedComponents.filter(
    (c) => c.singleSourced
  ).length;

  return {
    supplierId: supplier.id,
    supplierName: supplier.properties.name,
    riskRating: supplier.properties.riskRating,
    country: supplier.properties.country,
    affectedComponents,
    affectedFacilities,
    impactedProductLines,
    totalMonthlyRevenueAtRisk,
    singleSourceVulnerabilitiesCount,
  };
}

export function getMockBottlenecks() {
  const components = MOCK_GRAPH_DATA.nodes.filter((n) => n.label === 'Component');

  return components.map((comp) => {
    const suppliersForComp = MOCK_GRAPH_DATA.relationships
      .filter((r) => r.target === comp.id && r.type === 'SUPPLIES')
      .map((r) => MOCK_GRAPH_DATA.nodes.find((n) => n.id === r.source)?.properties)
      .filter(Boolean);

    const productsForComp = MOCK_GRAPH_DATA.relationships
      .filter((r) => r.source === comp.id && r.type === 'USED_IN')
      .map((r) => MOCK_GRAPH_DATA.nodes.find((n) => n.id === r.target)?.properties)
      .filter(Boolean);

    const totalRevenueExposed = productsForComp.reduce(
      (acc, p) => acc + ((p && p.revenuePerMonth) || 0),
      0
    );

    return {
      componentId: comp.id,
      componentName: comp.properties.name,
      criticality: comp.properties.criticality,
      singleSourced: comp.properties.singleSourced,
      suppliersCount: suppliersForComp.length,
      dependentProductsCount: productsForComp.length,
      suppliers: suppliersForComp,
      products: productsForComp,
      totalRevenueExposed,
    };
  }).sort((a, b) => b.totalRevenueExposed - a.totalRevenueExposed);
}
