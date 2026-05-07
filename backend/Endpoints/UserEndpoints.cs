using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Arboretum.Backend.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Endpoints
{
    public static class UserEndpoints
    {
        public static void MapUserEndpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/users").WithTags("Users");

            // 1. User Registration (Sign up)
            // Uses UserRegistrationRequest DTO to hide ID from Swagger
            group.MapPost("/register", async (UserRegistrationRequest request, UserService service) =>
            {
                try
                {
                    // Map the DTO data to the Database Entity
                    var userEntity = new UserData
                    {
                        Name = request.Name,
                        Email = request.Email,
                        Password = request.Password,
                        Phone = request.Phone
                    };

                    var created = await service.RegisterUserAsync(userEntity);

                    // Return 201 Created with the new user's basic info (No password!)
                    return Results.Created($"/api/users/{created.Id}", new
                    {
                        created.Id,
                        created.Name,
                        created.Email,
                        created.Role,
                        created.IsActivated
                    });
                }
                catch (InvalidOperationException ex)
                {
                    // Returns the "Email already exists" message as a 400 Bad Request
                    return Results.BadRequest(new { message = ex.Message });
                }
            });

            // 2. User Login
            group.MapPost("/login", async (UserLoginRequest login, UserService service) =>
            {
                var user = await service.LoginAsync(login.Email, login.Password);

                return user is not null
                    ? Results.Ok(new { user.Id, user.Name, user.Email, user.Role, user.IsActivated })
                    : Results.Unauthorized();
            });

            // 3. Get all users (For Admin Dashboard)
            group.MapGet("/", async (UserDbContext db) =>
            {
                // Returns all users. In a real app, you'd want to exclude passwords and use a DTO.
                return await db.Users
                    .Select(u => new { u.Id, u.Name, u.Email, u.Role, u.IsActivated, u.Phone })
                    .ToListAsync();
            });

            // 4. Update User Role/Activation (For Admin Dashboard)
            group.MapPatch("/{id:int}", async (int id, UserUpdateRequest request, UserService service) =>       
            {
                var updated = await service.UpdateUserAsync(id, request.Role, request.IsActivated);

                return updated is not null
                    ? Results.Ok(new { updated.Id, updated.Name, updated.Role, updated.IsActivated })
                    : Results.NotFound();
            });

            // 5. Delete User (For Admin Dashboard)
            group.MapDelete("/{id:int}", async (int id, UserService service) =>
            {
                var deleted = await service.DeleteUserAsync(id);
                return deleted ? Results.NoContent() : Results.NotFound();
            });
        }
    }

    public record UserLoginRequest(string Email, string Password);
    public record UserUpdateRequest(string? Role, bool? IsActivated);
}
