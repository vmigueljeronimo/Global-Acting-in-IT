using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model
{
    /// <summary>
    /// This class is the main EF Core context for the user data.
    /// It tells EF Core how to work with user data and the database.
    /// </summary>
    public class UserDbContext : DbContext
    {
        // The constructor receives options such as the connection string
        // and provider settings from Program.cs.
        public UserDbContext(DbContextOptions<UserDbContext> options)
            : base(options)
        {
        }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<UserData>()
                .HasIndex(u => u.Email)
                .IsUnique();
        }

        public DbSet<UserData> Users { get; set; } = null!;
    }
}
    