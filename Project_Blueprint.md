# 🌐 SevaSetu: Project Description & Implementation Plan

This document serves as a comprehensive blueprint outlining the operational scope, technical architecture, and phased implementation schedule for **SevaSetu**, a decentralized civic governance and social welfare platform.

---

## 📖 1. Project Description

### 1.1 Introduction & Motivation
In rapidly developing urban ecosystems, municipal administrations face significant hurdles in administrative tracking, resources routing, and operational transparency. Citizens often feel disconnected from local municipal processes due to a lack of visibility into how civic complaints are resolved, while charities and NGOs struggle with siloed communications that hinder surplus food distribution.

**SevaSetu** solves these issues by creating a decentralized platform connecting three vital pillars of urban communities: **Citizens**, **Ward Administrators**, and **NGOs** under a unified, high-transparency framework.

### 1.2 Unified Objectives
* **Decentralized Administration:** Securely sandbox administrative controls at the localized Ward level, shifting citizen approvals from the Super Admin to designated Ward Admins to lower overhead.
* **Public Accountability:** Empower citizens with a dual-graph analytics suite that tracks their ward admin's average resolution speed in days and breaks down complaint status distributions.
* **Welfare Integration (SDG 2: Zero Hunger):** Establish a frictionless surplus food routing engine connecting donors with local, verified NGOs to redirect food that would otherwise go to waste.
* **Global Governance (SDG 11: Sustainable Cities):** Provide a centralized data portal for the Super Admin to monitor ward populations, active NGOs, and system metrics.

---

## 🛠️ 2. Architectural Blueprint

The platform is engineered using the MERN stack with dedicated security middlewares and real-time visualization libraries:

```mermaid
graph TD
    subgraph Client-Side (React UI)
        A[Presentation Layer] -->|custom HSL design| B[State Management]
        B -->|Recharts engine| C[Visual Widgets]
    end
    subgraph Server-Side (Node + Express)
        D[Router Guards] -->|JWT Auth Middleware| E[Controllers]
        E -->|Aggregation Pipelines| F[Scoping Handlers]
    end
    subgraph Database Layer (MongoDB)
        G[(User Collection)]
        H[(Issue Collection)]
        I[(Donation Collection)]
    end
    B -->|Stateless JSON REST API| D
    E -->|Mongoose ODM| G
    E -->|Mongoose ODM| H
    E -->|Mongoose ODM| I
```

---

## 📅 3. Comprehensive Implementation Plan

The project development is organized into **six structured phases**:

### Phase 1: Database Modeling & Relational Schema
* **Objective:** Construct a highly indexed, relational Mongoose database layout.
* **Deliverables:**
  * Define `User` schema containing strict enum fields (`user`, `ward_admin`, `ngo`, `sevasetu_admin`) and indexing on `ward_no` and `postal_code`.
  * Establish `Issue` collection with `created_at` and `resolved_at` timestamps to calculate resolution speeds.
  * Formulate `Donation` collection bound to users and assigned NGOs to manage surplus pipelines.
* **Testing Criteria:** Mongoose pre-save password-hashing hooks and schema-level validation tests.

### Phase 2: Secure Multi-Tier Scoping & Authentication
* **Objective:** Establish stateless JSON Web Token (JWT) credentials and role-specific routing middleware.
* **Deliverables:**
  * Build password-hashing pipelines using `bcryptjs`.
  * Construct `authorize(roles)` middleware to prevent vertical privilege escalation (e.g., standard citizens reporting issues instead of administrative actions).
  * Configure backend-level routing so Ward Admins can **only view and approve users registered within their exact ward number**.
* **Testing Criteria:** Verification of cross-ward approval failure (403 Unauthorized) on target POST requests.

### Phase 3: Core Feature Logic & Scoped API Development
* **Objective:** Engineer endpoints for civic reporting and donation match routing.
* **Deliverables:**
  * Develop standard citizen endpoints (`POST /issues`, `POST /donations`).
  * Implement Ward Admin controller endpoints (`PATCH /issues/:id` to update status, `POST /auth/approve`).
  * Integrate NGO endpoints to allow charities to query, accept, or close assigned donation requests.
* **Testing Criteria:** Postman API validation runs confirming status modifications and scoped query limits.

### Phase 4: High-End UI Component Engineering
* **Objective:** Build a responsive, custom glassmorphism web client.
* **Deliverables:**
  * Design a custom brand identity with clean vector logos and specialized favicons.
  * Develop interactive forms for reporting issues (with category drop-downs) and food donations.
  * Construct robust UI routers containing strict client-side guards redirecting authenticated roles directly to their respective portals (e.g., Ward Admins to `/admin`).
* **Testing Criteria:** Multi-device responsiveness testing spanning smartphone, tablet, and desktop viewports.

### Phase 5: Dashboard Analytics Integration
* **Objective:** Implement interactive dashboards mapping database queries onto real-time charts.
* **Deliverables:**
  * **Citizen View:** Render average resolution speed (BarChart) and ward-wide issue status breakdowns (PieChart) side-by-side.
  * **NGO View:** Implement status cards (Pending, Accepted, Completed) and food type distributions (PieChart).
  * **Super Admin View:** Renders global stats cards and active ward population densities.
* **Testing Criteria:** Data synchronization tests evaluating real-time UI chart rendering upon database state changes.

### Phase 6: Code Quality Gate & Optimization
* **Objective:** Minimize build footprint and maximize runtime speed.
* **Deliverables:**
  * Package frontend build into a lightweight production bundle.
  * Implement Express global error-handling middlewares to handle DB failures without server crashes.
  * Verify optimal runtime speed (under 350 ms initial page loads).
* **Testing Criteria:** End-to-end user path sanity checks validating smooth transitions across all roles.
