import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

export const SEED_NODES = [
  { label: 'Supplier', props: { id: 'sup_tsmc', name: 'TSMC Silicon Foundry', country: 'Taiwan', riskRating: 8.2, tier: 2, leadTimeDays: 120 } },
  { label: 'Supplier', props: { id: 'sup_asml', name: 'ASML Lithography Tech', country: 'Netherlands', riskRating: 3.1, tier: 3, leadTimeDays: 180 } },
  { label: 'Supplier', props: { id: 'sup_sony', name: 'Sony Semiconductor Opto', country: 'Japan', riskRating: 2.5, tier: 1, leadTimeDays: 45 } },
  { label: 'Supplier', props: { id: 'sup_bosch', name: 'Bosch Sensortec', country: 'Germany', riskRating: 2.1, tier: 1, leadTimeDays: 30 } },
  { label: 'Supplier', props: { id: 'sup_samsung', name: 'Samsung Foundry Backup', country: 'South Korea', riskRating: 4.5, tier: 2, leadTimeDays: 90 } },
  { label: 'Supplier', props: { id: 'sup_skhynix', name: 'SK Hynix Memory Corp', country: 'South Korea', riskRating: 3.8, tier: 2, leadTimeDays: 60 } },
  { label: 'Supplier', props: { id: 'sup_tDK', name: 'TDK Lithium Power Solutions', country: 'Japan', riskRating: 4.0, tier: 1, leadTimeDays: 40 } },
  { label: 'Supplier', props: { id: 'sup_nxp', name: 'NXP Semiconductors EU', country: 'Netherlands', riskRating: 2.8, tier: 2, leadTimeDays: 50 } },

  { label: 'Component', props: { id: 'comp_soc_ai', name: 'Neural-X 4nm AI Flight Chip', sku: 'SOC-AI-900', category: 'Semiconductor', criticality: 'CRITICAL', unitCost: 450 } },
  { label: 'Component', props: { id: 'comp_lidar_sensor', name: 'Solid-State LiDAR Transceiver', sku: 'SENS-LID-4K', category: 'Sensors', criticality: 'HIGH', unitCost: 320 } },
  { label: 'Component', props: { id: 'comp_imu_gyro', name: '6-Axis Ultra-Precision IMU', sku: 'SENS-IMU-60', category: 'Sensors', criticality: 'HIGH', unitCost: 85 } },
  { label: 'Component', props: { id: 'comp_bat_cell', name: 'Solid-State High Density Cell', sku: 'BAT-SSD-5000', category: 'Energy', criticality: 'MEDIUM', unitCost: 110 } },
  { label: 'Component', props: { id: 'comp_opto_lens', name: '4K Thermal Optical Array', sku: 'OPTO-4K-TH', category: 'Optics', criticality: 'CRITICAL', unitCost: 210 } },
  { label: 'Component', props: { id: 'comp_fpga_ctrl', name: 'Fault-Tolerant FPGA Controller', sku: 'CTRL-FPGA-8', category: 'Semiconductor', criticality: 'HIGH', unitCost: 195 } },

  { label: 'Facility', props: { id: 'fac_aero_hq', name: 'AeroTech Gigafactory USA', type: 'Assembly Plant', location: 'Austin, Texas, USA', capacity: 25000 } },
  { label: 'Facility', props: { id: 'fac_rotterdam', name: 'Euro Logistics Hub', type: 'Distribution Center', location: 'Rotterdam, Netherlands', capacity: 50000 } },
  { label: 'Facility', props: { id: 'fac_singapore', name: 'APAC Precision Staging Port', type: 'Transit Port', location: 'Singapore Port', capacity: 100000 } },

  { label: 'ProductLine', props: { id: 'prod_titan_drone', name: 'Titan Heavy Cargo Autonomous Drone', revenuePerMonth: 8500000, category: 'Commercial Aviation' } },
  { label: 'ProductLine', props: { id: 'prod_sentinel_surv', name: 'Sentinel-4K Defense Recon Drone', revenuePerMonth: 12000000, category: 'Defense & Security' } },
  { label: 'ProductLine', props: { id: 'prod_agri_mapper', name: 'AgriMap Precision Drone', revenuePerMonth: 3200000, category: 'Agriculture Tech' } },
];

export const SEED_RELATIONSHIPS = [
  { fromId: 'sup_asml', toId: 'sup_tsmc', type: 'SUPPLIES_EQUIPMENT_TO' },
  { fromId: 'sup_asml', toId: 'sup_samsung', type: 'SUPPLIES_EQUIPMENT_TO' },
  { fromId: 'sup_tsmc', toId: 'comp_soc_ai', type: 'SUPPLIES' },
  { fromId: 'sup_samsung', toId: 'sup_tsmc', type: 'BACKUP_FOR' },
  { fromId: 'sup_samsung', toId: 'comp_fpga_ctrl', type: 'SUPPLIES' },
  { fromId: 'sup_sony', toId: 'comp_opto_lens', type: 'SUPPLIES' },
  { fromId: 'sup_bosch', toId: 'comp_imu_gyro', type: 'SUPPLIES' },
  { fromId: 'sup_tDK', toId: 'comp_bat_cell', type: 'SUPPLIES' },
  { fromId: 'sup_nxp', toId: 'comp_fpga_ctrl', type: 'SUPPLIES' },
  { fromId: 'sup_skhynix', toId: 'comp_soc_ai', type: 'SUPPLIES' },

  { fromId: 'comp_soc_ai', toId: 'prod_titan_drone', type: 'USED_IN' },
  { fromId: 'comp_soc_ai', toId: 'prod_sentinel_surv', type: 'USED_IN' },
  { fromId: 'comp_lidar_sensor', toId: 'prod_titan_drone', type: 'USED_IN' },
  { fromId: 'comp_imu_gyro', toId: 'prod_titan_drone', type: 'USED_IN' },
  { fromId: 'comp_imu_gyro', toId: 'prod_sentinel_surv', type: 'USED_IN' },
  { fromId: 'comp_imu_gyro', toId: 'prod_agri_mapper', type: 'USED_IN' },
  { fromId: 'comp_opto_lens', toId: 'prod_sentinel_surv', type: 'USED_IN' },
  { fromId: 'comp_bat_cell', toId: 'prod_titan_drone', type: 'USED_IN' },
  { fromId: 'comp_bat_cell', toId: 'prod_agri_mapper', type: 'USED_IN' },
  { fromId: 'comp_fpga_ctrl', toId: 'prod_titan_drone', type: 'USED_IN' },

  { fromId: 'comp_soc_ai', toId: 'fac_aero_hq', type: 'REQUIRED_AT' },
  { fromId: 'comp_opto_lens', toId: 'fac_aero_hq', type: 'REQUIRED_AT' },
  { fromId: 'comp_bat_cell', toId: 'fac_rotterdam', type: 'REQUIRED_AT' },
  { fromId: 'comp_imu_gyro', toId: 'fac_singapore', type: 'REQUIRED_AT' },

  { fromId: 'fac_aero_hq', toId: 'prod_titan_drone', type: 'PRODUCES' },
  { fromId: 'fac_aero_hq', toId: 'prod_sentinel_surv', type: 'PRODUCES' },
];

const SEED_NODE_IDS = new Set(SEED_NODES.map((n) => n.props.id));

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');

    // Handle explicit CLEAR ALL ACTION
    if (action === 'clearAll') {
      const res = await executeQuery(CYPHER_QUERIES.CLEAR_DATABASE);
      if (res.isMock || res.error) {
        MOCK_GRAPH_DATA.nodes = [];
        MOCK_GRAPH_DATA.relationships = [];
      }
      return NextResponse.json({
        isSeeded: false,
        message: 'Graph database completely cleared! All nodes and relationships wiped.',
      });
    }

    // Check if seed nodes exist in the current database
    let hasSeedNodes = false;
    const checkRes = await executeQuery(
      `MATCH (n) WHERE n.id IN $seedIds RETURN count(n) AS seedCount`,
      { seedIds: Array.from(SEED_NODE_IDS) }
    );

    if (checkRes.isMock || checkRes.error) {
      // Mock mode logic
      hasSeedNodes = MOCK_GRAPH_DATA.nodes.some((n) => SEED_NODE_IDS.has(n.id));

      if (hasSeedNodes) {
        // Remove ONLY seed dataset nodes & associated relationships from mock
        MOCK_GRAPH_DATA.nodes = MOCK_GRAPH_DATA.nodes.filter((n) => !SEED_NODE_IDS.has(n.id));
        MOCK_GRAPH_DATA.relationships = MOCK_GRAPH_DATA.relationships.filter(
          (r) => !SEED_NODE_IDS.has(r.source) && !SEED_NODE_IDS.has(r.target)
        );
        return NextResponse.json({
          isSeeded: false,
          message: 'Default sample seed dataset removed! Custom manual entries preserved.',
        });
      } else {
        // Add sample seed dataset without touching existing manual nodes
        const currentIds = new Set(MOCK_GRAPH_DATA.nodes.map((n) => n.id));
        for (const sn of SEED_NODES) {
          if (!currentIds.has(sn.props.id)) {
            MOCK_GRAPH_DATA.nodes.push({ id: sn.props.id, label: sn.label as any, properties: sn.props });
          }
        }
        for (const sr of SEED_RELATIONSHIPS) {
          const relId = `${sr.fromId}-${sr.toId}`;
          if (!MOCK_GRAPH_DATA.relationships.some((r) => r.source === sr.fromId && r.target === sr.toId)) {
            MOCK_GRAPH_DATA.relationships.push({ id: relId, type: sr.type as any, source: sr.fromId, target: sr.toId });
          }
        }
        return NextResponse.json({
          isSeeded: true,
          message: 'Sample seed dataset loaded into graph database!',
        });
      }
    }

    // Live CognoDB DB logic
    const seedCount = checkRes.records?.[0]?.seedCount || 0;
    hasSeedNodes = seedCount > 0;

    if (hasSeedNodes) {
      // Remove ONLY seed dataset nodes from CognoDB
      await executeQuery(
        `MATCH (n) WHERE n.id IN $seedIds DETACH DELETE n`,
        { seedIds: Array.from(SEED_NODE_IDS) }
      );
      return NextResponse.json({
        isSeeded: false,
        message: 'Default sample seed dataset removed! Custom manual entries preserved.',
      });
    } else {
      // Add sample seed dataset into CognoDB
      for (const item of SEED_NODES) {
        await executeQuery(CYPHER_QUERIES.CREATE_NODE(item.label), { props: item.props });
      }

      for (const rel of SEED_RELATIONSHIPS) {
        await executeQuery(CYPHER_QUERIES.CREATE_RELATIONSHIP(rel.type), {
          fromId: rel.fromId,
          toId: rel.toId,
        });
      }

      return NextResponse.json({
        isSeeded: true,
        message: 'Sample seed dataset loaded into CognoDB Cloud!',
      });
    }
  } catch (err: any) {
    return NextResponse.json(
      { isSeeded: false, error: err.message || 'Failed to toggle seed state' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const res = await executeQuery(CYPHER_QUERIES.CLEAR_DATABASE);
    if (res.isMock || res.error) {
      MOCK_GRAPH_DATA.nodes = [];
      MOCK_GRAPH_DATA.relationships = [];
    }
    return NextResponse.json({
      isSeeded: false,
      message: 'Graph database completely cleared! All nodes and relationships wiped.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to clear database' }, { status: 500 });
  }
}
