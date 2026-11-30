#!/usr/bin/env node
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROJECTS = ['backend', 'frontend'];

function hasCoverageScript(projectDir) {
  const pkgPath = path.join(projectDir, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    return false;
  }
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  return Boolean(pkg.scripts && pkg.scripts['test:cov']);
}

function runCoverage(projectDir) {
  const result = spawnSync('npm', ['run', 'test:cov'], {
    cwd: projectDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  return result.status === 0;
}

function main() {
  let allPassed = true;

  for (const project of PROJECTS) {
    const projectDir = path.join(__dirname, '..', project);

    if (!hasCoverageScript(projectDir)) {
      console.log(`\nSkipping "${project}": no "test:cov" script configured yet.`);
      continue;
    }

    console.log(`\nRunning coverage for "${project}"...`);
    if (!runCoverage(projectDir)) {
      console.error(`\nCoverage check failed for "${project}".`);
      allPassed = false;
    }
  }

  if (!allPassed) {
    console.error('\nPre-push coverage check failed. Fix the failing project(s) before pushing.\n');
    process.exit(1);
  }

  process.exit(0);
}

main();
