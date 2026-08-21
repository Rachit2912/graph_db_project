import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';

// Role & Skill CRUD
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, roleId, roleTitle, avgSalaryUSD, skillId, skillName, skillCategory } = body;

    if (action === 'CREATE_ROLE') {
      const cypher = `
        MERGE (r:Role {id: $roleId})
        SET r.title = $roleTitle, r.avgSalaryUSD = toInteger($avgSalaryUSD)
        RETURN r
      `;
      await executeQuery(cypher, { roleId, roleTitle, avgSalaryUSD });
      return NextResponse.json({ success: true, message: `Role "${roleTitle}" created!` });
    }

    if (action === 'ADD_REQUIRED_SKILL') {
      const cypher = `
        MATCH (r:Role {id: $roleId})
        MERGE (s:Skill {id: $skillId})
        SET s.name = $skillName, s.category = $skillCategory
        MERGE (r)-[:REQUIRES_SKILL]->(s)
      `;
      await executeQuery(cypher, { roleId, skillId, skillName, skillCategory });
      return NextResponse.json({ success: true, message: `Skill "${skillName}" required for role ${roleId}!` });
    }

    if (action === 'REMOVE_REQUIRED_SKILL') {
      const cypher = `
        MATCH (r:Role {id: $roleId})-[rel:REQUIRES_SKILL]->(s:Skill {id: $skillId})
        DELETE rel
      `;
      await executeQuery(cypher, { roleId, skillId });
      return NextResponse.json({ success: true, message: `Skill ${skillId} removed from role ${roleId}!` });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Role CRUD failed' }, { status: 500 });
  }
}
