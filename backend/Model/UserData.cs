//Contact data model
using System.ComponentModel.DataAnnotations;

namespace Arboretum.Backend.Model;

// This class acts as a blueprint for a single entry in the address book.
// Maps to the "Contacts" table in the database.
public class UserData
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    [Required]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;
    [Required]
    public string Password { get; set; } = string.Empty;
    [MaxLength(20)]
    public string? Phone { get; set; }
  
}
