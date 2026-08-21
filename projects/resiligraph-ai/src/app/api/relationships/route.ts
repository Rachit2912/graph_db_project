import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

// CREATE a relationship between two nodes
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromId, toId, type } = body;

    if (!fromId || !toId || !type) {
      return NextResponse.json({ error: 'fromId, toId, and type are required' }, { status: 400 });
    }

    const cypher = `
      MATCH (a {id: $fromId}), (b {id: $toId})
      CREATE (a)-[r:${type}]->(b)
      RETURN r
    `;

    const res = await executeQuery(cypher, { fromId, toId });

    if (res.isMock || res.error) {
      const newRel = {
        id: `r_${Date.now()}`,
        type: type as any,
        source: fromId,
        target: toId,
      };
      MOCK_GRAPH_DATA.relationships.push(newRel);
      return NextResponse.json({ success: true, isMock: true, relationship: newRel });
    }

    return NextResponse.json({ success: true, isMock: false, relationship: res.records[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create relationship' }, { status: 500 });
  }
}

// DELETE a relationship
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const fromId = searchParams.get('fromId');
    const toId = searchParams.get('toId');
    const type = searchParams.get('type') || 'SUPPLIES';

    if (!fromId || !toId) {
      return NextResponse.json({ error: 'fromId and toId are required' }, { status: 400 });
    }

    const cypher = `
      MATCH (a {id: $fromId})-[r:${type}]->(b {id: $toId})
      DELETE r
    `;

    const res = await executeQuery(cypher, { fromId, toId });

    if (res.isMock || res.error) {
      MOCK_GRAPH_DATA.relationships = MOCK_GRAPH_DATA.relationships.filter(
        (r) => !(r.source === fromId && r.target === toId)
      );
      return NextResponse.json({ success: true, isMock: true });
    }

    return NextResponse.json({ success: true, isMock: false });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete relationship' }, { status: 500 });
  }
}
