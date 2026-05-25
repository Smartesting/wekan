# Wekan - Tester Environment Deployment Notes

## Fork Info

- **Fork URL:** https://github.com/alevern/wekan
- **Baseline branch:** `tester-env-baseline`
- **Baseline commit:** (see submodule pin)
- **Upstream:** https://github.com/wekan/wekan
- **Fork purpose:** Tester-env submodule for RL agent training scenarios

## Deployment

CLI: `./tester-env` (at repo root)

Commands:
```
./tester-env deploy   # Build image, start MongoDB 7 replica set + Wekan, wait for ready
./tester-env seed     # Create admin user and deterministic Atlas Launch Readiness board
./tester-env verify   # Assert seed data integrity via MongoDB queries
./tester-env reset    # Stop containers, remove all volumes (clean slate)
./tester-env stop     # Stop containers (preserves data volumes)
./tester-env logs     # Tail container logs
./tester-env status   # Show container status and app responsiveness
```

Full reset-deploy-seed-verify cycle:
```
./tester-env reset && ./tester-env deploy && ./tester-env seed && ./tester-env verify
```

## Build Method

- **Method:** `docker compose up --build` using repo's `docker-compose.yml`
- **Source:** Bind-mounted into wekan container for editable-source mutations
- **App image:** Custom Dockerfile: `node:24.16.0` base, Meteor 3.4.1 installed via curl, `NODE_ENV=development` + `PUPPETEER_SKIP_DOWNLOAD=true`
- **DB image:** `mongo:7` with replica set initialization
- **Services:** wekan (port 3000), wekandb (port 27017)
- **Volumes:** wekan-db, wekan-files, wekan-db-dump

## Runtime Fixups

1. **Node 24.16.0 + Meteor 3.4.1:** Upstream defaults to older Node/Meteor; test-env Dockerfile pins Node 24.16.0 and installs Meteor 3.4.1 (tool 3.5.0-beta.10) via curl
2. **NODE_ENV=development:** Required so `npm install` includes devDependencies (rspack)
3. **PUPPETEER_SKIP_DOWNLOAD=true:** Avoids downloading Chromium during npm install
4. **Bind mounts:** `./sandstorm.js` and `./npm-packages` (jade loader) plus `./client`, `./server`, `./models`, `./config`, `./imports`, `./public`, `./rspack.config.js`
5. **MongoDB replica set:** Required by Meteor oplog tailing; initialized via init script

## Caveats

- First deploy takes 2-3 minutes due to Meteor development build compilation
- Hot-reload works for source edits after initial build (no rebuild needed for most mutations)
- Container names are fixed (`wekan-app`, `wekan-db`); no `--run-id` isolation yet
- No Docker-in-Docker; Meteor build runs inside the container at startup

## Credentials

- **Admin user:** `admin`
- **Admin password:** `WekanSeedAdmin!2026`
- **Admin email:** `admin@atlas.example.test`

## URLs

- **Local:** http://localhost:3000
- **Browser MCP:** http://host.docker.internal:3000
- **Sign up:** http://localhost:3000/sign-up (available before seed)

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
