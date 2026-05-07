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

    public async Task<UserData?> UpdateUserAsync(int id, string? role, bool? isActivated)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return null;

        if (role != null) user.Role = role;
        if (isActivated.HasValue) user.IsActivated = isActivated.Value;

        await _db.SaveChangesAsync();
        return user;
    }

    public async Task<bool> DeleteUserAsync(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return false;

        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
        return true;
    }

    // compare plain text login attempt with hashed DB password
    public async Task<UserData?> LoginAsync(string email, string plainTextPassword)
    {
        var normalizedEmail = email.Trim().ToLower();

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

        if (user == null) return null;

        // returns true if the password matches the hash from the db otherwise it is false
        bool isValid = BCrypt.Net.BCrypt.Verify(plainTextPassword, user.Password);

        if (!isValid) return null;

        // Check if user is activated
        if (!user.IsActivated) return null;

        return user;
    }
}
