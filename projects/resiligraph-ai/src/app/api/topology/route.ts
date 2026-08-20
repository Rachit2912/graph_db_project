import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

export async function GET() {
  const result = await executeQuery(CYPHER_QUERIES.GET_FULL_TOPOLOGY);

  if (result.isMock || result.error || !result.records.length) {
    return NextResponse.json({
      isMock: true,
      nodes: MOCK_GRAPH_DATA.nodes,
      relationships: MOCK_GRAPH_DATA.relationships,
    });
  }

  const nodesMap = new Map();
  const relationships: any[] = [];

  result.records.forEach((record: any) => {
    if (record.n && record.n.id) {
      nodesMap.set(record.n.id, {
        id: record.n.id,
        label: record.n.labels?.[0] || 'Node',
        properties: record.n.properties || {},
      });
    }
    if (record.m && record.m.id) {
      nodesMap.set(record.m.id, {
        id: record.m.id,
        label: record.m.labels?.[0] || 'Node',
        properties: record.m.properties || {},
      });
    }
    if (record.r && record.n && record.m) {
      relationships.push({
        id: record.r.id || `${record.n.id}-${record.m.id}`,
        type: record.r.type,
        source: record.n.id,
        target: record.m.id,
        properties: record.r.properties,
      });
    }
  });

  return NextResponse.json({
    isMock: false,
    nodes: Array.from(nodesMap.values()),
    relationships,
  });
}
