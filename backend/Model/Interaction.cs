using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model;

// Represents a visitor interaction (e.g., scanning a QR code) with a specific landscape element.
// Maps to the "Interactions" table in the database.
public class Interaction
{
    // [Key] marks this as the Primary Key for the database table.
    [Key]
    public int InteractionID { get; set; }
    
    // [MaxLength(50)] restricts the database column size to 50 characters.
    // '= string.Empty;' prevents null reference errors in C#.
    public DateTime Timestamp { get; set; }
    [MaxLength(50)]
    public string DeviceType { get; set; } = string.Empty;

    // Foreign Key connecting this interaction to a Landscape Element.
    public int ElementID { get; set; }

    [ForeignKey("ElementID")]
    public LandscapeElement? LandscapeElement { get; set; }
}