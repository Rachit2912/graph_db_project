import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

export async function GET() {
  const result = await executeQuery(CYPHER_QUERIES.GET_GRAPH_STATS);

  if (result.isMock || result.error) {
    // Return mock stats summary when CognoDB is not connected or reachable
    const nodeCount = MOCK_GRAPH_DATA.nodes.length;
    const relationshipCount = MOCK_GRAPH_DATA.relationships.length;
    return NextResponse.json({
      connected: false,
      isMock: true,
      nodeCount,
      relationshipCount,
      message: result.error || 'Running in Mock / Demonstration mode (CognoDB instance disconnected)',
    });
  }

  const record = result.records[0] || {};
  return NextResponse.json({
    connected: true,
    isMock: false,
    nodeCount: record.nodeCount || 0,
    relationshipCount: record.relationshipCount || 0,
    message: 'Connected live to CognoDB Cloud Graph Database',
  });
}
