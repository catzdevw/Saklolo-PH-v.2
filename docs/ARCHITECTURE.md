# Saklolo PH Architecture and Presentation Guide

This guide describes the architecture implemented in the repository. It explains the system's components, data, security, workflows, deployment setup, and current limitations so that you can present the project accurately.

## 1. System purpose

Saklolo PH is a community disaster-relief and evacuation coordination prototype. It provides a structured channel for residents to request assistance and an administrative interface for coordinating requests, shelter capacity, and supplies.

The system supports two roles:

- **Resident:** submits assistance requests, tracks personal requests, and views evacuation centers.
- **Administrator:** reviews all requests, updates statuses, manages centers and relief inventory, and views global statistics.

The application is an academic prototype. Official emergency dispatch integration is outside its implemented scope.

## 2. Overall architecture

Saklolo PH follows a **three-tier architecture**:

| Tier | Implementation | Responsibility |
| --- | --- | --- |
| Presentation | React frontend | Displays screens, collects input, and calls the API |
| Application | Spring Boot backend | Authenticates users, enforces permissions, validates input, and processes operations |
| Data | PostgreSQL | Persists accounts, assistance requests, evacuation centers, and supplies |

The backend is a **monolith**: all backend features run in one Spring Boot application. The frontend is a **single-page application**: React changes the displayed content without loading a new document for each screen.

```mermaid
flowchart TD
    Resident[Resident] --> UI
    Admin[Administrator] --> UI

    subgraph Frontend[React frontend]
        UI[Forms, dashboards, tables, and dialogs]
        Fetch[Shared fetch helper]
        UI --> Fetch
    end

    subgraph Backend[Spring Boot backend]
        Security[Spring Security: JWT and role checks]
        Auth[AuthController]
        API[ApiController]
        Repositories[Spring Data JPA repositories]
        Security --> Auth
        Security --> API
        Auth --> Repositories
        API --> Repositories
    end

    Fetch -->|HTTP requests and JSON responses| Security
    Repositories -->|Hibernate and JDBC| Database[(PostgreSQL)]
```

**Presentation wording:**

> Saklolo PH uses a React presentation layer, a Spring Boot application layer, and a PostgreSQL data layer. The browser communicates with a single backend application through a REST API.

## 3. Technology stack

Versions below describe the project's declared dependencies and configuration, rather than recommendations for newer versions.

| Component | Technology | Role |
| --- | --- | --- |
| Frontend rendering | React 19 | Interactive components and state |
| Frontend tooling | Vite 6 | Development server, API proxy, and production build |
| Styling | Bootstrap 5.3.6 and custom CSS | Layout, controls, responsive design, and branding |
| Icons | Lucide React | Interface iconography |
| Backend language | Java 21 | Backend implementation |
| Backend framework | Spring Boot 3.4.4 | Application startup and REST endpoints |
| Security | Spring Security and OAuth2 Resource Server support | Bearer-token authentication and authorization |
| Token implementation | Nimbus JOSE/JWT | JWT signing and verification |
| Password protection | BCrypt | Password hashing and comparison |
| Persistence | Spring Data JPA and Hibernate | Repository access and object-relational mapping |
| Database | PostgreSQL 16 Alpine in Docker Compose | Persistent application storage |
| Backend build | Maven | Dependency management, compilation, packaging, and tests |
| Backend tests | Spring Boot Test, MockMvc, and H2 | Integration testing without a running PostgreSQL instance |

## 4. Repository structure

```text
SakloloPH/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/ph/saklolo/
│       │   │   ├── SakloloApplication.java
│       │   │   ├── config/SeedData.java
│       │   │   ├── controller/
│       │   │   │   ├── AuthController.java
│       │   │   │   └── ApiController.java
│       │   │   ├── model/
│       │   │   ├── repository/
│       │   │   └── security/SecurityConfig.java
│       │   └── resources/application.properties
│       └── test/java/ph/saklolo/SecurityFlowIntegrationTest.java
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── public/branding/
│   ├── scripts/check-bootstrap.mjs
│   └── src/
│       ├── main.jsx
│       ├── style.css
│       └── vendor/bootstrap.min.css
├── docs/
├── logos/
├── docker-compose.yml
├── BOOTSTRAP_MIGRATION.md
└── README.md
```

## 5. Frontend architecture

Source: [main.jsx](../frontend/src/main.jsx), [style.css](../frontend/src/style.css), and [vite.config.js](../frontend/vite.config.js).

### Component organization

Most interface and application behavior lives in one `App` component in `main.jsx`. Small `Status` and `Empty` components render reusable status badges and empty states.

The application does not currently use React Router, Redux, or a dedicated server-state library. Navigation uses a `tab` state variable, and the selected content is rendered conditionally.

| Administrator screens | Resident screens |
| --- | --- |
| Overview | My overview |
| Assistance requests | My requests |
| Evacuation centers | Evacuation centers |
| Relief inventory | — |

### State management

| State | Purpose |
| --- | --- |
| `token`, `user` | Authentication and profile |
| `tab` | Active screen |
| `data` | Requests, centers, inventory, and statistics |
| `modal`, `form` | Dialog type and editable values |
| `search`, `filter` | Request search and status filtering |
| Loading and busy flags | Network operation feedback |
| Errors and notices | Failure and success feedback |
| Mobile navigation state | Responsive sidebar behavior |

React hooks provide the following behavior:

- `useState`: stores values used to render the interface.
- `useEffect`: validates the stored token through `/api/auth/me` and loads data after a user is established.
- `useCallback`: defines reusable operations such as refresh and logout.
- `useMemo`: calculates the request list after search and status filtering.

### API communication

The shared `api()` function wraps the browser's `fetch()` function. It prefixes paths with `/api`, adds JSON headers, includes a Bearer token when supplied, parses responses, and creates errors for unsuccessful responses.

```http
GET /api/requests
Authorization: Bearer <token>
```

Residents load requests and centers. Administrators load requests, centers, inventory, and statistics. These independent reads are issued with `Promise.all`.

The browser never connects directly to the database.

### Styling and dialogs

Bootstrap CSS is vendored locally and imported before the custom theme. Bootstrap's JavaScript bundle is not used. React state controls dialogs and navigation.

### Data freshness

The interface fetches information after establishing the logged-in user, when Refresh is clicked, and after successful mutations. Switching tabs does not independently trigger a fetch.

There is no periodic polling, WebSocket connection, or server-sent event implementation. Another user's saved changes become visible when the client fetches data again.

**Presentation wording:**

> The application uses a shared database with refresh-based updates. Successful operations are saved immediately, and clients retrieve the latest records when they refresh their data.

## 6. Backend architecture

Source: [backend Java package](../backend/src/main/java/ph/saklolo).

`SakloloApplication` starts Spring Boot. Component scanning discovers controllers, configuration, repositories, and entities under the application package.

```text
HTTP request
    ↓
Spring Security filter chain
    ↓
Controller
    ↓
Spring Data JPA repository
    ↓
Hibernate / JDBC
    ↓
PostgreSQL
```

| Component | Responsibility |
| --- | --- |
| `AuthController` | Registration, login, current profile, and token issuance |
| `ApiController` | Requests, centers, inventory, statistics, and health |
| `SecurityConfig` | JWT keys, token verification, password encoder, CORS, and route permissions |
| Entity classes | Persistent data structure and selected validation rules |
| Repository interfaces | CRUD access and derived database queries |
| `SeedData` | Conditional sample-data and administrator creation at startup |

There is **no separate service layer**. Controllers contain application rules and call repositories directly. This makes the prototype compact; workflows involving several related updates would benefit from services and explicit transaction boundaries as the system grows.

Repositories extend `JpaRepository`, which supplies standard database operations. Request-specific methods retrieve all requests or one resident's requests, ordered newest first.

## 7. Data model

Source: [model classes](../backend/src/main/java/ph/saklolo/model) and [repositories](../backend/src/main/java/ph/saklolo/repository).

### AppUser

| Field | Meaning |
| --- | --- |
| `id` | Database-generated identifier |
| `fullName` | Account holder's name |
| `email` | Unique normalized login email |
| `passwordHash` | BCrypt hash, excluded from JSON |
| `role` | `RESIDENT` or `ADMIN` |
| `createdAt` | Account creation timestamp |

The table is explicitly named `app_users`. A database uniqueness constraint protects email uniqueness, including concurrent registration attempts.

### AssistanceRequest

| Field | Meaning |
| --- | --- |
| `id` | Database-generated request identifier |
| `residentUser` | Account that submitted the request |
| `residentName` | Copy of the submitter's name at submission |
| `barangay` | Location text |
| `contactNumber` | Contact information |
| `category` | Assistance category |
| `description` | Description of need |
| `householdSize` | Number of household members |
| `status` | `PENDING`, `IN_PROGRESS`, or `RESOLVED` |
| `createdAt` | Submission timestamp |

The table is explicitly named `assistance_requests`. Its `resident_user_id` foreign key connects a request to an account. The owner relationship is lazy-loaded and excluded from JSON serialization.

### EvacuationCenter

| Field | Meaning |
| --- | --- |
| `id` | Database-generated identifier |
| `name` | Center name |
| `barangay` | Location text |
| `capacity` | Maximum occupant count |
| `occupants` | Current occupant count |

There is no open/closed status, individual evacuee register, or resident-to-center assignment.

### ReliefItem

| Field | Meaning |
| --- | --- |
| `id` | Database-generated identifier |
| `name` | Supply name |
| `unit` | Unit such as packs or bottles |
| `quantity` | Current stock quantity |
| `minimumStock` | Low-stock threshold |

### Relationships and boundaries

```mermaid
erDiagram
    APP_USER ||--o{ ASSISTANCE_REQUEST : submits
```

One user may submit many requests. All newly submitted requests receive an owner from the authenticated account. The foreign key remains nullable for older records; ownerless records are admin-visible and excluded from resident request lists.

Centers and relief items are independent of requests. Resolving a request does not deduct stock, assign a shelter, or increase occupancy.

The system does not currently record distribution transactions, status-change history, or the administrator responsible for each change.

## 8. Authentication and authorization

Source: [AuthController.java](../backend/src/main/java/ph/saklolo/controller/AuthController.java) and [SecurityConfig.java](../backend/src/main/java/ph/saklolo/security/SecurityConfig.java).

**Authentication** establishes who the user is. **Authorization** determines which operations that user may perform.

### Registration

1. The browser submits full name, email, and password.
2. The backend validates the input.
3. The email is trimmed and converted to lowercase.
4. Existing email registration is checked.
5. BCrypt hashes the password.
6. The account is saved with the `RESIDENT` role.
7. The backend returns a JWT and safe profile information.
8. The frontend stores the token and signs the user in.

Registration requires a password of 8–72 characters. Role selection is not accepted as an authority source: the backend explicitly assigns `RESIDENT`.

### Login

1. The backend locates the account by normalized email.
2. BCrypt compares the submitted password with the stored hash.
3. Valid credentials produce a token and profile.
4. Invalid credentials return `401 Unauthorized`.

Passwords are hashed rather than stored as readable text. JWT signing is a separate mechanism used to detect token tampering.

### Token structure and lifecycle

| JWT claim | Purpose |
| --- | --- |
| `sub` | User ID |
| `role` | Application role |
| `iss` | Issuer value `sakloloph` |
| `iat` | Issue time |
| `exp` | Expiration time |

Tokens use HS256 with a shared secret and expire after eight hours. The frontend stores them under `sakloloph.token` in `sessionStorage`.

On reload, `/api/auth/me` retrieves the user associated with the token. Authentication is stateless: the backend does not maintain a per-user HTTP login session.

If `JWT_SECRET` is absent, the backend generates a temporary signing key. Restarting that backend invalidates existing tokens. A configured secret must contain at least 32 UTF-8 bytes.

Logout clears browser authentication and application state. There is no server-side token revocation endpoint or refresh-token flow.

### Access enforcement

Spring Security maps the JWT's `role` claim to authorities prefixed with `ROLE_`. The filter chain enforces endpoint permissions. Unmatched routes are denied by default.

Request ownership is enforced through backend queries: administrators retrieve all requests; residents retrieve only requests belonging to their user ID.

| Operation | Resident | Admin |
| --- | --- | --- |
| Submit request | Yes | Yes |
| Read requests | Own only | All |
| Change request status | No | Yes |
| Read centers | Yes | Yes |
| Create, update, or delete centers | No | Yes |
| Read or modify inventory | No | Yes |
| Read global statistics | No | Yes |

Hiding interface controls is only a usability measure. Backend authorization provides the access boundary.

CORS permits the configured local frontend origins on port 5173. CSRF protection is disabled for the stateless Bearer-token API. The application uses Spring's OAuth2 Resource Server support to verify JWTs; it does not implement third-party OAuth login.

## 9. Core business workflows

Source: [ApiController.java](../backend/src/main/java/ph/saklolo/controller/ApiController.java).

### Assistance request lifecycle

```mermaid
sequenceDiagram
    actor Resident
    participant UI as React
    participant API as Spring Boot
    participant DB as PostgreSQL
    actor Admin

    Resident->>UI: Submit assistance details
    UI->>API: POST /api/requests with JWT
    API->>API: Identify account and validate input
    API->>DB: Save owned request as PENDING
    DB-->>API: Saved request
    API-->>UI: 201 Created

    Admin->>UI: Load or refresh requests
    UI->>API: GET /api/requests with admin JWT
    API-->>UI: All requests

    Admin->>UI: Change status
    UI->>API: PATCH /api/requests/{id}/status
    API->>DB: Save selected status
    API-->>UI: Updated request

    Resident->>UI: Refresh personal requests
    UI->>API: GET /api/requests with resident JWT
    API-->>UI: Own requests with latest saved statuses
```

The intended progression is:

```text
PENDING → IN_PROGRESS → RESOLVED
```

The backend permits an administrator to choose any valid status; it does not enforce forward-only transitions.

Request input rules include:

- Barangay: nonblank, up to 100 characters.
- Contact number: nonblank, up to 30 characters; no specific phone-number format is enforced.
- Category: nonblank, up to 100 characters.
- Description: nonblank, up to 1,000 characters.
- Household size: required, from 1 to 10,000.

The interface offers Food, Water, Medicine, Evacuation, Rescue support, and Other. The API accepts category text rather than enforcing that list as an enum.

The backend obtains the request owner and resident name from the signed-in account. The client cannot choose a different account as owner.

Searching and status filtering occur in the browser after downloading the request list. There is no request pagination or server-side search implementation.

### Evacuation center management

Administrators create and edit centers; signed-in residents can view them. Validation requires a nonblank name and barangay, capacity of at least one, nonnegative occupants, and occupants no greater than capacity.

```text
Remaining spaces = capacity − occupants
Occupancy percentage = occupants ÷ capacity × 100
```

The interface displays occupancy bars and remaining spaces. Occupancy is entered manually, with no automatic connection to assistance requests.

### Inventory management

Administrators maintain supply name, unit, quantity, and minimum stock. Quantity and minimum stock must be nonnegative.

```text
Low stock = quantity <= minimumStock
```

An item exactly at the minimum is classified as low stock. This appears as an interface indicator and dashboard count. No external notification is sent.

Quantities are edited directly. There is no stock movement ledger, automatic deduction, delivery tracking, or request-to-distribution linkage.

### Dashboard statistics

The admin statistics endpoint calculates:

- Total requests.
- Pending requests.
- In-progress requests.
- Resolved requests.
- Number of evacuation centers.
- Sum of center occupants.
- Number of low-stock items.

The backend loads records and calculates counts in Java. These are not stored analytics records or dedicated SQL aggregate queries. The resident overview calculates personal counts from the resident's downloaded request list.

The occupant total represents manually entered center counts; it is not a count of individually registered evacuee records.

## 10. REST API reference

Protected calls require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Basic application response |
| POST | `/api/auth/register` | Public | Register resident |
| POST | `/api/auth/login` | Public | Obtain token and profile |
| GET | `/api/auth/me` | Authenticated | Retrieve current profile |
| GET | `/api/requests` | Authenticated | List requests by role and ownership |
| POST | `/api/requests` | Authenticated | Submit assistance request |
| PATCH | `/api/requests/{id}/status` | Admin | Update status |
| GET | `/api/centers` | Authenticated | List centers |
| POST | `/api/centers` | Admin | Create center |
| PUT | `/api/centers/{id}` | Admin | Update center |
| DELETE | `/api/centers/{id}` | Admin | Delete center |
| GET | `/api/inventory` | Admin | List relief items |
| POST | `/api/inventory` | Admin | Create relief item |
| PUT | `/api/inventory/{id}` | Admin | Update relief item |
| DELETE | `/api/inventory/{id}` | Admin | Delete relief item |
| GET | `/api/stats` | Admin | Retrieve global metrics |

| HTTP status | Typical meaning |
| --- | --- |
| `200 OK` | Successful read, login, or update |
| `201 Created` | Account or record created |
| `204 No Content` | Record deleted |
| `400 Bad Request` | Invalid input |
| `401 Unauthorized` | Missing or invalid authentication, or invalid credentials |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Requested record does not exist |
| `409 Conflict` | Email already registered |

The health endpoint returns `{"status":"ok"}`. It does not perform a comprehensive database or infrastructure readiness check.

## 11. Runtime, configuration, and deployment

Source: [docker-compose.yml](../docker-compose.yml), [application.properties](../backend/src/main/resources/application.properties), and [vite.config.js](../frontend/vite.config.js).

### Local runtime

```mermaid
flowchart LR
    Browser[Browser] --> Vite[Vite frontend: port 5173]
    Vite -->|Development proxy for /api| Spring[Spring Boot: port 8080]
    Spring -->|JDBC| Postgres[PostgreSQL: port 5432]
    Postgres --> Volume[Named volume: saklolo_db]
```

Docker Compose starts only PostgreSQL. The frontend and backend run separately. The database's named volume preserves data across container replacement unless the volume is removed.

The Compose database healthcheck uses `pg_isready`. Since the backend is not a Compose service, this does not automatically orchestrate backend startup.

### Environment configuration

| Variable | Purpose | Default or behavior |
| --- | --- | --- |
| `DB_URL` | Database JDBC URL | `jdbc:postgresql://localhost:5432/sakloloph` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `JWT_SECRET` | Signing secret | Temporary random key if absent |
| `DEMO_ADMIN_EMAIL` | Admin provisioning email | `admin@sakloloph.local` |
| `DEMO_ADMIN_PASSWORD` | Admin provisioning password | No admin provisioning if absent |

Additional configuration:

- `spring.jpa.hibernate.ddl-auto=update`: Hibernate updates the schema from entity mappings.
- `spring.jpa.open-in-view=false`: persistence contexts are not kept open for response rendering.
- Hibernate JDBC time zone is UTC; frontend timestamp formatting uses browser locale/time-zone behavior.
- There is no versioned Flyway or Liquibase migration setup.

### Startup seed data

`SeedData` runs at application startup:

1. If there are no centers, it creates a sample center with capacity 200 and 65 occupants.
2. If there are no inventory items, it creates Food Packs and Drinking Water sample records.
3. If an admin password is supplied, it must contain at least 12 characters.
4. If the configured admin email does not exist, it creates an administrator with a BCrypt password hash.

Changing the environment password does not reset an existing account's password. Empty center or inventory tables can be populated again on a later restart.

### Production deployment boundary

The repository provides a local development setup, rather than a complete production deployment. A hosted deployment would need:

- Hosting for the built frontend assets.
- Routing of `/api` requests to the backend.
- Backend and database hosting with appropriate environment configuration.
- HTTPS and deployment-specific allowed origins where needed.
- Persistent storage, database backups, and operational monitoring.

The Vite development proxy does not automatically exist in production build output. There are no application Dockerfiles or complete frontend/backend production Compose services in the repository.

## 12. Tests and verification scope

Source: [SecurityFlowIntegrationTest.java](../backend/src/test/java/ph/saklolo/SecurityFlowIntegrationTest.java) and [check-bootstrap.mjs](../frontend/scripts/check-bootstrap.mjs).

### Backend integration suite

The suite uses Spring Boot, MockMvc, and an in-memory H2 database in PostgreSQL compatibility mode. It covers:

- Unauthenticated request access rejection.
- Resident registration and administrator login.
- Request creation with the correct resident name and default status.
- Isolation between two residents' request lists.
- Rejection of resident status changes and selected administrative operations.
- Administrator status updates and subsequent resident visibility.
- Prevention of administrator role assignment through registration input.

H2 compatibility mode does not replace testing against PostgreSQL itself.

### Frontend verification

The Bootstrap script checks the vendored version, dependency declaration, CSS import order, expected component classes, branding paths, and theme colors. It does not exercise live authentication, network behavior, or complete interactive workflows.

Useful commands:

```powershell
# From backend/
mvn test

# From frontend/
npm run test:bootstrap
npm run build
```

The tests were inspected for this architecture guide; this document does not claim a fresh successful test execution.

## 13. Architectural tradeoffs and limitations

| Current design | Benefit | Limitation or growth direction |
| --- | --- | --- |
| Single backend application | Simple development and deployment | All backend modules scale and deploy together |
| Main frontend component contains most behavior | Easy to locate prototype behavior | Split into screens, hooks, and shared components as complexity grows |
| Controllers call repositories directly | Less boilerplate | Add services for complex workflows and transaction boundaries |
| Stateless JWT authentication | No per-user server session store | No immediate token revocation or refresh-token flow |
| Browser-side filtering | Simple interface implementation | Entire lists must be transferred; add server-side search and pagination |
| In-memory statistics calculations | Straightforward implementation | Use aggregate queries for larger datasets |
| Direct occupancy and stock editing | Quick administrative updates | No movement ledger, assignment records, or change history |
| Hibernate schema update | Convenient local setup | Add versioned database migrations for controlled releases |
| No optimistic-locking version fields | Simple entities | Concurrent edits can overwrite changes |
| Refresh-based data loading | Simple request-response behavior | Other users' changes are not pushed to open screens |

Other current boundaries:

- No separate LGU, municipality, or organization ownership model; administrators see all requests.
- No automatic request prioritization, responder assignment, or dispatch workflow.
- No maps, geocoding, or geographic coordinates.
- No SMS, email, or push notification integration.
- No offline submission or synchronization.
- No password reset, email verification, or multifactor authentication flow.
- No explicit application-level login rate limiting in the code.
- No complete audit trail for administrative actions.
- No automatic connection among request resolution, inventory distribution, and shelter occupancy.

These describe possible future work, not implemented capabilities.

## 14. Presentation accuracy notes

Some README wording is broader than the current implementation. Use the following distinctions during a presentation:

| Topic | Accurate description |
| --- | --- |
| Real-time updates | Saved changes are retrieved on data refresh; there is no automatic push channel |
| Center availability | The app tracks capacity and occupants; no open/closed status field exists |
| Low-stock alerts | Visual indicators and dashboard counts, without external notifications |
| Registered evacuees | The dashboard sums manually entered occupant counts |
| Request progression | Three valid statuses; forward-only transitions are not enforced |
| Relief distribution | Administrators edit stock; resolving a request does not deduct supplies |
| Administrative scope | All records in the database, without municipality-specific isolation |
| Docker setup | PostgreSQL is containerized; frontend and backend start separately |
| Health response | `{"status":"ok"}`, without a full readiness assessment |

## 15. Suggested presentation and demonstration

### Presentation sequence

1. Explain the coordination problem: fragmented requests and limited resource visibility.
2. Introduce residents and administrators.
3. Show the React → Spring Boot → PostgreSQL architecture.
4. Explain the four entities and request ownership relationship.
5. Explain JWT authentication, role checks, and resident data isolation.
6. Demonstrate request submission and administrative status updates.
7. Demonstrate shelter occupancy and low-stock indicators.
8. Explain the local deployment setup.
9. State the current boundaries and planned improvements.

### Demonstration scenario

1. Start PostgreSQL, the configured backend, and the frontend.
2. Register a resident account.
3. Submit a Water request with a barangay, contact number, description, and household size.
4. Show its `PENDING` status in My requests.
5. Sign in as the configured administrator.
6. Locate the request and change its status to `IN_PROGRESS`.
7. Show the overview metrics, center capacity, and inventory threshold indicators.
8. Return to the resident account and refresh to show the updated status.
9. Explain that the backend prevents residents from accessing administrative operations.

For simultaneous sessions, use separate browser profiles or a normal and private browsing session.

### Opening script

> Saklolo PH is a community disaster-relief coordination prototype. Residents submit and monitor assistance requests, while administrators manage requests, evacuation center occupancy, and relief inventory. The system uses a React frontend, a Spring Boot REST backend, and PostgreSQL. JWT authentication identifies users, and backend role checks and ownership rules control access. Its current scope supports coordination and record management, with updated information retrieved through application refreshes.

### Questions to prepare for

**Why use three tiers?**  
They separate user interaction, application rules, and persistent storage, allowing each responsibility to be understood and developed independently.

**Why a monolith?**  
A single backend keeps deployment and development manageable for the current project scope. More distributed architecture would add operational complexity.

**How is resident privacy enforced?**  
The backend identifies the account from authentication and queries requests by that user's ID. It does not depend on a user ID selected by the browser.

**Can a resident register as an administrator?**  
No. Registration explicitly assigns the resident role. Admin provisioning uses backend startup configuration.

**Does resolving a request automatically distribute supplies?**  
No. Request status, inventory quantities, and center occupancy are maintained independently.

**Is it real time?**  
Changes are saved immediately, but other clients need to fetch again. Automatic pushed updates are future work.

**What would you improve first?**  
For larger or operational use, priorities include audit history, distribution and shelter assignment records, controlled database migrations, pagination, transaction-safe workflows, and production deployment controls.
