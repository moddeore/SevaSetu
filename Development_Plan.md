# 📅 SevaSetu: Software Development Plan

This document outlines the Software Development Life Cycle (SDLC) methodology, tooling configurations, sprint timelines, resource allocations, and risk mitigation strategies used to build the **SevaSetu** platform.

---

## 🔄 1. SDLC Methodology (Agile Scrum Framework)
SevaSetu was developed using the **Agile Scrum** methodology, allowing for rapid iteration, continuous testing, and incremental feature delivery. Development was divided into **four two-week Sprints**:

```mermaid
gantt
    title SevaSetu Development Timeline
    dateFormat  YYYY-MM-DD
    section Sprint 1: Setup & DB
    Environment & Mongoose Modeling   :active, 2026-03-01, 14d
    section Sprint 2: Core API & Auth
    Authentication & Scoped Middlewares  : 2026-03-15, 14d
    section Sprint 3: UI & Dashboards
    React Layouts & Recharts Analytics : 2026-03-29, 14d
    section Sprint 4: QA & Release
    End-to-End Testing & Bundle Deploy : 2026-04-12, 14d
```

---

## 🛠️ 2. Environment Setup & Tooling Configuration

To maintain consistency throughout development, distinct isolated environments were defined:

| Environment | Hosting / Infrastructure | Purpose |
| :--- | :--- | :--- |
| **Development** | Localhost (Vite Dev Server + Local Node.js Express) | Active feature coding and local testing. |
| **Staging** | Render (Web Services) + MongoDB Atlas (Shared Sandbox Tier) | Pre-release QA, role validation, and peer reviews. |
| **Production** | Vercel (Frontend) + Render (API Server) + MongoDB Atlas | Live release accessible to public users. |

### Configuration Management
Global configuration variables are securely declared within server-side and client-side environmental configurations:
* **Backend (`.env`):** `PORT`, `MONGO_URI` (secure Atlas connection string), `JWT_SECRET` (stateless auth hash), `NODE_ENV`.
* **Frontend (`.env.production`):** `VITE_API_URL` (direct REST API base endpoint).

---

## 🏃 3. Sprint Schedule & Task Allocation

### 📅 Sprint 1: Foundation & Database Engineering
* **Deliverables:** Project setup and schema structures.
* **Task Allocation:**
  * **PM:** Define user stories and architectural specs.
  * **Backend:** Initialize Express server structure and Mongoose database connections. Create core schemas (`User`, `Issue`, `Donation`, `NGO`).
  * **Frontend:** Configure Vite boilerplate, initialize React router bindings, and deploy standard CSS HSL variable tokens.

### 📅 Sprint 2: Authentication & Scoped Middleware Controls
* **Deliverables:** Secure multi-tier authentication and decentralized controllers.
* **Task Allocation:**
  * **Backend:** Program `bcryptjs` password hashing. Build JWT sign/verify systems. Develop `authorize(roles)` middlewares.
  * **Backend:** Construct the **decentralized approval controller** forcing Ward Admins to only query and approve citizens registered in their designated ward.
  * **Frontend:** Implement responsive `Login` and `Register` screens, save session credentials to `localStorage`, and construct client-side router guards.

### 📅 Sprint 3: UI Layouts & Responsive Dashboards
* **Deliverables:** Multi-tier client portals with analytical widget integrations.
* **Task Allocation:**
  * **Frontend:** Build responsive reporting dashboards for Citizen, NGO, and Super Admin roles.
  * **Frontend:** Integrate **Recharts widgets**:
    * *Citizen:* Ward Admin Average Resolution Speed (Bar) and Ward Status Splits (Pie).
    * *NGO:* Donation breakdown metrics.
    * *Super Admin:* Ward population density mappings (Bar).
  * **Backend:** Develop MongoDB aggregation routes (`/ward-performance`, `/admin-stats`) to feed the charts.

### 📅 Sprint 4: QA, Testing, & Final Release
* **Deliverables:** Bug-free, lightweight production-grade codebase deployment.
* **Task Allocation:**
  * **QA:** Run end-to-end integration tests assessing cross-ward routing security.
  * **Fullstack:** Fix minor CSS overflows, clean console logs, and write centralized global error-handlers.
  * **PM:** Package the frontend build and draft documentation.

---

## 👥 4. Resource & Role Matrix

To ensure development efficiency, duties are mapped clearly:

* **Project Manager / Tech Lead:** Architected system boundaries, verified database schemas, and governed security policies.
* **Frontend Developer:** Handled responsive layouts, implemented custom CSS themes, and integrated interactive charts.
* **Backend Engineer:** Constructed REST controller models, designed JWT-auth routers, and built database engines.
* **QA Analyst:** Conducted unit tests, ran penetration checks on endpoints, and evaluated compatibility.

---

## 🌿 5. Version Control & Git Branching Strategy

A **Git Flow** branching model was strictly maintained to isolate experimental code from stable production branches:

```
[main]          ------------------- (Release V1.0)
                  ^
[develop]         ----------------- (Stable Staging)
                    \           /
[feature/auth]       -----------    (Feature Branch)
```
* **`main`:** Contains strictly verified, compilation-ready production code.
* **`develop`:** Serves as the aggregation branch for active feature merges.
* **`feature/*`:** Scoped branches dedicated to individual components (e.g., `feature/analytics-charts`), merged into `develop` only following successful code reviews.

---

## ⚠️ 6. Risk Assessment & Mitigation Matrix

| Identified Risk | Impact | Likelihood | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Cross-Ward Data Leaks** | Critical | Low | Implement robust API-level checks verifying `req.user.ward_no === targetUser.ward_no` before any query completes. |
| **Performance Overhead** | Medium | Medium | Optimize Mongoose queries using specific index patterns on `ward_no` and `postal_code` to prevent collection scans. |
| **Scope Creep** | Medium | High | Lock down requirements in Sprint planning and push feature additions to post-v1 releases. |
