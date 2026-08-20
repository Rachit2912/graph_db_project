# Cyclic Dependency Finder — CognoDB Graph Engine

A CLI tool and web dashboard designed for developer teams to catch circular dependencies in JavaScript/TypeScript codebases before they break production builds.

---

## 1. Why a Graph Database?
Circular dependency detection (`Module A -> Module B -> Module C -> Module A`) is a graph cycle problem. Finding variable-length loops in SQL requires heavy recursive CTEs (`WITH RECURSIVE`). In **CognoDB / openCypher**, cycle detection takes a single expressive query:

```cypher
MATCH path = (m:Module)-[:DEPENDS_ON*1..8]->(m)
RETURN path, nodes(path) AS cycleNodes
```

---

## 2. Real-World User & CI Integration Flow

How a developer/project integrates this:

1. **Local CLI or CI Pre-Commit Guard:**
   Developers run `npx check-cycles` in pre-commit or GitHub Actions PR workflow.
2. **AST Parsing:**
   The scanner parses `import` statements and streams the dependency graph to CognoDB.
3. **Cycle Report Dashboard:**
   Developers open `http://localhost:3001` to view interactive cycle loops and exact link break suggestions.

---

## 3. How to Run & Test Locally

```bash
cd projects/cyclic-dependency-finder
npm install

# 1. Run CLI Scanner
npx check-cycles

# 2. Seed CognoDB (if COGNO_DB_URI configured in .env)
npm run seed

# 3. Start Local Dashboard
npm start
```
Open [http://localhost:3001](http://localhost:3001) in your browser.
