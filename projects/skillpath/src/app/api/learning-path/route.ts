import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';
import { CYPHER_QUERIES } from '@/lib/cypher';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const candidateId = searchParams.get('candidateId');
  const roleId = searchParams.get('roleId');

  if (!candidateId || !roleId) {
    return NextResponse.json(
      {
        error: 'candidateId and roleId are required',
      },
      { status: 400 }
    );
  }

  const result = await executeQuery(
    CYPHER_QUERIES.FIND_SHORTEST_LEARNING_PATH,
    {
      candidateId,
      roleId,
    }
  );

  if (result.error) {
    return NextResponse.json(
      { error: result.error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    isMock: result.isMock,
    data: result.records,
  });
}
