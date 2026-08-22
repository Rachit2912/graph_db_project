import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA, getMockBlastRadius } from '@/lib/mockData';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const supplierId = searchParams.get('supplierId');

  // Check all available suppliers
  const allSuppliersRes = await executeQuery(CYPHER_QUERIES.GET_NODES_BY_LABEL, { label: 'Supplier' });
  const isMock = allSuppliersRes.isMock;

  let supplierList: any[] = [];
  if (isMock) {
    supplierList = MOCK_GRAPH_DATA.nodes
      .filter((n) => n.label === 'Supplier')
      .map((n) => n.properties);
  } else {
    supplierList = allSuppliersRes.records.map((r: any) => r.n.properties);
  }

  if (supplierList.length === 0) {
    return NextResponse.json({
      isMock,
      data: null,
      supplierList: [],
    });
  }

  const activeSupplierId = supplierId || supplierList[0]?.id || 'sup_tsmc';

  if (isMock) {
    const mockData = getMockBlastRadius(activeSupplierId);
    return NextResponse.json({
      isMock: true,
      data: mockData,
      supplierList,
    });
  }

  const result = await executeQuery(CYPHER_QUERIES.CALCULATE_BLAST_RADIUS, { supplierId: activeSupplierId });

  return NextResponse.json({
    isMock: false,
    data: result.records[0] || null,
    supplierList,
  });
}
