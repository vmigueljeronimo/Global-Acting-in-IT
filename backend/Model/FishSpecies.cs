using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations.Schema;

namespace Arboretum.Backend.Model;

// Acts as an encyclopedia entry for fish found in the park.
// Maps to the "FishSpecies" table in the database.
public class FishSpecies
{
    // Primary Key for the table.
    [Key]
    public int SpeciesID { get; set; }

    // Column restricted to 50 characters, initialized to empty to avoid nulls.
    [MaxLength(100)]
    public string CommonName { get; set; } = string.Empty;
    [MaxLength(100)]
    public string ScientificName { get; set; } = string.Empty;
    [Column(TypeName = "text")]
    public string Description { get; set; } = string.Empty;
    [MaxLength(50)]
    public string HabitatType { get; set; } = string.Empty;
    public int TypeID { get; set; } = 0;

    [MaxLength(255)]
    public string? ImageFileName { get; set; }

    [MaxLength(20)]
    public string ValidationStatus { get; set; } = "pending";

    [Column(TypeName = "text")]
    public string? AiFlagReason { get; set; }

    // Navigation property for M:N relationship with LandscapeElements
    public ICollection<LandscapeElement> LandscapeElements { get; set; } = new List<LandscapeElement>();
}
