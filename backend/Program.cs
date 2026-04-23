using Lab.Model;
using Lab.Seeder;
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

    // Seed the database with mock data if it's empty
    DataSeeder.Seed(arboretumDb);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

//demo entry points
app.MapGet("/hello", () => "Hello World!");
app.MapGet("/hello/{name}", (string name) => $"Hello {name}!");


//-------------------Contact endpoints------------------------------------------------//
//Might be reused for the user db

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


//-------------------arboretum data endpoints----------------------------------------------------------------//


//------Fish Species--------//

// GET //FishSpecies - return all FishSpecies from the database
app.MapGet("/fishspecies", async (ArboretumDbContext db) =>
    await db.FishSpecies.ToListAsync())
   .WithName("GetFishSpecies");

// GET /fishspecies/{id} - return one FishSpecies by its numeric Id
app.MapGet("/fishspecies/{id:int}", async (int id, ArboretumDbContext db) =>
{
    var fish = await db.FishSpecies.FindAsync(id);
    return fish is not null ? Results.Ok(fish) : Results.NotFound();
})
.WithName("GetFishSpeciesById");

// POST /fishspecies - add a new FishSpecies to the database
app.MapPost("/fishspecies", async (FishSpecies newFish, ArboretumDbContext db) =>
{
    db.FishSpecies.Add(newFish);
    await db.SaveChangesAsync();
    return Results.Created($"/fishspecies", newFish);
    
})
.WithName("CreateFishSpecies");

// PUT /fishspecies/{id} - update an existing FishSpecies by Id
app.MapPut("/fishspecies/{id:int}", async (int id, FishSpecies updatedFish, ArboretumDbContext db) =>
{
    var fish = await db.FishSpecies.FindAsync(id);
    if (fish is null) return Results.NotFound();

    // Automatically updates all properties of the fetched entity with values from the incoming entity
    db.Entry(fish).CurrentValues.SetValues(updatedFish);
    await db.SaveChangesAsync();
    return Results.Ok(fish);
})
.WithName("UpdateFishSpecies");

// DELETE /fishspecies/{id} - remove a FishSpecies from the database by Id
app.MapDelete("/fishspecies/{id:int}", async (int id, ArboretumDbContext db) =>
{
    var fish = await db.FishSpecies.FindAsync(id);
    if (fish is null) return Results.NotFound();

    db.FishSpecies.Remove(fish);
    await db.SaveChangesAsync();
    return Results.NoContent();
})
.WithName("DeleteFishSpecies");

app.Run();
