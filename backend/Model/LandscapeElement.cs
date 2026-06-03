using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model;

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

    // Navigation properties for 1:N relationships
    public ICollection<Interaction> Interactions { get; set; } = new List<Interaction>();
    public ICollection<IotSensor> IotSensors { get; set; } = new List<IotSensor>();
    public ICollection<AnalyticsIndicator> AnalyticsIndicators { get; set; } = new List<AnalyticsIndicator>();

    // Navigation properties for M:N relationships
    public ICollection<TreeSpecies> TreeSpecies { get; set; } = new List<TreeSpecies>();
    public ICollection<FishSpecies> FishSpecies { get; set; } = new List<FishSpecies>();
}
