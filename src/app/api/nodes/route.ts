import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

// CREATE / UPDATE a node
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, label, properties } = body;

    if (!id || !label || !properties) {
      return NextResponse.json({ error: 'id, label, and properties are required' }, { status: 400 });
    }

    // Merge/upsert node in Cypher
    const cypher = `
      MERGE (n:${label} {id: $id})
      SET n += $properties
      RETURN n
    `;

    const res = await executeQuery(cypher, { id, properties });

    if (res.isMock || res.error) {
      // In-memory update for mock mode
      const existingIdx = MOCK_GRAPH_DATA.nodes.findIndex((n) => n.id === id);
      const nodeObj = { id, label, properties: { ...properties, id } };
      if (existingIdx >= 0) {
        MOCK_GRAPH_DATA.nodes[existingIdx] = nodeObj;
      } else {
        MOCK_GRAPH_DATA.nodes.push(nodeObj as any);
      }
      return NextResponse.json({ success: true, isMock: true, node: nodeObj });
    }

    return NextResponse.json({ success: true, isMock: false, node: res.records[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to upsert node' }, { status: 500 });
  }
}

// DELETE a node
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Node id is required' }, { status: 400 });
    }

    const cypher = `
      MATCH (n {id: $id})
      DETACH DELETE n
    `;

    const res = await executeQuery(cypher, { id });

    if (res.isMock || res.error) {
      MOCK_GRAPH_DATA.nodes = MOCK_GRAPH_DATA.nodes.filter((n) => n.id !== id);
      MOCK_GRAPH_DATA.relationships = MOCK_GRAPH_DATA.relationships.filter(
        (r) => r.source !== id && r.target !== id
      );
      return NextResponse.json({ success: true, isMock: true });
    }

    return NextResponse.json({ success: true, isMock: false });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete node' }, { status: 500 });
  }
}
