# Wekan - Tester Environment Deployment Notes

## Fork Info

- **Fork URL:** https://github.com/alevern/wekan
- **Baseline branch:** `tester-env-baseline`
- **Baseline commit:** (see submodule pin)
- **Upstream:** https://github.com/wekan/wekan
- **Fork purpose:** Tester-env submodule for RL agent training scenarios

## Deployment

CLI: `./tester-env` (at repo root)

Commands (every command honors `--run-id <id>` and `--port <port>`; flags win,
`$RUN_ID`/`$PORT` env from `scripts/rl-env` is the fallback, defaults are
`default` and `3000`):
```
./tester-env deploy --run-id <id> --port <port>   # Build image, start MongoDB 7 replica set + Wekan, wait for ready at the requested port
./tester-env seed --run-id <id> --port <port>     # Create admin user and deterministic Atlas Launch Readiness board
./tester-env verify --run-id <id> --port <port>   # Assert seed data integrity via MongoDB queries
./tester-env reset --run-id <id>                  # Stop owned containers, remove owned volumes (clean slate)
./tester-env stop --run-id <id>                   # Stop owned containers (preserves data volumes)
./tester-env logs --run-id <id>                   # Tail container logs
./tester-env status --run-id <id> --port <port>   # Show container status and app responsiveness at the requested port
```

Full reset-deploy-seed-verify cycle:
```
./tester-env reset --run-id <id> && ./tester-env deploy --run-id <id> --port <port> && ./tester-env seed --run-id <id> --port <port> && ./tester-env verify --run-id <id> --port <port>
```

Run scoping: compose project `tester-env-wekan[-<run-id>]`, containers
`tester-env-wekan-app[-<run-id>]` / `tester-env-wekan-db[-<run-id>]`, volumes
scoped by project. The requested host port is published to container 3000 via
`docker-compose.tester-env.yml` and baked into `ROOT_URL`; readiness is probed
at that port and deploy fails instead of claiming success. Legacy fixed names
(`wekan-app`/`wekan-db`, `wekan_*` volumes) are never touched.

## Build Method

- **Method:** `docker compose up --build` using repo's `docker-compose.yml`
- **Source:** Bind-mounted into wekan container for editable-source mutations
- **App image:** Custom Dockerfile: `node:24.16.0` base, Meteor 3.4.1 installed via curl, `NODE_ENV=development` + `PUPPETEER_SKIP_DOWNLOAD=true`
- **DB image:** `mongo:7` with replica set initialization
- **Services:** wekan (container 3000, published at the requested `--port`), wekandb (port 27017)
- **Volumes:** wekan-db, wekan-files, wekan-db-dump (scoped per compose project)

## Runtime Fixups

1. **Node 24.16.0 + Meteor 3.4.1:** Upstream defaults to older Node/Meteor; test-env Dockerfile pins Node 24.16.0 and installs Meteor 3.4.1 (tool 3.5.0-beta.10) via curl
2. **NODE_ENV=development:** Required so `npm install` includes devDependencies (rspack)
3. **PUPPETEER_SKIP_DOWNLOAD=true:** Avoids downloading Chromium during npm install
4. **Bind mounts:** `./sandstorm.js` and `./npm-packages` (jade loader) plus `./client`, `./server`, `./models`, `./config`, `./imports`, `./public`, `./rspack.config.js`
5. **MongoDB replica set:** Required by Meteor oplog tailing; initialized via init script

## Caveats

- First deploy takes 2-3 minutes due to Meteor development build compilation
- Hot-reload works for source edits after initial build (no rebuild needed for most mutations)
- Container names are run-scoped (`tester-env-wekan-app[-<run-id>]`,
  `tester-env-wekan-db[-<run-id>]`) via `--run-id`; legacy fixed names
  (`wekan-app`, `wekan-db`) are never created or removed by this CLI
- No Docker-in-Docker; Meteor build runs inside the container at startup

## Credentials

- **Admin user:** `admin`
- **Admin password:** `WekanSeedAdmin!2026`
- **Admin email:** `admin@atlas.example.test`

## URLs

- **Local:** http://localhost:<port> (requested `--port`; container stays 3000)
- **Browser MCP:** http://host.docker.internal:<port>
- **Sign up:** http://localhost:<port>/sign-up (available before seed)

## Seed Data — Atlas Launch Readiness

**Theme:** Atlas Launch Readiness

**Board:** Atlas Launch Readiness (`/b/seedBoardAtlas/atlas-launch-readiness`)

**Lists (4):**
1. Backlog (3 cards)
2. In Progress (2 cards)
3. Review (2 cards)
4. Done (1 card)

**Cards (8):**
- Backlog: Finalize Terraform modules, Configure Prometheus alerts, Write runbook for on-call
- In Progress: Load-test API gateway (due date set), Set up staging environment
- Review: Security audit IAM roles, Review launch checklist
- Done: Deploy v3.2 to production

**Labels:** Milestone (green), Risk (red), Customer (blue), Docs (yellow)
**Checklist:** "Launch Day Checklist" with 4 items on "Review launch checklist" card
**Due date:** Set on "Load-test API gateway" card

## Browser Smoke Evidence

- Sign-up/login: admin/admin12345 (smoke), admin/WekanSeedAdmin!2026 (seed)
- Board/lists/cards CRUD verified
- Reset/clean slate verified: after reset+redeploy, old credentials rejected, no smoke data visible
- Mutation smoke: customHeadRender.js productName change from "Wekan" to "Wekan-MUTANT-SMOKE" reflected in `<title>`; restored and verified no lingering mutation

## Deterministic Seed Verification

- `./tester-env verify` runs MongoDB queries asserting:
  - Admin user exists with correct username/email
  - Board "Atlas Launch Readiness" exists with slug `seedBoardAtlas`
  - 4 lists: Backlog, In Progress, Review, Done
  - 8 cards across lists
  - Labels: Milestone, Risk, Customer, Docs
  - Checklist "Launch Day Checklist" with 4 items
  - Due date present on "Load-test API gateway"
