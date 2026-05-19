# Arboretum Backend

A RESTful Web API built with **ASP.NET Core 9.0** that powers a smart arboretum management platform. The system handles nature data (trees, fish, landscape), real-time IoT sensor monitoring, visitor engagement tracking, and user authentication.

---

## Table of Contents

- [What Is This Project?](#what-is-this-project)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Data Models](#data-models)
- [API Endpoints](#api-endpoints)
- [Services](#services)
- [Authentication](#authentication)
- [Databases](#databases)
- [Running the Project](#running-the-project)
- [Running Tests](#running-tests)
- [CI/CD Pipeline](#cicd-pipeline)
- [Docker](#docker)

---

## What Is This Project?

This backend serves as the brain of an arboretum (botanical garden / nature park) digital platform. It does four main things:

1. **Nature catalog** — stores and serves data about tree species, fish species, and physical landscape elements (ponds, trails, garden zones) with GPS coordinates and QR codes.
2. **IoT Monitoring** — receives readings from hardware sensors installed around the park (temperature, moisture, air quality, pH, light, humidity) and stores them as time-series data. Supports configurable alert thresholds.
3. **Visitor Engagement** — logs visitor interactions (e.g., scanning a QR code at a landscape element) including device type and timestamp.
4. **User Management** — handles account registration and login with securely hashed passwords.

The API is consumed by a frontend dashboard and by IoT devices posting sensor data.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     ASP.NET Core 9 API                      │
│                                                             │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────┐   │
│  │  Endpoints  │ → │  Services   │ → │   EF Core ORM   │   │
│  │  (Routes)   │   │  (Business  │   │   (Data Access) │   │
│  │             │   │   Logic)    │   │                 │   │
│  └─────────────┘   └─────────────┘   └────────┬────────┘   │
└───────────────────────────────────────────────┼────────────┘
                                                │
                    ┌───────────────────────────┴───────────┐
                    │           PostgreSQL                   │
                    │  ┌──────────────┐  ┌───────────────┐  │
                    │  │ arboretumdb  │  │   contactdb   │  │
                    │  │ (nature +    │  │  (users only) │  │
                    │  │  IoT data)   │  │               │  │
                    │  └──────────────┘  └───────────────┘  │
                    └───────────────────────────────────────┘
```

**How a request flows through the system:**

1. A client (browser, IoT sensor, mobile app) sends an HTTP request to the API.
2. The matching **Endpoint** receives the request and calls the appropriate **Service**.
3. The **Service** contains the business logic — validation, data transformation, rules.
4. The Service uses an **EF Core DbContext** to read from or write to **PostgreSQL**.
5. The result travels back through the same chain and is returned as JSON.

**Key architectural decisions:**

- **Minimal APIs** — routes are registered as lightweight extension methods, not traditional MVC controllers. This keeps the code concise.
- **Service layer** — all business logic lives in service classes, keeping routes thin and testable.
- **Two separate databases** — user data is isolated in its own `contactdb` database for a clean security boundary, keeping authentication data separate from arboretum data.
- **Dependency Injection** — all services are registered as scoped (one instance per HTTP request) and injected automatically by the framework.
- **Code-first database** — the database schema is derived from C# entity classes. On first startup, EF Core creates the tables automatically.

---

## Project Structure

```
backend/
├── Endpoints/                 # API route definitions (one file per feature area)
│   ├── ArboretumEndpoints.cs  # Trees, fish, landscape elements
│   ├── MonitoringEndpoints.cs # IoT sensors, sensor readings, alerts
│   ├── EngagementEndpoints.cs # Visitor interaction logging
│   ├── UserEndpoints.cs       # Registration and login
│   └── PictureEndpoints.cs    # Image upload and retrieval
│
├── Services/                  # Business logic (one class per feature area)
│   ├── ArboretumService.cs    # CRUD for arboretum data
│   ├── MonitoringService.cs   # Sensor management and analytics
│   ├── EngagementService.cs   # Interaction tracking
│   └── UserService.cs         # Registration and auth with BCrypt
│
├── Model/                     # Database entities and EF Core contexts
│   ├── ArboretumDbContext.cs  # Main arboretum database context
│   ├── UserDbContext.cs       # Separate user database context
│   ├── TreeSpecies.cs
│   ├── FishSpecies.cs
│   ├── LandscapeElement.cs
│   ├── IotSensor.cs
│   ├── AnalyticsIndicator.cs
│   ├── Alert.cs
│   ├── Interaction.cs
│   └── UserData.cs
│
├── DTOs/                      # API request/response data shapes
│   └── UserRegistrationRequest.cs
│
├── tests/                     # xUnit test suite
│   └── Arboretum.Backend.Tests/
│       ├── BasicTests.cs
│       └── UserServiceTests.cs
│
├── DataSeeder.cs              # Seeds mock data on first startup (dev convenience)
├── Program.cs                 # Entry point: wires up DI, middleware, DB, routes
├── Dockerfile                 # Multi-stage Docker build definition
├── docker-compose.yml         # Full stack (API + DB together)
├── docker-compose.api.yml     # API-only deployment compose
├── docker-compose.db.yml      # DB-only deployment compose
├── .gitlab-ci.yml             # CI/CD pipeline definition
├── appsettings.json           # Default app configuration
└── appsettings.Development.json  # Local dev overrides (more verbose logging)
```

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Language | C# 13 | Strongly typed, good tooling |
| Framework | ASP.NET Core 9.0 (Minimal APIs) | Lightweight, fast route registration |
| ORM | Entity Framework Core 9.0 | Code-first schema, LINQ queries |
| Database | PostgreSQL (via Npgsql) | Reliable relational DB, good EF support |
| Password Hashing | BCrypt.Net-Next 4.0 | Industry-standard adaptive hashing |
| Testing | xUnit + EF Core InMemory | Fast unit tests without a real DB |
| Containerization | Docker + Docker Compose | Consistent environments, easy deployment |
| CI/CD | GitLab CI | Automated lint, test, build, deploy |

---

## Data Models

### Arboretum Database (`arboretumdb`)

**TreeSpecies** — catalog of tree species found in the park
- Fields: `SpeciesID`, `CommonName`, `ScientificName`, `Description`, `HabitatType`, `TypeID`
- Related to landscape elements (many-to-many — a tree species can exist in multiple locations)

**FishSpecies** — catalog of fish species in the park's water bodies
- Fields: `SpeciesID`, `CommonName`, `ScientificName`, `Description`, `HabitatType`, `TypeID`, `ImageFileName`
- Related to landscape elements (many-to-many)

**LandscapeElement** — a named physical location in the park (a pond, trail section, garden zone, etc.)
- Fields: `ElementID`, `ElementName`, `Latitude`, `Longitude`, `QRCodeToken`
- The `QRCodeToken` is used so visitors scanning a QR code at the location can identify it uniquely
- Has IoT sensors installed at it, and receives visitor interactions

**IotSensor** — a hardware sensor installed at a landscape element
- Fields: `SensorID`, `SensorName`, `SensorType`, `Status`
- Belongs to one `LandscapeElement`, linked to an `AnalyticsIndicator`

**AnalyticsIndicator** — a single snapshot of sensor readings at a point in time
- Fields: `IndicatorID`, `AirTemperatureValue`, `WaterTemperatureValue`, `MoistureValue`, `AirQualityValue`, `PHValue`, `LightValue`, `HumidityValue`, `WaterLevelValue`, `Timestamp`, `KPICategory`
- A new record is created each time a sensor posts readings

**Alert** — a threshold rule for triggering warnings on sensor data
- Fields: `AlertID`, `MinValue`, `MaxValue`, `WarningMessage`, `ColorCode`
- Linked to an `AnalyticsIndicator`

**Interaction** — a record of one visitor engaging with a landscape element
- Fields: `InteractionID`, `Timestamp`, `DeviceType`
- Linked to the `LandscapeElement` that was interacted with

### User Database (`contactdb`)

**UserData** — a registered user account
- Fields: `Id` (auto), `Name`, `Email` (unique), `Password` (BCrypt hash), `Phone`, `Role`, `IsActivated`
- Default role is "User".
- `IsActivated` defaults to `false` for new registrations, requiring admin approval.
- The `Id` field is excluded from API responses.

---

## API Endpoints

Base URL: `http://localhost:80` (Docker) or `http://localhost:5000` (local dev)

Interactive documentation (Swagger UI) is available at `/swagger`.

### Arboretum — `/api/arboretum`

| Method | Route | Description |
|---|---|---|
| GET | `/fish` | List all fish species |
| GET | `/fish/{id}` | Get a fish species by ID |
| POST | `/fish` | Create a new fish species |
| PUT | `/fish/{id}` | Update an existing fish species |
| GET | `/trees` | List all tree species |
| GET | `/trees/{id}` | Get a tree species by ID |
| POST | `/trees` | Create a new tree species |
| GET | `/elements` | List all landscape elements |
| GET | `/elements/{id}` | Get a landscape element by ID |
| POST | `/elements` | Create a new landscape element |

### Monitoring — `/api/monitoring`

| Method | Route | Description |
|---|---|---|
| GET | `/sensors` | List all registered IoT sensors |
| GET | `/sensors/{id}` | Get a sensor by ID |
| POST | `/sensors` | Register a new sensor |
| GET | `/sensors/{sensorId}/readings` | Get the last 50 readings for a sensor |
| GET | `/indicators` | List all sensor reading snapshots (newest first) |
| GET | `/indicators/{id}` | Get a specific indicator snapshot by ID |
| POST | `/indicators` | Post a new sensor reading (timestamp auto-set) |
| PATCH | `/indicators/{id}` | Update specific values (Temperature, pH, etc.) in a snapshot |
| GET | `/alerts` | List all alerts |
| POST | `/alerts` | Create a new alert threshold |

### Engagement — `/api/engagement`

| Method | Route | Description |
|---|---|---|
| POST | `/interactions` | Log a visitor interaction (timestamp auto-set) |
| GET | `/interactions` | List all recorded interactions |

### Users — `/api/users`

| Method | Route | Description |
|---|---|---|
| POST | `/register` | Register a new user account (defaults to inactive) |
| POST | `/login` | Authenticate with email and password (requires activation) |
| GET | `/` | List all users (for Admin Dashboard) |
| PATCH | `/{id}` | Update user role or activation status (for Admin Dashboard) |

### Pictures — `/api/pictures`

| Method | Route | Description |
|---|---|---|
| POST | `/` | Upload an image file (multipart/form-data) |
| GET | `/{fileName}` | Retrieve a stored image by filename |

---

## Services

### ArboretumService
Handles all CRUD operations for trees, fish, and landscape elements by talking directly to `ArboretumDbContext`. Acts as the sole gatekeeper between the routes and the database for arboretum data.

### MonitoringService
Manages IoT sensors, records analytics readings, and manages alert configurations. When recording a new reading (`RecordReadingAsync`), the timestamp is set automatically by the service so that callers don't need to supply one. `GetSensorReadingsAsync` returns only the last 50 readings for a given sensor to keep payloads manageable.

### EngagementService
Logs visitor interaction events (auto-assigning a timestamp) and retrieves the full interaction history. Simple by design — the main value is the time-series of when and where visitors engage.

### UserService
Handles registration, login, and management logic:
- Validates that the email contains `@` and `.`
- Normalises email to lowercase before saving or comparing (prevents `User@example.com` vs `user@example.com` duplicates)
- Hashes passwords with BCrypt before saving — the raw password is never stored
- **Activation Check:** Login returns `null` if the user account is not activated (`IsActivated = false`)
- **Management:** Supports listing all users and updating `Role` and `IsActivated` status for administrative purposes

---

## Authentication

The project uses **email + password** authentication with BCrypt hashing. There are no JWT tokens or session cookies — the API is stateless and the consuming frontend manages session state.

**Registration request body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "secret123",
  "phone": "+31612345678"
}
```

**Login request body:**
```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

On successful login the user object is returned, including their `Role` and `IsActivated` status. On failure, `401 Unauthorized` is returned (also returned if the account is not yet activated).

---

## Databases

Two separate PostgreSQL databases are used, connected via two different EF Core DbContexts:

| Database | Context class | What it stores |
|---|---|---|
| `arboretumdb` | `ArboretumDbContext` | Trees, fish, landscape elements, IoT sensors, sensor readings, alerts, visitor interactions |
| `contactdb` | `UserDbContext` | User accounts only |

Both databases are created automatically on first startup using EF Core's `EnsureCreated()`. 

**Seeding:**
- If `arboretumdb` is empty, `DataSeeder.cs` populates it with sample nature and IoT data.
- If `contactdb` is empty, a default **Admin User** is created:
    - **Email:** `admin@arboretum.com`
    - **Password:** `Admin123!`
    - **Role:** `Admin` (Activated)

**Default connection strings (local dev):**
```
Host=localhost; Port=5432; Username=postgres; Password=postgres
```

When running via Docker Compose the connection strings are overridden through environment variables to point at the containerised database service.

---

## Running the Project

### Option 1 — Docker Compose (recommended)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) to be installed and running.

```bash
# Clone the repo and navigate to the backend folder
cd backend

# Start both the API and the database together
docker compose up -d

# API is now available at:
http://localhost:80

# Swagger UI (interactive API docs):
http://localhost:80/swagger
```

```bash
# Stop and remove containers
docker compose down
```

### Option 2 — Local development (without Docker)

Requires the [.NET 9 SDK](https://dotnet.microsoft.com/download) and a running PostgreSQL instance on port 5432.

```bash
# Make sure PostgreSQL is running with:
#   username = postgres
#   password = postgres
#   port     = 5432

# Run the API
dotnet run

# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

You can change the connection strings in `appsettings.Development.json` to match your local PostgreSQL setup.

---

## Running Tests

Tests use an **in-memory database** so no real PostgreSQL instance is needed.

```bash
# From the backend root directory
dotnet test

# With detailed output
dotnet test --logger "console;verbosity=detailed"
```

**What is tested:**

| File | Tests |
|---|---|
| `BasicTests.cs` | 1 sanity check — confirms the test runner works |
| `UserServiceTests.cs` | 9 tests covering: password is hashed on registration, default "User" role assigned, default inactive status, invalid email rejection, duplicate email rejection, successful login for activated users, login failure for inactive users, wrong password returns null, user update (role/activation) |
| `MonitoringServiceTests.cs` | 2 tests covering: partial update of indicator values (Temperature, pH), handling of non-existent IDs |

---

## CI/CD Pipeline

The project uses a **GitLab CI** pipeline (`.gitlab-ci.yml`) with four sequential stages:

```
lint  →  test  →  build  →  deploy
```

| Stage | Job | What it does |
|---|---|---|
| **lint** | `lint_code` | Runs `dotnet format --verify-no-changes` — fails the pipeline if any file is not properly formatted |
| **test** | `run_unit_tests` | Runs `dotnet test` to execute the full xUnit suite |
| **build** | `build_api` | Builds a Docker image and pushes it to the private GitLab Container Registry |
| **deploy** | `deploy_infrastructure` | Copies the compose files to the production servers via `scp` and restarts containers via `ssh` |

**Tagging strategy:**
- Branches other than `main` are tagged with the branch slug (e.g., `feature-sensors`)
- The `main` branch is additionally tagged as `latest`
- Only `main` triggers the deploy stage

**Production servers:**
- API server: `172.16.20.20` — runs `docker-compose.api.yml`
- Database server: `172.16.20.30` — runs `docker-compose.db.yml`

---

## Docker

The `Dockerfile` uses a **multi-stage build** to keep the final image small:

1. **Build stage** — uses the full .NET SDK image to restore packages and compile the project
2. **Runtime stage** — copies only the compiled output into a lightweight ASP.NET runtime image

```
Exposed port: 80
Entry point:  dotnet Arboretum.Backend.dll
```

Three Docker Compose files are provided:

| File | Purpose |
|---|---|
| `docker-compose.yml` | Local development — API and DB on the same machine |
| `docker-compose.api.yml` | Production — API container only (expects external DB) |
| `docker-compose.db.yml` | Production — PostgreSQL container only |

The split between `api` and `db` compose files allows them to be deployed and managed independently on separate servers, which is exactly what the CI/CD deploy stage does.
