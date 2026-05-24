# 🌐 SevaSetu: Complete Deployment & Handover Guide

This comprehensive guide details the procedures for setting up, running, and deploying the **SevaSetu** decentralized civic governance and social welfare routing platform. It covers **Local Development Mode** (perfect for viva/defense showcases) and **Cloud Production Deployment** (using MongoDB Atlas, Render, and Vercel).

---

## 📐 1. Deployment Topology Architecture

The diagram below illustrates the production-grade deployment layout of **SevaSetu**. It outlines how requests are routed securely across different hosting services.

```mermaid
graph TD
    subgraph Clients (Users, Admins, NGOs)
        C[Web Browser / Mobile Viewport] -->|HTTPS Request| FE[Vercel Static CDN Hosting]
    end

    subgraph Presentation Layer
        FE -->|Renders Client SPA| C
        C -.->|REST API Calls with JWT Bearer| BE[Render API Web Service]
    end

    subgraph Logic & Data Protection Layers
        BE -->|1. Protect Middleware| JWT[JWT Verify & Decrypt]
        BE -->|2. Authorize Middleware| Sand[Ward-Level Sandbox Guard]
    end

    subgraph Data Persistence Layer
        Sand -->|3. Query with Indexes| DB[(MongoDB Atlas Cloud Cluster)]
    end

    classDef host fill:#070f1e,stroke:#00f2fe,stroke-width:2px,color:#fff;
    classDef security fill:#2e0854,stroke:#ec008c,stroke-width:1px,color:#fff;
    class FE,BE,DB host;
    class JWT,Sand security;
```

---

## 💻 2. Phase 1: Local Development & Quick Viva Showcase Setup

Follow these steps to run both the frontend and backend of **SevaSetu** locally on a development machine.

### Prerequisites
* **Node.js**: Version `18.x` or higher installed. (Verify with `node -v` in terminal).
* **Git**: Installed (optional, for code versioning).

---

### Step 1: Clone or Copy Project Files
Ensure the project folder structure is intact:
```text
SevaSetu/
├── backend/
│   ├── src/
│   ├── package.json
│   ├── .env
│   └── ...
└── frontend/
    ├── src/
    ├── package.json
    └── ...
```

---

### Step 2: Configure & Seed the Backend Database

1. Navigate to the `backend` folder in your terminal:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Set up the environment file. Create a file named `.env` inside the `backend` folder (if it doesn't already exist) and define the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://moddeore2006:mod1234@cluster0.61w6zm7.mongodb.net/SevaSetu
   JWT_SECRET=supersecretjwtkey_12345
   NODE_ENV=development
   ```
   > [!TIP]
   > The `MONGO_URI` above connects directly to a pre-configured MongoDB Atlas cluster. For offline runs, you can substitute this with your local MongoDB string: `mongodb://localhost:27017/SevaSetu`.

4. **Seed the Database**: Populate the database with test accounts (Citizens, Ward Admins, NGOs, and Super Admin):
   ```bash
   npm run seed
   ```
   *Expected Output:*
   ```text
   Database seeding completed successfully!
   Test Accounts Created:
   - Super Admin: admin@sevasetu.gov / admin123
   - Ward 3 Admin: ward3admin@sevasetu.gov / admin123
   - NGO Partner: localngo@charity.org / ngo123
   - Citizen (Ward 3): citizen3@gmail.com / citizen123
   ```

5. **Start the Backend Server**:
   ```bash
   npm run dev
   ```
   *Expected Output:*
   ```text
   Server running on port 5000
   MongoDB Connected: cluster0...mongodb.net
   ```

---

### Step 3: Configure & Start the Frontend SPA Client

1. Open a **new** terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the application in your browser at:
   👉 **`http://localhost:5173`**

---

## 🌐 3. Phase 2: Production Cloud Deployment

For a live, production-ready environment, the application is divided and deployed to specialized cloud providers.

```text
+-------------------+----------------------+-----------------------------+
| System Component  | Hosting Provider     | Core Purpose                |
+-------------------+----------------------+-----------------------------+
| Database          | MongoDB Atlas        | Fully-managed Cloud Storage |
| Backend API       | Render or Railway    | Node.js/Express Server      |
| Frontend Client   | Vercel or Netlify    | Optimized React/Vite Asset  |
+-------------------+----------------------+-----------------------------+
```

---

### Part A: Cloud Database Setup (MongoDB Atlas)

To host your data in the cloud securely:

1. **Sign Up / Log In**: Create an account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Create a Free Cluster**:
   * Click **Create a Deployment** -> Select **M0 Shared (Free)** tier.
   * Select a Cloud Provider (e.g., AWS) and Region closest to your target audience.
   * Click **Create**.
3. **Configure Database Access (Security Credentials)**:
   * Navigate to **Security** -> **Database Access** -> **Add New Database User**.
   * Choose **Password Authentication**.
   * Define a username and a strong password. Record these.
   * Under **Database User Privileges**, select **Read and write to any database**.
4. **Configure Network Access (CRITICAL STEP)**:
   * Navigate to **Security** -> **Network Access** -> **Add IP Address**.
   * Select **Allow Access From Anywhere** (IP Address `0.0.0.0/0`).
   * *Why?* Modern serverless platforms like Render and Vercel rotate their outbound IP addresses dynamically. Restricting access to a single IP will cause the backend API connection to timeout.
5. **Get your Database Connection URI**:
   * Navigate to **Deployment** -> **Database** -> Click **Connect**.
   * Choose **Drivers** -> Select **Node.js** (latest version).
   * Copy the connection string. It will look like this:
     ```text
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```
   * Replace `<username>` and `<password>` with the credentials you generated in Step 3.

---

### Part B: Backend API Server Deployment (Render)

Render is a robust, developer-friendly cloud provider perfect for running our Node.js/Express API.

1. **Upload Code to GitHub**: Ensure the `backend` folder is pushed to a private or public GitHub repository.
2. **Log In to Render**: Sign up on [Render.com](https://render.com) using your GitHub account.
3. **Create a New Web Service**:
   * Click **New +** -> Select **Web Service**.
   * Connect your GitHub account and select your `SevaSetu` repository.
4. **Configure Deployment Parameters**:
   * **Name**: `sevasetu-backend`
   * **Root Directory**: `backend` (Crucial! This tells Render where your backend package files are).
   * **Environment**: `Node`
   * **Region**: Select the region closest to your database.
   * **Branch**: `main` (or `develop`)
   * **Build Command**: `npm install`
   * **Start Command**: `node src/index.js`
   * **Instance Type**: Select **Free** tier.
5. **Set Environment Variables**:
   Click on the **Advanced** or **Environment** tab, then add the following keys:
   
   | Key | Value | Notes |
   | :--- | :--- | :--- |
   | `PORT` | `5000` | Port handled by Render. |
   | `MONGO_URI` | `mongodb+srv://...` | Your production MongoDB Atlas connection string. |
   | `JWT_SECRET` | `your_long_cryptographic_random_string` | Choose a highly complex secret for security audits. |
   | `NODE_ENV` | `production` | Optimizes Express logging and performance. |

6. **Deploy**: Click **Create Web Service**. Render will build and deploy your service.
7. **Obtain Live API URL**: Once successfully deployed, copy your service's live URL (e.g., `https://sevasetu-backend.onrender.com`).

---

### Part C: Frontend React/Vite Client Deployment (Vercel)

Vercel provides ultra-fast static file distribution via Global Edge Networks, perfect for compiled React SPAs.

1. **Log In to Vercel**: Create an account on [Vercel.com](https://vercel.com) using your GitHub account.
2. **Import Project**:
   * Click **Add New** -> **Project**.
   * Import your `SevaSetu` repository.
3. **Configure Project Settings**:
   * **Project Name**: `sevasetu`
   * **Framework Preset**: **Vite** (Vercel will auto-detect this).
   * **Root Directory**: `frontend` (Crucial! Directs Vercel to your Vite client files).
   * **Build and Development Settings**: Keep defaults (`npm run build` & `dist`).
4. **Define Production Environment Variables**:
   Under the **Environment Variables** accordion, add the following key-value pair:
   
   | Key | Value | Notes |
   | :--- | :--- | :--- |
   | `VITE_API_URL` | `https://sevasetu-backend.onrender.com/api` | **Must** point to your Render backend API URL. Make sure to append `/api` at the end. |

5. **Deploy**: Click **Deploy**. Vercel will install dependencies, execute `vite build`, and publish your app.
6. **Access App**: Once completed, Vercel will present you with a beautiful live URL (e.g., `https://sevasetu.vercel.app`).

---

## 🛡️ 4. Post-Deployment Verification & Security Auditing

Run through this quality assurance checklist once the application is fully deployed to confirm operational integrity:

- [ ] **Cross-Origin Requests (CORS)**: Access the frontend Vercel URL, open the browser Console (F12), and check if network requests to the backend complete without CORS errors.
- [ ] **Atlas Whitelisting**: Confirm that the API server connects successfully to MongoDB Atlas (indicated by green success logs in the Render Console).
- [ ] **JWT Token Lifespans**: Verify that logged-in users receive signed authorization headers. You can see the token saved under the browser's **Application** tab -> **Local Storage**.
- [ ] **Security Sandbox Isolation**: Try accessing ward-restricted resources (e.g. `/api/auth/approve`) from a standard citizen account using tools like Postman; ensure the API rejects unauthorized access with a proper `403 Forbidden` status.

---

## 🎓 5. Viva / Defense Reference Guide

If presenting **SevaSetu** as a college or final year project, expect questions on system architecture and deployment. Here is a cheat sheet on how to defend key choices:

### Q1: Why did you split the Frontend and Backend into separate deployments (Vercel + Render)?
* **Answer:** Decoupling the client from the server allows for **independent scaling and performance optimization**. The frontend consists of static assets (HTML, CSS, compiled JS) which are cached and distributed worldwide instantly via Vercel's Global CDN. The backend is a dynamic, stateful Express API server hosted on Render which only runs when executing business logic, reducing unnecessary server load.

### Q2: Why is MongoDB Atlas whitelisted to 0.0.0.0/0? Is this secure?
* **Answer:** In modern cloud platforms (Render, AWS Lambda, Vercel), outbound IP addresses rotate dynamically. Whitelisting `0.0.0.0/0` is necessary for serverless environments. To maintain **ironclad security**, database access is strictly governed by **cryptographic credentials (username & strong password)** configured in MongoDB Atlas, and all transactions are conducted over encrypted TLS (SSL) tunnels.

### Q3: How does the React app communicate with different backends (local vs. production)?
* **Answer:** The application uses standard environment variables. In our Axios client (`api.js`), the base URL is configured dynamically: `import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`. During development, it falls back to the local backend server, while in production, Vercel injects the live Render API URL during build compilation.
