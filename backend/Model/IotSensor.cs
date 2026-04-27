using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model;

// Represents a physical hardware sensor installed at a landscape element.
// Maps to the "IotSensors" table in the database.
public class IotSensor
{
    // Primary Key for the table.
    [Key]
    public int SensorID { get; set; }
    
    // Foreign Key connecting this sensor to a physical Landscape Element.
    public int ElementID { get; set; }

    [ForeignKey("ElementID")]
    public LandscapeElement? LandscapeElement { get; set; }

    // Details about the sensor itself.
    [MaxLength(100)]
    public string SensorName { get; set; } = string.Empty;
    [MaxLength(50)]
    public string SensorType { get; set; } = string.Empty;
    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;

    // Foreign Key connecting this sensor to its parent Analytics Indicator group
    public int? IndicatorID { get; set; }

    [ForeignKey("IndicatorID")]
    public AnalyticsIndicator? AnalyticsIndicator { get; set; }
}