#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');

// Built from char codes so this detector's own source never contains the
// literal blocked term (it would otherwise trip its own check).
const BLOCKED_TERM = String.fromCharCode(119, 111, 109, 112, 105);
const BLOCKED_VENDOR_PATTERN = new RegExp(BLOCKED_TERM, 'i');

// Sandbox/test card numbers that are expected to appear in docs, fixtures and tests.
const ALLOWED_TEST_CARDS = new Set([
  '4242424242424242',
  '4111111111111111',
  '5555555555554444',
  '4000000000000002',
  '4000000000009995',
]);

const SECRET_PATTERNS = [
  { name: 'AWS access key', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'private key block', regex: /-----BEGIN (RSA |EC |OPENSSH |DSA |)?PRIVATE KEY-----/ },
  { name: 'generic API secret assignment', regex: /(api|secret|private|access)[_-]?(key|token)\s*[:=]\s*['"][A-Za-z0-9/+_-]{20,}['"]/i },
  { name: 'JWT-looking token', regex: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
];

const CARD_NUMBER_REGEX = /\b(?:\d[ -]?){13,19}\b/g;

function luhnCheck(digits) {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = parseInt(digits[i], 10);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function getStagedFiles() {
  const output = execSync('git diff --cached --name-only --diff-filter=ACM', {
    encoding: 'utf-8',
  });
  return output.split('\n').filter(Boolean);
}

function isEnvFileToBlock(path) {
  const base = path.split('/').pop();
  if (!base.startsWith('.env')) return false;
  const allowed = ['.env.example', '.env.sample', '.env.template'];
  return !allowed.includes(base);
}

function checkFile(path) {
  const errors = [];

  if (BLOCKED_VENDOR_PATTERN.test(path)) {
    errors.push(`filename contains blocked vendor name: ${path}`);
    return errors;
  }

  if (isEnvFileToBlock(path)) {
    errors.push(`real env file staged (must never be committed): ${path}`);
    return errors;
  }

  let content;
  try {
    content = fs.readFileSync(path, 'utf-8');
  } catch {
    return errors; // deleted or binary/unreadable, skip
  }

  if (content.includes('\u0000')) return errors; // binary file, skip

  content.split('\n').forEach((line, idx) => {
    const lineNo = idx + 1;

    if (BLOCKED_VENDOR_PATTERN.test(line)) {
      errors.push(`blocked vendor name mention at ${path}:${lineNo}`);
    }

    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(line)) {
        errors.push(`possible ${pattern.name} at ${path}:${lineNo}`);
      }
    }

    const matches = line.match(CARD_NUMBER_REGEX) || [];
    for (const match of matches) {
      const digits = match.replace(/[ -]/g, '');
      if (digits.length < 13 || digits.length > 19) continue;
      if (ALLOWED_TEST_CARDS.has(digits)) continue;
      if (luhnCheck(digits)) {
        errors.push(`possible real credit card number at ${path}:${lineNo}`);
      }
    }
  });

  return errors;
}

function main() {
  const files = getStagedFiles();
  const allErrors = [];

  for (const file of files) {
    allErrors.push(...checkFile(file));
  }

  if (allErrors.length > 0) {
    console.error('\nPre-commit security check failed:\n');
    for (const err of allErrors) {
      console.error(`  - ${err}`);
    }
    console.error('\nFix the issues above before committing.\n');
    process.exit(1);
  }

  process.exit(0);
}

main();
