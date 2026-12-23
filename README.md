# GuruLearner AI — Phase 1
A runnable-intent foundation for a web and native mobile learning platform. No live AI, auth, production CD or offline inference yet. The classroom is an explicitly labelled preview.

## Prerequisites
Git, Docker Desktop with Compose v2, Node 22, npm. For mobile: Android Studio or macOS + Xcode, and a simulator/device. Start Docker Desktop first.

## Run from root
```sh
cp .env.example .env
docker compose config
docker compose up --build -d
docker compose ps
docker compose logs -f core
```
Ctrl+C exits log viewing only. Visit http://localhost:3000 and /classroom. Check `curl http://localhost:8080/api/v1/status` (expected status and database up) and `curl http://localhost:8000/health` (model_loaded false). Use local trusted network only; the core port is exposed for mobile. Do not use development credentials publicly.

## Mobile (host, not Docker)
```sh
cd mobile
npm install
npx expo install --fix
cp .env.example .env
```
Set EXPO_PUBLIC_API_URL to http://10.0.2.2:8080 for Android emulator, http://localhost:8080 for iOS simulator, or http://YOUR_COMPUTER_LAN_IP:8080 for physical device. Same Wi-Fi, allow local firewall access. Native debug HTTP may need platform-specific development-only network permissions; use HTTPS in production. Run `npm run android` or `npm run ios` (macOS only). Then `npm start` for Metro if not already running. Expo development builds require native toolchains. Restart Metro after changing env. Never put secrets in EXPO_PUBLIC variables.

## Monitoring
`docker compose --profile monitoring up -d` then http://localhost:9090/targets and http://localhost:3001 (local Grafana default admin/admin, change immediately). Prometheus datasource is provisioned; query `up` or `http_server_requests_seconds_count` after requests. No custom dashboards yet.

## Stop / debug
`docker compose logs -f website core ai` ; `docker compose down` preserves database. `docker compose down -v` deletes data, only for intentional reset. For web hot reload: stop website container, then `cd website && npm install && npm run dev`. Backend stays in Docker.

## Git milestones
From root: `git init -b main`. Stage and inspect each slice (`git diff --cached`) before committing:
1. `git add .gitignore .env.example README.md` → `git commit -m "chore: initialize project foundation"`
2. `git add backend/core backend/ai` → `git commit -m "feat: add core and AI service foundations"`
3. `git add website` → `git commit -m "feat: add responsive web classroom preview"`
4. `git add mobile` → `git commit -m "feat: add native mobile classroom preview"`
5. `git add docker-compose.yml backend/infrastructure` → `git commit -m "chore: add local containers and monitoring"`
6. `git add .github` → `git commit -m "ci: add foundation checks"`
Create an empty GitHub repository, then `git remote add origin YOUR_REPO_URL` and `git push -u origin main`. Do not commit .env. After first npm installs, commit generated package-lock.json files and update CI/Dockerfiles from npm install to npm ci. Dependency versions are starter candidates; audit and update before public release. CI checks are provided but have not been executed here.

## Roadmap and acceptance gates
| Phase | Work | Gate / commit |
|---|---|---|
| 1 | Foundation, UI preview, database, Docker, CI, metrics | Both clients see healthy API; ci passes / tag v0.1.0 |
| 2 | OIDC/PKCE, user profile, secure sessions, migrations, RBAC | Login/logout and authorization tests / feat: secure identity |
| 3 | Provider adapters, Hindi English Hinglish, RAG and memory | Grounded answers, deletion controls, evaluation / feat: teacher intelligence |
| 4 | Streaming STT/TTS, WebRTC, cancellation, checkpoints | Interrupt and resume with no stale audio / feat: realtime classroom |
| 5 | Validated scene schema, web Canvas and native Skia, captions | Synchronized deterministic replay / feat: visual teaching |
| 6 | Quizzes, progress, adaptive pedagogy | Cross-device resume and educator review / feat: adaptive learning |
| 7 | Consent-based avatar, PIP, B-roll, timeline, FFmpeg export | Audio/visual sync and licensed assets / feat: lesson studio |
| 8 | Offline lesson packs, SQLite, optional quantized models | Airplane-mode tests on target devices / feat: offline learning |
| 9 | Privacy, child safety, security, load tests, accessibility | Release checklist and measured SLOs / test: release readiness |
| 10 | Registry, Kubernetes, Helm, Terraform, CD, tracing | Staging rollout and rollback verified / ops: staging deployment |
| 11 | Store signing, beta feedback, production launch | Store review, monitoring and incident plan / release: v1.0.0 |

Use feature branches (`git switch -c feat/identity`) and PRs after foundation. CI is implemented as checks only; CD requires cloud and registry credentials. Keep services modular until scaling warrants splitting. Model selection requires hardware, license and language benchmarks. Never claim AI-generated teachers are real humans.

## Architecture
Web uses a server-side status proxy; mobile calls core directly on the development network. Core owns relational data. Python AI is an independent placeholder with no model loaded. No authentication or student data collection in this release. Add versioned contracts before streaming features. The web and mobile previews share visual tokens conceptually, not runtime code. Future state management: Zustand and TanStack Query when authenticated data flows exist.
