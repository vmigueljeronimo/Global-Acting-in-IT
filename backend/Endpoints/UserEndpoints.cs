using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Arboretum.Backend.DTOs;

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
                    return Results.Created($"/api/users/{created.Id}", new { 
                        created.Id, 
                        created.Name, 
                        created.Email 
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
                    ? Results.Ok(new { user.Id, user.Name, user.Email }) 
                    : Results.Unauthorized();
            });
        }
    }

    public record UserLoginRequest(string Email, string Password);
}