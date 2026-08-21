import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

const ALLOWED_LABELS = new Set(['Supplier', 'Component', 'Facility', 'ProductLine']);

// CREATE / UPDATE a node
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, label, properties } = body;

    if (!id || !label || !properties) {
      return NextResponse.json({ error: 'id, label, and properties are required' }, { status: 400 });
    }

    const cleanId = String(id).trim();
    const cleanLabel = String(label).trim();

    if (!ALLOWED_LABELS.has(cleanLabel)) {
      return NextResponse.json({ error: `Invalid label: ${cleanLabel}` }, { status: 400 });
    }

    const props = { ...properties, id: cleanId };

    // Merge/upsert node in Cypher using $cleanId
    const cypher = `
      MERGE (n:${cleanLabel} {id: $cleanId})
      SET n += $props
      RETURN n
    `;

    const res = await executeQuery(cypher, { cleanId, props });

    if (res.isMock || res.error) {
      // In-memory update for mock data
      const existingIdx = MOCK_GRAPH_DATA.nodes.findIndex((n) => String(n.id) === cleanId);
      const nodeObj = { id: cleanId, label: cleanLabel, properties: props };
      if (existingIdx >= 0) {
        MOCK_GRAPH_DATA.nodes[existingIdx] = nodeObj as any;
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

    const cleanId = String(id).trim();

    const cypher = `
      MATCH (n)
      WHERE n.id = $cleanId OR elementId(n) = $cleanId OR toString(id(n)) = $cleanId
      DETACH DELETE n
    `;

    const res = await executeQuery(cypher, { cleanId });

    if (res.isMock || res.error) {
      MOCK_GRAPH_DATA.nodes = MOCK_GRAPH_DATA.nodes.filter((n) => String(n.id) !== cleanId);
      MOCK_GRAPH_DATA.relationships = MOCK_GRAPH_DATA.relationships.filter(
        (r) => String(r.source) !== cleanId && String(r.target) !== cleanId
      );
      return NextResponse.json({ success: true, isMock: true });
    }

    return NextResponse.json({ success: true, isMock: false });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete node' }, { status: 500 });
  }
}
