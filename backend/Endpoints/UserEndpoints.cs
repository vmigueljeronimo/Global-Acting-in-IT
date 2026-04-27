using Arboretum.Backend.Model;
using Arboretum.Backend.Services;

namespace Arboretum.Backend.Endpoints
{
    public static class UserEndpoints
    {
        public static void MapUserEndpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/users").WithTags("Users");

            // Creating the user registration (Sign up)
            group.MapPost("/register", async (UserData user, UserService service) =>
            {
                var created = await service.RegisterUserAsync(user);
                // Don't return the hashed password in the response for safety
                return Results.Created($"/api/users/{created.Id}", new { created.Id, created.Name, created.Email });
            });

            // Verifying user credentials (Login)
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