using Lab.Model;
using Lab.Services;
using Lab.Endpoints;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Register Databases ---
builder.Services.AddDbContext<ContactDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddDbContext<ArboretumDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("ArboretumConnection")));

// --- 2. Register Services ---
builder.Services.AddScoped<ArboretumService>();
builder.Services.AddScoped<MonitoringService>();
builder.Services.AddScoped<UserService>();

// --- 3. OpenAPI/Swagger ---
builder.Services.AddOpenApi();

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
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

// --- 6. Map the grouped Endpoints ---
app.MapArboretumEndpoints();
app.MapUserEndpoints();
app.MapMonitoringEndpoints();

// Simple demo route
app.MapGet("/hello", () => "Hello World!");

app.Run();