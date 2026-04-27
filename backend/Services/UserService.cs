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

    public async Task<UserData> RegisterUserAsync(UserData user)
    {
        if (!user.Email.Contains("@") || !user.Email.Contains("."))
        {
            throw new InvalidOperationException("Invalid email format.");
        }

        var normalizedEmail = user.Email.Trim().ToLower();

        var exists = await _db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail);
        if (exists)
        {
            throw new InvalidOperationException("A user with this email already exists.");
        }

        user.Email = normalizedEmail;

        user.Password = BCrypt.Net.BCrypt.HashPassword(user.Password);
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        
        return user;
    }

    // compare plain text login attempt with hashed DB password
    public async Task<UserData?> LoginAsync(string email, string plainTextPassword)
    {
        var normalizedEmail = email.Trim().ToLower();

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
        
        if (user == null) return null;

        // returns true if the password matches the hash from the db otherwise it is false
        bool isValid = BCrypt.Net.BCrypt.Verify(plainTextPassword, user.Password);
        
        return isValid ? user : null;
    }
}