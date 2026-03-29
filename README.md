# ReliefMesh — Distributed Crisis-Response Coordination System

> A full-stack monolithic web application for real-time coordination of disaster relief camps, resource management, and donation tracking.

---

## 🚀 Quick Start

### Prerequisites
| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| npm | 9+ |

---

## ▶ Running the Application

### Step 1 — Start the Backend

```bash
cd reliefmesh
mvn spring-boot:run
```

Backend starts on **http://localhost:8080/api**

H2 console (dev only): **http://localhost:8080/api/h2-console**

---

### Step 2 — Start the Frontend

```bash
cd reliefmesh/frontend
npm install
npm run dev
```

Frontend starts on **http://localhost:5173**

Vite proxies all `/api/*` requests to port 8080 automatically.

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@reliefmesh.org | admin123 |
| Coordinator | priya@reliefmesh.org | coord123 |
| Coordinator | arjun@reliefmesh.org | coord123 |
| Donor | donor@reliefmesh.org | donor123 |
| Citizen | citizen@reliefmesh.org | citizen123 |

---

## 🏗 Architecture

```
reliefmesh/
├── pom.xml
├── src/main/java/com/reliefmesh/
│   ├── ReliefMeshApplication.java        # Entry point
│   ├── config/
│   │   ├── SecurityConfig.java           # Spring Security + JWT + CORS
│   │   └── DataSeeder.java               # Demo data seed
│   ├── controller/
│   │   ├── AuthController.java           # POST /auth/register, /auth/login
│   │   ├── CampController.java           # /camps/**
│   │   ├── InventoryController.java      # /inventory/**
│   │   ├── ResourceRequestController.java# /requests/**
│   │   ├── DonationController.java       # /donations/**
│   │   ├── DashboardController.java      # /dashboard/**
│   │   └── UserController.java           # /users/**
│   ├── service/                          # Business logic
│   ├── entity/                           # JPA entities
│   ├── dto/                              # Request / Response DTOs
│   ├── repository/                       # Spring Data JPA repositories
│   ├── security/                         # JWT provider + filter
│   └── exception/                        # Global exception handler
│
├── src/main/resources/
│   └── application.properties
│
└── frontend/                             # React + Vite + Tailwind
    ├── src/
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx         # Stats + charts
    │   │   ├── CampsPage.jsx             # Camp list + create
    │   │   ├── CampDetailPage.jsx        # Inventory + requests per camp
    │   │   ├── RequestsPage.jsx          # All active requests + fulfill
    │   │   ├── MapPage.jsx               # Leaflet live map
    │   │   ├── DonationsPage.jsx         # Donation tracking
    │   │   ├── UsersPage.jsx             # Admin user management
    │   │   └── ProfilePage.jsx
    │   ├── services/api.js               # Axios API client
    │   ├── context/AuthContext.jsx       # JWT auth state
    │   └── components/layout/Layout.jsx  # Sidebar navigation
    └── vite.config.js                    # Proxy to Spring backend
```

---

## 🔐 Security

| Feature | Implementation |
|---------|----------------|
| Authentication | JWT Bearer tokens (HS256) |
| Authorization | Spring Security Method Security (`@PreAuthorize`) |
| Password storage | BCrypt (strength 12) |
| Token expiry | 24 hours |
| CORS | Configured for localhost:3000 / 5173 / 4173 |
| H2 Console | Frame-options set to SAME_ORIGIN |
| Stateless sessions | `SessionCreationPolicy.STATELESS` |

### Role Permissions

| Endpoint | ADMIN | COORDINATOR | DONOR | CITIZEN |
|----------|-------|------------|-------|---------|
| GET /camps | ✅ | ✅ | ✅ | ✅ |
| POST /camps | ✅ | ✅ | ❌ | ❌ |
| DELETE /camps | ✅ | ❌ | ❌ | ❌ |
| POST /inventory | ✅ | ✅ | ❌ | ❌ |
| POST /requests/camp/:id | ✅ | ✅ | ❌ | ❌ |
| POST /requests/:id/fulfill | ✅ | ✅ | ✅ | ✅ |
| GET /users | ✅ | ❌ | ❌ | ❌ |
| GET /dashboard/public | ✅ | ✅ | ✅ | ✅ |

---

## 📡 API Reference

### Auth
```
POST /api/auth/register   — Register new user
POST /api/auth/login      — Login, returns JWT
```

### Camps
```
GET    /api/camps                    — All camps (public)
GET    /api/camps/active             — Active camps only
GET    /api/camps/{id}               — Camp detail
POST   /api/camps                    — Create camp [COORDINATOR+]
PUT    /api/camps/{id}               — Update camp [COORDINATOR+]
PATCH  /api/camps/{id}/status        — Update status [COORDINATOR+]
PATCH  /api/camps/{id}/occupancy     — Update headcount [COORDINATOR+]
DELETE /api/camps/{id}               — Delete camp [ADMIN]
```

### Inventory
```
GET    /api/inventory/camp/{id}          — Camp inventory
GET    /api/inventory/camp/{id}/low-stock — Below threshold items
POST   /api/inventory/camp/{id}          — Add/update item [COORDINATOR+]
PATCH  /api/inventory/camp/{id}/item/{itemId} — Set quantity [COORDINATOR+]
DELETE /api/inventory/camp/{id}/item/{itemId} — Remove item [COORDINATOR+]
```

### Resource Requests
```
GET    /api/requests/active            — All open requests (public)
GET    /api/requests/camp/{id}         — Requests for a camp
POST   /api/requests/camp/{id}         — Create request [COORDINATOR+]
POST   /api/requests/{id}/fulfill      — Fulfill (donate) [ALL ROLES]
POST   /api/requests/{id}/cancel       — Cancel [COORDINATOR+]
```

### Donations
```
GET    /api/donations                  — All donations [ADMIN]
GET    /api/donations/camp/{id}        — Donations for camp
GET    /api/donations/my               — My donations [AUTH]
POST   /api/donations                  — Create donation [AUTH]
PATCH  /api/donations/{id}/status      — Update status [COORDINATOR+]
```

### Dashboard
```
GET    /api/dashboard/public    — Public stats (no auth needed)
GET    /api/dashboard/stats     — Full stats [AUTH]
```

---

## 🗄 Database

Using **H2 in-memory** by default (data seeded on startup).

To switch to PostgreSQL, update `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/reliefmesh
spring.datasource.username=postgres
spring.datasource.password=yourpassword
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
```

And add the PostgreSQL driver to `pom.xml`:
```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

---

## 🌐 Frontend Features

| Page | Description |
|------|-------------|
| Dashboard | Live stats, occupancy bar, charts (Recharts) |
| Live Map | Leaflet map with color-coded camp markers |
| Camps | Grid view, status filter, create modal |
| Camp Detail | Inventory management + request tracking per camp |
| Requests | All active requests grouped by urgency + fulfill flow |
| Donations | Donation history + new donation form |
| Users | Admin user table with enable/disable |
| Profile | Role info and permissions view |

---

## 📦 Tech Stack

**Backend**
- Spring Boot 3.2
- Spring Security 6 (JWT stateless)
- Spring Data JPA + H2 (PostgreSQL-ready)
- Lombok, Bean Validation

**Frontend**
- React 18 + React Router 6
- Vite 5 + Tailwind CSS 3
- Axios (with JWT interceptors)
- Leaflet + React-Leaflet (map)
- Recharts (charts)
- React Hot Toast (notifications)

---

## 🛠 Production Build

```bash
# Build frontend into Spring Boot static resources
cd frontend
npm run build

# Package everything into one JAR
cd ..
mvn clean package -DskipTests

# Run the fat JAR
java -jar target/reliefmesh-1.0.0.jar
```

Access at **http://localhost:8080**

---

## 👥 Team

- Niranjan (23MIS1029)
- Meghana J (23MIS1104)
