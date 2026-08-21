import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

export async function GET() {
  const result = await executeQuery(CYPHER_QUERIES.GET_FULL_TOPOLOGY);

  if (result.isMock || result.error || !result.records.length) {
    return NextResponse.json({
      isMock: true,
      nodes: MOCK_GRAPH_DATA.nodes.map((n) => ({ ...n, id: String(n.id) })),
      relationships: MOCK_GRAPH_DATA.relationships.map((r) => ({
        ...r,
        id: String(r.id),
        source: String(r.source),
        target: String(r.target),
      })),
    });
  }

  const nodesMap = new Map();
  const relationships: any[] = [];

  result.records.forEach((record: any) => {
    if (record.n && record.n.id !== undefined && record.n.id !== null) {
      const nId = String(record.n.id);
      nodesMap.set(nId, {
        id: nId,
        label: record.n.labels?.[0] || 'Node',
        properties: record.n.properties || {},
      });
    }
    if (record.m && record.m.id !== undefined && record.m.id !== null) {
      const mId = String(record.m.id);
      nodesMap.set(mId, {
        id: mId,
        label: record.m.labels?.[0] || 'Node',
        properties: record.m.properties || {},
      });
    }
    if (record.r && record.n && record.m) {
      const sourceId = String(record.n.id);
      const targetId = String(record.m.id);
      const relId = record.r.id ? String(record.r.id) : `${sourceId}-${targetId}`;
      relationships.push({
        id: relId,
        type: record.r.type,
        source: sourceId,
        target: targetId,
        properties: record.r.properties || {},
      });
    }
  });

  return NextResponse.json({
    isMock: false,
    nodes: Array.from(nodesMap.values()),
    relationships,
  });
}
