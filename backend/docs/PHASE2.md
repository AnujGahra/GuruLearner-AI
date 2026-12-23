# GuruLearner AI — Phase 2: Web identity & learning workspace

## What this increment delivers
- Original responsive light/dark website, mobile-width layouts, signup, login, dashboard, profile and protected classroom preview.
- Spring Security form authentication with BCrypt password hashing, server-side HTTP sessions, session fixation protection and CSRF on state-changing requests.
- Flyway versioned migration for PostgreSQL student accounts. No database wipe.
- Same-origin Next.js API adapter; the browser never receives a database password or a localStorage access token.
- Language preference (English, Hindi, Hinglish) persists in PostgreSQL. No live AI yet.
- H2-backed automated identity flow test and live Docker smoke script. CI runs the new tests and web build automatically; the web lockfile and npm ci make installs reproducible.
- React Native source and Python service unchanged.

## Before applying the patches
From your existing GuruLearner-AI repository:
```sh
git status
git log -4 --oneline
git fetch origin
```
Resolve any unfinished merge or pending changes first. Push the Phase 1 baseline if not pushed already. Keep the existing root .env (do not copy .env.example over it). Use test data only.

Unzip the Phase 2 update outside the project (e.g. ~/Downloads). From the existing project root:
```sh
git switch -c feat/phase-2-web-identity
git am --3way "$HOME"/Downloads/GuruLearner-AI-Phase2/patches/*.patch
git log -5 --oneline
```
The five patches automatically create five meaningful commits. If git am stops, inspect git status, resolve the conflict, stage the resolved files, run git am --continue. Use git am --abort to abandon an in-progress patch application. Do not force push or discard local edits. The included overlay is an alternative; don't use both approaches. For modified Phase 1 files, compare instead of blindly overwriting.

## Run using Docker from the existing root
```sh
docker compose up --build -d core website
docker compose ps
docker compose logs --tail=100 core
```
Core will run Flyway automatically; existing PostgreSQL data remains. The Python AI service is unchanged; start it separately if stopped, or run docker compose up -d. The backend needs to start before signing in. Check:
```sh
curl -fsS http://localhost:8080/api/v1/status
curl -fsS http://localhost:8080/actuator/health
docker compose exec db psql -U guru -d gurulearner -c '\dt'
```
Expected tables: student_accounts and flyway_schema_history. Never run docker compose down -v.

### Manual acceptance checklist
1. Open http://localhost:3000; click Get started.
2. Register a test user with an unused email, 12+ character password and Hinglish.
3. Confirm dashboard displays your name and selected language.
4. Open Settings, change display name and language; save.
5. Reload and confirm persisted changes.
6. Open Classroom and use Check backend.
7. Sign out. Visit /dashboard directly: should redirect to /login.
8. Sign in again and confirm the profile survived.
9. Resize browser for mobile-width layout, and test system light/dark mode.
10. Incorrect credentials should fail without showing raw server errors.

### Live API smoke test (optional but recommended)
```sh
python3 backend/scripts/smoke_auth.py
```
Uses a new random local test account and a real cookie jar; checks unauthorized access, missing CSRF, registration, duplicate, failed/successful login, persisted preferences and logout. It intentionally leaves a test account in PostgreSQL. You may inspect only non-sensitive columns:
```sh
docker compose exec db psql -U guru -d gurulearner -c "SELECT id, display_name, email, language, role FROM student_accounts;"
```
Do not query or publish password hashes.

## Git milestone
```sh
git status
git push -u origin feat/phase-2-web-identity
```
Create PR to main; GitHub Actions should run the Phase 1 CI (web, core tests, mobile typecheck, AI smoke). Wait for CI and manual tests to pass. Merge the PR; then:
```sh
git switch main
git pull --ff-only origin main
git tag -a v0.2.0 -m "Web identity and student workspace"
git push origin v0.2.0
```
Don't tag until tests pass. Use squash merge only if you prefer to lose individual patch commits on main; otherwise choose merge commit.

### Alternative: overlay (only if not using git am)
Copy modified files carefully into your existing repo, resolving any differences. Stage backend/core pom.xml, src/main and migration first; commit feat(auth). Stage website and commit feat(web). Stage backend/core/src/test and commit test(auth). Stage backend/docs and backend/scripts and commit docs(phase2). Stage .github/workflows/ci.yml, .gitignore, website/Dockerfile, website/package-lock.json and website/tsconfig.json in a separate build commit (or stage these with the web commit). Never stage .env or your .git directory.

## Architecture and state
Browser → Next.js route /api/core/* (allowlisted paths; proxies GURUSESSION cookies and CSRF headers) → Spring Security + StudentController → StudentService → StudentRepository → PostgreSQL.
Protected server components validate the real session on the backend; access is not just hidden by UI. Profile writes are bound to the authenticated principal, not a client-provided user ID. Local form state uses React; persisted state is PostgreSQL, and authenticated pages use uncached server reads. No unnecessary global store yet; Zustand and TanStack Query are deferred until complex shared classroom state exists. Credentials are not put into browser localStorage or repository.
Session idle expiry: 30 minutes. Default cookie is development-only HTTP, HttpOnly, SameSite=Lax. Backend API CORS is not opened; web calls through its own origin.
In-memory servlet sessions may expire on core restart and are not suitable for horizontally scaled replicas. Add Spring Session Redis or move to managed identity before multi-replica deployment.

## API contract
All write requests need a fresh CSRF token from GET /api/core/auth/csrf; send its headerName/token pair. Login and logout rotate/invalidate CSRF.
| Method | Next.js path | Result |
|---|---|---|
| GET | /api/core/auth/csrf | masked CSRF token |
| POST | /api/core/auth/register | 201, JSON email/password/displayName/language |
| POST | /api/core/auth/login | 204, form-urlencoded email/password, session cookie |
| GET | /api/core/me | student profile, 401 when logged out |
| PATCH | /api/core/me | updated displayName and language |
| POST | /api/core/auth/logout | 204, session invalidated |

## DevOps and production boundary
Current Docker and CI stay in use. Start metrics with docker compose --profile monitoring up -d. The existing Prometheus scrape is still permitted in local development. Before a public staging deployment, protect metrics and core/AI service ports, enable TLS and secure cookies (SESSION_COOKIE_SECURE=true on core), externalized secrets, strict ingress, rate limiting, verified email/password recovery, abuse protection, privacy/consent controls for minors, dependency/security scanning, audit logging, and backup/restore tests. Local account registration is intentionally separate from future OIDC social sign-in. Do not deploy this preview to the open internet or collect real student details yet.

## Next phases
- Phase 2B: email verification, password recovery, OIDC/Google architecture, distributed sessions and native PKCE; defer mobile until requested.
- Phase 3: AI provider interfaces, multilingual model benchmark, grounding/RAG, learner memory.
- Phase 4: streaming STT/TTS, interruption/cancellation and lesson checkpoints.
- Phase 5: scene-driven whiteboard, animation, synchronized captions.
- Phase 6: assessment and learning progress.
- Phase 7: consented avatar, PIP, editable scene timeline, recordings.
- Phase 8: offline packs and on-device inference.
- Phase 9: privacy, safety, accessibility, performance and load tests.
- Phase 10: cloud registry, Kubernetes Helm/GitOps CI/CD, scaling, tracing and dashboards (after staging plan, not now).
- Phase 11: beta and store launch.

## Validation status
The Next.js 15 production build passed, including TypeScript checking. XML/YAML syntax, smoke script syntax, and replay of the patch series were checked. Maven dependency resolution was blocked by the workspace network certificate, Docker was unavailable, and a browser executable was missing. Backend tests, visual browser validation, and the complete Docker smoke flow remain to be verified locally before tagging or public deployment.
