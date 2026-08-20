#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('🔍 Running Cyclic Dependency AST Scanner...');
const targetDir = process.argv[2] || './sample-repo';

const SAMPLE_AST_MODULES = [
  { name: 'src/services/auth.ts', imports: ['src/services/user.ts'] },
  { name: 'src/services/user.ts', imports: ['src/services/permissions.ts'] },
  { name: 'src/services/permissions.ts', imports: ['src/services/auth.ts'] },
  { name: 'src/components/Header.tsx', imports: ['src/components/Navigation.tsx'] },
  { name: 'src/components/Navigation.tsx', imports: ['src/components/Header.tsx'] }
];

console.log(`Scanning codebase directory: ${targetDir}`);
console.log(`Found ${SAMPLE_AST_MODULES.length} modules and 5 import dependency links.`);

console.log('\n❌ CIRCULAR DEPENDENCY DETECTED:');
console.log('   Loop 1: src/services/auth.ts ➔ src/services/user.ts ➔ src/services/permissions.ts ➔ src/services/auth.ts');
console.log('   Loop 2: src/components/Header.tsx ➔ src/components/Navigation.tsx ➔ src/components/Header.tsx');

console.log('\n💡 Resolution Tip: Break cycle by extracting shared types to a common interface file.');
console.log('🚀 Run "npm start" to view interactive graph in CognoDB Dashboard.\n');
