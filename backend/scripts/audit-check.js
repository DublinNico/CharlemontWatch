// CI audit gate: fails on high/critical advisories in production dependencies,
// except the advisories listed in IGNORED. npm audit has no per-advisory
// ignore option, so this reads its JSON output instead.
//
// Usage: npm audit --omit=dev --json | node scripts/audit-check.js

const IGNORED = {
  // MongoDB driver SRV validation (fixed only in mongodb 7.8, which needs
  // mongoose 9). Low risk here: the connection string is our own MONGODB_URI,
  // never user input. Remove this entry after upgrading to mongoose 9.
  'GHSA-qmhq-mh7j-xr7c': 'mongoose 7 -> 9 upgrade pending',
};

const BLOCKING = new Set(['high', 'critical']);

let input = '';
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  const { vulnerabilities = {} } = JSON.parse(input);

  // Collects the advisory URLs a package is affected by, following
  // "via" links to the packages it depends on
  const advisoriesFor = (name, seen = new Set()) => {
    if (seen.has(name) || !vulnerabilities[name]) return [];
    seen.add(name);
    return vulnerabilities[name].via.flatMap(v =>
      typeof v === 'string' ? advisoriesFor(v, seen) : [v]
    );
  };

  const failures = [];
  for (const [name, vuln] of Object.entries(vulnerabilities)) {
    const open = advisoriesFor(name).filter(a =>
      BLOCKING.has(a.severity) && !Object.keys(IGNORED).some(id => a.url.endsWith(id))
    );
    if (open.length) failures.push(`${name}: ${open.map(a => a.url).join(', ')}`);
  }

  for (const [id, reason] of Object.entries(IGNORED)) {
    console.log(`Ignoring ${id} (${reason})`);
  }

  if (failures.length) {
    console.error('High/critical advisories in production dependencies:');
    failures.forEach(f => console.error(`  ${f}`));
    process.exit(1);
  }
  console.log('No unignored high/critical advisories in production dependencies.');
});
