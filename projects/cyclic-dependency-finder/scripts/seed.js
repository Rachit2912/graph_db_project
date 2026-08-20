const neo4j = require('neo4j-driver');
require('dotenv').config();

const uri = process.env.COGNO_DB_URI || process.env.NEO4J_URI;
const user = process.env.COGNO_DB_USER || process.env.NEO4J_USER || 'cognodb';
const password = process.env.COGNO_DB_PASSWORD || process.env.NEO4J_PASSWORD;

if (!uri || !password) {
  console.log('Skipping CognoDB seed: Credentials not configured in .env');
  process.exit(0);
}

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

async function seed() {
  const session = driver.session();
  console.log('Seeding Cyclic Dependency Graph into CognoDB...');

  try {
    await session.run('MATCH (n) DETACH DELETE n');

    const modules = [
      'src/services/auth.ts',
      'src/services/user.ts',
      'src/services/permissions.ts',
      'src/components/Header.tsx',
      'src/components/Navigation.tsx'
    ];

    for (const m of modules) {
      await session.run('CREATE (n:Module {name: $m, path: $m})', { m });
    }

    const rels = [
      { from: 'src/services/auth.ts', to: 'src/services/user.ts' },
      { from: 'src/services/user.ts', to: 'src/services/permissions.ts' },
      { from: 'src/services/permissions.ts', to: 'src/services/auth.ts' },
      { from: 'src/components/Header.tsx', to: 'src/components/Navigation.tsx' },
      { from: 'src/components/Navigation.tsx', to: 'src/components/Header.tsx' }
    ];

    for (const r of rels) {
      await session.run(
        'MATCH (a:Module {name: $from}), (b:Module {name: $to}) CREATE (a)-[:DEPENDS_ON]->(b)',
        r
      );
    }

    console.log('✅ Successfully seeded Cyclic Dependency Graph!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await session.close();
    await driver.close();
  }
}

seed();
