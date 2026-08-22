import neo4j, { Driver, Session } from 'neo4j-driver';

// Cache driver across hot reloads in Next.js development
let driverInstance: Driver | null = null;

export function getNeo4jDriver(): Driver | null {
  const uri = process.env.COGNO_DB_URI || process.env.NEO4J_URI;
  const user = process.env.COGNO_DB_USER || process.env.NEO4J_USER || 'cognodb';
  const password = process.env.COGNO_DB_PASSWORD || process.env.NEO4J_PASSWORD;

  if (!uri || !password) {
    return null;
  }

  if (!driverInstance) {
    try {
      driverInstance = neo4j.driver(
        uri,
        neo4j.auth.basic(user, password),
        {
          maxConnectionLifetime: 3 * 60 * 1000,
          maxConnectionPoolSize: 50,
          connectionAcquisitionTimeout: 5000,
        }
      );
    } catch (err) {
      console.error('Failed to initialize Neo4j/CognoDB driver:', err);
      return null;
    }
  }

  return driverInstance;
}

export async function executeQuery<T = any>(
  cypher: string,
  params: Record<string, any> = {}
): Promise<{ records: T[]; isMock: boolean; error?: string }> {
  const driver = getNeo4jDriver();

  if (!driver) {
    return { records: [], isMock: true, error: 'Database credentials not configured (COGNO_DB_URI / COGNO_DB_PASSWORD).' };
  }

  let session: Session | null = null;
  try {
    session = driver.session();
    const result = await session.run(cypher, params);
    const records = result.records.map((record) => {
      const obj: any = {};
      record.keys.forEach((key) => {
        const value = record.get(key);
        obj[key] = formatNeo4jValue(value);
      });
      return obj as T;
    });
    return { records, isMock: false };
  } catch (err: any) {
    console.error('CognoDB query execution error:', err);
    return {
      records: [],
      isMock: false,
      error: err.message || 'Error connecting to CognoDB database',
    };
  } finally {
    if (session) {
      await session.close();
    }
  }
}

function formatNeo4jValue(val: any): any {
  if (val === null || val === undefined) return val;

  // Handle Neo4j Node
  if (typeof val === 'object' && 'labels' in val && 'properties' in val) {
    const formattedProps = formatNeo4jValue(val.properties) || {};
    const stringId = formattedProps.id !== undefined && formattedProps.id !== null
      ? String(formattedProps.id)
      : (val.identity !== undefined && val.identity !== null ? String(val.identity) : '');

    return {
      id: stringId,
      labels: val.labels,
      properties: { ...formattedProps, id: stringId },
    };
  }

  // Handle Neo4j Relationship
  if (typeof val === 'object' && 'type' in val && 'properties' in val) {
    const formattedProps = formatNeo4jValue(val.properties) || {};
    return {
      id: val.identity !== undefined && val.identity !== null ? String(val.identity) : (formattedProps.id ? String(formattedProps.id) : undefined),
      type: val.type,
      startNodeId: val.start !== undefined && val.start !== null ? String(val.start) : undefined,
      endNodeId: val.end !== undefined && val.end !== null ? String(val.end) : undefined,
      properties: formattedProps,
    };
  }

  // Handle Neo4j Integer (Integer objects with low/high)
  if (typeof val === 'object' && 'low' in val && 'high' in val) {
    return val.toNumber();
  }

  // Handle Arrays
  if (Array.isArray(val)) {
    return val.map(formatNeo4jValue);
  }

  // Handle Plain Objects
  if (typeof val === 'object') {
    const res: any = {};
    for (const k of Object.keys(val)) {
      res[k] = formatNeo4jValue(val[k]);
    }
    return res;
  }

  return val;
}
