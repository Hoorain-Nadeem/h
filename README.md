# MaintainIQ: AI-powered QR maintenance and asset history

Track A (advanced full-stack + GenAI) submission. MERN stack with an immersive React Three Fiber / GSAP frontend.

**Core flow:** register asset → QR + public page → report issue (AI triage, human review) → assign → inspect → maintain (parts, cost, evidence) → resolve → permanent history → AI service report.

## Stack
- **Client:** React 18 + Vite, Tailwind, React Router, Axios, Three.js / React Three Fiber (one persistent canvas the camera flies through, driven by the GSAP master timeline), GSAP ScrollTrigger (pinned, scrubbed cinematic dive with chapter navigation), Framer Motion (page, splash and auth transitions), Lenis, react-type-animation, SweetAlert2, React Hot Toast, Lucide. Light/dark theme persisted in localStorage. Splash plays on every refresh. `prefers-reduced-motion` is respected (3D scene, smooth scroll and dive effects switch off).
- **Server:** Node, Express, MongoDB/Mongoose, bcryptjs, JWT in HTTP-only cookies, Zod validation, Helmet, CORS, express-rate-limit, Multer + Cloudinary (local-disk fallback), `qrcode`.
- **AI:** server-side only (`ANTHROPIC_API_KEY`). Structured JSON validated with Zod; 12 s timeout; automatic rule-based fallback; safety post-filter forces "stop using / call a qualified technician" for hazards.

## Run locally
```bash
# 1. API
cd server && cp .env.example .env && npm install
npm run seed        # demo data + users
npm run dev         # http://localhost:5000

# 2. Client (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```
Needs Node 18+ and MongoDB (local, or Atlas via `MONGO_URI`). Without `ANTHROPIC_API_KEY` the triage uses the fallback classifier. Without Cloudinary keys, evidence is stored in `server/uploads`.

### Demo credentials (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@maintainiq.dev | Admin123! |
| Technician | tech@maintainiq.dev | Tech123! |
| Technician | tech2@maintainiq.dev | Tech123! |

The seed prints the public URL of "Classroom Projector 01" (`/a/<publicId>`), so you can run the full demo scenario.

### Docker
`docker compose up --build` → app on http://localhost:8080 (then `docker compose exec server node src/seed.js`).

## Demo script (matches the brief)
1. Admin → Assets → Register "Classroom Projector 01" → QR appears (download, copy link, print label).
2. Open the public link (or scan the QR) → Report an issue → type the HDMI complaint → **Suggest details with AI** → edit → send.
3. Admin → Issues → assign a technician.
4. Technician → start inspection → record findings, replaced HDMI cable and cost → Mark resolved.
5. Asset returns to **Operational**; History shows every step. Generate the AI service report on the issue.

## Business rules implemented (server-enforced)
Unique asset codes (409) · immutable `publicId` so renames never break QR · retired assets readable but flagged and closed to new reports · state machine for issues · technicians only see/update their own issues · no resolve without a maintenance note · cost ≥ 0 · next service ≥ completion date · closed issues locked until reopened · append-only history (schema blocks update/delete) · public page exposes no serials, notes, costs, technician or user details · critical issues get an edge bar, icon and label (not colour alone).

## Bonus items included
Docker + docker-compose, GitHub Actions (tests, build, image builds), rate limiting (auth, public report, AI), bulk QR label sheet, AI maintenance summary + preventive recommendation, recurring-failure detection (dashboard and AI warning), AI field provenance (`aiSuggested` / `edited`). Not included: AWS deploy, Redis, email. Add them only where justified.

## Structure
```
server/src  config · models · middleware · controllers · routes · services (ai, storage, history) · utils/workflow.js
server/docs api.md            server/test workflow tests
client/src  pages · components · context · lib
```
See `server/docs/api.md` for the API reference. Deploy tip for split domains: set `COOKIE_SAMESITE=none`, `CLIENT_URL` to the client origin and `VITE_API_URL` to the API URL.

## AI declaration
Built with AI assistance (Claude). Review the code and be ready to explain every module in the live evaluation.
