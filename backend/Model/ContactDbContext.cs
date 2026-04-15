using Microsoft.EntityFrameworkCore;


namespace Lab.Model;

// This class is the main EF Core context for your app.
// It tells EF Core how to work with your data and database.
class ContactDbContext : DbContext
{
    // The constructor receives options such as the connection string
    // and provider settings from Program.cs.
    public ContactDbContext(DbContextOptions<ContactDbContext> options)
        : base(options)
    {
    }

    // This property represents the Contacts table in the database.
    // Use db.Contacts to query, add, update, and delete contact rows.
    // '= null!;' suppresses warnings, promising the compiler that EF Core will initialize it.
    public DbSet<ContactData> Contacts { get; set; } = null!;
}
 