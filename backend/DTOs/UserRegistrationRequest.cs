using System.ComponentModel.DataAnnotations;

namespace Arboretum.Backend.DTOs
{
    public record UserRegistrationRequest(
    [Required] string Name,
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password,
    string? Phone
);
}
