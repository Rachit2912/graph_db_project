# SkillPath AI — Career Skill-Gap Navigator & Shortest Learning Path Finder

SkillPath AI is a career navigation engine built on **CognoDB Cloud** using **openCypher**. It analyzes candidate skills against target role requirements, calculates skill gap compatibility, and discovers the **shortest prerequisite learning path** to achieve job readiness.

---

## 1. Why a Graph Database?
Mapping career transitions (`Candidate -> Acquired Skills -> Required Role Skills -> Prerequisites -> Courses`) is inherently a graph problem.

Finding prerequisite chains (`Docker -> K8s`) or skill paths in relational SQL requires nested JOINs across 5+ junction tables. In openCypher, discovering shortest prerequisite paths takes a single query:

```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(currentSkill:Skill)
MATCH (r:Role {id: $roleId})-[:REQUIRES_SKILL]->(targetSkill:Skill)
WHERE NOT (c)-[:HAS_SKILL]->(targetSkill)

MATCH p = shortestPath((currentSkill)-[:PREREQUISITE_FOR|ENABLES*..5]->(targetSkill))
RETURN targetSkill.name, p
```

---

## 2. Graph Data Model

```
(Candidate:Alex) ──[HAS_SKILL]──> (Docker:Skill) ──[PREREQUISITE_FOR]──> (Kubernetes:Skill)
                                                                                  ▲
(MLOps Engineer:Role) ──────────────[REQUIRES_SKILL]──────────────────────────────┤
                                                                                  │
(K8s Masterclass:Course) ─────────────[TEACHES]───────────────────────────────────┘
```

---

## 3. How to Run & Test Locally

```bash
cd projects/skillpath
npm install

# 1. Seed CognoDB Graph
npm run seed

# 2. Build & Start App
npm run build
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.
