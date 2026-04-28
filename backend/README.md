# Arboretum Backend

The Arboretum Backend is a .NET 9-based web API designed to manage and monitor an arboretum ecosystem. It provides endpoints for tracking tree and fish species, landscape elements, IoT sensor data, user engagement, and system analytics.

## 🚀 Features

- **Arboretum Management:** Track tree and fish species, and landscape elements.
- **Monitoring & IoT:** Integration with IoT sensors for real-time monitoring and alert systems.
- **User Management:** Secure user registration and data management.
- **Engagement Analytics:** Track user interactions and analyze engagement indicators.
- **Media Support:** Endpoints for managing and serving pictures.
- **Automated Seeding:** Built-in data seeder for development and testing.
- **API Documentation:** Integrated Swagger UI for easy API exploration.

## 🛠 Tech Stack

- **Framework:** .NET 9.0 (ASP.NET Core Minimal APIs)
- **Database:** PostgreSQL with Entity Framework Core
- **Authentication:** BCrypt.Net for password hashing
- **Documentation:** Swagger/OpenAPI (Swashbuckle)
- **Containerization:** Docker & Docker Compose
- **CI/CD:** GitLab CI/CD

## 📁 Project Structure

```text
├── DTOs/               # Data Transfer Objects
├── Endpoints/          # Minimal API endpoint definitions
├── Model/              # Database contexts and entity models
├── Services/           # Business logic and database interactions
├── tests/              # Unit and integration tests
├── DataSeeder.cs       # Logic for seeding the database with mock data
├── Program.cs          # Application entry point and configuration
├── Dockerfile          # Docker build instructions
└── .gitlab-ci.yml      # GitLab CI/CD pipeline configuration
```

## ⚙️ Getting Started

### 🐳 Recommended: Running with Docker

It is highly recommended to run the entire stack (API and Database) using Docker. This ensures a consistent environment and handles all dependencies automatically.

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd unlymmited-potential-backend
   ```

2. **Run the stack:**
   ```bash
   docker compose up -d
   ```
   The application will be accessible at `http://localhost:80`.

3. **Customization:**
   You can modify the connection strings and other environment variables directly in the `docker-compose.yml` file under the `web` service's `environment` section:
   ```yaml
   environment:
     - ConnectionStrings__DefaultConnection=Host=db;Port=5432;Database=contactdb;Username=postgres;Password=postgres
     - ConnectionStrings__ArboretumConnection=Host=db;Port=5432;Database=arboretumdb;Username=postgres;Password=postgres
   ```

### 🛠 Local Development (Manual)

If you prefer to run the application manually:

1. **Configure Connection Strings:**
   Update `appsettings.json` or `appsettings.Development.json` with your PostgreSQL connection details.

2. **Run the application:**
   ```bash
   dotnet run
   ```
   The application will automatically ensure the database is created and seeded with initial data.

3. **Access Swagger UI:**
   Navigate to `http://localhost:5000/swagger` to view the API documentation.

## 🔄 GitLab CI/CD Workflow

The project includes a robust CI/CD pipeline defined in `.gitlab-ci.yml`.

### Stages

1.  **Lint (`lint_code`):** Enforces coding standards using `dotnet format`. The pipeline fails if the code is not properly formatted.
2.  **Test (`run_unit_tests`):** Executes all unit tests in the solution using `dotnet test`.
3.  **Build (`build_api`):** 
    - Builds a Docker image using the `Dockerfile`.
    - Pushes the image to the GitLab Container Registry.
    - Images are tagged with the branch name (`$CI_COMMIT_REF_SLUG`).
    - The `main` branch also pushes a `latest` tag.
4.  **Deploy (`deploy_infrastructure`):** 
    - Triggered only on the `main` branch.
    - Deploys the Database infrastructure to the DB server (`172.16.20.30`).
    - Deploys the API to the API server (`172.16.20.20`).
    - Uses `sshpass` and `scp` to transfer `docker-compose.api.yml` and `docker-compose.db.yml`.

### Deployment Configuration

- **API Server:** Uses `docker-compose.api.yml` to pull the latest image and restart the container.
- **DB Server:** Uses `docker-compose.db.yml` to manage the PostgreSQL instance.

## 🧪 Testing

Tests are located in the `tests/` directory. To run them locally:

```bash
dotnet test
```

## 📜 License

[Insert License Information Here]
