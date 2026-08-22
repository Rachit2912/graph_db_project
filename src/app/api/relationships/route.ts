import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { MOCK_GRAPH_DATA } from '@/lib/mockData';

const ALLOWED_REL_TYPES = new Set([
  'SUPPLIES',
  'USED_IN',
  'REQUIRED_AT',
  'PRODUCES',
  'BACKUP_FOR',
  'SUPPLIES_EQUIPMENT_TO',
]);

// CREATE a relationship between two nodes
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromId, toId, type } = body;

    if (!fromId || !toId || !type) {
      return NextResponse.json({ error: 'fromId, toId, and type are required' }, { status: 400 });
    }

    const cleanFromId = String(fromId).trim();
    const cleanToId = String(toId).trim();
    const cleanType = String(type).trim().toUpperCase();

    if (!ALLOWED_REL_TYPES.has(cleanType)) {
      return NextResponse.json({ error: `Invalid relationship type: ${cleanType}` }, { status: 400 });
    }

    const cypher = `
      MATCH (a), (b)
      WHERE (a.id = $fromId OR elementId(a) = $fromId OR toString(id(a)) = $fromId)
        AND (b.id = $toId OR elementId(b) = $toId OR toString(id(b)) = $toId)
      MERGE (a)-[r:${cleanType}]->(b)
      RETURN r
    `;

    const res = await executeQuery(cypher, { fromId: cleanFromId, toId: cleanToId });

    if (res.isMock || res.error || !res.records.length) {
      const newRel = {
        id: `r_${Date.now()}`,
        type: cleanType as any,
        source: cleanFromId,
        target: cleanToId,
      };
      // Check if relationship already exists in mock data
      const exists = MOCK_GRAPH_DATA.relationships.some(
        (r) => r.source === cleanFromId && r.target === cleanToId && r.type === cleanType
      );
      if (!exists) {
        MOCK_GRAPH_DATA.relationships.push(newRel);
      }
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

    const cleanFromId = String(fromId).trim();
    const cleanToId = String(toId).trim();
    const cleanType = String(type).trim().toUpperCase();

    if (!ALLOWED_REL_TYPES.has(cleanType)) {
      return NextResponse.json({ error: `Invalid relationship type: ${cleanType}` }, { status: 400 });
    }

    const cypher = `
      MATCH (a)-[r:${cleanType}]->(b)
      WHERE (a.id = $fromId OR elementId(a) = $fromId OR toString(id(a)) = $fromId)
        AND (b.id = $toId OR elementId(b) = $toId OR toString(id(b)) = $toId)
      DELETE r
    `;

    const res = await executeQuery(cypher, { fromId: cleanFromId, toId: cleanToId });

    if (res.isMock || res.error) {
      MOCK_GRAPH_DATA.relationships = MOCK_GRAPH_DATA.relationships.filter(
        (r) => !(r.source === cleanFromId && r.target === cleanToId)
      );
      return NextResponse.json({ success: true, isMock: true });
    }

    return NextResponse.json({ success: true, isMock: false });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete relationship' }, { status: 500 });
  }
}
