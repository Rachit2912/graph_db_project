import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const supplierId = searchParams.get('supplierId') || 'sup_tsmc';

  const result = await executeQuery(CYPHER_QUERIES.FIND_ALTERNATE_SUPPLIERS, { supplierId });

  if (result.isMock || result.error || !result.records.length) {
    // Fallback logic for mock mode
    const supplier = MOCK_GRAPH_DATA.nodes.find((n) => n.id === supplierId);
    const backupNodes = MOCK_GRAPH_DATA.nodes.filter(
      (n) => n.label === 'Supplier' && n.id !== supplierId
    ).slice(0, 2);

    return NextResponse.json({
      isMock: true,
      data: {
        failedSupplierId: supplierId,
        failedSupplierName: supplier?.properties.name || 'Unknown Supplier',
        affectedComponent: 'Neural-X 4nm AI Flight Chip',
        backupSuppliers: backupNodes.map((n) => ({
          supplierId: n.id,
          supplierName: n.properties.name,
          country: n.properties.country,
          riskRating: n.properties.riskRating,
          leadTimeDays: n.properties.leadTimeDays,
          capacityAvailable: 15000,
          hopCount: 1,
        })),
      },
    });
  }

  return NextResponse.json({
    isMock: false,
    data: result.records[0],
  });
}
