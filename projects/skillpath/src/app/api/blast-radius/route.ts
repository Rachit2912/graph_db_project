import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA, getMockBlastRadius } from '@/lib/mockData';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const supplierId = searchParams.get('supplierId') || 'sup_tsmc';

  const result = await executeQuery(CYPHER_QUERIES.CALCULATE_BLAST_RADIUS, { supplierId });

  if (result.isMock || result.error || !result.records.length) {
    const mockData = getMockBlastRadius(supplierId);
    return NextResponse.json({
      isMock: true,
      data: mockData,
      supplierList: MOCK_GRAPH_DATA.nodes.filter((n) => n.label === 'Supplier').map((n) => n.properties),
      error: result.error,
    });
  }

  // Get list of all suppliers for dropdown
  const allSuppliersRes = await executeQuery(CYPHER_QUERIES.GET_NODES_BY_LABEL, { label: 'Supplier' });
  const supplierList = allSuppliersRes.records.map((r: any) => r.n.properties);

  return NextResponse.json({
    isMock: false,
    data: result.records[0],
    supplierList,
  });
}
