using Lab.Model;
using Lab.Services;
using Lab.Seeder;
using Lab.Endpoints;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Register Databases ---
builder.Services.AddDbContext<ContactDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddDbContext<ArboretumDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("ArboretumConnection")));

// --- 2. Register Services ---
builder.Services.AddScoped<ArboretumService>();
//builder.Services.AddScoped<MonitoringService>();
//builder.Services.AddScoped<UserService>();

// --- 3. OpenAPI/Swagger ---
builder.Services.AddEndpointsApiExplorer(); // Discovers and exposes API endpoints
builder.Services.AddSwaggerGen();           // Adds the Swagger generator to the services

var app = builder.Build();

// --- 4. Database Auto-Creation (Keep this for dev) ---
using (var scope = app.Services.CreateScope())
{
    var contactDb = scope.ServiceProvider.GetRequiredService<ContactDbContext>();
    contactDb.Database.EnsureCreated();

    var arboretumDb = scope.ServiceProvider.GetRequiredService<ArboretumDbContext>();
    arboretumDb.Database.EnsureCreated();

    // Seed the database with mock data if it's empty
    DataSeeder.Seed(arboretumDb);
}

// --- 5. Middleware Pipeline ---
// The API documentation middleware is moved outside the development check
// to ensure it is accessible when running in a container.
app.UseSwagger();       // Serves the generated swagger.json document
app.UseSwaggerUI();     // Serves the interactive Swagger UI

app.UseHttpsRedirection();

//demo entry points
app.MapGet("/hello", () => "Hello World!");
app.MapGet("/hello/{name}", (string name) => $"Hello {name}!");

// --- 6. Map the grouped Endpoints ---
app.MapArboretumEndpoints();
//app.MapUserEndpoints();
//app.MapMonitoringEndpoints();


app.Run();