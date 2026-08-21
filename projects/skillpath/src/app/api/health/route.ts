import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';

export async function GET() {
  const result = await executeQuery(
    'RETURN 1 AS ok',
    {}
  );

  return NextResponse.json({
    status: result.error ? 'error' : 'ok',
    database: result.error ? 'disconnected' : 'connected',
  });
}
