//Contact data model
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace Arboretum.Backend.Model;

// This class acts as a blueprint for a single entry in the address book.
// Maps to the "Contacts" table in the database.
public class UserData
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    [JsonIgnore]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;
    [Required]
    public string Password { get; set; } = string.Empty;
    [MaxLength(20)]
    public string? Phone { get; set; }
    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = "User";
    [Required]
    public bool IsActivated { get; set; } = false;

}
