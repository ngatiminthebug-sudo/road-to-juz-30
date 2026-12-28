# Dependency and CI reproducibility audit

## Findings

1. The development branch contains `package.json` but no tracked `package-lock.json`.
2. GitHub Actions installs dependencies with `npm install`, so the exact transitive dependency graph is not pinned by a committed lockfile.
3. The latest observed CI install reported 30 vulnerabilities: 19 moderate, 10 high, and 1 critical. The install output alone does not identify the vulnerable package paths or whether each issue is exploitable in the shipped browser application.
4. Several transitive packages emitted deprecation warnings, including older `tar`, `glob`, and `uuid` versions.

## Risk

Without a lockfile, CI runs may resolve different transitive versions over time. The vulnerability count should not be treated as a verified application exploit, but it is a release-blocking item until the dependency tree is captured and reviewed.

## Safe remediation sequence

1. Generate and commit a lockfile using the project's intended Node/npm versions.
2. Change CI installation from `npm install` to `npm ci` after confirming the lockfile works.
3. Run `npm audit --json` and record the affected package, dependency path, advisory, and fix availability for each finding.
4. Update direct dependencies in controlled groups; avoid `npm audit fix --force` unless breaking changes are reviewed and tested.
5. Run unit tests and Firestore Emulator tests after each update.
6. Re-check the audit report and document any accepted residual risk.

## Release status

Dependency review is incomplete. Do not claim the dependency vulnerabilities are fixed until the package-level audit and regression tests are complete.
