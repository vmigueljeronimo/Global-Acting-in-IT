using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;

// Represents a physical hardware sensor installed at a landscape element.
// Maps to the "IotSensors" table in the database.
public class IotSensor
{
    // Primary Key for the table.
    [Key]
    public int SensorID { get; set; }
    
    // Foreign Key connecting this sensor to a physical Landscape Element.
    public int ElementID { get; set; }

    // Details about the sensor itself.
    [MaxLength(100)]
    public string SensorName { get; set; } = string.Empty;
    [MaxLength(50)]
    public string SensorType { get; set; } = string.Empty;
    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;
}