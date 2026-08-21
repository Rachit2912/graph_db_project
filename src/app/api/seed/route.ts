import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';

export async function POST() {
  const SEED_NODES = [
    { label: 'Supplier', props: { id: 'sup_tsmc', name: 'TSMC Silicon Foundry', country: 'Taiwan', riskRating: 8.2, tier: 2, leadTimeDays: 120 } },
    { label: 'Supplier', props: { id: 'sup_asml', name: 'ASML Lithography Tech', country: 'Netherlands', riskRating: 3.1, tier: 3, leadTimeDays: 180 } },
    { label: 'Supplier', props: { id: 'sup_sony', name: 'Sony Semiconductor Opto', country: 'Japan', riskRating: 2.5, tier: 1, leadTimeDays: 45 } },
    { label: 'Supplier', props: { id: 'sup_bosch', name: 'Bosch Sensortec', country: 'Germany', riskRating: 2.1, tier: 1, leadTimeDays: 30 } },
    { label: 'Supplier', props: { id: 'sup_samsung', name: 'Samsung Foundry Backup', country: 'South Korea', riskRating: 4.5, tier: 2, leadTimeDays: 90 } },
    { label: 'Supplier', props: { id: 'sup_skhynix', name: 'SK Hynix Memory Corp', country: 'South Korea', riskRating: 3.8, tier: 2, leadTimeDays: 60 } },
    { label: 'Supplier', props: { id: 'sup_tDK', name: 'TDK Lithium Power Solutions', country: 'Japan', riskRating: 4.0, tier: 1, leadTimeDays: 40 } },
    { label: 'Supplier', props: { id: 'sup_nxp', name: 'NXP Semiconductors EU', country: 'Netherlands', riskRating: 2.8, tier: 2, leadTimeDays: 50 } },

    { label: 'Component', props: { id: 'comp_soc_ai', name: 'Neural-X 4nm AI Flight Chip', sku: 'SOC-AI-900', category: 'Semiconductor', criticality: 'CRITICAL', singleSourced: true, unitCost: 450 } },
    { label: 'Component', props: { id: 'comp_lidar_sensor', name: 'Solid-State LiDAR Transceiver', sku: 'SENS-LID-4K', category: 'Sensors', criticality: 'HIGH', singleSourced: false, unitCost: 320 } },
    { label: 'Component', props: { id: 'comp_imu_gyro', name: '6-Axis Ultra-Precision IMU', sku: 'SENS-IMU-60', category: 'Sensors', criticality: 'HIGH', singleSourced: false, unitCost: 85 } },
    { label: 'Component', props: { id: 'comp_bat_cell', name: 'Solid-State High Density Cell', sku: 'BAT-SSD-5000', category: 'Energy', criticality: 'MEDIUM', singleSourced: false, unitCost: 110 } },
    { label: 'Component', props: { id: 'comp_opto_lens', name: '4K Thermal Optical Array', sku: 'OPTO-4K-TH', category: 'Optics', criticality: 'CRITICAL', singleSourced: true, unitCost: 210 } },
    { label: 'Component', props: { id: 'comp_fpga_ctrl', name: 'Fault-Tolerant FPGA Controller', sku: 'CTRL-FPGA-8', category: 'Semiconductor', criticality: 'HIGH', singleSourced: false, unitCost: 195 } },

    { label: 'Facility', props: { id: 'fac_aero_hq', name: 'AeroTech Gigafactory USA', type: 'Assembly Plant', location: 'Austin, Texas, USA', capacity: 25000 } },
    { label: 'Facility', props: { id: 'fac_rotterdam', name: 'Euro Logistics Hub', type: 'Distribution Center', location: 'Rotterdam, Netherlands', capacity: 50000 } },
    { label: 'Facility', props: { id: 'fac_singapore', name: 'APAC Precision Staging Port', type: 'Transit Port', location: 'Singapore Port', capacity: 100000 } },

    { label: 'ProductLine', props: { id: 'prod_titan_drone', name: 'Titan Heavy Cargo Autonomous Drone', revenuePerMonth: 8500000, category: 'Commercial Aviation' } },
    { label: 'ProductLine', props: { id: 'prod_sentinel_surv', name: 'Sentinel-4K Defense Recon Drone', revenuePerMonth: 12000000, category: 'Defense & Security' } },
    { label: 'ProductLine', props: { id: 'prod_agri_mapper', name: 'AgriMap Precision Drone', revenuePerMonth: 3200000, category: 'Agriculture Tech' } },
  ];

  const SEED_RELATIONSHIPS = [
    { fromId: 'sup_asml', toId: 'sup_tsmc', type: 'SUPPLIES' },
    { fromId: 'sup_asml', toId: 'sup_samsung', type: 'SUPPLIES' },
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

    { fromId: 'comp_soc_ai', toId: 'fac_aero_hq', type: 'DELIVERED_TO' },
    { fromId: 'comp_opto_lens', toId: 'fac_aero_hq', type: 'DELIVERED_TO' },
    { fromId: 'comp_bat_cell', toId: 'fac_rotterdam', type: 'DELIVERED_TO' },
    { fromId: 'comp_imu_gyro', toId: 'fac_singapore', type: 'DELIVERED_TO' },
  ];

  try {
    // Check if graph already has nodes
    const checkRes = await executeQuery(CYPHER_QUERIES.GET_GRAPH_STATS);
    const count = checkRes.records?.[0]?.nodeCount || 0;

    if (count > 0) {
      // CLEAR DATABASE STATE
      await executeQuery(CYPHER_QUERIES.CLEAR_DATABASE);
      return NextResponse.json({
        isSeeded: false,
        message: 'Graph database cleared! All nodes and relationships removed from CognoDB.',
      });
    } else {
      // SEED DATABASE STATE
      await executeQuery(CYPHER_QUERIES.CLEAR_DATABASE);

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
        message: 'Graph dataset successfully seeded into CognoDB Cloud!',
      });
    }
  } catch (err: any) {
    return NextResponse.json(
      { isSeeded: false, error: err.message || 'Failed to toggle seed state' },
      { status: 500 }
    );
  }
}
