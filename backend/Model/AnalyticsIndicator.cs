using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model;

// Represents a data reading (like temperature or soil moisture) taken by an IoT sensor.
// Maps to the "AnalyticsIndicators" table in the database.
public class AnalyticsIndicator
{
    // Primary Key for the table.
    [Key]
    public int IndicatorID { get; set; }

    // Foreign Key connecting this reading to a physical Landscape Element.
    public int? ElementID { get; set; }

    [ForeignKey("ElementID")]
    public LandscapeElement? LandscapeElement { get; set; }

    // The actual recorded values from various sensors and when they were taken.
    public float AirTemperatureValue { get; set; }
    public float WaterTemperatureValue { get; set; }
    public float TurbidityValue { get; set; }
    public float AirQualityValue { get; set; }
    public float PHValue { get; set; }
    public float LightValue { get; set; }
    public float HumidityValue { get; set; }
    public float WaterLevelValue { get; set; }
    public DateTime Timestamp { get; set; }

    // The category of data (e.g., 'Temperature'). Limited to 50 characters.
    [MaxLength(50)]
    public string KPICategory { get; set; } = string.Empty;

    // Navigation property for 1:N relationship with Alert
    public ICollection<Alert> Alerts { get; set; } = new List<Alert>();

    // Navigation property for 1:N relationship with IotSensors
    public ICollection<IotSensor> IotSensors { get; set; } = new List<IotSensor>();
}
