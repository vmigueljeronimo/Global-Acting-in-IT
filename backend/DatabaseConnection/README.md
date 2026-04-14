# Green Space Database + ADO.NET API

This workspace contains:

- `docker-compose.yml`: starts PostgreSQL and the ASP.NET Core API.
- `sql/init.sql`: creates the ERD-based tables and seed data.
- `src/GreenSpaceApi.csproj`: ASP.NET Core minimal API using `Npgsql`.
- `src/Program.cs`: ADO.NET endpoints for direct PostgreSQL access.
- `src/Dockerfile`: builds the API container.

## Run the solution

From the workspace root:

```powershell
cd "c:\Users\migue\OneDrive - Office 365 Fontys\Desktop\Global Acting in IT\DatabaseConnection"
docker compose up --build
```

- PostgreSQL will be available on `localhost:5432`
- API will be available on `http://localhost:5000`

## Example API endpoints

- `GET /api/landscape-elements`
- `GET /api/species`
- `GET /api/sensors`
- `GET /api/analytics`
- `GET /api/alerts`
- `GET /api/users`
- `GET /api/interactions`
- `POST /api/interactions`

## Notes

- The API uses ADO.NET directly with `NpgsqlConnection`, `NpgsqlCommand`, and `NpgsqlDataReader`.
- Database schema is based on the ERD provided, with a unified `species` table to represent fish and tree species while preserving the ERD fields.
- The Docker Compose setup seeds the database automatically using `sql/init.sql`.
