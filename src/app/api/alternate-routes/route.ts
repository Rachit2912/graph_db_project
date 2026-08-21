import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA, getMockAlternateRoutes } from '@/lib/mockData';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const supplierId = searchParams.get('supplierId');

  const result = await executeQuery(CYPHER_QUERIES.FIND_ALTERNATE_SUPPLIERS, { supplierId: supplierId || '' });

  if (result.isMock) {
    if (!supplierId || !MOCK_GRAPH_DATA.nodes.some((n) => n.id === supplierId)) {
      return NextResponse.json({
        isMock: true,
        data: null,
      });
    }

    const mockData = getMockAlternateRoutes(supplierId);
    return NextResponse.json({
      isMock: true,
      data: mockData,
    });
  }

  const rec = result.records[0];
  return NextResponse.json({
    isMock: false,
    data: rec || {
      failedSupplierId: supplierId,
      failedSupplierName: 'Target Supplier',
      affectedComponent: 'Primary Supply Route',
      backupSuppliers: [],
    },
  });
}
