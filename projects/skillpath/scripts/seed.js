const neo4j = require('neo4j-driver');
require('dotenv').config({ path: '.env.local' });

const uri = process.env.COGNO_DB_URI || process.env.NEO4J_URI;
const user = process.env.COGNO_DB_USER || process.env.NEO4J_USER || 'cognodb';
const password = process.env.COGNO_DB_PASSWORD || process.env.NEO4J_PASSWORD;

if (!uri || !password) {
  console.log('Skipping CognoDB seed: Credentials not configured in .env.local');
  process.exit(0);
}

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

async function seed() {
  const session = driver.session();
  console.log('Seeding SkillPath Career Graph into CognoDB...');

  try {
    await session.run('MATCH (n) DETACH DELETE n');

    // Create Candidate, Skills, Roles, and Courses
    await session.run(`
      CREATE (c:Candidate {id: 'cand_alex', name: 'Alex Chen', title: 'Backend Developer'})

      CREATE (s1:Skill {id: 'sk_python', name: 'Python Programming', category: 'Language'})
      CREATE (s2:Skill {id: 'sk_docker', name: 'Docker Containerization', category: 'DevOps'})
      CREATE (s3:Skill {id: 'sk_rest_api', name: 'REST & GraphQL APIs', category: 'Backend'})
      CREATE (s4:Skill {id: 'sk_sql', name: 'Relational SQL', category: 'Database'})
      CREATE (s5:Skill {id: 'sk_kubernetes', name: 'Kubernetes Orchestration', category: 'Infrastructure'})
      CREATE (s6:Skill {id: 'sk_graph_db', name: 'CognoDB / openCypher Graph DB', category: 'Database'})

      CREATE (r1:Role {id: 'role_mlops', title: 'Senior MLOps & AI Infrastructure Engineer', avgSalaryUSD: 175000})

      CREATE (c1:Course {id: 'crs_k8s', title: 'Production K8s Architecture & Helm', provider: 'Cloud Native Academy', durationHours: 18})
      CREATE (c2:Course {id: 'crs_graph', title: 'Mastering openCypher & CognoDB Graph Databases', provider: 'Wexa AI Learning', durationHours: 12})

      CREATE (c)-[:HAS_SKILL]->(s1)
      CREATE (c)-[:HAS_SKILL]->(s2)
      CREATE (c)-[:HAS_SKILL]->(s3)
      CREATE (c)-[:HAS_SKILL]->(s4)

      CREATE (r1)-[:REQUIRES_SKILL]->(s1)
      CREATE (r1)-[:REQUIRES_SKILL]->(s2)
      CREATE (r1)-[:REQUIRES_SKILL]->(s3)
      CREATE (r1)-[:REQUIRES_SKILL]->(s4)
      CREATE (r1)-[:REQUIRES_SKILL]->(s5)
      CREATE (r1)-[:REQUIRES_SKILL]->(s6)

      CREATE (s2)-[:PREREQUISITE_FOR]->(s5)
      CREATE (s4)-[:PREREQUISITE_FOR]->(s6)

      CREATE (c1)-[:TEACHES]->(s5)
      CREATE (c2)-[:TEACHES]->(s6)
    `);

    console.log('✅ Successfully seeded SkillPath Career Graph!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await session.close();
    await driver.close();
  }
}

seed();
