export interface SkillNode {
  id: string;
  name: string;
  category: string;
  demandScore: number; // 1-100
}

export interface RoleNode {
  id: string;
  title: string;
  avgSalaryUSD: number;
  category: string;
}

export interface CourseNode {
  id: string;
  title: string;
  provider: string;
  durationHours: number;
  rating: number;
}

export const SKILLPATH_CYPHER_QUERIES = {
  // 1. Calculate Candidate Skill Match % and Skill Gap
  GET_SKILL_GAP: `
    MATCH (r:Role {id: $roleId})-[:REQUIRES_SKILL]->(reqSkill:Skill)
    OPTIONAL MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(candSkill:Skill)

    WITH r, collect(DISTINCT reqSkill) AS requiredSkills, collect(DISTINCT candSkill) AS acquiredSkills

    WITH r, requiredSkills, acquiredSkills,
         [s IN requiredSkills WHERE s IN acquiredSkills] AS matchedSkills,
         [s IN requiredSkills WHERE NOT s IN acquiredSkills] AS missingSkills

    RETURN
      r.title AS targetRoleTitle,
      r.avgSalaryUSD AS avgSalaryUSD,
      size(requiredSkills) AS totalRequiredCount,
      size(matchedSkills) AS matchedCount,
      toInteger((toFloat(size(matchedSkills)) / size(requiredSkills)) * 100) AS matchPercentage,
      [s IN matchedSkills | {id: s.id, name: s.name, category: s.category}] AS matchedSkillList,
      [s IN missingSkills | {id: s.id, name: s.name, category: s.category}] AS missingSkillList
  `,

  // 2. Multi-hop Shortest Learning Path Discovery
  FIND_SHORTEST_LEARNING_PATH: `
    MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(currentSkill:Skill)
    MATCH (r:Role {id: $roleId})-[:REQUIRES_SKILL]->(targetSkill:Skill)
    WHERE NOT (c)-[:HAS_SKILL]->(targetSkill)

    MATCH p = shortestPath((currentSkill)-[:PREREQUISITE_FOR|ENABLES*..5]->(targetSkill))
    OPTIONAL MATCH (course:Course)-[:TEACHES]->(targetSkill)

    RETURN
      targetSkill.name AS missingSkill,
      [n IN nodes(p) WHERE n:Skill | n.name] AS prerequisiteChain,
      collect(DISTINCT {
        courseId: course.id,
        title: course.title,
        provider: course.provider,
        durationHours: course.durationHours
      }) AS recommendedCourses
  `
};
