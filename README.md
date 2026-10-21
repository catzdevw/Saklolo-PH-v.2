<div align="center">

  <img src="logos/saklolo-lockup.svg" alt="SakloloPH Logo" width="380" onerror="this.src='logos/lockup.png'" />

  # SakloloPH v2.0
  ### 🇵🇭 Philippine Community Disaster-Relief & Evacuation Coordination System

  [![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.4-brightgreen.svg?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
  [![Java](https://img.shields.io/badge/Java-21-orange.svg?logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
  [![React](https://img.shields.io/badge/React-19.0.0-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
  [![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.6-7952B3.svg?logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
  [![Vite](https://img.shields.io/badge/Vite-6.2.6-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![JWT Security](https://img.shields.io/badge/Auth-JWT%20Bearer-black.svg?logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
  [![License](https://img.shields.io/badge/License-Academic%20Demo-blue.svg)](#disclaimer)

  <p align="center">
    <b>A fast, secure, and responsive disaster response portal connecting affected Filipino residents with local government units (LGU) and relief coordinators in real time.</b>
  </p>

  [🚀 Quick Start](#-quick-start-interactive-guide) •
  [📋 Prerequisites](#-prerequisites) •
  [💻 Full Step-by-Step Run Guide](#-full-step-by-step-setup-guide) •
  [🇵🇭 What is SakloloPH?](#-what-is-sakloloph) •
  [🛠️ Tech Stack](#️-technology-stack) •
  [🏗️ Architecture](#-system-architecture) •
  [📡 API Playground](#-interactive-api-reference) •
  [❓ Troubleshooting](#-troubleshooting--faq)

</div>

---

## 📌 Interactive Quick Navigation

```mermaid
flowchart LR
    A[1. Clone Repo] --> B[2. Start PostgreSQL]
    B --> C[3. Launch Spring Boot API]
    C --> D[4. Launch React Client]
    D --> E[5. Open Browser localhost:5173]
```

Click any section below to toggle and explore:

<details open>
<summary><b>📑 Table of Contents (Click to expand / collapse)</b></summary>

- [🇵🇭 What is SakloloPH?](#-what-is-sakloloph)
  - [Key Problems Addressed](#key-problems-addressed)
  - [Core Features](#core-features)
  - [Role Matrix (Resident vs Administrator)](#role-matrix)
- [🛠️ Technology Stack](#️-technology-stack)
- [📋 Prerequisites](#-prerequisites)
- [🚀 Full Step-by-Step Setup Guide](#-full-step-by-step-setup-guide)
  - [Step 1: Clone the Repository](#step-1-clone-the-repository)
  - [Step 2: Start the Database (Docker or Local Postgres)](#step-2-start-the-database)
  - [Step 3: Run the Backend (Spring Boot 3.4)](#step-3-run-the-backend)
  - [Step 4: Run the Frontend (React 19 + Bootstrap 5)](#step-4-run-the-frontend)
  - [Step 5: Verify the Running System](#step-5-verify-the-running-system)
- [🧪 Interactive 2-User Demo Walkthrough](#-interactive-2-user-demo-walkthrough)
- [🏗️ System Architecture & Data Flow](#-system-architecture)
- [📡 Interactive API Reference & cURL Playground](#-interactive-api-reference)
- [📁 Project Folder Structure](#-project-folder-structure)
- [❓ Troubleshooting & FAQ](#-troubleshooting--faq)
- [⚠️ Academic Disclaimer](#-disclaimer)

</details>

---

## 🇵🇭 What is SakloloPH?

**SakloloPH** (*"Saklolo"* is the Filipino word for *aid*, *rescue*, or *help in times of distress*) is an emergency relief and evacuation management platform crafted specifically for the disaster context of the Philippines. 

In times of typhoons, seasonal monsoon floods, and seismic events, local communities often struggle with fragmented communication, unorganized paper logs, and chaotic relief distribution. **SakloloPH v2.0** bridges this gap by providing an intuitive, centralized operational command center paired with a streamlined resident self-service portal.

### Key Problems Addressed
* **Unorganized Relief Requests:** Residents often post on unmonitored social channels. SakloloPH provides a dedicated, structured channel categorized by immediate needs (**Food**, **Water**, **Medicine**, **Evacuation**, **Rescue support**).
* **Evacuation Overcrowding:** Disaster response managers can monitor evacuation center capacity and occupant counts in real-time to avoid deadly overcrowding.
* **Supply Depletion Blindspots:** Relief distribution hubs receive automatic low-stock alerts when critical items (such as drinking water or food packs) fall below safe reserves.
* **Privacy & Ownership:** In Sprint 2, request history is securely scoped using JWT tokens so residents only view their personal records, while authorized emergency personnel access the central triage dashboard.

---

### Core Features

| Feature | For Residents 🙋 | For Disaster Coordinators / Admins 🛡️ |
|---|:---:|:---:|
| **Self-Service Registration & Login** | ✅ | Environment-Provisioned Only |
| **Submit Emergency Assistance Request** | ✅ | ✅ |
| **Track Request Status Live (`PENDING` ➔ `IN_PROGRESS` ➔ `RESOLVED`)** | ✅ (Personal Requests) | ✅ (All City Requests) |
| **View Open Evacuation Centers & Capacity** | ✅ (Read-Only) | ✅ (Full Add/Edit/Delete) |
| **Relief Goods Inventory & Low-Stock Alerts** | ❌ (Protected) | ✅ (Full Add/Edit/Delete) |
| **Operational Overview & KPI Analytics** | ❌ (Protected) | ✅ (Global Relief Metrics) |
| **Search & Status Filtering** | ✅ | ✅ |
| **Responsive Mobile / Tablet / Desktop UI** | ✅ | ✅ |

---

## 🛠️ Technology Stack

```
========================================================================================
 FRONTEND                         BACKEND                        DATABASE & INFRA
========================================================================================
 • React 19.0.0                  • Java 21 LTS                   • PostgreSQL 16 (Alpine)
 • Vite 6.2.6                    • Spring Boot 3.4.4             • Docker Compose
 • Bootstrap 5.3.6               • Spring Security 6 (JWT)       • Hibernate / Spring Data JPA
 • Lucide Icons                  • Nimbus JOSE JWT Engine        • H2 Database (Test Scope)
 • Philippine Theme CSS          • BCrypt Password Hashing       • Maven 3.9+
========================================================================================
```

<details>
<summary><b>🔍 Expand detailed tech stack breakdown</b></summary>

### Frontend Layer
* **React 19:** Functional components with React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`) powering a zero-page-refresh reactive user experience.
* **Vite 6:** Lightning-fast HMR (Hot Module Replacement) and automated development reverse-proxy routing `/api` traffic directly to the Spring Boot backend on `localhost:8080`.
* **Bootstrap 5.3.6 & Custom Styling:** Modern responsive grid, modals, badges, cards, and forms styled with the official Philippine flag palette:
  * 🔵 **Philippine Blue (`#0038A8`)**: Authority, calmness, and primary structural elements.
  * 🔴 **Scarlet Red (`#CE1126`)**: Urgent emergency alerts, active evacuations, and action triggers.
  * 🟡 **Sun Yellow (`#F2B705`)**: Badges, warnings, and highlighting pending requests.
* **Lucide React:** Clean, lightweight iconography.

### Backend Layer
* **Java 21 LTS & Spring Boot 3.4.4:** High-throughput, strictly-typed enterprise REST API.
* **Spring Security 6 with OAuth2 Resource Server:** Stateless JWT authentication with standard Bearer authorization headers.
* **Nimbus JOSE / JWT:** High-security HMAC-SHA256 token signing and verification.
* **Spring Data JPA & Hibernate:** ORM mapping for users, assistance requests, evacuation centers, and relief supplies.
* **Automated Data Seeder (`SeedData.java`):** Automatically initializes sample evacuation centers, relief items, and provisions the default administrator account.

</details>

---

## 📋 Prerequisites

Before running the project, ensure your workstation has the following installed:

- [x] **Java Development Kit (JDK) 21** or higher (`java -version`)
- [x] **Node.js 20.19+ or 22.12+** and **npm** (`node -v` and `npm -v`)
- [x] **Apache Maven 3.9+** (`mvn -v`) *(or Maven embedded in your IDE like IntelliJ IDEA / Eclipse / VS Code)*
- [x] **PostgreSQL 14+** (either native via pgAdmin or containerized via **Docker Desktop**)
- [x] **Git** (`git --version`)

---

## 🚀 Full Step-by-Step Setup Guide

Follow this prioritized, step-by-step procedure to get the entire SakloloPH stack running locally.

### Step 1: Clone the Repository

```bash
git clone https://github.com/catzdevw/Saklolo-PH-v.2.git
cd Saklolo-PH-v.2
```

---

### Step 2: Start the Database

Choose **one** of the two database options below:

<details open>
<summary><b>Option A: Docker Compose (Recommended — Fastest & Zero Configuration)</b></summary>

Ensure Docker Desktop is running, then run from the project root:

```bash
docker compose up -d
```

* This spins up PostgreSQL 16 on port `5432` with database `sakloloph`, user `postgres`, and password `postgres`.
* It includes an automated healthcheck that validates connectivity before accepting connections.
* To check the status: `docker compose ps`
* To view database logs: `docker compose logs -f`

</details>

<details>
<summary><b>Option B: Local PostgreSQL (pgAdmin 4 / native install)</b></summary>

1. Open **pgAdmin** or your PostgreSQL terminal (`psql`).
2. Create a new database named **`sakloloph`**:
   ```sql
   CREATE DATABASE sakloloph;
   ```
3. The application defaults to username `postgres` and password `postgres`.
4. If your local PostgreSQL uses different credentials or a different port, customize them using environment variables when starting the backend (see Step 3).

</details>

---

### Step 3: Run the Backend

Select your operating system tab below for the exact launch commands:

<details open>
<summary><b>🪟 Windows (PowerShell)</b></summary>

Open a PowerShell terminal in the project root folder:

```powershell
# 1. Set the administrator credentials and JWT signing secret
$env:DEMO_ADMIN_EMAIL = "admin@sakloloph.local"
$env:DEMO_ADMIN_PASSWORD = "LocalDemoPass2026!"
$env:JWT_SECRET = "replace-this-demo-signing-key-with-a-random-secret-at-least-32-bytes"

# Optional: Set custom DB credentials if not using default postgres/postgres
# $env:DB_URL = "jdbc:postgresql://localhost:5432/sakloloph"
# $env:DB_USER = "postgres"
# $env:DB_PASSWORD = "your_custom_password"

# 2. Enter backend directory and start Spring Boot
cd backend
mvn spring-boot:run
```

</details>

<details>
<summary><b>🍎 macOS / 🐧 Linux (Bash / Zsh)</b></summary>

Open a terminal in the project root folder:

```bash
# 1. Set the administrator credentials and JWT signing secret
export DEMO_ADMIN_EMAIL='admin@sakloloph.local'
export DEMO_ADMIN_PASSWORD='LocalDemoPass2026!'
export JWT_SECRET='replace-this-demo-signing-key-with-a-random-secret-at-least-32-bytes'

# Optional: Set custom DB credentials if needed
# export DB_URL='jdbc:postgresql://localhost:5432/sakloloph'
# export DB_USER='postgres'
# export DB_PASSWORD='your_custom_password'

# 2. Enter backend directory and start Spring Boot
cd backend
mvn spring-boot:run
```

</details>

> [!TIP]
> **Admin Account Provisioning:**
> * On initial backend startup, Spring Boot seeds default evacuation centers and creates the admin account defined in `$env:DEMO_ADMIN_EMAIL`.
> * Note: `DEMO_ADMIN_PASSWORD` must be at least **12 characters long**.
> * Once started, the backend API is live at **`http://localhost:8080`**.
> * Verify backend health at: **`http://localhost:8080/api/health`** (returns `{"status":"UP"}`).

---

### Step 4: Run the Frontend

Open a **new, separate terminal** in the project root folder:

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies (React 19, Vite, Bootstrap, Lucide)
npm install

# 3. Optional: Verify Bootstrap 5 integration integrity
npm run test:bootstrap

# 4. Start the Vite development server
npm run dev
```

* Vite will launch the development server and print the local URL:
  ```
  VITE v6.2.6  ready in 240 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ```
* Vite automatically proxies all `/api/*` network calls to `http://localhost:8080`.

---

### Step 5: Verify the Running System

1. Open your web browser (Chrome, Edge, Firefox, Brave, or Safari).
2. Navigate to: **`http://localhost:5173`**
3. You will be greeted by the **SakloloPH** authentication portal.

---

## 🧪 Interactive 2-User Demo Walkthrough

Test the system end-to-end using this two-role simulation:

<details open>
<summary><b>Click to open the Interactive Step-by-Step Scenario</b></summary>

### Phase 1: Resident Submits an Assistance Request
- [ ] 1. Open `http://localhost:5173`.
- [ ] 2. Click **"Create a resident account"**.
- [ ] 3. Register as **Juan Demo**:
  * **Full Name:** `Juan dela Cruz`
  * **Email:** `juan@sakloloph.local`
  * **Password:** `P@ssword123` (minimum 8 characters)
- [ ] 4. Click **Create resident account**. You are logged in automatically.
- [ ] 5. Navigate to **"My requests"** tab ➔ Click **"Submit request"**.
- [ ] 6. Fill in the emergency request form:
  * **Barangay:** `Barangay San Jose`
  * **Contact Number:** `09171234567`
  * **Category:** `Food`
  * **Household Size:** `5`
  * **Description:** `Family stranded on 2nd floor, immediate food packs needed.`
- [ ] 7. Submit. Notice the status badge displays **`PENDING`** (yellow badge).
- [ ] 8. Click **Logout** at the top right.

---

### Phase 2: Administrator Reviews and Triumphs
- [ ] 1. At the login screen, enter the administrator credentials configured in Step 3:
  * **Email:** `admin@sakloloph.local`
  * **Password:** `LocalDemoPass2026!`
- [ ] 2. Click **Sign in**.
- [ ] 3. Notice the **Overview Dashboard** displaying:
  * Total Requests count updated.
  * Active Evacuation Centers and occupancy percentage.
  * Low-stock inventory warnings.
- [ ] 4. Go to **"Assistance requests"** tab.
- [ ] 5. Find Juan dela Cruz's request.
- [ ] 6. Click **In progress** (blue badge). The backend immediately persists the status update.
- [ ] 7. Go to **"Evacuation centers"** tab. Create a new shelter or adjust current occupants.
- [ ] 8. Go to **"Relief inventory"** tab. Add a new stock of drinking water.
- [ ] 9. Click **Logout**.

---

### Phase 3: Resident Verifies Real-Time Update
- [ ] 1. Log back in as `juan@sakloloph.local`.
- [ ] 2. Go to **"My requests"**.
- [ ] 3. Confirm the status of your request has updated from **`PENDING`** to **`IN PROGRESS`**!
- [ ] 4. Confirm you cannot access admin endpoints or modify inventory (role isolation enforced).

</details>

---

## 🏗️ System Architecture

### Architectural Overview

```mermaid
flowchart TD
    subgraph Client ["Frontend Client (Port 5173)"]
        UI[React 19 Components]
        BS[Bootstrap 5.3.6 + Philippine Theme]
        Vite[Vite Dev Server Proxy /api]
    end

    subgraph Security ["Spring Boot 3.4 Security Filter Chain"]
        JWT[Nimbus JWT Bearer Token Filter]
        RBAC{Role Authorizer}
    end

    subgraph Backend ["Backend API (Port 8080)"]
        AuthCtrl[AuthController /api/auth]
        ApiCtrl[ApiController /api/*]
        Seed[SeedData Initializer]
    end

    subgraph Storage ["Persistence Layer (Port 5432)"]
        JPA[Hibernate / Spring Data JPA]
        DB[(PostgreSQL 16: sakloloph)]
    end

    UI --> Vite
    Vite -->|HTTP REST Requests| JWT
    JWT --> RBAC
    RBAC -->|Public / Register / Login| AuthCtrl
    RBAC -->|ROLE_RESIDENT / ROLE_ADMIN| ApiCtrl
    AuthCtrl --> JPA
    ApiCtrl --> JPA
    Seed --> JPA
    JPA --> DB
```

### Request Lifecycle Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Resident as 🙋 Resident
    participant UI as React UI (Vite)
    participant API as Spring Boot Security
    participant DB as PostgreSQL
    actor Admin as 🛡️ LGU Admin

    Resident->>UI: Submit Request (Food, Water, Shelter)
    UI->>API: POST /api/requests (Bearer JWT)
    API->>API: Extract user ID from token
    API->>DB: Save AssistanceRequest (status = PENDING)
    DB-->>API: Saved Entity
    API-->>UI: 200 OK (Request Created)

    Admin->>UI: View Assistance Dashboard
    UI->>API: GET /api/requests (Bearer Admin JWT)
    API->>DB: Query all requests
    DB-->>API: Return list
    API-->>UI: Display requests with filters

    Admin->>UI: Change status to IN_PROGRESS
    UI->>API: PATCH /api/requests/{id}/status
    API->>DB: Update status
    DB-->>API: Updated
    API-->>UI: 200 OK

    Resident->>UI: Check "My Requests"
    UI->>API: GET /api/requests (Bearer Resident JWT)
    API->>DB: Query requests WHERE owner_id = resident_id
    DB-->>API: Scoped requests
    API-->>UI: Display updated "IN PROGRESS" status
```

---

## 📡 Interactive API Reference

All protected endpoints require the HTTP header:  
`Authorization: Bearer <your_jwt_token>`

<details>
<summary><b>1. Authentication Endpoints (Public)</b></summary>

### `POST /api/auth/register` (Resident Self-Registration)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Maria Santos",
    "email": "maria@example.ph",
    "password": "Password123!"
  }'
```

### `POST /api/auth/login` (Authentication)
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sakloloph.local",
    "password": "LocalDemoPass2026!"
  }'
```

### `GET /api/auth/me` (Current User Profile)
```bash
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer <TOKEN>"
```

</details>

<details>
<summary><b>2. Assistance Requests Endpoints</b></summary>

### `POST /api/requests` (Create Request - Signed-in Users)
```bash
curl -X POST http://localhost:8080/api/requests \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "barangay": "Barangay Poblacion",
    "contactNumber": "09189876543",
    "category": "Water",
    "householdSize": 4,
    "description": "Clean drinking water needed immediately."
  }'
```

### `GET /api/requests` (Get Requests)
* **Resident:** Returns only requests submitted by the logged-in user.
* **Admin:** Returns all requests across the municipality.
```bash
curl -X GET http://localhost:8080/api/requests \
  -H "Authorization: Bearer <TOKEN>"
```

### `PATCH /api/requests/{id}/status` (Admin Only: Update Status)
```bash
curl -X PATCH http://localhost:8080/api/requests/1/status \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'
```
*Valid statuses: `PENDING`, `IN_PROGRESS`, `RESOLVED`.*

</details>

<details>
<summary><b>3. Evacuation Centers Endpoints</b></summary>

### `GET /api/centers` (View Shelters - All Signed-in Users)
```bash
curl -X GET http://localhost:8080/api/centers \
  -H "Authorization: Bearer <TOKEN>"
```

### `POST /api/centers` (Create Center - Admin Only)
```bash
curl -X POST http://localhost:8080/api/centers \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Central Elementary School Gymnasium",
    "barangay": "Barangay Poblacion",
    "capacity": 300,
    "occupants": 120,
    "status": "OPEN"
  }'
```

</details>

<details>
<summary><b>4. Relief Inventory & Statistics Endpoints (Admin Only)</b></summary>

### `GET /api/inventory` (View Inventory)
```bash
curl -X GET http://localhost:8080/api/inventory \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

### `POST /api/inventory` (Add Inventory Item)
```bash
curl -X POST http://localhost:8080/api/inventory \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "First Aid Kits",
    "quantity": 150,
    "unit": "kits",
    "minimumStock": 50
  }'
```

### `GET /api/stats` (Overview KPI Metrics)
```bash
curl -X GET http://localhost:8080/api/stats \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

</details>

---

## 📁 Project Folder Structure

```
SakloloPH/
├── backend/                               # Spring Boot 3.4 REST Application
│   ├── src/
│   │   ├── main/java/ph/saklolo/
│   │   │   ├── SakloloApplication.java   # Main Spring Boot Runner
│   │   │   ├── config/SeedData.java      # Seeder for Centers, Inventory & Admin
│   │   │   ├── controller/               # AuthController & ApiController
│   │   │   ├── model/                    # JPA Entities (AppUser, Request, Center, Item)
│   │   │   ├── repository/               # Spring Data Repositories
│   │   │   └── security/SecurityConfig.java # JWT Filter & Role Authorization
│   │   ├── main/resources/
│   │   │   └── application.properties    # Configuration & Datasource URLs
│   │   └── test/java/ph/saklolo/         # SecurityFlowIntegrationTest (H2 suite)
│   └── pom.xml                            # Maven Project Dependencies
│
├── frontend/                              # React 19 + Vite Application
│   ├── public/branding/                   # Philippine-themed Vector Artwork
│   ├── scripts/check-bootstrap.mjs        # Bootstrap Verification Script
│   ├── src/
│   │   ├── vendor/bootstrap.min.css       # Vendored Bootstrap 5.3.6 CSS
│   │   ├── main.jsx                       # Core React Portals & Views
│   │   └── style.css                      # Custom Philippine Color Overrides
│   ├── index.html                         # Application Entry Point
│   ├── package.json                       # npm Dependencies & Scripts
│   └── vite.config.js                     # Vite Config & /api Reverse Proxy
│
├── logos/                                 # Vector & High-Res Project Logos
├── docker-compose.yml                     # PostgreSQL 16 Alpine Service
├── BOOTSTRAP_MIGRATION.md                 # Migration notes & styling specifications
└── README.md                              # Interactive Documentation
```

---

## ❓ Troubleshooting & FAQ

<details>
<summary><b>1. Backend fails: "Connection refused: localhost:5432"</b></summary>

**Cause:** PostgreSQL is not currently running.  
**Resolution:**
* If using Docker, run `docker compose up -d` and verify with `docker compose ps`.
* If using native PostgreSQL, ensure the PostgreSQL Windows Service or daemon is active.

</details>

<details>
<summary><b>2. Demo admin account is not created on startup</b></summary>

**Cause:** `DEMO_ADMIN_PASSWORD` was not set or is shorter than 12 characters.  
**Resolution:**
* Ensure your password has 12 or more characters.
* In PowerShell: `$env:DEMO_ADMIN_PASSWORD = "LocalDemoPass2026!"`
* In Bash: `export DEMO_ADMIN_PASSWORD='LocalDemoPass2026!'`
* Restart the backend. Check the console log for: `Demo administrator created for admin@sakloloph.local`.

</details>

<details>
<summary><b>3. HTTP 401 Unauthorized errors in browser</b></summary>

**Cause:** The session token has expired, or the backend was restarted with an ephemeral (unset) `JWT_SECRET`.  
**Resolution:**
* Set a persistent `$env:JWT_SECRET` string before running `mvn spring-boot:run`.
* Click **Logout** in the web app and log back in to acquire a fresh JWT.

</details>

<details>
<summary><b>4. HTTP 403 Forbidden errors when clicking actions</b></summary>

**Cause:** The logged-in account does not hold the required `ROLE_ADMIN` authority (e.g. attempting to update request statuses or delete inventory as a resident).  
**Resolution:**
* Log out and sign in using the designated admin account.

</details>

<details>
<summary><b>5. Port 8080 or 5173 already occupied</b></summary>

**Cause:** A lingering process is already listening on the required port.  
**Resolution:**
* To change the backend port: Add `server.port=8081` to `application.properties` and update `target: 'http://localhost:8081'` in `frontend/vite.config.js`.
* To change the frontend port: Run `npm run dev -- --port 3000`.

</details>

---

## ⚠️ Academic Disclaimer

> **IMPORTANT NOTICE:** SakloloPH is an **academic prototype and educational demonstration system** developed for emergency relief workflow modeling. 
> 
> It is **NOT** connected to official national emergency dispatch, 911, or the National Disaster Risk Reduction and Management Council (NDRRMC). Do **NOT** use this software to submit genuine, real-time life-or-death emergencies. For actual emergencies in the Philippines, contact your local LGU emergency hotline or call **911** directly.

---

<div align="center">
  <b>Built with care for resilient Filipino communities 🇵🇭</b><br/>
  <sub>Developed for academic demonstration and disaster-relief innovation.</sub>
</div>

---

## Deployment readiness (Sprint 3)

Deployment preparation for **Vercel (React), Railway (Java 21 / Spring Boot), and Neon (PostgreSQL)** is documented in [DEPLOYMENT.md](DEPLOYMENT.md). The deployment-readiness branch adds environment-based configuration, a Java Dockerfile, and GitHub Actions checks. This remains an academic demonstration—not an emergency dispatch service.
