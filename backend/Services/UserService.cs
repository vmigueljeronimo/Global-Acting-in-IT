using Arboretum.Backend.Model;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;

namespace Arboretum.Backend.Services;

public class UserService
{
    private readonly UserDbContext _db;

    public UserService(UserDbContext db)
    {
        _db = db;
    }

    // Hash password and save to DB
    public async Task<UserData> RegisterUserAsync(UserData user)
    {
        // BCrypt handles the salt automatically
        user.Password = BCrypt.Net.BCrypt.HashPassword(user.Password);

        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user;
    }

    // Compare plain text login attempt with hashed DB password
    public async Task<UserData?> LoginAsync(string email, string plainTextPassword)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        
        if (user == null) return null;

        // Verify returns true if the password matches the hash
        bool isValid = BCrypt.Net.BCrypt.Verify(plainTextPassword, user.Password);
        
        return isValid ? user : null;
    }
}