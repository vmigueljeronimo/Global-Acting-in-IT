using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Lab.Model;

// The Database Context (The "Manager")
// Inherits from DbContext, which gives it the power to connect to the database and translate C# into SQL.
class ArboretumDbContext : DbContext
{
    // The constructor passes database connection settings to the base DbContext class.
    public ArboretumDbContext(DbContextOptions<ArboretumDbContext> options) : base(options) { }

    // DbSets represent the actual tables in the database. 
    // We use these to query, add, update, and delete rows.
    // '= null!;' suppresses warnings, promising the compiler that EF Core will initialize them.
    public DbSet<Interaction> Interactions { get; set; } = null!;
    public DbSet<FishSpecies> FishSpecies { get; set; } = null!;
    public DbSet<TreeSpecies> TreeSpecies { get; set; } = null!;
    public DbSet<LandscapeElement> LandscapeElements { get; set; } = null!;
    public DbSet<SpeciesLocation> SpeciesLocations { get; set; } = null!;
    public DbSet<IotSensor> IotSensors { get; set; } = null!;
    public DbSet<AnalyticsIndicator> AnalyticsIndicators { get; set; } = null!;
    public DbSet<Alert> Alerts { get; set; } = null!;
   // public DbSet<User> Users { get; set; } = null!;
   // public DbSet<GreenSpace> GreenSpaces { get; set; } = null!;
}
