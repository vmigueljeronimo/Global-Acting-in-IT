using Lab.Model;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Add OpenAPI and DbContext services
builder.Services.AddOpenApi();

//default database for contact data (Test from LAB)
builder.Services.AddDbContext<ContactDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
//database for arboretum data 
builder.Services.AddDbContext<ArboretumDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("ArboretumConnection")));

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();
//var contacts = new List<ContactData>(); // In-memory list to store contact data 

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

// Ensure the database and tables exist
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ContactDbContext>();
    db.Database.EnsureCreated();

    // This checks if arboretumdb and its tables exist, and creates them if they don't!
    var arboretumDb = scope.ServiceProvider.GetRequiredService<ArboretumDbContext>();
    arboretumDb.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

//demo entry points
app.MapGet("/hello", () => "Hello World!");
app.MapGet("/hello/{name}", (string name) => $"Hello {name}!");

// GET /contacts - return all contacts from the database
app.MapGet("/contacts", async (ContactDbContext db) =>
    await db.Contacts.ToListAsync())
   .WithName("GetContacts");

// GET /contacts/{id} - return one contact by its numeric Id
app.MapGet("/contacts/{id:int}", async (int id, ContactDbContext db) =>
{
    var contact = await db.Contacts.FindAsync(id);
    return contact is not null ? Results.Ok(contact) : Results.NotFound();
})
.WithName("GetContact");

// POST /contacts - add a new contact to the database
app.MapPost("/contacts", async (ContactData newContact, ContactDbContext db) =>
{
    db.Contacts.Add(newContact);
    await db.SaveChangesAsync();
    return Results.Created($"/contacts/{newContact.Id}", newContact);
})
.WithName("CreateContact");

// PUT /contacts/{id} - update an existing contact by Id
app.MapPut("/contacts/{id:int}", async (int id, ContactData updatedContact, ContactDbContext db) =>
{
    var contact = await db.Contacts.FindAsync(id);
    if (contact is null) return Results.NotFound();

    contact.Name = updatedContact.Name;
    contact.Email = updatedContact.Email;
    contact.Phone = updatedContact.Phone;

    await db.SaveChangesAsync();
    return Results.Ok(contact);
})
.WithName("UpdateContact");

// DELETE /contacts/{id} - remove a contact from the database by Id
app.MapDelete("/contacts/{id:int}", async (int id, ContactDbContext db) =>
{
    var contact = await db.Contacts.FindAsync(id);
    if (contact is null) return Results.NotFound();

    db.Contacts.Remove(contact);
    await db.SaveChangesAsync();
    return Results.NoContent();
})
.WithName("DeleteContact");

   

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.MapPost("/weatherforecast", (WeatherForecast forecast) =>
{
    // Here you can process the incoming forecast data, e.g., save it to a database
   Console.WriteLine($"LOG: Received forecast for {forecast.Date}: {forecast.TemperatureC}°C, {forecast.Summary}");
   return Results.Created($"/weatherforecast/{forecast.Date}", forecast);
})
.WithName("CreateWeatherForecast");

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
