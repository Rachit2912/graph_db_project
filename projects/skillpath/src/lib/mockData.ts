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

export const MOCK_GRAPH_DATA: MockGraphData = {
  nodes: [
    // --- Suppliers (Tier 1 & Tier 2) ---
    { id: 'sup_tsmc', label: 'Supplier', properties: { id: 'sup_tsmc', name: 'TSMC Silicon Foundry', country: 'Taiwan', riskRating: 8.2, tier: 2, leadTimeDays: 120 } },
    { id: 'sup_asml', label: 'Supplier', properties: { id: 'sup_asml', name: 'ASML Lithography Tech', country: 'Netherlands', riskRating: 3.1, tier: 3, leadTimeDays: 180 } },
    { id: 'sup_sony', label: 'Supplier', properties: { id: 'sup_sony', name: 'Sony Semiconductor Opto', country: 'Japan', riskRating: 2.5, tier: 1, leadTimeDays: 45 } },
    { id: 'sup_bosch', label: 'Supplier', properties: { id: 'sup_bosch', name: 'Bosch Sensortec', country: 'Germany', riskRating: 2.1, tier: 1, leadTimeDays: 30 } },
    { id: 'sup_samsung', label: 'Supplier', properties: { id: 'sup_samsung', name: 'Samsung Foundry Backup', country: 'South Korea', riskRating: 4.5, tier: 2, leadTimeDays: 90 } },
    { id: 'sup_skhynix', label: 'Supplier', properties: { id: 'sup_skhynix', name: 'SK Hynix Memory Corp', country: 'South Korea', riskRating: 3.8, tier: 2, leadTimeDays: 60 } },
    { id: 'sup_tDK', label: 'Supplier', properties: { id: 'sup_tDK', name: 'TDK Lithium Power Solutions', country: 'Japan', riskRating: 4.0, tier: 1, leadTimeDays: 40 } },
    { id: 'sup_nxp', label: 'Supplier', properties: { id: 'sup_nxp', name: 'NXP Semiconductors EU', country: 'Netherlands', riskRating: 2.8, tier: 2, leadTimeDays: 50 } },

    // --- Components ---
    { id: 'comp_soc_ai', label: 'Component', properties: { id: 'comp_soc_ai', name: 'Neural-X 4nm AI Flight Chip', sku: 'SOC-AI-900', category: 'Semiconductor', criticality: 'CRITICAL', singleSourced: true, unitCost: 450 } },
    { id: 'comp_lidar_sensor', label: 'Component', properties: { id: 'comp_lidar_sensor', name: 'Solid-State LiDAR Transceiver', sku: 'SENS-LID-4K', category: 'Sensors', criticality: 'HIGH', singleSourced: false, unitCost: 320 } },
    { id: 'comp_imu_gyro', label: 'Component', properties: { id: 'comp_imu_gyro', name: '6-Axis Ultra-Precision IMU', sku: 'SENS-IMU-60', category: 'Sensors', criticality: 'HIGH', singleSourced: false, unitCost: 85 } },
    { id: 'comp_bat_cell', label: 'Component', properties: { id: 'comp_bat_cell', name: 'Solid-State High Density Cell', sku: 'BAT-SSD-5000', category: 'Energy', criticality: 'MEDIUM', singleSourced: false, unitCost: 110 } },
    { id: 'comp_opto_lens', label: 'Component', properties: { id: 'comp_opto_lens', name: '4K Thermal Optical Array', sku: 'OPTO-4K-TH', category: 'Optics', criticality: 'CRITICAL', singleSourced: true, unitCost: 210 } },
    { id: 'comp_fpga_ctrl', label: 'Component', properties: { id: 'comp_fpga_ctrl', name: 'Fault-Tolerant FPGA Controller', sku: 'CTRL-FPGA-8', category: 'Semiconductor', criticality: 'HIGH', singleSourced: false, unitCost: 195 } },

    // --- Facilities ---
    { id: 'fac_aero_hq', label: 'Facility', properties: { id: 'fac_aero_hq', name: 'AeroTech Gigafactory USA', type: 'Assembly Plant', location: 'Austin, Texas, USA', capacity: 25000 } },
    { id: 'fac_rotterdam', label: 'Facility', properties: { id: 'fac_rotterdam', name: 'Euro Logistics Hub', type: 'Distribution Center', location: 'Rotterdam, Netherlands', capacity: 50000 } },
    { id: 'fac_singapore', label: 'Facility', properties: { id: 'fac_singapore', name: 'APAC Precision Staging Port', type: 'Transit Port', location: 'Singapore Port', capacity: 100000 } },

    // --- Product Lines ---
    { id: 'prod_titan_drone', label: 'ProductLine', properties: { id: 'prod_titan_drone', name: 'Titan Heavy Cargo Autonomous Drone', revenuePerMonth: 8500000, category: 'Commercial Aviation' } },
    { id: 'prod_sentinel_surv', label: 'ProductLine', properties: { id: 'prod_sentinel_surv', name: 'Sentinel-4K Defense Recon Drone', revenuePerMonth: 12000000, category: 'Defense & Security' } },
    { id: 'prod_agri_mapper', label: 'ProductLine', properties: { id: 'prod_agri_mapper', name: 'AgriMap Precision Precision Drone', revenuePerMonth: 3200000, category: 'Agriculture Tech' } },
  ],

  relationships: [
    // ASML supplies photolithography tools for TSMC & Samsung
    { id: 'r1', type: 'SUPPLIES', source: 'sup_asml', target: 'sup_tsmc' },
    { id: 'r2', type: 'SUPPLIES', source: 'sup_asml', target: 'sup_samsung' },

    // TSMC produces Neural-X AI Chip
    { id: 'r3', type: 'SUPPLIES', source: 'sup_tsmc', target: 'comp_soc_ai' },

    // Samsung acts as backup supplier for TSMC
    { id: 'r4', type: 'BACKUP_FOR', source: 'sup_samsung', target: 'sup_tsmc' },
    { id: 'r5', type: 'SUPPLIES', source: 'sup_samsung', target: 'comp_fpga_ctrl' },

    // Sony supplies opto thermal lens
    { id: 'r6', type: 'SUPPLIES', source: 'sup_sony', target: 'comp_opto_lens' },

    // Bosch supplies IMU Gyro
    { id: 'r7', type: 'SUPPLIES', source: 'sup_bosch', target: 'comp_imu_gyro' },

    // TDK supplies battery cells
    { id: 'r8', type: 'SUPPLIES', source: 'sup_tDK', target: 'comp_bat_cell' },

    // NXP supplies FPGA Controller
    { id: 'r9', type: 'SUPPLIES', source: 'sup_nxp', target: 'comp_fpga_ctrl' },

    // SK Hynix supplies AI chip memory sub-component
    { id: 'r10', type: 'SUPPLIES', source: 'sup_skhynix', target: 'comp_soc_ai' },

    // Components used in Products
    { id: 'r11', type: 'USED_IN', source: 'comp_soc_ai', target: 'prod_titan_drone' },
    { id: 'r12', type: 'USED_IN', source: 'comp_soc_ai', target: 'prod_sentinel_surv' },
    { id: 'r13', type: 'USED_IN', source: 'comp_lidar_sensor', target: 'prod_titan_drone' },
    { id: 'r14', type: 'USED_IN', source: 'comp_imu_gyro', target: 'prod_titan_drone' },
    { id: 'r15', type: 'USED_IN', source: 'comp_imu_gyro', target: 'prod_sentinel_surv' },
    { id: 'r16', type: 'USED_IN', source: 'comp_imu_gyro', target: 'prod_agri_mapper' },
    { id: 'r17', type: 'USED_IN', source: 'comp_opto_lens', target: 'prod_sentinel_surv' },
    { id: 'r18', type: 'USED_IN', source: 'comp_bat_cell', target: 'prod_titan_drone' },
    { id: 'r19', type: 'USED_IN', source: 'comp_bat_cell', target: 'prod_agri_mapper' },
    { id: 'r20', type: 'USED_IN', source: 'comp_fpga_ctrl', target: 'prod_titan_drone' },

    // Components delivered to facilities
    { id: 'r21', type: 'DELIVERED_TO', source: 'comp_soc_ai', target: 'fac_aero_hq' },
    { id: 'r22', type: 'DELIVERED_TO', source: 'comp_opto_lens', target: 'fac_aero_hq' },
    { id: 'r23', type: 'DELIVERED_TO', source: 'comp_bat_cell', target: 'fac_rotterdam' },
    { id: 'r24', type: 'DELIVERED_TO', source: 'comp_imu_gyro', target: 'fac_singapore' },
  ],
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
