## Release checklist (Sepolia → Mainnet)

### A) Contracts

- [ ] Compiler version pinned (Solidity `0.8.28`), optimizer settings documented
- [ ] All tests passing (`contracts/npm test`)
- [ ] Deploy using `SAFE_ADDRESS` and `ORACLE_ADDRESS` configured
- [ ] Transfer `DEFAULT_ADMIN_ROLE` to Safe; deployer renounces where appropriate
- [ ] Contracts verified on explorer (`contracts/npm run verify:sepolia`)
- [ ] Emergency pause tested in staging

### B) App + workers

- [ ] `DATABASE_URL` uses production Postgres; migrations applied (`prisma migrate deploy`)
- [ ] `NEXTAUTH_SECRET` set; bootstrap admin disabled
- [ ] Redis configured; scheduler adds repeatable jobs; worker healthy
- [ ] Health endpoint `/api/health` returns `{ ok: true }`
- [ ] Observability: logs collected, alerts configured (indexer failures, integrity alerts)

### C) Security + operations

- [ ] Threat model reviewed (`docs/threat_model.md`)
- [ ] Incident runbook reviewed (`docs/runbooks/incident_response.md`)
- [ ] Safe owners confirmed; recovery procedures documented
- [ ] External contract audit completed (or explicitly accepted risk for MVP)

