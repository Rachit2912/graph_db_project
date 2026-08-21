import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/neo4j';

// Resume skill parser / extractor & normalizer
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { candidateId, resumeText } = body;

    if (!resumeText) {
      return NextResponse.json({ error: 'resumeText is required' }, { status: 400 });
    }

    // Skill extraction & normalization engine (matches keywords against skill taxonomy)
    const SKILL_DICTIONARY = [
      { id: 'sk_python', name: 'Python Programming', category: 'Language', keywords: ['python', 'django', 'fastapi', 'flask', 'pandas'] },
      { id: 'sk_docker', name: 'Docker Containerization', category: 'DevOps', keywords: ['docker', 'container', 'docker-compose'] },
      { id: 'sk_rest_api', name: 'REST & GraphQL APIs', category: 'Backend', keywords: ['rest', 'graphql', 'api', 'microservices'] },
      { id: 'sk_sql', name: 'Relational SQL', category: 'Database', keywords: ['sql', 'postgresql', 'mysql', 'queries'] },
      { id: 'sk_kubernetes', name: 'Kubernetes Orchestration', category: 'Infrastructure', keywords: ['kubernetes', 'k8s', 'helm', 'kubectl'] },
      { id: 'sk_graph_db', name: 'CognoDB / openCypher Graph DB', category: 'Database', keywords: ['graph', 'cypher', 'neo4j', 'cognodb', 'nodes'] },
      { id: 'sk_react', name: 'React / Next.js Frontend', category: 'Frontend', keywords: ['react', 'next.js', 'typescript', 'frontend', 'tailwind'] }
    ];

    const lowerText = resumeText.toLowerCase();
    const extractedSkills = SKILL_DICTIONARY.filter(item =>
      item.keywords.some(kw => lowerText.includes(kw))
    );

    // Save extracted skills to candidate node in CognoDB if database is available
    if (candidateId) {
      for (const sk of extractedSkills) {
        const cypher = `
          MATCH (c:Candidate {id: $candidateId})
          MERGE (s:Skill {id: $skId})
          SET s.name = $skName, s.category = $skCategory
          MERGE (c)-[:HAS_SKILL]->(s)
        `;
        await executeQuery(cypher, { candidateId, skId: sk.id, skName: sk.name, skCategory: sk.category });
      }
    }

    return NextResponse.json({
      success: true,
      candidateId: candidateId || 'cand_alex',
      extractedSkills: extractedSkills.map(s => ({ id: s.id, name: s.name, category: s.category })),
      message: `Successfully parsed resume and extracted ${extractedSkills.length} normalized skills!`
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to parse resume' }, { status: 500 });
  }
}
