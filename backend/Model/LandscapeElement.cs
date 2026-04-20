using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;

// Represents a physical location in the park (e.g., a specific tree or pond).
// Maps to the "LandscapeElements" table in the database.
public class LandscapeElement
{
    // Primary Key for the table.
    [Key]
    public int ElementID { get; set; }
    
    // Column restricted to 50 characters, initialized to empty to avoid nulls.
    [MaxLength(100)]
    public string ElementName { get; set; } = string.Empty;
    [Precision(10, 6)]
    public decimal Latitude { get; set; }
    [Precision(10, 6)]
    public decimal Longitude { get; set; }
    [MaxLength(255)]
    public string QRCodeToken { get; set; } = string.Empty;
}