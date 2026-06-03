using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Arboretum.Backend.Seeder;
using Arboretum.Backend.Endpoints;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Register Databases ---
builder.Services.AddDbContext<UserDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddDbContext<ArboretumDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("ArboretumConnection")));

// --- 2. Register Services ---
builder.Services.AddSingleton<AiValidationService>();
builder.Services.AddScoped<ArboretumService>();
builder.Services.AddScoped<MonitoringService>();
builder.Services.AddScoped<EngagementService>();
builder.Services.AddScoped<UserService>();

// --- 3. OpenAPI/Swagger ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Fix circular reference when EF Core includes navigation properties
builder.Services.ConfigureHttpJsonOptions(options =>
{

    options.SerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;

});

var app = builder.Build();

// --- 4. Database Auto-Creation & Seeding ---
using (var scope = app.Services.CreateScope())
{
    var arboretumDb = scope.ServiceProvider.GetRequiredService<ArboretumDbContext>();
    arboretumDb.Database.EnsureCreated();

    // Seed the database with mock data
    DataSeeder.Seed(arboretumDb);

    var userDb = scope.ServiceProvider.GetRequiredService<UserDbContext>();
    userDb.Database.EnsureCreated();
    DataSeeder.SeedUsers(userDb);
}

// --- 5. Middleware Pipeline ---
app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();

// Demo entry points
app.MapGet("/hello", () => "Hello World!");
app.MapGet("/hello/{name}", (string name) => $"Hello {name}!");

// --- 6. Map the grouped Endpoints ---
app.MapArboretumEndpoints();
app.MapMonitoringEndpoints();
app.MapEngagementEndpoints();
app.MapUserEndpoints();
app.MapPictureEndpoints();

app.Run();
