using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Arboretum.Backend.Tests;

public class UserServiceTests : IDisposable
{
    private readonly UserDbContext _db;
    private readonly UserService _userService;

    public UserServiceTests()
    {
        var options = new DbContextOptionsBuilder<UserDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _db = new UserDbContext(options);
        _userService = new UserService(_db);
    }

    public void Dispose()
    {
        _db.Database.EnsureDeleted();
        _db.Dispose();
    }

    [Fact]
    public async Task RegisterUserAsync_ValidUser_HashesPasswordAndSaves()
    {
        // Arrange
        var user = new UserData
        {
            Name = "John Doe",
            Email = "john.doe@example.com",
            Password = "MySecretPassword"
        };

        // Act
        var result = await _userService.RegisterUserAsync(user);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("john.doe@example.com", result.Email);
        Assert.NotEqual("MySecretPassword", result.Password); // Password should be hashed
        Assert.True(BCrypt.Net.BCrypt.Verify("MySecretPassword", result.Password)); // Hash should be valid
        Assert.Equal(1, await _db.Users.CountAsync());
    }

    [Fact]
    public async Task RegisterUserAsync_InvalidEmail_ThrowsInvalidOperationException()
    {
        // Arrange
        var user = new UserData
        {
            Name = "Jane Doe",
            Email = "janedoe_at_example_dot_com", // Invalid email
            Password = "Password123"
        };

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(() => _userService.RegisterUserAsync(user));
        Assert.Equal("Invalid email format.", exception.Message);
        Assert.Equal(0, await _db.Users.CountAsync());
    }

    [Fact]
    public async Task RegisterUserAsync_DuplicateEmail_ThrowsInvalidOperationException()
    {
        // Arrange
        var firstUser = new UserData
        {
            Name = "Alice",
            Email = "alice@example.com",
            Password = "Password1"
        };
        await _userService.RegisterUserAsync(firstUser);

        var secondUser = new UserData
        {
            Name = "Alice Twin",
            Email = "ALICE@EXAMPLE.COM", // Same email, different case
            Password = "Password2"
        };

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(() => _userService.RegisterUserAsync(secondUser));
        Assert.Equal("A user with this email already exists.", exception.Message);
        Assert.Equal(1, await _db.Users.CountAsync()); // Only the first user should be in the DB
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsUser()
    {
        // Arrange
        var user = new UserData
        {
            Name = "Bob",
            Email = "bob@example.com",
            Password = "Password123"
        };
        await _userService.RegisterUserAsync(user);

        // Act
        var result = await _userService.LoginAsync("Bob@Example.Com", "Password123");

        // Assert
        Assert.NotNull(result);
        Assert.Equal("bob@example.com", result.Email);
        Assert.Equal("Bob", result.Name);
    }

    [Fact]
    public async Task LoginAsync_InvalidPassword_ReturnsNull()
    {
        // Arrange
        var user = new UserData
        {
            Name = "Charlie",
            Email = "charlie@example.com",
            Password = "SecurePassword"
        };
        await _userService.RegisterUserAsync(user);

        // Act
        var result = await _userService.LoginAsync("charlie@example.com", "WrongPassword");

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task LoginAsync_NonExistentUser_ReturnsNull()
    {
        // Act
        var result = await _userService.LoginAsync("nobody@example.com", "SomePassword");

        // Assert
        Assert.Null(result);
    }
}