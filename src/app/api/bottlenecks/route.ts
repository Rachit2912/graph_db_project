import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { getMockBottlenecks } from '@/lib/mockData';

export async function GET() {
  const result = await executeQuery(CYPHER_QUERIES.FIND_CRITICAL_BOTTLENECK_COMPONENTS);

  if (result.isMock) {
    const mockData = getMockBottlenecks();
    return NextResponse.json({
      isMock: true,
      bottlenecks: mockData,
    });
  }

  return NextResponse.json({
    isMock: false,
    bottlenecks: result.records || [],
  });
}
