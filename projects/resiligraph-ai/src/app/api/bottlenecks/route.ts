import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { getMockBottlenecks } from '@/lib/mockData';

export async function GET() {
  const result = await executeQuery(CYPHER_QUERIES.FIND_CRITICAL_BOTTLENECK_COMPONENTS);

  if (result.isMock || result.error || !result.records.length) {
    const mockData = getMockBottlenecks();
    return NextResponse.json({
      isMock: true,
      bottlenecks: mockData,
      error: result.error,
    });
  }

  return NextResponse.json({
    isMock: false,
    bottlenecks: result.records,
  });
}
